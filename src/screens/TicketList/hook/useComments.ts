import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { State } from "../../../store/app";
import { defaultUrl } from "../../../util/fetch";
import { useRoute } from "@react-navigation/native";

const useComments = (type: string) => {
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const userData = useSelector((state: State) => state.user);
  const { params } = useRoute();
  const ticketId = params?.id;

  useEffect(() => {
    fetchComments();
  }, [ticketId, userData, type]);
  const fetchComments = async () => {
    if (!ticketId || !userData || userData.status !== "fulfilled") return;
    try {
      setLoading(true);
      const response = await fetch(
        `${defaultUrl}/api/blingTicketsActivity?clientId=${userData?.userId}&ticketId=${ticketId}&type=${type}`,
        { method: "GET" }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch comments");
      }

      const data = await response.json();
      setComments(data);
    } catch (err: any) {
      if (err.name !== "AbortError") {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return { comments, loading, error, fetchComments };
};

export default useComments;
