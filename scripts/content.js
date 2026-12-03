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
        { label: 'Fiber', logo: 'go' },
        { label: 'GORM' },
        { label: '.NET', logo: 'dotnet' },
        { label: 'EF Core', logo: 'dotnet' },
        { label: 'MediatR (CQRS)' },
        { label: 'Serilog' },
        { label: 'Next.js', logo: 'nextdotjs' },
        { label: 'Laravel', logo: 'laravel' },
      ],
    },
    {
      title: 'Databases, Caching & Paradigms',
      items: [
        { label: 'PostgreSQL', logo: 'postgresql' },
        { label: 'MySQL', logo: 'mysql' },
        { label: 'MariaDB', logo: 'mariadb' },
        { label: 'Redis', logo: 'redis' },
        { label: 'Clean Architecture' },
      ],
    },
  ],

  // key: a short id; themes look it up for each project's colour and emblem
  projects: [
    {
      key: 'columbina', name: 'Columbina', url: 'https://github.com/HanashiroYuriku/Columbina',
      desc: 'A backend service designed with Clean Architecture, Vertical Slice Architecture, and the CQRS pattern.',
      stack: ['.NET', 'MySQL', 'Cortex.Mediator', 'RFC 7807', 'EF Core', 'Fluent API Configuration'],
    },
    {
      key: 'sandrone', name: 'Sandrone', url: 'https://github.com/HanashiroYuriku/sandrone',
      desc: 'A strictly typed, modular Next.js frontend template for multi-tenant SaaS, ERP, kiosk/POS with offline sales, and admin dashboards.',
      stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'shadcn/ui', 'TanStack Query'],
    },
    {
      key: 'robin', name: 'Robin', url: 'https://github.com/HanashiroYuriku/robin',
      desc: 'A sleek Terminal User Interface (TUI) lyrics player built for the command line.',
      stack: ['Go', 'Bubble Tea'],
    },
    {
      key: 'ayaka', name: 'Ayaka', url: 'https://github.com/HanashiroYuriku/ayaka',
      desc: 'A backend service designed with strict adherence to Clean Architecture patterns.',
      stack: ['Go', 'GORM', 'PostgreSQL'],
    },
    // status: 'wip' marks a project that is still being built
    {
      key: 'furina', name: 'Furina', url: 'https://github.com/HanashiroYuriku/furina', status: 'wip',
      desc: 'A lightweight, scalable backend service to track Genshin Impact character ascensions, weapon upgrades, and daily farming schedules.',
      stack: ['Go', 'Fiber', 'GORM', 'PostgreSQL'],
    },
    {
      key: 'pulonia', name: 'Pulonia', url: 'https://github.com/HanashiroYuriku/Pulonia', status: 'wip',
      desc: 'A network pinger built on the Columbina template, with Clean Architecture, CQRS, JWT auth and health checks.',
      stack: ['.NET', 'MySQL', 'EF Core', 'Cortex.Mediator', 'FluentValidation', 'Serilog'],
    },
    {
      key: 'aino', name: 'Aino', url: 'https://github.com/HanashiroYuriku/Aino', status: 'wip',
      desc: 'An ASP.NET Core MVC web application layered into Core, Infrastructure and Web with Clean Architecture.',
      stack: ['.NET', 'ASP.NET Core MVC', 'EF Core'],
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
