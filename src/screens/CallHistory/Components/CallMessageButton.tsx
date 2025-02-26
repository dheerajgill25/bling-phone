import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";

// components
import { CallIcon, AppText, MessageIcon } from "../../../components";

import { AppFontFamily, AppColor } from "../../../theme";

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
      backgroundColor: "#F7F5FF99",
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

export default CallMessageButton;
