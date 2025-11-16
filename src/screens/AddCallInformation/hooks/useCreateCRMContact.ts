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

const createCRMContact = async (formData: FormData) => {
    return await fetch(`${defaultUrl}/crm/details`, {
        method: "POST",
        body: formData,
    });
};

export const useCreateCRMContact = () => {
    return useMutation({
        mutationFn: createCRMContact,
    });
};