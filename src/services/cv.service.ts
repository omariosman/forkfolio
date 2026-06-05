import { createClient } from '@/lib/supabase/server'
import { CV, CVRepository, CreateCVInput, UpdateCVInput, AddRepositoryInput } from '@/types'
import { extractRepoFromUrl, fetchRepositoryWithReadme } from '@/lib/github'
import { GitHubError } from '@/lib/github'
import { extractSkillsFromReadme, extractSkillsFromLanguage, mergeSkills } from '@/lib/parser'

export async function getCVs(userId: string): Promise<CV[]> {
  const supabase = await createClient()
  
  const { data: cvs, error } = await supabase
    .from('cvs')
    .select(`
      *,
      cv_repositories(*)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  
  return cvs || []
}

export async function getCV(userId: string, cvId: string): Promise<CV | null> {
  const supabase = await createClient()
  
  const { data: cv, error } = await supabase
    .from('cvs')
    .select(`
      *,
      cv_repositories(*)
    `)
    .eq('user_id', userId)
    .eq('id', cvId)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null
    throw new Error(error.message)
  }
  
  return cv
}

export async function createCV(userId: string, input: CreateCVInput): Promise<CV> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('cvs')
    .insert({
      user_id: userId,
      title: input.title,
      summary: input.summary || null,
      skills: input.skills || [],
    })
    .select()
    .single()

  if (error) throw new Error(error.message)
  
  return data
}

export async function updateCV(userId: string, cvId: string, input: UpdateCVInput): Promise<CV> {
  const supabase = await createClient()
  
  const updateData: Record<string, unknown> = {}
  
  if (input.title !== undefined) updateData.title = input.title
  if (input.summary !== undefined) updateData.summary = input.summary
  if (input.skills !== undefined) updateData.skills = input.skills
  
  updateData.updated_at = new Date().toISOString()

  const { data, error } = await supabase
    .from('cvs')
    .update(updateData)
    .eq('user_id', userId)
    .eq('id', cvId)
    .select()
    .single()

  if (error) throw new Error(error.message)
  
  return data
}

export async function deleteCV(userId: string, cvId: string): Promise<void> {
  const supabase = await createClient()
  
  const { error: repoError } = await supabase
    .from('cv_repositories')
    .delete()
    .eq('cv_id', cvId)

  if (repoError) throw new Error(repoError.message)

  const { error } = await supabase
    .from('cvs')
    .delete()
    .eq('user_id', userId)
    .eq('id', cvId)

  if (error) throw new Error(error.message)
}

export async function addRepository(userId: string, cvId: string, input: AddRepositoryInput): Promise<CVRepository> {
  const cv = await getCV(userId, cvId)
  if (!cv) throw new Error('CV not found')

  const parsed = extractRepoFromUrl(input.repo_url)
  if (!parsed) throw new Error('Invalid GitHub repository URL')

  let repoData
  try {
    repoData = await fetchRepositoryWithReadme(parsed.owner, parsed.repo)
  } catch (error) {
    if (error instanceof GitHubError) {
      throw new Error(error.message)
    }
    throw new Error('Failed to fetch repository')
  }

  const readmeSkills = extractSkillsFromReadme(repoData.readme_content)
  const repoSkills = extractSkillsFromLanguage(repoData.language, repoData.topics)
  const extractedSkills = mergeSkills(readmeSkills, repoSkills)

  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('cv_repositories')
    .insert({
      cv_id: cvId,
      repo_name: repoData.full_name,
      repo_url: repoData.html_url,
      description: repoData.description,
      language: repoData.language,
      stars: repoData.stargazers_count,
      topics: repoData.topics,
      readme_content: repoData.readme_content || null,
      extracted_skills: extractedSkills,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)

  const currentSkills = cv.skills || []
  const combined = [...currentSkills, ...extractedSkills]
  const newSkills = Array.from(new Set(combined))
  
  await supabase
    .from('cvs')
    .update({ skills: newSkills, updated_at: new Date().toISOString() })
    .eq('id', cvId)

  return data
}

export async function removeRepository(userId: string, cvId: string, repoId: string): Promise<void> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('cv_repositories')
    .delete()
    .eq('id', repoId)
    .eq('cv_id', cvId)

  if (error) throw new Error(error.message)
}

export async function removeSkill(userId: string, cvId: string, skillToRemove: string): Promise<CV> {
  const cv = await getCV(userId, cvId)
  if (!cv) throw new Error('CV not found')

  const newSkills = (cv.skills || []).filter(s => s !== skillToRemove)
  
  return updateCV(userId, cvId, { skills: newSkills })
}