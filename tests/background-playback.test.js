import assert from "node:assert/strict";
import test from "node:test";
import {
  shouldPauseBackgroundPlayback,
  shouldPauseOnNavigation,
} from "../src/lib/backgroundPlayback.js";

test("pausa ao sair das Playlists, sem interferir em outras navegações", () => {
  for (const path of ["/", "/mais", "/configuracoes", "/musicas/3", "/musicas/3/info"]) {
    assert.equal(shouldPauseOnNavigation("/previsualizacao", path), true, path);
    assert.equal(shouldPauseOnNavigation("/previsualizacao/", path), true, path);
  }
  assert.equal(shouldPauseOnNavigation("/previsualizacao", "/previsualizacao/"), false);
  assert.equal(shouldPauseOnNavigation("/musicas/3", "/mais"), false);
  assert.equal(shouldPauseOnNavigation("/mais", "/previsualizacao"), false);
});

test("mantém o áudio em segundo plano nas Playlists, música e informações", () => {
  for (const path of [
    "/previsualizacao", "/previsualizacao/", "/musicas/3", "/musicas/3/",
    "/musicas/3/info", "/musicas/3/info/",
  ]) {
    assert.equal(shouldPauseBackgroundPlayback(path, "hidden"), false, path);
  }
  for (const path of [
    "/", "/mais", "/configuracoes", "/musicas/nova", "/musicas/nova/info",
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
