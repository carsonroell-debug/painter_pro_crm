'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { estimateSchema, type EstimateFormValues } from '@/lib/schemas'
import { createClient } from '@/lib/supabase/client'
import { dollarsToCents, centsToDollars, calcEstimateTotals, formatMoney } from '@/lib/format'
import type { Client, Estimate, EstimateItem } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

interface EstimateFormProps {
  estimate?: Estimate
  existingItems?: EstimateItem[]
}

export function EstimateForm({ estimate, existingItems }: EstimateFormProps) {
  const router = useRouter()
  const isEdit = !!estimate
  const [clients, setClients] = useState<Client[]>([])

  const form = useForm<EstimateFormValues>({
    resolver: zodResolver(estimateSchema),
    defaultValues: {
      client_id: estimate?.client_id ?? '',
      status: estimate?.status ?? 'draft',
      tax_rate: estimate ? estimate.tax_rate / 100 : 13,
      notes: estimate?.notes ?? '',
      items: existingItems?.map((item) => ({
        id: item.id,
        description: item.description,
        quantity: item.quantity,
        unit_price: centsToDollars(item.unit_price_cents),
      })) ?? [{ description: '', quantity: 1, unit_price: 0 }],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  })

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase.from('clients').select('*').order('name')
      setClients(data ?? [])
    }
    load()
  }, [])

  const watchItems = form.watch('items')
  const watchTaxRate = form.watch('tax_rate')

  const itemsForCalc = watchItems.map((item) => ({
    quantity: item.quantity || 0,
    unit_price_cents: dollarsToCents(item.unit_price || 0),
  }))
  const totals = calcEstimateTotals(itemsForCalc, (watchTaxRate || 0) * 100)

  async function onSubmit(values: EstimateFormValues) {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const taxRateBp = Math.round(values.tax_rate * 100)
    const items = values.items.map((item) => ({
      description: item.description,
      quantity: item.quantity,
      unit_price_cents: dollarsToCents(item.unit_price),
      total_cents: item.quantity * dollarsToCents(item.unit_price),
    }))
    const calc = calcEstimateTotals(
      items.map((i) => ({ quantity: i.quantity, unit_price_cents: i.unit_price_cents })),
      taxRateBp
    )

    const estimatePayload = {
      user_id: user.id,
      client_id: values.client_id,
      status: values.status,
      tax_rate: taxRateBp,
      subtotal_cents: calc.subtotalCents,
      tax_cents: calc.taxCents,
      total_cents: calc.totalCents,
      notes: values.notes || null,
    }

    if (isEdit) {
      const { error } = await supabase
        .from('estimates')
        .update(estimatePayload)
        .eq('id', estimate.id)
      if (error) {
        toast.error('Failed to update estimate')
        return
      }
      // Delete old items and re-insert
      await supabase.from('estimate_items').delete().eq('estimate_id', estimate.id)
      const { error: itemErr } = await supabase
        .from('estimate_items')
        .insert(items.map((i) => ({ ...i, estimate_id: estimate.id })))
      if (itemErr) {
        toast.error('Failed to update line items')
        return
      }
      toast.success('Estimate updated')
    } else {
      const { data, error } = await supabase
        .from('estimates')
        .insert(estimatePayload)
        .select('id')
        .single()
      if (error || !data) {
        toast.error('Failed to create estimate')
        return
      }
      const { error: itemErr } = await supabase
        .from('estimate_items')
        .insert(items.map((i) => ({ ...i, estimate_id: data.id })))
      if (itemErr) {
        toast.error('Failed to add line items')
        return
      }
      toast.success('Estimate created')
    }

    router.push('/estimates')
    router.refresh()
  }

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>{isEdit ? 'Edit Estimate' : 'New Estimate'}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="client_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Client *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a client" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {clients.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="sent">Sent</SelectItem>
                        <SelectItem value="accepted">Accepted</SelectItem>
                        <SelectItem value="declined">Declined</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Line Items</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ description: '', quantity: 1, unit_price: 0 })}
                >
                  <Plus className="mr-1 h-4 w-4" />
                  Add Item
                </Button>
              </div>

              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="grid gap-3 rounded-md border p-3 sm:grid-cols-[1fr_80px_100px_40px]"
                >
                  <FormField
                    control={form.control}
                    name={`items.${index}.description`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="sm:hidden">Description</FormLabel>
                        <FormControl>
                          <Input placeholder="Description" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`items.${index}.quantity`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="sm:hidden">Qty</FormLabel>
                        <FormControl>
                          <Input type="number" min={1} placeholder="Qty" value={field.value} onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`items.${index}.unit_price`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="sm:hidden">Price ($)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" min={0} placeholder="Price" value={field.value} onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex items-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => fields.length > 1 && remove(index)}
                      disabled={fields.length <= 1}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <Separator />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="tax_rate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tax Rate (%)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" min={0} max={100} value={field.value} onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="space-y-1 text-right text-sm">
                <p>
                  Subtotal: <strong>{formatMoney(totals.subtotalCents)}</strong>
                </p>
                <p>
                  Tax ({watchTaxRate}%): <strong>{formatMoney(totals.taxCents)}</strong>
                </p>
                <p className="text-lg">
                  Total: <strong>{formatMoney(totals.totalCents)}</strong>
                </p>
              </div>
            </div>

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-2">
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting
                  ? 'Saving...'
                  : isEdit
                    ? 'Update Estimate'
                    : 'Create Estimate'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/estimates')}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
