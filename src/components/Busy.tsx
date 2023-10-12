import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, Modal, StyleSheet, Animated, Easing } from "react-native";
import { useSelector } from "react-redux";
import { State, appDispatch } from "../store/app";
import { showloader } from "../store/loader";

export type Props = { delayMs?: number };

const Busy: React.FC<Props> = ({ delayMs = 500 }) => {
  const isLoading = useSelector((state: State) => state.loader.isLoading);
  const [animation] = useState(new Animated.Value(0));
  useEffect(() => {
    if (isLoading) {
      startAnimation();
    }
    let timeout = setTimeout(()=>  appDispatch(showloader(false)),3000)
    return ()=>{
      clearTimeout(timeout)
    }
  }, [isLoading]);

  const startAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animation, {
          toValue: 1,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
        Animated.timing(animation, {
          toValue: 0,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
      ])
    ).start();
  };

  const spin = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <Modal transparent={true} animationType="fade" visible={isLoading}>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Animated.View style={{ transform: [{ rotate: spin }] }}>
            <ActivityIndicator size="large" color="#007bff" />
          </Animated.View>
        </View>
      </View>
      {/* {isLoading && (
        <View style={styles.container}>
          <Animated.View style={{ transform: [{ rotate: spin }] }}>
            <ActivityIndicator size="large" color="#007bff" />
          </Animated.View>
        </View>
      )} */}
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
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
  },
});

export default Busy;
