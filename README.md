![Teleportation Lab — Alice and Bob share entanglement and communicate two classical bits](docs/project-banner.png)

# Quantum teleportation and communication

[![Open the lab](https://img.shields.io/badge/▶_Open_the_lab-no_install-70e6cd?style=for-the-badge)](https://tapesh001.github.io/Quantum-Teleportation-and-Communication-./)
[![Tests](https://github.com/Tapesh001/Quantum-Teleportation-and-Communication-./actions/workflows/pages.yml/badge.svg)](https://github.com/Tapesh001/Quantum-Teleportation-and-Communication-./actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**How well can Bob recover Alice’s qubit when their entangled pair and their classical message are imperfect?** Choose a state, introduce noise, and see the answer as an arrow on Bob’s Bloch sphere and a match score. A score of **100%** means Bob recovered the input exactly; if the average over all states falls below **66.7%**, teleportation is no better than a classical method.

![Demo: choosing a state and lowering entanglement quality changes Bob’s match score](docs/demo.gif)

[First experiment](#a-result-to-reproduce) · [Research paper](#from-the-paper-to-the-project) · [Code by project part](docs/code-map.md) · [How to cite](CITATION.cff)

## Open the software

**Online (easiest):** click **Open the lab** above. It works on any laptop, tablet or phone with a modern browser. Nothing to install, no account, no Python.

**Offline:** [download the ZIP](https://github.com/Tapesh001/Quantum-Teleportation-and-Communication-./raw/refs/heads/main/downloads/Quantum_Teleportation_Animated.zip), choose **Extract All**, and double-click **index.html** (or **Launch_Model.cmd** on Windows). It opens in your browser and works without internet.

All calculations run inside the browser ([frontend/engine.js](frontend/engine.js)). The original Python engine ([backend/engine.py](backend/engine.py)) is kept as the reference implementation, and an automated test checks that both engines give the same numbers.

## Inside the lab

![The Start page: state buttons, entanglement and message sliders, and Bob’s match score](docs/overview.png)

*Alice’s arrow records the input. Bob’s arrow shows the calculated output. Both spheres use the same viewing angle, so you can compare lengths and directions directly; **Rotate Bob** spins his view in 3D.*

### Choose a page

| Page | What you can investigate |
| --- | --- |
| **Start here** | The easiest way in: pick one of six states, set entanglement quality and message reliability with sliders, read a plain-English verdict, and step through the protocol one stage at a time. Includes a **1997 experiment** preset based on the paper. |
| **Overview** | See input fidelity, six-state mean, resource mixing and the teleportation circuit. Alice’s reference and Bob’s output have their own labeled Bloch spheres. |
| **State simulator** | Set θ, φ, resource mixing p, per-bit error e and Bob’s corrections. Inspect the density matrix and the possible received messages given Alice’s measured bits. |
| **Noise laboratory** | Animate a 101-point resource-noise sweep, compare independent and perfectly linked errors, and export both models to CSV. **Run many teleportations** simulates 100 to 100,000 individual runs with a 95% range, and **Photon loss** shows how often a state arrives for a given fibre loss and Bell-measurement type. |
| **History** | Browse saved settings and results, newest first. They are stored in your browser on your device and never uploaded. |
| **Theory** | Read this if you are new to quantum physics: a 60-second summary, short chapters and a glossary. Follow one message through the protocol, read the evidence from the 1997 experiment, then reproduce the report’s noise results. |

## A result to reproduce

In **Noise laboratory**, select **Try 10% comparison**. This prepares |1⟩ with an ideal Bell pair and a 10% error rate per classical bit. Press **Start sweep** to increase p while the other settings stay fixed.

| At p = 0 and e = 0.10 | Independent flips | Linked flips |
| --- | ---: | ---: |
| Neither bit flips | 81% | 90% |
| Both bits flip | 1% | 10% |
| Input fidelity for the chosen state | 0.900 | 0.900 |
| Mean across the six test states | 0.873333 | 0.933333 |

> **What the result tells you:** Testing only the chosen input gives the same score for both error patterns. The six-state average reveals a difference because the other input states respond differently to those errors.

Move the pointer across the noise graph to preview both mean fidelities at any resource setting. The gold dot marks the calculated experiment. Each point in a sweep is a separate calculation. Rotating Bob’s sphere (optional) changes only the camera angle; **Align views** stops it.

## From the paper to the project

Bouwmeester and colleagues used photon polarization to demonstrate teleportation conditioned on a selected detector event. Figure 5 reports **70% ± 3% visibility**, the contrast of a coincidence dip. Our project asks a follow-up question in software: when all four measurement outcomes are included, how does the fidelity change as the pair and message become noisier? [Read the original Nature paper (1997)](https://doi.org/10.1038/37539).

With independent 10% bit errors, increasing resource mixing from **0.20** to **0.60** lowers the six-state mean from **0.798667** to **0.649333**. Those two settings fall on opposite sides of the **2/3 classical benchmark**. The in-app **Theory** page explains the benchmark and shows how to reproduce the report’s values. [Model assumptions and references](docs/science.md).

## Repository

| Directory | Contents |
| --- | --- |
| [frontend](frontend/) | The complete lab: browser simulation engine, circuit, Bloch spheres, charts and history |
| [backend](backend/) | Reference Python engine (used by the tests and desktop app) and an optional local server (`python run.py`) |
| [desktop](desktop/) | Optional Tkinter lab and history viewer, using the Python engine |
| [tests](tests/) | Reproducible numerical checks, including Python-vs-browser engine agreement |
| [docs](docs/) | Model assumptions, references, part-by-part code guide and interface screenshot |
| [scripts](scripts/) | Build the downloadable offline package |
| [downloads](downloads/) | Ready-to-extract project ZIP |

Run the checks with `python -m unittest discover -s tests -v` (the browser-engine comparison needs [Node.js](https://nodejs.org/); it is skipped otherwise). GitHub Actions runs the same checks on every push and publishes the lab to GitHub Pages. To launch the optional Tk interface, use `python desktop/teleportation_model.py`. Desktop inputs, results and corrections follow the same model as the browser interface.

The layout takes inspiration from the [reference workspace](https://github.com/SatyaSailesh/quantum-teleportation). The noise models and calculations are those of this quantum communication project.

First visit? The app offers a **Software Guide** at the foot of the page. You can revisit it in **Theory**.

## License and citation

Code is released under the [MIT License](LICENSE). If you use the lab in a report or class, please cite it using [CITATION.cff](CITATION.cff) (GitHub shows a **Cite this repository** button). The 1997 paper’s figures are not included in this repository and remain the property of their publisher.
