import Script from "next/script";

const token = process.env.NEXT_PUBLIC_CLOUDFLARE_ANALYTICS_TOKEN;

/** Cloudflare Web Analytics. It uses no cookies, and loads only when a token is set. */
export function VisitorStatistics() {
  if (!token) return null;
  return (
    <Script
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon={JSON.stringify({ token })}
    />
  );
}
