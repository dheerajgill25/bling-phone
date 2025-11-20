import { useCallback } from 'react';
import { Linking, Alert } from 'react-native';
import axios from 'axios';
import { LocalStorage } from '../../../util/LocalStorage';
import { defaultUrl } from '../../../util/fetch';
import { useSelector } from 'react-redux';
import { State } from '../../../store/app';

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
    const SwitchPhoneNumber = useSelector(
        (state: State) => state.callHistory.phoneNumber
    );

    const createCallRecordAndDial = useCallback(
        async ({
            overrideContact,
            overrideCrmDetails,
        }: {
            overrideContact?: any;
            overrideCrmDetails?: any;
        } = {}) => {

            const currentCrm = overrideCrmDetails || crmDetails;
            const phoneNumber = overrideContact?.customerNumber || contact?.customerNumber || contact?.phone || currentCrm?.phone;
            const name = contact?.customerName || contact?.name || overrideContact?.customerName || currentCrm?.fullName || 'Unknown Name';

            try {
                const operatorName = userData?.name || 'Unknown Operator';
                const newConferenceId = `clicked_${Date.now()}_${Math.random()
                    .toString(36)
                    .substr(2, 9)}`;
                const startTime = new Date().toISOString();
                const callRecordPayload = {
                    clientId:
                        contact?.clientId ||
                        userData?.clientId ||
                        userData?.client?.id,
                    customerNumber: phoneNumber,
                    toNumber:
                        SwitchPhoneNumber ||
                        contact?.toNumber ||
                        userData?.client?.phoneNumber,
                    operatorName,
                    recordUrl: null,
                    callType: 'OUTBOUND',
                    customerName: name,
                    startTime,
                    endTime: '',
                    conferenceId: newConferenceId,
                    operatorId: contact?.operatorId || userData?.agentId,
                    notes: '',
                    crmId: currentCrm?.id || crmSummaryData?.data?.crm?.id,
                    addedByClick: true,
                };
                const url = `tel:${phoneNumber}`;
                Linking.openURL(url).catch((err: Error) => {
                    Alert.alert('Error', 'Unable to open dial pad');
                    console.error('Dial pad error:', err);
                });
                const storageKey = `call_record_${newConferenceId}`;
                await LocalStorage.setItem(storageKey, { ...callRecordPayload, addedByClick: true });
                console.log('callRecordPayload', callRecordPayload);
                setTimeout(() => onCallRecordCreated?.(), 100);

                // try {
                //     await axios.post(`${defaultUrl}/mobile-ph/call-records`, callRecordPayload, {
                //         headers: { 'Content-Type': 'application/json' },
                //     });
                //     console.log('Call record created successfully');

                //     onRefreshRequest?.();
                // } catch (apiError) {
                //     console.error('Error creating call record via API:', apiError);
                // }
            } catch (error) {
                console.error('Error creating call record:', error);
            }


        },
        [contact, crmDetails, crmSummaryData, onCallRecordCreated, onRefreshRequest, userData]
    );

    return createCallRecordAndDial;
}