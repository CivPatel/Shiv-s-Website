/* ==========================================================================
   Shiv Patel - Portfolio Interactive Logic (Vanilla JS, Zero Build Step)
   Libraries (CDN): Three.js r128, GSAP 3.12.5 + ScrollTrigger
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     0. UTILITIES & ENVIRONMENT FLAGS
     ------------------------------------------------------------------------ */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isMobileViewport = () => window.innerWidth < 768;

  // Lightweight toast notification helper
  let toastTimer;
  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    toast.setAttribute('aria-hidden', 'false');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      toast.setAttribute('aria-hidden', 'true');
    }, 2400);
  }

  // Reliable clipboard copy with legacy fallback
  async function copyText(text, successMsg = 'Copied to clipboard!') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        showToast(successMsg);
      } catch {
        showToast('Could not copy automatically.');
      }
      area.remove();
    }
  }

  /* ------------------------------------------------------------------------
     1. PORTFOLIO DATA (Single source of truth)
     ------------------------------------------------------------------------ */
  const SKILLS = [
    // Languages
    { name: 'C#', cat: 'languages', label: 'Language', sphere: true, desc: 'Backend APIs, ASP.NET Core, Entity Framework Core, and production .NET services at eDelta Inc.' },
    { name: 'Python', cat: 'languages', label: 'Language', sphere: true, desc: 'Web backends with Django and Flask, automation scripts, and AI-assisted tooling.' },
    { name: 'Java', cat: 'languages', label: 'Language', sphere: true, desc: 'Object-oriented programming, data structures, and algorithms coursework and mentorship.' },
    { name: 'C++', cat: 'languages', label: 'Language', sphere: true, desc: 'Core systems and programming fundamentals along with embedded project experience.' },
    { name: 'JavaScript', cat: 'languages', label: 'Language', sphere: true, desc: 'Interactive web UIs, Node.js services, React, and modern ES6+ frontend development.' },
    { name: 'Dart', cat: 'languages', label: 'Language', sphere: true, desc: 'Cross-platform mobile development powering Flutter iOS and Android applications.' },
    { name: 'SQL', cat: 'languages', label: 'Language', sphere: true, desc: 'Relational queries, schema design, indexing, and data modeling across SQL Server, Azure SQL, and PostgreSQL.' },
    { name: 'HTML5', cat: 'languages', label: 'Language', sphere: false, desc: 'Semantic, accessible markup for responsive modern web applications.' },
    { name: 'CSS3', cat: 'languages', label: 'Language', sphere: false, desc: 'Responsive layouts, custom properties, animations, and clean UI/UX styling.' },

    // Frontend & Mobile
    { name: 'Flutter', cat: 'frontend', label: 'Frontend & Mobile', sphere: true, desc: 'Cross-platform iOS and Android apps built for the smart HVAC IoT platform at eDelta Inc.' },
    { name: 'React', cat: 'frontend', label: 'Frontend & Mobile', sphere: true, desc: 'Component-driven web apps including Caffeinated Lions, Historic Hammond District, and Playback.' },
    { name: 'React Native', cat: 'frontend', label: 'Frontend & Mobile', sphere: true, desc: 'Cross-platform mobile apps and interactive student labs in The Energize Project.' },
    { name: 'Expo', cat: 'frontend', label: 'Frontend & Mobile', sphere: true, desc: 'Mobile build tooling and Android app delivery for the Caffeinated Lions ordering platform.' },
    { name: 'Angular', cat: 'frontend', label: 'Frontend & Mobile', sphere: true, desc: 'Full-stack feature development across Angular web portals at eDelta Inc.' },
    { name: 'Responsive Design', cat: 'frontend', label: 'Frontend & Mobile', sphere: false, desc: 'Fluid interfaces that adapt cleanly from 320px phones to wide desktop monitors.' },
    { name: 'Cross-Platform (iOS/Android)', cat: 'frontend', label: 'Frontend & Mobile', sphere: false, desc: 'Single-codebase mobile delivery using Flutter, React Native, and Expo.' },

    // Backend
    { name: 'ASP.NET Core', cat: 'backend', label: 'Backend', sphere: true, desc: 'Secure RESTful APIs with DTOs, validation, auth, and OpenAI integration.' },
    { name: '.NET', cat: 'backend', label: 'Backend', sphere: true, desc: 'Production backend services and API maintenance at eDelta Inc.' },
    { name: 'EF Core', cat: 'backend', label: 'Backend', sphere: true, desc: 'Entity Framework Core ORM for SQL Server and Azure SQL data access.' },
    { name: 'Node.js', cat: 'backend', label: 'Backend', sphere: true, desc: 'JavaScript server APIs, student coding labs, and full-stack web backends.' },
    { name: 'Django', cat: 'backend', label: 'Backend', sphere: true, desc: 'Web backend and maintainable admin CMS powering Historic Hammond District.' },
    { name: 'Flask', cat: 'backend', label: 'Backend', sphere: true, desc: 'Lightweight Python REST APIs and rapid service prototypes.' },
    { name: 'RESTful APIs', cat: 'backend', label: 'Backend', sphere: true, desc: 'Clean resource design, validation, CORS configuration, and dependable error handling.' },
    { name: 'Auth & Authorization', cat: 'backend', label: 'Backend', sphere: false, desc: 'User sign-up/login flows, protected routes, and secure backend access control.' },

    // AI
    { name: 'Generative AI', cat: 'ai', label: 'AI', sphere: true, desc: 'Adding practical generative AI capabilities directly into web and business workflows.' },
    { name: 'LLM Integration', cat: 'ai', label: 'AI', sphere: true, desc: 'Connecting backend services safely to large language models with secrets kept server-side.' },
    { name: 'OpenAI API', cat: 'ai', label: 'AI', sphere: true, desc: 'Backend-secured OpenAI integration in PropertyOps for Q&A over live property data.' },
    { name: 'AI-Assisted Dev', cat: 'ai', label: 'AI', sphere: false, desc: 'Using AI coding tools thoughtfully to accelerate prototyping, refactoring, and debugging.' },

    // Data
    { name: 'SQL Server', cat: 'data', label: 'Data', sphere: true, desc: 'Relational persistence paired with C#/.NET and Entity Framework Core.' },
    { name: 'Azure SQL', cat: 'data', label: 'Data', sphere: true, desc: 'Cloud-hosted relational database powering deployed web and mobile ordering flows.' },
    { name: 'Cosmos DB', cat: 'data', label: 'Data', sphere: true, desc: 'NoSQL cloud database used for smart HVAC IoT data at eDelta Inc.' },
    { name: 'MongoDB', cat: 'data', label: 'Data', sphere: true, desc: 'Document database used in Node.js and React Native teaching labs.' },
    { name: 'Data Modeling', cat: 'data', label: 'Data', sphere: false, desc: 'Designing clean relational and NoSQL schemas built for maintainability and scale.' },

    // Cloud & DevOps
    { name: 'Azure App Service', cat: 'cloud', label: 'Cloud & DevOps', sphere: true, desc: 'Hosting ASP.NET Core Web APIs and configuring cloud environments for Caffeinated Lions.' },
    { name: 'AWS', cat: 'cloud', label: 'Cloud & DevOps', sphere: true, desc: 'Experience across EC2, S3, RDS, and Lambda for cloud hosting and serverless workflows.' },
    { name: 'Google Cloud', cat: 'cloud', label: 'Cloud & DevOps', sphere: true, desc: 'Cloud platform fundamentals, APIs, and modern deployment tooling.' },
    { name: 'Docker', cat: 'cloud', label: 'Cloud & DevOps', sphere: true, desc: 'Containerized local and cloud environments for consistent builds and deployments.' },
    { name: 'CI/CD', cat: 'cloud', label: 'Cloud & DevOps', sphere: false, desc: 'Automated build, test, and deployment pipelines for reliable releases.' },
    { name: 'GitHub Actions', cat: 'cloud', label: 'Cloud & DevOps', sphere: true, desc: 'Automated cloud deployment workflows connected directly to GitHub repositories.' },
    { name: 'Git', cat: 'cloud', label: 'Cloud & DevOps', sphere: false, desc: 'Branching workflows, pull requests, code reviews, and collaborative version control.' },

    // Practices
    { name: 'Full-Stack Dev', cat: 'practices', label: 'Practices', sphere: false, desc: 'Delivering features end to end across database, API, web portal, and mobile app.' },
    { name: 'IoT', cat: 'practices', label: 'Practices', sphere: false, desc: 'Building web, mobile, and cloud API features for connected smart HVAC devices.' },
    { name: 'Agile', cat: 'practices', label: 'Practices', sphere: false, desc: 'Iterative delivery, sprint collaboration, and responsive prioritization.' },
    { name: 'Code Review', cat: 'practices', label: 'Practices', sphere: false, desc: 'Constructive PR reviews focused on readability, maintainability, and bugs.' },
    { name: 'Testing', cat: 'practices', label: 'Practices', sphere: false, desc: 'Verifying API endpoints, user flows, and edge cases before shipping.' },
    { name: 'Debugging', cat: 'practices', label: 'Practices', sphere: false, desc: 'Systematic root-cause analysis across frontend, mobile, API, and database layers.' },
    { name: 'Security Hardening', cat: 'practices', label: 'Practices', sphere: false, desc: 'Protecting secrets server-side, dependency upgrades, and production security hygiene.' },
    { name: 'UX/UI', cat: 'practices', label: 'Practices', sphere: false, desc: 'Clear layouts, strong contrast, accessibility, and interfaces people enjoy using.' }
  ];

  const PROJECTS = [
    {
      id: 'inbrief',
      title: 'InBrief',
      role: 'Full-Stack & Mobile Developer · AI News Shorts App',
      date: '',
      category: 'mobile',
      categories: ['fullstack', 'mobile', 'ai'],
      badge: 'MOBILE · AI',
      image: './assets/inbrief.jpg',
      alt: 'InBrief - swipeable 60-word neutral news shorts mobile app graphic',
      summary: 'A swipeable mobile news app delivering neutral ~60-word AI-summarized briefs from trusted RSS feeds, always attributing and linking back to the original publisher.',
      highlights: [
        'Built an Expo / React Native iOS & Android app with a swipeable card feed, category tabs, anonymous personalization (My Feed), and a persistent Saved tab.',
        'Engineered a Node.js / TypeScript + Express ingestion backend that parses RSS feeds, deduplicates stories, and calls the Anthropic API to write ~60-word neutral briefs strictly from headlines and RSS snippets.',
        'Designed a recency + category-affinity ranking engine with 7-day decay, dual SQLite (local) / Postgres (production) DB adapters, Docker/Render deployment configs, and end-to-end tests.'
      ],
      stack: ['React Native', 'Expo', 'TypeScript', 'Node.js', 'Express', 'PostgreSQL', 'Anthropic API'],
      links: [
        { label: 'Live Demo', url: 'https://inbrief-api.onrender.com/' }
      ]
    },
    {
      id: 'propertyops',
      title: 'PropertyOps',
      role: 'Full-Stack Developer · Property Management + AI',
      date: '2026',
      category: 'fullstack',
      categories: ['fullstack', 'ai'],
      badge: 'LIVE · AI',
      image: './assets/propertyops.svg',
      alt: 'PropertyOps full-stack property management platform interface',
      summary: 'A full-stack property-management platform for tracking locations, users, and operational data - enhanced with a backend-secured OpenAI assistant that answers questions straight from live property records.',
      highlights: [
        'Engineered secure RESTful APIs using ASP.NET Core, C#, Entity Framework Core, and SQL Server with full CRUD, DTOs, validation, and authentication.',
        'Integrated the OpenAI API strictly through backend services to protect sensitive API keys and return grounded insights from property data.',
        'Designed modular workflows connecting AI assistance seamlessly to operational dashboards.'
      ],
      stack: ['ASP.NET Core', 'C#', 'EF Core', 'SQL Server', 'OpenAI API', 'REST APIs'],
      links: [
        { label: 'Live Site', url: 'https://property-ops-data-hub.vercel.app/' }
      ]
    },
    {
      id: 'caffeinated-lions',
      title: 'Caffeinated Lions',
      role: 'Full-Stack & Mobile Developer · Web + Android Ordering',
      date: 'Jan 2026 – Apr 2026',
      category: 'mobile',
      categories: ['fullstack', 'mobile'],
      badge: 'WEB + MOBILE',
      image: './assets/caffeinated-lions.jpg',
      alt: 'Caffeinated Lions coffee ordering web app and Expo mobile app mockup',
      summary: 'A complete multi-platform coffee ordering ecosystem featuring a React web app, Expo / React Native Android app, and a shared ASP.NET Core Web API deployed on Microsoft Azure.',
      highlights: [
        'Built backend features for authentication, locations, menus, reservations, cart/checkout, favorites, and order history using C#, EF Core, and SQL Server.',
        'Unified both web and mobile clients around a single deployed Azure App Service & Azure SQL API with CORS and Stripe payment integration.',
        'Automated local and cloud build/deployment workflows using GitHub Actions.'
      ],
      stack: ['C#', 'ASP.NET Core', 'React', 'Expo / React Native', 'SQL Server', 'Azure', 'Stripe'],
      links: []
    },
    {
      id: 'hammond-historic',
      title: 'Historic Hammond District',
      role: 'Product Designer & Developer · Web Platform + CMS',
      date: '2025 – 2026',
      category: 'fullstack',
      categories: ['fullstack'],
      badge: 'OPEN SOURCE',
      image: './assets/HammondHistoricDistrict.jpg',
      alt: 'Historic Hammond District web platform showcasing landmark properties and tours',
      summary: 'A public web platform and maintainable admin CMS showcasing historic Hammond properties, self-guided walking tours, and community events for the city.',
      highlights: [
        'Designed clean, accessible interfaces tailored for visitors exploring local landmarks and self-guided routes.',
        'Engineered a Django admin CMS backed by PostgreSQL so non-technical city staff can easily manage listings and events.',
        'Connected a responsive React & TypeScript frontend to structured REST endpoints.'
      ],
      stack: ['Django', 'React', 'TypeScript', 'PostgreSQL', 'CMS'],
      links: [
        { label: 'GitHub', url: 'https://github.com/CivPatel/Legacy-HistoricDistrict-Project' }
      ]
    },
    {
      id: 'eeg-circuit',
      title: 'EEG Circuit & DSP Pipeline',
      role: 'Hardware & Signal Processing Developer · Brain-Wave Detector',
      date: 'Jan 2025 – May 2025',
      category: 'hardware',
      categories: ['hardware', 'ai'],
      badge: '+40% CLARITY',
      image: './assets/EEGCircuit.jpg',
      alt: 'EEG signal monitor showing real-time brainwave traces and FFT frequency spectrum',
      summary: 'Custom analog EEG/ECG acquisition hardware paired with Arduino firmware and a Python FFT signal-processing pipeline that improved brain-wave signal clarity by 40%.',
      highlights: [
        'Designed and assembled an EEG/ECG circuit using an AD620AN instrumentation amplifier, TL084CN op-amps, and Arduino (C/C++) capture.',
        'Built HPF, LPF, and 60 Hz notch filtering with AI-assisted Python scripts and FFT analysis to boost signal clarity by 40%.',
        'Visualized live brain-wave traces and frequency-domain spectra in Processing with time-series post-processing.'
      ],
      stack: ['Python', 'Arduino (C/C++)', 'FFT / DSP', 'Processing', 'Analog Design'],
      links: []
    },
    {
      id: 'playback',
      title: 'Playback - Music Player',
      role: 'Lead Developer · Streaming Platform',
      date: '2024',
      category: 'fullstack',
      categories: ['fullstack'],
      badge: '500+ USERS',
      image: './assets/Playback.jpg',
      alt: 'Playback music and podcast streaming platform dark interface',
      summary: 'Led frontend and full-stack integration for a responsive music and podcast streaming app supporting audio playback and auth for 500+ test users.',
      highlights: [
        'Architected modular, responsive React UI paired with Node.js / PHP backend APIs for streaming and user authentication.',
        'Implemented dynamic content rendering and real-time notifications that cut page load times by ~20%.',
        'Guided team code reviews, integration testing, and responsive polish across desktop and mobile.'
      ],
      stack: ['React', 'Node.js', 'PHP', 'Auth', 'JavaScript'],
      links: [
        { label: 'GitHub', url: 'https://github.com/CivPatel/CMPS285-S24-S01-G02' }
      ]
    }
  ];

  // Keyword-matching knowledge base for the local "Ask about me" assistant
  const QA_KNOWLEDGE = [
    {
      keywords: ['hello', 'hi', 'hey', 'greetings', 'who are you', 'what can you do'],
      answer: "Hey! I'm Shiv's portfolio assistant (running locally via keyword matching - zero external API calls). Ask me about Shiv's skills, projects, current role at eDelta Inc., education, resume, contact info, or how to upgrade this chat to a real AI backend!"
    },
    {
      keywords: ['about', 'bio', 'background', 'shiv', 'introduce', 'yourself', 'summary', 'headline'],
      answer: "Full-Stack Developer | .NET, Angular, React, Flutter | AI Integration.\nI'm Shiv Patel, a Computer Science student (Math minor) at Southeastern Louisiana University. I build web and mobile apps with C#/.NET, Angular, React, and Flutter, and I like adding practical AI features."
    },
    {
      keywords: ['skill', 'stack', 'tech', 'language', 'framework', 'tool', 'know', 'use', 'cloud', 'flutter', 'dart', 'practices'],
      answer: "Shiv's toolkit:\n• Languages: C#, Python, Java, C++, JavaScript, Dart, SQL, HTML5, CSS3\n• Frontend & Mobile: Flutter, React, React Native, Expo, Angular, Responsive Design, iOS/Android\n• Backend: ASP.NET Core, .NET, Entity Framework Core, Node.js, Django, Flask, RESTful APIs, Auth\n• AI: Generative AI, LLM Integration, OpenAI API, AI-Assisted Development\n• Data: SQL Server, Azure SQL, Cosmos DB (NoSQL), MongoDB, Data Modeling\n• Cloud & DevOps: Azure App Service, AWS (EC2, S3, RDS, Lambda), Google Cloud, Docker, CI/CD, GitHub Actions, Git\n• Practices: Full-Stack Dev, IoT, Agile, Code Review, Testing, Debugging, Security Hardening, UX/UI"
    },
    {
      keywords: ['project', 'build', 'work', 'portfolio', 'made', 'app'],
      answer: "Shiv's 6 featured projects are:\n1. InBrief - Expo/React Native + Node/TypeScript + Anthropic API 60-word news shorts app\n2. PropertyOps - ASP.NET Core + SQL Server + OpenAI property platform (live site available)\n3. Caffeinated Lions - React web + Expo Android coffee ordering app on Azure & Stripe\n4. Historic Hammond District - Django + React/TS + Postgres civic platform & CMS\n5. EEG Circuit - AD620AN hardware + Python FFT pipeline (+40% clarity)\n6. Playback - React/Node/PHP music streaming app for 500+ test users\n\nClick any card in the Projects section for full details!"
    },
    {
      keywords: ['inbrief', 'news', 'shorts', 'rss', 'anthropic', 'swipeable', 'brief'],
      answer: "InBrief is a swipeable Expo / React Native news app backed by Node.js, TypeScript, Express, SQLite/PostgreSQL, and the Anthropic API. It summarizes RSS headlines and snippets into neutral ~60-word briefs with a personalized My Feed ranker, Saved tab, and direct links back to each publisher. Live demo: https://inbrief-api.onrender.com/"
    },
    {
      keywords: ['propertyops', 'property', 'openai'],
      answer: "PropertyOps is a full-stack property-management platform built with ASP.NET Core, C#, Entity Framework Core, SQL Server, and the OpenAI API. Backend services keep API keys secure while letting users query operational property data. Live demo: https://property-ops-data-hub.vercel.app/"
    },
    {
      keywords: ['caffeinated', 'coffee', 'lions', 'stripe', 'expo', 'mobile', 'android'],
      answer: "Caffeinated Lions (Jan-Apr 2026) is a full-stack coffee ordering platform with a React web app, Expo/React Native Android app, and ASP.NET Core Web API deployed on Azure App Service & Azure SQL with GitHub Actions CI/CD and Stripe checkout."
    },
    {
      keywords: ['hammond', 'historic', 'district', 'cms', 'django'],
      answer: "Historic Hammond District is a public website and easy-to-maintain admin CMS covering local landmark properties, walking tours, and events - built with Django, React/TypeScript, and PostgreSQL. Repo: https://github.com/CivPatel/Legacy-HistoricDistrict-Project"
    },
    {
      keywords: ['eeg', 'brain', 'circuit', 'fft', 'signal', 'hardware', 'arduino'],
      answer: "The EEG Circuit project (Jan-May 2025) combines an analog EEG/ECG circuit (AD620AN amp, TL084CN op-amps, Arduino C/C++) with a Python FFT/DSP filtering pipeline (HPF, LPF, notch) and Processing visualization - improving EEG signal clarity by 40%."
    },
    {
      keywords: ['playback', 'music', 'podcast', 'streaming'],
      answer: "Playback is a music & podcast streaming platform where Shiv was Lead Developer. Built with React, Node.js, and PHP, it supported audio playback and auth for 500+ test users and cut page load times by ~20%."
    },
    {
      keywords: ['experience', 'job', 'intern', 'full-time', 'full time', 'edelta', 'work right now', 'career', 'ta', 'teaching', 'energize'],
      answer: "Experience:\n• Software Developer (Full-Time), eDelta Inc. (Starting Jan 2027): Returning full-time to build and scale web, mobile, and API features across the smart HVAC IoT platform.\n• Software Development Intern, eDelta Inc. (Aug 2026 - Dec 2026): Full-stack features for a smart HVAC IoT platform (Angular portals, Flutter iOS/Android apps, .NET APIs, SQL and Cosmos DB).\n• Teaching Assistant, The Energize Project (Apr 2026 - Dec 2026): 50+ learning materials, coding labs, and mentoring."
    },
    {
      keywords: ['education', 'degree', 'school', 'college', 'university', 'southeastern', 'lsu', 'graduate', 'major'],
      answer: "Education:\n• Southeastern Louisiana University (Aug 2023 - Dec 2026): B.S. in Computer Science, Minor in Mathematics.\n• Louisiana State University (Aug 2022 - May 2023): Foundational Computer Science coursework."
    },
    {
      keywords: ['contact', 'email', 'reach', 'hire', 'linkedin', 'github', 'social', 'location', 'available', 'open'],
      answer: "Shiv is open to full-stack, mobile, and AI-integration roles!\n• Email: pshiv4255@gmail.com\n• LinkedIn: linkedin.com/in/shiivpatell\n• GitHub: github.com/CivPatel\n• Location: Hammond, LA\nYou can also use the validated Contact form right above the footer!"
    },
    {
      keywords: ['resume', 'cv', 'pdf', 'download'],
      answer: "You can download Shiv's latest résumé PDF directly from the navbar button ('Resume'), the Hero section ('Resume PDF'), or the footer icon - it points to ./assets/ShivPatel.pdf."
    },
    {
      keywords: ['ai api', 'real ai', 'backend', 'api key', 'openai', 'gemini', 'connect', 'upgrade', 'server'],
      answer: "Never put an API key in frontend JS! To upgrade this widget to a real LLM:\n1. Create a tiny backend endpoint (e.g., Netlify Function, Vercel Serverless Route, or Node/Express server) at POST /api/chat.\n2. Store your API key in an environment variable on the server (e.g., OPENAI_API_KEY or GEMINI_API_KEY).\n3. In the backend handler, inject Shiv's bio/projects as a system prompt and forward the user's question to the AI provider.\n4. Replace getBotReply() in script.js with fetch('/api/chat', { method: 'POST', body: JSON.stringify({ message }) })."
    }
  ];

  /* ------------------------------------------------------------------------
     2. LOADING SCREEN
     ------------------------------------------------------------------------ */
  function initLoader() {
    const loader = $('#loader');
    const fill = $('#loader-fill');
    const pct = $('#loader-pct');
    if (!loader) return;

    if (prefersReducedMotion) {
      loader.classList.add('is-done');
      return;
    }

    let progress = 0;
    const step = setInterval(() => {
      progress = Math.min(100, progress + (progress < 70 ? 18 : 12));
      if (fill) fill.style.width = `${progress}%`;
      if (pct) pct.textContent = `${progress}%`;
      if (progress >= 100) {
        clearInterval(step);
        setTimeout(() => loader.classList.add('is-done'), 180);
      }
    }, 55);

    // Failsafe in case anything stalls
    window.addEventListener('load', () => {
      progress = 100;
      if (fill) fill.style.width = '100%';
      if (pct) pct.textContent = '100%';
      clearInterval(step);
      setTimeout(() => loader.classList.add('is-done'), 200);
    }, { once: true });
  }

  /* ------------------------------------------------------------------------
     3. THEME TOGGLE (Dark Navy <-> Crisp Light)
     ------------------------------------------------------------------------ */
  let threeThemeUpdater = null;

  function initTheme() {
    const btn = $('#theme-toggle');
    const metaTheme = $('meta[name="theme-color"]');
    if (!btn) return;

    const applyTheme = (theme, announce = false) => {
      document.documentElement.setAttribute('data-theme', theme);
      const isLight = theme === 'light';
      btn.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
      if (metaTheme) metaTheme.setAttribute('content', isLight ? '#f3f6fc' : '#060a14');
      try { localStorage.setItem('sp-theme', theme); } catch {}
      if (typeof threeThemeUpdater === 'function') threeThemeUpdater(theme);
      if (announce) showToast(isLight ? 'Light mode enabled' : 'Dark mode enabled');
    };

    applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');

    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'light' ? 'dark' : 'light', true);
    });

    // Expose for command menu
    window.__toggleTheme = () => btn.click();
  }

  /* ------------------------------------------------------------------------
     4. NAVBAR, MOBILE MENU, ACTIVE SECTION & SCROLL PROGRESS
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const navbar = $('#navbar');
    const menuToggle = $('#menu-toggle');
    const mobileMenu = $('#mobile-menu');
    const progressBar = $('#scroll-progress-bar');
    const btt = $('#back-to-top');
    const bttCircle = $('#btt-progress');
    const circumference = 2 * Math.PI * 19; // r=19 => ~119.38

    if (bttCircle) {
      bttCircle.style.strokeDasharray = `${circumference}`;
      bttCircle.style.strokeDashoffset = `${circumference}`;
    }

    const setMenuOpen = (open) => {
      if (!menuToggle || !mobileMenu) return;
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      mobileMenu.classList.toggle('is-open', open);
      mobileMenu.setAttribute('aria-hidden', String(!open));
    };

    menuToggle?.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    $$('.mobile-link').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    // Scroll progress bar + sticky navbar + back-to-top ring
    const updateScrollUI = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      navbar?.classList.toggle('is-scrolled', scrollTop > 24);
      if (progressBar) progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;

      if (btt) {
        btt.classList.toggle('is-visible', scrollTop > 420);
        if (bttCircle) bttCircle.style.strokeDashoffset = `${circumference * (1 - ratio)}`;
      }
    };

    updateScrollUI();
    window.addEventListener('scroll', updateScrollUI, { passive: true });

    btt?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });

    // Active section highlight with IntersectionObserver
    const navLinks = $$('.nav-link[data-section]');
    const sections = navLinks.map((l) => document.getElementById(l.dataset.section)).filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (window.scrollY < 260) {
            navLinks.forEach((link) => link.classList.remove('is-active'));
            return;
          }
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.dataset.section === id);
            });
          });
        },
        { rootMargin: '-38% 0px -55% 0px', threshold: 0 }
      );
      sections.forEach((sec) => observer.observe(sec));
    }

    // Close mobile menu on Escape or resize to desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth > 820) setMenuOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     5. CUSTOM CURSOR (Desktop fine pointer only)
     ------------------------------------------------------------------------ */
  function initCustomCursor() {
    if (!isFinePointer || prefersReducedMotion) return;
    const dot = $('#cursor-dot');
    const ring = $('#cursor-ring');
    if (!dot || !ring) return;

    document.body.classList.add('custom-cursor-on');

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let active = false;

    const show = () => {
      if (active) return;
      active = true;
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    };

    window.addEventListener('mousemove', (e) => {
      show();
      mx = e.clientX;
      my = e.clientY;
      dot.style.left = `${mx}px`;
      dot.style.top = `${my}px`;
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      active = false;
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });

    // Smooth lagging ring animation
    const tick = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    // Expand ring over interactive elements
    const hoverSelector = 'a, button, input, textarea, [role="button"], .project-card, .sphere-tag';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverSelector)) ring.classList.add('is-hover');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverSelector)) ring.classList.remove('is-hover');
    });
  }

  /* ------------------------------------------------------------------------
     6. LOCAL TIME CLOCK (Hammond, LA - Central Time)
     ------------------------------------------------------------------------ */
  function initClock() {
    const el = $('#local-time');
    if (!el) return;
    const fmt = () => {
      try {
        el.textContent = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/Chicago',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        }).format(new Date()) + ' CT';
      } catch {
        el.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
    };
    fmt();
    setInterval(fmt, 30000);
  }

  /* ------------------------------------------------------------------------
     7. HERO TYPING EFFECT
     ------------------------------------------------------------------------ */
  function initTypingEffect() {
    const el = $('#typing-role');
    if (!el) return;

    const roles = [
      'Full-Stack Developer',
      '.NET & Angular Developer',
      'React & Flutter Builder',
      'AI Integration Developer'
    ];

    if (prefersReducedMotion) {
      el.textContent = roles[0];
      return;
    }

    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    const loop = () => {
      const current = roles[roleIdx];
      if (deleting) {
        charIdx--;
        el.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          return setTimeout(loop, 320);
        }
        return setTimeout(loop, 38);
      } else {
        charIdx++;
        el.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          return setTimeout(loop, 2100);
        }
        return setTimeout(loop, 70);
      }
    };

    setTimeout(loop, 2200);
  }

  /* ------------------------------------------------------------------------
     8. HERO 3D SCENE (Three.js + WebGL Fallback + Mobile/Offscreen Pause)
     ------------------------------------------------------------------------ */
  function hasWebGL() {
    try {
      const test = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (test.getContext('webgl') || test.getContext('experimental-webgl')));
    } catch {
      return false;
    }
  }

  function initHeroThreeJS() {
    const canvas = $('#hero-canvas');
    const fallback = $('#hero-fallback');
    const heroSection = $('#hero');
    if (!canvas || !heroSection) return;

    const showFallback = () => {
      canvas.hidden = true;
      if (fallback) fallback.hidden = false;
    };

    if (!window.THREE || !hasWebGL()) {
      showFallback();
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobileViewport(), powerPreference: 'high-performance' });
    } catch {
      showFallback();
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, heroSection.clientWidth / Math.max(1, heroSection.clientHeight), 0.1, 100);
    camera.position.z = 7.4;

    const mobile = isMobileViewport();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
    renderer.setSize(heroSection.clientWidth, heroSection.clientHeight, false);

    // Master sculpture group (positioned right on desktop, centered softly on mobile)
    const sculpture = new THREE.Group();
    const positionSculpture = () => {
      const w = heroSection.clientWidth;
      sculpture.position.set(w > 980 ? 2.15 : 0, w > 980 ? 0.1 : 0.4, 0);
      sculpture.scale.setScalar(w > 980 ? 1 : 0.78);
    };
    positionSculpture();
    scene.add(sculpture);

    // Palette helper for dark/light modes
    const palette = (theme) =>
      theme === 'light'
        ? { violet: 0x6d28d9, cyan: 0x0891b2, particle: 0x4f46e5, coreOpacity: 0.14, wireOpacity: 0.42 }
        : { violet: 0x8b5cf6, cyan: 0x22d3ee, particle: 0x93c5fd, coreOpacity: 0.18, wireOpacity: 0.58 };

    let colors = palette(document.documentElement.getAttribute('data-theme'));

    // 1. Translucent faceted crystal core
    const coreGeo = new THREE.IcosahedronGeometry(1.45, 1);
    const coreMat = new THREE.MeshBasicMaterial({
      color: colors.violet,
      transparent: true,
      opacity: colors.coreOpacity,
      depthWrite: false
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculpture.add(coreMesh);

    // 2. Crisp wireframe icosahedron lattice
    const wireGeo = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.62, mobile ? 0 : 1));
    const wireMat = new THREE.LineBasicMaterial({
      color: colors.cyan,
      transparent: true,
      opacity: colors.wireOpacity
    });
    const wireMesh = new THREE.LineSegments(wireGeo, wireMat);
    sculpture.add(wireMesh);

    // 3. Outer counter-rotating orbital rings
    const ringGeo1 = new THREE.TorusGeometry(2.35, 0.018, 12, mobile ? 64 : 120);
    const ringMat1 = new THREE.MeshBasicMaterial({ color: colors.violet, transparent: true, opacity: 0.65 });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.18;
    sculpture.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.85, 0.012, 10, mobile ? 64 : 120);
    const ringMat2 = new THREE.MeshBasicMaterial({ color: colors.cyan, transparent: true, opacity: 0.42 });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = Math.PI * 0.2;
    sculpture.add(ring2);

    // 4. Reactive data-node particle field (lightened on mobile)
    const particleCount = mobile ? 140 : 380;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 3.2 + Math.random() * 6.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      positions[i * 3 + 2] = r * Math.cos(phi) - 1.5;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: colors.particle,
      size: mobile ? 0.048 : 0.042,
      transparent: true,
      opacity: 0.65,
      sizeAttenuation: true
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Theme live updater hook
    threeThemeUpdater = (theme) => {
      colors = palette(theme);
      coreMat.color.setHex(colors.violet);
      coreMat.opacity = colors.coreOpacity;
      wireMat.color.setHex(colors.cyan);
      wireMat.opacity = colors.wireOpacity;
      ringMat1.color.setHex(colors.violet);
      ringMat2.color.setHex(colors.cyan);
      pMat.color.setHex(colors.particle);
      if (prefersReducedMotion) renderer.render(scene, camera);
    };

    // Mouse & touch interaction targets
    const pointer = { tx: 0, ty: 0, cx: 0, cy: 0 };
    const setPointer = (clientX, clientY) => {
      pointer.tx = (clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointer.ty = (clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    window.addEventListener('mousemove', (e) => setPointer(e.clientX, e.clientY), { passive: true });
    heroSection.addEventListener('touchmove', (e) => {
      if (e.touches[0]) setPointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    // Resize handling
    const onResize = () => {
      const w = heroSection.clientWidth;
      const h = Math.max(1, heroSection.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      positionSculpture();
      if (prefersReducedMotion) renderer.render(scene, camera);
    };
    window.addEventListener('resize', onResize);

    // Render single crisp frame when user prefers reduced motion
    if (prefersReducedMotion) {
      renderer.render(scene, camera);
      return;
    }

    // Pause rendering automatically when Hero is off-screen or tab is hidden
    let isVisible = true;
    let tabVisible = !document.hidden;
    let rafId = null;

    const animate = () => {
      if (!isVisible || !tabVisible) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(animate);

      pointer.cx += (pointer.tx - pointer.cx) * 0.05;
      pointer.cy += (pointer.ty - pointer.cy) * 0.05;

      coreMesh.rotation.y += 0.0032;
      coreMesh.rotation.x += 0.0018;
      wireMesh.rotation.y -= 0.0024;
      wireMesh.rotation.x += 0.0014;
      ring1.rotation.z += 0.004;
      ring2.rotation.z -= 0.003;
      particles.rotation.y += 0.00055;

      // Subtle tilt + scroll parallax
      sculpture.rotation.y = pointer.cx * 0.45;
      sculpture.rotation.x = pointer.cy * 0.28 + window.scrollY * 0.0005;
      camera.position.x = pointer.cx * 0.35;
      camera.position.y = -pointer.cy * 0.25;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (rafId === null && isVisible && tabVisible) animate();
    };

    if ('IntersectionObserver' in window) {
      const heroObs = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0].isIntersecting;
          if (isVisible) startLoop();
        },
        { threshold: 0.02 }
      );
      heroObs.observe(heroSection);
    }

    document.addEventListener('visibilitychange', () => {
      tabVisible = !document.hidden;
      if (tabVisible) startLoop();
    });

    startLoop();
  }

  /* ------------------------------------------------------------------------
     9. INTERACTIVE 3D SKILLS SPHERE + GRID TOGGLE
     ------------------------------------------------------------------------ */
  function initSkills() {
    const sphereEl = $('#skills-sphere');
    const sphereWrap = $('#skills-sphere-wrap');
    const gridWrap = $('#skills-grid-wrap');
    const spotCat = $('#spotlight-cat');
    const spotName = $('#spotlight-name');
    const spotDesc = $('#spotlight-desc');
    const btnSphere = $('#skills-mode-sphere');
    const btnGrid = $('#skills-mode-grid');
    if (!sphereEl || !gridWrap) return;

    let activeFilter = 'all';
    let selectedSkill = SKILLS[0];

    const updateSpotlight = (skill) => {
      selectedSkill = skill;
      if (spotCat) spotCat.textContent = skill.label.toUpperCase();
      if (spotName) spotName.textContent = skill.name;
      if (spotDesc) spotDesc.textContent = skill.desc;
      $$('.sphere-tag', sphereEl).forEach((btn) => {
        btn.classList.toggle('is-selected', btn.dataset.skillName === skill.name);
      });
    };

    // Build Grid view cards
    const renderGrid = () => {
      gridWrap.innerHTML = '';
      const filtered = activeFilter === 'all' ? SKILLS : SKILLS.filter((s) => s.cat === activeFilter);
      filtered.forEach((skill) => {
        const card = document.createElement('article');
        card.className = 'skill-card glass-card';
        const cat = document.createElement('span');
        cat.className = 'mono';
        cat.textContent = skill.label.toUpperCase();
        const title = document.createElement('h3');
        title.textContent = skill.name;
        const desc = document.createElement('p');
        desc.textContent = skill.desc;
        card.append(cat, title, desc);
        gridWrap.appendChild(card);
      });
    };

    // Fibonacci sphere distribution for even 3D placement
    let nodes = [];
    const buildSphere = () => {
      const items = activeFilter === 'all'
        ? SKILLS.filter((s) => s.sphere)
        : SKILLS.filter((s) => s.cat === activeFilter);
      sphereEl.innerHTML = '';
      nodes = items.map((skill, i) => {
        const k = items.length > 1 ? -1 + (2 * (i + 1) - 1) / items.length : 0;
        const phi = Math.acos(k);
        const theta = Math.sqrt(Math.max(1, items.length) * Math.PI) * phi;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sphere-tag';
        btn.textContent = skill.name;
        btn.dataset.cat = skill.cat;
        btn.dataset.skillName = skill.name;
        btn.setAttribute('aria-label', `${skill.name} - ${skill.label}`);
        btn.addEventListener('click', () => updateSpotlight(skill));
        sphereEl.appendChild(btn);

        return {
          skill,
          el: btn,
          x: Math.sin(phi) * Math.cos(theta),
          y: Math.sin(phi) * Math.sin(theta),
          z: Math.cos(phi)
        };
      });
      if (items.length && !items.some((s) => s.name === selectedSkill?.name)) {
        updateSpotlight(items[0]);
      } else if (selectedSkill) {
        updateSpotlight(selectedSkill);
      }
    };

    buildSphere();
    renderGrid();

    // Sphere rotation state
    let angleX = 0.0025;
    let angleY = 0.0042;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let hovering = false;
    let inView = true;

    const getRadius = () => (window.innerWidth < 420 ? 96 : window.innerWidth < 600 ? 132 : 178);

    const project = () => {
      const radius = getRadius();
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);

      nodes.forEach((n) => {
        // Rotate around X then Y
        const y1 = n.y * cosX - n.z * sinX;
        const z1 = n.y * sinX + n.z * cosX;
        const x2 = n.x * cosY + z1 * sinY;
        const z2 = -n.x * sinY + z1 * cosY;

        n.x = x2;
        n.y = y1;
        n.z = z2;

        const scale = (z2 + 2.2) / 3.2; // depth perspective
        const tx = x2 * radius;
        const ty = y1 * radius;
        n.el.style.transform = `translate(-50%, -50%) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${(0.66 + scale * 0.48).toFixed(3)})`;
        n.el.style.opacity = `${Math.max(0.26, Math.min(1, 0.25 + scale * 0.85)).toFixed(2)}`;
        n.el.style.zIndex = String(Math.round(scale * 100));
      });
    };

    // Draw initial positions immediately
    project();

    let rafId = null;
    const tick = () => {
      if (!inView || sphereWrap.hidden) {
        rafId = null;
        return;
      }
      if (!dragging && !hovering && !prefersReducedMotion) {
        angleX += (0.0018 - angleX) * 0.04;
        angleY += (0.0042 - angleY) * 0.04;
        project();
      } else if (dragging) {
        project();
      }
      rafId = requestAnimationFrame(tick);
    };

    const startSphere = () => {
      if (rafId === null && inView && !sphereWrap.hidden && !prefersReducedMotion) {
        tick();
      }
    };

    // Pointer drag controls
    sphereEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.sphere-tag')) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      angleY = dx * 0.0045;
      angleX = -dy * 0.0045;
      lastX = e.clientX;
      lastY = e.clientY;
      if (prefersReducedMotion) project();
    });

    window.addEventListener('pointerup', () => { dragging = false; });
    sphereEl.addEventListener('mouseenter', () => { hovering = true; });
    sphereEl.addEventListener('mouseleave', () => { hovering = false; });

    // Pause sphere off-screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        (entries) => {
          inView = entries[0].isIntersecting;
          if (inView) startSphere();
        },
        { threshold: 0.05 }
      ).observe(sphereWrap);
    }

    startSphere();

    // Filter pills
    $$('[data-skill-filter]').forEach((pill) => {
      pill.addEventListener('click', () => {
        activeFilter = pill.dataset.skillFilter;
        $$('[data-skill-filter]').forEach((p) => p.classList.toggle('is-active', p === pill));
        buildSphere();
        project();
        renderGrid();
      });
    });

    // View mode toggle (Sphere <-> Grid)
    const setMode = (mode) => {
      const showGrid = mode === 'grid';
      sphereWrap.hidden = showGrid;
      gridWrap.hidden = !showGrid;
      btnSphere.classList.toggle('is-active', !showGrid);
      btnSphere.setAttribute('aria-pressed', String(!showGrid));
      btnGrid.classList.toggle('is-active', showGrid);
      btnGrid.setAttribute('aria-pressed', String(showGrid));
      if (!showGrid) {
        project();
        startSphere();
      }
    };

    btnSphere.addEventListener('click', () => setMode('sphere'));
    btnGrid.addEventListener('click', () => setMode('grid'));

    // Default to accessible grid view when reduced motion is enabled
    if (prefersReducedMotion) setMode('grid');
  }

  /* ------------------------------------------------------------------------
     10. PROJECTS: 3D TILT CARDS, FILTERS & ACCESSIBLE DETAIL MODAL
     ------------------------------------------------------------------------ */
  function initProjects() {
    const grid = $('#projects-grid');
    const modal = $('#project-modal');
    if (!grid || !modal) return;

    let currentFilter = 'all';
    let currentProjectIdx = 0;
    let lastFocused = null;

    // 3D tilt & specular cursor sheen on desktop
    const attachTilt = (card) => {
      if (!isFinePointer || prefersReducedMotion) return;
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotY = (x - 0.5) * 10;
        const rotX = (0.5 - y) * 10;
        card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
        card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    };

    const openModalById = (id) => {
      const idx = PROJECTS.findIndex((p) => p.id === id);
      if (idx === -1) return;
      currentProjectIdx = idx;
      renderModal(PROJECTS[idx]);
      lastFocused = document.activeElement;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      $('#modal-close')?.focus();
    };

    // Expose for Command Palette
    window.__openProject = openModalById;

    const closeModal = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    };

    const renderModal = (p) => {
      $('#modal-img').src = p.image;
      $('#modal-img').alt = p.alt;
      $('#modal-category').textContent = p.badge;
      const modalDate = $('#modal-date');
      modalDate.textContent = p.date || '';
      modalDate.hidden = !p.date;
      $('#modal-title').textContent = p.title;
      $('#modal-role').textContent = p.role;
      $('#modal-summary').textContent = p.summary;

      const list = $('#modal-highlights');
      list.innerHTML = '';
      p.highlights.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        list.appendChild(li);
      });

      const stack = $('#modal-stack');
      stack.innerHTML = '';
      p.stack.forEach((tech) => {
        const span = document.createElement('span');
        span.className = 'tag';
        span.textContent = tech;
        stack.appendChild(span);
      });

      const links = $('#modal-links');
      links.innerHTML = '';
      if (p.links.length) {
        p.links.forEach((lnk) => {
          const a = document.createElement('a');
          a.className = 'btn btn-sm btn-primary';
          a.href = lnk.url;
          a.target = '_blank';
          a.rel = 'noopener';
          a.textContent = `${lnk.label} ↗`;
          links.appendChild(a);
        });
      } else {
        const note = document.createElement('span');
        note.className = 'mono muted';
        note.style.fontSize = '0.76rem';
        note.textContent = 'Private / Capstone Build';
        links.appendChild(note);
      }
    };

    const renderCards = () => {
      grid.innerHTML = '';
      const filtered = currentFilter === 'all'
        ? PROJECTS
        : PROJECTS.filter((p) => p.categories.includes(currentFilter));

      filtered.forEach((p, idx) => {
        const card = document.createElement('article');
        card.className = 'project-card glass-card';
        card.tabIndex = 0;
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `Inspect project: ${p.title}`);

        const thumb = document.createElement('div');
        thumb.className = 'project-thumb';
        const img = document.createElement('img');
        img.src = p.image;
        img.alt = p.alt;
        img.loading = 'eager';
        img.decoding = 'async';
        const badge = document.createElement('span');
        badge.className = 'project-badge mono';
        badge.textContent = p.badge;
        thumb.append(img, badge);

        const body = document.createElement('div');
        body.className = 'project-body';

        const meta = document.createElement('div');
        meta.className = 'project-meta mono';
        const num = document.createElement('span');
        num.textContent = `0${idx + 1}`;
        meta.append(num);
        if (p.date) {
          const date = document.createElement('span');
          date.textContent = p.date;
          meta.append(date);
        }

        const title = document.createElement('h3');
        title.textContent = p.title;

        const desc = document.createElement('p');
        desc.className = 'project-desc';
        desc.textContent = p.summary;

        const tags = document.createElement('div');
        tags.className = 'tag-row';
        p.stack.slice(0, 4).forEach((t) => {
          const tag = document.createElement('span');
          tag.className = 'tag';
          tag.textContent = t;
          tags.appendChild(tag);
        });

        const footer = document.createElement('div');
        footer.className = 'project-footer';
        const openHint = document.createElement('span');
        openHint.className = 'project-open';
        openHint.textContent = 'View details →';

        const extLinks = document.createElement('div');
        extLinks.className = 'project-ext-links';
        p.links.forEach((lnk) => {
          const a = document.createElement('a');
          a.className = 'project-ext-link';
          a.href = lnk.url;
          a.target = '_blank';
          a.rel = 'noopener';
          a.textContent = `${lnk.label} ↗`;
          a.addEventListener('click', (e) => e.stopPropagation());
          extLinks.appendChild(a);
        });

        footer.append(openHint, extLinks);
        body.append(meta, title, desc, tags, footer);
        card.append(thumb, body);

        card.addEventListener('click', () => openModalById(p.id));
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openModalById(p.id);
          }
        });

        attachTilt(card);
        grid.appendChild(card);
      });
    };

    renderCards();

    // Filter pills
    $$('[data-project-filter]').forEach((pill) => {
      pill.addEventListener('click', () => {
        currentFilter = pill.dataset.projectFilter;
        $$('[data-project-filter]').forEach((p) => p.classList.toggle('is-active', p === pill));
        renderCards();
      });
    });

    // Modal controls
    $('#modal-close')?.addEventListener('click', closeModal);
    $$('[data-close-modal]', modal).forEach((el) => el.addEventListener('click', closeModal));
    $('#modal-prev')?.addEventListener('click', () => {
      currentProjectIdx = (currentProjectIdx - 1 + PROJECTS.length) % PROJECTS.length;
      renderModal(PROJECTS[currentProjectIdx]);
    });
    $('#modal-next')?.addEventListener('click', () => {
      currentProjectIdx = (currentProjectIdx + 1) % PROJECTS.length;
      renderModal(PROJECTS[currentProjectIdx]);
    });

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') $('#modal-prev')?.click();
      if (e.key === 'ArrowRight') $('#modal-next')?.click();
    });
  }

  /* ------------------------------------------------------------------------
     11. GSAP + SCROLLTRIGGER ANIMATIONS (Scroll Reveals + Timeline Beam)
     ------------------------------------------------------------------------ */
  function initAnimations() {
    if (!window.gsap || prefersReducedMotion) return;

    if (window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Crisp hero entrance choreography
    gsap.from('.hero-anim', {
      y: 26,
      opacity: 0,
      duration: 0.85,
      stagger: 0.09,
      ease: 'power3.out',
      delay: 0.25,
      clearProps: 'transform'
    });

    if (!window.ScrollTrigger) return;

    // Generic scroll reveals
    $$('.reveal').forEach((el) => {
      gsap.from(el, {
        y: 28,
        opacity: 0,
        duration: 0.72,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 87%',
          once: true
        }
      });
    });

    // Scroll-animated progress beam down the Experience timeline spine
    const timeline = $('#timeline');
    const beam = $('#timeline-progress');
    if (timeline && beam) {
      gsap.to(beam, {
        height: '100%',
        ease: 'none',
        scrollTrigger: {
          trigger: timeline,
          start: 'top 72%',
          end: 'bottom 68%',
          scrub: 0.6
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     12. CONTACT FORM (Formspree + Accessible Validation)
     ------------------------------------------------------------------------ */
  function initContactForm() {
    const form = $('#contact-form');
    const submitBtn = $('#submit-btn');
    const statusBox = $('#form-status');
    const msgInput = $('#message');
    const charCount = $('#char-count');
    const copyBtn = $('#copy-email-btn');

    copyBtn?.addEventListener('click', () => copyText('pshiv4255@gmail.com', 'Email copied: pshiv4255@gmail.com'));
    window.__copyEmail = () => copyText('pshiv4255@gmail.com', 'Email copied: pshiv4255@gmail.com');

    if (!form) return;

    const maxChars = 1000;
    msgInput?.addEventListener('input', () => {
      const len = msgInput.value.length;
      if (len > maxChars) msgInput.value = msgInput.value.slice(0, maxChars);
      if (charCount) charCount.textContent = `${msgInput.value.length} / ${maxChars}`;
    });

    const validators = {
      name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).'),
      email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.'),
      message: (v) => (v.trim().length >= 12 ? '' : 'Please share a brief message (at least 12 characters).')
    };

    const validateField = (id) => {
      const input = $(`#${id}`, form);
      const errEl = $(`#${id}-error`, form);
      if (!input || !errEl || !validators[id]) return true;
      const msg = validators[id](input.value);
      errEl.textContent = msg;
      input.closest('.field')?.classList.toggle('has-error', Boolean(msg));
      input.setAttribute('aria-invalid', String(Boolean(msg)));
      return !msg;
    };

    ['name', 'email', 'message'].forEach((id) => {
      const el = $(`#${id}`, form);
      el?.addEventListener('blur', () => validateField(id));
      el?.addEventListener('input', () => {
        if (el.closest('.field')?.classList.contains('has-error')) validateField(id);
      });
    });

    const showStatus = (type, message) => {
      if (!statusBox) return;
      statusBox.hidden = false;
      statusBox.className = `form-status is-${type}`;
      statusBox.textContent = message;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (statusBox) statusBox.hidden = true;

      // Honeypot check
      if ($('#company-url', form)?.value) return;

      const valid = ['name', 'email', 'message'].map(validateField).every(Boolean);
      if (!valid) {
        const firstErr = $('.has-error input, .has-error textarea', form);
        firstErr?.focus();
        showStatus('error', 'Please fix the highlighted fields before sending.');
        return;
      }

      const action = form.getAttribute('action') || '';
      const isPlaceholder = action.includes('YOUR_FORM_ID');

      submitBtn?.classList.add('is-loading');

      if (isPlaceholder) {
        // Friendly demo mode before user inserts their real Formspree ID
        setTimeout(() => {
          submitBtn?.classList.remove('is-loading');
          showStatus(
            'success',
            'Validation passed! Demo mode is active - replace YOUR_FORM_ID in index.html with your Formspree ID to receive real emails (or email pshiv4255@gmail.com directly).'
          );
          form.reset();
          if (charCount) charCount.textContent = `0 / ${maxChars}`;
        }, 500);
        return;
      }

      try {
        const res = await fetch(action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });

        if (res.ok) {
          showStatus('success', "Thanks for reaching out! Your message was sent - I'll reply soon.");
          form.reset();
          if (charCount) charCount.textContent = `0 / ${maxChars}`;
        } else {
          showStatus('error', 'Something went wrong sending your message. Please try again or email pshiv4255@gmail.com.');
        }
      } catch {
        showStatus('error', 'Network error. Please check your connection or email pshiv4255@gmail.com directly.');
      } finally {
        submitBtn?.classList.remove('is-loading');
      }
    });
  }

  /* ------------------------------------------------------------------------
     13. COMMAND MENU (Ctrl+K / Cmd+K)
     ------------------------------------------------------------------------ */
  function initCommandPalette() {
    const palette = $('#cmd-palette');
    const input = $('#cmd-input');
    const list = $('#cmd-list');
    if (!palette || !input || !list) return;

    const commands = [
      { title: 'Go to Hero / Top', group: 'Navigate', keywords: 'home start top', run: () => location.hash = '#hero' },
      { title: 'Go to About', group: 'Navigate', keywords: 'bio story shiv', run: () => location.hash = '#about' },
      { title: 'Go to Skills Sphere', group: 'Navigate', keywords: 'tech stack tools', run: () => location.hash = '#skills' },
      { title: 'Go to Projects', group: 'Navigate', keywords: 'work portfolio', run: () => location.hash = '#projects' },
      { title: 'Go to Experience Timeline', group: 'Navigate', keywords: 'education resume job', run: () => location.hash = '#experience' },
      { title: 'Go to Contact', group: 'Navigate', keywords: 'email form message', run: () => location.hash = '#contact' },
      ...PROJECTS.map((p) => ({
        title: `Open Project: ${p.title}`,
        group: 'Project',
        keywords: `${p.title} ${p.stack.join(' ')}`.toLowerCase(),
        run: () => window.__openProject?.(p.id)
      })),
      { title: 'Toggle Dark / Light Theme', group: 'Action', keywords: 'mode color appearance', run: () => window.__toggleTheme?.() },
      { title: 'Ask AI Assistant About Shiv', group: 'Action', keywords: 'chat bot ai question', run: () => window.__openChat?.() },
      { title: 'Copy Email (pshiv4255@gmail.com)', group: 'Action', keywords: 'mail address copy', run: () => window.__copyEmail?.() },
      { title: 'Download Resume PDF', group: 'Action', keywords: 'cv pdf download', run: () => {
        const a = document.createElement('a');
        a.href = './assets/ShivPatel.pdf';
        a.download = 'Shiv_Patel_Resume.pdf';
        a.click();
      }},
      { title: 'Visit GitHub Profile', group: 'Social', keywords: 'code repos civpatel', run: () => window.open('https://github.com/CivPatel', '_blank', 'noopener') },
      { title: 'Visit LinkedIn Profile', group: 'Social', keywords: 'network career', run: () => window.open('https://www.linkedin.com/in/shiivpatell/', '_blank', 'noopener') }
    ];

    let filtered = commands.slice();
    let activeIdx = 0;

    const renderList = () => {
      list.innerHTML = '';
      if (!filtered.length) {
        const li = document.createElement('li');
        li.className = 'cmd-empty';
        li.textContent = 'No matching commands found.';
        list.appendChild(li);
        return;
      }
      filtered.forEach((cmd, idx) => {
        const li = document.createElement('li');
        li.className = `cmd-item${idx === activeIdx ? ' is-selected' : ''}`;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', String(idx === activeIdx));

        const t = document.createElement('span');
        t.className = 'cmd-item-title';
        t.textContent = cmd.title;

        const g = document.createElement('span');
        g.className = 'cmd-item-group';
        g.textContent = cmd.group;

        li.append(t, g);
        li.addEventListener('mouseenter', () => {
          activeIdx = idx;
          $$('.cmd-item', list).forEach((el, i) => el.classList.toggle('is-selected', i === activeIdx));
        });
        li.addEventListener('click', () => {
          close();
          cmd.run();
        });
        list.appendChild(li);
      });
    };

    const open = () => {
      palette.classList.add('is-open');
      palette.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      input.value = '';
      filtered = commands.slice();
      activeIdx = 0;
      renderList();
      setTimeout(() => input.focus(), 40);
    };

    const close = () => {
      palette.classList.remove('is-open');
      palette.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
    };

    $('#cmd-trigger')?.addEventListener('click', open);
    $('#mobile-cmd-btn')?.addEventListener('click', open);
    $$('[data-close-cmd]', palette).forEach((el) => el.addEventListener('click', close));

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      filtered = q
        ? commands.filter((c) => `${c.title} ${c.group} ${c.keywords}`.toLowerCase().includes(q))
        : commands.slice();
      activeIdx = 0;
      renderList();
    });

    input.addEventListener('keydown', (e) => {
      if (!filtered.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % filtered.length;
        renderList();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIdx = (activeIdx - 1 + filtered.length) % filtered.length;
        renderList();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const chosen = filtered[activeIdx];
        close();
        chosen?.run();
      }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        palette.classList.contains('is-open') ? close() : open();
      } else if (e.key === 'Escape' && palette.classList.contains('is-open')) {
        close();
      }
    });
  }

  /* ------------------------------------------------------------------------
     14. "ASK ABOUT ME" CHAT WIDGET (Local Keyword Matching)
     ------------------------------------------------------------------------ */
  function initChatWidget() {
    const toggle = $('#chat-toggle');
    const panel = $('#chat-panel');
    const closeBtn = $('#chat-close');
    const form = $('#chat-form');
    const input = $('#chat-input');
    const messages = $('#chat-messages');
    if (!toggle || !panel || !form || !input || !messages) return;

    const addMessage = (text, sender = 'bot') => {
      const div = document.createElement('div');
      div.className = `msg msg-${sender}`;
      div.textContent = text; // safe DOM text (no XSS)
      messages.appendChild(div);
      messages.scrollTop = messages.scrollHeight;
      return div;
    };

    // Initial welcome greeting
    addMessage(
      "Hi! I'm Shiv's portfolio assistant. Ask me about his skills, projects, experience, education, or how to connect a real AI API securely via a backend.",
      'bot'
    );

    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      panel.classList.toggle('is-open', open);
      panel.setAttribute('aria-hidden', String(!open));
      if (open) setTimeout(() => input.focus(), 120);
    };

    window.__openChat = () => setOpen(true);

    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    closeBtn?.addEventListener('click', () => setOpen(false));
    $('#open-chat-from-about')?.addEventListener('click', () => setOpen(true));

    // Weighted keyword matching engine
    const getBotReply = (query) => {
      const q = query.toLowerCase();
      let best = null;
      let bestScore = 0;

      for (const entry of QA_KNOWLEDGE) {
        let score = 0;
        for (const kw of entry.keywords) {
          if (q.includes(kw)) score += kw.includes(' ') ? 3 : kw.length > 4 ? 2 : 1;
        }
        if (score > bestScore) {
          bestScore = score;
          best = entry;
        }
      }

      if (best && bestScore > 0) return best.answer;

      return "I didn't find an exact match for that yet! Try asking about:\n• Skills & tech stack\n• Projects (PropertyOps, Caffeinated Lions, Historic Hammond, EEG Circuit, Playback)\n• Experience (eDelta Inc., The Energize Project)\n• Education, resume, or contact info\n• How to connect a real AI API";
    };

    const ask = (text) => {
      const clean = text.trim();
      if (!clean) return;
      addMessage(clean, 'user');
      input.value = '';

      // Show brief typing indicator
      const typing = document.createElement('div');
      typing.className = 'msg msg-bot msg-typing';
      typing.setAttribute('aria-label', 'Assistant is typing');
      typing.innerHTML = '<span></span><span></span><span></span>';
      messages.appendChild(typing);
      messages.scrollTop = messages.scrollHeight;

      setTimeout(() => {
        typing.remove();
        addMessage(getBotReply(clean), 'bot');
      }, prefersReducedMotion ? 50 : 420);
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      ask(input.value);
    });

    $$('.chip[data-prompt]').forEach((chip) => {
      chip.addEventListener('click', () => ask(chip.dataset.prompt));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) setOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     15. BOOTSTRAP ALL MODULES
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initTheme();
    initNavigation();
    initCustomCursor();
    initClock();
    initTypingEffect();
    initHeroThreeJS();
    initSkills();
    initProjects();
    initAnimations();
    initContactForm();
    initCommandPalette();
    initChatWidget();
  });
})();
