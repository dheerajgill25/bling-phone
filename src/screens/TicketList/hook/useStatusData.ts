import { useState, useCallback, useEffect } from "react";
import { useSelector } from "react-redux";
import { State } from "../../../store/app";
import { defaultUrl } from "../../../util/fetch";
interface IStatuses {
  id: number;
  clientId: number;
  title: string;
  description: string;
  sequence: number;
  createdDate: string;
  updatedDate: string;
}
const useBlingTicketStatus = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ticketStatuses, setTicketStatuses] = useState(null);

  const userData = useSelector((state: State) => state.user);

  const getTicketStatuses = useCallback(async () => {
    if (userData && userData.status !== "fulfilled") return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `${defaultUrl}/api/blingTicketStatus?clientId=${userData?.userId}`
      );

      let data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Something went wrong");
      }
      data?.unshift({
        id: 1,
        clientId: 100,
        title: "todo",
        description: null,
        sequence: 0,
        createdDate: new Date(),
        updatedDate: new Date(),
      });

      setTicketStatuses(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userData]);
  useEffect(() => {
    getTicketStatuses();
  }, []);
  return { ticketStatuses, loading, error, getTicketStatuses };
};

export default useBlingTicketStatus;
