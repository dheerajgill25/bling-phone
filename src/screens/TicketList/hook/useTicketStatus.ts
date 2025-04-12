import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { State } from "../../../store/app";
import { defaultUrl } from "../../../util/fetch";

const useBlingTicketStatus = () => {
  const [ticketStatus, setTicketStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userData = useSelector((state: State) => state.user);

  useEffect(() => {
    const fetchTicketStatus = async () => {
      try {
        if (userData && userData.status === "fulfilled") {
          const response = await fetch(
            `${defaultUrl}/api/blingTicketStatus?clientId=${userData.userId}`,
            {
              method: "GET",
            }
          );

          if (!response.ok) {
            throw new Error("Failed to fetch ticket status");
          }

          const data = await response.json();
          setTicketStatus(data);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTicketStatus();
  }, []);

  return { ticketStatus, loading, error };
};

export default useBlingTicketStatus;
