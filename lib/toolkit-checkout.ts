export type ToolkitCheckout = { ready: boolean; oneTime: string | null; monthly: string | null };

function paymentLink(value?: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    // Live Stripe Payment Links only. Never render an arbitrary checkout host,
    // credential-bearing URL, or a test-mode link as a public paid purchase.
    if (url.protocol !== "https:" || url.hostname !== "buy.stripe.com" || url.port || url.username || url.password || url.search || url.hash) return null;
    return /^\/[A-Za-z0-9]+$/.test(url.pathname) ? url.href : null;
  } catch { return null; }
}

export function toolkitCheckout(env: Record<string, string | undefined>): ToolkitCheckout {
  const oneTime = paymentLink(env.TOOLKIT_STRIPE_ONE_TIME_URL);
  const monthly = paymentLink(env.TOOLKIT_STRIPE_MONTHLY_URL);
  // This switch is an owner's deployment setting, not a license check. Protected
  // fulfillment must be connected and tested separately before enabling sales.
  const ready = env.TOOLKIT_PAYMENTS_ENABLED === "true" && env.TOOLKIT_DELIVERY_READY === "true" && Boolean(oneTime && monthly);
  return { ready, oneTime: ready ? oneTime : null, monthly: ready ? monthly : null };
}
