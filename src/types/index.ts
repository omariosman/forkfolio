export interface Profile {
  id: string
  user_id: string
  full_name: string | null
  email: string
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface CV {
  id: string
  user_id: string
  title: string
  summary: string | null
  skills: string[]
  created_at: string
  updated_at: string
  cv_repositories?: CVRepository[]
}

export interface CVRepository {
  id: string
  cv_id: string
  repo_name: string
  repo_url: string
  description: string | null
  language: string | null
  stars: number | null
  topics: string[]
  readme_content: string | null
  extracted_skills: string[]
  created_at: string
}

export interface CreateCVInput {
  title: string
  summary?: string
  skills?: string[]
}

export interface UpdateCVInput {
  title?: string
  summary?: string
  skills?: string[]
}

export interface AddRepositoryInput {
  repo_url: string
}

export interface GitHubRepoResponse {
  name: string
  full_name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  topics: string[]
  readme_content?: string
}

export interface AuthUser {
  id: string
  email: string
  user_metadata?: {
    full_name?: string
    avatar_url?: string
  }
}

export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}

export type CVFormat = 'txt' | 'json'