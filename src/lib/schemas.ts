import { z } from 'zod/v4'

export const clientSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email').or(z.literal('')).optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
})

export type ClientFormValues = z.infer<typeof clientSchema>

export const estimateItemSchema = z.object({
  id: z.string().optional(),
  description: z.string().min(1, 'Description is required'),
  quantity: z.number().int().min(1, 'Minimum 1'),
  unit_price: z.number().min(0, 'Must be positive'),
})

export const estimateSchema = z.object({
  client_id: z.string().min(1, 'Client is required'),
  status: z.enum(['draft', 'sent', 'accepted', 'declined']),
  tax_rate: z.number().min(0).max(100),
  notes: z.string().optional(),
  items: z.array(estimateItemSchema).min(1, 'At least one line item is required'),
})

export type EstimateFormValues = z.infer<typeof estimateSchema>

export const jobSchema = z.object({
  client_id: z.string().min(1, 'Client is required'),
  title: z.string().min(1, 'Title is required'),
  status: z.enum(['scheduled', 'in_progress', 'done']),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  notes: z.string().optional(),
})

export type JobFormValues = z.infer<typeof jobSchema>

export const invoiceSchema = z.object({
  client_id: z.string().min(1, 'Client is required'),
  job_id: z.string().optional(),
  total: z.number().min(0, 'Must be positive'),
  due_date: z.string().optional(),
  status: z.enum(['unpaid', 'paid']),
  notes: z.string().optional(),
})

export type InvoiceFormValues = z.infer<typeof invoiceSchema>
