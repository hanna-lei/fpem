'use strict';

// Regression test for locker placement on the same physical wall when two
// candidate cells share that wall.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const JS_DIR = path.join(__dirname, '..', 'js');
function noop() {}
function makeCtx() { return new Proxy({}, { get: () => noop }); }
function makeCanvas() {
  return { width: 0, height: 0, getContext: () => makeCtx(), addEventListener: noop };
}

let randomState = 0x12345678;
const deterministicMath = Object.create(Math);
deterministicMath.random = function () {
  randomState = (randomState * 1664525 + 1013904223) >>> 0;
  return randomState / 0x100000000;
};

const canvas = makeCanvas();
const sandbox = {
  console: { log: noop, error: console.error },
  performance: { now: () => 0 },
  Date,
  Math: deterministicMath,
  JSON, Object, Array, Uint8Array, Int32Array, Float64Array,
  setTimeout: noop, setInterval: noop, requestAnimationFrame: noop,
  addEventListener: noop,
};
sandbox.window = sandbox;
sandbox.Image = function () { this.onload = null; };
sandbox.Audio = function () { return { loop: false, volume: 0, play: noop, pause: noop, addEventListener: noop }; };
sandbox.document = {
  getElementById: () => canvas,
  createElement: () => makeCanvas(),
  addEventListener: noop,
  fonts: { ready: Promise.resolve(), load: () => Promise.resolve() },
};
vm.createContext(sandbox);

const MODULES = [
  'constants.js', 'sprites.js', 'state.js', 'rng.js', 'grid.js',
  'maze-helpers.js', 'corners.js', 'maze.js', 'pathfinding.js',
  'game-start.js',
];
for (const file of MODULES) {
  vm.runInContext(fs.readFileSync(path.join(JS_DIR, file), 'utf8'), sandbox, { filename: file });
}

const F = sandbox.window.FPEM;
const state = F.state;
state.itemsEnabled = false;
state.assignmentsEnabled = false;
state.darknessEnabled = false;
state.lockersEnabled = true;
state.lockerCount = 100;

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x &&
    a.y < b.y + b.h && a.y + a.h > b.y;
}

let totalLockers = 0;
for (let round = 0; round < 60; round++) {
  F.startGame({ autoStart: false });
  totalLockers += state.lockers.length;
  for (let i = 0; i < state.lockers.length; i++) {
    for (let j = i + 1; j < state.lockers.length; j++) {
      assert(!overlap(state.lockers[i], state.lockers[j]),
        `round ${round}: lockers ${i} and ${j} overlap`);
    }
  }
}

assert(totalLockers > 0, 'generated rounds should contain lockers');
console.log(`locker-overlap: 60 rounds, ${totalLockers} lockers, no overlaps`);
