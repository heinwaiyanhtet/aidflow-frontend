import { useState } from "react";
import { validateDistribution, type DistributionInput } from "../validation";
export type CreateDistributionInput = DistributionInput;
const API_URL = `${import.meta.env.VITE_API_URL}/distributions`;

export default function useCreateDistribution() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const reset = () => {
    setError(null);
    setSuccess(false);
  };
  const createDistribution = async (
    input: DistributionInput,
  ): Promise<boolean> => {
    reset();
    const invalid = validateDistribution(input);
    if (invalid) {
      setError(invalid);
      return false;
    }
    setLoading(true);
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          township: input.township.trim(),
          aidType: input.aidType.trim(),
          quantity: input.quantity,
          date: input.date,
        }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(
          result?.error ||
            "Could not save this distribution. Please try again.",
        );
      }
      setSuccess(true);
      return true;
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not save this distribution.",
      );
      return false;
    } finally {
      setLoading(false);
    }
  };
  return { createDistribution, loading, error, success, reset };
}
