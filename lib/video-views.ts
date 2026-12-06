export function validViewCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function videoViewLabel(value: unknown) {
  return validViewCount(value) ? `${new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value)} ${value === 1 ? "view" : "views"}` : null;
}
