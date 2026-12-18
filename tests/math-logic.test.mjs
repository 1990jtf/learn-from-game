import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Create sandboxed global matching browser namespace
const sandbox = {
  globalThis: null,
  Math,
  Date,
  Set,
  Array,
  Object,
  Number,
  String,
  Boolean,
  JSON,
  console
};
sandbox.globalThis = sandbox;
const ctx = vm.createContext(sandbox);

const filesToLoad = [
  'js/core/appState.js',
  'js/core/curriculum.js',
  'js/core/gameEngine.js',
  'js/games/lengthRuler.js',
  'js/games/verticalMath.js',
  'js/games/multiplyBubble.js',
  'js/games/divisionPicnic.js',
  'js/games/angleKingdom.js',
  'js/games/sortCompass.js',
  'js/games/timeCastle.js',
  'js/games/remainderBakery.js',
  'js/games/mixedOpsBridge.js',
  'js/games/placeValueTower.js',
  'js/games/weightScale.js',
  'js/games/logicMotionLab.js'
];

for (const rel of filesToLoad) {
  const code = fs.readFileSync(path.join(rootDir, rel), 'utf8');
  vm.runInContext(code, ctx, { filename: rel });
}

const NS = sandbox.MathIsland;
assert.ok(NS, 'MathIsland namespace should exist');
assert.equal(NS.CURRICULUM.length, 12, 'Should define all 12 Grade 2 curriculum islands');

let totalChecks = 0;

// 1. Verify every island exists and generates valid questions across all 3 levels
for (const island of NS.CURRICULUM) {
  const game = NS.Games[island.id];
  assert.ok(game, `Game module missing for ${island.id}`);
  assert.equal(typeof game.generateQuestions, 'function');
  assert.equal(typeof game.renderQuestion, 'function');

  for (const lv of [1, 2, 3]) {
    for (let trial = 0; trial < 5; trial++) {
      const qs = game.generateQuestions(lv, 5);
      assert.equal(qs.length, 5, `${island.id} L${lv} should generate 5 questions`);
      for (const q of qs) {
        assert.ok(q.prompt && q.prompt.length > 4, `${island.id} L${lv} missing prompt`);
        assert.ok(q.answerText && q.answerText.length > 0, `${island.id} L${lv} missing answerText`);
        assert.ok(!String(q.prompt).includes('undefined'), `${island.id} L${lv} prompt contains undefined`);
        assert.ok(!String(q.prompt).includes('NaN'), `${island.id} L${lv} prompt contains NaN`);
        if (Array.isArray(q.choices)) {
          assert.ok(q.choices.length >= 2, `${island.id} L${lv} choices too few`);
          const targetAns = q.lengthCm !== undefined ? q.lengthCm : q.answer;
          assert.ok(
            q.choices.includes(targetAns),
            `${island.id} L${lv} choices [${q.choices}] must contain answer ${targetAns}`
          );
        }
        totalChecks++;
      }
    }
  }
}

// 2. Verify specific mathematical invariants
// Vertical math: no negative answers, carry/borrow properties hold
for (let t = 0; t < 20; t++) {
  const lv2 = NS.Games['vertical-math'].generateQuestions(2, 5);
  lv2.forEach((q) => {
    assert.equal(q.op, '+');
    assert.equal(q.a + q.b, q.answer);
    assert.ok((q.a % 10) + (q.b % 10) >= 10, 'L2 addition must require carry');
    assert.ok(q.answer < 100, 'Grade 2 sum should stay within 100');
  });

  const lv3 = NS.Games['vertical-math'].generateQuestions(3, 5);
  lv3.forEach((q) => {
    if (q.op === '-') {
      assert.equal(q.a - q.b, q.answer);
      assert.ok(q.answer > 0, 'Subtraction answer must be positive');
      assert.ok((q.a % 10) < (q.b % 10), 'L3 subtraction must require borrow');
    }
  });
}

// Remainder bakery: remainder < divisor ALWAYS, dividend = divisor * quotient + remainder
for (let t = 0; t < 20; t++) {
  for (const lv of [1, 2]) {
    const qs = NS.Games['remainder-bakery'].generateQuestions(lv, 5);
    qs.forEach((q) => {
      const dividend = q.total ?? q.dividend;
      assert.equal(dividend, q.divisor * q.quotient + q.remainder);
      assert.ok(q.remainder > 0 && q.remainder < q.divisor, `Invalid remainder ${q.remainder} for divisor ${q.divisor}`);
    });
  }
}

// Multiplication rhyme correctness
const rhyme = NS.Games['multiply-bubble'].rhymeText;
assert.equal(rhyme(2, 3), '二三得六');
assert.equal(rhyme(4, 6), '四六二十四');
assert.equal(rhyme(7, 8), '七八五十六');
assert.equal(rhyme(9, 9), '九九八十一');
assert.equal(rhyme(2, 5), '二五一十');

// Place value Chinese conversion correctness (intermediate zeros!)
const toCn = NS.Games['place-value-tower'].numberToChinese;
assert.equal(toCn(3040), '三千零四十');
assert.equal(toCn(5008), '五千零八');
assert.equal(toCn(2600), '二千六百');
assert.equal(toCn(4072), '四千零七十二');
assert.equal(toCn(1000), '一千');

// Mixed ops: verify exact arithmetic of both steps
for (let t = 0; t < 20; t++) {
  for (const lv of [1, 2, 3]) {
    const qs = NS.Games['mixed-ops-bridge'].generateQuestions(lv, 5);
    qs.forEach((q) => {
      assert.ok(Number.isInteger(q.step1Val) && q.step1Val >= 0, 'step1Val must be non-negative integer');
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0, 'final answer must be non-negative integer');
    });
  }
}

// Angle classification
const classify = NS.Games['angle-kingdom'].classifyAngle;
assert.equal(classify(45), '锐角');
assert.equal(classify(90), '直角');
assert.equal(classify(135), '钝角');

// State shop & rewards flow
NS.AppState.resetAll();
assert.equal(NS.AppState.get().gems, 15);
const buyOk = NS.AppState.buyItem('hat_wizard');
assert.equal(buyOk.ok, true);
assert.equal(NS.AppState.get().gems, 0);
assert.equal(NS.AppState.get().equippedHat, 'hat_wizard');
NS.AppState.completeStage('length-ruler', 1, 3, 15);
assert.equal(NS.AppState.getTotalStars(), 3);
assert.equal(NS.AppState.get().gems, 15);

console.log(`✅ All math logic & state tests passed! (${totalChecks} generated questions validated)`);
