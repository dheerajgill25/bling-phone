import { useState, useEffect, useCallback } from "react";
import { defaultUrl } from "../../../util/fetch";

type UseSearchBlingTicketsParams = {
  clientIds: number | number[];
  searchQuery: string;
};

const useSearchBlingTickets = ({
  clientIds,
  searchQuery,
}: UseSearchBlingTicketsParams) => {
  const [data, setData] = useState(null); // To store the response data
  const [loading, setLoading] = useState(true); // To track loading state
  const [error, setError] = useState(null); // To handle any errors
  const [triggerFetch, setTriggerFetch] = useState(false); // To trigger the fetch manually

  const fetchData = useCallback(async () => {
    const url = `${defaultUrl}/api/blingTickets/search?clientIds=${clientIds}&query=${encodeURIComponent(
      searchQuery
    )}`;

    setLoading(true); // Start loading
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to fetch data");
      }
      const result = await response.json();
      setData(result); // Set the data from the response
    } catch (err: any) {
      setError(err.message); // If there's an error, set the error message
    } finally {
      setLoading(false); // Stop loading
    }
  }, [clientIds, searchQuery]); // Re-run if clientIds or searchQuery changes

  useEffect(() => {
    if (triggerFetch) {
      fetchData();
      setTriggerFetch(false); // Reset trigger after fetching
    }
  }, [triggerFetch, fetchData]);

  const mutateData = () => {
    setTriggerFetch(true); // Trigger the fetch by setting state
  };

  return { data, loading, error, mutateData };
};

export default useSearchBlingTickets;
