import React, { useEffect } from "react";
import { View, Modal, StyleSheet, Image, Dimensions } from "react-native";
import { useSelector } from "react-redux";
import { State, appDispatch } from "../store/app";
import { showloader } from "../store/loader";

export type Props = { delayMs?: number };
const Busy: React.FC<Props> = ({ delayMs = 3000 }) => {
  const isLoading = useSelector((state: State) => state.loader.isLoading);
  useEffect(() => {
    if (isLoading) {
      const timeout = setTimeout(() => {
        appDispatch(showloader(false));
      }, delayMs || 4000);

      return () => {
        clearTimeout(timeout);
      };
    }
  }, [isLoading, appDispatch, delayMs]);

  return (
    isLoading && (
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
    )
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
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
  },
  logo: {
    height: 60,
    width: Dimensions.get("window").width * 0.7,
  },
});

export default Busy;
