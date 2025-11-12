import React, { useCallback, useState, useEffect, memo } from 'react';
import {
    View,
    Text,
    Pressable,
    StyleSheet,
    Image,
    TouchableOpacity,
    Linking,
    Alert,
    GestureResponderEvent,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { AppColor, AppFontFamily } from '../../../theme';
import { StackParamList } from '../../types';
import InfoCircleIcon from '../../../../assets/Svgs/info-circle-svgrepo-com.svg';
import EditCallIcon from '../../../../assets/Svgs/editCallIcon.svg';
import CallStatusModal from './CallStatusModal';
import { format } from 'date-fns';
// Use profile hook instead of reading AsyncStorage directly
import axios from 'axios';
import { LocalStorage } from '../../../util/LocalStorage';
import { defaultUrl } from '../../../util/fetch';
import { CallRecordApi } from '../types';
import AppText from '../../../components/UI/AppText';
import { useSelector } from 'react-redux';
import { State } from '../../../store/app';
import { getCrmSummary } from '../../../util/customers';
import { auth } from '../../../util/auth';
import { useCreateCallRecord } from '../hooks/useCreateCallRecord';

type NavigationProp = NativeStackNavigationProp<StackParamList>;

const ContactItemComponent: React.FC<{
    contact: CallRecordApi;
    onCallRecordCreated?: () => void;
    onRefreshRequest?: () => void;
}> = ({ contact, onCallRecordCreated, onRefreshRequest }) => {
    const navigation = useNavigation<NavigationProp>();
    const userData = useSelector((state: State) => state.appUser.userData);
    const [visible, setVisible] = useState(false);
    const [secvisible, setSecVisible] = useState(false);
    const [callRecordAdded, setCallRecordAdded] = useState(false);
    const [callRecordFilled, setCallRecordFilled] = useState(false);
    const [crmSummaryData, setCrmSummaryData] = useState<any>(null);
    const [crmDetails, setCrmDetails] = useState<any>(null);
    const createCallRecordAndDial = useCreateCallRecord({
        contact,
        userData,
        crmDetails,
        crmSummaryData,
        onCallRecordCreated,
        onRefreshRequest,
    });
    const buildCrmStorageKey = useCallback(
        (phone?: string | number) => {
            const sanitizedPhone = (phone ? String(phone) : '')
                .trim()
                .replace(/\s+/g, '')
                .replace(/\+/g, '');
            const id = contact.clientId ?? userData?.clientId ?? 'unknown';
            return `crm_phone_${sanitizedPhone}_${id}`;
        },
        [contact.clientId, userData?.clientId],
    );

    useEffect(() => {
        if (userData) {
            getCrmSummary(userData)
                .then((response) => {
                    if (response) {
                        setCrmSummaryData(response);

                    }
                })
                .catch((error) => {
                    console.error('Error fetching CRM summary:', error);
                });
        }
    }, [userData]);

    useEffect(() => {
        const fetchCrmDetails = async () => {
            try {
                const clientId = contact.clientId || userData?.clientId || userData?.client?.id;
                const phoneNumber =
                    contact.customerNumber ?? contact.toNumber ?? '';
                const dataType = '';
                const name = contact.customerName ?? '';
                const blingNumber = contact.toNumber || userData?.client?.phoneNumber || '13476869515';

                if (!clientId || !phoneNumber) {
                    setCrmDetails(null);
                    return;
                }

                const response = await auth.getCrmPhoneDetailsProd({
                    clientId,
                    phone: phoneNumber,
                    dataType,
                    name,
                    blingNumber,
                    combineCrm: false,
                    agentCombineCrm: false,
                    agentCombineIds: clientId,
                });

                const crmData =
                    response?.crm ||
                    response?.data?.crm ||
                    response?.data ||
                    response ||
                    null;
                setCrmDetails(crmData);

                const storageKey = buildCrmStorageKey(phoneNumber);
                if (crmData) {
                    await LocalStorage.setItem(storageKey, crmData);
                } else {
                    await LocalStorage.removeItem(storageKey);
                }
            } catch (error) {
                console.error('Error fetching CRM details:', error);
                setCrmDetails(null);
            }
        };

        fetchCrmDetails();
    }, [
        contact.clientId,
        contact.customerNumber,
        contact.callType,
        contact.toNumber,
        contact.customerName,
        userData?.clientId,
        buildCrmStorageKey,
    ]);

    const checkCallRecordStatus = useCallback(async () => {
        try {
            const storageKey = `call_record_${contact.conferenceId}`;
            const storedRecord = await LocalStorage.getItem(storageKey);

            if (storedRecord) {
                // Check if this was added by clicking (has the addedByClick flag)
                const isAddedByClick = storedRecord.addedByClick === true;
                setCallRecordAdded(isAddedByClick);

                const hasNotes = !!(storedRecord.notes && storedRecord.notes.trim());
                const hasEndTime = !!(
                    storedRecord.endTime && storedRecord.endTime.trim()
                );
                const hasRecordUrl = !!storedRecord.recordUrl;
                const isFilled = hasNotes || hasEndTime || hasRecordUrl;
                setCallRecordFilled(isFilled);
            } else {
                // No record in storage means it's from API - show InfoCircleIcon (default)
                setCallRecordAdded(false);
                setCallRecordFilled(false);
            }
        } catch (error) {
            console.error('Error checking call record status:', error);
        }
    }, [contact.conferenceId]);

    useEffect(() => {
        checkCallRecordStatus();
    }, [checkCallRecordStatus]);

    useFocusEffect(
        useCallback(() => {
            setVisible(false);
            checkCallRecordStatus();
        }, [checkCallRecordStatus]),
    );

    const initials = contact.customerName
        ? contact.customerName
            .split(' ')
            .map((n: string) => n.charAt(0))
            .join('')
        : 'UN';

    const typeColor = (type: CallRecordApi['callType']) => {
        switch (type) {
            case 'incoming_call':
                return AppColor.blueRYB;
            case 'outgoing_call':
                return AppColor.greenCall;
            case 'OUTBOUND':
                return AppColor.greenCall;
            default:
                return AppColor.red;
        }
    };
    const directionSymbol = (type: CallRecordApi['callType']) => {
        switch (type) {
            case 'incoming_call':
                return (
                    <Image
                        source={require('../../../../assets/icons/incomingCallIcon.png')}
                        style={styles.dir}
                    />
                );
            case 'outgoing_call':
                return (
                    <Image
                        source={require('../../../../assets/icons/outgoingCallIcon.png')}
                        style={styles.dir}
                    />
                );
            case 'OUTBOUND':
                return (
                    <Image
                        source={require('../../../../assets/icons/outgoingCallIcon.png')}
                        style={styles.dir}
                    />
                );
            case 'Missed_Call':
                return (
                    <Image
                        source={require('../../../../assets/icons/missedCallIcon.png')}
                        style={styles.dir}
                    />
                );
            case 'Missed Call':
            default:
                return (
                    <Image
                        source={require('../../../../assets/icons/missedCallIcon.png')}
                        style={styles.dir}
                    />
                );
        }
    };

    const displayName = contact.customerName
        ? contact.customerName
        : 'Unknown Name';
    const displayNumber = contact.customerNumber
        ? contact.customerNumber
        : 'No Number';

    let formattedStart = contact.startTime
        ? format(new Date(contact.startTime), 'dd MMM yyyy, hh:mm a')
        : 'Unknown';

    const showInfoCircleIcon = !!contact.endTime;

    // const handlePress = useCallback(async () => {
    //     const phoneNumber = contact.customerNumber;
    //     const name = contact.customerName || 'Unknown Name';

    //     try {
    //         const operatorName = userData?.name || 'Unknown Operator';
    //         // Generate a unique conferenceId for the new call record
    //         const newConferenceId = `clicked_${Date.now()}_${Math.random()
    //             .toString(36)
    //             .substr(2, 9)}`;
    //         const startTime = new Date().toISOString();

    //         const callRecordPayload = {
    //             clientId:
    //                 (userData?.clientId as unknown as number) || contact.clientId,
    //             customerNumber: phoneNumber,
    //             toNumber: contact.toNumber,
    //             operatorName: operatorName,
    //             recordUrl: null,
    //             callType: 'OUTBOUND',
    //             customerName: name,
    //             startTime: startTime,
    //             endTime: '',
    //             conferenceId: newConferenceId,
    //             operatorId: contact.operatorId,
    //             notes: '',
    //             crmId:
    //                 crmDetails?.id ??
    //                 crmSummaryData?.data?.crm?.id,
    //             addedByClick: true,
    //         };

    //         const storageKey = `call_record_${newConferenceId}`;
    //         await LocalStorage.setItem(storageKey, callRecordPayload);
    //         console.log(callRecordPayload, 'callRecordPayload');
    //         try {
    //             await axios.post(
    //                 `${defaultUrl}/mobile-ph/call-records`,
    //                 callRecordPayload,
    //                 {
    //                     headers: { 'Content-Type': 'application/json' },
    //                 },
    //             );
    //             console.log('Call record created successfully');

    //             if (onRefreshRequest) {
    //                 onRefreshRequest();
    //             }
    //             if (onCallRecordCreated) {
    //                 // Add a small delay to ensure API has processed the request
    //                 setTimeout(() => {
    //                     onCallRecordCreated();
    //                 }, 500);
    //             }
    //         } catch (apiError) {
    //             console.error('Error creating call record via API:', apiError);
    //         }
    //     } catch (error) {
    //         console.error('Error creating call record:', error);
    //     }
    //     const url = `tel:${phoneNumber}`;
    //     Linking.openURL(url).catch((err: Error) => {
    //         Alert.alert('Error', 'Unable to open dial pad');
    //         console.error('Dial pad error:', err);
    //     });
    // }, [contact, crmDetails?.id, onCallRecordCreated, onRefreshRequest, userData]);

    return (
        <Pressable onPress={createCallRecordAndDial}>
            <View style={styles.item}>
                <View style={styles.contactInfoRow}>
                    <View
                        style={[
                            styles.avatar,
                            { backgroundColor: AppColor.lightSilvertwo },
                        ]}
                    >
                        <AppText variant="contactName" color={AppColor.Charcoal}>
                            {initials}
                        </AppText>
                    </View>

                    <View style={styles.center}>
                        <View style={styles.contactInfo}>
                            <AppText variant="contactName" color={AppColor.Charcoal}>
                                {displayName}
                            </AppText>
                            <AppText
                                variant="contactDetail"
                                style={{ color: AppColor.Charcoal, marginTop: 2 }}
                            >
                                {displayNumber}
                            </AppText>
                        </View>
                        <View style={styles.timeRow}>
                            {directionSymbol(contact.callType)}
                            <AppText
                                variant="contactDetail"
                                color={typeColor(contact.callType)}
                            >
                                {formattedStart}
                            </AppText>
                        </View>
                    </View>
                </View>
                {showInfoCircleIcon ? (
                    <Pressable
                        style={styles.infoButton}
                        onPress={e => {
                            e.stopPropagation();
                            setVisible(false);
                            navigation.navigate('EditCallInfo', { data: contact });
                        }}
                    >
                        <InfoCircleIcon width={20} height={20} />
                    </Pressable>
                ) : (
                    <Pressable
                        style={styles.infoButton}
                        onPress={e => {
                            e.stopPropagation();
                            setVisible(true);
                        }}
                    >
                        <EditCallIcon width={20} height={20} />
                    </Pressable>
                )}
                <CallStatusModal
                    contact={contact}
                    navigation={navigation}
                    visible={visible}
                    setVisible={setVisible}
                    callRecordAdded={callRecordAdded}
                    callRecordFilled={callRecordFilled}
                />
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 18,
        paddingHorizontal: 20,
        backgroundColor: AppColor.ghostWhiteTwo,
        borderRadius: 18,
    },
    contactInfoRow: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
    },
    avatar: {
        width: 37,
        height: 37,
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: AppColor.lightSilvertwo,
    },
    center: {
        flexDirection: 'column',
        gap: 4,
    },
    contactInfo: {
        flexDirection: 'column',
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    dir: {
        width: 15,
        height: 15,
    },
    infoButton: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    infoIcon: {
        width: 20,
        height: 20,
    },
});

// Only re-render when the stable identity or user-visible fields change
const areEqual = (
    prev: Readonly<React.ComponentProps<typeof ContactItemComponent>>,
    next: Readonly<React.ComponentProps<typeof ContactItemComponent>>,
) => {
    const a = prev.contact;
    const b = next.contact;
    return (
        a.conferenceId === b.conferenceId &&
        a.customerName === b.customerName &&
        a.customerNumber === b.customerNumber &&
        a.callType === b.callType &&
        a.startTime === b.startTime &&
        a.endTime === b.endTime &&
        a.recordUrl === b.recordUrl
    );
};

const ContactItem = memo(ContactItemComponent, areEqual);

export default ContactItem;
