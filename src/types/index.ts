export type UserRole = 'user' | 'admin';

export type SubscriptionStatus = 'active' | 'expired' | 'cancelled' | 'none';
export type SubscriptionPlan = 'monthly' | 'yearly';

export type DrawStatus = 'pending' | 'published';
export type VerificationStatus = 'pending' | 'approved' | 'rejected';
export type PaymentStatus = 'pending' | 'paid';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  role: UserRole;
  charity_id: string | null;
  charity_contribution_pct: number;
  created_at: string;
}

export interface Charity {
  id: string;
  name: string;
  description: string;
  image_url: string;
  website: string;
  category: string;
  is_active: boolean;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  stripe_subscription_id: string;
  stripe_customer_id: string;
  plan_type: SubscriptionPlan;
  status: SubscriptionStatus;
  current_period_start: string;
  current_period_end: string;
  created_at: string;
}

export interface Score {
  id: string;
  user_id: string;
  score: number;
  played_at: string;
  created_at: string;
}

export interface Draw {
  id: string;
  draw_date: string;
  numbers: number[];
  prize_pool: number;
  jackpot_rollover: number;
  status: DrawStatus;
  created_at: string;
}

export interface DrawEntry {
  id: string;
  draw_id: string;
  user_id: string;
  scores: number[];
  created_at: string;
}

export interface Winner {
  id: string;
  draw_id: string;
  user_id: string;
  match_count: number;
  prize_amount: number;
  proof_image_url: string | null;
  verification_status: VerificationStatus;
  payment_status: PaymentStatus;
  created_at: string;
  // Joined fields
  profile?: Profile;
  draw?: Draw;
}

export interface Payment {
  id: string;
  winner_id: string;
  amount: number;
  stripe_payment_id: string | null;
  status: PaymentStatus;
  paid_at: string | null;
  created_at: string;
}

export interface DashboardStats {
  totalUsers: number;
  activeSubscriptions: number;
  totalPrizePool: number;
  totalCharityContributions: number;
  recentDraws: Draw[];
}
