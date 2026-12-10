export function splitInstallments(amount: string, count: number) {
  const totalCents = Math.round(Number(amount) * 100);

  if (!Number.isFinite(totalCents) || totalCents <= 0 || count < 1) {
    return null;
  }

  const baseCents = Math.floor(totalCents / count);
  const firstCents = totalCents - baseCents * (count - 1);

  return {
    firstCents,
    restCents: baseCents,
  };
}
