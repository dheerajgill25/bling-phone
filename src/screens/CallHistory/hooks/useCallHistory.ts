import { useCallback, useEffect, useState } from 'react';
import { State } from '../../../store/app';
import { useSelector } from 'react-redux';
import { defaultUrl } from '../../../util/fetch';
import { CallRecordApi } from '../types';
import { LocalStorage } from '../../../util/LocalStorage';

type CallLog = CallRecordApi;

export const useCallHistory = (callType: string = '') => {
    const [data, setData] = useState<CallLog[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const userData = useSelector((state: State) => state.appUser.userData);
    const clientId = userData?.client?.id;

    const fetchCallHistory = useCallback(async () => {
        if (!clientId) return;

        setLoading(true);
        setError(null);

        try {
            // Fetch API data
            const res = await fetch(
                `${defaultUrl}/platform/callRecords/?callType=${callType}&clientId=${clientId}`,
            );
            console.log("res", res);

            if (!res.ok) throw new Error('Failed to fetch call history.');

            const json = await res.json();
            const apiData: CallLog[] = json ?? [];

            // Fetch and merge local storage data
            const allKeys = await LocalStorage.getAllKeys();
            const callRecordKeys = allKeys.filter(key =>
                key.startsWith('call_record_'),
            );

            const localStorageRecords = await LocalStorage.multiGet(callRecordKeys);

            const localRecords: CallLog[] = localStorageRecords
                .map(entry => {
                    if (!entry || !entry[1]) return null;
                    const value = entry[1];

                    try {
                        const parsed =
                            typeof value === 'string' ? JSON.parse(value) : value;

                        if (parsed.addedByClick === true) {
                            return {
                                callType: parsed.callType || 'outgoing_call',
                                checked: parsed.checked || false,
                                clientId: parsed.clientId,
                                conferenceId: parsed.conferenceId,
                                customerName: parsed.customerName,
                                customerNumber: parsed.customerNumber,
                                endTime: parsed.endTime || '',
                                operatorId: parsed.operatorId,
                                recordUrl: parsed.recordUrl || null,
                                startTime: parsed.startTime,
                                toNumber: parsed.toNumber || parsed.customerNumber,
                                cancelled: parsed?.cancelled,
                                notes: parsed?.notes
                            } as CallLog;
                        }

                        return null;
                    } catch (e) {
                        console.error('Error parsing local storage record:', e);
                        return null;
                    }
                })
                .filter((record): record is CallLog => record !== null);

            // Filter out duplicates based on conferenceId
            const apiConferenceIds = new Set(
                apiData.map(item => item.conferenceId),
            );

            const uniqueLocalRecords = localRecords.filter(
                record => !apiConferenceIds.has(record.conferenceId),
            );

            // Merge and sort by startTime (most recent first)
            const combined = [...apiData, ...uniqueLocalRecords].sort((a, b) => {
                const dateA = new Date(a.startTime).getTime();
                const dateB = new Date(b.startTime).getTime();
                return dateB - dateA;
            });

            setData(combined);
        } catch (err: any) {
            setError(err.message || 'Something went wrong.');
            setData([]);
        } finally {
            setLoading(false);
        }
    }, [callType, clientId]);

    useEffect(() => {
        fetchCallHistory();
    }, [fetchCallHistory]);

    return { data, loading, error, refetch: fetchCallHistory };
};
