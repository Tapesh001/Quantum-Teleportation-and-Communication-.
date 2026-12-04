<p align="center">
  <a href="https://tapesh001.github.io/Quantum-Teleportation-and-Communication-./"><img src="docs/project-banner.png" alt="Teleportation Lab: Alice and Bob share an entangled pair and send two classical bits" width="100%"></a>
</p>

<p align="center">
  <a href="https://tapesh001.github.io/Quantum-Teleportation-and-Communication-./"><img src="https://img.shields.io/badge/▶%20Open%20the%20lab-live%20in%20your%20browser-70e6cd?style=for-the-badge&labelColor=0b1824" alt="Open the lab"></a>
</p>

<p align="center">
  <a href="https://github.com/Tapesh001/Quantum-Teleportation-and-Communication-./actions/workflows/pages.yml"><img src="https://github.com/Tapesh001/Quantum-Teleportation-and-Communication-./actions/workflows/pages.yml/badge.svg" alt="Tests and deploy"></a>
  <img src="https://img.shields.io/badge/install-none-70e6cd?labelColor=0b1824" alt="No install">
  <img src="https://img.shields.io/badge/works%20on-desktop%20%7C%20phone%20%7C%20offline-70e6cd?labelColor=0b1824" alt="Works on desktop, phone and offline">
  <img src="https://img.shields.io/badge/based%20on-Nature%201997-caa56b?labelColor=0b1824" alt="Based on Nature 1997">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?labelColor=0b1824" alt="MIT license"></a>
</p>

<p align="center">
  <b>How much of Alice’s qubit reaches Bob when the entangled pair is noisy and the classical message can flip?</b><br>
  Pick a state, drag two sliders, and watch the answer on Bob’s Bloch sphere: an exact fidelity, compared with the best any classical method can do.
</p>

<p align="center">
  <a href="https://tapesh001.github.io/Quantum-Teleportation-and-Communication-./#video"><img src="https://img.shields.io/badge/🎬%20Watch%20the%20video%20tour-7%20min%2C%20narrated-ffc86b?style=for-the-badge&labelColor=0b1824" alt="Watch the 7-minute video tour"></a>
</p>

<p align="center">
  <img src="docs/demo.gif" alt="Choosing a state and lowering entanglement quality changes Bob’s match score live" width="820">
</p>

<p align="center">
  <a href="#-what-is-quantum-teleportation">What is it?</a> ·
  <a href="#-what-you-can-do">Features</a> ·
  <a href="#-key-results">Key results</a> ·
  <a href="#-from-the-1997-paper-to-this-lab">Research paper</a> ·
  <a href="#-run-it-yourself">Run it</a> ·
  <a href="#-how-it-works">How it works</a>
</p>

---

## 🧭 What is quantum teleportation?

Alice has a qubit in an unknown state. She can’t measure it without destroying it, and she can’t copy it. But if she and Bob already share an **entangled pair**, she can make a joint measurement and send Bob **two ordinary bits**. Bob uses those bits to pick one of four simple fixes, and his qubit becomes Alice’s original state. Nothing travels faster than light: without the two bits, Bob’s qubit is completely random.

```mermaid
flowchart LR
    S(("Entangled pair<br/>noise p")) -. "half" .-> A
    S -. "half" .-> B
    A["👩 Alice<br/>input qubit + her half<br/>CNOT · H · measure"] == "2 classical bits<br/>each may flip: e" ==> B["👨 Bob<br/>applies I, X, Z or XZ"]
    B --> F{"Fidelity<br/>vs 2/3 classical limit"}
```

Real links are never perfect. This lab models the **two things that go wrong**:

| Slider in the lab | Symbol | What it means |
| --- | :---: | --- |
| **Entanglement quality** | 1 − p | How much of the shared pair is a perfect Bell state; the rest is pure noise. |
| **Message reliability** | 1 − e | The chance each of Alice’s two bits reaches Bob unchanged. The bits can flip **independently** or **together**. |

> **Fidelity** tells you how closely Bob’s qubit matches Alice’s: 100% is perfect, 50% is a random guess. If the average over all states falls below **66.7% (2/3)**, measuring the qubit and phoning Bob a description would do just as well, so teleportation has lost its advantage.

---

## ✨ What you can do

<table>
<tr>
<td width="50%" valign="top">

### ▶ Start here
Six big state buttons, two plain-language sliders and a live verdict: *perfect*, *better than classical* or *no quantum advantage*. Includes a **1997 experiment** preset based on the paper, and a **🎬 7-minute narrated video tour** with chapters and subtitles.

</td>
<td width="50%" valign="top">

### 🪜 Watch it step by step
A five-step walkthrough: Alice’s qubit, the shared pair, the measurement, the two bits (which can flip on the way), and Bob’s fix. The circuit lights up as you go.

</td>
</tr>
<tr>
<td><img src="docs/screens/walkthrough.png" alt="Step-by-step walkthrough with the circuit highlighted"></td>
<td><img src="docs/screens/bloch-spheres.png" alt="Alice’s and Bob’s Bloch spheres side by side"></td>
</tr>
<tr>
<td width="50%" valign="top">

### 📉 Noise laboratory
Animate a 101-point noise sweep, compare **independent vs linked** bit flips, hover anywhere on the graph, and export 606 rows to CSV.

</td>
<td width="50%" valign="top">

### 🎲 Run many teleportations
Simulate 100 to 100,000 individual runs, like a real experiment. See Alice’s four outcomes and a measured fidelity with a 95% range that narrows as runs increase.

</td>
</tr>
<tr>
<td><img src="docs/screens/noise-sweep.png" alt="Noise sweep comparing independent and linked errors"></td>
<td><img src="docs/screens/trials.png" alt="Trial results with a 95% range"></td>
</tr>
<tr>
<td width="50%" valign="top">

### 💡 Photon loss
Real photons get lost. Set fibre loss in dB and the Bell-measurement type (complete, linear optics, or the single outcome used in 1997) to see how often a state actually arrives.

</td>
<td width="50%" valign="top">

### 📚 Theory in plain language
A 60-second summary, short chapters with reading times, the paper’s evidence, and a glossary: hover over any dotted word to see its definition.

</td>
</tr>
<tr>
<td><img src="docs/screens/photon-loss.png" alt="Photon loss card with delivery probability"></td>
<td><img src="docs/screens/theory.png" alt="Teleportation in 60 seconds summary cards"></td>
</tr>
</table>

<details>
<summary><b>📱 It works on phones too</b></summary>
<br>
<p align="center"><img src="docs/screens/mobile.png" alt="The lab on a phone" width="300"></p>
</details>

<details>
<summary><b>All pages at a glance</b></summary>

| Page | What you can investigate |
| --- | --- |
| **Start here** | Pick a state, set the two sliders, read the verdict, and step through the protocol. |
| **Video tour** | A narrated 7-minute walk through the project, with clickable chapters and subtitles. |
| **Overview** | Input fidelity, six-state mean, resource mixing, the circuit, and Alice’s and Bob’s Bloch spheres. |
| **State simulator** | Any θ and φ, exact p and e, Bob’s corrections on or off, the density matrix and every received-message branch. |
| **Noise laboratory** | Noise sweep, independent vs linked errors, many-run trials, photon loss and CSV export. |
| **History** | Your saved runs, sweeps and exports, newest first. Stored only in your browser, never uploaded. |
| **Theory** | 60-second summary, chapters, the 1997 evidence, how to reproduce the report, glossary and Software Guide. |

</details>

---

## 📊 Key results

All numbers are exact calculations from the lab and are checked by its automated tests.

| Setting | Entanglement quality | Message reliability | Average fidelity | Verdict |
| --- | :---: | :---: | :---: | --- |
| Ideal | 100% | 100% | **1.000** | ✅ Perfect teleportation |
| 1997 experiment (estimate) | 70% | 100% | **0.850** | ✅ Better than classical |
| Moderate noise | 80% | 90% | **0.799** | ✅ Better than classical |
| High noise | 40% | 90% | **0.649** | ❌ Below the 2/3 limit |
| Bob ignores the bits | any | any | **0.500** | ❌ Random: no message, no teleportation |

### The surprising one: *how* the bits fail matters

Give each bit the same 10% chance of flipping. If the flips are **independent**, the link loses its quantum advantage past p ≈ 0.554. If the two bits always flip **together**, the advantage survives until p ≈ 0.615.

<p align="center"><img src="docs/screens/linked-vs-independent.png" alt="Average fidelity versus resource noise for independent and linked bit flips" width="820"></p>

**Why?** Flipping both bits applies X and Z together, which is a Y operation, and the two Y-axis states survive it unchanged. A single test state like |1⟩ scores 0.900 under both models, so you only see the difference by **testing several input states**, exactly as real experiments do.

<details>
<summary><b>🔬 Reproduce it yourself in the lab</b></summary>

In **Noise laboratory**, press **Try 10% comparison**. This prepares |1⟩ with a perfect pair and a 10% error per bit. Press **Start sweep** to increase p while everything else stays fixed.

| At p = 0, e = 0.10 | Independent flips | Linked flips |
| --- | ---: | ---: |
| Neither bit flips | 81% | 90% |
| Both bits flip | 1% | 10% |
| Fidelity for the chosen state \|1⟩ | 0.900 | 0.900 |
| Average over the six test states | 0.873333 | 0.933333 |

Move the pointer across the graph to preview both averages at any noise level.

</details>

---

## 📜 From the 1997 paper to this lab

This project is built on **Bouwmeester, Pan, Mattle, Eibl, Weinfurter & Zeilinger, “Experimental quantum teleportation”, [*Nature* 390, 575–579 (1997)](https://doi.org/10.1038/37539)**, one of the first experimental demonstrations of teleportation, using photon polarization. Anton Zeilinger later shared the [2022 Nobel Prize in Physics](https://www.nobelprize.org/prizes/physics/2022/press-release/); the Nobel committee cites his group’s teleportation work.

| In the paper | In this lab |
| --- | --- |
| Four-fold dip visibility **70% ± 3%**, which the paper equates with the teleported photon’s degree of polarization | **1997 experiment** preset: p ≈ 0.30, giving fidelity ≈ **0.85** (a rough estimate, not a fit) |
| Table 1 tests ±45°, 0°/90° and circular light: the **X, Z and Y** axes | The **six-state average** over all three axes |
| One Bell outcome selected (an ideal 25% of attempts) | All four outcomes corrected, plus a **photon-loss** card showing delivery rates |
| Conditional, laboratory demonstration | Adds **noisy entanglement** and **flipping message bits**, with the 2/3 classical limit as the test |

<details>
<summary><b>🛰️ Where teleportation is today</b></summary>

| Year | Milestone |
| --- | --- |
| 1997 | Innsbruck: first teleportation of photon polarization (this project’s paper) |
| 2017 | Micius satellite: ground-to-orbit teleportation over up to 1,400 km |
| 2022 | Delft: teleportation between non-neighbouring nodes of a quantum network |
| 2022 | Nobel Prize in Physics for Aspect, Clauser and Zeilinger |
| 2024 | Northwestern: teleportation over 30 km of fibre that also carried high-speed classical data |
| 2025 | Oxford: a quantum gate teleported between two separate quantum-computing modules |
| 2026 | Berlin: teleportation over 30 km of a live commercial fibre network |

All of them are judged the way this lab judges Bob: against the 2/3 classical limit, over several input states. Sources and caveats are in the project report and in [docs/science.md](docs/science.md).

</details>

---

## 🚀 Run it yourself

| Option | How | Needs |
| --- | --- | --- |
| **Online** | **[Open the lab](https://tapesh001.github.io/Quantum-Teleportation-and-Communication-./)** | A browser |
| **Offline** | [Download the ZIP](https://github.com/Tapesh001/Quantum-Teleportation-and-Communication-./raw/refs/heads/main/downloads/Quantum_Teleportation_Animated.zip) → **Extract All** → double-click **index.html** | A browser |
| **Local server** | `python run.py` → opens `http://127.0.0.1:<port>/` | Python 3 |
| **Desktop app (optional)** | `python desktop/teleportation_model.py` | Python 3 with Tkinter |

```bash
git clone https://github.com/Tapesh001/Quantum-Teleportation-and-Communication-..git
cd Quantum-Teleportation-and-Communication-.
python run.py                                # or just open index.html
python -m unittest discover -s tests -v      # run the tests (Node.js needed for the browser-engine checks)
```

---

## ⚙️ How it works

```mermaid
flowchart LR
    UI["Teleportation Lab<br/>index.html · app.js · views.js"] --> E["frontend/engine.js<br/>exact simulation in the browser"]
    E -. "must agree to 12 decimal places" .- P["backend/engine.py<br/>Python reference engine"]
    T["10 automated tests"] --> E & P
    G["GitHub Actions"] -- "test, then publish" --> W["GitHub Pages<br/>live lab"]
```

- **Exact, not sampled.** Each run tracks all eight complex amplitudes of the three qubits, splits the noisy pair into five weighted pure branches, follows all four measurement outcomes and every bit-flip pattern, and adds up Bob’s density matrix. Repeating a setting always gives the same answer.
- **Two independent engines.** The browser engine is a line-for-line port of the Python engine, and a test requires them to agree to 12 decimal places on 64 random settings.
- **Checked against theory.** The circuit result matches the analytic formula F = (1 − p)(1 + 2r)/3 + p/2 to about 10⁻¹⁵, where r is the chance that neither bit flips.
- **Private by design.** Everything runs on your device; history stays in your browser’s local storage.

<details>
<summary><b>📁 Repository layout</b></summary>

```text
├── index.html               → opens the lab (redirects to frontend/)
├── frontend/                The complete lab: runs in any browser
│   ├── engine.js            Exact simulation engine (browser)
│   ├── app.js · views.js    Interface, circuit, Bloch spheres, charts
│   └── index.html · styles.css
├── backend/
│   ├── engine.py            Reference Python engine
│   └── server.py            Optional local server (python run.py)
├── desktop/                 Optional Tkinter app
├── tests/                   10 automated checks
├── docs/                    Model notes, code map, screenshots
├── scripts/package.py       Builds the offline ZIP
└── .github/workflows/       Test, publish and release automation
```

See [docs/code-map.md](docs/code-map.md) for where each part of the protocol lives in the code, and [docs/science.md](docs/science.md) for the model’s assumptions.

</details>

<details>
<summary><b>⚠️ Model assumptions and limits</b></summary>

- The noisy pair is a Bell state mixed with white noise: (1 − p)|Φ⁺⟩⟨Φ⁺| + p·I/4.
- Gates and quantum measurements are ideal; message bits flip either independently or together.
- Photon loss lowers how often a state arrives, but not the fidelity of a delivered state.
- “Run many teleportations” samples the same idealized model; it is not experimental data.
- This is a classical simulation for learning and analysis. No quantum hardware is used.

</details>

---

## 📖 Cite and license

Released under the [MIT License](LICENSE). If you use the lab in a report or a class, use GitHub’s **Cite this repository** button (from [CITATION.cff](CITATION.cff)). The 1997 paper’s figures are not included here and remain the property of their publisher. The interface layout takes inspiration from [this reference workspace](https://github.com/SatyaSailesh/quantum-teleportation); the noise models and calculations are this project’s own.

<p align="center"><sub>New to the app? It offers a <b>Software Guide</b> on your first visit, which you can reopen from the <b>Theory</b> page.</sub></p>
