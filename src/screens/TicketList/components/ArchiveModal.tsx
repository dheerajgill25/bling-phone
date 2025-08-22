import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import React, { useCallback } from "react";
import { AppColor, AppFontFamily } from "../../../theme";
import ArcheiveIcon from "./icons/ArcheiveIcon";
import { appDispatch } from "../../../store/app";
import { setShowArchiveModal } from "../../../store/ticket";
interface IProps {
  onPress: () => void;
  loading?: boolean;
  title?: string;
}
const ArchiveModal: React.FC<IProps> = ({
  onPress,
  loading,
  title = "Archive",
}) => {
  const handlePress = useCallback(() => {
    if (onPress) {
      onPress();
    }
    appDispatch(setShowArchiveModal(false));
  }, [setShowArchiveModal, onPress]);
  return (
    <View style={styles.archeiveModal}>
      {loading ? (
        <ActivityIndicator size={"large"} color={AppColor.primary} />
      ) : (
        <TouchableOpacity style={styles.archeiveBtn} onPress={handlePress}>
          <ArcheiveIcon />
          <Text style={styles.archeiveText}>{title}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default ArchiveModal;
const styles = StyleSheet.create({
  archeiveModal: {
    shadowColor: "rgba(0, 0, 0, 0.051)",
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 5,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    backgroundColor: AppColor.white,
    padding: 15,
    borderRadius: 10,
    position: "absolute",
    top: 42,
    right: 30,
    width: 130,
    alignItems: "center",
  },
  archeiveBtn: {
    backgroundColor: AppColor.purpleTranslucent,
    borderRadius: 5,
    width: 112,
    height: 30,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    columnGap: 10,
  },
  archeiveText: {
    fontSize: 10,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    color: AppColor.Charcoal,
  },
});
