import assert from "node:assert/strict";
import test from "node:test";
import { shouldPauseBackgroundPlayback } from "../src/lib/backgroundPlayback.js";

test("mantém o áudio em segundo plano apenas nas Playlists e na tela da música", () => {
  for (const path of ["/previsualizacao", "/previsualizacao/", "/musicas/3", "/musicas/3/"]) {
    assert.equal(shouldPauseBackgroundPlayback(path, "hidden"), false, path);
  }
  for (const path of [
    "/", "/mais", "/configuracoes", "/musicas/nova", "/musicas/3/info",
    "/musicas/3/editar", "/previsualizacao/outra",
  ]) {
    assert.equal(shouldPauseBackgroundPlayback(path, "hidden"), true, path);
  }
});

test("permite reprodução em qualquer tela com o aplicativo visível", () => {
  for (const path of ["/", "/configuracoes", "/musicas/3/info", "/previsualizacao"]) {
    assert.equal(shouldPauseBackgroundPlayback(path, "visible"), false, path);
  }
});
