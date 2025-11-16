export interface CallRecordApi {
    callType: string;
    checked: boolean;
    clientId: number;
    conferenceId: string;
    customerName: string | null;
    customerNumber: string;
    endTime: string;
    operatorId: number;
    recordUrl: string | null;
    startTime: string;
    toNumber: string;
    cancelled?: boolean;
}
// Contacts model (for dropdown)
export interface Contact {
    id: string;
    name: string;
    imageUrl: string;
    phone?: string;
    label?: string;
}
