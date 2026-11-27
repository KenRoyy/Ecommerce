const copFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
});

export function formatCop(value: number): string {
  return copFormatter.format(value);
}
