import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { AppFontFamily } from "../../../theme/AppFontFamily";

type PaginationProps = {
  totalPages: number;
};

const Pagination: React.FC<PaginationProps> = ({ totalPages }) => {
  const [currentPage, setCurrentPage] = useState<number>(1);

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={goToPreviousPage}
        disabled={currentPage === 1}
        style={[styles.button, { opacity: currentPage === 1 ? 0.5 : 1 }]}
      >
        <Icon name="arrow-back" size={11} color="#344054" />
      </TouchableOpacity>
      <Text style={styles.pageText}>
        Page {currentPage} of {totalPages}
      </Text>
      <TouchableOpacity
        onPress={goToNextPage}
        disabled={currentPage === totalPages}
        style={[
          styles.button,
          { opacity: currentPage === totalPages ? 0.5 : 1 },
        ]}
      >
        <Icon name="arrow-forward" size={11} color="#344054" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  button: {
    padding: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
  },
  pageText: {
    marginHorizontal: 16,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: AppFontFamily.JOSEFIN_REGULAR,
  },
});

export default Pagination;
