// The page of "Introduction to Measurement-Based Quantum Computation". The physics is in mbqc.js.
// start and answer give the setting of every site, row by row; outputs have no setting, so theirs is ignored.
// The setup, if any, comes before the circuit of the goal, and the text after it.
// In a level with repair the player also chooses the corrections, and the circuit has one wire for each qubit.
// In the level with links the measurements are fixed, and tapping a link shows the gate it becomes.
// X and Z are enough up to CNOT, as in Jozsa's notes. Angles come after.
const MBQC_LEVELS = [
  {
    name: "Hadamard gate",
    goal: "a Hadamard gate, H",
    rows: 1,
    cols: 2,
    wires: [0],
    tools: [0, "Z"],
    repair: true,
    target: [["H", [0]]],
    start: ["Z", 0],
    answer: [0, 0],
    setup:
      "Consider a 2-qubit cluster state: the blue qubit holds the input, the green one starts in <span class='mbqc-math'>|+⟩</span>, and a CZ links them. Measuring the blue qubit can move the input to the green one, with an H applied, as in this circuit:",
    text: "Measuring X moves the input, while measuring Z only reads it. Choose the measurement, and what its outcome does in the correction (nothing, X or Z), to get an H for every input.",
    win: "The state has moved from the blue qubit to the green one, with an H applied. An outcome 1 also leaves an X flip, and the X of the correction undoes it. As in a circuit, information flows from left to right: along a line, every measurement in X moves it one step. All the other levels are built from this step.",
  },
  {
    name: "Teleport",
    goal: "the state arrives unchanged",
    rows: 1,
    cols: 3,
    wires: [0],
    tools: [0, "Z"],
    repair: true,
    target: [],
    start: ["Z", "Z", 0],
    answer: [0, 0, 0],
    text: "Three qubits in a line. Each X moves the state one step to the right and adds an H, and two H cancel, so the state can arrive unchanged. But the outcomes are random, and each 1 leaves a flip. Choose what to measure on the two qubits, and then what each outcome does in the correction: nothing, X or Z.",
    win: "<span class='mbqc-math'>𝑞<sub>1</sub> = 1</span> needs a Z, because the H of the second step turns its X flip into a Z. <span class='mbqc-math'>𝑞<sub>2</sub> = 1</span> needs an X. You choose both the measurements and the corrections, but once the measurements are fixed, only these corrections work for every outcome. From the next level on, the page works them out for you.",
  },
  {
    name: "Cut",
    goal: "teleport again, on a grid",
    rows: 2,
    cols: 3,
    wires: [0],
    tools: [0, "Z"],
    target: [],
    start: [0, 0, 0, 0, 0, 0],
    answer: [0, 0, 0, "Z", "Z", "Z"],
    text: "A cluster is usually larger than the computation needs. Measuring Z takes a qubit out, together with its links. Take out the whole second row, and the first one is the line of level 2 again. The circuit is now the short one, with a wire for each state: the next level shows where it comes from.",
    win: "The Z measurements carve out of the grid the shape that a circuit needs. An outcome 1 leaves a Z flip on each neighbour.",
  },
  {
    name: "Links",
    goal: "the same computation, with two wires instead of four",
    rows: 2,
    cols: 2,
    wires: [0, 1],
    tools: [0],
    links: true,
    target: [
      ["CZ", [0, 1]],
      ["H", [0]],
      ["H", [1]],
      ["CZ", [0, 1]],
    ],
    start: [0, 0, 0, 0],
    answer: [0, 0, 0, 0],
    setup:
      "In levels 1 and 2 the circuit had one wire for each qubit, and showed exactly what is done on the cluster. On a grid this gets crowded, so the page draws an equivalent circuit, with one wire for each state. For four qubits in a square, with both blue ones measured in X, it is:",
    text: "Tap the four links one by one, to see what each becomes.",
    win: "No H is applied on the cluster, but the output is the same, up to flips. From here on, the page shows only the short circuit.",
  },
  {
    name: "CZ",
    goal: "a CZ gate between two wires",
    rows: 4,
    cols: 3,
    wires: [0, 3],
    tools: [0, "Z"],
    target: [["CZ", [0, 1]]],
    start: [0, 0, 0, "Z", "Z", "Z", "Z", "Z", "Z", 0, 0, 0],
    answer: [0, 0, 0, 0, "Z", "Z", 0, "Z", "Z", 0, 0, 0],
    text: "When two rows are next to each other, as in level 4, every column has a link, so every column gives a CZ. With the rows apart, they meet only where a bridge is built. Build one between the two blue qubits: measure in X the two qubits between them.",
    win: "A bridge of two qubits measured in X does the same as a single link: a CZ. This is the pattern in Jozsa's Figure 8.",
  },
  {
    name: "SWAP",
    goal: "swap the two states",
    rows: 3,
    cols: 3,
    wires: [0, 2],
    tools: [0, "Z"],
    target: [["SWAP", [0, 1]]],
    start: [0, 0, 0, "Z", "Z", "Z", 0, 0, 0],
    answer: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    text: "Now the two rows are closer. Measure every qubit in X, the middle row included, and each state comes out on the other side.",
    win: "The two states cross on a flat grid, without any wire passing over another.",
  },
  {
    name: "CNOT",
    goal: "a CNOT, controlled by the first wire",
    rows: 3,
    cols: 5,
    wires: [0, 2],
    tools: [0, "Z"],
    target: [["CNOT", [0, 1]]],
    start: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    answer: [0, "Z", "Z", "Z", 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    text: "A CNOT applies an X to the second state if the first one is <span class='mbqc-math'>|1⟩</span>. The pattern is longer, but still with X and Z only. The first state goes down to the middle row, runs along it and comes back up at the end. Take out the three qubits in the middle of the first row.",
    win: "A state does not have to follow its row. H, CZ, SWAP and CNOT only need X and Z measurements.",
  },
  {
    name: "Angles",
    goal: "a T gate, a 45° rotation about Z",
    rows: 1,
    cols: 3,
    wires: [0],
    tools: [0, 45, -45],
    target: [["T", [0]]],
    start: [0, 0, 0],
    answer: [-45, 0, 0],
    text: "Some gates need more than X and Z. Measuring at an angle <span class='mbqc-math'>𝜃</span> asks: <span class='mbqc-math'>|0⟩ + 𝑒<sup>𝑖𝜃</sup>|1⟩</span> or <span class='mbqc-math'>|0⟩ − 𝑒<sup>𝑖𝜃</sup>|1⟩</span>? So X is 0°. A step at −45° applies a T and then an H. T multiplies <span class='mbqc-math'>|1⟩</span> by <span class='mbqc-math'>𝑒<sup>𝑖𝜋/4</sup></span>, so it turns <span class='mbqc-math'>|+⟩</span> into <span class='mbqc-math'>|T⟩ ≔ (|0⟩ + 𝑒<sup>𝑖𝜋/4</sup>|1⟩)/√2</span>. Measure the first qubit at −45°, and the second in X to cancel the H.",
    win: "The angle of the measurement becomes the angle of the gate, with the opposite sign.",
  },
  {
    name: "Adapt",
    goal: "the same rotation, about X",
    rows: 1,
    cols: 3,
    wires: [0],
    tools: [0, 45, -45],
    target: [["∜X", [0]]],
    start: [0, 0, 0],
    answer: [0, -45, 0],
    text: "The same rotation, but about X. The T now needs an H on each side, so the −45° goes on the second qubit. The gate is called <span class='mbqc-math'>X<sup>1/4</sup></span>, because four of them make an X.",
    win: "Press “Measure” a few times. An X flip reverses the rotation that follows it, so when the first outcome is 1, the second angle must change sign. The qubits must be measured in order. A flip left on a green qubit needs no gate: when the qubit is measured in Z, an X flip only swaps 0 and 1, and a Z flip changes nothing.",
  },
];

if (typeof module !== "undefined") module.exports = { MBQC_LEVELS };

if (typeof document !== "undefined") {
  const root = document.getElementById("mbqc");
  const LABEL = { 0: "X", 90: "90°", Z: "Z", 45: "45°", "-45": "−45°" };
  // How many two-wire circuits exist on each free grid, counted by trying all patterns of X, 90° and Z.
  const REACHABLE = { "3:0,2": 156, "3:0,1": 96, "3:1,2": 96, "4:0,3": 720, "4:0,2": 720 };
  const GAP = 96; // between qubits
  const GATE = 36; // side of a gate
  const ROW = 56; // between the wires of a short circuit
  let level = -1; // -1 is the intro, MBQC_LEVELS.length the free grid
  let b, settings, tool, result, run, inputs;
  let solved = new Set();
  let found = {};
  let timer = null;
  let probe = 0; // where the blue line is, in the units of the circuit
  let track; // what the blue line runs along: { steps: [[x, step]], from, to, height, order }
  let fix = []; // the corrections chosen by the player, "X", "Z" or "" for each outcome

  let seen = []; // in the level with links, those already translated, such as "0-1". The last one tapped is at the end

  const free = () => level === MBQC_LEVELS.length;
  const translating = () => !!MBQC_LEVELS[level]?.links;
  const repair = () => !!MBQC_LEVELS[level]?.repair;
  const over = () => !!run && run.shown >= result.order.length;
  const key = () => `${b.rows}:${b.wires.join()}`;

  function stop() {
    clearTimeout(timer);
    run = null;
  }

  function start(i, size, wires) {
    stop();
    level = i;
    if (i < 0) return void (inputs = ["|0⟩"]);
    const L = MBQC_LEVELS[i];
    b = L ? { rows: L.rows, cols: L.cols, wires: L.wires } : { rows: size, cols: size, wires: wires || [0, size - 1] };
    settings = L ? L.start.slice() : Array.from({ length: size * size }, () => 0);
    inputs = b.wires.map(() => "|0⟩"); // tapping one changes it
    tool = 0;
    fix = settings.slice(1).map(() => "");
    probe = 0;
    seen = [];
    analyse();
  }

  function analyse() {
    const ref = reference(b, settings);
    const plan = corrections(b, settings, ref);
    const k = b.wires.length;
    result = { plan, map: ref?.map, unitary: !!ref && isUnitary(ref.map), lost: !ref || ignoresInput(ref.map), short: null, hit: false };
    // Levels 1 and 2 also run when Z loses the input, so X and Z can be compared.
    result.order = plan?.order ?? (repair() ? settings.slice(1).map((_, v) => v) : null);
    if (!plan) return;
    if (k <= 2) {
      const clifford = cliffordKey(plan.map);
      if (clifford) result.short = cliffordTable(k)[clifford];
      else if (k === 1) result.short = shortest(plan.map);
      if (clifford && free() && k === 2) (found[key()] ??= {})[clifford] = result.short;
    }
    if (result.short) result.short = withFlips(k, result.short, plan.map);
    // The measurements give the goal, up to flips. In levels 1 and 2 the corrections must be right too.
    result.arrives = free() || sameUpToPauli(plan.map, circuitMap(k, MBQC_LEVELS[level].target));
    if (!free() && result.arrives && (!repair() || lineFlips(settings).every((f, v) => f === fix[v])) && (!translating() || seen.length === 4)) {
      result.hit = true;
      solved.add(level);
    }
  }

  // Short names for one-wire circuits with 45 degree angles.
  function shortest(map) {
    const gates = ["H", "S", "√X", "T", "T†", "∜X"];
    let layer = [[]];
    for (let depth = 0; depth < 5; depth++) {
      for (const c of layer) if (sameUpToPauli(map, circuitMap(1, c))) return c;
      layer = layer.flatMap((c) => gates.filter((g) => c.at(-1)?.[0] !== g).map((g) => [...c, [g, [0]]]));
    }
    return null;
  }

  // ---- operators ----
  // Set like in a paper: italic letters, except for CNOT and SWAP.
  const ITALIC = { C: "𝐶", H: "𝐻", S: "𝑆", T: "𝑇", X: "𝑋", Y: "𝑌", Z: "𝑍" };
  const italic = (s) => s.replace(/CNOT|SWAP|[CHSTXYZ]/g, (c) => ITALIC[c] ?? c);
  // T and Y lean over the next word, so they get the small space that TeX adds (in em).
  const LEAN = { T: 0.14, Y: 0.22 };
  // In the text of the page: the states, then what is left alone (drawings, TeX, tags), then the operators and angles.
  const typeset = (html) =>
    html.replace(
      /(<span class=["']mbqc-math["']>[^]*?<\/span>)|(<svg[^]*?<\/svg>|\$\$[^]*?\$\$|<[^>]*>)|(?<!\w)(CNOT|SWAP|CZ|[HSTXYZ]|−?\d+°)(?!\w)/g,
      (_, state, skip, name) =>
        state
          ? italic(state)
          : (skip ?? `<span class="mbqc-math"${LEAN[name] ? ` style="padding-right:${LEAN[name]}em"` : ""}>${italic(name)}</span>`)
    );
  // In a drawing: operators and numbers.
  const drawn = (s) => s.replace(/CNOT|SWAP|CZ|[HSTXYZ]+|−?\d+°?/g, (name) => `<tspan class="mbqc-op">${italic(name)}</tspan>`);

  // ---- drawings ----
  // Small raised marks. The fourth root is written as a power, because the root sign is too small to read.
  const power = (s, set) =>
    set(String(s).replace("∜X", "X¼")).replace(
      /([¼†])(.*)/,
      (_, mark, rest) =>
        `<tspan dy="-5" ${mark === "†" ? 'dx="2.5"' : ""} style="font-family:Ket,Roboto,sans-serif;font-size:${mark === "†" ? "0.9em;stroke:#fff;stroke-width:0.4" : "0.8em"}">${mark}</tspan><tspan dy="5">${rest}</tspan>`
    );
  const text = (x, y, s, extra = "") => `<text x="${x}" y="${y}" text-anchor="middle" ${extra}>${power(s, drawn)}</text>`;
  const line = (x1, y1, x2, y2, extra = "") =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="1.5" ${extra}/>`;
  const box = (x, y, s, color = "var(--quantum)") =>
    `<rect x="${x - GATE / 2}" y="${y - GATE / 2}" width="${GATE}" height="${GATE}" rx="4" fill="${color}"/>${text(x, y + 6, s, `style="fill:#fff;font-size:${[...s].length > 1 && !s.includes("†") ? 15 : 18}px"`)}`;
  const disc = (x, y, { fill = "var(--global-card-bg-color)", stroke = "currentColor", width = 1.5, extra = "" } = {}) =>
    `<circle cx="${x}" cy="${y}" r="30" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
  // Dashed is what the player can change. A qubit measured in Z is also paler, because it leaves the cluster.
  const DASHED = 'stroke-dasharray="4 4"';
  const CUT = `${DASHED} stroke-opacity=".5"`;
  const link = (x1, y1, x2, y2, cut) => line(x1, y1, x2, y2, cut ? 'stroke-opacity=".25" stroke-dasharray="4 6"' : 'style="stroke-width:2"');
  // What a circle says: the measurement, and the outcome once there is one.
  const inside = (x, y, label, outcome) =>
    outcome === undefined
      ? text(x, y + 6, label, 'style="font-weight:600;font-size:17px"')
      : text(x, y - 2, label, 'style="font-weight:600;font-size:14px;fill:#fff"') +
        text(x, y + 17, outcome, 'style="fill:#fff;font-weight:600;font-size:17px"');
  // On a green qubit: the right state, with no flip to undo.
  const tick = (x, y) =>
    `<path d="M${x - 11} ${y + 1}l8 8 14-17" fill="none" stroke="var(--good)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Right, no flip"/>`;
  // The angle of a measurement, on the rim of its circle.
  const dial = (x, y, t) => {
    const a = (t * Math.PI) / 180;
    return `<circle cx="${x + 30 * Math.cos(a)}" cy="${y - 30 * Math.sin(a)}" r="5" fill="var(--beyond)" stroke="var(--global-card-bg-color)" stroke-width="1.5"/>`;
  };
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="currentColor"/>`;

  const tools = () => (free() ? [0, "Z", 90, 45, -45] : MBQC_LEVELS[level].tools);
  // Both pictures share this geometry, so every gate is level with the qubit that makes it.
  const at = (v) => [76 + GAP * (v % b.cols), 70 + GAP * Math.floor(v / b.cols)];
  const size = () => [(translating() ? 184 : 152) + GAP * (b.cols - 1), 136 + GAP * (b.rows - 1)];

  // The same link in the three pictures of its level: all of them can be tapped, and the last one tapped has a glow.
  const glow = (id, d, width, more) =>
    id === seen.at(-1)
      ? `<g opacity=".35" fill="none" stroke="var(--quantum)" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke-width="${width}"/>${more}</g>`
      : "";
  const linked = (id, d, width, content, more = "") => {
    const [u, v] = id.split("-").map(Number);
    const where = v === u + 1 ? `along row ${Math.floor(u / b.cols) + 1}` : `between the rows, column ${(u % b.cols) + 1}`;
    const name = `Link ${where}${seen.includes(id) ? `: ${v === u + 1 ? "H" : "CZ"}` : ". Tap to see what it becomes"}`;
    return `<g class="mbqc-link" data-link="${id}" role="button" tabindex="0" aria-label="${name}">${glow(id, d, width, more)}${content}<path d="${d}" fill="none" stroke="transparent" stroke-width="${width}"/></g>`;
  };

  // A state such as |+> or H|T>, centred on x, or starting or ending there.
  const ketSvg = (x, y, name, anchor = "middle") =>
    `<text class="mbqc-ket" x="${x}" y="${y + 5}" text-anchor="${anchor}">${power(name, italic).replace(/_(\d)⟩/, '<tspan dy="4" style="font-size:0.65em">$1</tspan><tspan dy="-4">⟩</tspan>')}</text>`;

  // An input state of a gate circuit. Tapping any copy changes it everywhere.
  const input = (w, x, y) =>
    `<g class="mbqc-input" data-input="${w}" role="button" tabindex="0" aria-label="Input ${w + 1}: ${inputs[w]}. Tap to change"><rect x="${x - 24}" y="${y - 16}" width="48" height="32" rx="7" fill="var(--global-bg-color)" stroke="var(--quantum)"/>${ketSvg(x, y, inputs[w])}</g>`;
  // An output without a name is called psi in the drawings, with the number of its wire, and written out below the circuit.
  const nameless = (s) => !!s?.includes(" ");
  const psi = (w) => (b.wires.length > 1 ? `|𝜓_${w + 1}⟩` : "|𝜓⟩");
  const names = (state) =>
    b.wires.map((_, w) => {
      const s = state ? wireState(state, w) : "";
      return nameless(s) ? psi(w) : s;
    });
  const bracket = (x, ys) => {
    const middle = (ys[0] + ys.at(-1)) / 2;
    const inner = ys.slice(1, -1).map((y) => `M${x} ${y}h12`);
    return (
      `<path class="mbqc-joined" d="M${x} ${ys[0]}h12V${ys.at(-1)}h-12${inner.join("")}" fill="none" stroke="var(--beyond)" stroke-width="1.5"/>` +
      text(x + 25, middle, "entangled", `style="font-size:13px" transform="rotate(-90 ${x + 25} ${middle})"`)
    );
  };
  // Output states next to the ends of the wires. Entangled wires share a bracket, as they have no state of their own.
  function outputs(state, x, ys) {
    const list = names(state);
    const joined = ys.filter((_, w) => list[w] === null);
    let out = "";
    list.forEach((n, w) => n && (out += ketSvg(x, ys[w], n, "start")));
    if (joined.length) {
      out += bracket(x, joined);
    }
    return out;
  }

  function boardSvg() {
    // The cluster does not depend on what will be measured: only a Z already measured cuts its links.
    const cut = (v) => !isOutput(b, v) && settings[v] === "Z" && !!run && result.order.indexOf(v) < run.shown;
    // On top of a qubit: the state that has arrived there, up to when it is measured. All but the inputs start in |+>, so that is not written.
    // On top of an input qubit: the input, in the same box as in the circuit. On a grid all of it moves right, off the links.
    const onTop = (v) => {
      const [x, y] = at(v);
      if (isInput(b, v)) return input(b.wires.indexOf(Math.floor(v / b.cols)), b.rows > 1 ? x + 38 : x, b.rows > 1 ? y - 46 : y - 52);
      if (!run || (settings[v] === "Z" && b.rows > 1)) return ""; // on a grid, Z takes the qubit out
      const measured = result.order.indexOf(v);
      const now = measured >= 0 ? Math.min(measured, run.shown) : run.shown;
      const arrived = neighbours(b, v).some(
        (u) => (u === v - 1 || isOutput(b, v)) && (settings[u] !== "Z" || repair()) && result.order.slice(0, now).includes(u)
      );
      let name = arrived ? run.steps[now][v] : "";
      // The state on a green qubit is the output of the circuit with its flips. Elsewhere a state without a name is left out.
      if (nameless(name)) {
        const w = b.wires.indexOf(Math.floor(v / b.cols));
        name = isOutput(b, v) && over() && result.plan ? `${run.left[w][0] ? "X" : ""}${run.left[w][1] ? "Z" : ""}${psi(w)}` : "";
      }
      if (!name) return "";
      return b.rows > 1 ? ketSvg(x + 22, y - 39, name, "start") : ketSvg(x, y - 52, name);
    };
    let links = "";
    let sites = "";
    for (let v = 0; v < b.rows * b.cols; v++) {
      const [x, y] = at(v);
      for (const u of neighbours(b, v)) {
        if (u < v) continue;
        const drawn = link(x, y, ...at(u), cut(u) || cut(v));
        // Along a row the X measurement counts too: the glow goes around its qubit.
        const around = u === v + 1 ? `<path d="M${x} ${y}h0" stroke-width="78"/>` : "";
        links += translating() ? linked(`${v}-${u}`, `M${x} ${y}L${at(u).join(" ")}`, 34, drawn, around) : drawn;
      }
      sites += onTop(v);
      if (isOutput(b, v)) {
        const w = b.wires.indexOf(Math.floor(v / b.cols));
        const left = over() && result.plan ? run.left[w] : null; // a flip needs a state that arrived
        const flips = left ? `${left[0] ? "X" : ""}${left[1] ? "Z" : ""}` || "no" : "";
        const mark = flips === "no" && result.arrives ? tick(x, y) : left ? text(x, y + 5, `${flips} flip`, 'style="font-size:14px"') : "";
        sites += disc(x, y, { stroke: "var(--good)", width: 2 }) + mark;
        continue;
      }
      const t = run ? run.used[v] : settings[v];
      const step = run ? result.order.indexOf(v) : -1;
      const done = run && step < run.shown;
      const turned = done && t !== settings[v];
      const circle = disc(x, y, {
        fill: done ? (turned ? "var(--beyond)" : "var(--quantum)") : undefined,
        stroke: isInput(b, v) ? "var(--quantum)" : undefined,
        width: isInput(b, v) ? 2 : undefined,
        extra: t === "Z" ? CUT : translating() ? "" : DASHED,
      });
      const name = `Row ${Math.floor(v / b.cols) + 1}, column ${(v % b.cols) + 1}: measure ${LABEL[settings[v]]}${isInput(b, v) ? ", input" : ""}`;
      const role = translating() ? 'role="img"' : `class="mbqc-site" data-site="${v}" role="button" tabindex="0"`;
      sites += `<g ${role} aria-label="${name}">${circle}${t === "Z" || !tools().includes(45) ? "" : dial(x, y, t)}${inside(x, y, LABEL[t], done ? run.outcomes[v] : undefined)}</g>`;
    }
    const [w, h] = size();
    const wide = w + (free() ? 56 : 0); // as wide as the circuit, so both have the same scale
    return `<svg viewBox="0 0 ${wide} ${h}" style="max-width:${wide}px">${links}${sites}</svg>`;
  }

  // The steps of the circuit on the page. In the level with links, a gate is there once its link has been tapped.
  const drawnSteps = () =>
    patternSteps(b, settings, inputs).filter(
      ([v, [op]]) => !translating() || op === "start" || seen.includes(op === "CZ" ? `${v - b.cols}-${v}` : `${v}-${v + 1}`)
    );
  const outputNow = () => patternOutput(b, settings, inputs, drawnSteps());

  // The end of the last wire in levels 1 and 2: one state, or the two it can be in before the outcomes are known.
  const endStates = () => {
    const all = ends(b, settings, inputs, fix);
    return all.length > 1 && over() ? [wireState(corrected(b, settings, inputs, run.outcomes, fix), 0)] : all;
  };

  // D-shaped symbol of a measurement.
  const meter = (x, y, s, dash = "") =>
    line(x, y, x + 10, y) +
    `<path class="mbqc-meter" d="M${x + 10} ${y - 16}h24a16 16 0 0 1 0 32h-24z" fill="transparent" stroke="currentColor" stroke-width="1.5" ${dash}/>${text(x + 29, y + 5, s, `style="font-size:${s.length > 2 ? 13 : 15}px"`)}`;

  // A double line for a classical bit, down into a gate if "down" is given.
  const bitWire = (x, y, to, down) =>
    [-2, 2]
      .map((side) => `<path d="M${x} ${y - side}H${down ? `${to + side}V${down}` : to}" fill="none" stroke="currentColor" stroke-width="1.5"/>`)
      .join("");
  // A gate such as X^q, or X^q1 if there is more than one bit.
  const flipGate = (x, y, name, index = "", dash = "") =>
    `<rect x="${x - 22}" y="${y - GATE / 2}" width="44" height="${GATE}" rx="4" fill="var(--global-card-bg-color)" stroke="currentColor" stroke-width="1.5" ${dash}/>` +
    `<text x="${x - (index ? 16 : 13)}" y="${y + 7}" style="font-size:18px">${drawn(name)}<tspan class="mbqc-ket" dy="-8" style="font-size:16px">𝑞</tspan>${index && `<tspan class="mbqc-ket" dy="3" style="font-size:10px">${index}</tspan>`}</text>`;
  // What comes after this line only undoes flips.
  const correctionLine = (x, h) =>
    `<g class="mbqc-cut"><line x1="${x}" y1="2" x2="${x}" y2="${h}" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${x + 7}" y="15" style="font-size:14px;fill:currentColor">correction</text></g>`;

  // Levels 1 and 2: the cluster itself as a circuit, one wire per qubit. A double line carries the outcome q of each
  // measurement to the correction chosen for it, nothing or a gate such as X^q.
  function lineCircuit() {
    const n = b.cols;
    const Y = (v) => 30 + ROW * v;
    const joint = (v) => 78 + 36 * v;
    const read = joint(n - 2) + 20;
    const cut = read + 124; // the correction starts here
    const turn = (v) => read + 158 + 56 * (n - 2 - v); // the lowest wire turns first, so no two cross
    const end = turn(0) + 44;
    const index = (v) => (n > 2 ? `<tspan dy="4" style="font-size:12px">${v + 1}</tspan>` : "");
    let out = line(46, Y(0), read, Y(0)) + input(0, 24, Y(0)) + line(44, Y(n - 1), end, Y(n - 1)) + ketSvg(24, Y(n - 1), "|+⟩");
    for (let v = 1; v < n - 1; v++) out += line(44, Y(v), read, Y(v)) + ketSvg(24, Y(v), "|+⟩");
    out += correctionLine(cut, Y(n - 1) + 22);
    // The green qubit as the measurements leave it, the same as on the cluster.
    if (over()) out += ketSvg(cut - 8, Y(n - 1) - 18, run.steps.at(-1)[n - 1], "end");
    for (let v = 0; v < n - 1; v++) {
      const x = turn(v);
      const known = run && result.order.indexOf(v) < run.shown;
      const bit = `𝑞${index(v)}${known ? `<tspan ${n > 2 ? 'dy="-4"' : ""}> = ${run.outcomes[v]}</tspan>` : ""}`;
      out += line(joint(v), Y(v), joint(v), Y(v + 1)) + dot(joint(v), Y(v)) + dot(joint(v), Y(v + 1));
      out += `<g class="mbqc-site" data-site="${v}" role="button" tabindex="0" aria-label="Measurement of qubit ${v + 1}: ${LABEL[settings[v]]}. Tap to change">${meter(read, Y(v), LABEL[settings[v]], DASHED)}</g>`;
      out += `<text class="mbqc-ket" x="${read + 58}" y="${Y(v) - 9}">${bit}</text>`;
      const down = Y(n - 1) - GATE / 2;
      const gate = fix[v]
        ? flipGate(x, Y(n - 1), fix[v], n > 2 ? v + 1 : "", DASHED)
        : `<rect x="${x - 22}" y="${down}" width="44" height="${GATE}" rx="4" fill="transparent" stroke="currentColor" stroke-width="1.5" ${DASHED}/>`;
      out += bitWire(read + 50, Y(v), x, down);
      out += `<g class="mbqc-fix" data-fix="${v}" role="button" tabindex="0" aria-label="Correction for outcome ${v + 1}: ${fix[v] || "nothing"}. Tap to change">${gate}</g>`;
    }
    const [one, other] = endStates();
    const or = '<tspan style="font-family:Roboto,sans-serif;font-size:14px"> or</tspan>';
    out += other
      ? ketSvg(end + 6, Y(n - 1) - 13, one + or, "start") + ketSvg(end + 6, Y(n - 1) + 13, other, "start")
      : ketSvg(end + 6, Y(n - 1), one, "start");
    const steps = [];
    for (let v = 0; v < n; v++) steps.push([0, ["start", v, v ? "|+⟩" : inputs[0]]]);
    for (let v = 0; v < n - 1; v++) steps.push([joint(v), ["CZ", v, v + 1]]);
    for (let v = 0; v < n - 1; v++) steps.push([read + 10, ["measure", v, settings[v]]]);
    for (let v = n - 2; v >= 0; v--) if (fix[v]) steps.push([turn(v), ["fix", n - 1, fix[v], v]]);
    track = { steps, from: 54, to: end, height: Y(n - 1) + 48, order: (v) => v };
    return picture(end + 62, track.height, withProbe(out), "The cluster as a circuit");
  }

  function patternCircuit() {
    let out = "";
    // Where Z cuts a row, the next qubit is a different one, so it gets its own wire below.
    const ops = readCircuit(b, settings);
    const starts = (row) => ops.filter(({ op, v }) => op === "start" && Math.floor(v / b.cols) === row).map(({ v }) => v);
    const place = (v) => {
      const [x, y] = at(v);
      const row = starts(Math.floor(v / b.cols));
      const piece = row.filter((u) => u <= v).length - 1;
      return [x, row.length > 1 ? y + (piece % 2 ? 24 : -24) : y, piece];
    };
    // Two CZ in the same column stay apart: three dots on one line would read as a single gate.
    const aside = (v) => (Math.floor(v / b.cols) % 2 ? 0 : -9);
    const first = at(0)[0];
    // The bracket of entangled outputs stays clear of the measurements in the last column.
    const state = outputNow();
    const end = translating() ? 56 : names(state).includes(null) && ops.some(({ op, v }) => op === "measure" && v % b.cols === b.cols - 1) ? 52 : 20;
    for (const { op, v } of ops) {
      const [x, y, piece] = place(v);
      if (op === "start")
        out += isInput(b, v)
          ? line(x - 30, y, x, y) + input(b.wires.indexOf(Math.floor(v / b.cols)), x - 52, y)
          : piece < 2
            ? line(first - 32, y, x, y) + ketSvg(first - 52, y, "|+⟩")
            : line(x - 12, y, x, y) + ketSvg(x - 17, y, "|+⟩", "end");
      else if (op === "CZ") {
        const above = place(v - b.cols)[1];
        const column = x + aside(v);
        const gate = line(column, y, column, above) + dot(column, y) + dot(column, above);
        const id = `${v - b.cols}-${v}`;
        out += translating() ? linked(id, `M${column} ${above}V${y}`, 34, seen.includes(id) ? gate : slot(x, (y + above) / 2)) : gate;
      } else if (op === "out") out += line(x, y, x + end, y);
      else if (op === "measure") out += meter(x, y, LABEL[settings[v]]);
      else if (translating()) {
        const id = `${v}-${v + 1}`;
        const middle = x + GAP / 2;
        out += line(x, y, x + GAP, y) + linked(id, `M${middle - 6} ${y}h12`, 52, seen.includes(id) ? box(middle, y, "H") : slot(middle, y));
      } else
        out +=
          line(x, y, x + GAP, y) +
          (settings[v] ? box(x + 24, y, PHASE[settings[v]], "var(--beyond)") : "") +
          box(x + (settings[v] ? 64 : GAP / 2), y, "H");
    }
    // Where the blue line meets each step.
    const steps = drawnSteps().map(([v, step]) => {
      const [x, , piece] = place(v);
      const [op, , gate] = step;
      if (op === "start") return [isInput(b, v) || piece < 2 ? 0 : x - 12, step];
      return [x + (op === "CZ" ? aside(v) : op === "measure" ? 10 : gate !== "H" ? 24 : settings[v] ? 64 : GAP / 2), step];
    });
    steps.sort((p, q) => p[0] - q[0]);
    track = { steps, from: first - 24, to: at(b.cols - 1)[0] + end - 2, height: size()[1], order: (v) => place(v)[1] };
    out += outputs(
      state,
      at(b.cols - 1)[0] + end + (end > 20 ? 2 : 6),
      b.wires.map((row) => place((row + 1) * b.cols - 1)[1])
    );
    const [w, h] = size();
    return picture(w + (free() ? 56 : tools().includes(45) ? 24 : 8), h, withProbe(out), "Circuit read off the pattern"); // room for names such as XZH|T>
  }

  // An empty place for a gate.
  const slot = (x, y) =>
    `<rect x="${x - GATE / 2}" y="${y - GATE / 2}" width="${GATE}" height="${GATE}" rx="4" fill="transparent" stroke="currentColor" stroke-width="1.5" ${DASHED}/>`;

  // The level with links: the cluster as it is really used, one wire for each qubit, for outcomes 0.
  // Every gate is straight below its link on the cluster.
  function wholeCircuit() {
    const Y = (v) => 28 + 52 * v;
    const [left, right] = [at(0)[0], at(1)[0]];
    const middle = (left + right) / 2;
    const end = right + 56;
    const cz = (x, u, v) => line(x, Y(u), x, Y(v)) + dot(x, Y(u)) + dot(x, Y(v));
    let out = "";
    for (const v of [0, 1, 2, 3]) out += line(46, Y(v), v % 2 ? end : right + 10, Y(v)) + (v % 2 ? ketSvg(24, Y(v), "|+⟩") : input(v / 2, 24, Y(v)));
    for (const u of [0, 2])
      out += linked(`${u}-${u + 1}`, `M${middle} ${Y(u + 1)}V${Y(u)}H${right + 42}`, 40, cz(middle, u, u + 1) + meter(right + 10, Y(u), "X"));
    out += linked("0-2", `M${left} ${Y(0)}V${Y(2)}`, 28, cz(left, 0, 2)) + linked("1-3", `M${right} ${Y(1)}V${Y(3)}`, 28, cz(right, 1, 3));
    out += outputs(patternOutput(b, settings, inputs), end + 2, [Y(1), Y(3)]);
    return picture(size()[0], Y(3) + 28, out, "The cluster as a circuit, one wire for each qubit");
  }

  // The blue line, to be dragged along the circuit. The gates stay above the wide part that catches the pointer, so they can still be tapped.
  function withProbe(content) {
    const h = track.height;
    probe = Math.min(Math.max(probe, track.from), track.to);
    const place = `data-probe transform="translate(${probe} 0)"`;
    return (
      `<rect class="mbqc-probe" ${place} x="-14" width="28" height="${h}" fill="transparent"/>${content}` +
      `<g class="mbqc-probe" ${place} role="slider" tabindex="0" aria-label="Blue line" aria-valuemin="${track.from}" aria-valuemax="${track.to}" aria-valuenow="${Math.round(probe)}">` +
      `<path d="M0 3V${h - 20}" stroke="var(--global-card-bg-color)" stroke-width="6" pointer-events="none"/><path d="M0 3V${h - 20}" stroke="var(--quantum)" stroke-width="2.5" pointer-events="none"/>` +
      `<circle cy="${h - 12}" r="11" fill="var(--quantum)"/><path d="M-3 ${h - 16}l-4 4 4 4M3 ${h - 16}l4 4-4 4" fill="none" stroke="#fff" stroke-width="1.5"/></g>`
    );
  }

  // The state of all the wires at the blue line. In levels 1 and 2 an outcome not known yet can be 0 or 1.
  const passed = () => track.steps.filter(([x]) => x <= probe).map(([, step]) => step);
  function atProbe() {
    const steps = passed();
    const measured = repair() ? steps.filter(([op]) => op === "measure").map(([, w]) => w) : [];
    let wanted = [{}];
    for (const w of measured) {
      const known = run && result.order.indexOf(w) < run.shown;
      wanted = wanted.flatMap((o) => (known ? [run.outcomes[w]] : [0, 1]).map((s) => ({ ...o, [w]: s })));
    }
    const runs = wanted.map((o) => runCircuit(steps, o));
    const any = (list) => [...new Set(list)].join(" or ");
    const bits = measured.map(
      (w) =>
        `<span class="mbqc-math">𝑞${b.cols > 2 ? `<sub>${w + 1}</sub>` : ""} = ${any(runs.map((o) => o.outcomes[w])).replace(" or ", '</span> or <span class="mbqc-math">')}</span>, `
    );
    const states = runs.map(({ wires, state }) => {
      const order = wires.map((_, i) => i).sort((i, j) => track.order(wires[i]) - track.order(wires[j]));
      return inWords(reorder(state, order));
    });
    return bits.join("") + any(states);
  }
  const probeText = () =>
    `<div class="mbqc-at"><small>At the blue line${track.steps.filter(([, [op]]) => op === "start").length > 1 ? ", top wire first" : ""}:</small><p>${atProbe()}</p></div>`;

  function moveProbe(x) {
    const before = passed().length;
    probe = Math.min(Math.max(x, track.from), track.to);
    root.querySelectorAll("[data-probe]").forEach((e) => e.setAttribute("transform", `translate(${probe} 0)`));
    root.querySelector('[role="slider"]').setAttribute("aria-valuenow", Math.round(probe));
    if (passed().length !== before) root.querySelector(".mbqc-at p").innerHTML = typeset(atProbe());
  }

  function circuitSvg(k, circuit, label) {
    const ready = Array(k).fill(0);
    let out = "";
    let last = 0;
    const first = 92;
    for (const [g, wires] of circuit) {
      const slot = wires.length === 2 ? Math.max(...ready) : ready[wires[0]];
      for (const w of wires.length === 2 ? ready.keys() : wires) ready[w] = slot + 1;
      last = Math.max(last, slot + 1);
      const x = first + ROW * slot;
      const Y = wires.map((w) => 24 + ROW * w);
      if (wires.length === 1) out += box(x, Y[0], g, /[TS√∜]/.test(g) ? "var(--beyond)" : undefined);
      else {
        out += line(x, Y[0], x, Y[1]);
        const cross = (y) => line(x - 8, y - 8, x + 8, y + 8) + line(x - 8, y + 8, x + 8, y - 8);
        const plus = (y) => `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="currentColor" stroke-width="1.5"/>${line(x, y - 13, x, y + 13)}`;
        out += g === "SWAP" ? cross(Y[0]) + cross(Y[1]) : dot(x, Y[0]) + (g === "CZ" ? dot(x, Y[1]) : plus(Y[1]));
      }
    }
    // The gates are in the middle: the wires leave the same room on both sides.
    const end = first + ROW * (Math.max(last, 1) - 1) + 46;
    const ys = Array.from({ length: k }, (_, w) => 24 + ROW * w);
    const wires =
      ys.map((y, w) => line(46, y, end, y) + input(w, 24, y)).join("") + outputs(outputState(circuitMap(k, circuit), inputs), end + 6, ys);
    return picture(
      end + (tools().includes(45) ? 80 : 46),
      ROW * k - 8,
      wires + out,
      `${label}: ${circuit.map(([g, w]) => `${g} on ${w.map((i) => i + 1).join(" and ")}`).join(", ") || "no gate, the state is unchanged"}`,
      true
    );
  }
  const picture = (w, h, content, label, fixed) =>
    `<div class="mbqc-circuit"><svg viewBox="0 0 ${w} ${h}" style="max-width:${w}px;height:${fixed ? `${h}px` : "auto"}" preserveAspectRatio="xMidYMid" role="group" aria-label="${label}">${content}</svg></div>`;

  // ---- page ----
  // All versions of a message share one place, and only one is visible. So the page never moves.
  const stack = (shown, versions) =>
    `<div class="mbqc-stack">${versions.map((v, i) => `<div class="${i === shown ? "" : "is-hidden"}">${v}</div>`).join("")}</div>`;

  // Levels 1 and 2: what the choice s of measurements and g of corrections does.
  function comment(s, g) {
    const m = (state) => `<span class="mbqc-math">${state}</span>`;
    const either = (list, word) => list.map(m).join(` ${word} `);
    const { kind, right, out } = judge(b, s, g, MBQC_LEVELS[level].target);
    if (kind === "right")
      return `<span class="mbqc-yes">Matches the goal for every input ✓</span> Follow only the state, from the blue qubit to the green one, and the ${["two wires become one, with an H", `three wires become one, with two H. They cancel, because ${m("𝐻<sup>2</sup> = 𝐼")}`][level]}:`;
    if (kind === "flips") {
      const a = { X: "an X", Z: "a Z" };
      const spoils = lineFlips(s)
        .map(
          (f, v) =>
            f !== g[v] &&
            `${m(`𝑞${g.length > 1 ? `<sub>${v + 1}</sub>` : ""} = 1`)} leaves ${a[f]} flip, and ${g[v] ? `${a[g[v]]} does` : "nothing"} ${g[v] ? "not undo" : "undoes"} it.`
        )
        .filter(Boolean);
      return `The state arrives, but ${spoils.join(" Also, ")} ${right.length ? `Of the three inputs, only ${either(right, "and")} ${right.length > 1 ? "come" : "comes"}` : "None of the three inputs comes"} out right every time.`;
    }
    if (kind === "bit")
      return `<strong>Right for ${either(right, "and")}, not for ${either(
        INPUTS.filter((k) => !right.includes(k)),
        "and"
      )}.</strong> ${s[0] === "Z" ? `Z tells ${m("|0⟩")} from ${m("|1⟩")}, and that bit gets through. But ${m("|+⟩")} is` : `After the H of the first step, Z tells ${m("|+⟩")} from ${m("|−⟩")}, and that bit gets through. But ${m("|0⟩")} and ${m("|1⟩")} are`} read as one of these two, at random.`;
    if (kind === "turned")
      return `<strong>Right for no input.</strong> The first Z tells ${m("|0⟩")} from ${m("|1⟩")}, and that bit gets through, but as ${either(out, "or")}.`;
    const lost = `<span class="mbqc-lost">The green qubit does not depend on the input.</span> What Z has read is only in the ${g.length > 1 ? "outcomes" : "outcome"}, and the output is`;
    return kind === "fixed" ? `${lost} always ${m(out[0])}. So only ${m(right[0])} comes out right.` : `${lost} ${either(out, "or")} at random.`;
  }
  // All the comments of a level are in the page, so its height never changes.
  const comments = {};
  function choiceVerdict() {
    const all = (list, n) => (n ? all(list, n - 1).flatMap((c) => list.map((x) => [...c, x])) : [[]]);
    const n = b.cols - 1;
    comments[level] ??= [...new Set(all([0, "Z"], n).flatMap((s) => all(["", "X", "Z"], n).map((g) => comment([...s, 0], g))))];
    return stack(comments[level].indexOf(comment(settings, fix)), comments[level]);
  }

  // The level with links: what the last link tapped is, and how many are left.
  function linkVerdict() {
    const [u, v] = (seen.at(-1) || "").split("-").map(Number);
    return (
      stack(!seen.length ? 0 : v === u + 1 ? 1 : 2, [
        "Each dashed box stands for a link. Tap one, here or on the cluster.",
        "<strong>Along a row: an H.</strong> The link and the X measurement are level 1 again. The state moves one step to the right and picks up an H, so two wires become one.",
        "<strong>Between two rows: a CZ.</strong> This link joins two different states, and it stays what it was. CZ gates can go in any order, so the left one comes before the H gates and the right one after them.",
      ]) +
      `<div style="margin-top:.6rem">${stack(seen.length === 4 ? 1 : 0, [`Links done: ${seen.length} of 4.`, '<span class="mbqc-yes">Both circuits agree for every input ✓</span>'])}</div>`
    );
  }

  // With angles, how much of the input is lost can depend on the outcomes.
  const odd = () => free() && settings.some((t, v) => !isOutput(b, v) && !isClifford(t));
  const lostText = (may = odd()) => [
    `<span class="mbqc-lost">The input state ${may ? "can be" : "is"} lost.</span> A measurement reads it on the way.${b.wires.length > 1 ? "" : `<span class="${losesAll(b, settings) ? "" : "is-hidden"}"> Up to flips, the output is <span class="mbqc-math">${(result.unitary ? "" : names(outputNow())[0]) || "|+⟩"}</span>, whatever you put in.</span>`}`,
    `<span class="mbqc-lost">Part of the input state ${may ? "can be" : "is"} lost.</span> A measurement reads it on the way.`,
    "The page found no corrections that work for every outcome. Some outcomes would give a different circuit.",
  ];

  // A state in the text. Pieces that do not fit on a line and a half are not written.
  const raised = (s) =>
    s
      .replace("∜X", "X<sup>¼</sup>")
      .replace("†", "<sup>†</sup>")
      .replace(/\^\{(.*?)\}/, "<sup>$1</sup>")
      .replace(/_(\d)/, "<sub>$1</sub>");
  const inMath = (s) =>
    s
      .split(" ")
      .map((t) => `<span class="mbqc-math">${raised(t)}</span>`)
      .join(" ");
  // With labels, the states without a name are called as in the drawing.
  function inWords(state, labels) {
    if (state.length === 1) return "every wire has been measured";
    let pieces = spell(state);
    if (pieces.some((p) => p === null || [...p].length > 36)) return "entangled, and too long to write here";
    const rounded = (p) => /\d\.\d/.test(p);
    if (labels) pieces = pieces.map((p) => (rounded(p) ? labels.shift() : p));
    const about = pieces.some(rounded) ? '<span class="mbqc-math">≈</span> ' : "";
    if (pieces.length > 1) pieces = pieces.map((p) => (rounded(p) ? `(${p})` : p));
    const long = [...pieces.join(" ⊗ ")].length;
    if (long > 80) return "too long to write here";
    const sums = pieces.some((p) => p.includes(" "));
    const all = about + pieces.map(inMath).join(sums ? ' <span class="mbqc-math">⊗</span> ' : "<wbr>");
    return long > 30 ? `<span style="font-size:0.8em">${all}</span>` : all;
  }

  const unnamed = (state) => names(state).filter((n) => n?.includes("𝜓"));
  // What the states called psi are, one for each line.
  function psis() {
    const state = outputNow();
    const written = b.wires.flatMap((_, w) => (nameless(wireState(state, w)) ? [`${psi(w)} ≈ ${wireState(state, w)}`] : []));
    return written.map((s) => `<p class="mbqc-psi">${inMath(s)}</p>`).join("");
  }

  // The wires already end with their states. Only entangled ones need writing out, all together.
  function jointOutput() {
    if (b.wires.length === 1) return "";
    const state = outputNow();
    return `<p class="mbqc-output">${names(state).includes(null) ? `Output: ${inWords(state, unnamed(state))}` : "&nbsp;"}</p>`;
  }

  function shortForm() {
    if (translating()) return ""; // the circuit above is the short form
    const k = b.wires.length;
    // In levels 1 and 2 every H stays visible, also the two that cancel.
    if (repair()) return circuitSvg(k, Array(b.cols - 1).fill(["H", [0]]), "Short form");
    const room = (h, content) => `<div class="mbqc-circuit" style="height:${h}px">${content}</div>`;
    const alone = free() && k === 1; // the only case with both a short form and an output without a name
    return (
      (result.short && (result.hit || free() || !tools().includes(45))
        ? circuitSvg(k, result.short, "Short form")
        : room(ROW * k - 8, alone ? "" : psis())) + (alone ? room(40, psis()) : "")
    );
  }

  // Under the gate circuit: how it compares with the goal, or why it has no short form.
  function verdict() {
    if (repair()) return choiceVerdict();
    if (translating()) return linkVerdict();
    const sameOutput = () => {
      const [p, q] = [result.plan.map, circuitMap(b.wires.length, MBQC_LEVELS[level].target)].map((m) => outputState(m, inputs));
      return sameMap([p.map((a) => a[0]), p.map((a) => a[1])], [q.map((a) => a[0]), q.map((a) => a[1])]);
    };
    const shown = !result.unitary ? (result.lost ? 3 : 4) : !result.plan ? 5 : !result.short ? 6 : result.hit ? 2 : !free() && sameOutput() ? 1 : 0;
    const small = tools().includes(45) ? "" : " In short:";
    return stack(shown, [
      free() ? "In short:" : `Not the goal yet.${small}`,
      `Right for this input, but not for every input: tap a blue box to try another.${small}`,
      '<span class="mbqc-yes">Matches the goal for every input ✓</span>',
      ...lostText(),
      b.wires.length > 2 ? "With more than two wires, read it off the circuit above." : "No short name for this one: read it off the circuit above.",
      ...(free() ? lostText(!odd()) : []), // only to keep the height
    ]);
  }

  // Tab 0: every symbol, in both pictures. MathJax sets the states, as in the notes.
  const FORMULAS = String.raw`\begin{aligned}
    |+\rangle &\coloneqq \frac{|0\rangle + |1\rangle}{\sqrt{2}} &
    |-\rangle &\coloneqq \frac{|0\rangle - |1\rangle}{\sqrt{2}} \\[4pt]
    |{+i}\rangle &\coloneqq \frac{|0\rangle + i|1\rangle}{\sqrt{2}} &
    |{-i}\rangle &\coloneqq \frac{|0\rangle - i|1\rangle}{\sqrt{2}}
  \end{aligned}`;
  const CLUSTER = String.raw`|G\rangle \coloneqq \prod_{(i,j) \in E} CZ_{ij} \, |+\rangle^{\otimes n}`;
  // A cluster state without inputs. All drawings are as tall as three rows, so their captions are level.
  function plainCluster(rows, cols, label) {
    const gap = 52;
    const X = (c) => 18 + gap * c;
    const Y = (r) => 18 + gap * (r + (3 - rows) / 2);
    let links = "";
    let sites = "";
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        if (c) links += link(X(c - 1), Y(r), X(c), Y(r));
        if (r) links += link(X(c), Y(r - 1), X(c), Y(r));
        sites += `<circle cx="${X(c)}" cy="${Y(r)}" r="14" fill="var(--global-card-bg-color)" stroke="currentColor" stroke-width="1.5"/>`;
      }
    return picture(X(cols - 1) + 18, 36 + 2 * gap, links + sites, label);
  }
  function intro() {
    const m = (state) => `<span class="mbqc-math">${state}</span>`;
    const q = m("𝑞");
    const number = (name) => MBQC_LEVELS.findIndex((L) => L.name === name) + 1;
    const angles = number("Angles");
    const blue = { stroke: "var(--quantum)", width: 2 };
    const mine = { extra: DASHED };
    const faint = { extra: CUT };
    const one = (gate, from, to) =>
      picture(200, 44, ketSvg(40, 22, from, "end") + line(46, 22, 154, 22) + box(100, 22, gate) + ketSvg(160, 22, to, "start"), `${gate} gate`);
    // Title, text, then height and drawing on the cluster and in the circuit.
    const rows = [
      [
        "A qubit",
        `A circle on the cluster, a wire in the circuit. All qubits start in ${m("|+⟩")}, except the input. This is only written in the circuit.`,
        [68, disc(100, 34)],
        [44, ketSvg(84, 22, "|+⟩", "end") + line(92, 22, 210, 22)],
      ],
      [
        "The input",
        `The <strong class="mbqc-in">blue</strong> qubit, with its state in a box. Tap the box to choose ${m("|0⟩")}, ${m("|1⟩")} or ${m("|+⟩")}: it changes in both pictures.`,
        [112, disc(100, 78, blue) + input(0, 100, 26)],
        [44, line(88, 22, 210, 22) + input(0, 66, 22)],
      ],
      [
        "The output",
        "The <strong class='mbqc-yes'>green</strong> qubit. It is not measured, and the result ends up there: in the circuit, at the end of the wire.",
        [112, disc(100, 78, { stroke: "var(--good)", width: 2 }) + ketSvg(100, 26, "|0⟩")],
        [44, line(70, 22, 188, 22) + ketSvg(196, 22, "|0⟩", "start")],
      ],
      [
        "A CZ gate",
        `A line between two circles, or two dots joined by a line. It changes the sign of ${m("|11⟩")}, and this is what entangles the cluster.`,
        [68, link(52, 34, 148, 34) + disc(52, 34) + disc(148, 34)],
        [84, line(70, 14, 210, 14) + line(70, 70, 210, 70) + line(140, 14, 140, 70) + dot(140, 14) + dot(140, 70)],
      ],
      [
        "Measuring X",
        `The letter says what is measured, and the dashed line means that you can change it with a tap. X asks: ${m("|+⟩")} or ${m("|−⟩")}?`,
        [68, disc(100, 34, mine) + inside(100, 34, "X")],
        [44, line(70, 22, 130, 22) + meter(130, 22, "X")],
      ],
      [
        "Measuring Z",
        `Z asks: ${m("|0⟩")} or ${m("|1⟩")}? The circle is paler, because this measurement cuts the qubit out of the cluster: once it is done, the lines fade.`,
        [
          68,
          link(4, 34, 92, 34) +
            disc(48, 34, faint) +
            inside(48, 34, "Z") +
            link(108, 34, 196, 34, true) +
            disc(152, 34, { fill: "var(--quantum)", ...faint }) +
            inside(152, 34, "Z", 0),
        ],
        [44, line(70, 22, 130, 22) + meter(130, 22, "Z")],
      ],
      [
        "The outcome",
        `A bit, 0 or 1, and usually a random one. The circle fills up and shows it. In the circuit it is called ${q}, and a double line carries it.`,
        [68, disc(100, 34, { fill: "var(--quantum)", ...mine }) + inside(100, 34, "X", 1)],
        [56, line(50, 34, 90, 34) + meter(90, 34, "X") + bitWire(140, 34, 218) + `<text class="mbqc-ket" x="148" y="25">𝑞 = 1</text>`],
      ],
      [
        "A flip and its correction",
        `An outcome 1 can leave an extra X, Z or both on the output, called a flip. The gate after the orange line undoes it: X<sup>${q}</sup> is an X if ${q} is 1, and nothing if ${q} is 0. A green tick means that the state is already right.`,
        [
          68,
          disc(62, 34, { stroke: "var(--good)", width: 2 }) +
            text(62, 39, "X flip", 'style="font-size:14px"') +
            disc(138, 34, { stroke: "var(--good)", width: 2 }) +
            tick(138, 34),
        ],
        [
          108,
          line(50, 84, 230, 84) +
            bitWire(50, 32, 180, 66) +
            `<text class="mbqc-ket" x="58" y="23">𝑞</text>` +
            correctionLine(140, 106) +
            flipGate(180, 84, "X"),
        ],
      ],
      [
        "The short circuit",
        "From level 3 on, a wire stands for a state that moves, not for a qubit. So a step to the right, measuring X, is just an H. A link between two rows stays a CZ. Level 4 shows why.",
        [68, link(52, 34, 148, 34) + disc(52, 34) + inside(52, 34, "X") + disc(148, 34)],
        [44, line(70, 22, 210, 22) + box(140, 22, "H")],
      ],
      [
        "The blue line",
        "Only in the circuit. Drag it from left to right: under the circuit you read the state of all the wires at that point.",
        [68, ""],
        [
          84,
          line(70, 14, 210, 14) +
            line(70, 56, 210, 56) +
            line(110, 14, 110, 56) +
            dot(110, 14) +
            dot(110, 56) +
            '<path d="M160 2V66" stroke="var(--quantum)" stroke-width="2.5"/><circle cx="160" cy="72" r="10" fill="var(--quantum)"/><path d="M157 68l-4 4 4 4M163 68l4 4-4 4" fill="none" stroke="#fff" stroke-width="1.5"/>',
        ],
      ],
      [
        `An angle, from level ${angles}`,
        `The orange dot shows the angle of the measurement: X is 0° and Y is 90°. In the circuit it becomes a rotation about Z, also in orange: T for 45°, S for 90°, and ${m("T<sup>†</sup>")}, ${m("S<sup>†</sup>")} for the opposite ones. T turns ${m("|+⟩")} into ${m("|T⟩")}. A state without a short name is called ${m("|𝜓⟩")}, and written out below the circuit.`,
        [68, disc(100, 34, mine) + dial(100, 34, -45) + inside(100, 34, LABEL[-45])],
        [44, line(70, 22, 210, 22) + box(140, 22, "T", "var(--beyond)")],
      ],
      [
        "Entangled qubits",
        "They have no state of their own. So there is no state on top of the circles, and in the circuit a bracket joins the wires.",
        [68, link(52, 34, 148, 34) + disc(52, 34) + disc(148, 34)],
        [84, line(70, 14, 180, 14) + line(70, 70, 180, 70) + bracket(188, [14, 70])],
      ],
    ];
    return `<div class="game-panel"><h2>States and gates</h2>
        <p>A qubit can be in the states ${m("|0⟩")} and ${m("|1⟩")}, like a bit, or in a superposition of the two. These superpositions have a name:</p>
          <div class="mbqc-states">$$${FORMULAS}$$</div>
        <p>The input is always ${m("|0⟩")}, ${m("|1⟩")} or ${m("|+⟩")}. The states ${m("|+𝑖⟩")} and ${m("|−𝑖⟩")} only appear from level ${angles} on.</p>
        <p>X swaps ${m("|0⟩")} and ${m("|1⟩")}. Z swaps ${m("|+⟩")} and ${m("|−⟩")}. H swaps ${m("|0⟩")} with ${m("|+⟩")}, and ${m("|1⟩")} with ${m("|−⟩")}.</p>
        <div class="mbqc-gates">${one("X", "|0⟩", "|1⟩")}${one("Z", "|+⟩", "|−⟩")}${one("H", "|0⟩", "|+⟩")}</div></div>
      <div class="game-panel"><h2>Cluster states</h2>
        <p><strong>Definition (Cluster state).</strong><br />Consider ${m("𝑛")} qubits at the vertices of a graph with edges ${m("𝐸")}. Prepare each of them in ${m("|+⟩")}, and apply a CZ gate, which changes the sign of ${m("|11⟩")}, to every pair joined by an edge:</p>
          <div class="mbqc-states is-short">$$${CLUSTER}$$</div>
        <p>It is called a <strong>cluster state</strong> when the graph is a line or a grid, and a <strong>graph state</strong> in general. The input qubits start in the input state instead of ${m("|+⟩")}.</p>
        <div class="mbqc-gates mbqc-clusters">
          <div>${plainCluster(1, 4, "Four qubits in a line")}<p><strong>Linear cluster state.</strong> It carries one state, and gives the gates on one qubit.</p></div>
          <div>${plainCluster(3, 4, "Twelve qubits in a grid")}<p><strong>Two-dimensional cluster state.</strong> The links between rows also give the gates on two qubits.</p></div></div></div>
      <div class="game-panel mbqc-key"><h2>Two pictures of quantum computation</h2>
        <div class="mbqc-key-row"><strong>Measurement-based</strong><strong>Gate-based</strong></div>
        ${rows.map(([title, about, [h, cluster], [k, circuit]]) => `<div class="mbqc-key-row">${picture(200, h, cluster, `${title}, on the cluster`)}${picture(280, k, circuit, `${title}, in the circuit`)}<p><strong>${title}.</strong> ${about}</p></div>`).join("")}</div>
      <div class="game-panel"><h2>Universality</h2>
        <p>H, T and CNOT are a universal set of gates: every circuit can be approximated with them [<a href="https://arxiv.org/abs/quant-ph/9906054">Boykin et al. 1999</a>]. To realize them on a cluster state:</p>
        <ul><li><strong>H and CNOT</strong> need measurements in X and Z (levels ${number("Hadamard gate")} and ${number("CNOT")});</li>
          <li><strong>T</strong> needs a measurement at an angle, in the ${m("X–Y")} plane (level ${number("Angles")}).</li></ul>
        <p>So these measurements are enough for every quantum circuit: MBQC is <strong>universal</strong>.</p></div>
      <div class="mbqc-next"><p>You can come back here at any time.</p><button type="button" class="is-main" data-do="next">Level 1</button></div>`;
  }

  function goalPanel() {
    if (!free()) {
      const L = MBQC_LEVELS[level];
      return `<h2>Goal: ${L.goal}</h2>${L.setup ? `<p>${L.setup}</p>` : ""}<div class="mbqc-goal"><div>${circuitSvg(b.wires.length, L.target, "Goal")}</div>
        <p>${L.text}</p><button type="button" data-do="show" class="${result.hit ? "is-hidden" : ""}">Show the solution</button></div>`;
    }
    const n = Object.keys(found[key()] || {}).length;
    const all = REACHABLE[key()];
    return `<h2>Free grid</h2><p>No goal here. Choose the size and which rows carry a state, then see which circuits you can make.</p>
      <div class="game-row"><span>Size:</span>${[3, 4].map((n) => `<button type="button" data-size="${n}" class="${b.rows === n ? "is-on" : ""}" aria-pressed="${b.rows === n}">${n} × ${n}</button>`).join("")}
      <span>Wires:</span>${Array.from({ length: b.rows }, (_, r) => `<button type="button" data-wire="${r}" class="${b.wires.includes(r) ? "is-on" : ""}" aria-pressed="${b.wires.includes(r)}">Row ${r + 1}</button>`).join("")}
      <button type="button" data-do="surprise">Random pattern</button></div>
      ${b.wires.length === 2 ? `<p style="margin:.8rem 0 0">Circuits found: <strong>${n}</strong>${all ? ` of ${all}` : ""}. <span class="game-note">Counting patterns of X, Z and 90°, and ignoring flips.${all === 720 ? " 720 is all there is: every two-qubit circuit made of H, S and CZ fits on this grid." : ""}</span></p>` : ""}`;
  }

  function draw(focus) {
    const tabs = `<div class="game-steps">${["Intro", ...MBQC_LEVELS.map((l) => l.name), "Free grid"]
      .map((n, k) => {
        const i = k - 1;
        const tick = MBQC_LEVELS[i] ? `<span class="${solved.has(i) ? "" : "is-hidden"}"> ✓</span>` : "";
        return `<button type="button" data-level="${i}" class="${i === level ? "is-on" : ""}">${i < MBQC_LEVELS.length ? `${k}. ` : ""}${n}${tick}</button>`;
      })
      .join("")}</div>`;
    if (level < 0) {
      root.innerHTML = typeset(tabs + intro());
      window.MathJax?.typeset?.([root]); // on the first draw MathJax is not there yet, and sets the whole page when it loads
      if (focus) root.querySelector(focus)?.focus({ preventScroll: true });
      return;
    }
    const adapted = run && settings.some((t, v) => run.used[v] !== t && result.order.indexOf(v) < run.shown);
    const labels = tools().map((t) => LABEL[t]);
    const green = (one, many) => (b.wires.length > 1 ? many : one);
    const notReady = (all, may) =>
      `Not ready yet: ${all ? "the" : "part of the"} input state ${may ? "may" : "does"} not reach the green ${green("qubit", "qubits")}.`;
    const how = free()
      ? `<div class="game-row"><span>Tap to set:</span>${tools()
          .map((t) => `<button type="button" data-tool="${t}" class="${t === tool ? "is-on" : ""}" aria-pressed="${t === tool}">${LABEL[t]}</button>`)
          .join("")}</div>`
      : `<p class="game-note">Tap ${translating() ? "a link to see what it becomes" : `a qubit to switch between ${labels.slice(0, -1).join(", ")} and ${labels.at(-1)}`}, or a blue box to change the input. All the other qubits start in <span class="mbqc-math">|+⟩</span>.</p>`;
    // The two states that the first Z tells apart: an X before it adds an H.
    const told = (settings[0] === "Z" ? ["|0⟩", "|1⟩"] : ["|+⟩", "|−⟩"]).map((k) => `<span class="mbqc-math">${k}</span>`).join(" from ");
    root.innerHTML = typeset(`${tabs}
      <div class="game-panel">${goalPanel()}</div>
      <div class="game-cols mbqc-pair"><div class="game-panel mbqc-board"><h2>Measurement-based</h2><div class="mbqc-how">${how}</div><div class="mbqc-circuit">${boardSvg()}</div>
        <div class="mbqc-caption" aria-live="polite">${translating() ? `<p class="game-note">What is done on the cluster, as in levels 1 and 2: one wire for each qubit. This is for outcomes 0.</p>${wholeCircuit()}` : ""}${stack(
          !result.plan ? (result.order ? (over() ? 7 : 6) : result.unitary ? 4 : 3) : !over() ? 0 : adapted ? 2 : repair() && !result.hit ? 5 : 1,
          [
            `Press “Measure”: the outcomes are random, and the ${green("state ends", "states end")} up on the green ${green("qubit", "qubits")}, up to flips.`,
            `On top of a qubit is the state that arrived ${b.rows > 1 ? `from the left, if it is not entangled with others${free() ? " and has a short name" : ""}` : "there"}. The green ${green("qubit now holds the result", "qubits now hold the result")}: undo the flips written there, if any, and you always get the output of the circuit.`,
            `${b.rows > 1 ? "Some earlier outcomes were 1, so the orange qubits were" : "The first outcome was 1, so the orange qubit was"} measured at the opposite angle${level + 1 < MBQC_LEVELS.length ? `, as level ${MBQC_LEVELS.length} explains` : ""}. Undo the flips, if any, and you always get the output of the circuit.`,
            notReady(result.lost, odd()),
            "Not ready yet: the page found no corrections that work for every outcome.",
            "The state is on the green qubit, up to the flip written there. ✓ means no flip. Press “Measure” a few times, to see which outcome gives which flip.",
            `Press “Measure”: ${settings[0] === "Z" ? "" : "after the first H, "}Z tells ${told}, but it destroys their superpositions, and no correction can bring them back.`,
            `${settings[0] === "Z" ? "" : "After the first H, "}Z has told ${told}, but it has destroyed their superpositions. The green qubit depends only on the outcomes.`,
            ...(free() ? [notReady(false, false)] : []), // the longest one, only to keep the height
          ]
        )}</div>
        <button type="button" class="is-main" data-do="run" ${result.order ? "" : "disabled"}>Measure</button></div>
      <div class="game-panel"><h2>Gate-based</h2><div class="mbqc-how"><p class="game-note">${
        repair()
          ? "Tap anything dashed to change it: a measurement, or a correction, which can be nothing, X or Z. Drag the blue line to see the state of the qubits at that point."
          : translating()
            ? "The short circuit: one wire for each state. Tap a dashed box to see what its link becomes. Drag the blue line to see the state at that point."
            : `Here a wire follows a state, not a qubit. Each step to the right is ${tools().includes(45) ? "a phase, then H" : "an H"}${b.rows > 1 ? ", and each link between rows is a CZ" : ""}.${tools().includes("Z") ? " Z takes a qubit out, and the next one starts a new wire." : ""} Drag the blue line to see the state at that point.`
      }</p></div>${repair() ? lineCircuit() : patternCircuit()}
        <div class="mbqc-caption">${probeText()}${jointOutput()}${verdict()}</div><div class="${repair() && !result.hit ? "is-hidden" : ""}">${shortForm()}</div></div></div>
      ${free() ? "" : `<div class="mbqc-next"><p aria-live="polite" class="${result.hit ? "" : "is-hidden"}"><strong class="mbqc-yes">Solved.</strong> ${MBQC_LEVELS[level].win}</p><button type="button" class="is-main ${result.hit ? "" : "is-hidden"}" data-do="next">${level + 1 < MBQC_LEVELS.length ? "Next level" : "Free grid"}</button></div>`}`);
    if (focus) root.querySelector(focus)?.focus({ preventScroll: true });
  }

  function measureAll() {
    newRun();
    const pause = Math.max(350, Math.min(900, 5000 / result.order.length));
    const tick = () => {
      run.shown++;
      draw('[data-do="run"]');
      if (!over()) timer = setTimeout(tick, pause);
    };
    tick();
  }

  function newRun() {
    stop();
    run = { ...(result.plan ? runPattern(b, settings, result.plan) : runLine(b, settings, inputs)), shown: 0 };
    run.steps = follow(b, run, result.order, inputs);
  }

  function nextFix(v) {
    const list = ["", "X", "Z"];
    fix[v] = list[(list.indexOf(fix[v]) + 1) % list.length];
    analyse();
    draw(`[data-fix="${v}"]`);
  }

  function translate(id, picture) {
    seen = [...seen.filter((s) => s !== id), id];
    analyse();
    draw(`${picture} [data-link="${id}"]`);
  }

  // A random pattern of X, 90° and Z that gives a circuit not found yet, if one turns up quickly.
  function surprise() {
    let fallback = null;
    for (let i = 0; i < 400; i++) {
      settings = settings.map(() => [0, 90, "Z"][Math.floor(Math.random() * 3)]);
      const plan = corrections(b, settings);
      if (!plan) continue;
      fallback = settings;
      if (b.wires.length !== 2 || !(found[key()] || {})[cliffordKey(plan.map)]) break;
    }
    if (fallback) settings = fallback;
  }

  function measureWith(v, picture) {
    const list = tools();
    const next = free() ? tool : list[(list.indexOf(settings[v]) + 1) % list.length];
    if (settings[v] === next) return;
    stop();
    settings[v] = next;
    analyse();
    draw(`${picture} [data-site="${v}"]`);
  }

  function nextInput(g) {
    const w = Number(g.dataset.input);
    const place = [...root.querySelectorAll(".mbqc-input")].indexOf(g);
    stop(); // the states of the last run belong to the old input
    inputs[w] = INPUTS[(INPUTS.indexOf(inputs[w]) + 1) % INPUTS.length];
    draw();
    root.querySelectorAll(".mbqc-input")[place]?.focus({ preventScroll: true });
  }

  function tap(target) {
    const site = target.closest(".mbqc-site");
    const state = target.closest(".mbqc-input");
    if (site) measureWith(Number(site.dataset.site), site.closest(".mbqc-board") ? ".mbqc-board" : ".mbqc-pair > :last-child");
    if (state) nextInput(state);
    const gate = target.closest("[data-fix]");
    if (gate) nextFix(Number(gate.dataset.fix));
    const join = target.closest("[data-link]");
    if (join) translate(join.dataset.link, [".mbqc-caption", ".mbqc-board"].find((p) => join.closest(p)) || ".mbqc-pair > :last-child");
    return site || state || gate || join;
  }

  // Dragging the blue line. The page is redrawn during a run, so the pointer is followed on what stays: root.
  let grip = null; // distance between the pointer and the line
  const pointerX = (e) => {
    const svg = root.querySelector('[role="slider"]').ownerSVGElement;
    const box = svg.getBoundingClientRect();
    return ((e.clientX - box.left) * svg.viewBox.baseVal.width) / box.width;
  };
  root.addEventListener("pointerdown", (e) => {
    const slider = root.querySelector('[role="slider"]');
    if (!slider?.ownerSVGElement.contains(e.target) || e.target.closest(".mbqc-site, .mbqc-input, .mbqc-fix, .mbqc-link")) return;
    const distance = pointerX(e) - probe;
    if (Math.abs(distance) > 16) return;
    grip = distance;
    root.setPointerCapture(e.pointerId);
  });
  root.addEventListener("pointermove", (e) => {
    if (grip !== null) moveProbe(pointerX(e) - grip);
  });
  for (const end of ["pointerup", "pointercancel"]) root.addEventListener(end, () => (grip = null));

  root.addEventListener("keydown", (e) => {
    const by = { ArrowLeft: -6, ArrowRight: 6, Home: -1e4, End: 1e4 }[e.key];
    if (by && e.target.closest('[role="slider"]')) {
      e.preventDefault();
      return moveProbe(probe + by);
    }
    if ((e.key === "Enter" || e.key === " ") && !e.target.closest("button") && tap(e.target)) e.preventDefault();
  });
  root.addEventListener("click", (e) => {
    if (tap(e.target)) return;
    const t = e.target.closest("button");
    if (!t) return;
    const d = t.dataset;
    if (d.do === "run") return measureAll();
    if (d.tool) tool = d.tool === "Z" ? "Z" : Number(d.tool);
    else if (d.do === "show") {
      stop();
      settings = MBQC_LEVELS[level].answer.slice();
      fix = lineFlips(settings);
      seen = ["0-2", "0-1", "2-3", "1-3"];
      analyse();
    } else if (d.level || d.do === "next") start(d.level ? Number(d.level) : level + 1, 3);
    else if (d.size) start(level, Number(d.size));
    else if (d.wire) {
      const r = Number(d.wire);
      const wires = b.wires.includes(r) ? b.wires.filter((w) => w !== r) : [...b.wires, r].sort();
      if (wires.length) start(level, b.rows, wires);
    } else if (d.do === "surprise") {
      stop();
      surprise();
      analyse();
    }
    const focus = d.tool
      ? `[data-tool="${d.tool}"]`
      : d.size
        ? `[data-size="${d.size}"]`
        : d.wire
          ? `[data-wire="${d.wire}"]`
          : d.do === "surprise"
            ? '[data-do="surprise"]'
            : d.level || d.do === "next"
              ? `[data-level="${level}"]`
              : null;
    draw(focus);
    if (d.do === "next") root.scrollIntoView({ block: "start" });
  });

  start(-1);
  draw();
}
