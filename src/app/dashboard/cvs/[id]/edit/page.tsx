'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/toast'
import { ConfirmDialog } from '@/components/ui/dialog'
import { ArrowLeft, Plus, X, Trash2, ExternalLink, Loader2 } from 'lucide-react'

interface Repository {
  id: string
  repo_name: string
  repo_url: string
  description: string | null
  language: string | null
  extracted_skills: string[]
}

interface CVData {
  id: string
  title: string
  summary: string | null
  skills: string[]
  cv_repositories: Repository[]
}

function useCVId() {
  const [cvId, setCvId] = useState<string | null>(null)
  useEffect(() => {
    const parts = window.location.pathname.split('/')
    const id = parts[parts.length - 2]
    setCvId(id)
  }, [])
  return cvId
}

export default function CVEditPage() {
  const router = useRouter()
  const { toast } = useToast()
  const cvId = useCVId()

  const [cv, setCV] = useState<CVData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [newSkill, setNewSkill] = useState('')
  const [newRepoUrl, setNewRepoUrl] = useState('')
  const [addingRepo, setAddingRepo] = useState(false)
  const [deleteRepoId, setDeleteRepoId] = useState<string | null>(null)
  const [deletingRepo, setDeletingRepo] = useState(false)

  useEffect(() => {
    if (!cvId) return

    async function fetchCV() {
      try {
        const res = await fetch(`/api/cvs/${cvId}`)
        if (!res.ok) throw new Error('Failed to fetch CV')
        const data = await res.json()
        setCV(data.cv)
        setTitle(data.cv.title)
        setSummary(data.cv.summary || '')
        setSkills(data.cv.skills || [])
      } catch (error) {
        toast({
          title: 'Error',
          description: error instanceof Error ? error.message : 'Failed to load CV',
          variant: 'error'
        })
        router.push('/dashboard')
      } finally {
        setLoading(false)
      }
    }
    fetchCV()
  }, [cvId, router, toast])

  const handleSave = async () => {
    if (!cvId) return
    setSaving(true)
    try {
      const res = await fetch(`/api/cvs/${cvId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, summary, skills })
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to update CV')
      }
      toast({ title: 'CV updated successfully', variant: 'success' })
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update CV',
        variant: 'error'
      })
    } finally {
      setSaving(false)
    }
  }

  const handleAddSkill = () => {
    const trimmed = newSkill.trim()
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed])
      setNewSkill('')
    }
  }

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill))
  }

  const handleAddRepo = async () => {
    if (!newRepoUrl.trim() || !cvId) return
    setAddingRepo(true)
    try {
      const res = await fetch(`/api/cvs/${cvId}/repositories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repo_url: newRepoUrl })
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to add repository')
      }
      const data = await res.json()
      const newSkills = data.repository.extracted_skills || []
      setCV((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          cv_repositories: [...(prev.cv_repositories || []), data.repository]
        }
      })
      setNewRepoUrl('')
      setSkills(prev => Array.from(new Set([...prev, ...newSkills])))
      toast({ title: 'Repository added', variant: 'success' })
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to add repository',
        variant: 'error'
      })
    } finally {
      setAddingRepo(false)
    }
  }

  const handleDeleteRepo = async () => {
    if (!deleteRepoId || !cvId) return
    setDeletingRepo(true)
    try {
      const res = await fetch(`/api/cvs/${cvId}/repositories?repoId=${deleteRepoId}`, {
        method: 'DELETE'
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to remove repository')
      }
      setCV((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          cv_repositories: (prev.cv_repositories || []).filter(
            (r) => r.id !== deleteRepoId
          )
        }
      })
      toast({ title: 'Repository removed', variant: 'success' })
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to remove repository',
        variant: 'error'
      })
    } finally {
      setDeletingRepo(false)
      setDeleteRepoId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const repositories = cv?.cv_repositories || []

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/dashboard/cvs/${cvId}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Edit CV</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium" htmlFor="title">Title</label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="My Professional CV"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium" htmlFor="summary">Summary</label>
            <Textarea
              id="summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="A brief summary of your background and goals..."
              className="mt-1"
              rows={4}
            />
          </div>
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Save Changes
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Skills</CardTitle>
          <span className="text-sm text-muted-foreground">{skills.length} total</span>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1 px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm"
              >
                {skill}
                <button
                  onClick={() => handleRemoveSkill(skill)}
                  className="hover:text-red-500"
                  type="button"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            {skills.length === 0 && (
              <p className="text-sm text-muted-foreground">No skills added yet. Add skills manually or via repositories.</p>
            )}
          </div>
          <div className="flex gap-2">
            <Input
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Add a skill..."
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
            />
            <Button variant="outline" onClick={handleAddSkill} type="button">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Repositories</CardTitle>
          <span className="text-sm text-muted-foreground">{repositories.length} total</span>
        </CardHeader>
        <CardContent className="space-y-4">
          {repositories.length > 0 ? (
            <div className="space-y-3">
              {repositories.map((repo) => (
                <div
                  key={repo.id}
                  className="flex items-start justify-between p-4 border rounded-lg"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium truncate">{repo.repo_name}</h3>
                      {repo.language && (
                        <span className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded shrink-0">
                          {repo.language}
                        </span>
                      )}
                    </div>
                    {repo.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">{repo.description}</p>
                    )}
                    {repo.extracted_skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {repo.extracted_skills.slice(0, 5).map((skill) => (
                          <span key={skill} className="text-xs px-2 py-0.5 bg-secondary rounded">
                            {skill}
                          </span>
                        ))}
                        {repo.extracted_skills.length > 5 && (
                          <span className="text-xs text-muted-foreground">
                            +{repo.extracted_skills.length - 5} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-4">
                    <a
                      href={repo.repo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 hover:bg-secondary rounded"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button
                      onClick={() => setDeleteRepoId(repo.id)}
                      className="p-2 hover:bg-red-50 text-red-500 rounded"
                      type="button"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No repositories added yet.</p>
          )}
          <div className="flex gap-2">
            <Input
              value={newRepoUrl}
              onChange={(e) => setNewRepoUrl(e.target.value)}
              placeholder="https://github.com/username/repo"
              className="flex-1"
            />
            <Button onClick={handleAddRepo} disabled={addingRepo} type="button">
              {addingRepo ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!deleteRepoId}
        onOpenChange={(open) => !open && setDeleteRepoId(null)}
        title="Remove Repository"
        description="Are you sure you want to remove this repository from your CV?"
        confirmText="Remove"
        onConfirm={handleDeleteRepo}
        variant="destructive"
      />
    </div>
  )
}