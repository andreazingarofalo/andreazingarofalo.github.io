// Introduction to Measurement-Based Quantum Computation: patterns of one-qubit measurements on a cluster state, read as quantum circuits.
// Conventions of R. Jozsa, "An introduction to measurement based quantum computation", quant-ph/0508124:
// M(t) = {|0> +- e^{it}|1>}; one step along a line applies H P(-t), up to an X that depends on the outcome.
// A board has rows and cols; wires lists the rows with an input on the left and an output on the right.
// The setting of a site is "Z" (cut) or the angle t in degrees: 0 is X, 90 is Y. Sites are numbered row by row.
const siteOf = (b, r, c) => r * b.cols + c;
const isOutput = (b, v) => v % b.cols === b.cols - 1 && b.wires.includes(Math.floor(v / b.cols));
const isInput = (b, v) => v % b.cols === 0 && b.wires.includes(Math.floor(v / b.cols));
const isClifford = (t) => t === "Z" || t % 90 === 0;

function neighbours(b, v) {
  const r = Math.floor(v / b.cols);
  const c = v % b.cols;
  return [r > 0 && v - b.cols, r < b.rows - 1 && v + b.cols, c > 0 && v - 1, c < b.cols - 1 && v + 1].filter((u) => u !== false);
}

// The map from inputs to outputs for given outcomes, as a 2^k x 2^k matrix [re, im] with entry [out + 2^k * in].
// Each input starts entangled with a reference qubit; the sweep keeps only one column and a bit in memory.
function branchMap(b, settings, outcomes = []) {
  let live = []; // which site each bit of the index stands for; references are "r0", "r1"...
  let re = [1];
  let im = [0];
  const add = (name, column) => {
    const n = re.length;
    const [r2, i2] = [new Array(2 * n), new Array(2 * n)];
    for (let i = 0; i < 2 * n; i++) {
      const f = column(i % n, i >= n ? 1 : 0);
      r2[i] = re[i % n] * f;
      i2[i] = im[i % n] * f;
    }
    [re, im] = [r2, i2];
    live.push(name);
  };
  const cz = (u, v) => {
    const mask = (1 << live.indexOf(u)) | (1 << live.indexOf(v));
    for (let i = 0; i < re.length; i++)
      if ((i & mask) === mask) {
        re[i] = -re[i];
        im[i] = -im[i];
      }
  };
  const project = (v) => {
    const bit = live.indexOf(v);
    const s = outcomes[v] ? 1 : 0;
    const t = settings[v];
    const angle = t === "Z" ? 0 : (-t * Math.PI) / 180 + s * Math.PI;
    const [a0, ar, ai] = t === "Z" ? [1 - s, s, 0] : [Math.SQRT1_2, Math.SQRT1_2 * Math.cos(angle), Math.SQRT1_2 * Math.sin(angle)];
    const half = re.length / 2;
    const [r2, i2] = [new Array(half), new Array(half)];
    for (let j = 0; j < half; j++) {
      const low = j & ((1 << bit) - 1);
      const i0 = ((j >> bit) << (bit + 1)) | low;
      const i1 = i0 | (1 << bit);
      r2[j] = a0 * re[i0] + ar * re[i1] - ai * im[i1];
      i2[j] = a0 * im[i0] + ar * im[i1] + ai * re[i1];
    }
    [re, im] = [r2, i2];
    live.splice(bit, 1);
  };
  for (let c = 0; c < b.cols; c++) {
    for (let r = 0; r < b.rows; r++) {
      const v = siteOf(b, r, c);
      if (isInput(b, v)) {
        const ref = `r${b.wires.indexOf(r)}`;
        add(ref, () => 1);
        const bit = live.length - 1;
        add(v, (i, x) => (((i >> bit) & 1) === x ? 1 : 0));
      } else add(v, () => Math.SQRT1_2);
      if (r > 0) cz(v, v - b.cols);
      if (c > 0) cz(v, v - 1);
      if (c > 0) project(v - 1);
    }
  }
  for (let r = 0; r < b.rows; r++) if (!b.wires.includes(r)) project(siteOf(b, r, b.cols - 1));
  const k = b.wires.length;
  const order = [...b.wires.map((r) => siteOf(b, r, b.cols - 1)), ...b.wires.map((_, i) => `r${i}`)].map((n) => live.indexOf(n));
  const map = [new Array(4 ** k), new Array(4 ** k)];
  for (let i = 0; i < 4 ** k; i++) {
    let from = 0;
    for (let j = 0; j < 2 * k; j++) from |= ((i >> j) & 1) << order[j];
    map[0][i] = re[from];
    map[1][i] = im[from];
  }
  return map;
}

const isZero = ([re, im]) => re.every((x, i) => Math.hypot(x, im[i]) < 1e-9);

// Outcomes that can really happen together: all 0, except where the circuit makes 0 impossible.
// Each input is half of an entangled pair, so this covers every input at once.
function reference(b, settings) {
  const steps = patternSteps(
    b,
    settings,
    b.wires.map(() => "|+⟩")
  );
  const pair = (v) => [
    ["start", `r${v}`, "|+⟩"],
    ["CZ", v, `r${v}`],
    ["gate", `r${v}`, "H"],
  ];
  const run = runCircuit(steps.flatMap(([v, step]) => [step, ...(step[0] === "start" && isInput(b, v) ? pair(v) : [])]));
  const outcomes = settings.map(() => 0);
  for (const [v, [op, wire]] of steps) if (op === "measure") outcomes[v] = run.outcomes[wire];
  return { outcomes, map: branchMap(b, settings, outcomes) };
}

function isUnitary([re, im]) {
  const d = Math.sqrt(re.length);
  let norm = 0;
  for (let a = 0; a < d; a++)
    for (let c = a; c < d; c++) {
      let [x, y] = [0, 0];
      for (let o = 0; o < d; o++) {
        const [p, q] = [o + d * a, o + d * c];
        x += re[p] * re[q] + im[p] * im[q];
        y += re[p] * im[q] - im[p] * re[q];
      }
      if (a === 0 && c === 0) norm = x;
      if (norm < 1e-12 || Math.abs(x - (a === c ? norm : 0)) > 1e-6 * norm || Math.abs(y) > 1e-6 * norm) return false;
    }
  return true;
}

// True if the output does not depend on the input: all the columns of the map are parallel.
function ignoresInput([re, im]) {
  const d = Math.sqrt(re.length);
  const dot = (i, j) => {
    let [x, y] = [0, 0];
    for (let o = 0; o < d; o++) {
      x += re[o + d * i] * re[o + d * j] + im[o + d * i] * im[o + d * j];
      y += re[o + d * i] * im[o + d * j] - im[o + d * i] * re[o + d * j];
    }
    return x * x + y * y;
  };
  return re.every(
    (_, n) => Math.abs(dot(Math.floor(n / d), n % d) - Math.sqrt(dot(Math.floor(n / d), Math.floor(n / d)) * dot(n % d, n % d))) < 1e-9
  );
}

// X^x Z^z on the outputs, with x and z as bit masks.
function applyPauli([re, im], x, z) {
  const d = Math.sqrt(re.length);
  const out = [new Array(re.length), new Array(re.length)];
  const parity = (n) => (n ? 1 ^ parity(n & (n - 1)) : 0);
  for (let i = 0; i < d; i++)
    for (let o = 0; o < d; o++) {
      const s = parity(o & z) ? -1 : 1;
      out[0][(o ^ x) + d * i] = s * re[o + d * i];
      out[1][(o ^ x) + d * i] = s * im[o + d * i];
    }
  return out;
}

// Equality up to a global factor.
function sameMap(a, b) {
  let [x, y, na, nb] = [0, 0, 0, 0];
  for (let i = 0; i < a[0].length; i++) {
    x += a[0][i] * b[0][i] + a[1][i] * b[1][i];
    y += a[0][i] * b[1][i] - a[1][i] * b[0][i];
    na += a[0][i] ** 2 + a[1][i] ** 2;
    nb += b[0][i] ** 2 + b[1][i] ** 2;
  }
  return x * x + y * y > (1 - 1e-6) * na * nb;
}

function sameUpToPauli(a, b) {
  const d = Math.sqrt(a[0].length);
  for (let x = 0; x < d; x++) for (let z = 0; z < d; z++) if (sameMap(applyPauli(a, x, z), b)) return true;
  return false;
}

// Gates act on a list of wires; the matrix has the same layout as in branchMap.
const GATES = {
  X: (m, [w]) => applyPauli(m, 1 << w, 0),
  Z: (m, [w]) => applyPauli(m, 0, 1 << w),
  H: ([re, im], [w]) => mix(re, im, w, (a, b) => [Math.SQRT1_2 * (a + b), Math.SQRT1_2 * (a - b)]),
  S: (m, [w]) => phase(m, 1 << w, 90),
  "S†": (m, [w]) => phase(m, 1 << w, -90),
  T: (m, [w]) => phase(m, 1 << w, 45),
  "T†": (m, [w]) => phase(m, 1 << w, -45),
  "√X": (m, w) => GATES.H(GATES.S(GATES.H(m, w), w), w),
  "∜X": (m, w) => GATES.H(GATES.T(GATES.H(m, w), w), w),
  CZ: (m, [u, w]) => phase(m, (1 << u) | (1 << w), 180),
  CNOT: (m, [u, w]) => GATES.H(GATES.CZ(GATES.H(m, [w]), [u, w]), [w]),
  SWAP: (m, [u, w]) => GATES.CNOT(GATES.CNOT(GATES.CNOT(m, [u, w]), [w, u]), [u, w]),
};
function mix(re, im, w, f) {
  const out = [re.slice(), im.slice()];
  for (let i = 0; i < re.length; i++)
    if (!((i >> w) & 1)) {
      const j = i | (1 << w);
      [out[0][i], out[0][j]] = f(re[i], re[j]);
      [out[1][i], out[1][j]] = f(im[i], im[j]);
    }
  return out;
}
function phase([re, im], mask, degrees) {
  const [c, s] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
  const d = Math.sqrt(re.length);
  const on = (i) => ((i % d) & mask) === mask;
  return [re.map((x, i) => (on(i) ? c * x - s * im[i] : x)), im.map((y, i) => (on(i) ? c * y + s * re[i] : y))];
}
// A circuit is a list of [gate, wires], first gate first.
function circuitMap(k, circuit) {
  const d = 2 ** k;
  let m = [Array.from({ length: d * d }, (_, i) => (i % d === Math.floor(i / d) ? 1 : 0)), new Array(d * d).fill(0)];
  for (const [g, wires] of circuit) m = GATES[g](m, wires);
  return m;
}

// How the Paulis X_w, Z_w at the input come out, as a string of bits: it fixes a Clifford up to Paulis.
// Returns null if the map is not Clifford.
function cliffordKey(m) {
  const d = Math.sqrt(m[0].length);
  const key = [];
  for (let w = 1; w < d; w *= 2)
    for (const isX of [true, false]) {
      const moved = [0, 1].map((p) =>
        m[p].map((_, i) => (isX ? m[p][(i % d) + d * (Math.floor(i / d) ^ w)] : (Math.floor(i / d) & w ? -1 : 1) * m[p][i]))
      );
      let found = null;
      for (let x = 0; x < d && !found; x++) for (let z = 0; z < d && !found; z++) if (sameMap(applyPauli(m, x, z), moved)) found = `${x},${z}`;
      if (!found) return null;
      key.push(found);
    }
  return key.join(" ");
}

// The shortest circuit for every Clifford on one or two wires: 6 and 720 of them, up to Paulis.
const cliffordTables = {};
function cliffordTable(k) {
  if (cliffordTables[k]) return cliffordTables[k];
  const moves = [];
  for (let w = 0; w < k; w++) for (const g of ["H", "S", "√X"]) moves.push([g, [w]]);
  if (k === 2) moves.push(["CZ", [0, 1]], ["CNOT", [0, 1]], ["CNOT", [1, 0]], ["SWAP", [0, 1]]);
  const start = circuitMap(k, []);
  const table = { [cliffordKey(start)]: [] };
  let layer = [[start, []]];
  while (layer.length) {
    const next = [];
    for (const [m, circuit] of layer)
      for (const move of moves) {
        const m2 = GATES[move[0]](m, move[1]);
        const key = cliffordKey(m2);
        if (key in table) continue;
        table[key] = [...circuit, move];
        next.push([m2, table[key]]);
      }
    layer = next;
  }
  return (cliffordTables[k] = table);
}

// Corrections: if site u gives the other outcome, find a product of the cluster's stabilisers that turns it back
// and acts trivially on the sites measured before. What it does to later sites and outputs is the byproduct.
function corrections(b, settings, ref = reference(b, settings)) {
  if (!ref || !isUnitary(ref.map)) return null;
  const sites = Array.from({ length: b.rows * b.cols }, (_, v) => v);
  const free = sites.filter((v) => !isInput(b, v));
  // Bits of the Pauli at site v as a function of which stabilisers X_w Z_N(w) are used (bit masks over sites).
  const xRow = (v) => (isInput(b, v) ? 0 : 1 << v);
  const zRow = (v) => neighbours(b, v).reduce((m, w) => (isInput(b, w) ? m : m | (1 << w)), 0);
  const flips = (v) => (settings[v] === "Z" ? xRow(v) : settings[v] % 180 === 0 ? zRow(v) : settings[v] % 90 === 0 ? xRow(v) ^ zRow(v) : zRow(v));
  const odd = (m) => {
    let p = 0;
    for (let n = m; n; n &= n - 1) p ^= 1;
    return p;
  };
  // The byproduct of u if the sites in "before" are measured first; null if the other outcome never happens.
  const byproductOf = (u, before) => {
    const equations = before.flatMap((v) => [[flips(v), 0], ...(isClifford(settings[v]) ? [] : [[xRow(v), 0]])]);
    equations.push([flips(u), 1], ...(isClifford(settings[u]) ? [] : [[xRow(u), 0]]));
    const solution = solve(equations, free);
    if (solution !== null) return Object.fromEntries(sites.map((v) => [v, [odd(xRow(v) & solution), odd(zRow(v) & solution)]]));
    // Some outcomes are not random at all, such as X on a lone |+>.
    const never = ref.outcomes.slice();
    never[u] ^= 1;
    return isZero(branchMap(b, settings, never)) ? null : undefined;
  };
  // Left to right where possible, as in Jozsa. The order is built from the last site back: a site can be the last one
  // if its correction leaves all the others alone, and taking it away only helps the others. So an order is found if there is one.
  const left = sites.filter((v) => !isOutput(b, v)).sort((u, v) => (u % b.cols) - (v % b.cols) || u - v);
  const order = [];
  const byproduct = {};
  while (left.length) {
    let i = left.length;
    let found;
    while (found === undefined && i--)
      found = byproductOf(
        left[i],
        left.filter((_, j) => j !== i)
      );
    if (found === undefined) return null;
    byproduct[left[i]] = found;
    order.unshift(...left.splice(i, 1));
  }
  return { order, byproduct, outcomes: ref.outcomes, map: ref.map };
}

// Linear equations over bits: each is [mask, value]. Returns one solution as a mask, or null.
function solve(equations, variables) {
  const rows = [];
  for (let [mask, value] of equations) {
    for (const r of rows) if (mask & (1 << r.pivot)) [mask, value] = [mask ^ r.mask, value ^ r.value];
    if (!mask) {
      if (value) return null;
      continue;
    }
    const pivot = variables.find((v) => mask & (1 << v));
    for (const r of rows) if (r.mask & (1 << pivot)) [r.mask, r.value] = [r.mask ^ mask, r.value ^ value];
    rows.push({ pivot, mask, value });
  }
  return rows.reduce((s, r) => (r.value ? s | (1 << r.pivot) : s), 0);
}

// One run with random outcomes. "used" are the angles really measured, after adapting them to earlier outcomes.
function runPattern(b, settings, plan, random = Math.random) {
  const frame = settings.map(() => [0, 0]);
  const outcomes = [];
  const used = settings.slice();
  for (const u of plan.order) {
    const [x, z] = frame[u];
    const t = settings[u];
    if (!isClifford(t) && x) used[u] = -t;
    const flip = t === "Z" ? x : t % 180 === 0 ? z : t % 90 === 0 ? x ^ z : z;
    const usual = plan.outcomes[u] ^ flip;
    outcomes[u] = plan.byproduct[u] ? (random() < 0.5 ? 0 : 1) : usual;
    if (outcomes[u] !== usual)
      frame.forEach((f, v) => {
        f[0] ^= plan.byproduct[u][v][0];
        f[1] ^= plan.byproduct[u][v][1];
      });
  }
  return { outcomes, used, left: b.wires.map((r) => frame[siteOf(b, r, b.cols - 1)]) };
}

// The gate circuit of a pattern, column by column, for outcomes 0. Each row is a wire. Z cuts a site out, a vertical
// link is a CZ, and a step to the right is a phase of -t, then H. A site with nothing on its right is measured.
function readCircuit(b, settings) {
  const live = (v) => isOutput(b, v) || settings[v] !== "Z";
  const ops = [];
  for (let c = 0; c < b.cols; c++) {
    const column = Array.from({ length: b.rows }, (_, r) => siteOf(b, r, c));
    for (const v of column) if (isInput(b, v) || (live(v) && (c === 0 || !live(v - 1)))) ops.push({ op: "start", v });
    for (const v of column) if (v >= b.cols && live(v) && live(v - b.cols)) ops.push({ op: "CZ", v });
    for (const v of column) {
      if (isOutput(b, v)) ops.push({ op: "out", v });
      else if (live(v) && c < b.cols - 1 && live(v + 1)) ops.push({ op: "step", v });
      else if (live(v) || isInput(b, v)) ops.push({ op: "measure", v });
    }
  }
  return ops;
}

// The same circuit with the X and Z gates that make it equal to the map, not only up to flips.
function withFlips(k, circuit, map) {
  const plain = circuitMap(k, circuit);
  for (let x = 0; x < 2 ** k; x++)
    for (let z = 0; z < 2 ** k; z++) {
      if (!sameMap(applyPauli(plain, x, z), map)) continue;
      const out = circuit.slice();
      for (let w = 0; w < k; w++) {
        const last = out.findLastIndex(([, wires]) => wires.includes(w));
        if ((z >> w) & 1) {
          if (last >= 0 && out[last][0] === "S") out[last] = ["S†", [w]];
          else out.push(["Z", [w]]);
        }
        if ((x >> w) & 1) out.push(["X", [w]]);
      }
      return out;
    }
  return null;
}

// On a line measured in X and Z: which flip each outcome 1 leaves on the last qubit, "X", "Z" or nothing.
// X moves the state on with an H, so earlier flips swap. Z starts again from a fresh |+>.
function lineFlips(settings) {
  let flips = [];
  settings.slice(0, -1).forEach((t) => {
    flips = t === "Z" ? [...flips.map(() => ""), "Z"] : [...flips.map((f) => ({ X: "Z", Z: "X" })[f] || ""), "X"];
  });
  return flips;
}

// A one-qubit state after an X and a Z flip, each 0 or 1.
function withPauli([a, b], [x, z]) {
  const [p, q] = x ? [b, a] : [a, b];
  return [p, z ? [-q[0], -q[1]] : q];
}

// The X and the Z that act in total when gates[v], which is "X", "Z" or "", acts if outcome v is 1.
const pauli = (outcomes, gates) => ["X", "Z"].map((g) => outcomes.reduce((n, s, v) => n ^ (gates[v] === g ? s : 0), 0));

// The last qubit of a line, after these outcomes and the corrections chosen by the player.
const corrected = (b, settings, inputs, outcomes, gates) => withPauli(outputState(branchMap(b, settings, outcomes), inputs), pauli(outcomes, gates));

// The names of the states it can end in. If there is only one, the outcomes do not matter.
function ends(b, settings, inputs, gates) {
  const k = settings.length - 1;
  const states = Array.from({ length: 2 ** k }, (_, i) => {
    const outcomes = Array.from({ length: k }, (_, v) => (i >> v) & 1);
    return corrected(b, settings, inputs, outcomes, gates);
  });
  return [...new Set(states.filter((s) => !s.flat().some(Number.isNaN)).map((s) => wireState(s, 0)))];
}

// The inputs of the game. They are enough: a circuit that is right for all of them is right for every state.
const INPUTS = ["|0⟩", "|1⟩", "|+⟩"];

// The inputs that always end as the target circuit wants, whatever the outcomes.
function arriving(b, settings, gates, target) {
  const goal = circuitMap(1, target);
  return INPUTS.filter((name) => ends(b, settings, [name], gates).join() === wireState(outputState(goal, [name]), 0));
}

// What a choice of measurements and corrections on a line does, over all inputs and outcomes:
// "flips" if the state arrives but some outcomes spoil it, "bit" if only inputs that Z tells apart come out right,
// "turned" if that bit gets through but as other states, "fixed" or "random" if the output does not depend on the input.
function judge(b, settings, gates, target) {
  const right = arriving(b, settings, gates, target);
  const out = [...new Set(INPUTS.flatMap((name) => ends(b, settings, [name], gates)))];
  const read = settings.slice(0, -1).includes("Z");
  const known = ends(b, settings, ["|0⟩"], gates).length === 1;
  const kind =
    right.length === INPUTS.length ? "right" : !read ? "flips" : out.length === 1 ? "fixed" : right.length ? "bit" : known ? "turned" : "random";
  return { kind, right, out };
}

// One run of a line that may lose its input. Here all possible outcomes are equally likely, so impossible ones are drawn again.
function runLine(b, settings, inputs, random = Math.random) {
  let outcomes;
  do outcomes = settings.slice(0, -1).map(() => (random() < 0.5 ? 0 : 1));
  while (
    outputState(branchMap(b, settings, outcomes), inputs)
      .flat()
      .some(Number.isNaN)
  );
  return { outcomes, used: settings.slice(), left: [pauli(outcomes, lineFlips(settings))] };
}

// Named one-qubit states, as [a, b] for a|0> + b|1> with a and b complex.
const HALF = Math.SQRT1_2;
const STATES = {
  "|0⟩": [
    [1, 0],
    [0, 0],
  ],
  "|1⟩": [
    [0, 0],
    [1, 0],
  ],
  "|+⟩": [
    [HALF, 0],
    [HALF, 0],
  ],
  "|−⟩": [
    [HALF, 0],
    [-HALF, 0],
  ],
  "|+𝑖⟩": [
    [HALF, 0],
    [0, HALF],
  ],
  "|−𝑖⟩": [
    [HALF, 0],
    [0, -HALF],
  ],
};
const times = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];

// The state that comes out of a map for the given input states, normalised.
function outputState([re, im], inputs) {
  const d = 2 ** inputs.length;
  const out = Array.from({ length: d }, () => [0, 0]);
  for (let i = 0; i < d; i++) {
    const c = inputs.reduce((p, name, w) => times(p, STATES[name][(i >> w) & 1]), [1, 0]);
    for (let o = 0; o < d; o++) {
      const [x, y] = times(c, [re[o + d * i], im[o + d * i]]);
      out[o][0] += x;
      out[o][1] += y;
    }
  }
  const norm = Math.hypot(...out.flat());
  if (norm < 1e-9) return out.map(() => [NaN, NaN]); // these outcomes are impossible for these inputs
  return out.map(([x, y]) => [x / norm, y / norm]);
}

// |T> = T|+>, and the states that flips and an H make of it: all those that a T makes of the states above.
const T_STATES = Object.fromEntries(
  ["", "X", "Z", "XZ", "H", "XH", "ZH", "XZH"].map((gates) => [
    `${gates}|T⟩`,
    outputState(circuitMap(1, [["T", [0]], ...[...gates].reverse().map((g) => [g, [0]])]), ["|+⟩"]),
  ])
);

// With one wire and no odd angles, a pattern that is not a circuit loses all of the input: any input gives the same state up to flips.
const losesAll = (b, settings) => b.wires.length === 1 && settings.every((t, v) => isOutput(b, v) || isClifford(t));

// The state on one wire, or null if that wire is entangled with others. One without a name is written out with two decimals,
// up to a global phase, as in 0.50|0⟩ + 0.87𝑒^{𝑖35°}|1⟩: these are the only ones with spaces.
function wireState(state, w) {
  let [p0, p1, x, y] = [0, 0, 0, 0]; // reduced density matrix, with x + iy = <0|rho|1>
  state.forEach((a, i) => {
    if ((i >> w) & 1) return void (p1 += a[0] ** 2 + a[1] ** 2);
    p0 += a[0] ** 2 + a[1] ** 2;
    const [u, v] = times(a, [state[i | (1 << w)][0], -state[i | (1 << w)][1]]);
    x += u;
    y += v;
  });
  if (p0 * p1 - x * x - y * y > 1e-9) return null;
  const overlap = ([a, b]) => {
    const [u] = times(times([a[0], -a[1]], b), [x, y]);
    return p0 * (a[0] ** 2 + a[1] ** 2) + p1 * (b[0] ** 2 + b[1] ** 2) + 2 * u;
  };
  for (const [name, state] of Object.entries({ ...STATES, ...T_STATES })) if (overlap(state) > 1 - 1e-9) return name;
  const angle = Math.round((-Math.atan2(y, x) * 180) / Math.PI);
  const flat = angle % 180 === 0;
  return `${Math.sqrt(p0).toFixed(2)}|0⟩ ${flat && angle ? "−" : "+"} ${Math.sqrt(p1).toFixed(2)}${flat ? "" : `𝑒^{${angle < 0 ? "−" : ""}𝑖${Math.abs(angle)}°}`}|1⟩`;
}

// The state on every qubit during a run, before the first measurement and after each one; null if it is entangled.
// A CZ commutes with everything done to other qubits, so it can wait until one of its two qubits is measured
// (Jozsa, section 5). The states are those before the CZ gates still to come.
function follow(b, run, order, inputs) {
  const live = run.used.map((_, v) => v);
  const steps = [Object.fromEntries(live.map((v) => [v, isInput(b, v) ? inputs[b.wires.indexOf(Math.floor(v / b.cols))] : "|+⟩"]))];
  let state = [[1, 0]];
  for (const v of live) state = STATES[steps[0][v]].flatMap((x) => state.map((a) => times(a, x)));
  for (const u of order) {
    const bit = live.indexOf(u);
    const links = neighbours(b, u).reduce((m, v) => (live.includes(v) ? m | (1 << live.indexOf(v)) : m), 0);
    const [t, s] = [run.used[u], run.outcomes[u]];
    const angle = (-t * Math.PI) / 180 + s * Math.PI;
    const [bra0, bra1] = t === "Z" ? [1 - s, [s, 0]] : [1, [Math.cos(angle), Math.sin(angle)]];
    const next = [];
    for (let i = 0; i < state.length; i++) {
      if ((i >> bit) & 1) continue;
      let odd = 0;
      for (let n = i & links; n; n &= n - 1) odd ^= 1;
      const [x, y] = times(state[i | (1 << bit)], bra1);
      const sign = odd ? -1 : 1;
      next.push([bra0 * state[i][0] + sign * x, bra0 * state[i][1] + sign * y]);
    }
    const norm = Math.sqrt(next.reduce((n, [x, y]) => n + x * x + y * y, 0));
    state = next.map(([x, y]) => [x / norm, y / norm]);
    live.splice(bit, 1);
    // At the end only outputs are left, and the CZ between two neighbouring ones cannot wait any longer.
    if (u === order.at(-1))
      live.forEach((v, i) => {
        const j = live.indexOf(v + b.cols);
        if (j >= 0) state = state.map(([x, y], n) => ((n >> i) & (n >> j) & 1 ? [-x, -y] : [x, y]));
      });
    steps.push(Object.fromEntries(live.map((v, i) => [v, wireState(state, i)])));
  }
  return steps;
}

// The whole state as a sum of |00>, |01>..., wire 1 first. Null if the amplitudes have no simple form.
// The wires in the bit mask "signs" are written with + and - instead of 0 and 1.
function ket(state, signs = 0) {
  const terms = state
    .map((a, i) => [a, i.toString(2).padStart(Math.log2(state.length), "0").split("").reverse().join("")])
    .filter(([a]) => Math.hypot(...a) > 1e-9);
  terms.sort((p, q) => (p[1] < q[1] ? -1 : 1));
  const [[x, y]] = terms[0];
  const n = x * x + y * y;
  let out = "";
  for (const [a, bits] of terms) {
    const [u, v] = times(a, [x / n, -y / n]);
    const sign = [
      [1, 0, "+", ""],
      [-1, 0, "−", ""],
      [0, 1, "+", "𝑖"],
      [0, -1, "−", "𝑖"],
    ].find(([p, q]) => Math.hypot(u - p, v - q) < 1e-6);
    if (!sign) return null;
    const name = [...bits].map((s, w) => ((signs >> w) & 1 ? "+−"[s] : s)).join("");
    out += `${out ? ` ${sign[2]} ` : ""}${sign[3]}|${name}⟩`;
  }
  const m = terms.length;
  return m === 1 ? out : `(${out})/${Number.isInteger(Math.sqrt(m)) ? Math.sqrt(m) : `√${m}`}`;
}

const plus = ([a, b], [c, d]) => [a + c, b + d];
const normal = (state) => {
  const n = Math.hypot(...state.flat());
  return state.map(([x, y]) => [x / n, y / n]);
};
// A gate on qubit w of a state.
function applyGate(state, name, w) {
  const [re, im] = circuitMap(1, [[name, [0]]]);
  const entry = (o, i) => [re[o + 2 * i], im[o + 2 * i]];
  const bit = 1 << w;
  return state.map((_, i) => plus(times(entry((i >> w) & 1, 0), state[i & ~bit]), times(entry((i >> w) & 1, 1), state[i | bit])));
}

// The state in the middle of a circuit. The steps so far are ["start", wire, state], ["CZ", wire, wire], ["gate", wire, name],
// ["measure", wire, setting] and ["fix", wire, name, measured wire], a gate that acts if that outcome is 1.
// Outcomes are 0 unless "wanted" says otherwise; an impossible one is replaced by the other.
function runCircuit(steps, wanted = {}) {
  const wires = [];
  const outcomes = {};
  let state = [[1, 0]];
  for (const [op, wire, x, from] of steps) {
    const w = wires.indexOf(wire);
    if (op === "start") {
      wires.push(wire);
      state = STATES[x].flatMap((a) => state.map((s) => times(s, a)));
    } else if (op === "CZ") state = state.map((s, i) => ((i >> w) & (i >> wires.indexOf(x)) & 1 ? [-s[0], -s[1]] : s));
    else if (op === "gate" || outcomes[from]) state = applyGate(state, x, w);
    else if (op === "measure") {
      const angle = (-(x === "Z" ? 0 : x) * Math.PI) / 180;
      const after = (s) =>
        state
          .map((a, i) => {
            const b = state[i | (1 << w)];
            if (x === "Z") return s ? b : a;
            return plus(a, times(b, [Math.cos(angle) * (s ? -1 : 1), Math.sin(angle) * (s ? -1 : 1)]));
          })
          .filter((_, i) => !((i >> w) & 1));
      const possible = (s) => Math.hypot(...after(s).flat()) > 1e-9;
      const s = wanted[wire] ?? 0;
      outcomes[wire] = possible(s) ? s : 1 - s;
      state = normal(after(outcomes[wire]));
      wires.splice(w, 1);
    }
  }
  return { wires, state, outcomes };
}

// The circuit of a pattern as steps for runCircuit, each with its site. A wire is named after the site where it starts.
const PHASE = { 90: "S†", "-90": "S", 45: "T†", "-45": "T" }; // measuring at t applies a phase of -t
function patternSteps(b, settings, inputs) {
  const wire = {};
  return readCircuit(b, settings).flatMap(({ op, v }) => {
    wire[v] ??= v;
    if (op === "start") return [[v, ["start", v, isInput(b, v) ? inputs[b.wires.indexOf(Math.floor(v / b.cols))] : "|+⟩"]]];
    if (op === "CZ") return [[v, ["CZ", wire[v], wire[v - b.cols]]]];
    if (op === "measure") return [[v, ["measure", wire[v], settings[v]]]];
    if (op === "out") return [];
    wire[v + 1] = wire[v];
    return [...(settings[v] ? [[v, ["gate", wire[v], PHASE[settings[v]]]]] : []), [v, ["gate", wire[v], "H"]]];
  });
}
// Its output for outcomes 0, or 1 where 0 is impossible. Only the output wires are left, and sites are numbered row by row.
function patternOutput(b, settings, inputs, steps = patternSteps(b, settings, inputs)) {
  const { wires, state } = runCircuit(steps.map(([, s]) => s));
  return reorder(
    state,
    wires.map((_, i) => i).sort((i, j) => wires[i] - wires[j])
  );
}

// The same state with its qubits in another order: order[k] is the old place of qubit k.
const reorder = (state, order) => state.map((_, i) => state[order.reduce((j, old, k) => j | (((i >> k) & 1) << old), 0)]);

// Splits a state into groups of neighbouring qubits that are not entangled with the rest.
function factors(state) {
  const size = state.map((a) => Math.hypot(...a));
  const top = size.indexOf(Math.max(...size));
  for (let d = 2; d < state.length; d *= 2) {
    const [low, high] = [top % d, Math.floor(top / d)];
    const product = state.every((a, i) => {
      const [p, q] = [times(a, state[top]), times(state[(i % d) + d * high], state[low + d * Math.floor(i / d)])];
      return Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-9;
    });
    if (product) return [normal(state.filter((_, i) => Math.floor(i / d) === high)), ...factors(normal(state.filter((_, i) => i % d === low)))];
  }
  return [state];
}

// How to write a state: one piece for each group, in the shortest way with 0 and 1 or + and - for each qubit.
// A piece is null if it is entangled and has no simple form.
function spell(state) {
  return factors(state).map((part) => {
    const n = Math.log2(part.length);
    if (n === 1) return wireState(part, 0);
    // The last qubits get + and - first, so that of two equally short ways the first qubits keep 0 and 1.
    const ways = Array.from({ length: 2 ** n }, (_, x) => {
      const signed = Array.from({ length: n }, (_, w) => w).filter((w) => (x >> (n - 1 - w)) & 1);
      return ket(
        signed.reduce((turned, w) => applyGate(turned, "H", w), part),
        signed.reduce((mask, w) => mask | (1 << w), 0)
      );
    });
    return ways.filter(Boolean).sort((p, q) => p.length - q.length)[0] ?? null;
  });
}

if (typeof module !== "undefined")
  module.exports = {
    branchMap,
    reference,
    isUnitary,
    applyPauli,
    sameMap,
    sameUpToPauli,
    circuitMap,
    cliffordKey,
    cliffordTable,
    corrections,
    runPattern,
    readCircuit,
    withFlips,
    lineFlips,
    runLine,
    withPauli,
    corrected,
    ends,
    arriving,
    judge,
    ignoresInput,
    STATES,
    INPUTS,
    outputState,
    losesAll,
    patternSteps,
    patternOutput,
    wireState,
    follow,
    ket,
    runCircuit,
    reorder,
    spell,
    isInput,
    isOutput,
  };
