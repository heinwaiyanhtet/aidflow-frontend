import { useEffect, useState } from "react";

export interface Distribution {
  id: number;
  date: string;
  township: string;
  aidType: string;
  quantity: number;
}

export interface UseDistributionsParams {
  search?: string;
  sortBy?: string;
  order?: "asc" | "desc";
  page?: number;
  limit?: number;
}

const API_URL = "http://mg0sockkwksgswsskso8w44o.194.195.90.205.sslip.io/api/distributions";

const useDistributions = ({
  search,
  sortBy = "date",
  order = "desc",
  page = 1,
  limit = 10,
}: UseDistributionsParams) => {
  const [distributions, setDistributions] = useState<Distribution[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDistributions = async () => {
      try {
        setLoading(true);
        const query = new URLSearchParams({
          ...(search ? { search } : {}),
          sortBy,
          order,
          page: String(page),
          limit: String(limit),
        });

        const response = await fetch(`${API_URL}?${query.toString()}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const { data, pagination } = await response.json();
        setDistributions(data);
        setTotal(pagination.total);
      } catch (err: any) {
        console.error("Error fetching distributions:", err);
        setError(err.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    fetchDistributions();
  }, [search, sortBy, order, page, limit]);

  return { distributions, total, loading, error };
};

export default useDistributions;
