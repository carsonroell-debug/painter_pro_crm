export interface Client {
  id: string
  user_id: string
  name: string
  email: string | null
  phone: string | null
  address: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Estimate {
  id: string
  user_id: string
  client_id: string
  status: 'draft' | 'sent' | 'accepted' | 'declined'
  tax_rate: number
  subtotal_cents: number
  tax_cents: number
  total_cents: number
  notes: string | null
  created_at: string
  updated_at: string
  client?: Client
  items?: EstimateItem[]
}

export interface EstimateItem {
  id: string
  estimate_id: string
  description: string
  quantity: number
  unit_price_cents: number
  total_cents: number
  created_at: string
}

export interface Job {
  id: string
  user_id: string
  client_id: string
  estimate_id: string | null
  title: string
  status: 'scheduled' | 'in_progress' | 'done'
  start_date: string | null
  end_date: string | null
  notes: string | null
  created_at: string
  updated_at: string
  client?: Client
}

export interface Invoice {
  id: string
  user_id: string
  client_id: string
  job_id: string | null
  status: 'unpaid' | 'paid'
  total_cents: number
  due_date: string | null
  paid_at: string | null
  notes: string | null
  created_at: string
  updated_at: string
  client?: Client
  job?: Job
}
