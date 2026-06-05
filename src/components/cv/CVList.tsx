import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, FileText, ArrowRight } from 'lucide-react'

interface CVListItem {
  id: string
  title: string
  summary: string | null
  skills: string[]
  cv_repositories?: unknown[]
  created_at: string
}

interface CVListProps {
  cvs: CVListItem[]
  emptyMessage?: string
  showCreateButton?: boolean
}

export function CVList({ cvs, emptyMessage, showCreateButton = true }: CVListProps) {
  if (cvs.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No CVs yet</h3>
          <p className="text-muted-foreground text-center mb-4 max-w-sm">
            {emptyMessage || 'Create your first CV to get started building your professional resume'}
          </p>
          {showCreateButton && (
            <Link href="/dashboard/cvs/create">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First CV
              </Button>
            </Link>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {cvs.map((cv) => {
        const repoCount = cv.cv_repositories?.length || 0
        const skillCount = cv.skills?.length || 0
        return (
          <Link key={cv.id} href={`/dashboard/cvs/${cv.id}`}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardHeader>
                <CardTitle className="line-clamp-1">{cv.title || 'Untitled'}</CardTitle>
                <CardDescription>
                  {repoCount} repositories · {skillCount} skills
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {cv.summary || 'No summary yet'}
                </p>
                <div className="mt-4 flex items-center text-sm text-primary">
                  View CV <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </CardContent>
            </Card>
          </Link>
        )
      })}
    </div>
  )
}