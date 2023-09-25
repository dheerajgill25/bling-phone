import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useSelector } from "react-redux";
import { State } from "../store/app";

export type Props = { delayMs?: number };

const Busy: React.FC<Props> = ({ delayMs = 500 }) => {
  const isLoading = useSelector((state: State) => state.loader.isLoading);
  return (
    <React.Fragment>
      {isLoading && (
        <View style={styles.container}>
          <ActivityIndicator size="large" />
        </View>
      )}
    </React.Fragment>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    display: "flex",
    flexDirection: "column",
    height: "100%",
    justifyContent: "center",
  },
});

export default Busy;
