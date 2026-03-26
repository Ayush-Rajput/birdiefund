import { stripe } from '@/lib/stripe';
import { createServiceClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';

export async function POST(request: Request) {
  const body = await request.text();
  const sig = request.headers.get('stripe-signature')!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return NextResponse.json({ error: 'Webhook Error' }, { status: 400 });
  }

  const supabase = await createServiceClient();

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.user_id;
      const planType = session.metadata?.plan_type;

      if (userId && session.subscription) {
        const subscription = (await stripe.subscriptions.retrieve(
          session.subscription as string
        )) as Stripe.Subscription;

        await supabase.from('subscriptions').upsert({
          user_id: userId,
          stripe_subscription_id: subscription.id,
          stripe_customer_id: session.customer as string,
          plan_type: planType || 'monthly',
          status: 'active',
          current_period_start: new Date((subscription.items?.data[0]?.current_period_start || Math.floor(Date.now()/1000)) * 1000).toISOString(),
          current_period_end: new Date((subscription.items?.data[0]?.current_period_end || Math.floor(Date.now()/1000)) * 1000).toISOString(),
        }, { onConflict: 'stripe_subscription_id' });
      }
      break;
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription;
      const status = subscription.status === 'active' ? 'active' :
                     subscription.cancel_at_period_end ? 'cancelled' : 'expired';

      await supabase
        .from('subscriptions')
        .update({
          status,
          current_period_start: new Date((subscription.items?.data[0]?.current_period_start || Math.floor(Date.now()/1000)) * 1000).toISOString(),
          current_period_end: new Date((subscription.items?.data[0]?.current_period_end || Math.floor(Date.now()/1000)) * 1000).toISOString(),
        })
        .eq('stripe_subscription_id', subscription.id);
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      await supabase
        .from('subscriptions')
        .update({ status: 'expired' })
        .eq('stripe_subscription_id', subscription.id);
      break;
    }

    case 'invoice.payment_succeeded': {
      const invoice = event.data.object as any;
      const subscriptionId = invoice.subscription || invoice.subscription_details?.subscription || invoice.parent?.subscription_details?.subscription;
      if (subscriptionId) {
        await supabase
          .from('subscriptions')
          .update({ status: 'active' })
          .eq('stripe_subscription_id', subscriptionId as string);
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
