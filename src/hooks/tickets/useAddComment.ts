import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { appDispatch, State } from "../../store/app";
import { defaultUrl } from "../../util/fetch";
import { showToast } from "../../store/toast";
import { getUserData } from "../../util/customers";
import moment from "moment";
import { useRoute, RouteProp } from "@react-navigation/native";

type TRouteParams = {
  TicketDetails: {
    id: string;
  };
};

const useAddComments = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userData = useSelector((state: State) => state.user);
  const { params } = useRoute<RouteProp<TRouteParams, "TicketDetails">>();
  const ticketId = params?.id;

  const doCreateComments = async (
    comment: string,
    callback: (success: boolean) => void
  ) => {
    if (!userData || userData.status !== "fulfilled") return;
    const user = await getUserData();
    const controller = new AbortController();
    const { signal } = controller;
    try {
      const formdata = new FormData();
      formdata.append("actionById", user?.agentId);
      formdata.append("actionBy", userData?.name);
      formdata.append("clientId", userData?.userId);
      formdata.append("operatorId", user?.agentId);
      formdata.append("type", "comment");
      formdata.append("ticketId", ticketId);
      formdata.append("action", comment);
      setLoading(true);
      const response = await fetch(`${defaultUrl}/api/blingTicketsActivity`, {
        method: "POST",
        body: formdata,
        signal,
      });

      if (!response.ok) {
        throw new Error("Failed to fetch ticket status");
      }

      const data = await response.json();
      if (data) {
        callback(true);
        setLoading(false);
        appDispatch(
          showToast({
            message: "Ticket comment added successfully",
            visible: true,
          })
        );
      } else {
        setLoading(false);
        appDispatch(
          showToast({
            message: "Something went wrong",
            visible: true,
          })
        );
      }
    } catch (err: any) {
      if (err.name !== "AbortError") {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, doCreateComments };
};

export default useAddComments;
