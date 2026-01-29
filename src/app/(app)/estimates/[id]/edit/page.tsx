'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { EstimateForm } from '@/components/estimate-form'
import type { Estimate, EstimateItem } from '@/lib/types'

export default function EditEstimatePage() {
  const { id } = useParams<{ id: string }>()
  const [estimate, setEstimate] = useState<Estimate | null>(null)
  const [items, setItems] = useState<EstimateItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const [estRes, itemsRes] = await Promise.all([
        supabase.from('estimates').select('*').eq('id', id).single(),
        supabase.from('estimate_items').select('*').eq('estimate_id', id),
      ])
      setEstimate(estRes.data)
      setItems(itemsRes.data ?? [])
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) return <p className="text-muted-foreground">Loading...</p>
  if (!estimate) return <p className="text-destructive">Estimate not found</p>

  return <EstimateForm estimate={estimate} existingItems={items} />
}
