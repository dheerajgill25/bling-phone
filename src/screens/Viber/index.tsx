import React, { useEffect, useState, useRef, useMemo } from "react";
import ViberCompoment from "./ViberCompomentList";
import {
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import { auth } from "../../util/auth";
import { appDispatch, State } from "../../store/app";
import {
  useIsFocused,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import AppText from "../../components/UI/AppText";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { ActivityIndicator } from "react-native-paper";
import { AppColor } from "../../theme/AppColor";
import NewViberModal from "../Viber/NewViberModal";
import { showToast } from "../../store/toast";
import { setMessageModal } from "../../store/appUser";
import AppTextInput from "../../components/UI/AppTextInput";
import FeatherIcon from "react-native-vector-icons/Feather";
import { setViberHeaderData } from "../../store/ViberList";

const Viber = () => {
  const user = useSelector((state: State) => state.user);
  const userData = useSelector((state: State) => state.appUser.userData);
  const viberList = useSelector(
    (state: State) => state?.viberListSlice?.viberListSlice
  );
  const messageModal = useSelector(
    (state: State) => state?.appUser.messageModal
  );
  const isFocus = useIsFocused();
  const flatListRef = useRef<FlatList>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [isAlready, setIsAlready] = useState(false);
  const [selectedNumber, setSelectedNumber] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [previousRoute, setPreviousRoute] = useState<string | null>(null);
  const currentRoute = useRoute();

  useEffect(() => {
    if (!isFocus && currentRoute) {
      setPreviousRoute(currentRoute.name);
    }
  }, [isFocus, currentRoute]);

  useEffect(() => {
    if (
      (userData?.client?.status
        ? userData?.client.status === "fulfilled"
        : user.status === "fulfilled") &&
      isFocus &&
      previousRoute !== "ViberDetails"
    ) {
      setIsLoading(true);
      auth.getViberChat(String(userData?.client?.id), setIsLoading);
      setSearchQuery("");
    }
  }, [isFocus, userData?.client?.id]);

  useEffect(() => {
    if (messageModal?.show) {
      setShowModal(true);
    } else {
      setShowModal(false);
    }
  }, [messageModal]);

  const filteredViberList = useMemo(() => {
    if (searchQuery.length > 2) {
      return viberList?.filter(
        (viber: any) =>
          viber?.profileIds
            ?.toLowerCase()
            ?.includes(searchQuery.toLowerCase()) ||
          viber?.messageId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          viber?.userId?.toLowerCase()?.includes(searchQuery.toLowerCase())
      );
    }
    return viberList;
  }, [searchQuery, viberList]);

  useEffect(() => {
    if (selectedNumber && filteredViberList?.length > 0) {
      const findIndex = filteredViberList?.findIndex(
        (ele: any) => ele?.profileIds === selectedNumber
      );
      const timeout = setTimeout(() => {
        scrollToViberChat(findIndex);
        appDispatch(
          showToast({
            message: "You have already ongoing convertions",
            visible: true,
          })
        );
        if (findIndex > 0) setIsAlready(true);
      }, 300);
      return () => {
        clearTimeout(timeout);
        setIsAlready(false);
        appDispatch(
          showToast({
            message: "",
            visible: false,
          })
        );
        setSelectedNumber("");
        appDispatch(setViberHeaderData(null));
      };
    }
  }, [selectedNumber]);

  const scrollToViberChat = (index: number) => {
    if (flatListRef.current && index) {
      flatListRef.current.scrollToIndex({ index, animated: true });
    }
  };

  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
  };

  const onRefresh = () => {
    if (user?.status === "fulfilled") {
      setRefreshing(true);
      auth.getViberChat(String(userData?.client?.id), setIsLoading);
      setTimeout(() => {
        setRefreshing(false);
      }, 2000);
    }
  };

  if (isLoading && !refreshing) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
        <AppText style={{ color: AppColor.textPrimary }}>Loading</AppText>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.buttonHeadingBox}>
        <View style={styles.headingWrapper}>
          <AppText style={styles.heading}>Viber</AppText>
          <TouchableOpacity
            onPress={() => setShowModal(true)}
            style={styles.buttonCall}
          >
            <FeatherIcon name="edit" size={11} color="white" />
            <AppText style={styles.buttonText}>New</AppText>
          </TouchableOpacity>
        </View>
        <AppTextInput
          placeholder={"Search"}
          onChangeText={onChangeSearch}
          value={searchQuery}
          inputStyle={styles.textInput}
          placeholderTextColor={AppColor.black}
          label=""
          containerStyle={{ marginBottom: 10 }}
        />
      </View>
      <FlatList
        ref={flatListRef}
        data={filteredViberList || []}
        renderItem={({ item }) => {
          return (
            <ViberCompoment
              data={item}
              isAlready={isAlready}
              selected={selectedNumber}
            />
          );
        }}
        keyExtractor={(item, i) => `${i}-${item.id?.toString()}-chat`}
        refreshControl={
          <RefreshControl onRefresh={onRefresh} refreshing={refreshing} />
        }
        ListEmptyComponent={
          <View style={styles.noResult}>
            <AppText style={styles.noResultText}>No Results</AppText>
            <AppText style={styles.noResultTextDescription}>
              There were no results found.
            </AppText>
          </View>
        }
      />
      {showModal && (
        <NewViberModal
          visible={showModal}
          onClose={(number) => {
            appDispatch(setMessageModal({ show: false, customerNo: "" }));
            setShowModal(false);
            if (number) {
              setSelectedNumber(number);
            }
          }}
          cQuery={messageModal?.customerNo}
        />
      )}
    </SafeAreaView>
  );
};

export default Viber;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColor.white, position: "relative" },
  headingWrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heading: {
    color: AppColor.darkJungleGreen,
    fontSize: 24,
    lineHeight: 32,
    fontFamily: AppFontFamily.INTER_SEMI_BOLD,
  },
  buttonHeadingBox: {
    paddingHorizontal: 16,
    flexDirection: "column",
    gap: 18,
    marginTop: 18,
  },
  buttonCall: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColor.primary,
    gap: 6,
    borderRadius: 50,
    paddingVertical: 3.5,
    paddingHorizontal: 9,
  },
  buttonText: {
    color: AppColor.white,
    fontSize: 12,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  textInput: { color: AppColor.black },
  noResult: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  noResultText: { fontSize: 16, color: AppColor.Charcoal },
  noResultTextDescription: { fontSize: 13, color: AppColor.Charcoal },
});
