import React, { useEffect, useState, useRef, useMemo } from "react";
import ViberCompoment from "./ViberCompomentList";
import {
  FlatList,
  Modal,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import { auth } from "../../util/auth";
import { appDispatch, State } from "../../store/app";
import { useIsFocused, useRoute } from "@react-navigation/native";
import AppText from "../../components/UI/AppText";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { ActivityIndicator } from "react-native-paper";
import { AppColor } from "../../theme/AppColor";
import NewViberModal from "../Viber/NewViberModal";
import { showToast } from "../../store/toast";
import { setMessageModal } from "../../store/appUser";
import AppTextInput from "../../components/UI/AppTextInput";
import FeatherIcon from "react-native-vector-icons/Feather";
import {
  setViberHeaderData,
  resetViberPagination,
} from "../../store/ViberList";
import { navigationRef } from "../../util/navigation";
import AppButton from "../../components/UI/AppButton";

const Viber = () => {
  const user = useSelector((state: State) => state.user);
  const userData = useSelector((state: State) => state.appUser.userData);
  const viberList = useSelector(
    (state: State) => state?.viberListSlice?.viberListSlice
  );
  const viberPagination = useSelector(
    (state: State) => state?.viberListSlice?.viberPagination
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
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [previousRoute, setPreviousRoute] = useState<string | null>(null);
  const [isViberConnected, setIsViberConnected] = useState<boolean | null>(
    null
  );
  const [showViberModal, setShowViberModal] = useState(false);
  const currentRoute = useRoute();

  useEffect(() => {
    if (!isFocus && currentRoute) {
      setPreviousRoute(currentRoute.name);
    }
  }, [isFocus, currentRoute]);
  useEffect(() => {
    let isMounted = true;

    const checkViberConnection = async () => {
      if (!userData?.client?.id) {
        return;
      }
      try {
        const viberAccount = await auth.getViberAccount(
          String(userData.client.id)
        );
        if (!isMounted) {
          return;
        }
        const isConnected =
          viberAccount.content.length > 0 &&
          !!viberAccount.content[0].viberNumber;
        setIsViberConnected(isConnected);

        setShowViberModal(!isConnected);
      } catch (error) {
        if (!isMounted) {
          return;
        }
        console.error("Error checking Viber connection:", error);
        setIsViberConnected(false);
        setShowViberModal(true);
      }
    };

    checkViberConnection();

    return () => {
      isMounted = false;
    };
  }, [userData?.client?.id]);

  useEffect(() => {
    if (
      (userData?.client?.status
        ? userData?.client.status === "fulfilled"
        : user.status === "fulfilled") &&
      isFocus &&
      previousRoute !== "ViberDetails" &&
      isViberConnected
    ) {
      setIsLoading(true);
      auth.getViberChat(
        String(userData?.client?.id),
        setIsLoading,
        0,
        20,
        false
      );
      setSelectedNumber("");
      setSearchQuery("");
    }
  }, [isFocus, userData?.client?.id, isViberConnected]);

  useEffect(() => {
    if (messageModal?.show) {
      setShowModal(true);
    } else {
      setShowModal(false);
    }
  }, [messageModal]);

  const filteredViberList = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return viberList;
    }

    return viberList?.filter((viber: any) => {
      const profileIds = viber?.profileIds?.toLowerCase?.() ?? "";
      const messageId = viber?.messageId?.toLowerCase?.() ?? "";
      const userId = viber?.userId?.toLowerCase?.() ?? "";

      return (
        profileIds.includes(query) ||
        messageId.includes(query) ||
        userId.includes(query)
      );
    });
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
    if (flatListRef.current && typeof index === "number" && index >= 0) {
      flatListRef.current.scrollToIndex({ index, animated: true });
    }
  };

  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
  };

  const onRefresh = () => {
    if (user?.status !== "fulfilled") {
      return;
    }
    setRefreshing(true);
    appDispatch(resetViberPagination());
    auth.getViberChat(
      String(userData?.client?.id),
      () => setRefreshing(false),
      0,
      20,
      false
    );
  };

  const loadMoreViberChats = () => {
    if (
      !viberPagination?.hasNextPage ||
      isLoadingMore ||
      isLoading ||
      refreshing
    ) {
      return;
    }

    setIsLoadingMore(true);
    const nextPage = (viberPagination?.currentPage || 0) + 1;
    auth.getViberChat(
      String(userData?.client?.id),
      () => setIsLoadingMore(false),
      nextPage,
      20,
      true
    );
  };

  const handleModalClose = () => {
    setShowViberModal(false);
    if (navigationRef.canGoBack()) {
      navigationRef.goBack();
    } else {
      // @ts-ignore
      navigationRef.current?.navigate("Call History");
    }
  };

  const handleNewPress = () => {
    setShowModal(true);
  };
  if (isLoading && !refreshing) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
        <AppText style={{ color: AppColor.textPrimary }}>Loading</AppText>
      </View>
    );
  }
  if (isViberConnected === null) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
        <AppText style={{ color: AppColor.textPrimary }}>
          Checking Viber connection...
        </AppText>
      </View>
    );
  }
  return (
    <SafeAreaView style={styles.container}>
      <Modal
        visible={showViberModal}
        transparent={true}
        animationType="fade"
        onRequestClose={handleModalClose}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <AppText style={styles.modalTitle}>Viber Not Connected</AppText>
            </View>
            <View style={styles.modalBody}>
              <AppText style={styles.modalMessage}>
                Your Viber is not connected. Please go to the web portal and
                connect your Viber account to continue.
              </AppText>
            </View>
            <View style={styles.modalFooter}>
              <AppButton label="OK" onPress={handleModalClose} variant="fill" />
            </View>
          </View>
        </View>
      </Modal>
      <View style={styles.buttonHeadingBox}>
        {/* <View style={styles.headingWrapper}>
          <AppText style={styles.heading}>Viber</AppText>
          <TouchableOpacity
            onPress={() => setShowModal(true)}
            style={styles.buttonCall}
          >
            <FeatherIcon name="edit" size={11} color="white" />
            <AppText style={styles.buttonText}>New</AppText>
          </TouchableOpacity>
        </View> */}
        <AppTextInput
          placeholder={"Search"}
          onChangeText={onChangeSearch}
          value={searchQuery}
          inputStyle={styles.textInput}
          placeholderTextColor={AppColor.cadetGrey}
          leftIcon={
            <FeatherIcon
              name="search"
              size={12}
              style={{ width: 12, height: 12 }}
              color={AppColor.Charcoal}
            />
          }
          label=""
          inputContainerStyle={styles.inputContainerStyle}
          containerStyle={{ marginBottom: 0 }}
        />
      </View>
      <View style={styles.contentContainer}>
        <FlatList
          ref={flatListRef}
          data={filteredViberList || []}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            return (
              <ViberCompoment
                data={item}
                isAlready={isAlready}
                selected={selectedNumber}
              />
            );
          }}
          keyExtractor={(item, i) => `${i}-${item.id?.toString()}-viber`}
          refreshControl={
            <RefreshControl onRefresh={onRefresh} refreshing={refreshing} />
          }
          onEndReached={loadMoreViberChats}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isLoadingMore ? (
              <View style={styles.loadingMoreContainer}>
                <ActivityIndicator size="small" color={AppColor.primary} />
                <AppText style={styles.loadingMoreText}>
                  Loading more...
                </AppText>
              </View>
            ) : null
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
      </View>
      {showModal && (
        <NewViberModal
          visible={showModal}
          onClose={(number) => {
            onRefresh();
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
  container: {
    flex: 1,
    backgroundColor: AppColor.ghostWhiteTwo,
    position: "relative",
  },
  headingWrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heading: {
    color: AppColor.Charcoal,
    fontSize: 18,
    lineHeight: 22,
    fontFamily: AppFontFamily.FIGTREE_SEMI_BOLD,
  },
  buttonHeadingBox: {
    paddingHorizontal: 16,
    flexDirection: "column",
    gap: 15,
    marginTop: 15,
    marginBottom: 25,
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
  contentContainer: {
    paddingHorizontal: 16,
    paddingVertical: 21,
    backgroundColor: AppColor.white,
    gap: 6,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 15,
    borderBottomLeftRadius: 15,
    height: "100%",
    flex: 1,
  },
  buttonText: {
    color: AppColor.white,
    fontSize: 12,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  textInput: {
    color: AppColor.cadetGrey,
    paddingVertical: 6,
    paddingHorizontal: 0,
    fontSize: 14,
    lineHeight: 17,
    fontFamily: AppFontFamily.FIGTREE_REGULAR,
  },
  noResult: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  inputContainerStyle: {
    padding: 0,
    borderRadius: 50,
    paddingHorizontal: 12,
    borderColor: AppColor.inputBorder,
  },
  noResultText: { fontSize: 16, color: AppColor.Charcoal },
  noResultTextDescription: { fontSize: 13, color: AppColor.Charcoal },
  loadingMoreContainer: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingMoreText: {
    fontSize: 14,
    color: AppColor.cadetGrey,
    marginTop: 8,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: AppColor.white,
    borderRadius: 12,
    marginHorizontal: 20,
    maxWidth: 400,
    width: "90%",
  },
  modalHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: AppColor.lightBorder,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: AppFontFamily.FIGTREE_SEMI_BOLD,
    color: AppColor.Charcoal,
    textAlign: "center",
  },
  modalBody: {
    padding: 20,
    paddingBottom: 0,
  },
  modalMessage: {
    fontSize: 16,
    color: AppColor.Charcoal,
    textAlign: "center",
    lineHeight: 24,
  },
  modalFooter: {
    padding: 20,
    // borderTopWidth: 1,
    // borderTopColor: AppColor.lightBorder,
  },
  modalButton: {
    backgroundColor: AppColor.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
  },
  modalButtonText: {
    color: AppColor.white,
    fontSize: 16,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
});
