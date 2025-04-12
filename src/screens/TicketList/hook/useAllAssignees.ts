import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { State } from "../../../store/app";
import { defaultUrl } from "../../../util/fetch";
import { getUserData } from "../../../util/customers";
interface IUser {
  email: string;
  status: string;
  createdDate: string;
  business: number[];
  role: string;
  name: string | null;
  agentId: number;
  extension: string | null;
  extensionClientId: string | null;
  callerId: string | null;
  friendlyName: string;
}

const useAllAssignees = () => {
  const [ticketsAssignees, setTicketAssignees] = useState<IUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userData = useSelector((state: State) => state.user);

  useEffect(() => {
    const fetchAllAssignees = async (req: any) => {
      try {
        const selectedUser = await getUserData();

        if (userData && userData.status === "fulfilled") {
          const response = await fetch(
            `${defaultUrl}/platform/user/list/${req.clientId}`,
            {
              method: "GET",
            }
          );

          if (!response.ok) {
            throw new Error("Failed to fetch ticket status");
          }

          const data = await response.json();
          let user: IUser[] = data?.data?.users;
          user?.unshift({
            email: selectedUser?.email,
            status: "Active",
            createdDate: "",
            business: [],
            role: "",
            name: "admin",
            agentId: selectedUser?.agentId,
            extension: null,
            extensionClientId: null,
            callerId: null,
            friendlyName: "",
          });
          setTicketAssignees(
            user?.filter((element) => element.status == "Active")
          );
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (userData && "userId" in userData) {
      fetchAllAssignees({ clientId: userData.userId });
    }
  }, []);
  // console.log(DataView,"kakan")
  return { ticketsAssignees, loading, error };
};

export default useAllAssignees;
