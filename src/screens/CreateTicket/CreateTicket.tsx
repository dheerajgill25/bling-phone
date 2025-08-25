import { SafeAreaView, StyleSheet, ScrollView, View, Text, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, } from "react-native";
import React, { useState } from "react";
import { AppColor, AppFontFamily } from "../../theme";
import AppTextInput from "../../components/UI/AppTextInput";
import SelectDropdown, { dropdownStyles, } from "../../components/SelectDropdown";
import useCategory from "../TicketList/hook/useCategory";
import useAllAssignees from "../TicketList/hook/useAllAssignees";
import DatePickerComponent from "../../components/UI/DatePickerComponent";
import useCreateTicket from "./hook/useCreateTicket";
import Attachments from "./Attachments";
import moment from "moment";
import AutocompleteDropdown from "../EditTicket/components/AutocompleteDropdown";
import { Keyboard } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { appDispatch } from "../../store/app";
import { setNewTicketCreated } from "../../store/ticket";
import { MultiSelect } from "react-native-element-dropdown";
import AntDesign from "react-native-vector-icons/AntDesign";
import CategoryIcon from "../EditTicket/components/icons/CategoryIcon";
import { getAnalytics, logEvent } from '@react-native-firebase/analytics';
import { getApp } from '@react-native-firebase/app';

interface CreateTicketData {
  ticketStatus: string;
  title: string;
  description?: string;
  createdBy: string;
  priority: string;
  assignee: string;
  assigneeId: number;
  dueDate: Date | string;
  ticketCategoryIds: number[] | string[];
  crmId?: number;
}

const CreateTicket = (): React.JSX.Element => {
  const analytics = getAnalytics(getApp());
  const { ticketsAssignees } = useAllAssignees();
  const { ticketsCategory } = useCategory();
  const { doCreateTickets, loading } = useCreateTicket();
  const [height, setHeight] = useState(80);
  const [ticketCreated, setTicketCreated] = useState(false);

  const navigation = useNavigation();
  const [createData, setCreateData] = useState<CreateTicketData>({
    ticketStatus: "",
    title: "",
    description: "",
    createdBy: "",
    priority: "",
    assignee: "",
    assigneeId: 0,
    dueDate: "",
    ticketCategoryIds: [],
    crmId: 0,
  });

  const [errors, setErrors] = useState({
    title: "",
    createdBy: "",
    priority: "",
    assignee: "",
    assigneeId: "",
    dueDate: "",
  });
  const clearState = () => {
    setCreateData({
      ticketStatus: "",
      title: "",
      description: "",
      createdBy: "",
      priority: "",
      assignee: "",
      assigneeId: 0,
      dueDate: "",
      ticketCategoryIds: [],
      crmId: -1,
    });
    setErrors({
      title: "",
      createdBy: "",
      priority: "",
      assignee: "",
      assigneeId: "",
      dueDate: "",
    });
  };

  const validateForm = () => {
    let valid = true;
    let errorMessages = {
      title: "",
      createdBy: "",
      priority: "",
      assignee: "",
      assigneeId: "",
      dueDate: "",
    };

    if (!createData.title) {
      errorMessages.title = "Title is required.";
      valid = false;
    }
    if (!createData.priority) {
      errorMessages.priority = "Priority is required.";
      valid = false;
    }
    if (!createData.assignee) {
      errorMessages.assignee = "Assignee is required.";
      valid = false;
    }
    if (!createData.assigneeId) {
      errorMessages.assigneeId = "Assignee ID is required.";
      valid = false;
    }
    if (!createData.dueDate) {
      errorMessages.dueDate = "Due Date is required.";
      valid = false;
    }
    setErrors(errorMessages); // Update error state
    return valid;
  };

  // Handle form submission
  const handleCreateTicket = () => {
    if (validateForm()) {
      doCreateTickets(createData, async (success) => {
        if (success) {
          await logEvent(analytics, 'ticket_created', {
            description: "User created a ticket",
          });
          clearState();
          setTicketCreated(success);
        }
      });
    }
  };

  const handleContentSizeChange = (e: any) => {
    const contentHeight = e.nativeEvent.contentSize.height; // Extract contentHeight
    setHeight(contentHeight);
  };

  React.useEffect(() => {
    const unsubscribe = navigation.addListener("blur", () => {
      setTicketCreated(false);
      clearState();
      appDispatch(setNewTicketCreated(false));
    });

    return unsubscribe;
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior="padding"
        enabled
        keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
        style={{ flex: 1 }}
      >
        <ScrollView
          // style={styles.mainContentConatiner}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          nestedScrollEnabled
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={{ flex: 1 }}>
              <View style={styles.headingBlock}>
                <Text style={styles.heading}>Create your Ticket:</Text>
              </View>
              <View style={styles.formList}>
                <AppTextInput
                  label="Ticket Name"
                  placeholder="Enter your Ticket Name"
                  value={createData.title}
                  onChangeText={(val) =>
                    setCreateData({ ...createData, title: val })
                  }
                  errorText={errors.title}
                />
                <AppTextInput
                  label="Ticket Description"
                  placeholder="Enter your Ticket Description"
                  value={createData.description}
                  onChangeText={(val) =>
                    setCreateData({ ...createData, description: val })
                  }
                  multiline={true}
                  numberOfLines={10}
                  style={{
                    height: 200,
                    textAlignVertical: "top",
                  }}
                  onContentSizeChange={handleContentSizeChange}
                />

                {/* <DescriptionInput
              value={createData.description || ""}
              onChangeText={(text) => {
                setCreateData((prev) => ({
                  ...prev,
                  description: text,
                }));
              }}
            /> */}

                <DatePickerComponent
                  date={
                    createData?.dueDate
                  }
                  setDate={(date) => {
                    setCreateData({
                      ...createData,
                      dueDate: date as any,
                    });
                  }}
                  placeholder="Due Date"
                  label="Due Date"
                />
                {errors.dueDate && (
                  <Text style={styles.errorText}>{errors.dueDate}</Text>
                )}
                <View style={dropdownStyles.labelContainer}>
                  <CategoryIcon />
                  <Text style={dropdownStyles.label}>Category</Text>
                </View>
                <MultiSelect
                  style={[dropdownStyles.dropdown, { height: 50 }]}
                  placeholderStyle={dropdownStyles.placeholderStyle}
                  selectedTextStyle={dropdownStyles.selectedTextStyle}
                  iconStyle={dropdownStyles.iconStyle}
                  search
                  data={ticketsCategory}
                  labelField="name"
                  valueField="name"
                  placeholder="Select category"
                  searchPlaceholder="Search..."
                  value={createData?.ticketCategoryIds as any}
                  onChange={(id) => {
                    setCreateData({
                      ...createData,
                      //@ts-ignore
                      ticketCategoryIds: [...id],
                    });
                  }}
                  renderLeftIcon={() => (
                    <AntDesign
                      style={dropdownStyles.icon}
                      color="black"
                      name="Safety"
                      size={20}
                    />
                  )}
                  selectedStyle={dropdownStyles.selectedStyle}
                  inside
                  flatListProps={{ extraData: createData?.ticketCategoryIds }}
                />
                {/* <SelectDropdown
                  label="Category"
                  placeholder="Select Category"
                  options={ticketsCategory}
                  labelField={"name"}
                  valueField={"name"}
                  isMultiSelect
                  //@ts-ignore
                  value={createData.ticketCategoryIds || []}
                  onSelect={(id) => {
                    setCreateData({
                      ...createData,
                      //@ts-ignore
                      ticketCategoryIds: [...id],
                    });
                  }}
                /> */}

                <SelectDropdown
                  label="Assignee"
                  placeholder="Select Assignee"
                  options={ticketsAssignees}
                  labelField={"name"}
                  valueField={"agentId"}
                  value={createData.assigneeId}
                  onSelect={(val: any) => {
                    setCreateData({
                      ...createData,
                      assigneeId: val.agentId,
                      assignee: val.name,
                    });
                  }}
                />
                {errors.assignee && (
                  <Text style={styles.errorText}>{errors.assignee}</Text>
                )}

                <SelectDropdown
                  label="Priority"
                  placeholder="Select Ticket Priority"
                  options={[
                    {
                      label: "Low",
                      value: "low",
                    },
                    {
                      label: "Medium",
                      value: "medium",
                    },
                    {
                      label: "High",
                      value: "high",
                    },
                  ]}
                  valueField={"value"}
                  labelField={"label"}
                  onSelect={(val: any) => {
                    setCreateData({
                      ...createData,
                      priority: val.value,
                    });
                  }}
                  value={createData.priority}
                />
                {errors.priority && (
                  <Text style={styles.errorText}>{errors.priority}</Text>
                )}
                <AutocompleteDropdown
                  onSelect={(text) =>
                    setCreateData({
                      ...createData,
                      crmId: Number(text),
                    })
                  }
                  selected=""
                />
                <Attachments ticketCreated={ticketCreated} />
              </View>
            </View>
          </TouchableWithoutFeedback>
        </ScrollView>

        <View style={styles.btnGroup}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.outlinebtn}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            disabled={loading}
            onPress={handleCreateTicket}
            style={[styles.outlinebtn, styles.filledBtn]}
          >
            {loading ? (
              <ActivityIndicator />
            ) : (
              <Text style={styles.saveText}>Create Ticket</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColor.white,
    paddingVertical: 20,
    paddingHorizontal: 15,
  },
  mainContentConatiner: {
    flexGrow: 1,
    backgroundColor: AppColor.white,
    paddingVertical: 20,
    paddingHorizontal: 15,
    paddingBottom: 40,
  },
  heading: {
    fontSize: 14,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    color: AppColor.Charcoal,
  },
  headingBlock: {
    paddingBottom: 30,
    paddingTop: 15,
  },
  formList: {
    rowGap: 12,
    paddingBottom: 30,
  },
  btnGroup: {
    backgroundColor: AppColor.white,
    padding: 20,
    borderTopColor: AppColor.inputBorder,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    paddingBottom: 20,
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
  attachments: {
    borderRadius: 8,
    height: 50,
    borderColor: AppColor.inputBorder,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: -20,
  },
});

export default CreateTicket;
