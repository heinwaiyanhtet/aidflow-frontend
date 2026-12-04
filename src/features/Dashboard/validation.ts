export interface DistributionInput {
  township: string;
  aidType: string;
  quantity: number;
  date: string;
}

export function validateDistribution(input: DistributionInput): string | null {
  if (!input.township.trim()) return "Enter a township.";
  if (!input.aidType.trim()) return "Enter an aid type.";
  if (
    !Number.isSafeInteger(input.quantity) ||
    input.quantity <= 0 ||
    input.quantity > 2147483647
  )
    return "Quantity must be a positive whole number no larger than 2,147,483,647.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date))
    return "Choose a valid distribution date.";
  const date = new Date(`${input.date}T00:00:00Z`);
  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== input.date
  )
    return "Choose a valid distribution date.";
  return null;
}
