import { View, Text, StyleSheet, useWindowDimensions } from "react-native";
import React from "react";
import { AppColor, AppFontFamily } from "../../../theme";
import moment from "moment";
import { getInitials } from "../../../util/behavior";
import RenderHTML from "react-native-render-html";
const CommentCard = ({ item }: any) => {
  const { width } = useWindowDimensions();

  return (
    <View style={styles.commentCardView}>
      <View style={styles.topView}>
        <View style={styles.initials}>
          <Text style={styles.initialsText}>{getInitials(item?.actionBy)}</Text>
        </View>
        <Text style={styles.cardTitle}>{item?.actionBy}</Text>
        <View style={styles.dateView}>
          <Text style={styles.dateText}>
            {moment(item?.updatedDate).format("MMMM DD, YYYY [at] hh:mma")}
          </Text>
        </View>
      </View>
      <View style={styles.bottomView}>
        <RenderHTML contentWidth={width} source={{ html: item?.action }} />
        {/* {item?.type == "comment" ? (
          <RenderHTML contentWidth={width} source={{ html: item?.action }} />
        ) : (
          <Text style={styles.descText}>{item?.action}</Text>
        )} */}
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  commentCardView: {
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 15,
    borderColor: AppColor.lavenderLight,
    shadowColor: "rgba(16, 24, 40, 0.051)",
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 2,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    padding: 15,
    backgroundColor: AppColor.lavenderLight,
  },
  topView: {
    flexDirection: "row",
    alignItems: "center",
  },
  initials: {
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 100,
    backgroundColor: AppColor.blueTextLink,
    marginRight: 10,
  },
  cardTitle: {
    fontSize: 14,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    color: AppColor.Charcoal,
    flex: 1,
    paddingRight: 10,
  },
  dateView: {
    marginLeft: "auto",
  },
  dateText: {
    fontSize: 9,
    fontFamily: AppFontFamily.INTER_REGULAR,
    color: AppColor.Charcoal,
  },
  bottomView: {
    backgroundColor: AppColor.white,
    borderColor: AppColor.inputBorder,
    borderRadius: 5,
    padding: 10,
    marginTop: 14,
    shadowColor: "rgba(16, 24, 40, 0.051)",
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 2,
    shadowOffset: {
      width: 0,
      height: 1,
    },
  },
  descText: {
    color: AppColor.Charcoal,
    fontSize: 11,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  initialsText: {
    color: AppColor.white,
    fontSize: 7,
    fontFamily: AppFontFamily.INTER_SEMI_BOLD,
  },
});
export default CommentCard;
