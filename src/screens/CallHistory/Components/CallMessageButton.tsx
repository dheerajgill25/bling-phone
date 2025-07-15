import { View, Text, TouchableOpacity } from "react-native";
import React from "react";
import CallIcon from "../../../components/Icons/CallIcon";
import AppText from "../../../components/UI/AppText";
import MessageIcon from "../../../components/Icons/MessageIcon";
import { StyleSheet } from "react-native";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import { AppColor } from "../../../theme";

interface CallMessageButtonProps {
  onPressCall?: () => void;
  onPressMessage?: () => void;
}

const CallMessageButton: React.FC<CallMessageButtonProps> = ({
  onPressCall,
  onPressMessage,
}) => {
  const style = useStyle();

  return (
    <View style={style.buttonContainer}>
      <TouchableOpacity style={style.button} onPress={onPressCall}>
        <CallIcon />
        <AppText style={style.btnText}>Call Contact</AppText>
      </TouchableOpacity>
      <TouchableOpacity style={style.button} onPress={onPressMessage}>
        <MessageIcon />
        <AppText style={style.btnText}>Message Contact</AppText>
      </TouchableOpacity>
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
    },
    btnText: {
      fontSize: 12,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      color: AppColor.textSecondary,
    },
  });
}
