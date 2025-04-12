import { StyleSheet, View, Text, Keyboard } from "react-native";
import React, { ReactNode, useState } from "react";
import { AppColor, AppFontFamily } from "../theme";
import { Dropdown, MultiSelect } from "react-native-element-dropdown";
import Icon from "react-native-vector-icons/Entypo";
import AntDesign from "react-native-vector-icons/AntDesign";
import { DropdownProps } from "react-native-element-dropdown/lib/typescript/components/Dropdown/model";
import { includes } from "lodash";

interface SelectDropdownProps<T> extends Partial<DropdownProps<T>> {
  label: string;
  placeholder: string;
  labelIcon?: ReactNode;
  labelField: keyof T;
  options: T[];
  valueField: keyof T;
  onSelect: (value: T | T[]) => void; // Updated to handle both single and multiple values
  isMultiSelect?: boolean; // New prop to toggle between single and multi-select
}

const SelectDropdown = <T,>({
  placeholder,
  labelField,
  valueField,
  label,
  labelIcon,
  options = [],
  onSelect,
  isMultiSelect = false, // Default is single-select
  ...props
}: SelectDropdownProps<T>) => {
  const [value, setValue] = useState<T | T[] | null>(null); // Updated state to hold multiple values
  const [isFocus, setIsFocus] = useState(false);

  const renderLabel = () => {
    return (
      <View style={dropdownStyles.labelContainer}>
        {labelIcon}
        <Text style={dropdownStyles.label}>{label}</Text>
      </View>
    );
  };

  const handleSelect = (item: T[]) => {
    setValue(item);
    onSelect(item);
  };
  const renderItem = (item: any) => {
    return (
      <View style={dropdownStyles.item}>
        <Text style={dropdownStyles.textItem}>{item[labelField]}</Text>
        {includes(props?.value, item[valueField]) && (
          <AntDesign
            style={dropdownStyles.icon}
            color="black"
            name="Safety"
            size={20}
          />
        )}
      </View>
    );
  };

  return (
    <View style={dropdownStyles.selectBox}>
      {renderLabel()}
      {isMultiSelect ? (
        <MultiSelect
          data={options}
          labelField={labelField}
          valueField={valueField}
          style={[dropdownStyles.dropdown, { height: 50 }]}
          placeholderStyle={dropdownStyles.placeholderStyle}
          selectedTextStyle={[
            dropdownStyles.selectedTextStyle,
            { fontSize: 12 },
          ]}
          iconStyle={dropdownStyles.iconStyle}
          maxHeight={300}
          search
          placeholder={placeholder}
          value={value as any}
          onFocus={() => setIsFocus(true)}
          onBlur={() => setIsFocus(false)}
          onChange={(item: any) => {
            handleSelect(item as any);
          }}
          renderRightIcon={() => (
            <Icon
              name="chevron-thin-down"
              style={dropdownStyles.icon}
              color={AppColor.Charcoal}
              size={18}
            />
          )}
          inside={true}
          renderItem={renderItem}
        />
      ) : (
        <Dropdown
          data={options}
          labelField={labelField}
          valueField={valueField}
          style={dropdownStyles.dropdown}
          placeholderStyle={dropdownStyles.placeholderStyle}
          selectedTextStyle={dropdownStyles.selectedTextStyle}
          iconStyle={dropdownStyles.iconStyle}
          maxHeight={300}
          placeholder={placeholder}
          value={value as any} // Cast to 'any' as value is now single
          onFocus={() => {
            Keyboard.dismiss();
            setIsFocus(true);
          }}
          onBlur={() => setIsFocus(false)}
          onChange={(item) => handleSelect(item)}
          {...props}
          renderRightIcon={() => (
            <Icon
              name="chevron-thin-down"
              style={dropdownStyles.icon}
              color={AppColor.Charcoal}
              size={18}
            />
          )}
        />
      )}
    </View>
  );
};

export const dropdownStyles = StyleSheet.create({
  dropdown: {
    height: 40,
    borderColor: AppColor.inputBorder,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
  },
  icon: {
    marginRight: 5,
  },
  label: {
    backgroundColor: AppColor.white,
    fontSize: 14,
    color: AppColor.Charcoal,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  placeholderStyle: {
    fontSize: 14,
    color: AppColor.grey,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  selectedTextStyle: {
    fontSize: 14,
    color: AppColor.Charcoal,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  iconStyle: {
    width: 20,
    height: 20,
  },
  selectBox: {
    marginBottom: 15,
  },
  labelContainer: {
    flexDirection: "row",
    columnGap: 12,
    alignItems: "center",
    marginBottom: 10,
  },

  item: {
    padding: 17,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  textItem: {
    flex: 1,
    fontSize: 16,
    color: AppColor.Charcoal,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  selectedStyle: {
    borderRadius: 12,
  },
});

export default SelectDropdown;
