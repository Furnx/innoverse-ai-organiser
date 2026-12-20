export type HeaderReader = {
  get(name: string): string | null;
};

export function getClientIp(headersLike: HeaderReader): string {
  const forwarded = headersLike.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }

  const realIp = headersLike.get("x-real-ip")?.trim();
  return realIp || "unknown";
}
