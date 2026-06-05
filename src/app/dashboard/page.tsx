import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CVList } from '@/components/cv/CVList'
import { Plus } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: cvs } = await supabase
    .from('cvs')
    .select(`
      *,
      cv_repositories(*)
    `)
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Manage your CVs and build professional resumes
          </p>
        </div>
        <Link href="/dashboard/cvs/create">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create New CV
          </Button>
        </Link>
      </div>

      <CVList cvs={cvs || []} />

      <Card>
        <CardHeader>
          <CardTitle>Quick Start</CardTitle>
          <CardDescription>Get started with Forkfolio in minutes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-sm font-bold text-primary">1</span>
            </div>
            <div>
              <h4 className="font-medium">Create a new CV</h4>
              <p className="text-sm text-muted-foreground">
                Click &ldquo;Create New CV&rdquo; to start building your resume
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-sm font-bold text-primary">2</span>
            </div>
            <div>
              <h4 className="font-medium">Add your GitHub repositories</h4>
              <p className="text-sm text-muted-foreground">
                Paste GitHub repo URLs and we&apos;ll extract your skills automatically
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-sm font-bold text-primary">3</span>
            </div>
            <div>
              <h4 className="font-medium">Download your CV</h4>
              <p className="text-sm text-muted-foreground">
                Export your CV in ATS-compatible formats for job applications
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}