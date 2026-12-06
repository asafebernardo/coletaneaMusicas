import assert from "node:assert/strict";
import test from "node:test";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { categoryGroups, categoryOptions } from "../src/lib/categories.js";

test("agrupa por autor da letra, usando compositor antigo apenas quando necessário", () => {
  const songs = [
    { id: 1, titulo: "B", autor: "Ana; ANA", compositor: "Caio", album: "Louvor", ano: "2020" },
    { id: 2, titulo: "A", autor: "", compositor: "Beatriz", album: "Louvor", ano: "2020" },
    { id: 3, titulo: "C" },
  ];
  const authors = categoryGroups(songs, "autor");
  assert.equal(authors.length, 2);
  assert.deepEqual(authors.map((group) => group.label), ["ANA", "Beatriz"]);
  assert.equal(categoryGroups(songs, "ano")[0].songs.length, 2);
  const albums = categoryGroups(songs, "album");
  assert.equal(albums.length, 1);
  assert.equal(albums[0].songs.length, 2);
  const options = categoryOptions(songs, { autores: ["ANA"], albuns: [], anos: ["2021"] });
  assert.deepEqual(options.autores, ["ANA", "Beatriz"]);
  assert.deepEqual(options.anos, ["2020", "2021"]);
  assert.deepEqual(options.albuns, ["Louvor"]);
});

test("migra créditos antigos ao ler e salvar sem sobrescrever dados existentes", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "coletanea-categorias-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, "server"));
  await mkdir(path.join(root, "src", "lib"), { recursive: true });
  await mkdir(path.join(root, "data"));
  await writeFile(path.join(root, "package.json"), '{"type":"module"}');
  for (const name of ["songs.js", "categories.js", "chords.js", "voices.js"]) {
    await cp(new URL(`../src/lib/${name}`, import.meta.url), path.join(root, "src", "lib", name));
  }
  await cp(new URL("../server/songs-store.js", import.meta.url), path.join(root, "server", "songs-store.js"));
  const dataPath = path.join(root, "data", "songs.json");
  await writeFile(dataPath, JSON.stringify([
    { id: 1, titulo: "Existente", letra: "Letra", autor: "Ana", compositor: "Caio", grupo: "Grupo", interprete: "Cantor", album: "Louvor", ano: "2020" },
    { id: 2, titulo: "Legado", letra: "Letra", autor: " ", compositor: "Beatriz", grupo: "", interprete: "Voz" },
  ]));
  await writeFile(path.join(root, "data", "categories.json"), JSON.stringify({
    autores: [],
    compositores: ["Caio"],
    albuns: [{ nome: "Outro álbum", compositor: "Caio" }],
    anos: [],
  }));
  const store = await import(pathToFileURL(path.join(root, "server", "songs-store.js")).href);

  assert.equal((await store.createCategory({ tipo: "autores", nome: "ana" })).error, "categoria_duplicada");
  assert.equal((await store.createCategory({ tipo: "anos", nome: "20" })).error, "categoria_invalida");
  assert.equal((await store.createCategory({ tipo: "compositores", nome: "Beatriz" })).error, "categoria_invalida");
  assert.deepEqual(await store.listCategories(), {
    autores: ["Caio"],
    albuns: ["Outro álbum"],
    anos: [],
  });
  assert.ok((await store.createCategory({ tipo: "albuns", nome: "Outro" })).categories);
  assert.equal((await store.createCategory({ tipo: "albuns", nome: "outro" })).error, "categoria_duplicada");

  const legacy = await store.getSong(2);
  assert.equal(legacy.autor, "Beatriz");
  assert.equal(legacy.grupo, "Voz");
  assert.equal(legacy.compositor, undefined);
  assert.equal(legacy.interprete, undefined);

  const created = await store.createSong({
    titulo: "Nova",
    letra: "Letra",
    autor: "Ana",
    grupo: "Banda Exemplo",
    album: "Louvor",
    ano: "2020",
    anoPrevia: "2021",
  });
  assert.ok(created.song);
  const updated = await store.updateSong(created.song.id, { ...created.song, titulo: "Nova editada" });
  assert.ok(updated.song);
  const stored = JSON.parse(await readFile(dataPath, "utf8"));
  assert.deepEqual(stored.map(({ autor, compositor, interprete, grupo, album, ano, anoPrevia }) => ({
    autor,
    compositor,
    interprete,
    grupo,
    album,
    ano,
    anoPrevia,
  })), [
    { autor: "Ana", compositor: undefined, interprete: undefined, grupo: "Grupo", album: "Louvor", ano: "2020", anoPrevia: undefined },
    { autor: "Beatriz", compositor: undefined, interprete: undefined, grupo: "Voz", album: undefined, ano: undefined, anoPrevia: undefined },
    { autor: "Ana", compositor: undefined, interprete: undefined, grupo: "Banda Exemplo", album: "Louvor", ano: "2020", anoPrevia: "2021" },
  ]);
  const cleared = await store.updateSong(created.song.id, { ...updated.song, autor: "", grupo: "" });
  assert.equal(cleared.song.autor, "");
  assert.equal(cleared.song.grupo, "");
});
