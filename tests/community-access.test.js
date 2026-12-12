import assert from "node:assert/strict";
import test from "node:test";
import {
  canAdministerCommunity,
  isCatalogCommunity,
  isReadOnlyCommunityAccess,
} from "../src/lib/communityAccess.js";
import { DEFAULT_COMMUNITY } from "../src/lib/communities.js";

test("comunidade padrão é catálogo embutido", () => {
  assert.equal(isCatalogCommunity(DEFAULT_COMMUNITY), true);
  assert.equal(isCatalogCommunity({ id: "abc", origem: "catalogo" }), true);
  assert.equal(isCatalogCommunity({ id: "abc", origem: "servidor" }), false);
});

test("comunidade do servidor exige token para gestão quando catálogo dinâmico", () => {
  const serverCommunity = { id: "igreja", origem: "servidor", nome: "Igreja" };
  assert.equal(canAdministerCommunity(serverCommunity), false);
  assert.equal(isReadOnlyCommunityAccess(serverCommunity), true);
});

test("comunidade local no aparelho pode ser administrada aqui", () => {
  const local = { id: "minha", origem: "local", nome: "Local" };
  assert.equal(canAdministerCommunity(local), true);
  assert.equal(isReadOnlyCommunityAccess(local), false);
});