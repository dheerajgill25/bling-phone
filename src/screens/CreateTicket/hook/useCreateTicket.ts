import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { appDispatch, State } from "../../../store/app";
import { defaultUrl } from "../../../util/fetch";
import { showToast } from "../../../store/toast";
import { getUserData } from "../../../util/customers";
import moment from "moment";
import { setCreatedTicket, setNewTicketCreated } from "../../../store/ticket";

const useCreateTicket = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userData = useSelector((state: State) => state.user);

  const doCreateTickets = async (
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
      formdata.append("title", request?.title);
      formdata.append("description", `<p>${request?.description}</p>`);
      formdata.append("createdBy", userData?.name);
      formdata.append("priority", request?.priority);
      formdata.append("assignee", request?.assignee);
      formdata.append("assigneeId", request?.assigneeId);
      formdata.append("ticketStatus", "todo");
      formdata.append("dueDate", moment(request?.dueDate).format("YYYY-MM-DD"));
      formdata.append(
        "ticketCategoryIds",
        request?.ticketCategoryIds?.toString()
      );
      formdata.append("crmId", request?.crmId);
      console.log(formdata);
      setLoading(true);
      const response = await fetch(`${defaultUrl}/api/blingTickets`, {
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
          showToast({ message: "Ticket Created successfully", visible: true })
        );
        appDispatch(setCreatedTicket(data.data?.data));
        appDispatch(setNewTicketCreated(true));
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

  return { loading, error, doCreateTickets };
};

export default useCreateTicket;
