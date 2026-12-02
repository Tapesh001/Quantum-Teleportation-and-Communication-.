"""Check that the browser engine (frontend/engine.js) matches the Python engine.

Requires Node.js on the PATH; the test is skipped if Node is not installed.
"""
import json
import random
import shutil
import subprocess
import unittest
from pathlib import Path

from backend.engine import ERROR_MODELS, input_state, prediction, simulate, six_state

ROOT = Path(__file__).resolve().parents[1]
NODE = shutil.which('node')

SCRIPT = r"""
const engine = require(process.argv[1]);
const cases = JSON.parse(require('fs').readFileSync(0, 'utf8'));
const out = cases.map(([t, f, p, e, feed, model]) => {
  const r = engine.simulate(engine.inputState(t, f), p, e, feed, model);
  return { fidelity: r.fidelity, bloch: r.bloch, outcomes: r.outcomes,
           rho: r.rho, mean: engine.sixState(p, e, feed, model)[1],
           prediction: engine.prediction(p, e, model) };
});
process.stdout.write(JSON.stringify(out));
"""


@unittest.skipUnless(NODE, 'Node.js is not installed')
class BrowserEngineAgreement(unittest.TestCase):
    def run_js(self, cases):
        result = subprocess.run([NODE, '-e', SCRIPT, str(ROOT / 'frontend' / 'engine.js')],
                                input=json.dumps(cases), capture_output=True, text=True, check=True)
        return json.loads(result.stdout)

    def test_matches_python_engine(self):
        rng = random.Random(1997)
        cases = [[90, 90, .2, .1, True, 'Independent'], [90, 90, .6, .1, True, 'Independent'],
                 [180, 0, 0, .1, True, 'Linked'], [0, 0, 1, 1, False, 'Independent']]
        for _ in range(60):
            cases.append([rng.uniform(0, 180), rng.uniform(0, 360), rng.random(), rng.random(),
                          rng.random() < .8, rng.choice(ERROR_MODELS)])
        for case, js in zip(cases, self.run_js(cases)):
            t, f, p, e, feed, model = case
            py = simulate(input_state(t, f), p, e, feed, model)
            self.assertAlmostEqual(js['fidelity'], py['fidelity'], places=12)
            for a, b in zip(js['bloch'], py['bloch']):
                self.assertAlmostEqual(a, b, places=12)
            for a, b in zip(js['outcomes'], py['outcomes']):
                self.assertAlmostEqual(a, b, places=12)
            for i in range(2):
                for j in range(2):
                    self.assertAlmostEqual(complex(*js['rho'][i][j]), py['rho'][i][j], places=12)
            self.assertAlmostEqual(js['mean'], six_state(p, e, feed, model)[1], places=12)
            self.assertAlmostEqual(js['prediction'], prediction(p, e, model), places=12)

    def run_node(self, code):
        result = subprocess.run([NODE, '-e', "const E = require(process.argv[1]);" + code,
                                 str(ROOT / 'frontend' / 'engine.js')],
                                capture_output=True, text=True, check=True)
        return json.loads(result.stdout)

    def test_trials_agree_with_exact_fidelity(self):
        settings = [dict(theta=90, phi=90, p=.2, e=.1, model='Independent', feed=True),
                    dict(theta=37, phi=210, p=.55, e=.3, model='Linked', feed=True),
                    dict(theta=120, phi=15, p=0, e=0, model='Independent', feed=False)]
        out = self.run_node(f"const S={json.dumps(settings)};process.stdout.write(JSON.stringify("
                            "S.map((s,i)=>E.sampleTrials(s,40000,E.seededRandom(11+i)))))")
        for s, r in zip(settings, out):
            exact = simulate(input_state(s['theta'], s['phi']), s['p'], s['e'], s['feed'], s['model'])['fidelity']
            self.assertAlmostEqual(r['exact'], exact, places=12)
            self.assertLess(abs(r['estimate'] - exact), 4 * r['sigma'] + 1e-9)
            self.assertEqual(sum(r['outcomes']), 40000)
            for count in r['outcomes']:  # each Alice outcome is 1/4 likely
                self.assertLess(abs(count / 40000 - .25), .015)

    def test_delivery(self):
        out = self.run_node("process.stdout.write(JSON.stringify([E.delivery(0,1),E.delivery(10,.25),E.delivery(30,.5)]))")
        self.assertAlmostEqual(out[0]['probability'], 1)
        self.assertAlmostEqual(out[1]['probability'], .025)
        self.assertAlmostEqual(out[1]['fibreKm'], 50)
        self.assertAlmostEqual(out[2]['probability'], .0005)

    def test_report_values(self):
        js = self.run_js([[90, 90, .2, .1, True, 'Independent'], [90, 90, .6, .1, True, 'Independent']])
        self.assertAlmostEqual(js[0]['mean'], .7986666666666666, places=12)
        self.assertAlmostEqual(js[0]['fidelity'], .756, places=12)
        self.assertAlmostEqual(js[1]['mean'], .6493333333333333, places=12)


if __name__ == '__main__':
    unittest.main()
