import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  ScrollView,
  Image,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DocumentPicker from 'react-native-document-picker';
import Sound from 'react-native-sound';
import Icon from 'react-native-vector-icons/Ionicons';

import AppText from '../../components/UI/AppText';
import AppTextInput from '../../components/UI/AppTextInput';
import AppButton from '../../components/UI/AppButton';
import AppModalDesign from '../../components/AppModalDesign';
import FileRecord from '../../components/FileRecord';

import { useUploadCallRecord } from './hooks/uploadCallRecord';
import { useUploadRecording } from './hooks/useUploadRecording';

import { AppColor } from '../../theme/AppColor';
import { AppFontFamily } from '../../theme/AppFontFamily';
import { LocalStorage } from '../../util/LocalStorage';
import { auth } from '../../util/auth';
import { defaultUrl } from '../../util/fetch';

import RecordFileIcon from '../../../assets/Svgs/recordingFileIcon.svg';
import DeleteIcon from '../../../assets/Svgs/deleteRedIcon.svg';
import { format } from 'date-fns';

interface CallData {
  id?: string;
  customerName?: string;
  customerNumber?: string;
  clientId?: string | number;
  toNumber?: string;
  callType?: string;
  operatorName?: string;
  recordUrl?: string;
  startTime?: string;
  endTime?: string;
  conferenceId?: string;
  operatorId?: string | number;
  notes?: string;
  duration?: number;
}

interface FormData {
  customerName: string;
  customerNumber: string;
  clientId: string | number | undefined;
  toNumber: string;
  callType: string;
  operatorName: string;
  recordUrl: string;
  startTime: string;
  endTime: string;
  conferenceId: string;
  operatorId: string | number;
  notes: string;
  crmId?: number | string;
}

interface FormErrors {
  [key: string]: string;
}

const REQUIRED_FIELDS = [
  'customerNumber',
  'clientId',
  'toNumber',
  'callType',
  'startTime',
  'endTime',
  'conferenceId',
] as const;
const DEFAULT_BLING_NUMBER = '13476869515';

const sanitizePhone = (value?: string | number) =>
  (value ? String(value) : '')
    .trim()
    .replace(/\s+/g, '')
    .replace(/\+/g, '');

const buildCrmStorageKey = (
  phone?: string | number,
  clientId?: string | number
) => {
  const sanitizedPhone = sanitizePhone(phone);
  const id = clientId ?? 'unknown';
  return `crm_phone_${sanitizedPhone}_${id}`;
};
const formatIsoToDisplay = (value: string): string => {
  if (!value) return value;

  try {
    // Parse the ISO string and convert to local time
    const date = new Date(value);

    // Check if date is valid
    if (isNaN(date.getTime())) {
      return value;
    }

    // Format to 'YYYY-MM-DD HH:mm:ss' in local timezone
    return format(date, 'yyyy-MM-dd HH:mm:ss');
  } catch (error) {
    console.log('Error formatting date:', error);
    return value;
  }
};

const EditCallInfo: React.FC = () => {
  const route = useRoute<any>();
  const navigation = useNavigation();
  const { mutate: uploadCallRecord } = useUploadCallRecord();

  const initialData = route.params?.data || {};
  const { uploadRecording } = useUploadRecording(initialData);

  const [localCrmData, setLocalCrmData] = useState<any>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isRecordingUploaded, setIsRecordingUploaded] = useState(false);
  const [recording, setRecording] = useState<any>(null);
  const [crmDetails, setCrmDetails] = useState<any>({});
  const [isPlaying, setIsPlaying] = useState(false);

  const [showNoRecordingModal, setShowNoRecordingModal] = useState(false);
  const [showConfirmSaveModal, setShowConfirmSaveModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showApiErrorModal, setShowApiErrorModal] = useState(false);
  const soundRef = useRef<Sound | null>(null);

  const [formData, setFormData] = useState<FormData>({
    customerName: initialData.customerName || '',
    customerNumber: initialData.customerNumber || '',
    clientId: initialData.clientId || '',
    toNumber: initialData.toNumber || '',
    callType: initialData.callType || '',
    operatorName: initialData.operatorName || '',
    recordUrl: initialData.recordUrl || '',
    startTime: formatIsoToDisplay(initialData.startTime || ''),
    endTime: formatIsoToDisplay(initialData.endTime || ''),
    conferenceId: initialData.conferenceId || '',
    operatorId: initialData.operatorId || '',
    notes: initialData.notes || '',
    crmId: crmDetails?.id,
  });

  const hasExistingRecording = !!initialData?.recordUrl;

  const getFileNameFromUrl = (url: string): string => {
    try {
      const urlWithoutQuery = url.split('?')[0];
      const fileName = urlWithoutQuery.split('/').pop() || 'recording';
      if (fileName.startsWith('call_')) {
        return `Call Recording - ${fileName.replace('call_', '')}`;
      }
      return fileName;
    } catch {
      return 'Call Recording';
    }
  };

  const loadCrmData = async () => {
    try {
      const key = buildCrmStorageKey(
        initialData?.customerNumber ?? initialData?.toNumber,
        initialData?.clientId
      );
      if (!key) return;
      const storedValue = await LocalStorage.getItem(key);
      if (storedValue) {
        setLocalCrmData(storedValue);
        setCrmDetails(storedValue);
      } else {
        console.log('No CRM stored data found');
      }
    } catch (error) {
      console.log('Error loading CRM data:', error);
    }
  };

  const fetchCrmDetails = useCallback(async () => {
    const clientId = formData?.clientId;
    const phoneNumber = formData.toNumber;
    console.log("formData", formData);

    if (!clientId || !phoneNumber) return;

    try {
      const response = await auth.getCrmPhoneDetailsProd({
        clientId,
        phone: phoneNumber,
        dataType: "",
        name: formData.operatorName,
        blingNumber: formData.toNumber || DEFAULT_BLING_NUMBER,
        combineCrm: false,
        agentCombineCrm: false,
        agentCombineIds: clientId,
      });

      const crmData =
        response?.crm ||
        response?.data?.crm ||
        response?.data ||
        response ||
        {};

      setCrmDetails(crmData);

      if (crmData && Object.keys(crmData).length > 0) {
        const key = buildCrmStorageKey(phoneNumber, clientId);
        await LocalStorage.setItem(key, crmData);
      }
    } catch (error) {
      console.error('Error fetching CRM details:', error);
      setCrmDetails({});
    }
  }, [
    formData.clientId,
    formData.customerNumber,
    formData.callType,
    formData.toNumber,
    formData.customerName,
  ]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    let isValid = true;

    REQUIRED_FIELDS.forEach(field => {
      if (!formData[field as keyof FormData]) {
        newErrors[field] = 'Required';
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const toIsoStringIfPossible = (value: string): string => {
    if (!value) return value;

    // If already ISO-like with 'T', return as is
    if (/^\d{4}-\d{2}-\d{2}T/.test(value)) return value;

    // If matches 'YYYY-MM-DD HH:mm' or 'YYYY-MM-DD HH:mm:ss' (local time format)
    const match = value.match(
      /^(\d{4})-(\d{2})-(\d{2})[ ](\d{2}):(\d{2})(?::(\d{2}))?$/
    );
    if (match) {
      const [, y, m, d, hh, mm, ss] = match;
      const sec = ss ?? '00';

      // Create a Date object from local time components
      const localDate = new Date(
        parseInt(y),
        parseInt(m) - 1, // months are 0-indexed
        parseInt(d),
        parseInt(hh),
        parseInt(mm),
        parseInt(sec)
      );

      // Convert to ISO string (which converts to UTC)
      return localDate.toISOString();
    }

    // Fallback: try parsing as date string
    const parsed = Date.parse(value);
    if (!isNaN(parsed)) {
      return new Date(parsed).toISOString();
    }

    return value;
  };




  const getFullRecordingUrl = (url: string): string => {
    if (!url) return '';

    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }

    const cleanPath = url.startsWith('/') ? url.slice(1) : url;
    return `${defaultUrl}/${cleanPath}`;
  };

  const playRecording = async () => {
    let recordUrl = initialData?.recordUrl || formData.recordUrl;

    if (!recordUrl) {
      Alert.alert('Error', 'No recording URL available');
      return;
    }

    if (formData.conferenceId && formData.clientId && !recordUrl.startsWith('http')) {
      try {
        const clientIdString = String(formData.clientId);
        const apiRecordUrl = await auth.getRecording(clientIdString, formData.conferenceId);
        if (apiRecordUrl) {
          recordUrl = apiRecordUrl;
        }
      } catch (error) {
        console.log('Could not fetch recording from API, using provided URL:', error);
      }
    }

    const fullUrl = getFullRecordingUrl(recordUrl);
    console.log('Playing recording from URL:', fullUrl);

    if (!fullUrl) {
      Alert.alert('Error', 'Invalid recording URL');
      return;
    }

    try {
      if (soundRef.current) {
        soundRef.current.stop();
        soundRef.current.release();
        soundRef.current = null;
      }

      Sound.setCategory('Playback');

      const isRemoteUrl = fullUrl.startsWith('http://') || fullUrl.startsWith('https://');
      const soundBase = isRemoteUrl ? '' : Sound.MAIN_BUNDLE;
      const sound = new Sound(fullUrl, soundBase, error => {
        if (error) {
          console.log('Error loading sound:', error);
          console.log('Attempted URL:', fullUrl);

          if (!fullUrl.startsWith('http')) {
            Alert.alert(
              'Error',
              'Could not load audio file. The recording may not be available or the URL is invalid.'
            );
          } else {
            Alert.alert(
              'Error',
              'Could not load audio file. Please check your internet connection or try again later.'
            );
          }
          setIsPlaying(false);
          return;
        }

        console.log('Sound loaded successfully. Duration:', sound.getDuration());

        sound.play(success => {
          if (success) {
            console.log('Successfully finished playing');
            setIsPlaying(false);
          } else {
            console.log('Playback failed due to audio decoding errors');
            Alert.alert('Error', 'Playback failed. The audio file may be corrupted.');
            setIsPlaying(false);
          }
          sound.release();
          soundRef.current = null;
        });

        setIsPlaying(true);
        soundRef.current = sound;
      });
    } catch (error: any) {
      console.log('Error playing audio:', error);
      Alert.alert(
        'Error',
        error?.message || 'Could not play audio file. Please try again.'
      );
      setIsPlaying(false);
    }
  };

  const stopPlayback = () => {
    try {
      if (soundRef.current) {
        soundRef.current.stop();
        soundRef.current.release();
        soundRef.current = null;
        setIsPlaying(false);
      }
    } catch (error) {
      console.log('Error stopping playback:', error);
      setIsPlaying(false);
    }
  };

  const handleUploadPress = async () => {
    try {
      const result = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.audio],
      });
      setRecording(result);
      setIsRecordingUploaded(true);
    } catch (error) {
      console.log('Document picker cancelled or error:', error);
    }
  };

  const handleDeleteRecording = () => {
    setRecording(null);
    setIsRecordingUploaded(false);
    setFormData({ ...formData, recordUrl: '' });
  };

  const postCallRecord = async () => {
    let _recordUrl = formData.recordUrl;
    console.log("crmDetails in postCallRecord:", crmDetails);
    console.log("crmDetails.id:", crmDetails?.id);
    console.log("formData.crmId:", formData.crmId);

    if (recording) {
      const fileName = recording.name || 'uploaded.mp3';
      _recordUrl = `bling-attachment/${formData.clientId}/call-recordings/${fileName}`;
    }

    const clientId = typeof formData.clientId === 'string'
      ? parseInt(formData.clientId, 10) || 0
      : (formData.clientId ?? 0);
    const operatorId = typeof formData.operatorId === 'string'
      ? parseInt(formData.operatorId, 10) || 0
      : formData.operatorId;

    const crmId = crmDetails?.id || formData.crmId;
    console.log("Final crmId being used:", crmId);

    const startTimeIso = toIsoStringIfPossible(formData.startTime);
    const endTimeIso = toIsoStringIfPossible(formData.endTime);

    const payload = {
      ...formData,
      startTime: startTimeIso,
      endTime: endTimeIso,
      clientId,
      operatorId,
      crmId,
      recordUrl: _recordUrl,
    };

    console.log('Final payload:', payload);

    uploadCallRecord(payload, {
      onSuccess: async () => {
        if (formData.conferenceId) {
          const storageKey = `call_record_${formData.conferenceId}`;
          await LocalStorage.setItem(storageKey, payload);
        }
        setShowSuccessModal(true);
      },
      onError: () => {
        setShowApiErrorModal(true);
      },
    });
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    if (hasExistingRecording || isRecordingUploaded) {
      setShowConfirmSaveModal(true);
    } else {
      setShowNoRecordingModal(true);
    }
  };

  const handleNoRecordingSave = async () => {
    setShowNoRecordingModal(false);
    await postCallRecord();
  };

  const handleConfirmSave = async () => {
    setShowConfirmSaveModal(false);
    if (recording && !hasExistingRecording) {
      await uploadRecording(recording);
    }
    await postCallRecord();
  };

  const handleApiErrorClose = () => {
    setShowApiErrorModal(false);
  };

  useEffect(() => {
    loadCrmData();
  }, []);

  useEffect(() => {
    fetchCrmDetails();
  }, [fetchCrmDetails]);

  useEffect(() => {
    if (crmDetails?.id) {
      setFormData(prev => ({
        ...prev,
        crmId: crmDetails.id,
      }));
    }
  }, [crmDetails?.id]);

  useEffect(() => {
    return () => {
      if (soundRef.current) {
        soundRef.current.stop();
        soundRef.current.release();
        soundRef.current = null;
      }
    };
  }, []);

  const renderCallType = () => {
    const isIncoming = formData.callType === 'incoming_call';
    const isOutgoing =
      formData.callType === 'outgoing_call' || formData.callType === 'OUTBOUND';
    const isMissed = !isIncoming && !isOutgoing;

    const iconSource = isIncoming
      ? require('../../../assets/icons/incomingCallIcon.png')
      : isOutgoing
        ? require('../../../assets/icons/outgoingCallIcon.png')
        : require('../../../assets/icons/missedCallIcon.png');

    const callTypeText = isIncoming
      ? 'Incoming call'
      : isOutgoing
        ? 'Outgoing call'
        : 'Missed call';

    const callTypeColor = isIncoming
      ? AppColor.blueRYB
      : isOutgoing
        ? AppColor.greenCall
        : AppColor.red;

    return (
      <View style={styles.callTypeValueWrapper}>
        <Image source={iconSource} resizeMode="stretch" style={styles.callTypeIcon} />
        <AppText variant="caption" style={[styles.callTypeValue, { color: callTypeColor }]}>
          {callTypeText}
        </AppText>
      </View>
    );
  };

  const renderRecordingSection = () => {
    if (hasExistingRecording && initialData.recordUrl) {
      return (
        <View>
          <FileRecord
            fileName={getFileNameFromUrl(initialData.recordUrl)}
            fileIcon={
              typeof RecordFileIcon === 'function' ? (
                <RecordFileIcon width={24} height={24} />
              ) : (
                <Icon name="musical-notes" size={24} color={AppColor.primary} />
              )
            }
            audioUrl={initialData.recordUrl}
            showDelete={false}
            progress={100}
          />

          <View style={styles.audioControls}>
            <TouchableOpacity
              onPress={playRecording}
              style={[styles.audioButton, styles.playButton]}
              disabled={isPlaying}
            >
              <Text style={styles.audioButtonText}>
                {isPlaying ? '▶ Playing...' : '▶ Play Recording'}
              </Text>
            </TouchableOpacity>

            {isPlaying && (
              <TouchableOpacity
                onPress={stopPlayback}
                style={[styles.audioButton, styles.stopButton]}
              >
                <Text style={styles.audioButtonText}>⏹ Stop</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      );
    }

    if (!isRecordingUploaded && !recording) {
      return (
        <TouchableOpacity style={styles.uploadButton} onPress={handleUploadPress}>
          <Image
            style={styles.uploadIcon}
            source={require('../../../assets/icons/uploadFileIcon.png')}
          />
          <Text style={styles.uploadTitle}>Drag & Drop</Text>
          <Text style={styles.uploadSubtitle}>your recording here, or Browse</Text>
        </TouchableOpacity>
      );
    }

    return (
      <FileRecord
        fileName={recording?.name}
        fileSize={`${Math.round(recording?.size / 1024)} KB`}
        fileIcon={
          typeof RecordFileIcon === 'function' ? (
            <RecordFileIcon width={24} height={24} />
          ) : (
            <Icon name="musical-notes" size={24} color={AppColor.primary} />
          )
        }
        deleteIcon={
          typeof DeleteIcon === 'function' ? (
            <DeleteIcon width={18} height={18} />
          ) : (
            <Icon name="trash-outline" size={18} color={AppColor.error} />
          )
        }
        onDelete={handleDeleteRecording}
        progress={100}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.headerContainer}>
          <Image
            source={require('../../../assets/icons/AddCallInformationIcon.png')}
            resizeMode="stretch"
            style={styles.logo}
          />
          <View style={styles.headerContent}>
            <AppText variant="headerTitle">Add call information</AppText>
            <AppText variant="caption" color={AppColor.gray500}>
              Fill in the required details below
            </AppText>
          </View>
        </View>

        <View style={styles.callDetailsContainer}>
          <View style={styles.callDetailsWrapper}>
            <AppText variant="body">Call details</AppText>
            <View style={styles.callTypeWrapper}>
              <View style={styles.callTypeLabel}>
                <AppText variant="caption" color={AppColor.gray500}>
                  Call type:
                </AppText>
              </View>
              {renderCallType()}
            </View>
          </View>

          <View style={styles.detailsCard}>
            <View style={styles.detailsRow}>
              <AppText variant="body" style={styles.detailsLabel}>
                Name:
              </AppText>
              <AppText variant="caption" style={styles.detailsText}>
                {formData.customerName || 'Unknown Name'}
              </AppText>
            </View>
            <View style={styles.detailsRow}>
              <AppText variant="body" style={styles.detailsLabel}>
                Phone number:
              </AppText>
              <AppText variant="caption" style={styles.detailsText}>
                {formData.customerNumber || 'N/A'}
              </AppText>
            </View>
          </View>

          <View style={styles.formWrapper}>
            <AppTextInput
              label="Start Time"
              required
              placeholder="Enter start time"
              value={formData.startTime}
              onChangeText={text => setFormData({ ...formData, startTime: text })}
              errorText={errors.startTime}
            />
            <AppTextInput
              label="End Time"
              required
              placeholder="Enter end time"
              value={formData.endTime}
              onChangeText={text => setFormData({ ...formData, endTime: text })}
              containerStyle={{ marginBottom: 19 }}
              errorText={errors.endTime}
            />
            <AppTextInput
              label="Notes (optional)"
              value={formData.notes}
              onChangeText={text => setFormData({ ...formData, notes: text })}
              multiline
              numberOfLines={4}
              style={[styles.input, styles.textArea]}
              placeholder="Add any additional notes about this call"
            />

            <View style={styles.uploadSection}>
              <Text style={styles.formLabel}>Upload recording (optional)</Text>
              {renderRecordingSection()}
            </View>
          </View>

          <AppButton
            label="Save information"
            leftImageSource={require('../../../assets/icons/saveIcon.png')}
            onPress={handleSave}
            width="100%"
          />

          {showNoRecordingModal && (
            <AppModalDesign
              visible={showNoRecordingModal}
              imageSource={require('../../../assets/icons/No_Recording.png')}
              imageHeight={100}
              imageWidth={100}
              title="No recording selected!"
              message="You haven't selected any recording."
              subMessage=" Do you still want to save without a recording?"
              buttons={
                <View style={styles.modalButtonsContainer}>
                  <AppButton
                    label="Save"
                    variant="fill"
                    onPress={handleNoRecordingSave}
                    width="47%"
                    textStyle={{ color: AppColor.white }}
                  />
                  <AppButton
                    label="Cancel"
                    variant="outline"
                    onPress={() => setShowNoRecordingModal(false)}
                    width="47%"
                  />
                </View>
              }
            />
          )}

          {showConfirmSaveModal && (
            <AppModalDesign
              visible={showConfirmSaveModal}
              imageSource={require('../../../assets/icons/Folder.png')}
              imageHeight={100}
              imageWidth={100}
              title="Confirm save"
              message="Do you want to save the details or continue editing?"
              onRequestClose={() => setShowConfirmSaveModal(false)}
              buttons={
                <View style={styles.modalButtonsContainer}>
                  <AppButton
                    label="Save details"
                    variant="fill"
                    onPress={handleConfirmSave}
                    width="48%"
                    textStyle={{ color: AppColor.white }}
                  />
                  <AppButton
                    label="Keep editing"
                    variant="outline"
                    onPress={() => setShowConfirmSaveModal(false)}
                    width="49%"
                  />
                </View>
              }
            />
          )}

          {showSuccessModal && (
            <AppModalDesign
              visible={showSuccessModal}
              imageSource={require('../../../assets/icons/Success.png')}
              imageHeight={100}
              imageWidth={100}
              title="Success"
              titleColor="#004B4C"
              message="Information saved successfully"
              buttons={
                <AppButton
                  label="Close"
                  variant="fill"
                  onPress={() => {
                    setShowSuccessModal(false);
                    navigation.goBack();
                  }}
                  width="100%"
                  textStyle={{ color: AppColor.white }}
                />
              }
            />
          )}

          {showApiErrorModal && (
            <AppModalDesign
              visible={showApiErrorModal}
              imageSource={require('../../../assets/icons/No_Recording.png')}
              imageHeight={100}
              imageWidth={100}
              title="Error saving information"
              message="Could not save to server. Please try again."
              buttons={
                <AppButton
                  label="Close"
                  variant="outline"
                  onPress={handleApiErrorClose}
                  width="100%"
                />
              }
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColor.white,
  },
  scrollView: {
    flex: 1,
    backgroundColor: AppColor.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomRightRadius: 18,
    borderBottomLeftRadius: 18,
  },
  headerContainer: {
    paddingTop: 24,
    paddingBottom: 24,
    borderBottomWidth: 0.62,
    borderBottomColor: AppColor.Gainsboro,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  logo: {
    width: 61,
    height: 61,
    marginBottom: 18,
  },
  headerContent: {
    flexDirection: 'column',
    gap: 6,
    alignItems: 'center',
  },
  callDetailsContainer: {
    paddingBottom: 32,
    paddingHorizontal: 12,
    paddingTop: 18,
  },
  callDetailsWrapper: {
    padding: 12,
    flexDirection: 'column',
    gap: 15,
    marginBottom: 10,
  },
  callTypeWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  callTypeLabel: {
    flex: 1,
  },
  callTypeValueWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  callTypeIcon: {
    width: 14,
    height: 14,
  },
  callTypeValue: {
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  detailsCard: {
    backgroundColor: AppColor.ghostWhiteTwo,
    borderRadius: 12,
    paddingVertical: 15,
    paddingLeft: 15,
    paddingRight: 28,
    marginBottom: 15,
  },
  detailsRow: {
    flexDirection: 'row',
    marginBottom: 15,
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 16,
  },
  detailsLabel: {
    color: AppColor.Charcoal,
    alignSelf: 'flex-start',
  },
  detailsText: {
    color: AppColor.Charcoal,
    alignSelf: 'flex-start',
    width: '56%',
  },
  formWrapper: {
    marginBottom: 31,
  },
  formLabel: {
    color: '#344054',
    fontSize: 17,
    marginBottom: 10,
  },
  uploadSection: {
    paddingTop: 3,
  },
  uploadButton: {
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderColor: '#845DF4',
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 24,
  },
  uploadIcon: {
    width: 49,
    height: 49,
    marginBottom: 20,
  },
  uploadTitle: {
    color: '#344054',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  uploadSubtitle: {
    color: '#344054',
    fontSize: 14,
  },
  input: {
    marginBottom: 16,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  audioControls: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  audioButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    backgroundColor: AppColor.purple,
  },
  stopButton: {
    backgroundColor: '#f44336',
  },
  audioButtonText: {
    color: AppColor.white,
    fontSize: 15,
    fontWeight: '600',
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  modalButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});

export default EditCallInfo;
