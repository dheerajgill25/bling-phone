import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { appendDialerDataToUser } from "../store/appUser";
import { defaultUrl } from "../util/fetch";

export const useCallDialerAPI = () => {
    const dispatch = useDispatch();

    const callDialerAPI = useCallback(
        async (clientId: string) => {
            try {
                console.log("clientId", clientId);

                const response = await fetch(
                    `${defaultUrl}/platform/extend/client?clientId=${clientId}`
                );
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const dialerData = await response.json();
                dispatch(appendDialerDataToUser(dialerData));
            } catch (err) {
                // console.error("❌ Error calling Dialer API:", err);
            }
        },
        [dispatch]
    );

    return callDialerAPI;
};
