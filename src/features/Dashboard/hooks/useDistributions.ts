import { useEffect, useState } from "react";

export interface Distribution {
  id: number;
  date: string;
  township: string;
  aidType: string;
  quantity: number;
}

const API_URL = "http://mg0sockkwksgswsskso8w44o.194.195.90.205.sslip.io/api/distributions";

const useDistributions = () => {
    
  const [distributions, setDistributions] = useState<Distribution[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDistributions = async () => {
      try {
        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: Distribution[] = await response.json();
        setDistributions(data);

        
      } catch (err: any) {
        console.error("Error fetching distributions:", err);
        setError(err.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    fetchDistributions();
  }, []);

  return { distributions, loading, error };
};

export default useDistributions;
