import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { State } from "../../../store/app";
import { defaultUrl } from "../../../util/fetch";
import { useRoute } from "@react-navigation/native";

const useAttachments = () => {
  const [attachments, setAttachments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const userData = useSelector((state: State) => state.user);
  const route = useRoute();
  useEffect(() => {
    fetchAttachments(route.params?.id);
  }, [userData]);

  const fetchAttachments = async (ticketId: number) => {
    if (!ticketId || !userData || userData.status !== "fulfilled") return;

    try {
      setLoading(true);
      const response = await fetch(
        `${defaultUrl}/api/blingTicketsAttachments?clientId=${userData?.userId}&ticketId=${ticketId}`,
        { method: "GET" }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch ticket status");
      }

      const data = await response.json();
      setAttachments(data?.data?.data);
    } catch (err: any) {
      if (err.name !== "AbortError") {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };
  return { attachments, loading, error, fetchAttachments };
};

export default useAttachments;
