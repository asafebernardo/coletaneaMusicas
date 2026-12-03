import assert from "node:assert/strict";
import test from "node:test";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { categoryGroups, categoryOptions } from "../src/lib/categories.js";

test("agrupa músicas por metadados e separa álbuns de compositores diferentes", () => {
  const songs = [
    { id: 1, titulo: "B", autor: "Ana; ANA", compositor: "Caio", album: "Louvor", ano: "2020" },
    { id: 2, titulo: "A", autor: "ana", compositor: "Beatriz", album: "Louvor", ano: "2020" },
    { id: 3, titulo: "C" },
  ];
  const authors = categoryGroups(songs, "autor");
  assert.equal(authors.length, 1);
  assert.deepEqual(authors[0].songs.map((song) => song.id), [2, 1]);
  assert.equal(categoryGroups(songs, "ano")[0].songs.length, 2);
  const albums = categoryGroups(songs, "album");
  assert.equal(albums.length, 2);
  assert.deepEqual(albums.map((group) => group.compositor), ["Beatriz", "Caio"]);
  const options = categoryOptions(songs, { autores: ["ANA"], compositores: [], albuns: [], anos: ["2021"] });
  assert.deepEqual(options.autores, ["ANA"]);
  assert.deepEqual(options.anos, ["2020", "2021"]);
  assert.equal(options.albuns.length, 2);
});

test("cadastros persistem e salvar músicas preserva autor, compositor e álbum", async (t) => {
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
  await writeFile(dataPath, JSON.stringify([{ id: 1, titulo: "Existente", letra: "Letra", autor: "Ana", compositor: "Caio", album: "Louvor", ano: "2020" }]));
  await writeFile(path.join(root, "data", "categories.json"), JSON.stringify({ autores: [], compositores: [], albuns: [], anos: [] }));
  const store = await import(pathToFileURL(path.join(root, "server", "songs-store.js")).href);

  assert.equal((await store.createCategory({ tipo: "autores", nome: "ana" })).error, "categoria_duplicada");
  assert.equal((await store.createCategory({ tipo: "albuns", nome: "Outro", compositor: "Desconhecido" })).error, "compositor_invalido");
  assert.equal((await store.createCategory({ tipo: "anos", nome: "20" })).error, "categoria_invalida");
  assert.ok((await store.createCategory({ tipo: "compositores", nome: "Beatriz" })).categories);
  assert.ok((await store.createCategory({ tipo: "albuns", nome: "Louvor", compositor: "Beatriz" })).categories);
  assert.equal((await store.createCategory({ tipo: "albuns", nome: "louvor", compositor: "beatriz" })).error, "categoria_duplicada");
  assert.deepEqual((await store.listCategories()).albuns, [{ nome: "Louvor", compositor: "Beatriz" }]);

  const created = await store.createSong({ titulo: "Nova", letra: "Letra", autor: "Ana", compositor: "Beatriz", album: "Louvor", ano: "2020" });
  assert.ok(created.song);
  const updated = await store.updateSong(created.song.id, { ...created.song, titulo: "Nova editada" });
  assert.ok(updated.song);
  const stored = JSON.parse(await readFile(dataPath, "utf8"));
  assert.deepEqual(stored.map(({ autor, compositor, album, ano }) => ({ autor, compositor, album, ano })), [
    { autor: "Ana", compositor: "Caio", album: "Louvor", ano: "2020" },
    { autor: "Ana", compositor: "Beatriz", album: "Louvor", ano: "2020" },
  ]);
});
