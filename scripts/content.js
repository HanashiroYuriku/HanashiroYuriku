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

  // the projects live in ../projects.json, shared with both portfolio sites (see projects.js)
  projects: require('./projects').projects,

  // a line break here is a line break in the letter
  closing: "Thanks for stopping by\nbefore the petals fall.\nIf you'd like to build something together, I'm one letter away.",
  // how the closing letter is signed
  signature: { name: 'Hanashiro Yuriku', kanji: '花城優莉玖' },
  contacts: {
    linkedin: 'https://www.linkedin.com/in/dionisius-geovanni-caesario-1a5419225/',
    email: 'dionisiuscaesario@gmail.com',
    portfolio: 'https://dionisius.seleniasync.com',
  },
};
