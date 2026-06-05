const TECH_KEYWORDS: Record<string, string[]> = {
  'JavaScript': ['javascript', 'js', 'ecmascript'],
  'TypeScript': ['typescript', 'ts'],
  'Python': ['python', 'py'],
  'Java': ['java'],
  'Go': ['golang', 'go '],
  'Rust': ['rust', 'rustlang'],
  'C++': ['c++', 'cpp'],
  'C#': ['csharp'],
  'Ruby': ['ruby'],
  'PHP': ['php'],
  'Swift': ['swift'],
  'Kotlin': ['kotlin'],
  'Scala': ['scala'],
  'R': ['r ', 'r-project'],
  'Dart': ['dart'],
  'Elixir': ['elixir'],
  'Haskell': ['haskell'],
  'Lua': ['lua'],
  'Perl': ['perl'],
  'Shell': ['bash', 'shell', 'sh ', 'zsh', 'fish'],
  'SQL': ['sql', 'postgresql', 'mysql', 'sqlite', 'mongodb'],
  'HTML': ['html', 'html5'],
  'CSS': ['css', 'css3', 'scss', 'sass', 'less'],
  'React': ['react', 'reactjs', 'react.js'],
  'Vue': ['vue', 'vuejs', 'vue.js'],
  'Angular': ['angular', 'angularjs'],
  'Svelte': ['svelte'],
  'Next.js': ['next.js', 'nextjs', 'next js'],
  'Node.js': ['node.js', 'nodejs', 'node '],
  'Express': ['express', 'express.js'],
  'Django': ['django'],
  'Flask': ['flask'],
  'FastAPI': ['fastapi'],
  'Rails': ['rails', 'ruby on rails'],
  'Laravel': ['laravel'],
  'Spring': ['spring', 'spring boot'],
  'NET': ['.net', 'dotnet'],
  'ASP.NET': ['asp.net', 'aspnet'],
  'GraphQL': ['graphql', 'apollo'],
  'REST API': ['rest api', 'restful', 'rest api'],
  'gRPC': ['grpc'],
  'Docker': ['docker', 'dockerfile'],
  'Kubernetes': ['kubernetes', 'k8s', 'kubectl'],
  'AWS': ['aws', 'amazon web services', 'ec2', 's3', 'lambda', 'dynamodb'],
  'GCP': ['google cloud', 'gcp', 'google cloud platform'],
  'Azure': ['azure', 'microsoft azure'],
  'Firebase': ['firebase'],
  'Heroku': ['heroku'],
  'Vercel': ['vercel'],
  'Netlify': ['netlify'],
  'PostgreSQL': ['postgresql', 'postgres'],
  'MySQL': ['mysql'],
  'MongoDB': ['mongodb', 'mongo'],
  'Redis': ['redis'],
  'Elasticsearch': ['elasticsearch', 'elastic'],
  'Prisma': ['prisma'],
  'TypeORM': ['typeorm'],
  'Sequelize': ['sequelize'],
  'TailwindCSS': ['tailwind', 'tailwindcss'],
  'Bootstrap': ['bootstrap'],
  'Material UI': ['material ui', 'mui'],
  'Chakra UI': ['chakra', 'chakra ui'],
  'Figma': ['figma'],
  'Jest': ['jest', 'jestjs'],
  'Mocha': ['mocha'],
  'Cypress': ['cypress'],
  'Playwright': ['playwright'],
  'Selenium': ['selenium'],
  'Puppeteer': ['puppeteer'],
  'GitHub Actions': ['github actions', 'github workflows', 'actions/checkout'],
  'CI/CD': ['ci/cd', 'cicd', 'jenkins', 'circleci', 'travis ci'],
  'Terraform': ['terraform', 'terragrunt'],
  'Webpack': ['webpack'],
  'Vite': ['vite'],
  'Rollup': ['rollup'],
  'Babel': ['babel'],
  'ESLint': ['eslint'],
  'Prettier': ['prettier'],
  'Git': ['git', 'gitignore', 'github', 'gitlab', 'bitbucket'],
  'Linux': ['linux', 'ubuntu', 'debian', 'centos', 'fedora'],
  'Nginx': ['nginx', 'apache'],
  'OAuth': ['oauth', 'oauth2'],
  'JWT': ['jwt', 'json web token'],
  'WebSockets': ['websocket', 'socket.io'],
  'WebAssembly': ['wasm', 'webassembly'],
  'Machine Learning': ['machine learning', 'ml', 'tensorflow', 'pytorch', 'keras'],
  'Data Science': ['data science', 'pandas', 'numpy', 'scipy', 'scikit-learn'],
}

export function extractSkillsFromReadme(readmeContent: string | null | undefined): string[] {
  if (!readmeContent) return []

  const content = readmeContent.toLowerCase()
  const foundSkills: string[] = []

  for (const [skill, keywords] of Object.entries(TECH_KEYWORDS)) {
    for (const keyword of keywords) {
      const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi')
      if (regex.test(content)) {
        if (!foundSkills.includes(skill)) {
          foundSkills.push(skill)
        }
        break
      }
    }
  }

  return foundSkills.sort()
}

export function extractSkillsFromLanguage(language: string | null, topics: string[]): string[] {
  const skills: string[] = []

  if (language) {
    const languageMap: Record<string, string> = {
      'JavaScript': 'JavaScript',
      'TypeScript': 'TypeScript',
      'Python': 'Python',
      'Java': 'Java',
      'Go': 'Go',
      'Rust': 'Rust',
      'C++': 'C++',
      'C#': 'C#',
      'Ruby': 'Ruby',
      'PHP': 'PHP',
      'Swift': 'Swift',
      'Kotlin': 'Kotlin',
      'Scala': 'Scala',
      'R': 'R',
      'Dart': 'Dart',
      'Elixir': 'Elixir',
      'Haskell': 'Haskell',
      'Shell': 'Shell',
      'HTML': 'HTML',
      'CSS': 'CSS',
      'Vue': 'Vue.js',
    }

    const skill = languageMap[language]
    if (skill) skills.push(skill)
  }

  for (const topic of topics) {
    const topicSkill = Object.entries(TECH_KEYWORDS).find(([, keywords]) =>
      keywords.some(k => k.toLowerCase() === topic.toLowerCase())
    )
    if (topicSkill && !skills.includes(topicSkill[0])) {
      skills.push(topicSkill[0])
    }
  }

  return skills
}

export function mergeSkills(readmeSkills: string[], repoSkills: string[]): string[] {
  const combined = [...readmeSkills, ...repoSkills]
  const unique = Array.from(new Set(combined))
  return unique.sort()
}