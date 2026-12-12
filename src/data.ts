// ─────────────────────────────────────────────────────────────
//  All portfolio content lives here. Edit freely.
// ─────────────────────────────────────────────────────────────
export const profile = {
  first: 'MAYANK',
  full: 'Mayank Raj',
  role: 'Full-Stack Developer',
  tagline:
    'I build fast, AI-powered systems with Next.js, TypeScript, and modern backends. From serverless RAG pipelines to enterprise portals, I turn complex ideas into scalable products.',
  email: 'mayankrafiganj19@gmail.com',
  github: 'https://github.com/mayankraj019',
  linkedin: 'https://www.linkedin.com/in/mayank-raj19/',
  resume: 'resume.pdf',
  location: 'Pune, India',
}

export const about = {
  manifesto:
    'Final-year CS undergrad who loves shipping. I turn complex ideas into real-world full-stack and AI products. I enjoy building scalable APIs, RAG pipelines, and high-impact software.',
  stats: [
    { value: 8.0, decimals: 1, suffix: '', label: 'CGPA' },
    { value: 150, decimals: 0, suffix: '+', label: 'Problems solved' },
    { value: 7, decimals: 0, prefix: '#', suffix: '', label: 'National rank' },
  ],
}

export const projects = [
  {
    no: '01',
    name: 'Plannora',
    kind: 'AI · Travel',
    desc: 'AI itinerary platform generating 10,000+ personalised travel plans with live maps.',
    tech: ['Next.js', 'TypeScript', 'Gemini AI', 'Supabase'],
    link: 'https://github.com/mayankraj019/Plannora',
    live: 'https://plannora.co.in/',
    image: 'plannora.jpg',
    visual: 'outfit' as const,
  },
  {
    no: '02',
    name: 'OpenKB',
    kind: 'Serverless RAG',
    desc: 'Serverless RAG knowledge base serving document-grounded Q&A to 500+ users.',
    tech: ['Next.js 15', 'Gemini 2.5', 'Pinecone', 'Tailwind CSS'],
    link: 'https://github.com/mayankraj019/openkb',
    live: 'https://openkb-two.vercel.app',
    visual: 'heatmap' as const,
  },
  {
    no: '03',
    name: 'FuturePath AI',
    kind: 'Career · SSR',
    desc: 'SSR career profiler and matching engine ranking 100+ paths with readiness analytics.',
    tech: ['TanStack Start', 'React 19', 'TypeScript', 'Recharts'],
    link: 'https://github.com/mayankraj019/futurepath-ai',
    live: 'https://futurepath-ai-main-eta.vercel.app',
    image: 'futurepath.png',
    imageBg: '#000000',
    visual: 'gauge' as const,
  },
  {
    no: '04',
    name: 'BookVault',
    kind: 'AI · Study',
    desc: 'AI-powered reading tracker and study companion with summaries, flashcards, and semantic search.',
    tech: ['Next.js 16', 'Express', 'PostgreSQL', 'Gemini AI'],
    link: 'https://github.com/mayankraj019/BookVault',
    visual: 'gauge' as const,
  },
  {
    no: '05',
    name: 'RebuildIQ',
    kind: 'AI · DevTools',
    desc: 'AI website analysis agent extracting design tokens, component architectures, and build blueprints.',
    tech: ['TypeScript', 'Next.js', 'AI Agents', 'Design Systems'],
    link: 'https://github.com/mayankraj019/REBUILDIQ',
    visual: 'heatmap' as const,
  },
  {
    no: '06',
    name: 'Real-Time Stock Screener',
    kind: 'FinTech · Streaming',
    desc: 'Real-time market scanner filtering stocks by RSI, MACD, and volume over live WebSockets.',
    tech: ['FastAPI', 'Kafka', 'Redis', 'React'],
    link: 'https://github.com/mayankraj019/Real-Time-Stock-Screener',
    visual: 'heatmap' as const,
  },
  {
    no: '07',
    name: 'GharSathi',
    kind: 'PropTech · Full-Stack',
    desc: 'Smart rental requirement platform connecting home seekers directly with verified property experts.',
    tech: ['Next.js 15', 'TypeScript', 'Prisma', 'Supabase'],
    link: 'https://github.com/mayankraj019/GharSathi',
    live: 'https://ghar-sathi-self.vercel.app',
    visual: 'outfit' as const,
  },
  {
    no: '08',
    name: 'HR-MIS',
    kind: 'Enterprise · Full-Stack',
    desc: 'Web and mobile HR operations suite for attendance, leave tracking, daily reports, and approvals.',
    tech: ['TypeScript', 'React', 'Node.js', 'REST APIs'],
    link: 'https://github.com/mayankraj019/HR-MIS',
    visual: 'gauge' as const,
  },
  {
    no: '09',
    name: 'Realtime Order Updates',
    kind: 'Event-Driven · Backend',
    desc: 'Event-driven order dashboard pushing instant updates via PostgreSQL LISTEN/NOTIFY and Socket.IO.',
    tech: ['PostgreSQL', 'Node.js', 'TypeScript', 'Socket.IO'],
    link: 'https://github.com/mayankraj019/realtime-order-updates',
    visual: 'heatmap' as const,
  },
  {
    no: '10',
    name: 'Production Control Dashboard',
    kind: 'Analytics · TypeScript',
    desc: 'Interactive production monitoring and operational control dashboard.',
    tech: ['TypeScript', 'React', 'Tailwind CSS', 'Vite'],
    link: 'https://github.com/mayankraj019/Production-Control-Dashboard',
    live: 'https://production-control-dashboard-tan.vercel.app',
    visual: 'gauge' as const,
  },
  {
    no: '11',
    name: 'Diwali — Light Beyond Time',
    kind: 'Interactive · Canvas',
    desc: 'Cinematic interactive Diwali greeting site with sacred Rangoli geometry and Canvas animations.',
    tech: ['Next.js', 'TypeScript', 'Framer Motion', 'Canvas API'],
    link: 'https://github.com/mayankraj019/Diwali',
    live: 'https://diwali-light-beyond-time.vercel.app',
    visual: 'outfit' as const,
  },
  {
    no: '12',
    name: 'Ink-Thought',
    kind: 'Editorial · SPA',
    desc: 'Distraction-free editorial blogging SPA with local-first IndexedDB persistence.',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'IndexedDB'],
    link: 'https://github.com/mayankraj019/Ink-Thought',
    visual: 'outfit' as const,
  },
  {
    no: '13',
    name: 'ConnectFlow',
    kind: 'Web App · React',
    desc: 'Multi-step project inquiry portal with real-time validation, dark mode, and submissions dashboard.',
    tech: ['React', 'Vite', 'Tailwind CSS', 'Framer Motion'],
    link: 'https://github.com/mayankraj019/ConnectFlow',
    live: 'https://connectflow-portal.vercel.app',
    visual: 'gauge' as const,
  },
  {
    no: '14',
    name: 'NavX',
    kind: 'Portfolio · React',
    desc: 'Modern developer portfolio with Framer Motion animations, timeline, and Web3Forms integration.',
    tech: ['React', 'JavaScript', 'Tailwind CSS', 'Framer Motion'],
    link: 'https://github.com/mayankraj019/NavX',
    visual: 'outfit' as const,
  },
  {
    no: '15',
    name: 'NextGen Store',
    kind: 'E-Commerce · JS',
    desc: 'Modern storefront web application with product browsing and cart interactions.',
    tech: ['JavaScript', 'React', 'CSS', 'REST APIs'],
    link: 'https://github.com/mayankraj019/nextgeen-store',
    visual: 'outfit' as const,
  },
  {
    no: '16',
    name: 'Faculty Dashboard',
    kind: 'Web App · JS',
    desc: 'Academic faculty management and course administration dashboard.',
    tech: ['JavaScript', 'HTML', 'CSS', 'Dashboard'],
    link: 'https://github.com/mayankraj019/Faculty-Dashboard',
    visual: 'heatmap' as const,
  },
  {
    no: '17',
    name: 'Handverse',
    kind: 'Interactive · Web',
    desc: 'Interactive web experiment deployed on Vercel.',
    tech: ['HTML', 'CSS', 'JavaScript', 'Vercel'],
    link: 'https://github.com/mayankraj019/Handverse',
    live: 'https://handverse-delta.vercel.app',
    visual: 'heatmap' as const,
  },
  {
    no: '18',
    name: 'TaskManager',
    kind: 'Python · Utility',
    desc: 'Lightweight Python task management application.',
    tech: ['Python', 'CLI', 'OOP', 'Automation'],
    link: 'https://github.com/mayankraj019/TaskManager',
    visual: 'gauge' as const,
  },
]

export const journey = [
  {
    year: 'Present',
    title: 'Google Campus Ambassador',
    org: 'Google',
    text: 'Representing Google on campus, organizing developer sessions, and mentoring student builders.',
  },
  {
    year: 'Aug 2026 – Present',
    title: 'SDE Intern',
    org: 'BAIF Development & Research Foundation',
    text: 'Built full-stack Intranet, Tulsi AI RAG assistant, and LMS for 4,000+ learners.',
  },
  {
    year: 'May – Jun 2026',
    title: 'Web Dev Intern',
    org: 'Saiket Systems',
    text: 'Designed and shipped 6 responsive web apps with real-time DOM manipulation.',
  },
  {
    year: '2023 – 2027',
    title: 'B.Tech, Computer Science',
    org: 'MIT World Peace University, Pune',
    text: 'CGPA 8.0 · Technical Workshop Lead at AI Nexus.',
  },
]

export const skills = [
  'Next.js', 'React', 'TypeScript', 'Python', 'C++', 'Node.js', 'Express.js', 'PostgreSQL',
  'Supabase', 'MongoDB', 'Prisma', 'Gemini AI', 'Pinecone', 'Tailwind', 'AWS', 'Git',
]

export const skillGroups = [
  { k: 'Languages', v: 'C · C++ · JavaScript · TypeScript · Python · SQL' },
  { k: 'Frontend', v: 'React · Next.js · TanStack · Flutter · Tailwind' },
  { k: 'Backend & AI', v: 'Node.js · Express · Gemini AI · Pinecone · Clerk' },
  { k: 'Data & Cloud', v: 'PostgreSQL · Supabase · MongoDB · MySQL · AWS' },
]

export const achievements = [
  { n: 7, s: 'th', label: 'Rank / 700+ Teams' },
  { n: 150, s: '+', label: 'Problems solved' },
  { n: 99, s: '.95%', label: 'MHT CET percentile' },
  { n: 4000, s: '+', label: 'LMS learners' },
]

export const certs = [
  { t: 'Foundation & Advances in ML', o: 'NIT Goa' },
  { t: 'Machine Learning Certification', o: 'Simplilearn' },
  { t: 'Smart India Hackathon 2025', o: '6-Member Team' },
  { t: 'National Hackathon — Rank 7', o: '700+ Teams' },
  { t: 'Technical Workshop Lead', o: 'AI Nexus · MIT WPU' },
  { t: 'SDE Intern — Intranet & LMS', o: 'BAIF Foundation' },
  { t: 'Google Campus Ambassador', o: 'Google · Current' },
  { t: '99.9528 Percentile', o: 'MHT CET' },
]
