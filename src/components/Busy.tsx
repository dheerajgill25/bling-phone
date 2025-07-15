import React, { useEffect, useState } from "react";
import { View, Modal, StyleSheet, Image, Dimensions } from "react-native";
import { loaderService } from "../service/LoaderService";
import { AppColor } from "../theme";

export type Props = { delayMs?: number };

const Busy: React.FC<Props> = ({ delayMs = 3000 }) => {
  const [isLoading, setIsLoading] = useState(loaderService.getLoaderState());

  useEffect(() => {
    const handleLoaderChange = (state: boolean) => {
      console.log("Loader state changed:", state); // Add logging
      setIsLoading(state);
    };

    loaderService.subscribe(handleLoaderChange);

    return () => {
      loaderService.unsubscribe(handleLoaderChange);
    };
  }, []);

  if (!isLoading) {
    // Avoid rendering the Modal if isLoading is false
    return null;
  }

  return (
    <Modal transparent={true} animationType="fade" visible={isLoading}>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Image
            source={require("../../assets/icons/doodle2.gif")}
            style={styles.logo}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: AppColor.white,
    padding: 20,
    borderRadius: 10,
  },
  logo: {
    height: 60,
    width: Dimensions.get("window").width * 0.7,
  },
});

export default Busy;
