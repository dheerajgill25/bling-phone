import React, { ReactNode, useState } from "react";
import { Text, StyleSheet, View, TouchableOpacity } from "react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import moment from "moment";
import { AppColor, AppFontFamily } from "../../theme";

interface Props {
  date?: string;
  placeholder?: string;
  setDate?: (date: string) => void;
  labelIcon?: ReactNode;
  label?: string;
}

const DatePickerComponent: React.FC<Props> = ({
  date = new Date(),
  placeholder,
  setDate,
  label,
  labelIcon,
}) => {
  const [selectedDate, setSelectedDate] = useState<Date>(
    date ? moment(new Date(date), "DD-MM-YYYY", true).toDate() : new Date()
  );

  const [dateString, setDateString] = useState<string>(
    moment(new Date(selectedDate)).format("DD-MM-YYYY")
  );
  const [isDatePickerVisible, setDatePickerVisibility] =
    useState<boolean>(false);

  const showDatePicker = () => {
    setDatePickerVisibility(true);
  };

  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };

  const handleConfirm = (newDate: Date) => {
    setSelectedDate(newDate);
    const formattedDate = moment(newDate).format("DD-MM-YYYY");
    setDateString(formattedDate);
    if (setDate) {
      setDate(newDate as any);
    }
    hideDatePicker();
  };

  return (
    <View
      style={{ flex: 1, borderRadius: 100, marginBottom: 10, marginTop: -5 }}
    >
      <View style={styles.labelContainer}>
        {labelIcon}
        <Text style={styles.label}>{label}</Text>
      </View>
      <TouchableOpacity
        onPress={showDatePicker}
        style={styles.inputContainerStyle}
      >
        {dateString !== "Invalid date" ? (
          <Text style={styles.textStyle}>
            {dateString}
          </Text>
        ) : (
          <Text style={styles.placeholderStyle}>{placeholder}</Text>
        )}
      </TouchableOpacity>
      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode="date"
        onConfirm={handleConfirm}
        onCancel={hideDatePicker}
        minimumDate={new Date()}
        date={new Date(dateString)}
      />
    </View>
  );
};

export default DatePickerComponent;

const styles = StyleSheet.create({
  inputContainerStyle: {
    alignItems: "flex-start",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: AppColor.lightBlueGray,
    borderRadius: 5,
    paddingRight: 10,
    height: 40,
  },
  placeholderStyle: {
    fontSize: 16,
    color: AppColor.silver,
    marginHorizontal: 10,
  },
  textStyle: {
    fontSize: 16,
    marginHorizontal: 10,
  },
  labelContainer: {
    flexDirection: "row",
    columnGap: 12,
    alignItems: "center",
    marginBottom: 10,
  },
  label: {
    backgroundColor: AppColor.white,
    fontSize: 14,
    color: AppColor.Charcoal,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
});
