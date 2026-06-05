interface ATSRepository {
  repo_name: string
  repo_url: string
  description: string | null
  language: string | null
  extracted_skills: string[]
}

export interface ATSCVData {
  title: string
  summary: string | null
  skills: string[]
  repositories: ATSRepository[]
  createdAt: string
  userName?: string
  userEmail?: string
}

export function formatATS(cv: {
  title: string
  summary?: string | null
  skills?: string[]
  cv_repositories?: {
    repo_name: string
    repo_url: string
    description: string | null
    language: string | null
    extracted_skills: string[]
  }[]
  created_at?: string
}, user?: { name?: string | null; email?: string | null }): ATSCVData {
  return {
    title: cv.title || 'Untitled CV',
    summary: cv.summary || null,
    skills: cv.skills || [],
    repositories: (cv.cv_repositories || []).map(r => ({
      repo_name: r.repo_name,
      repo_url: r.repo_url,
      description: r.description,
      language: r.language,
      extracted_skills: r.extracted_skills || [],
    })),
    createdAt: cv.created_at || '',
    userName: user?.name || undefined,
    userEmail: user?.email || undefined,
  }
}

export function generatePlainText(data: ATSCVData): string {
  const lines: string[] = []

  if (data.userName) lines.push(data.userName)
  if (data.userEmail) lines.push(data.userEmail)
  lines.push('')

  lines.push(data.title.toUpperCase())
  lines.push('='.repeat(data.title.length))
  lines.push('')

  if (data.summary) {
    lines.push('SUMMARY')
    lines.push('-'.repeat(7))
    lines.push(data.summary)
    lines.push('')
  }

  if (data.skills.length > 0) {
    lines.push('SKILLS')
    lines.push('-'.repeat(6))
    data.skills.forEach(skill => lines.push(`  - ${skill}`))
    lines.push('')
  }

  if (data.repositories.length > 0) {
    lines.push('PROJECTS & EXPERIENCE')
    lines.push('-'.repeat(21))
    data.repositories.forEach(repo => {
      lines.push(`  ${repo.repo_name}${repo.language ? `  (${repo.language})` : ''}`)
      if (repo.description) lines.push(`    ${repo.description}`)
      if (repo.extracted_skills.length > 0) {
        lines.push(`    Skills: ${repo.extracted_skills.join(', ')}`)
      }
      lines.push('')
    })
  }

  return lines.join('\n')
}
