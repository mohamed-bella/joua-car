export function formatPrice(amount: number | null | undefined, currency = "MAD") {
  if (amount === null || amount === undefined) return "Request a quote";
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount)} ${currency}`;
}

export function siteUrl(path = "") {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://jouacar.example").replace(/\/$/, "");
  return `${base}${path.startsWith("/") || !path ? path : `/${path}`}`;
}

export function safeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
