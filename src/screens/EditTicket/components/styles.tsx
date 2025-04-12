import { StyleSheet } from "react-native";
import { AppColor, AppFontFamily } from "../../../theme";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColor.white,
    paddingVertical: 20,
    paddingHorizontal: 15,
  },
  mainContentConatiner: {
    flexGrow: 1,
  },
  btnGroup: {
    backgroundColor: AppColor.white,
    padding: 20,
    borderTopColor: "#eee",
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    paddingBottom: 0,
  },
  outlinebtn: {
    width: "49%",
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderColor: AppColor.darkpurple,
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: AppColor.white,
  },
  filledBtn: {
    backgroundColor: AppColor.purple,
  },
  cancelText: {
    color: AppColor.purple,
  },
  saveText: {
    color: AppColor.white,
  },
  headingBlock: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 15,
    paddingBottom: 30,
    zIndex: 1,
  },
  breadcrumbs: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 6,
  },
  breadcrumbsText: {
    fontSize: 12,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    color: AppColor.Charcoal,
  },
  dropdown: {
    width: 120,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 5,
    borderColor: AppColor.greyBlue,
    height: 24,
    paddingHorizontal: 8,
  },
  dropdownText: {
    fontSize: 14,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  dropdownBox: {
    position: "absolute",
    top: 25,
    left: 0,
    right: 0,
    backgroundColor: AppColor.white,
    borderColor: AppColor.grey,
    borderWidth: 1,
    borderRadius: 5,
    shadowColor: "rgba(0, 0, 0, 0.051)",
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 5,
    shadowOffset: {
      width: 0,
      height: 4,
    },
  },
  option: {
    paddingVertical: 8,
    borderBottomColor: AppColor.greyBlue,
    borderBottomWidth: 1,
    paddingHorizontal: 8,
  },
  lastOption: {
    borderBottomWidth: 0,
  },
  optionText: {
    color: AppColor.Charcoal,
    fontSize: 18,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  attachmentBlock: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  attachmentText: {
    fontFamily: AppFontFamily.INTER_MEDIUM,
    fontSize: 14,
    color: AppColor.Charcoal,
  },
  underline: {
    position: "absolute",
    right: 0,
    left: 0,
    bottom: -3,
    backgroundColor: AppColor.blueTextLink,
    height: 1,
  },
  tabSection: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 12,
  },
  inactiveTab: {
    color: AppColor.greyBlue,
    fontSize: 12,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  linkBlue: {
    color: AppColor.blueTextLink,
  },
  commentBox: {
    paddingTop: 30,
  },
  activitytext: {
    fontSize: 14,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    marginBottom: 20,
  },
  descriptionData: {
    rowGap: 15,
    marginTop: 30,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    color: AppColor.Charcoal,
    paddingVertical: 15,
  },
  rowContainer: {},
});
export default styles;
