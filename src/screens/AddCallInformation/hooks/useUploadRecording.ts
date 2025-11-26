import { useState } from "react";
import { Alert } from "react-native";
import axios from "axios";
import RNBlobUtil from "react-native-blob-util";
import { defaultUrl } from "../../../util/fetch";

export const useUploadRecording = (profileData: any) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isRecordingUploaded, setIsRecordingUploaded] = useState(false);
  const [recordUrl, setRecordUrl] = useState("");

  const uploadRecording = async (file: any) => {
    if (!profileData?.clientId) {
      console.warn("Client ID missing in profileData");
      Alert.alert("Error", "Client not found for upload.");
      return;
    }
    try {
      setIsUploading(true);
      const clientId = String(profileData.clientId);
      const ext =
        file.type === "audio/mpeg" || file.name?.endsWith(".mp3")
          ? "mp3"
          : "m4a";
      const contentType =
        file.type || (ext === "mp3" ? "audio/mpeg" : "audio/mp4");
      const fileName = `recording_${Date.now()}.${ext}`;
      const keyPath = `${clientId}/call-recordings/${fileName}`;
      const params = new URLSearchParams({
        bucketName: "bling-attachment",
        fileName: keyPath,
        contentType,
      }).toString();

      const apiUrl = `${defaultUrl}/campaign-text/generate-upload-url?${params}`;

      const { data } = await axios.get(apiUrl);
      const uploadUrl =
        data?.url ||
        data?.uploadUrl ||
        data?.data?.url ||
        data?.data?.uploadUrl ||
        (typeof data === "string" ? data : null);

      if (!uploadUrl) {
        console.error("Upload Error: No upload URL returned from API!");
        throw new Error("No upload URL returned!");
      }
      const filePath = file.uri?.replace("file://", "");

      const uploadResponse = await RNBlobUtil.fetch(
        "PUT",
        uploadUrl,
        { "Content-Type": contentType },
        RNBlobUtil.wrap(filePath)
      );

      const status = uploadResponse.info().status;

      if (status < 200 || status >= 300) {
        console.error(
          "Upload failed. S3 responded with:",
          uploadResponse.text()
        );
        throw new Error(`Upload failed with status ${status}`);
      }

      // Step 3: Mark success and set the correct recordUrl with bucket prefix
      const finalRecordUrl = `bling-attachment/${keyPath}`;
      console.log("File uploaded successfully to S3!");
      setIsRecordingUploaded(true);
      setRecordUrl(finalRecordUrl);
    } catch (error: any) {
      console.error("Upload Error:", error?.message || error);
      if (error.response) {
        console.log("Backend Response:", error.response.data);
      }
      setIsRecordingUploaded(false);
      Alert.alert("Upload failed", "Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return {
    uploadRecording,
    isUploading,
    isRecordingUploaded,
    recordUrl,
  };
};
