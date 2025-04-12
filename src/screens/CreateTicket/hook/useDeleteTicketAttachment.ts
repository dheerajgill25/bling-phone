import { useState } from "react";
import { defaultUrl } from "../../../util/fetch";
import { useSelector } from "react-redux";
import { State } from "../../../store/app";

interface UseDeleteTicketAttachmentResult {
  isLoading: boolean;
  error: string | null;
  success: boolean;
  deleteTicketAttachment: (
    ticketId: number,
    callback: (success: boolean) => void
  ) => void;
}

const useDeleteTicketAttachment = (): UseDeleteTicketAttachmentResult => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const userData = useSelector((state: State) => state.user);

  const deleteTicketAttachment = async (
    ticketId: number,
    callback: (success: boolean) => void
  ) => {
    if (!userData || userData.status !== "fulfilled") return;
    const formdata = new FormData();
    formdata.append("clientId", userData?.userId);
    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch(
        `${defaultUrl}/api/blingTicketsAttachments/${ticketId}`,
        {
          method: "DELETE",
          body: formdata,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete ticket attachment");
      }
      if (response && response.status == 200) {
        callback(true);
      } else {
        callback(false);
      }
      setSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return { isLoading, error, success, deleteTicketAttachment };
};

export default useDeleteTicketAttachment;
