'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { JobForm } from '@/components/job-form'
import type { Job } from '@/lib/types'

export default function EditJobPage() {
  const { id } = useParams<{ id: string }>()
  const [job, setJob] = useState<Job | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase.from('jobs').select('*').eq('id', id).single()
      setJob(data)
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) return <p className="text-muted-foreground">Loading...</p>
  if (!job) return <p className="text-destructive">Job not found</p>

  return <JobForm job={job} />
}
