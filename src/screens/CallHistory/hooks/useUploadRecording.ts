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
        console.log("File received:", file);

        if (!profileData?.clientId) {
            console.warn("Client ID missing in profileData");
            Alert.alert("Error", "Client not found for upload.");
            return;
        }
        try {
            setIsUploading(true);
            console.log("Upload started...");
            const clientId = String(profileData.clientId);
            const ext =
                file.type === "audio/amr" || file.name?.endsWith(".mp3")
                    ? "mp3"
                    : "m4a";
            const contentType =
                file.type || (ext === "mp3" ? "audio/amr" : "audio/mp4");
            const fileName = file.name || `recording_${Date.now()}.${ext}`;
            const keyPath = `${clientId}/call-recordings/${fileName}`;

            console.log("clientId:", clientId);
            console.log("fileName:", fileName);
            console.log("contentType:", contentType);
            console.log("keyPath:", keyPath);

            // Step 1: Request pre-signed upload URL
            const params = new URLSearchParams({
                bucketName: "bling-attachment",
                fileName: keyPath,
                contentType,
            }).toString();

            const apiUrl = `${defaultUrl}/campaign-text/generate-upload-url?${params}`;
            console.log("Requesting presigned URL:", apiUrl);

            const { data } = await axios.get(apiUrl);
            console.log("API Response Data:", data);

            const uploadUrl =
                data?.url ||
                data?.uploadUrl ||
                data?.data?.url ||
                data?.data?.uploadUrl ||
                (typeof data === "string" ? data : null);

            console.log("Extracted Upload URL:", uploadUrl);

            if (!uploadUrl) {
                console.error("Upload Error: No upload URL returned from API!");
                throw new Error("No upload URL returned!");
            }

            // Step 2: Upload file to S3 using pre-signed URL
            console.log("Local file path:", file.uri);
            const filePath = file.uri?.replace("file://", "");
            console.log("Cleaned file path:", filePath);

            const uploadResponse = await RNBlobUtil.fetch(
                "PUT",
                uploadUrl,
                { "Content-Type": contentType },
                RNBlobUtil.wrap(filePath)
            );

            console.log("Upload response info:", uploadResponse.info());

            const status = uploadResponse.info().status;
            console.log("Upload status code:", status);

            if (status < 200 || status >= 300) {
                console.error("Upload failed. S3 responded with:", uploadResponse.text());
                throw new Error(`Upload failed with status ${status}`);
            }

            // Step 3: Mark success and set the correct recordUrl with bucket prefix
            const finalRecordUrl = `bling-attachment/${keyPath}`;
            console.log("File uploaded successfully to S3!");
            console.log("Final recordUrl:", finalRecordUrl);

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
            console.log("Upload process finished.");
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
