import assert from "node:assert/strict";
import test from "node:test";
import {
  deleteServiceTheme,
  parseServiceThemes,
  resolveServiceWindow,
  saveServiceTheme,
} from "../src/lib/serviceThemes.js";

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => (values.has(key) ? values.get(key) : null),
    setItem: (key, value) => values.set(key, value),
  };
}

const theme = {
  id: "culto",
  name: "Culto",
  weekday: 1,
  start: "19:00",
  end: "21:00",
  songIds: [42, 42, 7],
  blockPlayback: true,
};

test("fora do horário o catálogo permanece liberado", () => {
  const mondayMorning = new Date(2026, 11, 7, 10, 0);
  assert.equal(mondayMorning.getDay(), 1);
  const window = resolveServiceWindow([theme], mondayMorning);
  assert.equal(window.active, false);
  assert.equal(window.blockPlayback, false);
});

test("dentro do horário só as letras do tema ficam disponíveis e a reprodução pode ser bloqueada", () => {
  const mondayNight = new Date(2026, 11, 7, 19, 30);
  const window = resolveServiceWindow([theme], mondayNight);
  assert.equal(window.active, true);
  assert.deepEqual([...window.songIds], [42, 7]);
  assert.equal(window.blockPlayback, true);
});

test("o horário final não entra no período", () => {
  const atEnd = new Date(2026, 11, 7, 21, 0);
  assert.equal(resolveServiceWindow([theme], atEnd).active, false);
});

test("temas sobrepostos juntam as letras e bloqueiam se um deles pedir", () => {
  const other = { ...theme, id: "outro", songIds: [9], blockPlayback: false, start: "19:15", end: "20:00" };
  const window = resolveServiceWindow([other, { ...theme, blockPlayback: false }], new Date(2026, 11, 7, 19, 20));
  assert.equal(window.songIds.has(42), true);
  assert.equal(window.songIds.has(9), true);
  assert.equal(window.blockPlayback, false);
  const locked = resolveServiceWindow([other, theme], new Date(2026, 11, 7, 19, 20));
  assert.equal(locked.blockPlayback, true);
});

test("um tema pode ser criado sem letras e receber uma música depois", () => {
  const data = storage();
  const saved = saveServiceTheme({ ...theme, id: "tema-teste", songIds: [] }, data);
  assert.deepEqual(saved[0].songIds, []);
  const withSong = saveServiceTheme({ ...saved[0], songIds: [73] }, data);
  assert.deepEqual(withSong[0].songIds, [73]);
});

test("salva, atualiza e apaga o tema no armazenamento", () => {
  const data = storage();
  const saved = saveServiceTheme({ ...theme, id: "" }, data);
  assert.equal(saved.length, 1);
  assert.deepEqual(saved[0].songIds, [42, 7]);
  const updated = saveServiceTheme({ ...saved[0], name: "Culto da noite", end: "22:00" }, data);
  assert.equal(updated[0].name, "");
  assert.equal(updated[0].end, "22:00");
  assert.equal(deleteServiceTheme(updated[0].id, data).length, 0);
  assert.deepEqual(parseServiceThemes(data.getItem("coletanea-service-themes")), []);
});
