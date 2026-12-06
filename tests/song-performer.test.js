import assert from "node:assert/strict";
import test from "node:test";
import {
  getSongLyricAuthor,
  getSongPerformer,
  normalizeSongCredits,
} from "../src/lib/songs.js";

test("migra créditos antigos apenas quando os campos atuais estão vazios", () => {
  const song = {
    titulo: "Música",
    autor: "  ",
    compositor: "Compositor",
    grupo: "",
    interprete: "Cantor",
  };
  assert.deepEqual(normalizeSongCredits(song), {
    titulo: "Música",
    autor: "Compositor",
    grupo: "Cantor",
  });
  assert.equal(song.compositor, "Compositor");
  assert.equal(getSongLyricAuthor(song), "Compositor");
  assert.equal(getSongPerformer(song), "Cantor");
});

test("preserva autor e grupo existentes ao remover créditos antigos", () => {
  const song = {
    autor: "Letrista",
    compositor: "Compositor",
    grupo: "Banda",
    interprete: "Cantor",
  };
  assert.deepEqual(normalizeSongCredits(song), { autor: "Letrista", grupo: "Banda" });
  assert.equal(getSongLyricAuthor(song), "Letrista");
  assert.equal(getSongPerformer(song), "Banda");
});

test("não usa o autor como nome do grupo", () => {
  assert.equal(getSongPerformer({ grupo: " ", autor: "Autora" }), "");
});
