---
layout: page
permalink: /outreach/
title: Outreach
description: Talks, articles and a school project, alongside my research.
nav: true
nav_order: 5
_styles: >
  article h2 {
    margin-top: 3rem;
    margin-bottom: 1.25rem;
  }
  .outreach-item {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    margin-bottom: 1.5rem;
  }
  .outreach-item h3 {
    font-size: 1.15rem;
    margin-bottom: 0.35rem;
  }
  .outreach-item p {
    margin-bottom: 0;
  }
  .outreach-logo {
    display: flex;
    align-items: center;
    flex: 0 0 5.5rem;
    height: 5.5rem;
    padding: 0.9rem;
    border-radius: 0.5rem;
    background: #fff;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
  }
  .outreach-logo.dear-scientist {
    background: #f9d971;
  }
  .outreach-logo img {
    width: 100%;
  }
  @media (max-width: 575px) {
    .outreach-item {
      align-items: flex-start;
      gap: 1rem;
    }
    .outreach-logo {
      flex-basis: 4rem;
      height: 4rem;
      padding: 0.6rem;
    }
  }
---

## Science communication

<div class="outreach-item">
  <a class="outreach-logo dear-scientist" href="https://dearscientist.org"><img src="{{ '/assets/img/outreach/dear-scientist.png' | relative_url }}" alt="Dear Scientist"></a>
  <div>
    <h3><a href="https://dearscientist.org">Dear Scientist</a>, 2026-</h3>
    <p>I'm a volunteer pen pal for primary and middle school classes in Italy, in a project that puts them in touch with Italian researchers abroad. I answer their questions by proposing simple experiments they can try themselves. The project is under the patronage of the Consulate General of Italy in Boston.</p>
  </div>
</div>

## Talks

<div class="outreach-item">
  <a class="outreach-logo" href="https://riasissu.it/"><img src="{{ '/assets/img/outreach/riasissu.svg' | relative_url }}" alt="RIASISSU"></a>
  <div>
    <h3>From Bell's theorem to quantum technologies via the device-independent paradigm</h3>
    <p>Invited talk at <a href="https://ssc.unict.it/rete-di-idee-2025-online-gli-studi-dei-vincitori-della-xiii-edizione/">Rete di Idee XIII</a>, Scuola Superiore di Catania, November 2025.</p>
  </div>
</div>

<div class="outreach-item">
  <a class="outreach-logo" href="https://riasissu.it/"><img src="{{ '/assets/img/outreach/riasissu.svg' | relative_url }}" alt="RIASISSU"></a>
  <div>
    <h3>The role of symmetry in Kepler's problem</h3>
    <p>Invited talk at Rete di Idee X, Scuola Superiore Universitaria di Udine, October 2022.</p>
  </div>
</div>

## Articles

<div class="publications">

{% bibliography -q @*[category=outreach] --group_by none %}

</div>
