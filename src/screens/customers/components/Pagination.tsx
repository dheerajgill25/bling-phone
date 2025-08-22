import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import { AppColor } from "../../../theme";

type PaginationProps = {
  totalPages: number;
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
};

const Pagination: React.FC<PaginationProps> = ({
  totalPages,
  currentPage,
  setCurrentPage,
}) => {
  const goToNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={goToPreviousPage}
        disabled={currentPage === 0}
        style={[styles.button, { opacity: currentPage === 0 ? 0.5 : 1 }]}
      >
        <Icon name="arrow-back" size={11} color={AppColor.Charcoal} />
      </TouchableOpacity>
      <Text style={styles.pageText}>
        Page {currentPage + 1} of {totalPages}
      </Text>
      <TouchableOpacity
        onPress={goToNextPage}
        disabled={currentPage >= totalPages - 1}
        style={[
          styles.button,
          { opacity: currentPage >= totalPages - 1 ? 0.5 : 1 },
        ]}
      >
        <Icon name="arrow-forward" size={11} color={AppColor.Charcoal} />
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
    borderColor: AppColor.greyCCC,
    borderRadius: 8,
  },
  pageText: {
    marginHorizontal: 16,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: AppFontFamily.INTER_REGULAR,
    color: AppColor.textPrimary,
  },
});

export default Pagination;
