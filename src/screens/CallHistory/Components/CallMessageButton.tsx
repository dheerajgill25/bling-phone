import { View, Text, TouchableOpacity } from "react-native";
import React, { useMemo } from "react";
import CallIcon from "../../../components/Icons/CallIcon";
import AppText from "../../../components/UI/AppText";
import MessageIcon from "../../../components/Icons/MessageIcon";
import { StyleSheet } from "react-native";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import { AppColor } from "../../../theme";
import { useSelector } from "react-redux";
import { State } from "../../../store/app";

interface CallMessageButtonProps {
  onPressCall?: () => void;
  onPressMessage?: () => void;
}

const CallMessageButton: React.FC<CallMessageButtonProps> = ({
  onPressCall,
  onPressMessage,
}) => {
  const style = useStyle();
  const country = useSelector((state: State) => state.appUser.countryCode);
  const isPhilippines = useMemo(() => {
    return country === "PH" || country === "PHL";
  }, [country]);
  return (
    <View style={style.buttonContainer}>
      <TouchableOpacity style={style.button} onPress={onPressCall}>
        <CallIcon />
        <AppText style={style.btnText}>Call Contact</AppText>
      </TouchableOpacity>
      {!isPhilippines && (
        <TouchableOpacity style={style.button} onPress={onPressMessage}>
          <MessageIcon />
          <AppText style={style.btnText}>Message Contact</AppText>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default CallMessageButton;

function useStyle() {
  return StyleSheet.create({
    buttonContainer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 30,
    },
    button: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 15,
      paddingHorizontal: 20,
      borderRadius: 5,
      backgroundColor: AppColor.purpleLightTranslucent,
      flex: 1,
      marginHorizontal: 5,
      gap: 10,
      justifyContent: "center",
    },
    btnText: {
      fontSize: 12,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      color: AppColor.textSecondary,
    },
  });
}
