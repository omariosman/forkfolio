'use client'

import { useState, useCallback } from 'react'
import { pdf } from '@react-pdf/renderer'
import { Button } from '@/components/ui/button'
import { CVPDFDocument } from '@/components/cv/CVPDFDocument'
import { Loader2, FileDown } from 'lucide-react'
import type { CV } from '@/types'

interface DownloadPDFButtonProps {
  cv: CV
  userName?: string
  userEmail?: string
  variant?: 'default' | 'outline'
  size?: 'default' | 'sm' | 'lg'
  className?: string
}

export function DownloadPDFButton({
  cv,
  userName,
  userEmail,
  variant = 'default',
  size = 'default',
  className,
}: DownloadPDFButtonProps) {
  const [loading, setLoading] = useState(false)

  const handleDownload = useCallback(async () => {
    setLoading(true)
    try {
      const blob = await pdf(
        <CVPDFDocument cv={cv} userName={userName} userEmail={userEmail} />
      ).toBlob()

      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${cv.title.replace(/\s+/g, '_')}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } finally {
      setLoading(false)
    }
  }, [cv, userName, userEmail])

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleDownload}
      disabled={loading}
      className={className}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
      ) : (
        <FileDown className="h-4 w-4 mr-2" />
      )}
      {loading ? 'Generating PDF...' : 'Download PDF'}
    </Button>
  )
}
