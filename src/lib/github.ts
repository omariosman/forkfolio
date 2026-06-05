import { GitHubRepoResponse } from '@/types'

const GITHUB_API_BASE = 'https://api.github.com'

export class GitHubError extends Error {
  constructor(message: string, public status: number) {
    super(message)
    this.name = 'GitHubError'
  }
}

export async function fetchRepository(owner: string, repo: string): Promise<GitHubRepoResponse> {
  const response = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}`, {
    headers: {
      'Accept': 'application/vnd.github.v3+json',
      ...(process.env.GITHUB_TOKEN && { 'Authorization': `token ${process.env.GITHUB_TOKEN}` }),
    },
    next: { revalidate: 3600 },
  })

  if (!response.ok) {
    if (response.status === 404) {
      throw new GitHubError('Repository not found', 404)
    }
    if (response.status === 403) {
      const rateLimitRemaining = response.headers.get('X-RateLimit-Remaining')
      if (rateLimitRemaining === '0') {
        throw new GitHubError('GitHub API rate limit exceeded. Please try again later.', 403)
      }
    }
    throw new GitHubError(`Failed to fetch repository: ${response.statusText}`, response.status)
  }

  return response.json()
}

export async function fetchReadme(owner: string, repo: string): Promise<string | null> {
  const response = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}/readme`, {
    headers: {
      'Accept': 'application/vnd.github.v3+json',
      ...(process.env.GITHUB_TOKEN && { 'Authorization': `token ${process.env.GITHUB_TOKEN}` }),
    },
    next: { revalidate: 3600 },
  })

  if (!response.ok) {
    if (response.status === 404) {
      return null
    }
    throw new GitHubError(`Failed to fetch README: ${response.statusText}`, response.status)
  }

  const data = await response.json()
  
  if (data.content) {
    return Buffer.from(data.content, 'base64').toString('utf-8')
  }
  
  return null
}

export async function fetchRepositoryWithReadme(owner: string, repo: string): Promise<GitHubRepoResponse> {
  const [repoData, readme] = await Promise.all([
    fetchRepository(owner, repo),
    fetchReadme(owner, repo),
  ])

  return {
    ...repoData,
    readme_content: readme || undefined,
  }
}

export function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
  const patterns = [
    /^https?:\/\/github\.com\/([^\/]+)\/([^\/]+?)(?:\/|$)/,
    /^github\.com\/([^\/]+)\/([^\/]+?)(?:\/|$)/,
    /^([^\/]+)\/([^\/]+)$/,
  ]

  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) {
      return { owner: match[1], repo: match[2].replace(/\.git$/, '') }
    }
  }

  return null
}

export function extractRepoFromUrl(url: string): { owner: string; repo: string } | null {
  return parseGitHubUrl(url)
}