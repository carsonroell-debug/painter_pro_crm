'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatMoney, statusLabel } from '@/lib/format'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Briefcase, FileText, Receipt, DollarSign } from 'lucide-react'
import { format } from 'date-fns'

interface DashboardData {
  activeJobs: number
  estimatesSent: number
  overdueInvoices: number
  revenueCents: number
  recentActivity: Array<{
    type: 'estimate' | 'job' | 'invoice'
    id: string
    label: string
    status: string
    date: string
  }>
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    const supabase = createClient()

    const [jobsRes, estimatesRes, invoicesRes, paidRes, recentEstimates, recentJobs, recentInvoices] =
      await Promise.all([
        supabase
          .from('jobs')
          .select('id', { count: 'exact', head: true })
          .in('status', ['scheduled', 'in_progress']),
        supabase
          .from('estimates')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'sent'),
        supabase
          .from('invoices')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'unpaid')
          .lt('due_date', new Date().toISOString().split('T')[0]),
        supabase
          .from('invoices')
          .select('total_cents')
          .eq('status', 'paid'),
        supabase
          .from('estimates')
          .select('id, status, created_at, client:clients(name)')
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('jobs')
          .select('id, title, status, created_at')
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('invoices')
          .select('id, status, total_cents, created_at, client:clients(name)')
          .order('created_at', { ascending: false })
          .limit(5),
      ])

    const revenueCents = (paidRes.data ?? []).reduce((sum, inv) => sum + inv.total_cents, 0)

    type ClientJoin = { name: string } | { name: string }[] | null
    function getClientName(client: ClientJoin): string {
      if (!client) return 'Unknown'
      if (Array.isArray(client)) return client[0]?.name ?? 'Unknown'
      return client.name
    }

    const activity = [
      ...(recentEstimates.data ?? []).map((e) => ({
        type: 'estimate' as const,
        id: e.id,
        label: `Estimate for ${getClientName(e.client as ClientJoin)}`,
        status: e.status,
        date: e.created_at,
      })),
      ...(recentJobs.data ?? []).map((j) => ({
        type: 'job' as const,
        id: j.id,
        label: j.title,
        status: j.status,
        date: j.created_at,
      })),
      ...(recentInvoices.data ?? []).map((i) => ({
        type: 'invoice' as const,
        id: i.id,
        label: `Invoice ${formatMoney(i.total_cents)} — ${getClientName(i.client as ClientJoin)}`,
        status: i.status,
        date: i.created_at,
      })),
    ]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10)

    setData({
      activeJobs: jobsRes.count ?? 0,
      estimatesSent: estimatesRes.count ?? 0,
      overdueInvoices: invoicesRes.count ?? 0,
      revenueCents,
      recentActivity: activity,
    })
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">Loading dashboard...</p>
      </div>
    )
  }

  if (!data) return null

  const cards = [
    {
      title: 'Active Jobs',
      value: data.activeJobs,
      icon: Briefcase,
    },
    {
      title: 'Estimates Sent',
      value: data.estimatesSent,
      icon: FileText,
    },
    {
      title: 'Overdue Invoices',
      value: data.overdueInvoices,
      icon: Receipt,
    },
    {
      title: 'Revenue',
      value: formatMoney(data.revenueCents),
      icon: DollarSign,
    },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{card.value}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {data.recentActivity.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              No activity yet. Start by adding a client.
            </p>
          ) : (
            <div className="space-y-3">
              {data.recentActivity.map((item) => (
                <div
                  key={`${item.type}-${item.id}`}
                  className="flex items-center justify-between rounded-md border p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(item.date), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <Badge variant="secondary">{statusLabel(item.status)}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
