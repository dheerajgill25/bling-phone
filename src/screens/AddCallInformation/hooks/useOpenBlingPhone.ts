import { useQuery } from "@tanstack/react-query";
import AsyncStorage from "@react-native-async-storage/async-storage";

const fetchCrmPhoneDetails = async ({
    clientId,
    phone,
    name,
    blingNumber,
    dataType = "",
    combineCrm = false,
    agentCombineCrm = false,
    agentCombineIds,
}: {
    clientId: string;
    phone: string;
    name: string;
    blingNumber: string;
    dataType?: string;
    combineCrm?: boolean;
    agentCombineCrm?: boolean;
    agentCombineIds?: string;
}) => {
    try {
        const query = new URLSearchParams({
            phone,
            clientId,
            dataType,
            name,
            blingNumber,
            combineCrm: String(combineCrm),
            agentCombineCrm: String(agentCombineCrm),
            agentCombineIds: agentCombineIds || clientId,
        }).toString();

        const url = `https://www.bling-center.com/crm/phone?${query}`;


        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP error ${res.status}`);

        const data = await res.json();
        if (!data?.data) throw new Error("No CRM data found");

        // console.log("CRM API Response:", data);


        const storageKey = `crm_phone_${phone}_${clientId}`;
        await AsyncStorage.setItem(storageKey, JSON.stringify(data));

        return data;
    } catch (error: any) {
        console.error("CRM Fetch Error:", error.message);

        const storageKey = `crm_phone_${phone}_${clientId}`;
        const cached = await AsyncStorage.getItem(storageKey);
        if (cached) {
            console.log("Loaded CRM data from cache");
            return JSON.parse(cached);
        }

        throw error;
    }
};

export const useCrmPhoneDetails = ({
    clientId,
    phone,
    name,
    blingNumber,
    dataType = "",
    combineCrm = false,
    agentCombineCrm = false,
    agentCombineIds,
    enabled = true,
}: {
    clientId?: string;
    phone?: string;
    name?: string;
    blingNumber?: string;
    dataType?: string;
    combineCrm?: boolean;
    agentCombineCrm?: boolean;
    agentCombineIds?: string;
    enabled?: boolean;
}) => {
    return useQuery({
        queryKey: [
            "crmPhoneDetails",
            clientId,
            phone,
            name,
            blingNumber,
            dataType,
            combineCrm,
            agentCombineCrm,
            agentCombineIds,
        ],
        queryFn: () =>
            fetchCrmPhoneDetails({
                clientId: clientId!,
                phone: phone!,
                name: name!,
                blingNumber: blingNumber!,
                dataType,
                combineCrm,
                agentCombineCrm,
                agentCombineIds,
            }),
        enabled: enabled && !!clientId && !!phone && !!name && !!blingNumber,
        retry: 1,
    });
};
