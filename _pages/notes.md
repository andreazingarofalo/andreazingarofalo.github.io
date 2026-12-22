---
layout: page
permalink: /notes/
title: Notes
description: Notes and slides from my studies, with the code that goes with them.
nav: true
nav_order: 6
notes:
  - title: "An introduction to quantum machine learning"
    description: >-
      Slides on variational circuits and quantum neural networks. In the notebook, written with PennyLane and TensorFlow, a small network with three simulated qubits learns the motion of a damped oscillator.
    img: assets/img/notes/quantum-neural-network.png
    redirect: https://github.com/andreazingarofalo/q-pinns/blob/HEAD/QML.pdf
    links:
      - name: Slides
        url: https://github.com/andreazingarofalo/q-pinns/blob/HEAD/QML.pdf
      - name: Code
        url: https://github.com/andreazingarofalo/q-pinns
  - title: "Neural networks for cosmic rays"
    description: >-
      Slides on how neural networks work. In the notebooks, a small one looks at cosmic-ray showers, simulated for the Pierre Auger Observatory, and recognises which particle started them with 94% accuracy.
    img: assets/img/notes/neural-networks-hep.png
    redirect: https://github.com/andreazingarofalo/nns-hep/blob/HEAD/NNs.pdf
    links:
      - name: Slides
        url: https://github.com/andreazingarofalo/nns-hep/blob/HEAD/NNs.pdf
      - name: Code
        url: https://github.com/andreazingarofalo/nns-hep
---

<div class="projects">
  <div class="container">
    <div class="row row-cols-1">
      {% for project in page.notes %}
        {% include projects_horizontal.liquid %}
      {% endfor %}
    </div>
  </div>
</div>
