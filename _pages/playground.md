---
layout: page
permalink: /playground/
title: Playground
description: Interactive pages about quantum physics. They run in your browser.
nav: true
nav_order: 8
---

{% comment %} One card for each page with a playground_order. {% endcomment %}
{% assign entries = site.pages | where_exp: "p", "p.playground_order" | sort: "playground_order" %}

<div class="game game-list">
  {% for p in entries %}
  <a class="game-panel" href="{{ p.url | relative_url }}">
    <h2>{{ p.title }}</h2>
    <p>{{ p.playground_text }}</p>
    <p class="game-note">{{ p.playground_topic }}</p>
  </a>
  {% endfor %}
</div>
