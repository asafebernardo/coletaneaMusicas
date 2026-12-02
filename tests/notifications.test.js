import assert from "node:assert/strict";
import test from "node:test";
import { APP_VERSION, RELEASES, getRelease } from "../src/data/releases.js";
import {
  buildUpdateBody,
  formatProgressBar,
  formatProgressBody,
} from "../src/lib/notifications.js";

test("o histórico de versões é único, ordenado e começa na versão atual", () => {
  const versions = RELEASES.map((release) => release.versao);
  assert.equal(new Set(versions).size, versions.length);
  assert.equal(APP_VERSION, versions[0]);

  const parse = (version) => version.split(".").map(Number);
  for (let index = 1; index < versions.length; index += 1) {
    const [a, b] = [parse(versions[index - 1]), parse(versions[index])];
    const newer = a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
    assert.ok(newer > 0, `${versions[index - 1]} deve ser maior que ${versions[index]}`);
  }
  for (const release of RELEASES) {
    assert.match(release.data, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(release.notas.length > 0);
  }
});

test("a barra de progresso reflete a porcentagem", () => {
  assert.equal(formatProgressBar(0), "▱▱▱▱▱▱▱▱▱▱");
  assert.equal(formatProgressBar(50), "▰▰▰▰▰▱▱▱▱▱");
  assert.equal(formatProgressBar(100), "▰▰▰▰▰▰▰▰▰▰");
  assert.match(formatProgressBody({ processed: 3, total: 10 }), /30%\n3 de 10 prévias$/);
});

test("a notificação de atualização informa a versão e as novidades", () => {
  const body = buildUpdateBody(getRelease(APP_VERSION));
  assert.match(body, new RegExp(`Versão ${APP_VERSION}`));
  assert.match(body, /Toque para ver todas as alterações/);
  assert.equal(body.split("\n").filter((line) => line.startsWith("•")).length, 3);
});
