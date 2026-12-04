import { useCallback, useEffect, useState } from "react";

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

const apiUrl = import.meta.env.VITE_API_URL;
const API_URL = `${apiUrl}/distributions`;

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
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const fetchDistributions = async () => {
      try {
        setLoading(true);
        setError(null);
        const query = new URLSearchParams({
          ...(search ? { search } : {}),
          sortBy,
          order,
          page: String(page),
          limit: String(limit),
        });

        const response = await fetch(`${API_URL}?${query.toString()}`, {
          signal: controller.signal,
        });
        if (!response.ok)
          throw new Error(`HTTP error! status: ${response.status}`);

        const { data, pagination } = await response.json();
        if (!active) return;
        setDistributions(data);
        setTotal(pagination.total);
      } catch (err: unknown) {
        if (!active || controller.signal.aborted) return;
        setDistributions([]);
        setTotal(0);
        setError(
          err instanceof Error ? err.message : "Could not load distributions.",
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDistributions();
    return () => {
      active = false;
      controller.abort();
    };
  }, [search, sortBy, order, page, limit, revision]);

  return { distributions, total, loading, error, reload };
};

export default useDistributions;
