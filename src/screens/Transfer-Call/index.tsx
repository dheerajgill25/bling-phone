import { SafeAreaView, StyleSheet } from "react-native";
import React from "react";
import useTransferCallList from "../../hooks/useTransferCallList";
import TransferTable from "../../components/TransferTable";
import { AppColor } from "../../theme";

const TransferCallContainer = () => {
  useTransferCallList();
  return (
    <SafeAreaView style={styles.container}>
      <TransferTable />
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColor.white,
  },
});
export default TransferCallContainer;
