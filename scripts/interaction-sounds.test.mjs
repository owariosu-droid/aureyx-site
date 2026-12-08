import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(new URL("../lib/interaction-sounds.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });

function harness({ stored = null, hoverStored = null, blocked = false } = {}) {
  const listeners = new Map();
  const saved = new Map(stored === null ? [] : [["aureyx-button-sounds", stored]]);
  if (hoverStored !== null) saved.set("aureyx-hover-sounds", hoverStored);
  const document = { documentElement: { dataset: {} } };
  const window = {
    addEventListener(name, listener) { if (!listeners.has(name)) listeners.set(name, new Set()); listeners.get(name).add(listener); },
    removeEventListener(name, listener) { listeners.get(name)?.delete(listener); },
    dispatchEvent(event) { for (const listener of listeners.get(event.type) || []) listener(event); },
  };
  const localStorage = {
    getItem(key) { if (blocked) throw new Error("Storage unavailable"); return saved.get(key) ?? null; },
    setItem(key, value) { if (blocked) throw new Error("Storage unavailable"); saved.set(key, value); },
  };
  class Element {
    constructor({ control = null, card = null, parent = null, disabled = false, blocked = false } = {}) { this.control = control; this.card = card; this.parent = parent; this.disabled = disabled; this.blocked = blocked; }
    closest(selector) { if (selector === exports.CARD_HOVER_SELECTOR) return this.card; return selector.startsWith("button,") ? this.control : this.blocked ? this : null; }
    contains(other) { for (let node = other; node; node = node.parent) if (node === this) return true; return false; }
    matches() { return this.disabled; }
  }
  const exports = {};
  vm.runInNewContext(outputText, { exports, document, window, localStorage, Element, Event, Float32Array });
  return { sounds: exports, document, window, saved, Element };
}

test("sounds default on and muting persists without requiring storage to work", () => {
  for (const stored of [null, "on", "invalid"]) assert.equal(harness({ stored }).sounds.buttonSoundsSnapshot(), true);
  const saved = harness({ stored: "off" });
  assert.equal(saved.sounds.buttonSoundsSnapshot(), false);
  for (const blocked of [false, true]) {
    const h = harness({ blocked });
    let notifications = 0;
    const unsubscribe = h.sounds.subscribeButtonSounds(() => notifications++);
    h.sounds.setButtonSounds(false);
    assert.equal(h.sounds.buttonSoundsSnapshot(), false);
    if (!blocked) assert.equal(h.saved.get(h.sounds.BUTTON_SOUNDS_KEY), "off");
    h.sounds.setButtonSounds(true);
    assert.equal(h.sounds.buttonSoundsSnapshot(), true);
    assert.equal(notifications, 2);
    unsubscribe();
    h.sounds.setButtonSounds(false);
    assert.equal(notifications, 2);
  }
});

test("the mute control follows changes from another tab and storage clearing", () => {
  const h = harness();
  let notifications = 0;
  h.sounds.subscribeButtonSounds(() => notifications++);
  h.window.dispatchEvent({ type: "storage", key: "other-setting", newValue: "off" });
  assert.equal(notifications, 0);
  h.window.dispatchEvent({ type: "storage", key: h.sounds.BUTTON_SOUNDS_KEY, newValue: "off" });
  assert.equal(h.sounds.buttonSoundsSnapshot(), false);
  h.window.dispatchEvent({ type: "storage", key: null, newValue: null });
  assert.equal(h.sounds.buttonSoundsSnapshot(), true);
  assert.equal(notifications, 2);
});

test("hover muting persists independently and still works when storage is blocked", () => {
  for (const hoverStored of [null, "on", "invalid"]) assert.equal(harness({ hoverStored }).sounds.hoverSoundsSnapshot(), true);
  assert.equal(harness({ hoverStored: "off" }).sounds.hoverSoundsSnapshot(), false);
  for (const blocked of [false, true]) {
    const h = harness({ blocked });
    let notifications = 0;
    const unsubscribe = h.sounds.subscribeHoverSounds(() => notifications++);
    h.sounds.setHoverSounds(false);
    assert.equal(h.sounds.hoverSoundsSnapshot(), false);
    assert.equal(h.sounds.buttonSoundsSnapshot(), true);
    if (!blocked) assert.equal(h.saved.get(h.sounds.HOVER_SOUNDS_KEY), "off");
    h.sounds.setButtonSounds(false);
    assert.equal(notifications, 1);
    h.sounds.setHoverSounds(true);
    assert.equal(h.sounds.buttonSoundsSnapshot(), false);
    assert.equal(h.sounds.hoverSoundsSnapshot(), true);
    assert.equal(notifications, 2);
    unsubscribe();
    h.sounds.setHoverSounds(false);
    assert.equal(notifications, 2);
  }
});

test("hover preference follows other tabs without changing the master sound setting", () => {
  const h = harness();
  let hoverChanges = 0, masterChanges = 0;
  h.sounds.subscribeHoverSounds(() => hoverChanges++);
  h.sounds.subscribeButtonSounds(() => masterChanges++);
  h.window.dispatchEvent({ type: "storage", key: "unrelated", newValue: "off" });
  h.window.dispatchEvent({ type: "storage", key: h.sounds.HOVER_SOUNDS_KEY, newValue: "off" });
  assert.equal(h.sounds.hoverSoundsSnapshot(), false);
  assert.equal(h.sounds.buttonSoundsSnapshot(), true);
  assert.equal(hoverChanges, 1); assert.equal(masterChanges, 0);
  h.window.dispatchEvent({ type: "storage", key: h.sounds.BUTTON_SOUNDS_KEY, newValue: "off" });
  assert.equal(h.sounds.hoverSoundsSnapshot(), false);
  assert.equal(hoverChanges, 1); assert.equal(masterChanges, 1);
  h.window.dispatchEvent({ type: "storage", key: null, newValue: null });
  assert.equal(h.sounds.hoverSoundsSnapshot(), true);
  assert.equal(h.sounds.buttonSoundsSnapshot(), true);
  assert.equal(hoverChanges, 2); assert.equal(masterChanges, 2);
});

test("only genuine enabled button activations play, including nested icons and keyboard clicks", () => {
  const { sounds, Element } = harness();
  const button = new Element();
  button.control = button;
  const svg = new Element({ control: button });
  for (const target of [button, svg]) {
    assert.equal(sounds.clickSoundTarget({ target, button: 0, isTrusted: true, detail: 0 }), button);
    assert.equal(sounds.clickSoundTarget({ target, button: 0, isTrusted: false }), null);
    assert.equal(sounds.clickSoundTarget({ target, button: 1, isTrusted: true }), null);
  }
  for (const target of [new Element(), null, {}, { textContent: "label" }]) assert.equal(sounds.clickSoundTarget({ target, button: 0, isTrusted: true }), null);
  button.disabled = true;
  assert.equal(sounds.clickSoundTarget({ target: svg, button: 0, isTrusted: true }), null);
  button.disabled = false;
  button.blocked = true;
  assert.equal(sounds.clickSoundTarget({ target: svg, button: 0, isTrusted: true }), null);
});

test("tap audio stays short, quiet, and fades cleanly at common device sample rates", () => {
  const { sounds } = harness();
  for (const rate of [8000, 44100, 48000, 96000, 192000]) {
    const wave = sounds.makeTapWave(rate);
    assert.ok(wave.length / rate <= 0.036);
    assert.equal(Math.abs(wave[0]), 0);
    assert.equal(Math.abs(wave.at(-1)), 0);
    let peak = 0;
    let startEnergy = 0;
    let endEnergy = 0;
    for (const [index, value] of wave.entries()) {
      assert.ok(Number.isFinite(value));
      peak = Math.max(peak, Math.abs(value));
      if (index < wave.length / 4) startEnergy += value * value;
      if (index >= wave.length * 3 / 4) endEnergy += value * value;
    }
    assert.ok(peak > 0);
    assert.ok(peak * sounds.TAP_VOLUME < 0.1);
    assert.ok(endEnergy < startEnergy / 100);
  }
  for (const rate of [NaN, Infinity, 0, -1, 7999, 192001]) assert.throws(() => sounds.makeTapWave(rate), /Unsupported sample rate/);
});

test("hover risers play only on genuine mouse entry into an enabled card", () => {
  const { sounds, Element } = harness();
  const card = new Element(); card.card = card;
  const child = new Element({ card, parent: card });
  const event = { target: child, relatedTarget: null, isTrusted: true, pointerType: 'mouse' };
  assert.equal(sounds.hoverSoundTarget(event), card);
  assert.equal(sounds.hoverSoundTarget({ ...event, relatedTarget: card }), null);
  assert.equal(sounds.hoverSoundTarget({ ...event, relatedTarget: child }), null);
  for (const pointerType of ['touch', 'pen', '']) assert.equal(sounds.hoverSoundTarget({ ...event, pointerType }), null);
  assert.equal(sounds.hoverSoundTarget({ ...event, isTrusted: false }), null);
  card.disabled = true; assert.equal(sounds.hoverSoundTarget(event), null);
  card.disabled = false; card.blocked = true; assert.equal(sounds.hoverSoundTarget(event), null);
});

test("all three hover voices are distinct, rise in pitch, and fade quietly at device sample rates", () => {
  const { sounds } = harness();
  assert.equal(sounds.HOVER_SOUND_COUNT, 3);
  for (const rate of [8000, 44100, 48000, 96000, 192000]) {
    const voices = Array.from({ length: sounds.HOVER_SOUND_COUNT }, (_, variant) => sounds.makeHoverWave(rate, variant));
    for (const [variant, wave] of voices.entries()) {
      assert.ok(wave.length / rate <= .171);
      assert.deepEqual(wave, sounds.makeHoverWave(rate, variant));
      for (const other of voices.slice(variant + 1)) assert.notDeepEqual(wave, other);
      assert.equal(Math.abs(wave[0]), 0); assert.equal(Math.abs(wave.at(-1)), 0);
      let peak = 0;
      for (const sample of wave) { assert.ok(Number.isFinite(sample)); peak = Math.max(peak, Math.abs(sample)); }
      assert.ok(peak > .1 && peak * sounds.HOVER_VOLUME < .06);
      const frequency = (start, end) => {
        let crossings = 0;
        for (let index = Math.ceil(start * rate); index < Math.floor(end * rate); index++) if (wave[index - 1] <= 0 && wave[index] > 0) crossings++;
        return crossings / (end - start);
      };
      assert.ok(frequency(.105, .155) > frequency(.015, .065) * 1.4);
    }
  }
  for (const rate of [0, -1, NaN, Infinity, 7999, 192001]) assert.throws(() => sounds.makeHoverWave(rate), /Unsupported sample rate/);
  for (const variant of [-1, 3, .5, NaN, Infinity]) assert.throws(() => sounds.makeHoverWave(48000, variant), /Unsupported hover sound/);
});
