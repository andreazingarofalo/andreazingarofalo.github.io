---
layout: page
permalink: /playground/mbqc/
title: Introduction to Measurement-Based Quantum Computation
description: Quantum circuits carried out by measuring a cluster state.
nav: false
playground_order: 4
playground_text: "Build quantum circuits by measuring the qubits of a cluster state, one at a time."
playground_topic: Quantum computing
---

While studying measurement-based quantum computation (MBQC) for a project, I found it useful to create interactive circuits, with the help of an AI, to understand it better. They are collected on this page.

**Measurement-based quantum computation** is a model of quantum computation introduced by Raussendorf and Briegel \[[Raussendorf and Briegel 2001](https://doi.org/10.1103/PhysRevLett.86.5188)\]. In the circuit model, a computation is a sequence of unitary gates. In MBQC, many qubits are first prepared in an entangled state, the **cluster state**, and are then measured one at a time. The pattern of measurements determines the quantum circuit, and every quantum circuit can be obtained in this way.

Each level shows the same computation on the cluster state and as a circuit. Most of the levels are based on \[[Jozsa 2005](https://arxiv.org/abs/quant-ph/0508124)\]. For a review, see \[[Briegel et al. 2009](https://arxiv.org/abs/0910.1116)\].

<div id="mbqc" class="game"><noscript>This page needs JavaScript.</noscript></div>

<details markdown="1">
<summary>Proofs and references</summary>

**Proposition (Hadamard gate).**<br>
Link a qubit in the state $$\lvert\psi\rangle$$ to a qubit in $$\lvert +\rangle,$$ and measure the first one in $$X.$$ If the outcome is $$q,$$ the second qubit is left in the state

$$
\boxed{X^{q} H \lvert\psi\rangle} .
$$

**Proof.**<br>
Let $$\lvert\psi\rangle = a\lvert 0\rangle + b\lvert 1\rangle.$$ After the $$CZ,$$ the state is $$a\lvert 0\rangle\lvert +\rangle + b\lvert 1\rangle\lvert -\rangle.$$ The measurement leaves the second qubit in $$a\lvert +\rangle + (-1)^q b\lvert -\rangle = X^q H\lvert\psi\rangle.$$ $$\blacksquare$$

**Proposition ($$T$$ gate).**<br>
If the first qubit is measured at an angle $$\theta$$ in the $$X\text{–}Y$$ plane, that is, in the basis $$(\lvert 0\rangle \pm e^{i\theta}\lvert 1\rangle)/\sqrt{2},$$ the second one is left in the state

$$
\boxed{X^{q} H P(-\theta) \lvert\psi\rangle} , \qquad P(\varphi) \coloneqq \begin{pmatrix} 1 & 0 \\ 0 & e^{i\varphi} \end{pmatrix} .
$$

At $$\theta = -45^\circ$$ this is the gate $$T \coloneqq P(45^\circ),$$ followed by an $$H.$$

**Proof.**<br>
As above, with $$b$$ replaced by $$e^{-i\theta} b.$$ $$\blacksquare$$

**Proposition ($$CZ$$ gate).**<br>
If the two qubits between two wires are measured in $$X,$$ the wires are joined by a $$CZ,$$ up to $$Z$$ flips.

**Proof.**<br>
For outcomes $$0,$$ two wires in the state $$\lvert x\rangle\lvert y\rangle$$ get the factor

$$
\sum_{s,t \in \{0,1\}} (-1)^{xs + st + ty} = 2 \, (-1)^{xy} ,
$$

which is a $$CZ.$$ An outcome $$1$$ only adds a $$Z$$ flip. $$\blacksquare$$

**Theorem (Universality).**<br>
Every quantum circuit can be approximated on a large enough cluster state, with measurements in $$X,$$ $$Y,$$ $$Z$$ and at $$\pm 45^\circ$$ in the $$X\text{–}Y$$ plane.

**Proof.**<br>
$$H,$$ $$T$$ and $$\mathrm{CNOT}$$ are a universal set of gates \[[Boykin et al. 1999](https://arxiv.org/abs/quant-ph/9906054)\]. $$H$$ and $$T$$ are given above, and a $$\mathrm{CNOT}$$ is a $$CZ$$ with an $$H$$ before and after it on the target. Measurements in $$Z$$ remove the qubits that are not needed. A wire can wait two steps, measured in $$X,$$ or three, measured in $$Y,$$ so the gates can be lined up. An $$X$$ flip changes the sign of the next angle, which is chosen after the flip is known. All the flips then move to the outputs, where they are corrected. $$\blacksquare$$

**References**

- R. Raussendorf and H. J. Briegel, _[A one-way quantum computer](https://doi.org/10.1103/PhysRevLett.86.5188)_ (2001). The original paper.
- R. Jozsa, _[An introduction to measurement based quantum computation](https://arxiv.org/abs/quant-ph/0508124)_ (2005). Most of the levels are based on it.
- H. J. Briegel et al., _[Measurement-based quantum computation](https://arxiv.org/abs/0910.1116)_ (2009). A review.
- P. O. Boykin et al., _[On universal and fault-tolerant quantum computing](https://arxiv.org/abs/quant-ph/9906054)_ (1999). $$H,$$ $$T$$ and $$\mathrm{CNOT}$$ are universal.
- A. Patil et al., _[Measurement-based quantum computation as a tangram puzzle](https://arxiv.org/abs/2210.11465)_ (2022). Another game on MBQC.

</details>

[Back to the Playground]({{ '/playground/' | relative_url }})

<script defer src="{{ '/assets/js/games/mbqc.js' | relative_url | bust_file_cache }}"></script>
<script defer src="{{ '/assets/js/games/mbqc-game.js' | relative_url | bust_file_cache }}"></script>
