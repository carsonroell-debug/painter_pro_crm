'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ClientForm } from '@/components/client-form'
import type { Client } from '@/lib/types'

export default function EditClientPage() {
  const { id } = useParams<{ id: string }>()
  const [client, setClient] = useState<Client | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase.from('clients').select('*').eq('id', id).single()
      setClient(data)
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) return <p className="text-muted-foreground">Loading...</p>
  if (!client) return <p className="text-destructive">Client not found</p>

  return <ClientForm client={client} />
}
