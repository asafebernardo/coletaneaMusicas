import assert from "node:assert/strict";
import test from "node:test";
import {
  shouldPauseBackgroundPlayback,
  shouldPauseOnNavigation,
} from "../src/lib/backgroundPlayback.js";

test("pausa ao sair das Playlists, sem interferir em outras navegações", () => {
  for (const path of ["/", "/more", "/settings", "/songs/3", "/songs/3/info"]) {
    assert.equal(shouldPauseOnNavigation("/previews", path), true, path);
    assert.equal(shouldPauseOnNavigation("/previews/", path), true, path);
  }
  assert.equal(shouldPauseOnNavigation("/previews", "/previews/"), false);
  assert.equal(shouldPauseOnNavigation("/songs/3", "/more"), false);
  assert.equal(shouldPauseOnNavigation("/more", "/previews"), false);
});

test("mantém o áudio em segundo plano nas Playlists, música e informações", () => {
  for (const path of [
    "/previews", "/previews/", "/songs/3", "/songs/3/",
    "/songs/3/info", "/songs/3/info/",
  ]) {
    assert.equal(shouldPauseBackgroundPlayback(path, "hidden"), false, path);
  }
  for (const path of [
    "/", "/more", "/settings", "/songs/new", "/songs/new/info",
    "/songs/3/edit", "/previews/outra",
  ]) {
    assert.equal(shouldPauseBackgroundPlayback(path, "hidden"), true, path);
  }
});

test("permite reprodução em qualquer tela com o aplicativo visível", () => {
  for (const path of ["/", "/settings", "/songs/3/info", "/previews"]) {
    assert.equal(shouldPauseBackgroundPlayback(path, "visible"), false, path);
  }
});
