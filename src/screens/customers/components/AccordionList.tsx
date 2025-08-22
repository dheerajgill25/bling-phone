import React from "react";
import { ScrollView, StyleSheet, ViewStyle } from "react-native";
import { List } from "react-native-paper";
import AppText from "../../../components/UI/AppText";
import { AppColor } from "../../../theme";

interface AccordionListProps {
  title: string;
  inputs: React.ReactNode[] | undefined;
  containerStyle?: ViewStyle;
  contentContainerStyle?: ViewStyle;
}

const AccordionList: React.FC<AccordionListProps> = ({
  title,
  inputs,
  containerStyle,
  contentContainerStyle,
}) => {
  return (
    <List.Accordion
      theme={{
        colors: { background: AppColor.white, primary: AppColor.black },
        dark: false,
      }}
      style={[styles.accordion, containerStyle]}
      expanded
      title={<AppText style={{ color: AppColor.black }}>{title}</AppText>}
    >
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={contentContainerStyle}
      >
        {inputs &&
          inputs.map((input, index) => (
            <React.Fragment key={index}>{input}</React.Fragment>
          ))}
      </ScrollView>
    </List.Accordion>
  );
};

const styles = StyleSheet.create({
  accordion: {
    backgroundColor: AppColor.white,
    marginBottom: 0,
  },
});

export default AccordionList;
