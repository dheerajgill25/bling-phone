import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { appDispatch, State } from "../../../store/app";
import { defaultUrl } from "../../../util/fetch";
import { showToast } from "../../../store/toast";
import { getUserData } from "../../../util/customers";
import moment from "moment";
import { setCreatedTicket } from "../../../store/ticket";
import { useRoute } from "@react-navigation/native";
import { getAnalytics, logEvent } from '@react-native-firebase/analytics';
import { getApp } from '@react-native-firebase/app';

const useUpdateTicket = () => {
  const analytics = getAnalytics(getApp());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userData = useSelector((state: State) => state.user);
  const { params } = useRoute();
  const ticketId = params?.id;

  const doUpdateTickets = async (
    request: any,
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
      Object.keys(request).forEach((key) => {
        const value = request[key];
        formdata.append(key, key == "description" ? `<p>${value}</p>` : value);
      });

      setLoading(true);
      const response = await fetch(
        `${defaultUrl}/api/blingTickets/${ticketId}`,
        {
          method: "PUT",
          body: formdata,
          signal,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch ticket status");
      }

      const data = await response.json();
      if (data) {
        callback(true);
        setLoading(false);
        await logEvent(analytics, 'ticket_updated', {
          description: "User updated a ticket",
        });
        appDispatch(
          showToast({ message: "Ticket Updated successfully", visible: true })
        );
        appDispatch(setCreatedTicket(data.data?.data));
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

  return { loading, error, doUpdateTickets };
};

export default useUpdateTicket;
