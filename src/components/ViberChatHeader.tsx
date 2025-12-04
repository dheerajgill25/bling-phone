import React, { useMemo, useRef } from "react";
import { StyleSheet, View, TouchableOpacity, Animated } from "react-native";
import { AppColor } from "../theme/AppColor";
import AppText from "./UI/AppText";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch, State } from "../store/app";
import Icon from "react-native-vector-icons/Ionicons";
import { navigationRef } from "../util/navigation";
import { getAccessToken } from "../store/voice/accessToken";
import { makeOutgoingCall as makeOutgoingCallAction } from "../store/voice/call/outgoingCall";
import { AppFontFamily } from "../theme/AppFontFamily";
import UserIcon from "./Icons/User.icon";
import { useCreateCallRecord } from "../screens/CallHistory/hooks/useCreateCallRecord";
import { auth } from "../util/auth";
import { RecipientType } from "../store/voice/call";

const ViberChatHeader = () => {
  const [isDisabled, setIsDisabled] = React.useState(false);
  const dispatch = useDispatch<Dispatch>();
  const viberHeaderData = useSelector(
    (state: State) => state.viberListSlice.viberHeaderData
  );
  const userData = useSelector((state: State) => state.appUser.userData);
  const SwitchPhoneNumber = useSelector(
    (state: State) => state.callHistory.phoneNumber
  );

  const borderColor = useRef(new Animated.Value(0)).current;
  const country = useSelector((state: State) => state.appUser.countryCode);
  const createCallRecordAndDial = useCreateCallRecord({
    contact: null,
    userData,
  });
  const isPhilippines = useMemo(() => {
    return country === "PH" || country === "PHL";
  }, [country]);
  const toggleSelectContact = async (phoneNumber: string) => {
    if (!phoneNumber) return;
    setIsDisabled(true);

    const _number = phoneNumber.replace(/\s/g, "");
    const newContact = {
      customerNumber: _number,
      customerName: viberHeaderData?.userId || "Unknown",
      clientId: userData?.clientId || userData?.client?.id,
      toNumber:
        SwitchPhoneNumber ||
        userData?.phoneNumber ||
        userData?.client?.phone ||
        "",
      operatorId:
        userData?.agentId || userData?.clientId || userData?.client?.id,
    };

    // 1. Fetch CRM Data for this contact
    let crmData = null;
    try {
      const response = await auth.getCrmPhoneDetailsProd({
        clientId: userData?.clientId || userData?.client?.id,
        phone: _number,
        dataType: "",
        name: userData?.name || userData?.client?.name,
        blingNumber:
          SwitchPhoneNumber ||
          userData?.phoneNumber ||
          userData?.client?.phone ||
          "",
      });
      crmData = response?.crm || null;
    } catch (error) {
      crmData = null;
    }

    await createCallRecordAndDial({ ...crmData, overrideContact: newContact });
    setIsDisabled(false);
  };
  const doMakeCall = async (item: {
    to: string;
    recipientType: RecipientType;
  }) => {
    const { to, recipientType } = item;
    const tokenAction = await dispatch(getAccessToken());
    if (getAccessToken.rejected.match(tokenAction)) {
      console.error(tokenAction.payload || tokenAction.error);
      return;
    }

    const callAction = await dispatch(
      makeOutgoingCallAction({
        recipientType,
        to,
      })
    );
    if (makeOutgoingCallAction.rejected.match(callAction)) {
      console.error(callAction.payload || callAction.error);
      return;
    }

    navigationRef.navigate("Call", {});
    setIsDisabled(false);
  };
  const getInitials = (name: string) => {
    const nameParts = name.split(" ");
    const firstNameInitial = nameParts[0]?.[0] || "";
    const lastNameInitial = nameParts[1]?.[0] || "";
    return `${firstNameInitial}${lastNameInitial}`.toUpperCase();
  };
  const borderAnimation = borderColor.interpolate({
    inputRange: [0, 1],
    outputRange: [AppColor.lightSilver, AppColor.primary],
  });
  return (
    viberHeaderData &&
    viberHeaderData.profileIds && (
      <View style={styles.container}>
        <TouchableOpacity
          onPress={() => {
            navigationRef.navigate("ViberSupport", {});
          }}
        >
          <Icon name="arrow-back" size={20} color={AppColor.mediumPurple} />
        </TouchableOpacity>
        <View style={styles.row}>
          <View style={styles.middle}>
            {/* <View style={styles.userThumbanil}>
              {viberHeaderData?.userId?.trim() &&
              !/\d/.test(viberHeaderData?.userId) ? (
                <AppText style={styles.initialsText}>
                  {getInitials(viberHeaderData?.userId)}
                </AppText>
              ) : (
                <UserIcon size={45} />
              )}
            </View> */}
            <Animated.View
              style={[
                styles.userThumbanil,
                {
                  borderColor: borderAnimation,
                  borderWidth: 1,
                },
              ]}
            >
              <AppText style={styles.initialsText}>
                {getInitials(
                  viberHeaderData?.userId?.trim() &&
                    !/\d/.test(viberHeaderData.userId)
                    ? viberHeaderData.userId
                    : viberHeaderData.profileIds || "~"
                )}
              </AppText>
            </Animated.View>

            <View style={styles.userDetails}>
              {viberHeaderData?.userId ? (
                <AppText style={styles.userName}>
                  {viberHeaderData?.userId}
                </AppText>
              ) : viberHeaderData?.profileIds ? (
                <AppText style={styles.userName}>
                  {viberHeaderData?.profileIds}
                </AppText>
              ) : (
                <AppText style={styles.userName}>~ unsaved contact ~</AppText>
              )}

              <AppText style={styles.number}>
                {viberHeaderData.profileIds}
              </AppText>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => {
              if (isPhilippines) {
                toggleSelectContact(viberHeaderData.profileIds);
              } else {
                doMakeCall({
                  to: viberHeaderData.profileIds,
                  recipientType: "number",
                });
                setIsDisabled(true);
              }
            }}
            disabled={isDisabled}
          >
            <Icon name="call-sharp" size={28} color={AppColor.mediumPurple} />
          </TouchableOpacity>
        </View>
      </View>
    )
  );
};

export default ViberChatHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    backgroundColor: AppColor.Magnolia,
    height: 70,
    marginHorizontal: -15,
    paddingHorizontal: 15,
  },
  row: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 0,
  },
  userThumbanil: {
    backgroundColor: AppColor.lightSilver,
    justifyContent: "center",
    alignItems: "center",
    flex: 1,
    borderRadius: 50,
    height: 45,
    maxWidth: 45,
    width: 45,
    position: "relative",
  },
  initialsText: {
    fontSize: 20,
    color: AppColor.primary,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  middle: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 15,
  },
  CompanyName: {
    color: AppColor.darkJungleGreen,
    fontSize: 12,
  },
  userName: {
    color: AppColor.Charcoal,
    fontSize: 14,
    fontFamily: AppFontFamily.INTER_SEMI_BOLD,
    lineHeight: 17,
    marginBottom: 5,
  },
  number: {
    fontSize: 12,
    fontFamily: AppFontFamily.INTER_REGULAR,
    color: AppColor.cadetGrey,
  },
  userDetails: {
    paddingLeft: 10,
  },
  bubbleIcon: {
    position: "absolute",
    bottom: 0,
    right: 0,
  },
});
