export function safeRedirectPath(
  value: string | null | undefined,
  fallback = "/account",
): string {
  if (typeof value !== "string" || value.length === 0) {
    return fallback;
  }

  const path = value.split("#")[0].split("?")[0];
  const isSafePath =
    path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\");

  return isSafePath && path.length > 1 ? path : fallback;
}
