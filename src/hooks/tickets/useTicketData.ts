import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { State } from "../../store/app";
import { defaultUrl } from "../../util/fetch";
import { useRoute, RouteProp } from "@react-navigation/native";

export interface ITicket {
  id: number;
  clientId: number;
  assigneeId: number | null;
  crmId: number | null;
  ticketStatus: string;
  title: string;
  description: string;
  createdBy: string;
  priority: string;
  assignee: string;
  dueDate: string | null;
  startDate: string;
  createdDate: string;
  updatedDate: string;
  createdById: number;
  isArchive: boolean;
  ticketCategoryIds: number[] | null;
  isAiCsTicket: boolean;
  aiCsTicket: boolean;
}

type TRouteParams = {
  TicketDetails: {
    id: number;
  };
};

const useTicketData = () => {
  const [ticketData, setTicketData] = useState<ITicket | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userData = useSelector((state: State) => state.user);
  const route = useRoute<RouteProp<TRouteParams, 'TicketDetails'>>();

  useEffect(() => {
    if (route.params?.id) {
      fetchTicketData(route.params?.id);
    }
  }, [route.params?.id]); // Depend on route.params?.id

  const fetchTicketData = async (ticketId: number) => {
    setLoading(true);
    setError(null);

    try {
      if (userData && userData.status === "fulfilled") {
        const response = await fetch(
          `${defaultUrl}/api/blingTickets/${ticketId}?clientId=${userData.userId}`,
          {
            method: "GET",
            headers: {
              "Cache-Control": "no-cache",
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch ticket data");
        }

        let data = await response.json();

        // Remove any HTML tags in the description if needed
        if (data.description) {
          data.description = data.description.replace(/<[^>]+>/g, "");
        }

        setTicketData(data); // Set the new ticket data
      }
    } catch (err: any) {
      setError(err.message); // Handle any errors
    } finally {
      setLoading(false); // Set loading to false after the fetch attempt
    }
  };

  return { ticketData, loading, error, setTicketData, fetchTicketData };
};

export default useTicketData;
