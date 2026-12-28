// The profile itself. Every theme renders this same content: edit here, not in README.md.
// After editing, run `node scripts/build.js` (or just push; the GitHub Action rebuilds).

module.exports = {
  user: 'HanashiroYuriku',
  // the handle in kanji, shown beside it: 花城 (flower castle) 優 (graceful) 莉 (jasmine) 玖 (jewel)
  userKanji: '花城優莉玖',
  name: 'Dionisius Geovanni Caesario',
  role: 'Backend & Golang Enthusiast',

  // one entry per line; **bold** works
  bio: [
    'An Informatics graduate from **Universitas Atma Jaya Yogyakarta** specializing in backend development,',
    'currently working as an **IT Specialist at Indomaret Group**.',
    'I am deeply passionate about building scalable, maintainable, and high-performance applications,',
    'with a strong focus on **Clean Architecture** and **Modular Structures**.',
  ],

  // quick facts shown under the bio; emblem: torii | academy | waypoint | knot
  facts: [
    { emblem: 'torii', label: 'Currently', title: 'IT Specialist', sub: 'Indomaret Group' },
    { emblem: 'academy', label: 'Education', title: 'B.S. in Informatics', sub: 'Universitas Atma Jaya Yogyakarta' },
    { emblem: 'waypoint', label: 'Based in', title: 'Bekasi', sub: 'West Java, Indonesia' },
    { emblem: 'knot', label: 'Craft', title: 'Backend Engineering', sub: 'Go & .NET · Clean, Hexagonal & Vertical Slice Architecture · CQRS' },
  ],

  // logo = a Simple Icons slug (https://simpleicons.org), or leave it out
  stack: [
    {
      title: 'Languages',
      items: [
        { label: 'Go', logo: 'go' },
        { label: 'C#', logo: 'csharp' },
        { label: 'TypeScript', logo: 'typescript' },
        { label: 'JavaScript', logo: 'javascript' },
        { label: 'PHP', logo: 'php' },
      ],
    },
    {
      title: 'Frameworks & Libraries',
      items: [
        // Go
        { label: 'Fiber', logo: 'go' },
        { label: 'GORM' },
        { label: 'Bubble Tea' },
        // .NET
        { label: '.NET', logo: 'dotnet' },
        { label: 'EF Core', logo: 'dotnet' },
        { label: 'MediatR' },
        { label: 'Cortex.Mediator' },
        { label: 'FluentValidation' },
        { label: 'Serilog' },
        { label: 'JWT', logo: 'jsonwebtokens' },
        // web
        { label: 'Next.js', logo: 'nextdotjs' },
        { label: 'React', logo: 'react' },
        { label: 'Tailwind CSS', logo: 'tailwindcss' },
        { label: 'shadcn/ui', logo: 'shadcnui' },
        { label: 'TanStack Query', logo: 'reactquery' },
        { label: 'Laravel', logo: 'laravel' },
      ],
    },
    {
      title: 'Databases & Caching',
      items: [
        { label: 'PostgreSQL', logo: 'postgresql' },
        { label: 'MySQL', logo: 'mysql' },
        { label: 'MariaDB', logo: 'mariadb' },
        { label: 'Redis', logo: 'redis' },
      ],
    },
    {
      title: 'Architecture & Patterns',
      items: [
        { label: 'Clean Architecture' },
        { label: 'Hexagonal Architecture' },
        { label: 'Vertical Slice Architecture' },
        { label: 'CQRS' },
      ],
    },
  ],

  // what a project's major version says about how it was made
  versions: {
    intro: [
      'Every project here started as my own work. The original stays available as v1.x;',
      'when a finished v1 is refined with AI assistance (Claude Code), it continues as v2.0.0+.',
    ],
    v1: { tag: 'v1 · Original', note: 'v1.x', text: 'The original, built by hand' },
    v2: { tag: 'v2 · AI-Enhanced', note: 'v2.0.0+', text: 'The original, refined with AI assistance' },
  },

  // key: a short id; themes look it up for each project's colour and emblem
  // version: 'v1' (default) or 'v2'; status: 'wip' while still being built;
  // private: true for a private repo (no url); fullName: a longer name for the omikuji stick;
  // base: the templates a project stands on, by role, e.g. { be: 'ayaka', fe: 'sandrone' }
  projects: [
    {
      key: 'columbina', name: 'Columbina', url: 'https://github.com/HanashiroYuriku/Columbina',
      desc: 'A backend service designed with Clean Architecture, Vertical Slice Architecture, and the CQRS pattern.',
      stack: ['.NET', 'MySQL', 'Cortex.Mediator', 'RFC 7807', 'EF Core', 'Fluent API Configuration'],
    },
    {
      key: 'sandrone', name: 'Sandrone', url: 'https://github.com/HanashiroYuriku/sandrone', version: 'v2',
      desc: 'A strictly typed, modular Next.js frontend template for multi-tenant SaaS, ERP, kiosk/POS with offline sales, and admin dashboards.',
      stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'shadcn/ui', 'TanStack Query'],
    },
    {
      key: 'nicole', name: 'Nicole', url: 'https://github.com/HanashiroYuriku/Nicole', version: 'v2',
      desc: 'A Laravel and Inertia.js starter for admin, POS and kiosk apps on plain cPanel hosting: PHP and MySQL only, no Node.js on the server. Ships a kiosk ordering example with a stock ledger.',
      stack: ['Laravel', 'Inertia.js', 'React', 'TypeScript', 'MySQL', 'Tailwind CSS'],
    },
    {
      key: 'robin', name: 'Robin', url: 'https://github.com/HanashiroYuriku/robin',
      desc: 'A sleek Terminal User Interface (TUI) lyrics player built for the command line.',
      stack: ['Go', 'Bubble Tea'],
    },
    {
      key: 'ayaka', name: 'Ayaka', url: 'https://github.com/HanashiroYuriku/ayaka', version: 'v2',
      desc: 'A backend service designed with strict adherence to Clean Architecture patterns.',
      stack: ['Go', 'GORM', 'PostgreSQL'],
    },
    {
      key: 'yuriku', name: 'Yuriku', url: 'https://github.com/HanashiroYuriku/Yuriku', version: 'v2',
      desc: 'The home of Hanashiro Yuriku.',
      stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Vercel'],
    },
    {
      key: 'asta', name: 'Asta', private: true, version: 'v2', base: { be: 'ayaka', fe: 'sandrone' },
      desc: 'A custom web-based personal finance tracker with a Go backend and a Next.js frontend, integrated with Akiha as a personal finance assistant. The mobile app is still in development.',
      stack: ['Go', 'Next.js'],
    },
    {
      key: 'as-i-have-written', name: "As I've Written", url: 'https://github.com/HanashiroYuriku/as-i-have-written', version: 'v2',
      desc: "An interactive personal portfolio styled after the As I've Written interface in Honkai: Star Rail, inspired by the lore of Amphoreus.",
      stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Vercel'],
    },
    // status: 'wip' marks a project that is still being built
    {
      key: 'furina', name: 'Furina', url: 'https://github.com/HanashiroYuriku/furina', status: 'wip', base: { be: 'ayaka' },
      desc: 'A lightweight, scalable backend service to track Genshin Impact character ascensions, weapon upgrades, and daily farming schedules.',
      stack: ['Go', 'Fiber', 'GORM', 'PostgreSQL'],
    },
    {
      key: 'pulonia', name: 'Pulonia', url: 'https://github.com/HanashiroYuriku/Pulonia', status: 'wip', base: { be: 'columbina', fe: 'sandrone' },
      desc: 'A network pinger with Clean Architecture, CQRS, JWT auth and health checks.',
      stack: ['.NET', 'MySQL', 'EF Core', 'Cortex.Mediator', 'FluentValidation', 'Serilog'],
    },
    {
      key: 'aino', name: 'Aino', url: 'https://github.com/HanashiroYuriku/Aino', status: 'wip',
      desc: 'An ASP.NET Core MVC web application layered into Core, Infrastructure and Web with Clean Architecture.',
      stack: ['.NET', 'ASP.NET Core MVC', 'EF Core'],
    },
    // private: true = repo private, jadi card-nya ga dikasih link (pengunjung bakal dapet 404)
    {
      key: 'project-yuriku', name: 'Project: Yuriku', private: true, version: 'v2', status: 'wip',
      desc: 'A personal AI companion that lives as a local desktop app and leads other agents.',
      stack: [],
    },
    // fullName dipake di stik omikuji; plakat card cukup pake name biar muat
    {
      key: 'anastasya', name: 'Anastasya', fullName: 'Anastasya Feodorovna Snezhnaya',
      url: 'https://github.com/HanashiroYuriku/Anastasya-Feodorovna-Snezhnaya', version: 'v2', status: 'wip',
      desc: 'A .NET backend template built on Domain-Driven Design.',
      stack: ['.NET', 'PostgreSQL', 'Cortex.Mediator'],
    },
  ],

  closing: "Let's discuss backend architecture, Go development, or potential opportunities!",
  // how the closing letter is signed
  signature: { name: 'Hanashiro Yuriku', kanji: '花城優莉玖' },
  contacts: {
    linkedin: 'https://www.linkedin.com/in/dionisius-geovanni-caesario-1a5419225/',
    email: 'dionisiuscaesario@gmail.com',
    portfolio: 'https://dionisius.seleniasync.com',
  },
};
