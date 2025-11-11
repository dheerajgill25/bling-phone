import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { defaultUrl } from "../../../util/fetch";

export interface CreateCRMContactPayload {
    clientId: number;
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    state?: string;
    zipcode?: string;
    website?: string;
    linkedin?: string;
    status?: string;
    notes?: string;
    noteImportant?: boolean;
    review?: string;
    rating?: number;
    tag?: string;
    lastSource?: string;
    lastDate?: number | string;
    combineCrm?: boolean;
    agentCombineCrm?: boolean;
    agentCombineIds?: string | number;
    modifiedById?: number;
    modifiedBy?: string;
    createdDate?: number | string;
}

const BASE_URL = `${defaultUrl}/crm/details`;

const createCRMContact = async (payload: CreateCRMContactPayload) => {
    console.log(payload, "payload")

    const response = await fetch(`${defaultUrl}/crm/details`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    console.log("first", response)
};

export const useCreateCRMContact = () => {
    return useMutation({
        mutationFn: createCRMContact,
    });
};
