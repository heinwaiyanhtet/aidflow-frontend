// useCreateDistribution.ts
import { useState } from "react";

export interface CreateDistributionInput 
{
    township: string;
    aidType: string;
    quantity: number;
    date: string;
}

const API_URL = "http://mg0sockkwksgswsskso8w44o.194.195.90.205.sslip.io/api/distributions"; 

const useCreateDistribution = () => {

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const createDistribution = async (distribution: CreateDistributionInput) => {
      setLoading(true);
      setError(null);
      setSuccess(false);

      try {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(distribution),
        });

        if (!response.ok) {
          throw new Error(`Failed to create distribution. Status: ${response.status}`);
        }

        setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return { createDistribution, loading, error, success };
};

export default useCreateDistribution;
