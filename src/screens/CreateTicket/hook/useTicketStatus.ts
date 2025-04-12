import React, { useState } from "react";
import { View, Text, Button } from "react-native";
import { defaultUrl } from "../../../util/fetch";
import { useRoute } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { appDispatch, State } from "../../../store/app";
import { getUserData } from "../../../util/customers";
import { showToast } from "../../../store/toast";

type TicketStatusParams = {
  ticketStatus: string;
};

const useTicketStatus = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [responseData, setResponseData] = useState<any>(null);
  const { params } = useRoute();
  const ticketId = params?.id;
  const userData = useSelector((state: State) => state.user);

  const updateTicketStatus = async (params: TicketStatusParams) => {
    if (!userData || userData.status !== "fulfilled") return;
    setLoading(true);
    setError(null);
    const user = await getUserData();
    const { ticketStatus } = params;

    try {
      const response = await fetch(
        `${defaultUrl}/api/blingTickets/${ticketId}/ticketStatus?clientId=${
          userData?.userId
        }&ticketStatus=${ticketStatus}&operatorId=${user?.agentId}&actionById=${
          user?.agentId
        }&actionBy=${encodeURIComponent(user?.name)}`,
        {
          method: "PATCH",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update ticket status");
      }

      const data = await response.json();
      if (data) {
        setLoading(false);
        appDispatch(
          showToast({ message: "Ticket Updated successfully", visible: true })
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
      setResponseData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, responseData, updateTicketStatus };
};
export default useTicketStatus;
