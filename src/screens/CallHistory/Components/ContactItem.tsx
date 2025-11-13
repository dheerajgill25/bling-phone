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
import { format, previousDay } from 'date-fns';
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

function formatUtcIsoToUtcString(isoString: string): string {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return isoString;
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    const hours = String(date.getUTCHours()).padStart(2, '0');
    const minutes = String(date.getUTCMinutes()).padStart(2, '0');
    const seconds = String(date.getUTCSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
    // return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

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
    const [isLoadingCrm, setIsLoadingCrm] = useState(false);
    const SwitchPhoneNumber = useSelector((state: State) => state.callHistory.phoneNumber);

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
                    // console.error('Error fetching CRM summary:', error);
                });
        }
    }, [userData]);


    const fetchCrmDetails = useCallback(async () => {
        setIsLoadingCrm(true);
        try {
            const clientId = contact.clientId || userData?.clientId || userData?.client?.id;
            const phoneNumber =
                contact.customerNumber ?? contact.toNumber ?? '';
            const dataType = '';
            const name = contact.customerName ?? '';
            const blingNumber = SwitchPhoneNumber || contact.toNumber || userData?.client?.phoneNumber;
            const agentCombineCrm = userData?.agentCombineCrm || false
            const agentCombineIds = userData?.agentId || clientId

            if (!clientId || !phoneNumber) {
                setCrmDetails(null);
                setIsLoadingCrm(false);
                return null;
            }

            const response = await auth.getCrmPhoneDetailsProd({
                clientId,
                phone: phoneNumber,
                dataType,
                name,
                blingNumber,
                combineCrm: false,
                agentCombineCrm: agentCombineCrm,
                agentCombineIds: agentCombineIds,
            });
            const crmData =
                response?.crm ||
                response?.data?.crm ||
                response?.data ||
                response ||
                null;
            setCrmDetails(crmData);
            setIsLoadingCrm(false);
            return crmData;
        } catch (error) {
            setCrmDetails(null);
            setIsLoadingCrm(false);
            return null;
        }
    }, [
        contact.clientId,
        contact.customerNumber,
        contact.callType,
        contact.toNumber,
        contact.customerName,
        userData?.clientId,
        SwitchPhoneNumber,
        userData?.client?.phoneNumber,
        buildCrmStorageKey,
    ]);
    const createCallRecordAndDial = useCreateCallRecord({
        contact,
        userData,
        crmSummaryData,
        onCallRecordCreated,
        onRefreshRequest,
    });
    const handlePress = async () => {
        const crmData = await fetchCrmDetails(); // fetch latest CRM
        console.log("crmData", crmData);
        await createCallRecordAndDial(crmData); // ✅ pass latest CRM data
    };

    const checkCallRecordStatus = useCallback(async () => {
        try {
            const storageKey = `call_record_${contact.conferenceId}`;
            const storedRecord = await LocalStorage.getItem(storageKey);

            if (storedRecord) {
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
        ? formatUtcIsoToUtcString(contact.startTime)
        : 'Unknown';

    const showInfoCircleIcon = !!contact.endTime;


    return (
        <Pressable onPress={handlePress}>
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
