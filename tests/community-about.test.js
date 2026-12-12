import assert from "node:assert/strict";
import test from "node:test";
import {
  communityAboutPlainText,
  isCommunityAboutEmpty,
  looksLikeCommunityAboutHtml,
  sanitizeCommunityAboutHtml,
} from "../src/lib/communityAbout.js";

test("sanitiza tags e remove script do sobre", () => {
  const html = sanitizeCommunityAboutHtml(
    '<p>Olá <strong>mundo</strong><script>alert(1)</script> <a href="x">link</a></p>',
  );
  assert.equal(html.includes("script"), false);
  assert.equal(html.includes("href"), false);
  assert.match(html, /<strong>mundo<\/strong>/);
});

test("texto puro e vazio do sobre", () => {
  assert.equal(looksLikeCommunityAboutHtml("<p>Oi</p>"), true);
  assert.equal(looksLikeCommunityAboutHtml("Oi"), false);
  assert.equal(communityAboutPlainText("<p>Somos o <em>coral</em></p>"), "Somos o coral");
  assert.equal(isCommunityAboutEmpty("<p><br></p>"), true);
});
