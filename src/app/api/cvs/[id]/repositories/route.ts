import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/api'
import { addRepository, removeRepository } from '@/services/cv.service'
import { logger } from '@/lib/logger'
import { z } from 'zod'

const addRepositorySchema = z.object({
  repo_url: z.string().url('Invalid GitHub URL'),
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const parsed = addRepositorySchema.safeParse(body)
    
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map(i => i.message).join(', ') },
        { status: 400 }
      )
    }

    const repository = await addRepository(user.id, id, parsed.data)

    logger.info('Repository added to CV', { cvId: id, repoId: repository.id })

    return NextResponse.json({ repository }, { status: 201 })
  } catch (error) {
    logger.error('Failed to add repository', { error })
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to add repository' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const { searchParams } = new URL(request.url)
    const repoId = searchParams.get('repoId')

    if (!repoId) {
      return NextResponse.json({ error: 'repoId query parameter is required' }, { status: 400 })
    }

    await removeRepository(user.id, id, repoId)

    logger.info('Repository removed from CV', { cvId: id, repoId })

    return NextResponse.json({ message: 'Repository removed successfully' })
  } catch (error) {
    logger.error('Failed to remove repository', { error })
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to remove repository' },
      { status: 500 }
    )
  }
}