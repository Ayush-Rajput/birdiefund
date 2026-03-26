import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_123', {
  apiVersion: '2026-03-25.dahlia',
  typescript: true,
});

export const PLANS = {
  monthly: {
    name: 'Monthly',
    price: 9.99,
    priceId: process.env.STRIPE_MONTHLY_PRICE_ID!,
    interval: 'month' as const,
  },
  yearly: {
    name: 'Yearly',
    price: 99.99,
    priceId: process.env.STRIPE_YEARLY_PRICE_ID!,
    interval: 'year' as const,
    savings: '17%',
  },
};

export const PRIZE_POOL_PERCENTAGE = 0.5; // 50% of subscriptions go to prize pool
export const CHARITY_MIN_PERCENTAGE = 10;

export const MATCH_PAYOUTS = {
  5: 0.4, // 40% of prize pool for 5-match (jackpot)
  4: 0.35, // 35% for 4-match
  3: 0.25, // 25% for 3-match
};
