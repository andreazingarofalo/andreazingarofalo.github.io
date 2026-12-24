// get the ninja-keys element
const ninja = document.querySelector('ninja-keys');

// add the home and posts menu items
ninja.data = [{
    id: "nav-home",
    title: "Home",
    section: "Navigation",
    handler: () => {
      window.location.href = "/";
    },
  },{id: "nav-cv",
          title: "CV",
          description: "This is a summary of my CV. You can find my complete CV by clicking on the PDF icon over there. ↗️",
          section: "Navigation",
          handler: () => {
            window.location.href = "/cv/";
          },
        },{id: "nav-publications",
          title: "Publications",
          description: "",
          section: "Navigation",
          handler: () => {
            window.location.href = "/publications/";
          },
        },{id: "nav-projects",
          title: "Projects",
          description: "Selected research projects.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/projects/";
          },
        },{id: "nav-outreach",
          title: "Outreach",
          description: "Talks, articles and a school project, alongside my research.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/outreach/";
          },
        },{id: "nav-notes",
          title: "Notes",
          description: "Notes and slides from my studies, with the code that goes with them.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/notes/";
          },
        },{id: "nav-resources",
          title: "Resources",
          description: "Books, lecture notes, software and blogs I keep going back to, mostly on quantum information.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/resources/";
          },
        },{id: "nav-playground",
          title: "Playground",
          description: "Interactive pages about quantum physics. They run in your browser.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/playground/";
          },
        },{id: "news-presented-a-poster-at-yqis-2026-in-vienna-reducing-trial-counts-in-photonic-bell-tests",
          title: 'Presented a poster at YQIS 2026 in Vienna: “Reducing trial counts in photonic...',
          description: "",
          section: "News",},{id: "news-started-an-f-r-s-fnrs-research-fellowship-and-a-cotutelle-with-université-paris-saclay",
          title: 'Started an F.R.S.-FNRS Research Fellowship and a cotutelle with Université Paris-Saclay.',
          description: "",
          section: "News",},{id: "news-new-preprint-on-arxiv-all-bell-inequalities-with-a-quantum-advantage-in-the-minimal-scenario-are-self-testing",
          title: 'New preprint on arXiv: All Bell inequalities with a quantum advantage in the...',
          description: "",
          section: "News",},{id: "news-awarded-the-giulio-soliani-prize-of-the-university-of-salento-for-my-master-s-thesis",
          title: 'Awarded the Giulio Soliani Prize of the University of Salento for my Master’s...',
          description: "",
          section: "News",},{id: "projects-integrability-properties-and-multi-kink-solutions-of-a-generalised-fokker-planck-equation",
          title: 'Integrability properties and multi-kink solutions of a generalised Fokker-Planck equation',
          description: "This nonlinear PDE was introduced to describe fluids deviating from the van der Waals equation of state, and it can be linearised via a Cole-Hopf transformation. Using a variant of the Hirota bilinear method, I found soliton solutions made of many kinks. When the viscosity is small, the kinks are shock waves that merge and split like particles, and their total mass and momentum are conserved. We also found Bäcklund transformations, which add new travelling components to a known solution. The image shows two solitons colliding, with smaller ones in between.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/fokker-planck-multi-kinks/";
            },},{id: "projects-self-tests-in-the-minimal-scenario",
          title: 'Self-tests in the minimal scenario',
          description: "Which quantum correlations maximise a given Bell inequality, and which inequalities single out a given correlation? In the simplest Bell scenario, we show that every inequality with a quantum advantage is maximised by exactly one correlation, so it self-tests the underlying state and measurements. Conversely, a nonlocal extremal correlation can maximise at most a two-dimensional family of inequalities. For a family of partially entangled qubit states, these families are polygons, shown here as the entanglement varies.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/minimal-scenario-self-tests/";
            },},{id: "projects-orthogonal-faces-in-the-chsh-scenario",
          title: 'Orthogonal faces in the CHSH scenario',
          description: "In my Master&#39;s thesis I looked at quantum correlations from the dual side: I fixed a correlation and asked which Bell inequalities it maximises. For the Tsirelson point, which gives the largest quantum violation of CHSH, these inequalities form an octagon. I then studied, analytically and numerically, how the octagon deforms when the two qubits are only partially entangled. The first part is an introduction to Bell nonlocality and self-testing, written for students. The image, after Barizien and Bancal (2024), shows the Tsirelson point \(P_T\) at the tip of a pyramid, where the quantum set \(\mathcal{Q}\) (blue) rises above the local set \(\mathcal{L}\) (red). Its eight faces correspond to the corners of the octagon.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/orthogonal-faces-chsh/";
            },},{
        id: 'social-email',
        title: 'email',
        section: 'Socials',
        handler: () => {
          window.open("mailto:%61%6E%64%72%65%61%7A%69%6E%67%61%72%6F%66%61%6C%6F@%67%6D%61%69%6C.%63%6F%6D", "_blank");
        },
      },{
        id: 'social-linkedin',
        title: 'LinkedIn',
        section: 'Socials',
        handler: () => {
          window.open("https://www.linkedin.com/in/andrea-zingarofalo", "_blank");
        },
      },{
        id: 'social-bluesky',
        title: 'Bluesky',
        section: 'Socials',
        handler: () => {
          window.open("https://bsky.app/profile/andreazingarofalo.github.io", "_blank");
        },
      },{
        id: 'social-github',
        title: 'GitHub',
        section: 'Socials',
        handler: () => {
          window.open("https://github.com/andreazingarofalo", "_blank");
        },
      },{
        id: 'social-orcid',
        title: 'ORCID',
        section: 'Socials',
        handler: () => {
          window.open("https://orcid.org/0009-0001-8018-8933", "_blank");
        },
      },{
        id: 'social-scholar',
        title: 'Google Scholar',
        section: 'Socials',
        handler: () => {
          window.open("https://scholar.google.com/citations?user=IhernukAAAAJ", "_blank");
        },
      },{
        id: 'social-arxiv',
        title: 'arXiv',
        section: 'Socials',
        handler: () => {
          window.open("https://arxiv.org/a/zingarofalo_a_1.html", "_blank");
        },
      },{
      id: 'light-theme',
      title: 'Change theme to light',
      description: 'Change the theme of the site to Light',
      section: 'Theme',
      handler: () => {
        setThemeSetting("light");
      },
    },
    {
      id: 'dark-theme',
      title: 'Change theme to dark',
      description: 'Change the theme of the site to Dark',
      section: 'Theme',
      handler: () => {
        setThemeSetting("dark");
      },
    },
    {
      id: 'system-theme',
      title: 'Use system default theme',
      description: 'Change the theme of the site to System Default',
      section: 'Theme',
      handler: () => {
        setThemeSetting("system");
      },
    },];
