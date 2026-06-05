import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/api'
import { getCV, updateCV, deleteCV } from '@/services/cv.service'
import { logger } from '@/lib/logger'
import { z } from 'zod'

const updateCVSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  summary: z.string().max(500).optional(),
  skills: z.array(z.string()).optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const cv = await getCV(user.id, id)

    if (!cv) {
      return NextResponse.json({ error: 'CV not found' }, { status: 404 })
    }

    return NextResponse.json({ cv })
  } catch (error) {
    logger.error('Failed to fetch CV', { error })
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch CV' },
      { status: 500 }
    )
  }
}

export async function PUT(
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
    const parsed = updateCVSchema.safeParse(body)
    
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map(i => i.message).join(', ') },
        { status: 400 }
      )
    }

    const cv = await updateCV(user.id, id, parsed.data)

    logger.info('CV updated', { cvId: id, userId: user.id })

    return NextResponse.json({ cv })
  } catch (error) {
    logger.error('Failed to update CV', { error })
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update CV' },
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
    await deleteCV(user.id, id)

    logger.info('CV deleted', { cvId: id, userId: user.id })

    return NextResponse.json({ message: 'CV deleted successfully' })
  } catch (error) {
    logger.error('Failed to delete CV', { error })
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete CV' },
      { status: 500 }
    )
  }
}