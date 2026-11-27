export interface NewsletterSubscriptionResult {
  email: string;
  subscribedAt: string;
  status: 'subscribed' | 'already_subscribed';
  deliverySchedule: string;
}

const demoSubscribers = new Map<string, string>();

export function subscribeDispatch(email: string): NewsletterSubscriptionResult {
  const normalized = email.trim().toLowerCase();
  const existing = demoSubscribers.get(normalized);

  if (existing) {
    return {
      email: normalized,
      subscribedAt: existing,
      status: 'already_subscribed',
      deliverySchedule: '05:00 UTC daily (demonstration in-memory store)',
    };
  }

  const subscribedAt = new Date().toISOString();
  demoSubscribers.set(normalized, subscribedAt);

  return {
    email: normalized,
    subscribedAt,
    status: 'subscribed',
    deliverySchedule: '05:00 UTC daily (demonstration in-memory store)',
  };
}
