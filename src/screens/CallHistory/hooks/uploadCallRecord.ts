import { useMutation } from "@tanstack/react-query";
import { defaultUrl } from "../../../util/fetch";

interface UploadCallRecordPayload {
    clientId: number;
    customerNumber: string;
    toNumber: string;
    operatorName: string;
    recordUrl: string;
    callType: string;
    customerName: string;
    startTime: string;
    endTime: string;
    conferenceId?: string;
    operatorId: number;
    notes?: string;
    crmId?: number | string;
}

const uploadCallRecord = async (payload: UploadCallRecordPayload) => {
    try {
        const sanitizeNumber = (num: string) => num.replace(/\+/g, "");
        const body = {
            ...payload,
            customerNumber: sanitizeNumber(payload.customerNumber),
            toNumber: sanitizeNumber(payload.toNumber),
        };
        console.log("body", body);

        const response = await fetch(`${defaultUrl}/mobile-ph/call-records`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
        console.log("response", response);
        if (!response.ok) {
            const errText = await response.text();
            throw new Error(`HTTP ${response.status}: ${errText}`);
        }

        const data = await response;
        console.log("Call record uploaded:", data);
        return data;
    } catch (error: any) {
        console.error("Upload failed:", error.message);
        throw error;
    }
};


export const useUploadCallRecord = () => {
    return useMutation({
        mutationFn: uploadCallRecord,
    });
};
