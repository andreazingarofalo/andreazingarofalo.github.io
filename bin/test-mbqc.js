// Physics checks for the MBQC page. Run with: node bin/test-mbqc.js
const assert = require("node:assert");
const mbqc = require("../assets/js/games/mbqc.js");
const { MBQC_LEVELS } = require("../assets/js/games/mbqc-game.js");
const near = (a, b, tol = 1e-9) => assert(Math.abs(a - b) < tol, `${a} is not ${b}`);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Introduction to Measurement-Based Quantum Computation: every level starts unsolved and its answer works.
for (const L of MBQC_LEVELS) {
  const goal = mbqc.circuitMap(L.wires.length, L.target);
  const solves = (settings) => {
    const plan = mbqc.corrections(L, settings);
    return !!plan && mbqc.sameUpToPauli(plan.map, goal);
  };
  assert(solves(L.answer), `${L.name}: the answer does not work`);
  assert(L.links || !solves(L.start), `${L.name}: already solved at the start`);
}
// Whatever the outcomes, a run gives the predicted circuit up to the flips it reports.
const mask = (bits) => bits.reduce((m, bit, i) => m | (bit << i), 0);
for (let i = 0; i < 3000; i++) {
  const n = pick([3, 4]);
  const board = { rows: n, cols: n, wires: pick([[0], [0, n - 1], [0, 1, 2]]) };
  const settings = Array.from({ length: n * n }, () => pick([0, 90, "Z", 45, -45]));
  const plan = mbqc.corrections(board, settings);
  if (!plan) continue;
  const run = mbqc.runPattern(board, settings, plan);
  const expected = mbqc.applyPauli(plan.map, mask(run.left.map((f) => f[0])), mask(run.left.map((f) => f[1])));
  assert(mbqc.sameMap(mbqc.branchMap(board, run.used, run.outcomes), expected));
}
assert.equal(Object.keys(mbqc.cliffordTable(2)).length, 720);

// The gate circuit on the page, simulated gate by gate, is the same map as the measurement pattern.
// A state is an object from bit strings (one character per row, "-" if the row is empty) to [re, im].
function runGates(b, settings, input) {
  let state = { ["-".repeat(b.rows)]: [1, 0] };
  const put = (s, r, x) => s.slice(0, r) + x + s.slice(r + 1);
  const each = (f) => {
    const next = {};
    for (const [s, [x, y]] of Object.entries(state))
      for (const [t, p, q] of f(s)) {
        next[t] ??= [0, 0];
        next[t][0] += x * p - y * q;
        next[t][1] += x * q + y * p;
      }
    state = next;
  };
  const h = Math.SQRT1_2;
  for (const { op, v } of mbqc.readCircuit(b, settings)) {
    const r = Math.floor(v / b.cols);
    const a = (-settings[v] * Math.PI) / 180;
    if (op === "start" && mbqc.isInput(b, v)) each((s) => [[put(s, r, String((input >> b.wires.indexOf(r)) & 1)), 1, 0]]);
    else if (op === "start") each((s) => ["0", "1"].map((x) => [put(s, r, x), h, 0]));
    else if (op === "CZ") each((s) => [[s, s[r] === "1" && s[r - 1] === "1" ? -1 : 1, 0]]);
    else if (op === "measure" && settings[v] === "Z") each((s) => (s[r] === "0" ? [[put(s, r, "-"), 1, 0]] : []));
    else if (op === "step" || op === "measure")
      each((s) => {
        const [p, q] = s[r] === "1" ? [h * Math.cos(a), h * Math.sin(a)] : [h, 0];
        if (op === "measure") return [[put(s, r, "-"), p, q]];
        return [
          [put(s, r, "0"), p, q],
          [put(s, r, "1"), s[r] === "1" ? -p : p, s[r] === "1" ? -q : q],
        ];
      });
  }
  return state;
}
let compared = 0;
for (let i = 0; i < 1500; i++) {
  const [rows, cols] = [pick([1, 2, 3, 4]), pick([2, 3, 4, 5])];
  const board = { rows, cols, wires: rows > 1 ? pick([[0], [0, rows - 1]]) : [0] };
  const settings = Array.from({ length: rows * cols }, () => pick([0, 0, 90, "Z", 45, -45]));
  const [re, im] = mbqc.branchMap(board, settings);
  const n = 2 ** board.wires.length;
  const gates = [];
  for (let input = 0; input < n; input++) {
    const state = runGates(board, settings, input);
    for (let out = 0; out < n; out++) {
      const s = Array.from({ length: rows }, (_, r) => (board.wires.includes(r) ? (out >> board.wires.indexOf(r)) & 1 : "-")).join("");
      gates.push(state[s] || [0, 0]);
    }
  }
  // Equal up to one overall factor, so all the 2 x 2 minors vanish.
  const top = re.reduce((m, x, j) => (Math.hypot(x, im[j]) > Math.hypot(re[m], im[m]) ? j : m), 0);
  const size = Math.hypot(re[top], im[top]);
  if (size < 1e-9) {
    assert(gates.every(([x, y]) => Math.hypot(x, y) < 1e-9));
    continue;
  }
  assert(Math.hypot(...gates[top]) > 1e-9);
  gates.forEach(([x, y], j) => {
    const [p, q] = gates[top];
    assert(Math.abs(x * re[top] - y * im[top] - (p * re[j] - q * im[j])) < 1e-9);
    assert(Math.abs(x * im[top] + y * re[top] - (p * im[j] + q * re[j])) < 1e-9);
  });
  compared++;
}
assert(compared > 1000);

// Output states: known cases, then the exact short form of random Clifford patterns.
const outputOf = (circuit, inputs) => {
  const state = mbqc.outputState(mbqc.circuitMap(inputs.length, circuit), inputs);
  return [...inputs.map((_, w) => mbqc.wireState(state, w)), mbqc.ket(state)];
};
assert.deepEqual(outputOf([["H", [0]]], ["|1⟩"]), ["|−⟩", "(|0⟩ − |1⟩)/√2"]);
assert.deepEqual(outputOf([["S", [0]]], ["|+⟩"]), ["|+𝑖⟩", "(|0⟩ + 𝑖|1⟩)/√2"]);
assert.deepEqual(outputOf([["T", [0]]], ["|+⟩"]), ["|T⟩", null]);
assert.deepEqual(outputOf([["∜X", [0]]], ["|0⟩"]), ["H|T⟩", null]);
// What T and T† make of the other states: |T> with a flip. An X flip of |T> has the opposite angle.
for (const [gate, input, name] of [
  ["T", "|−⟩", "Z|T⟩"],
  ["T", "|+𝑖⟩", "XZ|T⟩"],
  ["T", "|−𝑖⟩", "X|T⟩"],
  ["T†", "|+⟩", "X|T⟩"],
])
  assert.equal(outputOf([[gate, [0]]], [input])[0], name);
assert.equal(outputOf([["∜X", [0]]], ["|1⟩"])[0], "XH|T⟩");
// States without a name are written out: here (|0> + (√2+i)|1>)/2, then one with an opposite phase, then two on two wires.
const THT = (last) => ["T", "H", last].map((g) => [g, [0]]);
assert.equal(outputOf([...THT("T†"), ["H", [0]]], ["|+⟩"])[0], "0.50|0⟩ + 0.87𝑒^{𝑖35°}|1⟩");
assert.equal(outputOf(THT("T†"), ["|+⟩"])[0], "0.92|0⟩ + 0.38𝑒^{−𝑖135°}|1⟩");
assert.deepEqual(mbqc.spell(mbqc.outputState(mbqc.circuitMap(2, THT("T†")), ["|+⟩", "|0⟩"])), ["0.92|0⟩ + 0.38𝑒^{−𝑖135°}|1⟩", "|0⟩"]);
assert.deepEqual(outputOf([["CNOT", [0, 1]]], ["|1⟩", "|0⟩"]), ["|1⟩", "|1⟩", "|11⟩"]);
assert.deepEqual(outputOf([["CNOT", [0, 1]]], ["|+⟩", "|0⟩"]), [null, null, "(|00⟩ + |11⟩)/√2"]);
assert.deepEqual(outputOf([["CZ", [0, 1]]], ["|1⟩", "|+⟩"]).slice(0, 2), ["|1⟩", "|−⟩"]);
assert.deepEqual(outputOf([["SWAP", [0, 1]]], ["|0⟩", "|+𝑖⟩"]).slice(0, 2), ["|+𝑖⟩", "|0⟩"]);
for (let i = 0; i < 1000; i++) {
  const board = { rows: 3, cols: 3, wires: [0, 2] };
  const plan = mbqc.corrections(
    board,
    Array.from({ length: 9 }, () => pick([0, 90, "Z"]))
  );
  if (!plan) continue;
  const short = mbqc.withFlips(2, mbqc.cliffordTable(2)[mbqc.cliffordKey(plan.map)], plan.map);
  assert(mbqc.sameMap(mbqc.circuitMap(2, short), plan.map));
}
// The states on top of the qubits: known steps on a line, then the outputs of random runs.
const line3 = { rows: 1, cols: 3, wires: [0] };
const steps = (outcomes, input) => mbqc.follow(line3, { used: [0, 0, 0], outcomes }, [0, 1], [input]);
assert.deepEqual(steps([0, 0], "|1⟩"), [{ 0: "|1⟩", 1: "|+⟩", 2: "|+⟩" }, { 1: "|−⟩", 2: "|+⟩" }, { 2: "|1⟩" }]);
assert.deepEqual(steps([1, 1], "|0⟩"), [{ 0: "|0⟩", 1: "|+⟩", 2: "|+⟩" }, { 1: "|+⟩", 2: "|+⟩" }, { 2: "|1⟩" }]);
const angles = MBQC_LEVELS.find((l) => l.name === "Angles");
assert.deepEqual(mbqc.corrections(angles, angles.answer).order, [0, 1]); // left to right, so the state can be followed
// A wire that bends through the row above: only some orders work, and not left to right.
const bent = [{ rows: 3, cols: 3, wires: [1] }, [45, 0, 0, 45, "Z", 0, "Z", "Z", "Z"]];
const bentPlan = mbqc.corrections(...bent);
for (let i = 0; i < 40; i++) {
  const run = mbqc.runPattern(...bent, bentPlan);
  const back = mbqc.applyPauli(mbqc.branchMap(bent[0], run.used, run.outcomes), run.left[0][0], run.left[0][1]);
  assert(mbqc.sameMap(back, bentPlan.map));
}
// In the proof of universality, a wire waits three steps with three measurements in Y.
const wait = [{ rows: 1, cols: 4, wires: [0] }, [90, 90, 90, 0]];
assert(mbqc.sameUpToPauli(mbqc.corrections(...wait).map, mbqc.circuitMap(1, [])));
let followed = 0;
for (let i = 0; i < 600; i++) {
  const [rows, cols] = [pick([1, 2, 3]), pick([2, 3, 4])];
  const board = { rows, cols, wires: rows > 1 ? pick([[0], [0, rows - 1]]) : [0] };
  const settings = Array.from({ length: rows * cols }, () => pick([0, 0, 90, "Z", 45, -45]));
  const plan = mbqc.corrections(board, settings);
  if (!plan) continue;
  const inputs = board.wires.map(() => pick(Object.keys(mbqc.STATES)));
  const run = mbqc.runPattern(board, settings, plan);
  const flipped = mbqc.applyPauli(plan.map, mask(run.left.map((f) => f[0])), mask(run.left.map((f) => f[1])));
  const last = mbqc.follow(board, run, plan.order, inputs).at(-1);
  const state = mbqc.outputState(flipped, inputs);
  board.wires.forEach((r, w) => assert.equal(last[r * cols + cols - 1], mbqc.wireState(state, w)));
  followed++;
}
assert(followed > 100);

// The circuit of levels 1 and 2: with the flips undone, a line always gives the state on the page.
const asState = (state) => [0, 1].map((p) => state.flatMap(() => state.map((a) => a[p])));
for (let i = 0; i < 1000; i++) {
  const board = { rows: 1, cols: pick([2, 3, 4, 5]), wires: [0] };
  const settings = Array.from({ length: board.cols }, () => pick([0, "Z"]));
  const inputs = [pick(Object.keys(mbqc.STATES))];
  const { outcomes, left } = mbqc.runLine(board, settings, inputs);
  const real = mbqc.outputState(mbqc.branchMap(board, settings, outcomes), inputs);
  const ref = mbqc.reference(board, settings);
  const shown = mbqc.isUnitary(ref.map) ? mbqc.outputState(ref.map, inputs) : mbqc.patternOutput(board, settings, inputs);
  assert(mbqc.sameMap(mbqc.applyPauli(asState(real), ...left[0]), asState(shown)));
}

// Levels 1 and 2: of all measurements and corrections, only one choice is always right.
const [step, teleport] = MBQC_LEVELS;
const arrive = (L, settings, gates) => mbqc.arriving(L, [...settings, 0], gates, L.target);
const choices = (list, n) => (n ? choices(list, n - 1).flatMap((c) => list.map((x) => [...c, x])) : [[]]);
for (const [L, gates] of [
  [step, ["X"]],
  [teleport, ["Z", "X"]],
]) {
  const n = L.cols - 1;
  const works = choices([0, "Z"], n).flatMap((s) => choices(["", "X", "Z"], n).flatMap((g) => (arrive(L, s, g).length === 3 ? [[s, g]] : [])));
  assert.deepEqual(works, [[Array(n).fill(0), gates]]);
  assert.deepEqual(mbqc.lineFlips(Array(n + 1).fill(0)), gates);
}
// With a Z only a bit gets through: at best the two states that this Z tells apart.
assert.deepEqual(arrive(step, ["Z"], [""]), ["|0⟩", "|1⟩"]);
assert.deepEqual(arrive(teleport, ["Z", 0], ["Z", "X"]), ["|0⟩", "|1⟩"]);
assert.deepEqual(arrive(teleport, [0, "Z"], ["Z", ""]), ["|+⟩"]);
assert.deepEqual(arrive(teleport, ["Z", "Z"], ["Z", "X"]), []);
assert.deepEqual(arrive(teleport, [0, 0], ["", "X"]), ["|0⟩", "|1⟩"]);

// The comments of levels 1 and 2 say this about every choice.
for (const L of [step, teleport])
  for (const s of choices([0, "Z"], L.cols - 1))
    for (const g of choices(["", "X", "Z"], L.cols - 1)) {
      const { kind, right, out } = mbqc.judge(L, [...s, 0], g, L.target);
      const each = mbqc.INPUTS.map((name) => mbqc.ends(L, [...s, 0], [name], g));
      assert.equal(kind === "right" || kind === "flips", !s.includes("Z"));
      if (kind === "flips") assert(right.length < 3);
      if (kind === "bit") assert.deepEqual(right, s[0] === "Z" ? ["|0⟩", "|1⟩"] : ["|+⟩"]);
      if (kind === "turned") assert(right.length === 0 && each[0].length === 1 && each[1].length === 1 && each[0][0] !== each[1][0]);
      if (kind === "fixed") assert(right.length === 1 && each.every((e) => e.join() === out[0]));
      if (kind === "random") assert(right.length === 0 && out.length === 2 && each.every((e) => e.length === 2));
    }
// When a pattern loses only part of the input, the output still depends on it.
assert(mbqc.ignoresInput(mbqc.reference({ rows: 1, cols: 2, wires: [0] }, ["Z", 0]).map));
assert(!mbqc.ignoresInput(mbqc.reference({ rows: 1, cols: 2, wires: [0] }, [0, 0]).map));
assert(!mbqc.ignoresInput(mbqc.reference({ rows: 2, cols: 2, wires: [0, 1] }, ["Z", 0, 0, 0]).map));
assert(mbqc.ignoresInput(mbqc.reference({ rows: 2, cols: 2, wires: [0, 1] }, ["Z", 0, "Z", 0]).map));

// The state at the blue line: known states, written in the shortest way, then whole circuits against the engine.
const plusses = [0, 1, 2].map((w) => ["start", w, "|+⟩"]);
const spelled = (steps, wanted) => mbqc.spell(mbqc.runCircuit(steps, wanted).state);
assert.deepEqual(spelled(plusses), ["|+⟩", "|+⟩", "|+⟩"]);
assert.deepEqual(spelled([...plusses, ["CZ", 0, 1]]), ["(|0+⟩ + |1−⟩)/√2", "|+⟩"]);
assert.deepEqual(spelled([...plusses, ["CZ", 0, 1], ["CZ", 1, 2]]), ["(|+0+⟩ + |−1−⟩)/√2"]);
assert.deepEqual(spelled([...plusses.slice(1), ["CZ", 1, 2], ["gate", 2, "H"]]), ["(|00⟩ + |11⟩)/√2"]);
const swapped = mbqc.runCircuit([
  ["start", 0, "|0⟩"],
  ["start", 1, "|+⟩"],
]).state;
assert.deepEqual(mbqc.spell(mbqc.reorder(swapped, [1, 0])), ["|+⟩", "|0⟩"]);
for (const L of [step, teleport])
  for (const s of choices([0, "Z"], L.cols - 1))
    for (const g of choices(["", "X", "Z"], L.cols - 1))
      for (const name of mbqc.INPUTS)
        for (const wanted of choices([0, 1], L.cols - 1)) {
          const sites = Array.from({ length: L.cols - 1 }, (_, v) => v);
          const steps = [
            ...plusses.slice(0, L.cols).map((p, v) => (v ? p : ["start", 0, name])),
            ...sites.map((v) => ["CZ", v, v + 1]),
            ...sites.map((v) => ["measure", v, s[v]]),
            ...sites.filter((v) => g[v]).map((v) => ["fix", L.cols - 1, g[v], v]),
          ];
          const { state, outcomes } = mbqc.runCircuit(steps, wanted);
          const real = sites.map((v) => outcomes[v]);
          assert.equal(mbqc.spell(state)[0], mbqc.wireState(mbqc.corrected(L, [...s, 0], [name], real, g), 0));
        }

// The end of the blue line is the output of the circuit, for patterns that are circuits.
const overlapOf = (p, q) =>
  Math.hypot(...[0, 1].map((k) => p.reduce((n, a, i) => n + (k ? a[0] * q[i][1] - a[1] * q[i][0] : a[0] * q[i][0] + a[1] * q[i][1]), 0)));
let ended = 0;
for (let i = 0; i < 1500; i++) {
  const [rows, cols] = [pick([1, 2, 3]), pick([2, 3, 4])];
  const board = { rows, cols, wires: rows > 1 ? pick([[0], [0, rows - 1]]) : [0] };
  const settings = Array.from({ length: rows * cols }, () => pick([0, 0, 90, "Z", 45, -45]));
  const ref = mbqc.reference(board, settings);
  if (!ref || !mbqc.isUnitary(ref.map)) continue;
  const inputs = board.wires.map(() => pick(mbqc.INPUTS));
  near(overlapOf(mbqc.patternOutput(board, settings, inputs), mbqc.outputState(ref.map, inputs)), 1);
  ended++;
}
assert(ended > 200);

// The level on links: one wire for each qubit, or one for each row, give the same output for every input.
const square = MBQC_LEVELS.find((l) => l.links);
for (const inputs of choices(mbqc.INPUTS, 2)) {
  const whole = mbqc.runCircuit([
    ...[inputs[0], "|+⟩", inputs[1], "|+⟩"].map((name, v) => ["start", v, name]),
    ...[
      [0, 2],
      [0, 1],
      [2, 3],
      [1, 3],
    ].map(([u, v]) => ["CZ", u, v]),
    ["measure", 0, 0],
    ["measure", 2, 0],
  ]);
  assert.deepEqual(whole.wires, [1, 3]);
  near(overlapOf(whole.state, mbqc.patternOutput(square, square.answer, inputs)), 1);
  near(overlapOf(whole.state, mbqc.outputState(mbqc.circuitMap(2, square.target), inputs)), 1);
}

// Patterns that lose part of the input: whatever the outcomes, the output is the state on the page, up to flips.
let lost = 0;
for (let i = 0; i < 4000; i++) {
  const [rows, cols] = [pick([1, 2, 3]), pick([2, 3, 4])];
  const board = { rows, cols, wires: rows > 1 ? pick([[0], [0, rows - 1]]) : [0] };
  const settings = Array.from({ length: rows * cols }, () => pick([0, 90, "Z"]));
  const ref = mbqc.reference(board, settings);
  if (ref && mbqc.isUnitary(ref.map)) continue;
  const inputs = board.wires.map(() => pick(Object.keys(mbqc.STATES)));
  const shown = mbqc.patternOutput(board, settings, inputs);
  const outcomes = settings.map(() => pick([0, 1]));
  const real = mbqc.outputState(mbqc.branchMap(board, settings, outcomes), inputs);
  if (real.flat().some(Number.isNaN)) continue; // impossible outcomes
  assert(shown);
  const asMap = (state) => [0, 1].map((p) => state.flatMap(() => state.map((a) => a[p])));
  assert(mbqc.sameUpToPauli(asMap(shown), asMap(real)), JSON.stringify({ board, settings, inputs }));
  lost++;
}
assert(lost > 300);
const oneStep = { rows: 1, cols: 2, wires: [0] };
for (const name of Object.keys(mbqc.STATES)) assert.equal(mbqc.wireState(mbqc.patternOutput(oneStep, ["Z", 0], [name]), 0), "|+⟩");
console.log("All MBQC checks passed.");
