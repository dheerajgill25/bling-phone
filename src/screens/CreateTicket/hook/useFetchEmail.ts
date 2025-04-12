import { useState, useEffect } from "react";
import { defaultUrl } from "../../../util/fetch";
import { useSelector } from "react-redux";
import { State } from "../../../store/app";

interface EmailData {
  email: string;
  id: number;
}

const useFetchEmail = () => {
  const [emailData, setEmailData] = useState<EmailData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const userData = useSelector((state: State) => state.user);

  const fetchEmail = async (crmId: number) => {
    try {
      if (!userData || userData.status !== "fulfilled") return;
      const response = await fetch(
        `${defaultUrl}/crm/search/emailById?clientId=${userData?.userId}&crmId=${crmId}`,
        {
          method: "GET",
          headers: {
            Accept: "*/*",
            "User-Agent": "Mozilla/5.0",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log(data.data?.data);

      if (data.status === 200 && data.data?.data) {
        setEmailData(data.data.data);
      } else {
        throw new Error("Invalid response data");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return { emailData, loading, error, fetchEmail };
};

export default useFetchEmail;
