import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DeleteCVButton } from '@/components/cv/DeleteCVButton'
import { DownloadPDFButton } from '@/components/cv/DownloadPDFButton'
import { ArrowLeft, Edit, ExternalLink } from 'lucide-react'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function CVDetailPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    notFound()
  }

  const { data: cv, error } = await supabase
    .from('cvs')
    .select(`
      *,
      cv_repositories(*)
    `)
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !cv) {
    notFound()
  }

  const repoData = cv.cv_repositories || []

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">{cv.title}</h1>
      </div>

      <div className="flex gap-3">
        <Link href={`/dashboard/cvs/${id}/edit`}>
          <Button>
            <Edit className="h-4 w-4 mr-2" />
            Edit CV
          </Button>
        </Link>
        <DownloadPDFButton
          cv={cv}
          userName={user.email}
          userEmail={user.email}
          variant="outline"
        />
      </div>

      {cv.summary && (
        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{cv.summary}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Skills ({cv.skills?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {cv.skills && cv.skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {cv.skills.map((skill: string) => (
                <span
                  key={skill}
                  className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No skills added yet</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Repositories ({repoData.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {repoData.length > 0 ? (
            <div className="space-y-4">
              {repoData.map((repo: {
                id: string
                repo_name: string
                repo_url: string
                description: string | null
                language: string | null
                extracted_skills: string[]
              }) => (
                <div
                  key={repo.id}
                  className="flex items-start justify-between p-4 border rounded-lg"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{repo.repo_name}</h3>
                      {repo.language && (
                        <span className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded">
                          {repo.language}
                        </span>
                      )}
                    </div>
                    {repo.description && (
                      <p className="text-sm text-muted-foreground">{repo.description}</p>
                    )}
                    {repo.extracted_skills && repo.extracted_skills.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {repo.extracted_skills.slice(0, 5).map((skill: string) => (
                          <span
                            key={skill}
                            className="text-xs px-2 py-0.5 bg-secondary rounded"
                          >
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
                  <a
                    href={repo.repo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-sm text-primary hover:underline shrink-0"
                  >
                    <ExternalLink className="h-4 w-4" />
                    View
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No repositories added yet</p>
          )}
        </CardContent>
      </Card>

      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="text-red-600">Danger Zone</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Once you delete a CV, there is no going back. Please be certain.
          </p>
          <DeleteCVButton cvId={cv.id} />
        </CardContent>
      </Card>
    </div>
  )
}