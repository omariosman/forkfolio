import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/api'
import { getCVs, createCV } from '@/services/cv.service'
import { logger } from '@/lib/logger'
import { z } from 'zod'

const createCVSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  summary: z.string().optional(),
  skills: z.array(z.string()).optional(),
})

export async function GET(request: NextRequest) {
  try {
    const user = await getUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const cvs = await getCVs(user.id)

    return NextResponse.json({ cvs })
  } catch (error) {
    logger.error('Failed to fetch CVs', { error })
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch CVs' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const parsed = createCVSchema.safeParse(body)
    
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map(i => i.message).join(', ') },
        { status: 400 }
      )
    }

    const cv = await createCV(user.id, parsed.data)

    logger.info('CV created', { cvId: cv.id, userId: user.id })

    return NextResponse.json({ cv }, { status: 201 })
  } catch (error) {
    logger.error('Failed to create CV', { error })
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create CV' },
      { status: 500 }
    )
  }
}