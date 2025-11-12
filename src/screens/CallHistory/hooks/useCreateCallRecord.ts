import { useCallback } from 'react';
import { Linking, Alert } from 'react-native';
import axios from 'axios';
import { LocalStorage } from '../../../util/LocalStorage';
import { defaultUrl } from '../../../util/fetch';

type Params = {
    contact: any;
    userData: any;
    crmDetails?: any;
    crmSummaryData?: any;
    onCallRecordCreated?: () => void;
    onRefreshRequest?: () => void;
};

export function useCreateCallRecord({
    contact,
    userData,
    crmDetails,
    crmSummaryData,
    onCallRecordCreated,
    onRefreshRequest,
}: Params) {

    const createCallRecordAndDial = useCallback(async () => {

        const phoneNumber = contact?.customerNumber;
        const name = contact?.customerName || 'Unknown Name';

        try {
            const operatorName = userData?.name || 'Unknown Operator';
            const newConferenceId = `clicked_${Date.now()}_${Math.random()
                .toString(36)
                .substr(2, 9)}`;
            const startTime = new Date().toISOString();

            const callRecordPayload = {
                clientId:
                    contact?.clientId || userData?.clientId || userData?.client?.id,
                customerNumber: phoneNumber,
                toNumber: contact?.toNumber || userData?.client?.phoneNumber,
                operatorName,
                recordUrl: null,
                callType: 'OUTBOUND',
                customerName: name,
                startTime,
                endTime: '',
                conferenceId: newConferenceId,
                operatorId: contact?.operatorId || userData?.agentId,
                notes: '',
                crmId: crmDetails?.id ?? crmSummaryData?.data?.crm?.id,
                addedByClick: true,
            };

            const storageKey = `call_record_${newConferenceId}`;
            await LocalStorage.setItem(storageKey, callRecordPayload);
            console.log("callRecordPayload", callRecordPayload);

            try {
                await axios.post(
                    `${defaultUrl}/mobile-ph/call-records`,
                    callRecordPayload,
                    {
                        headers: { 'Content-Type': 'application/json' },
                    }
                );
                console.log('Call record created successfully');

                if (onRefreshRequest) {
                    onRefreshRequest();
                }
                if (onCallRecordCreated) {
                    setTimeout(() => {
                        onCallRecordCreated();
                    }, 500);
                }
            } catch (apiError) {
                console.error('Error creating call record via API:', apiError);
            }
        } catch (error) {
            console.error('Error creating call record:', error);
        }
        const url = `tel:${phoneNumber}`;
        Linking.openURL(url).catch((err: Error) => {
            Alert.alert('Error', 'Unable to open dial pad');
            console.error('Dial pad error:', err);
        });
    }, [contact, crmDetails?.id, onCallRecordCreated, onRefreshRequest, userData]);

    return createCallRecordAndDial;
}
