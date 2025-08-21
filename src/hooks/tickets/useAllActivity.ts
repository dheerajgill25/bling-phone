import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { State } from "../../store/app";
import { defaultUrl } from "../../util/fetch";
import { useRoute, RouteProp } from "@react-navigation/native";

type TRouteParams = {
  TicketDetails: {
    id: string;
  };
};

const useAllActivity = () => {
  const [activities, setActivities] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const userData = useSelector((state: State) => state.user);
  const { params } = useRoute<RouteProp<TRouteParams, "TicketDetails">>();
  const ticketId = params?.id;

  useEffect(() => {
    if (!ticketId || !userData || userData.status !== "fulfilled") return;

    const controller = new AbortController();
    const { signal } = controller;

    const fetchAllActivities = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${defaultUrl}/api/blingTicketsActivity?clientId=${userData?.userId}2&type=activity&ticketId=${ticketId}`,
          { method: "GET", signal }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch ticket status");
        }

        const data = await response.json();
        setActivities(data);
      } catch (err: any) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAllActivities();

    return () => controller.abort();
  }, [ticketId, userData]);

  return { activities, loading, error };
};

export default useAllActivity;
