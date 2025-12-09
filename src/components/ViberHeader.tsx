// import React from "react";
// import { TouchableOpacity, View, StyleSheet } from "react-native";
// import Icon from "react-native-vector-icons/Ionicons";
// import FeatherIcon from "react-native-vector-icons/Feather";
// import { DrawerActions } from "@react-navigation/native";
// import { DrawerHeaderProps } from "@react-navigation/drawer";
// import { useDispatch } from "react-redux";
// import { setMessageModal } from "../store/appUser";
// import { appDispatch } from "../store/app";
// import AppText from "./UI/AppText";
// import { AppFontFamily, AppColor } from "../theme";
// import { navigationRef } from "../util/navigation";

// interface ViberHeaderProps extends DrawerHeaderProps {
//   onNewPress: () => void;
// }

// const ViberHeader = ({ navigation, onNewPress }: ViberHeaderProps) => {
//   const dispatch = useDispatch();

//   const handleMenuPress = () => {
//     dispatch(
//       setMessageModal({
//         show: false,
//         customerNo: "",
//       })
//     );
//     navigation.dispatch(DrawerActions.toggleDrawer());
//   };

//   return (
//     <View style={styles.headerContainer}>
//       <TouchableOpacity style={styles.menuButton} onPress={handleMenuPress}>
//         <Icon name="menu" color="black" size={24} />
//       </TouchableOpacity>

//       <View style={styles.headingWrapper}>
//         <AppText style={styles.heading}>Viber</AppText>
//         <TouchableOpacity onPress={onNewPress} style={styles.buttonCall}>
//           <FeatherIcon name="edit" size={11} color="white" />
//           <AppText style={styles.buttonText}>New</AppText>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   headerContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: AppColor.white,
//     paddingHorizontal: 16,
//     paddingVertical: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: AppColor.lightGrey,
//   },
//   menuButton: {
//     marginRight: 16,
//   },
//   headingWrapper: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//   },
//   heading: {
//     color: AppColor.Charcoal,
//     fontSize: 18,
//     lineHeight: 22,
//     fontFamily: AppFontFamily.FIGTREE_SEMI_BOLD,
//   },
//   buttonCall: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: AppColor.primary,
//     gap: 6,
//     borderRadius: 50,
//     paddingVertical: 3.5,
//     paddingHorizontal: 9,
//   },
//   buttonText: {
//     color: AppColor.white,
//     fontSize: 12,
//     fontFamily: AppFontFamily.INTER_MEDIUM,
//   },
// });

// export default ViberHeader;
import React, { useState } from "react";
import { TouchableOpacity, View, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import FeatherIcon from "react-native-vector-icons/Feather";
import { DrawerActions } from "@react-navigation/native";
import { DrawerHeaderProps } from "@react-navigation/drawer";
import { useDispatch, useSelector } from "react-redux";
import { setMessageModal } from "../store/appUser";
import AppText from "./UI/AppText";
import { AppFontFamily, AppColor } from "../theme";
import ViberNewModal from "../screens/Viber/NewViberModal";
import { State, appDispatch } from "../store/app";
import { showToast } from "../store/toast";
import { setViberHeaderData } from "../store/ViberList";
import { auth } from "../util/auth";
import { navigationRef } from "../util/navigation";

interface ViberHeaderProps extends DrawerHeaderProps {
  onNewPress: () => void;
}

const ViberHeader = ({ navigation, onNewPress }: ViberHeaderProps) => {
  const dispatch = useDispatch();
  const [showNewModal, setShowNewModal] = useState(false);

  const messageModal = useSelector(
    (state: State) => state?.appUser.messageModal
  );
  const viberList = useSelector(
    (state: State) => state?.viberListSlice?.viberListSlice
  );
  const userData = useSelector((state: State) => state.appUser.userData);
  const handleMenuPress = () => {
    dispatch(
      setMessageModal({
        show: false,
        customerNo: "",
      })
    );
    navigation.dispatch(DrawerActions.toggleDrawer());
  };

  const handleNewPress = () => {
    setShowNewModal(true);
  };

  const handleModalClose = (number?: string) => {
    setShowNewModal(false);
  };
  return (
    <>
      <View style={styles.headerContainer}>
        <TouchableOpacity style={styles.menuButton} onPress={handleMenuPress}>
          <Icon name="menu" color="black" size={24} />
        </TouchableOpacity>

        <View style={styles.headingWrapper}>
          <AppText style={styles.heading}>Viber</AppText>
          <TouchableOpacity onPress={handleNewPress} style={styles.buttonCall}>
            <FeatherIcon name="edit" size={11} color="white" />
            <AppText style={styles.buttonText}>New</AppText>
          </TouchableOpacity>
        </View>
      </View>

      {/* New Modal */}
      <ViberNewModal
        visible={showNewModal}
        onClose={handleModalClose}
        cQuery={messageModal?.customerNo}
      />
    </>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: AppColor.white,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: AppColor.lightGrey,
  },
  menuButton: {
    marginRight: 16,
  },
  headingWrapper: {
    flex: 1,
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
});

export default ViberHeader;
