# Code by project part

| Project part | Source | Start reading at |
| --- | --- | --- |
| Input preparation, Bell resource and gates | [Browser engine](../frontend/engine.js) · [Python reference](../backend/engine.py) | inputState / input_state, hGate, cnot, simulate |
| Measurement and classical communication | [Browser engine](../frontend/engine.js) · [Browser controls](../frontend/app.js) | flipPatterns weights message errors; sendMessage draws one transmission; branches lists each received message and conditional correction |
| Bloch spheres and circuit | [Visual components](../frontend/views.js) | sphere projects the vector and six poles; circuit draws the quantum and classical wires |
| Fidelity and noise sweep | [Browser engine](../frontend/engine.js) · [Experiment controls](../frontend/app.js) | sixState and prediction; sweep evaluates the 101 resource settings |
| Finite-shot trials and photon loss | [Browser engine](../frontend/engine.js) · [Trial chart](../frontend/views.js) | sampleTrials draws individual runs (seededRandom makes them reproducible); delivery combines channel loss and Bell-measurement fraction; trialsChart draws the result |
| Independent and linked errors | [Browser engine](../frontend/engine.js) | calculate evaluates both models at equal per-bit error rate |
| History and export | [Browser controls](../frontend/app.js) · [Browser engine](../frontend/engine.js) | record and loadHistory use browser localStorage; csv builds the 606-row export |
| Application layout | [HTML](../frontend/index.html) · [Styles](../frontend/styles.css) | Semantic page sections and responsive navigation |
| Optional desktop interface | [Lab](../desktop/teleportation_model.py) · [Spheres](../desktop/bloch_view.py) · [History](../desktop/history_view.py) | launch, BlochPair, History |
| Verification and packaging | [Tests](../tests/test_engine.py) · [Engine agreement](../tests/test_js_engine.py) · [Packager](../scripts/package.py) · [CI](../.github/workflows/pages.yml) | Verification and BrowserEngineAgreement; run the packager from any directory |

The lab is a static web page: [frontend/index.html](../frontend/index.html) loads engine.js, views.js and app.js as plain scripts, so it works from GitHub Pages, from a double-clicked file, or through the optional [run.py](../run.py) server. Browser history is kept in localStorage (up to 300 entries). The optional desktop app keeps its own SQLite journal in %LOCALAPPDATA%/QuantumTeleportation/history.sqlite3.
