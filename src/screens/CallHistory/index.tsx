import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { View, FlatList, RefreshControl, Text } from 'react-native';
import AppHeader from '../../components/AppHeader';
import { AppColor } from '../../theme';
import AppModalDesign from '../../components/AppModalDesign';
import AppButton from '../../components/UI/AppButton';
import FrameCallPhone from '../../../assets/Svgs/FrameCallPhone.svg';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StackParamList } from '../types';
import { defaultUrl } from '../../util/fetch';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LocalStorage } from '../../util/LocalStorage';
import SearchDropdown from '../../components/SearchBar';
import SkeletonItem from './Components/SkeletonItem';
import { useSearchContacts } from './hooks/useSearchContacts';
import { styles } from './hooks/styles';
import { useCallHistory } from './hooks/useCallHistory';
import { useSelector } from 'react-redux';
import { State } from '../../store/app';
import { CallRecordApi } from './types';
import ContactItem from './Components/ContactItem';
import { navigationRef } from '../../util/navigation';

type CallLog = CallRecordApi;

const CallHistory: React.FC = () => {
  const [savedVisible, setSavedVisible] = useState(false);
  const [callFilter, setCallFilter] = useState<
    'all' | 'incoming_call' | 'Missed Call'
  >('all');
  const [phoneLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const userData = useSelector((state: State) => state.appUser.userData);
  const SwitchPhoneNumber = useSelector(
    (state: State) => state.callHistory.phoneNumber
  );
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const getCallTypeApiValue = useCallback((filter: string) => {
    switch (filter) {
      case 'incoming_call':
        return 'incoming_call';
      case 'Missed Call':
        return 'Missed Call';
      default:
        return '';
    }
  }, []);
  const conferenceId = `clicked_${Date.now()}_${Math.random()
    .toString(36)
    .substr(2, 9)}`;
  const {
    data: callData,
    loading: callHistoryLoading,
    refetch: refetchCallHistory,
  } = useCallHistory(getCallTypeApiValue(callFilter));
  //@ts-ignore
  // useEffect(() => {
  //   if (debounceRef.current) clearTimeout(debounceRef.current);

  //   debounceRef.current = setTimeout(() => {
  //     if (searchQuery.trim() === "") {
  //       setFilteredData(callData);
  //     } else {
  //       setFilteredData(
  //         callData.filter(
  //           item =>
  //             item.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
  //             item.customerNumber?.includes(searchQuery)
  //         )
  //       );
  //     }
  //   }, 0);

  //   return () => {
  //     if (debounceRef.current) clearTimeout(debounceRef.current);
  //   };
  // }, [searchQuery, callData]);

  const filteredData = useMemo(() => {
    const base = callData ? [...callData] : [];
    if (searchQuery.trim() === "") return base;
    return base.filter(item =>
      (item.customerName ?? "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      (item.customerNumber ?? "").includes(searchQuery)
    );
  }, [callData, searchQuery]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetchCallHistory?.();
    setRefreshing(false);
  };

  useFocusEffect(
    useCallback(() => {
      refetchCallHistory?.();
    }, [refetchCallHistory])
  );

  useFocusEffect(
    useCallback(() => {
      setRefreshTrigger(prev => prev + 1);
    }, []),
  );

  const renderItem = useCallback(({ item }: { item: any }) => (
    callHistoryLoading || phoneLoading ? (
      <SkeletonItem />
    ) : (
      <ContactItem
        contact={item as CallLog}
        onCallRecordCreated={refetchCallHistory}
        onRefreshRequest={refetchCallHistory}
      />
    )
  ), [callHistoryLoading, phoneLoading, refetchCallHistory]);

  const renderEmptyComponent = () => {
    if (callHistoryLoading || phoneLoading) {
      return null;
    }
    // Only show "No record matched" when searchQuery is not empty
    if (searchQuery.trim() !== "") {
      return (
        <View style={{ alignItems: 'center', marginTop: 40 }}>
          <Text style={{ color: AppColor.gray400, fontSize: 16 }}>
            No record matched
          </Text>
        </View>
      );
    }
    return null;
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <SearchDropdown
          searchQuery={searchQuery}
          onChangeSearch={(query: string) => {
            setSearchQuery(query);
            // handleSearch(query);
          }}
          onPress={() => setSavedVisible(true)}
        />
      </View>
      <FlatList
        data={filteredData}
        scrollEnabled
        renderItem={renderItem}
        keyExtractor={(item, index) => index.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.contentContainer,
          (!callHistoryLoading && !phoneLoading && (!filteredData || filteredData.length === 0))
            ? { flex: 1, justifyContent: 'center', alignItems: 'center' }
            : undefined
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[AppColor.gray400]}
            tintColor={AppColor.gray400}
          />
        }
        removeClippedSubviews
        windowSize={7}
        initialNumToRender={12}
        maxToRenderPerBatch={8}
        updateCellsBatchingPeriod={50}
        ListEmptyComponent={renderEmptyComponent}
      />

      <AppModalDesign
        visible={savedVisible}
        SvgIcon={FrameCallPhone}
        imageHeight={85}
        imageWidth={85}
        message="Call alert"
        onRequestClose={() => setSavedVisible(false)}
        buttons={
          <View style={{ gap: 10 }}>
            {/* Only show filter buttons that are NOT currently applied */}
            {callFilter !== 'incoming_call' && (
              <AppButton
                label="Incoming calls"
                variant="outline"
                onPress={() => {
                  navigationRef.navigate('EditCallInfo', {
                    data: {
                      customerName: '',
                      customerNumber: '',
                      toNumber: SwitchPhoneNumber || userData?.client?.phoneNumber,
                      operatorName: userData?.name,
                      conferenceId,
                      operatorId: userData?.agentId,
                      clientId: userData?.client?.id || userData?.clientId,
                      startTime: "",
                      endTime: "",
                      recordUrl: null,
                      notes: "",
                      crmId: undefined,
                      callType: 'incoming_call',
                    }
                  })
                  setSavedVisible(false);
                }}
                buttonStyle={styles.blueOutline}
                //@ts-ignore
                style={{ borderColor: AppColor.blueRYB }}
                width="100%"
                leftIconColor={AppColor.blueRYB}
                leftImageSource={require('../../../assets/icons/incomingCallIcon2.png')}
              />
            )}
            {callFilter !== 'Missed Call' && (
              <AppButton
                label="Missed calls"
                variant="fill"
                onPress={() => {
                  navigationRef.navigate('EditCallInfo', {
                    data: {
                      customerName: '',
                      customerNumber: '',
                      toNumber: SwitchPhoneNumber || userData?.client?.phoneNumber,
                      operatorName: userData?.name,
                      conferenceId,
                      operatorId: userData?.agentId,
                      clientId: userData?.client?.id || userData?.clientId,
                      startTime: "",
                      endTime: "",
                      recordUrl: null,
                      notes: "",
                      crmId: undefined,
                      callType: 'Missed_call',
                    }
                  })
                  setSavedVisible(false);
                }}
                buttonStyle={styles.secondry}
                width="100%"
                textStyle={{ color: AppColor.white }}
                leftImageSource={require('../../../assets/icons/missedCallIcon.png')}
                leftIconColor={AppColor.white}
              />
            )}
          </View>
        }
      />
    </View>
  );
};

export default CallHistory;
