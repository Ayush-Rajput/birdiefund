import { createClient, createServiceClient } from '@/lib/supabase/server';
import { MATCH_PAYOUTS } from '@/lib/stripe';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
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

    const { drawId } = await request.json();
    const serviceClient = await createServiceClient();

    // Get draw
    const { data: draw } = await serviceClient
      .from('draws')
      .select('*')
      .eq('id', drawId)
      .single();

    if (!draw || draw.status === 'published') {
      return NextResponse.json({ error: 'Draw not found or already published' }, { status: 404 });
    }

    // Get all active subscribers' scores
    const { data: activeSubs } = await serviceClient
      .from('subscriptions')
      .select('user_id')
      .eq('status', 'active');

    const subscriberIds = activeSubs?.map((s) => s.user_id) || [];

    if (subscriberIds.length === 0) {
      // No subscribers, rollover the prize pool
      await serviceClient
        .from('draws')
        .update({ status: 'published', jackpot_rollover: draw.prize_pool })
        .eq('id', drawId);

      return NextResponse.json({ message: 'No subscribers. Prize pool rolled over.', winners: [] });
    }

    // Get each subscriber's last 5 scores
    const winners: { user_id: string; match_count: number; scores: number[] }[] = [];

    for (const userId of subscriberIds) {
      const { data: scores } = await serviceClient
        .from('scores')
        .select('score')
        .eq('user_id', userId)
        .order('played_at', { ascending: false })
        .limit(5);

      const userScores = scores?.map((s) => s.score) || [];

      if (userScores.length === 0) continue;

      // Create draw entry
      await serviceClient.from('draw_entries').upsert({
        draw_id: drawId,
        user_id: userId,
        scores: userScores,
      }, { onConflict: 'draw_id,user_id' });

      // Count matches
      const matchCount = draw.numbers.filter((n: number) => userScores.includes(n)).length;

      if (matchCount >= 3) {
        winners.push({ user_id: userId, match_count: matchCount, scores: userScores });
      }
    }

    // Calculate prizes
    const prizePool = Number(draw.prize_pool);
    let jackpotRollover = 0;

    const matchGroups: Record<number, typeof winners> = { 5: [], 4: [], 3: [] };
    winners.forEach((w) => {
      if (matchGroups[w.match_count]) {
        matchGroups[w.match_count].push(w);
      }
    });

    // Process each match tier
    const winnerRecords = [];

    for (const [matchStr, payout] of Object.entries(MATCH_PAYOUTS)) {
      const matchCount = parseInt(matchStr);
      const group = matchGroups[matchCount] || [];
      const tierPool = prizePool * payout;

      if (group.length === 0) {
        // If jackpot (5-match) has no winners, add to rollover
        if (matchCount === 5) {
          jackpotRollover = tierPool;
        }
        continue;
      }

      const prizePerWinner = tierPool / group.length;

      for (const winner of group) {
        winnerRecords.push({
          draw_id: drawId,
          user_id: winner.user_id,
          match_count: matchCount,
          prize_amount: Math.round(prizePerWinner * 100) / 100,
          verification_status: 'pending',
          payment_status: 'pending',
        });
      }
    }

    // Insert winners
    if (winnerRecords.length > 0) {
      await serviceClient.from('winners').insert(winnerRecords);
    }

    // Update draw as published
    await serviceClient
      .from('draws')
      .update({
        status: 'published',
        jackpot_rollover: jackpotRollover,
      })
      .eq('id', drawId);

    return NextResponse.json({
      message: 'Draw published successfully!',
      winners: winnerRecords,
      jackpotRollover,
    });
  } catch (error: any) {
    console.error('Publish draw error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
