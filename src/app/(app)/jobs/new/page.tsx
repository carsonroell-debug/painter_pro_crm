'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { JobForm } from '@/components/job-form'
import type { Estimate } from '@/lib/types'

export default function NewJobPage() {
  const searchParams = useSearchParams()
  const estimateId = searchParams.get('from_estimate')
  const [estimate, setEstimate] = useState<Estimate | null>(null)
  const [loading, setLoading] = useState(!!estimateId)

  useEffect(() => {
    if (!estimateId) return
    async function load() {
      const supabase = createClient()
      const { data } = await supabase
        .from('estimates')
        .select('*, client:clients(name)')
        .eq('id', estimateId)
        .single()
      setEstimate(data)
      setLoading(false)
    }
    load()
  }, [estimateId])

  if (loading) return <p className="text-muted-foreground">Loading estimate...</p>

  type ClientJoin = { name: string } | { name: string }[] | null
  const clientName = estimate?.client
    ? Array.isArray(estimate.client)
      ? (estimate.client as { name: string }[])[0]?.name
      : (estimate.client as { name: string }).name
    : undefined

  return (
    <JobForm
      defaultClientId={estimate?.client_id}
      estimateId={estimateId ?? undefined}
      defaultTitle={
        estimate ? `Paint job for ${clientName ?? 'client'}` : undefined
      }
    />
  )
}
