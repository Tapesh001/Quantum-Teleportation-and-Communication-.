/* Exact three-qubit teleportation simulation, running entirely in the browser.
 *
 * This is a line-for-line port of backend/engine.py. Both engines must give the
 * same numbers; tests/test_js_engine.py checks that they agree.
 *
 * Qubit order q0,q1,q2 (most to least significant). Resource:
 * (1-p)|Phi+><Phi+| + p I4/4. Independent or perfectly linked classical-bit flips.
 * All gates and quantum measurements are ideal. No physical hardware is used.
 *
 * Complex numbers are stored as [real, imaginary] pairs.
 */
(function (root) {
  'use strict';

  const SQRT2 = Math.sqrt(2);
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const scale = (a, s) => [a[0] * s, a[1] * s];
  const conj = a => [a[0], -a[1]];
  const abs2 = a => a[0] * a[0] + a[1] * a[1];
  const C = (re, im = 0) => [re, im];

  const STATES = {
    '0': [C(1), C(0)],
    '1': [C(0), C(1)],
    '+': [C(1 / SQRT2), C(1 / SQRT2)],
    '-': [C(1 / SQRT2), C(-1 / SQRT2)],
    '+i': [C(1 / SQRT2), C(0, 1 / SQRT2)],
    '-i': [C(1 / SQRT2), C(0, -1 / SQRT2)],
  };
  const ERROR_MODELS = ['Independent', 'Linked'];
  const CORRECTIONS = ['Identity', 'X', 'Z', 'X then Z'];

  function inputState(theta, phi) {
    const t = theta * Math.PI / 180, f = phi * Math.PI / 180;
    return [C(Math.cos(t / 2)), scale(C(Math.cos(f), Math.sin(f)), Math.sin(t / 2))];
  }

  function hGate(v, qubit) {
    const mask = 1 << (2 - qubit), out = v.slice();
    for (let i = 0; i < 8; i++) {
      if (!(i & mask)) {
        out[i] = scale(add(v[i], v[i | mask]), 1 / SQRT2);
        out[i | mask] = scale(sub(v[i], v[i | mask]), 1 / SQRT2);
      }
    }
    return out;
  }

  function cnot(v, control, target) {
    const cm = 1 << (2 - control), tm = 1 << (2 - target), out = new Array(8).fill(C(0));
    v.forEach((a, i) => { out[i & cm ? i ^ tm : i] = a; });
    return out;
  }

  /** Return [[first flip, second flip, probability], ...] for nonzero branches. */
  function flipPatterns(e, model) {
    let weights;
    if (model === 'Independent') weights = [(1 - e) ** 2, (1 - e) * e, e * (1 - e), e ** 2];
    else if (model === 'Linked') weights = [1 - e, 0, 0, e];
    else throw new Error('Choose Independent or Linked bit errors.');
    return weights.map((w, mask) => [mask >> 1, mask & 1, w]).filter(([, , w]) => w);
  }

  function simulate(psi, p = 0, e = 0, feedforward = true, model = 'Independent') {
    if (!(p >= 0 && p <= 1 && e >= 0 && e <= 1)) throw new Error('p and e must be between zero and one.');
    if (Math.abs(abs2(psi[0]) + abs2(psi[1]) - 1) > 1e-9) throw new Error('Input state must be normalized.');
    // A convex decomposition of the resource into five pure-state branches.
    const resources = [[1 - p, [C(1 / SQRT2), C(0), C(0), C(1 / SQRT2)]]];
    for (let k = 0; k < 4; k++) resources.push([p / 4, [0, 1, 2, 3].map(j => C(j === k ? 1 : 0))]);
    const rho = [[C(0), C(0)], [C(0), C(0)]];
    const outcomes = [0, 0, 0, 0];
    const patterns = flipPatterns(e, model);
    for (const [resourceWeight, resource] of resources) {
      if (resourceWeight === 0) continue;
      let v = [];
      for (const a of psi) for (const b of resource) v.push(mul(a, b));
      v = hGate(cnot(v, 0, 1), 0);
      for (let m = 0; m < 4; m++) {
        // Bob's unnormalized conditional vector includes the branch probability.
        const bob = v.slice(2 * m, 2 * m + 2);
        outcomes[m] += resourceWeight * (abs2(bob[0]) + abs2(bob[1]));
        for (const [error0, error1, probability] of patterns) {
          const weight = resourceWeight * probability;
          let b = bob.slice();
          if (feedforward) {
            const m0 = (m >> 1) ^ error0, m1 = (m & 1) ^ error1;
            if (m1) b.reverse();            // X first
            if (m0) b[1] = scale(b[1], -1); // then Z
          }
          for (let i = 0; i < 2; i++)
            for (let j = 0; j < 2; j++)
              rho[i][j] = add(rho[i][j], scale(mul(b[i], conj(b[j])), weight));
        }
      }
    }
    let fid = C(0);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) fid = add(fid, mul(mul(conj(psi[i]), rho[i][j]), psi[j]));
    const bloch = [2 * rho[0][1][0], -2 * rho[0][1][1], rho[0][0][0] - rho[1][1][0]];
    return { rho, fidelity: fid[0], outcomes, bloch };
  }

  function sixState(p, e, feedforward = true, model = 'Independent') {
    const values = {};
    let total = 0;
    for (const [name, psi] of Object.entries(STATES)) {
      values[name] = simulate(psi, p, e, feedforward, model).fidelity;
      total += values[name];
    }
    return [values, total / 6];
  }

  function prediction(p, e, model = 'Independent') {
    const correct = model === 'Independent' ? (1 - e) ** 2 : 1 - e;
    return (1 - p) * (1 + 2 * correct) / 3 + p / 2;
  }

  /* ---- Functions the interface calls (formerly the local Python server API) ---- */

  function parameters(data) {
    const [t, f, p, e] = ['theta', 'phi', 'p', 'e'].map(k => Number(data[k]));
    if (![t, f, p, e].every(Number.isFinite) || !(t >= 0 && t <= 180) || !(p >= 0 && p <= 1) || !(e >= 0 && e <= 1))
      throw new Error('Use θ from 0 to 180 and probabilities from 0 to 1.');
    if (!ERROR_MODELS.includes(data.model) || typeof data.feed !== 'boolean')
      throw new Error('Choose a listed error model and correction setting.');
    return { theta: t, phi: f, p, e, model: data.model, feed: data.feed };
  }

  const fmt = z => z[0].toFixed(4) + (z[1] < 0 ? '' : '+') + z[1].toFixed(4) + 'i';

  /** Full result for one setting: the same shape the old /api/run endpoint returned. */
  function calculate(data) {
    const s = parameters(data);
    const psi = inputState(s.theta, s.phi);
    const output = simulate(psi, s.p, s.e, s.feed, s.model);
    const [a, b] = psi, ab = mul(conj(a), b);
    const input = [2 * ab[0], 2 * ab[1], abs2(a) - abs2(b)];
    const models = {};
    for (const name of ERROR_MODELS) {
      const [values, mean] = sixState(s.p, s.e, s.feed, name);
      const patterns = {};
      for (const [i, j, w] of flipPatterns(s.e, name)) patterns['' + i + j] = w;
      models[name] = {
        values, mean, patterns,
        start: sixState(0, s.e, s.feed, name)[1],
        fidelity: simulate(psi, s.p, s.e, s.feed, name).fidelity,
      };
    }
    const matrix = output.rho.map(row => row.map(fmt));
    return { input, output: output.bloch, fidelity: output.fidelity, outcomes: output.outcomes,
             matrix, models, settings: s };
  }

  /** Draw one noisy transmission of Alice's two bits. */
  function sendMessage(data, sent, random = Math.random) {
    const s = parameters(data);
    if (!['00', '01', '10', '11'].includes(sent)) throw new Error('Select a two-bit measurement outcome.');
    const patterns = flipPatterns(s.e, s.model);
    let r = random() * patterns.reduce((t, x) => t + x[2], 0), chosen = patterns[patterns.length - 1];
    for (const pattern of patterns) { if (r < pattern[2]) { chosen = pattern; break; } r -= pattern[2]; }
    const value = parseInt(sent, 2) ^ ((chosen[0] << 1) | chosen[1]);
    return { sent, received: value.toString(2).padStart(2, '0'),
             correction: s.feed ? CORRECTIONS[value] : 'disabled' };
  }

  /** 606-row CSV: six states at 101 resource settings, both error models. */
  function csv(data) {
    const s = parameters(data);
    const rows = [['p', 'e', 'feedforward', 'input_state', 'selected_model', 'independent_fidelity',
                   'linked_fidelity', 'independent_mean', 'linked_mean']];
    // Values are rounded to 12 decimals so spreadsheets show 0.9 rather than 0.8999999999999996.
    const py = x => { x = Number(x.toFixed(12)); return Number.isInteger(x) ? x.toFixed(1) : String(x); };
    for (let step = 0; step <= 100; step++) {
      const results = ERROR_MODELS.map(m => sixState(step / 100, s.e, s.feed, m));
      for (const state of Object.keys(results[0][0]))
        rows.push([py(step / 100), py(s.e), s.feed ? 'True' : 'False', state, s.model,
                   ...results.map(r => py(r[0][state])), ...results.map(r => py(r[1]))]);
    }
    return rows.map(r => r.join(',')).join('\r\n') + '\r\n';
  }

  const api = { STATES, ERROR_MODELS, CORRECTIONS, inputState, hGate, cnot, flipPatterns, simulate,
                sixState, prediction, parameters, calculate, sendMessage, csv };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TeleportEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
