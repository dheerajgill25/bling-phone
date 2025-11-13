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

type NavigationProp = NativeStackNavigationProp<StackParamList>;

type CallLog = CallRecordApi;

const CallHistory: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [savedVisible, setSavedVisible] = useState(false);
  const [callFilter, setCallFilter] = useState<
    'all' | 'incoming_call' | 'Missed Call'
  >('all');
  const [phoneLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const userData = useSelector((state: State) => state.appUser.userData);

  const {
    searchLoading,
    filteredContacts,
    dropdownVisible,
    setDropdownVisible,
    handleSearch,
  } = useSearchContacts();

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

  const {
    data: callData,
    loading: callHistoryLoading,
    refetch: refetchCallHistory,
  } = useCallHistory(getCallTypeApiValue(callFilter));

  useFocusEffect(
    useCallback(() => {
      refetchCallHistory?.();
    }, [refetchCallHistory])
  );
  useEffect(() => {
    setSearchQuery('');
    setDropdownVisible(false);
  }, [setDropdownVisible])
  const [refreshTrigger, setRefreshTrigger] = useState(0);


  useFocusEffect(
    useCallback(() => {
      setRefreshTrigger(prev => prev + 1);
    }, []),
  );

  const flatListData: CallLog[] = callData;

  const navigation = useNavigation<NavigationProp>();

  const onRefresh = async () => {
    setRefreshing(true);
    await refetchCallHistory?.();
    setRefreshing(false);
  };

  const handleAddContact = () => {
    //@ts-ignore
    navigationRef.navigate("AddNewContact")
  };

  const listData = useMemo(() => (
    callHistoryLoading || phoneLoading
      ? Array.from({ length: 8 }).map((_, idx) => ({ __key: `s-${idx}` }))
      : callFilter === 'all'
        ? flatListData
        : flatListData.filter(item => item.callType === callFilter)
  ), [callHistoryLoading, phoneLoading, callFilter, flatListData]);

  const renderItem = useCallback(({ item }: { item: any }) => (
    callHistoryLoading || phoneLoading ? (
      <SkeletonItem />
    ) : (
      <ContactItem
        contact={item as CallLog}
        onCallRecordCreated={refetchCallHistory}
      />
    )
  ), [callHistoryLoading, phoneLoading, refetchCallHistory]);

  const renderEmptyComponent = () => {
    if (callHistoryLoading || phoneLoading) {
      return null;
    }
    return (
      <View style={{ alignItems: 'center', marginTop: 40 }}>
        <Text style={{ color: AppColor.gray400, fontSize: 16 }}>
          {/* You don't have any call history. */}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <SearchDropdown
          data={filteredContacts}
          searchQuery={searchQuery}
          onChangeSearch={(query: string) => {
            setSearchQuery(query);
            handleSearch(query);
          }}
          onSelect={contact => {
            setDropdownVisible(false);
            navigationRef.navigate("AddNewContact", {
              req: { isView: true, ...contact },
            });
          }}
          onAddContact={handleAddContact}
          onDropdownVisibleChange={setDropdownVisible}
          loading={searchLoading}
          onPress={() => setSavedVisible(true)}
        />
      </View>

      <FlatList
        data={listData}
        scrollEnabled
        renderItem={renderItem}
        keyExtractor={(item, index) => index.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.contentContainer,
          (!callHistoryLoading && !phoneLoading && (!listData || listData.length === 0))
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
            <AppButton
              label="Incoming calls"
              variant="outline"
              onPress={() => {
                setCallFilter('incoming_call');
                setSavedVisible(false);
              }}
              buttonStyle={styles.blueOutline}
              //@ts-ignore
              style={{ borderColor: AppColor.blueRYB }}
              width="100%"
              leftIconColor={AppColor.blueRYB}
              leftImageSource={require('../../../assets/icons/incomingCallIcon2.png')}
            />
            <AppButton
              label="Missed calls"
              variant="fill"
              onPress={() => {
                setCallFilter('Missed Call');
                setSavedVisible(false);
              }}
              buttonStyle={styles.secondry}
              width="100%"
              textStyle={{ color: AppColor.white }}
              leftImageSource={require('../../../assets/icons/missedCallIcon.png')}
              leftIconColor={AppColor.white}
            />
          </View>
        }
      />
    </View>
  );
};

export default CallHistory;
