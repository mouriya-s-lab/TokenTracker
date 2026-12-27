/**
 * Distinguishes local CLI / NPX / embedded-app usage (loopback) from a public deployment hostname.
 * Used for default route (dashboard vs landing) and Home link targets.
 */
function isPrivateOrNetBirdIpv4(hostname: string): boolean {
  const parts = hostname.split(".");
  if (parts.length !== 4) return false;
  const nums = parts.map((part) => (/^\d{1,3}$/.test(part) ? Number(part) : NaN));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  return (
    (nums[0] === 100 && nums[1] >= 64 && nums[1] <= 127) ||
    (nums[0] === 192 && nums[1] === 168) ||
    nums[0] === 10 ||
    (nums[0] === 172 && nums[1] >= 16 && nums[1] <= 31)
  );
}

export function isLocalDashboardHost(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof (window as Window & { __TOKENTRACKER_RUNTIME_CONFIG__?: unknown }).__TOKENTRACKER_RUNTIME_CONFIG__ !== "undefined") {
    return true;
  }
  const h = window.location?.hostname || "";
  return (
    h === "localhost" ||
    h === "127.0.0.1" ||
    h === "::1" ||
    h === "[::1]" ||
    h.endsWith(".mouriya.lan") ||
    h.endsWith(".hb.lan") ||
    h.endsWith(".int.237575.xyz") ||
    isPrivateOrNetBirdIpv4(h)
  );
}

/** Path to open the dashboard from marketing: loopback keeps `/` as dashboard; public deploy uses `/dashboard` while `/` stays landing. */
export function getDashboardEntryPath(): string {
  return isLocalDashboardHost() ? "/" : "/dashboard";
}
