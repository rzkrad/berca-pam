import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'tps' | 'ps' | 'sd' | 'admin';
export type DecisionStatus = 'acquire_invest' | 'selective' | 'opportunistic' | 'reject';

export interface Product {
  id: string;
  name: string;
  description: string | null;
  vendor_name: string | null;
  category: string | null;
  avg_tps_score: number | null;
  avg_ps_score: number | null;
  avg_sales_score: number | null;
  weighted_final_score: number | null;
  decision_status: DecisionStatus | null;
  is_active: boolean;
  created_at: string;
}

export interface TPSEvaluation {
  id: string;
  product_id: string;
  technical_fit: number | null;
  implementation_complexity: number | null;
  learning_effort: number | null;
  principal_support: number | null;
  legal_tkdn: boolean;
  legal_iso: boolean;
  legal_pci_dss: boolean;
  legal_soc2: boolean;
  legal_gdpr: boolean;
  notes: string | null;
}

export interface PSEvaluation {
  id: string;
  product_id: string;
  strategic_alignment: number | null;
  vendor_value: number | null;
  portfolio_synergy: number | null;
  growth_potential: number | null;
  investment_vs_return: number | null;
  notes: string | null;
}

export interface SDEvaluation {
  id: string;
  product_id: string;
  market_demand: number | null;
  strategic_gain: number | null;
  revenue_potential: number | null;
  competitive_position: number | null;
  sales_complexity: number | null;
  notes: string | null;
}
