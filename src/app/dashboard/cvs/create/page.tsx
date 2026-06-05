'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RepositoryInput } from '@/components/cv/RepositoryInput'
import { SkillManager } from '@/components/cv/SkillManager'
import { useToast } from '@/components/ui/toast'
import { Loader2, ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'

export default function CreateCVPage() {
  const router = useRouter()
  const { toast } = useToast()

  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [creating, setCreating] = useState(false)
  const [cvId, setCvId] = useState<string | null>(null)
  const [repos, setRepos] = useState<{ id: string; repo_name: string; extracted_skills: string[] }[]>([])

  const handleCreate = async () => {
    if (!title.trim()) {
      toast({ title: 'Title is required', variant: 'error' })
      return
    }
    setCreating(true)
    try {
      const res = await fetch('/api/cvs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, summary, skills }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create CV')

      setCvId(data.cv.id)
      toast({ title: 'CV created successfully', variant: 'success' })
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create CV',
        variant: 'error',
      })
    } finally {
      setCreating(false)
    }
  }

  const handleViewCV = () => {
    if (cvId) router.push(`/dashboard/cvs/${cvId}`)
  }

  const handleRepoAdded = (repo: { id: string; repo_name: string; extracted_skills: string[] }) => {
    setRepos((prev) => [...prev, repo])
    const newSkills = (repo.extracted_skills || []).filter(
      (s: string) => !skills.includes(s)
    )
    if (newSkills.length > 0) {
      setSkills((prev) => [...prev, ...newSkills])
    }
  }

  if (cvId) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardContent className="py-12 text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100">
              <Save className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold">CV Created Successfully</h2>
            <p className="text-muted-foreground">
              Your CV has been created. You can now add repositories, edit skills, and manage it further.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Button onClick={handleViewCV}>
                View CV
              </Button>
              <Link href="/dashboard">
                <Button variant="outline">Back to Dashboard</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {cvId && (
          <Card>
            <CardHeader>
              <CardTitle>Add Repositories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <RepositoryInput cvId={cvId} onRepositoryAdded={handleRepoAdded} />
              {repos.length > 0 && (
                <div className="text-sm text-muted-foreground">
                  {repos.length} repository(ies) added
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Create New CV</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium" htmlFor="title">CV Title</label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Full-Stack Developer CV"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium" htmlFor="summary">Summary (optional)</label>
            <Textarea
              id="summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="A brief professional summary..."
              className="mt-1"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skills</CardTitle>
        </CardHeader>
        <CardContent>
          <SkillManager skills={skills} onSkillsChange={setSkills} />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleCreate} disabled={creating || !title.trim()} size="lg">
          {creating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          {creating ? 'Creating...' : 'Create CV'}
        </Button>
      </div>
    </div>
  )
}