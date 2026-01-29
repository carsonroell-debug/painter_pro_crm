'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { InvoiceForm } from '@/components/invoice-form'
import type { Invoice } from '@/lib/types'

export default function EditInvoicePage() {
  const { id } = useParams<{ id: string }>()
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase.from('invoices').select('*').eq('id', id).single()
      setInvoice(data)
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) return <p className="text-muted-foreground">Loading...</p>
  if (!invoice) return <p className="text-destructive">Invoice not found</p>

  return <InvoiceForm invoice={invoice} />
}
