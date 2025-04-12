import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { appDispatch, State } from "../../../store/app";
import { defaultUrl } from "../../../util/fetch";
import { showToast } from "../../../store/toast";

const useArchive = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userData = useSelector((state: State) => state.user);

  const doArchiveTickets = async (
    ticketId: number,
    isArchive: boolean,
    callback: (success: boolean) => void
  ) => {
    if (!ticketId || !userData || userData.status !== "fulfilled") return;

    const controller = new AbortController();
    const { signal } = controller;
    try {
      setLoading(true);
      const response = await fetch(
        `${defaultUrl}/api/blingTickets/${ticketId}/archive?isArchive=${isArchive}`,
        { method: "POST", signal }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch ticket status");
      }

      const data = await response.json();
      if (data) {
        callback(true);
        setLoading(false);
        appDispatch(
          showToast({ message: "Ticket Archived successfully", visible: true })
        );
      } else {
        setLoading(false);
        appDispatch(
          showToast({
            message: "Ticket NotArchived or Something went wrong",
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

  return { loading, error, doArchiveTickets };
};

export default useArchive;
