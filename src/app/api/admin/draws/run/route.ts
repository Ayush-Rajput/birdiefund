import { createClient, createServiceClient } from '@/lib/supabase/server';
import { MATCH_PAYOUTS, PRIZE_POOL_PERCENTAGE } from '@/lib/stripe';
import { NextResponse } from 'next/server';

// Generate 5 random numbers between 1 and 45
function generateDrawNumbers(): number[] {
  const numbers = new Set<number>();
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1);
  }
  return Array.from(numbers).sort((a, b) => a - b);
}

export async function POST() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const serviceClient = await createServiceClient();

    // Calculate prize pool from active subscriptions
    const { data: activeSubs } = await serviceClient
      .from('subscriptions')
      .select('plan_type')
      .eq('status', 'active');

    let monthlyRevenue = 0;
    activeSubs?.forEach((sub) => {
      if (sub.plan_type === 'monthly') monthlyRevenue += 9.99;
      else monthlyRevenue += 99.99 / 12;
    });

    const prizePool = monthlyRevenue * PRIZE_POOL_PERCENTAGE;

    // Get previous jackpot rollover
    const { data: lastDraw } = await serviceClient
      .from('draws')
      .select('jackpot_rollover')
      .order('draw_date', { ascending: false })
      .limit(1)
      .single();

    const jackpotRollover = lastDraw?.jackpot_rollover || 0;

    // Generate draw
    const numbers = generateDrawNumbers();

    const { data: draw, error } = await serviceClient
      .from('draws')
      .insert({
        draw_date: new Date().toISOString().split('T')[0],
        numbers,
        prize_pool: prizePool + Number(jackpotRollover),
        jackpot_rollover: 0,
        status: 'pending',
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ draw });
  } catch (error: any) {
    console.error('Run draw error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
