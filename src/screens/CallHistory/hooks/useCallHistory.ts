import { useCallback, useEffect, useState } from 'react';
import { State } from '../../../store/app';
import { useSelector } from 'react-redux';
import { defaultUrl } from '../../../util/fetch';
import { CallRecordApi } from '../types';

// import type { CallRecordApi } from '../localTypes'; // fallback if you use localTypes

export const useCallHistory = (callType: string = '') => {
    const [data, setData] = useState<CallRecordApi[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<null | string>(null);

    const userData = useSelector((state: State) => state.appUser.userData);
    console.log("userData?.client", userData?.client);

    const clientId = userData?.client?.id;


    const fetchCallHistory = useCallback(async () => {
        if (!clientId) return;
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(
                `${defaultUrl}/platform/callRecords/?callType=${callType}&clientId=${clientId}`,
            );
            console.log("res", res);

            if (!res.ok) throw new Error('Failed to fetch call history.');
            const json = await res.json();
            setData(json ?? []);
        } catch (err: any) {
            setError(err.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    }, [callType, clientId]);

    useEffect(() => {
        fetchCallHistory();
    }, [fetchCallHistory]);

    return { data, loading, error, refetch: fetchCallHistory };
};
