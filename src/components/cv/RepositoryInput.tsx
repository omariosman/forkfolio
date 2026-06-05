'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import { Loader2, Search, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react'

interface RepositoryInputProps {
  cvId: string
  onRepositoryAdded?: (repo: { id: string; repo_name: string; extracted_skills: string[] }) => void
}

export function RepositoryInput({ cvId, onRepositoryAdded }: RepositoryInputProps) {
  const [url, setUrl] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [lastRepo, setLastRepo] = useState<{ name: string; skills: string[] } | null>(null)
  const { toast } = useToast()

  const handleSubmit = async () => {
    if (!url.trim()) return
    setStatus('loading')
    setErrorMsg('')
    setLastRepo(null)

    try {
      const res = await fetch(`/api/cvs/${cvId}/repositories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repo_url: url.trim() })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to add repository')

      const repo = data.repository
      setLastRepo({ name: repo.repo_name, skills: repo.extracted_skills || [] })
      setStatus('success')
      setUrl('')
      onRepositoryAdded?.(repo)
      toast({ title: 'Repository added', variant: 'success' })
    } catch (error) {
      setStatus('error')
      setErrorMsg(error instanceof Error ? error.message : 'Failed to add repository')
    }
  }

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">Add GitHub Repository</label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={url}
            onChange={(e) => { setUrl(e.target.value); if (status === 'error' || status === 'success') setStatus('idle') }}
            placeholder="https://github.com/username/repo"
            className="pl-9"
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSubmit())}
          />
        </div>
        <Button onClick={handleSubmit} disabled={status === 'loading' || !url.trim()}>
          {status === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Add'}
        </Button>
      </div>

      {status === 'loading' && (
        <Card className="bg-muted/50">
          <CardContent className="py-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Fetching repository data and extracting skills...
          </CardContent>
        </Card>
      )}

      {status === 'success' && lastRepo && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="py-3">
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-green-800">{lastRepo.name}</p>
                {lastRepo.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {lastRepo.skills.map((skill) => (
                      <span key={skill} className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
                {lastRepo.skills.length === 0 && (
                  <p className="text-green-600 text-xs mt-1">No skills extracted</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {status === 'error' && (
        <Card className="bg-red-50 border-red-200">
          <CardContent className="py-3 flex items-start gap-2 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </CardContent>
        </Card>
      )}
    </div>
  )
}