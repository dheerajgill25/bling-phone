import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import styles from "./styles";
import AppTextInput from "../../../components/UI/AppTextInput";
import SelectDropdown, {
  dropdownStyles,
} from "../../../components/SelectDropdown";
import StatusIcon from "./icons/StatusIcon";
import AssigneeIcon from "./icons/AssigneeIcon";
import CategoryIcon from "./icons/CategoryIcon";
import PriorityIcon from "./icons/PriorityIcon";
import DatePickerComponent from "../../../components/UI/DatePickerComponent";
import moment from "moment";
import DateIcon from "./icons/DateIcon";
import useTicketData from "../../TicketList/hook/useTicketData";
import useAllAssignees from "../../TicketList/hook/useAllAssignees";
import useCategory from "../../TicketList/hook/useCategory";
import useBlingTicketStatus from "../../TicketList/hook/useStatusData";
import useUpdateTicket from "../../CreateTicket/hook/useUpdateTicket";
import { debounce, isUndefined } from "lodash";
import useTicketStatus from "../../CreateTicket/hook/useTicketStatus";
import AutocompleteDropdown from "./AutocompleteDropdown";
import useFetchEmail from "../../CreateTicket/hook/useFetchEmail";
import AppButton from "../../../components/UI/AppButton";
import { useRoute } from "@react-navigation/native";
import AppText from "../../../components/UI/AppText";
import { MultiSelect } from "react-native-element-dropdown";
import AntDesign from "react-native-vector-icons/AntDesign";
import { appDispatch } from "../../../store/app";
import { setIsUpdate } from "../../../store/ticket";
import { AppColor } from "../../../theme/AppColor";

const DescriptionTab = () => {
  const { ticketData, setTicketData, fetchTicketData, loading } =
    useTicketData();
  const { ticketsAssignees } = useAllAssignees();
  const { ticketsCategory } = useCategory();
  const { ticketStatuses } = useBlingTicketStatus();
  const { doUpdateTickets } = useUpdateTicket();
  const { updateTicketStatus } = useTicketStatus();
  const { fetchEmail, emailData } = useFetchEmail();
  const [isEditing, setIsEditing] = useState(false);
  const [descriptionEdit, setDescriptionEdit] = useState(false);
  const [height, setHeight] = useState(40);
  const { params }: any = useRoute();
  const handleEditClick = () => {
    setIsEditing(true);
  };

  useEffect(() => {
    if (ticketData && ticketData.crmId) {
      fetchEmail(ticketData.crmId);
    }
  }, [ticketData]);

  const debounceUpdate = debounce(() => {
    if (ticketData && ticketData.description !== undefined) {
      doUpdateTickets({ description: ticketData.description }, (success) => {
        if (success) {
          fetchTicketData(params?.id);
          setIsEditing(false);
          setDescriptionEdit(false);
          appDispatch(setIsUpdate(true));
        }
      });
    }
  }, 1000);

  const onChangeDescription = useCallback((text: string) => {
    //@ts-ignore
    setTicketData((prev) => ({
      ...prev,
      description: text,
    }));
  }, []);
  const handleContentSizeChange = (e: any) => {
    const contentHeight = e.nativeEvent.contentSize.height; // Extract contentHeight
    setHeight(contentHeight);
  };

  const debounceUpdateTicket = useCallback(
    debounce((updatedData) => {
      doUpdateTickets(updatedData, (success) => {
        if (success) {
          fetchTicketData(params?.id);
          setIsEditing(false);
          appDispatch(setIsUpdate(true));
        }
      });
    }, 700),
    []
  );

  const debounceUpdateTicketStatus = useCallback(
    debounce((updatedData) => {
      updateTicketStatus(updatedData).then((res) => {
        fetchTicketData(params?.id);
        setIsEditing(false);
        appDispatch(setIsUpdate(true));
      });
    }, 700),
    []
  );

  if (loading) {
    return <ActivityIndicator />;
  }
  return (
    <ScrollView nestedScrollEnabled>
      <View style={styles.attachmentBlock}>
        {isEditing ? (
          <AppTextInput
            containerStyle={{ flex: 1, marginRight: 10 }}
            value={ticketData?.title}
            onChangeText={(text) => {
              //@ts-ignore
              setTicketData((prev) => ({
                ...prev,
                title: text,
              }));
            }}
            label={""}
            returnKeyType="done"
          />
        ) : (
          <Text style={[styles.attachmentText, { flex: 1 }]}>
            {ticketData?.title}
          </Text>
        )}
        {!isEditing && (
          <TouchableOpacity onPress={handleEditClick}>
            <Text style={styles.linkBlue}>Edit Ticket Name</Text>
            <View style={styles.underline} />
          </TouchableOpacity>
        )}
      </View>
      {isEditing && (
        <View style={styles.tabSection}>
          <AppButton
            label="Cancel"
            variant="outline"
            buttonStyle={{ flex: 1 }}
            onPress={() => setIsEditing(false)}
          />
          <AppButton
            label="Save"
            variant="fill"
            buttonStyle={{ flex: 1 }}
            onPress={() => {
              doUpdateTickets(
                { title: ticketData && ticketData.title },
                (success) => {
                  if (success) {
                    fetchTicketData(params?.id);
                    setIsEditing(false);
                    appDispatch(setIsUpdate(true));
                  }
                }
              );
            }}
          />
        </View>
      )}

      <View style={styles.descriptionData}>
        <View style={styles.attachmentBlock}>
          <AppTextInput
            label="Ticket Description"
            placeholder="Enter your Ticket Description"
            value={ticketData?.description}
            onChangeText={onChangeDescription}
            multiline={true}
            numberOfLines={10}
            style={{
              height: 200,
              color: AppColor.black,
              textAlignVertical: "top",
              width: "100%"

            }}
            onContentSizeChange={handleContentSizeChange}
            containerStyle={{ flex: 1, marginRight: 10 }}
            editable={descriptionEdit}
          />
        </View>
        {descriptionEdit ? (
          <View style={styles.tabSection}>
            <AppButton
              label="Cancel"
              variant="outline"
              buttonStyle={{ flex: 1 }}
              onPress={() => setDescriptionEdit(false)}
            />
            <AppButton
              label="Save"
              variant="fill"
              buttonStyle={{ flex: 1 }}
              onPress={() => {
                debounceUpdate();
              }}
            />
          </View>
        ) : (
          <TouchableOpacity
            style={{ marginTop: -10 }}
            onPress={() => setDescriptionEdit(true)}
          >
            <Text style={styles.linkBlue}>Edit Ticket Description</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.sectionTitle}>Details:</Text>
        <SelectDropdown
          label="Status:"
          labelIcon={<StatusIcon />}
          placeholder="Status"
          options={ticketStatuses || []}
          labelField={"title"}
          valueField={"title"}
          onSelect={function (value: any): void {
            //@ts-ignore
            setTicketData((prev) => ({
              ...prev,
              ticketStatus: value?.title,
            }));
            debounceUpdateTicketStatus({ ticketStatus: value?.title });
          }}
          value={ticketData?.ticketStatus}
        />
        <SelectDropdown
          label="Assignee:"
          labelIcon={<AssigneeIcon />}
          placeholder="Assignee"
          options={ticketsAssignees}
          labelField="name"
          valueField={"name"}
          value={String(ticketData?.assignee)}
          //@ts-ignore
          onSelect={(data: any) => {
            //@ts-ignore
            setTicketData({
              ...ticketData,
              assignee: String(data?.name),
              assigneeId: data?.agentId,
            });
            debounceUpdateTicket({
              assignee: data?.name,
              assigneeId: data?.agentId,
            });
          }}
        />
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
          value={ticketData?.ticketCategoryIds as any}
          onChange={(item) => {
            setTicketData({
              ...ticketData,
              //@ts-ignore
              ticketCategoryIds: item,
            });
            debounceUpdateTicket({
              ticketCategoryIds: item?.toString(),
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
        />
        {/* <SelectDropdown
          label="Category:"
          labelIcon={<CategoryIcon />}
          placeholder="Category"
          options={ticketsCategory}
          valueField={"name"}
          labelField={"name"}
          onSelect={(id) => {
            setTicketData({
              ...ticketData,
              //@ts-ignore
              ticketCategoryIds: id,
            });
            debounceUpdateTicket({
              ticketCategoryIds: id?.toString(),
            });
          }}
          isMultiSelect
          //@ts-ignore
          value={ticketData?.ticketCategoryIds?.toString() || []}
        /> */}

        <SelectDropdown
          label="Priority:"
          labelIcon={<PriorityIcon />}
          placeholder="Priority"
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
          value={ticketData?.priority}
          onSelect={(values: any) => {
            //@ts-ignore
            setTicketData({
              ...ticketData,
              priority: String(values?.value) as any,
            });

            debounceUpdateTicket({
              priority: values?.value,
            });
          }}
        />
        <DatePickerComponent
          date={
            ticketData?.dueDate as any
          }
          setDate={(date) => {
            //@ts-expect-error
            setTicketData({
              ...ticketData,
              dueDate: date,
            });
            debounceUpdateTicket({
              dueDate: moment(new Date(date)).format("YYYY-MM-DD"),
            });
          }}
          label="Due Date"
          labelIcon={<DateIcon />}
        />
        <AutocompleteDropdown
          onSelect={(text) => {
            //@ts-ignore
            setTicketData({
              ...ticketData,
              crmId: Number(text),
            });
            debounceUpdateTicket({
              crmId: text,
            });
          }}
          selected={
            isUndefined(emailData?.email) ? "" : String(emailData?.email)
          }
        />
      </View>
    </ScrollView>
  );
};

export default DescriptionTab;
