'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import type { Estimate } from '@/lib/types'
import { formatMoney, statusLabel, statusVariant } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Plus, Trash2, Pencil, Briefcase } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'

export default function EstimatesPage() {
  const [estimates, setEstimates] = useState<Estimate[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  useEffect(() => {
    loadEstimates()
  }, [])

  async function loadEstimates() {
    const supabase = createClient()
    const { data } = await supabase
      .from('estimates')
      .select('*, client:clients(name)')
      .order('created_at', { ascending: false })
    setEstimates((data as Estimate[]) ?? [])
    setLoading(false)
  }

  async function handleDelete() {
    if (!deleteId) return
    const supabase = createClient()
    const { error } = await supabase.from('estimates').delete().eq('id', deleteId)
    if (error) {
      toast.error('Failed to delete estimate')
    } else {
      toast.success('Estimate deleted')
      setEstimates((prev) => prev.filter((e) => e.id !== deleteId))
    }
    setDeleteId(null)
  }

  type ClientJoin = { name: string } | { name: string }[] | null
  function getClientName(client: ClientJoin): string {
    if (!client) return 'Unknown'
    if (Array.isArray(client)) return client[0]?.name ?? 'Unknown'
    return client.name
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Estimates</h1>
        <Button asChild>
          <Link href="/estimates/new">
            <Plus className="mr-2 h-4 w-4" />
            New Estimate
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Estimates</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-8 text-center text-muted-foreground">Loading...</p>
          ) : estimates.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              No estimates yet. Create your first estimate.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {estimates.map((est) => (
                  <TableRow key={est.id}>
                    <TableCell className="font-medium">
                      {getClientName(est.client as ClientJoin)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(est.status)}>
                        {statusLabel(est.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {formatMoney(est.total_cents)}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {format(new Date(est.created_at), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {est.status === 'accepted' && (
                          <Button variant="ghost" size="icon" asChild title="Create Job">
                            <Link href={`/jobs/new?from_estimate=${est.id}`}>
                              <Briefcase className="h-4 w-4 text-green-600" />
                            </Link>
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/estimates/${est.id}/edit`}>
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteId(est.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Estimate</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this estimate and its line items.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
