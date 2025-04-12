import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { State } from "../../../store/app";
import { defaultUrl } from "../../../util/fetch";
interface ICategory {
  clientId: number;
  createdDate: string;
  description: string;
  id: number;
  isActive: boolean;
  name: string;
  updatedDate: string;
}

const useCategory = () => {
  const [ticketsCategory, setTicketsCategory] = useState<ICategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userData = useSelector((state: State) => state.user);

  useEffect(() => {
    const fetchTicketCategory = async () => {
      try {
        if (userData && userData.status === "fulfilled") {
          const response = await fetch(
            `${defaultUrl}/api/categories?clientId=${userData.userId}`,
            {
              method: "GET",
            }
          );

          if (!response.ok) {
            throw new Error("Failed to fetch ticket status");
          }

          const data = await response.json();
          setTicketsCategory(data);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTicketCategory();
  }, []);

  return { ticketsCategory, loading, error };
};

export default useCategory;
