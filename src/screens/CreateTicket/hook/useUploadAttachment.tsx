import { useState } from "react";
import { defaultUrl } from "../../../util/fetch";
import { useSelector } from "react-redux";
import { State } from "../../../store/app";
import { getUserData } from "../../../util/customers";

interface UploadResponse {
  success: boolean;
  message: string;
  data?: any;
}

const useUploadAttachment = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userData = useSelector((state: State) => state.user);

  const uploadAttachment = async (
    ticketId: number,
    fileUri: string,
    type: string
  ): Promise<UploadResponse> => {
    if (!userData || userData.status !== "fulfilled")
      return {} as UploadResponse;
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      const user = await getUserData();

      formData.append("clientId", userData?.userId);
      formData.append("ticketId", ticketId.toString());
      formData.append("uploadBy", userData?.name);
      formData.append("operatorId", user?.agentId);

      const file = {
        uri: fileUri,
        name: fileUri.split("/").pop() || "attachment.jpg",
        type,
      };

      formData.append("file", file as any);
      console.log("formData", formData);
      const response = await fetch(
        `${defaultUrl}/api/blingTicketsAttachments`,
        {
          method: "POST",
          body: formData,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const responseData = await response.json();
      console.log("responseData", responseData);
      if (!response.ok) {
        throw new Error(responseData.message || "Upload failed");
      }

      return {
        success: true,
        message: "File uploaded successfully",
        data: responseData,
      };
    } catch (err: any) {
      setError(err.message || "An error occurred");
      return { success: false, message: err.message || "Upload failed" };
    } finally {
      setLoading(false);
    }
  };

  return { uploadAttachment, loading, error };
};

export default useUploadAttachment;
