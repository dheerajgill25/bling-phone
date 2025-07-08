import React, { useEffect, useMemo, useState } from "react";
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  Text,
} from "react-native";
import { AppColor, AppFontFamily } from "../../../theme";
import Icon from "react-native-vector-icons/Ionicons";
import MaterialIcon from "react-native-vector-icons/MaterialCommunityIcons";
import AssigneeIcon from "./icons/AssigneeIcon";
import DateIcon from "./icons/DateIcon";
import SelectDropdown from "../../../components/SelectDropdown";
import ArchiveModal from "./ArchiveModal";
import { useSelector } from "react-redux";
import { appDispatch, State } from "../../../store/app";
import {
  setSelectedTicketId,
  setShowArchiveModal,
} from "../../../store/ticket";
import useAllAssignees from "../hook/useAllAssignees";
import useCategory from "../hook/useCategory";
import useBlingTicketStatus from "../hook/useStatusData";
import { UseBlingTicketsParams } from "../hook/useTickets";
import { getUserData } from "../../../util/customers";
import { debounce } from "lodash";
import { ScrollView } from "react-native-gesture-handler";

const getWeekStartAndEnd = () => {
  const today = new Date();
  const currentDay = today.getDay();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - currentDay);
  const endOfWeek = new Date(today);
  endOfWeek.setDate(today.getDate() + (6 - currentDay));

  const formatDate = (date: any) => date?.toISOString()?.split("T")[0];

  return {
    startOfWeek: formatDate(startOfWeek),
    endOfWeek: formatDate(endOfWeek),
  };
};

const SearchFilter = ({
  onSearch,
  requestPayload,
  onChangeFilters,
  onChangeDate,
  isFilterApplied,
  clearFilters,
  onChangeAscDescValue,
  selectedFilter,
}: {
  onSearch: (query: string) => void;
  onChangeFilters: (key: string, value: string | any) => void;
  requestPayload: UseBlingTicketsParams;
  onChangeDate: (startDate: any, endDate: any) => void;
  onChangeAscDescValue: (sortBy: string, ascending: boolean) => void;
  isFilterApplied: boolean;
  clearFilters: () => void;
  selectedFilter: any;
}) => {
  const { ticketsAssignees } = useAllAssignees();
  const { ticketsCategory } = useCategory();
  const { ticketStatuses } = useBlingTicketStatus();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [openFilter, setOpenFilter] = useState(false);
  const { showArchiveModal, selectedTicketId } = useSelector(
    (state: State) => state.ticketSlice
  );
  const [userData, setUserData] = useState<any>(null);

  useEffect(() => {
    getUser();
  }, []);

  const getUser = async () => {
    const user = await getUserData();
    console.log(`"""""""""""""""""""first"""""""""""""""""""`)
    setUserData(user);
  };

  const debouncedSearch = useMemo(
    () =>
      debounce((text: string) => {
        onSearch(text);
      }, 500),
    [onSearch]
  );

  const handleSearch = (text: string) => {
    setQuery(text);
    debouncedSearch(text);
  };

  const handleOutsideClick = () => {
    if (showArchiveModal || openFilter) {
      setOpen(false);
      setOpenFilter(false);
      appDispatch(setSelectedTicketId(-1));
    }
  };

  const handleArcheiveModal = () => {
    appDispatch(setSelectedTicketId(-1));
    appDispatch(setShowArchiveModal(!showArchiveModal));
    setOpenFilter(false);
  };

  const handleFilterModal = () => {
    setOpenFilter(!openFilter);
    setOpen(false);
  };

  const { startOfWeek, endOfWeek } = getWeekStartAndEnd();

  return (
    <>
      <View style={styles.searchContainer}>
        <View style={styles.searchIcon}>
          <Icon name="search" color={AppColor.grey} size={18} />
        </View>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by title or ticket ID"
          value={query}
          onChangeText={handleSearch}
          placeholderTextColor={AppColor.grey}
        />
        <View style={styles.filters}>
          <TouchableOpacity onPress={handleArcheiveModal}>
            <MaterialIcon
              name="dots-horizontal-circle-outline"
              size={18}
              color={open ? AppColor.blueTextLink : AppColor.Charcoal}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleFilterModal}>
            <MaterialIcon
              name="filter-outline"
              size={18}
              color={openFilter ? AppColor.blueTextLink : AppColor.Charcoal}
            />
          </TouchableOpacity>
        </View>
        {showArchiveModal && selectedTicketId == -1 && (
          <ArchiveModal
            onPress={() => {
              onChangeFilters(
                "isArchive",
                requestPayload?.isArchive === false ? true : false
              );
              handleOutsideClick();
            }}
            title={
              requestPayload?.isArchive === false ? "Archive" : "UnArchive"
            }
          />
        )}
        {openFilter && (
          <View style={[styles.archeiveModal, styles.filterModal]}>
            <ScrollView
              style={styles.scrollar}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.imgContainer}>
                <Text style={[styles.headingText, { flex: 1 }]}>Filters</Text>
                {isFilterApplied && (
                  <TouchableOpacity
                    onPress={() => {
                      clearFilters();
                      handleFilterModal();
                    }}
                  >
                    <Text
                      style={[styles.headingText, { color: AppColor.primary }]}
                    >
                      Clear All
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.imgTextContainer}>
                <TouchableOpacity
                  onPress={() => {
                    onChangeFilters("assigneeId", userData?.agentId);
                    handleOutsideClick();
                  }}
                  style={[styles.imgContainer]}
                >
                  <View style={styles.iconContainer}>
                    <AssigneeIcon />
                  </View>
                  <Text style={styles.assigneeText}>Assigned to Me </Text>
                  {requestPayload?.assigneeId === userData?.agentId && (
                    <MaterialIcon
                      name="check"
                      size={20}
                      color={AppColor.primary}
                      style={styles.checkMarkIcon}
                    />
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    onChangeDate(startOfWeek, endOfWeek);
                    handleOutsideClick();
                  }}
                  style={styles.imgContainer}
                >
                  <View style={styles.iconContainer}>
                    <DateIcon />
                  </View>
                  <Text style={styles.assigneeText}>Due this Week</Text>
                  {requestPayload?.dueDateStart === startOfWeek &&
                    requestPayload?.dueDateEnd === endOfWeek && (
                      <MaterialIcon
                        name="check"
                        size={20}
                        color={AppColor.primary}
                        style={styles.checkMarkIcon}
                      />
                    )}
                </TouchableOpacity>
              </View>
              <View style={styles.fieldBlock}>
                <View style={{ position: "relative" }}>
                  <SelectDropdown
                    label="Category"
                    placeholder={"Category"}
                    options={ticketsCategory}
                    labelField={"name"}
                    valueField={"name"}
                    value={requestPayload?.ticketCategoryIds}
                    onSelect={(value: any) => {
                      onChangeFilters("ticketCategoryIds", value?.name);
                      handleOutsideClick();
                    }}
                  />
                  {selectedFilter?.ticketCategoryIds && (
                    <MaterialIcon
                      name="check"
                      size={20}
                      color={AppColor.primary}
                      style={styles.checkMarkIcon}
                    />
                  )}
                </View>
                <View style={{ position: "relative" }}>
                  <SelectDropdown
                    label="Priority"
                    placeholder={"Priority"}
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
                    onSelect={(value: any) => {
                      onChangeFilters("priority", value?.value);
                      handleOutsideClick();
                    }}
                    value={requestPayload?.priority}
                  />
                  {selectedFilter?.priority && (
                    <MaterialIcon
                      name="check"
                      size={20}
                      color={AppColor.primary}
                      style={styles.checkMarkIcon}
                    />
                  )}
                </View>
                <View style={{ position: "relative" }}>
                  <SelectDropdown
                    label="Status"
                    placeholder={"Status"}
                    options={ticketStatuses || []}
                    onSelect={(value: any) => {
                      onChangeFilters("ticketStatuses", value?.title);
                      handleOutsideClick();
                    }}
                    labelField={"title"}
                    valueField={"title"}
                    value={requestPayload?.ticketStatuses}
                  />
                  {selectedFilter?.ticketStatuses && (
                    <MaterialIcon
                      name="check"
                      size={20}
                      color={AppColor.primary}
                      style={styles.checkMarkIcon}
                    />
                  )}
                </View>
                <View style={{ position: "relative" }}>
                  <SelectDropdown
                    label="Assignee:"
                    labelIcon={<AssigneeIcon />}
                    placeholder="Assignee"
                    options={ticketsAssignees}
                    labelField="name"
                    valueField={"agentId"}
                    onSelect={(value: any) => {
                      onChangeFilters("assigneeId", value?.agentId);
                      handleOutsideClick();
                    }}
                    value={requestPayload?.assigneeId}
                  />
                  {selectedFilter?.assigneeId && (
                    <MaterialIcon
                      name="check"
                      size={20}
                      color={AppColor.primary}
                      style={styles.checkMarkIcon}
                    />
                  )}
                </View>
                <View style={{ position: "relative" }}>
                  <SelectDropdown
                    label="Due Date"
                    placeholder={"Due Date"}
                    options={[
                      {
                        label: "Ascending",
                        value: "true",
                      },
                      {
                        label: "Descending",
                        value: "false",
                      },
                    ]}
                    valueField={"value"}
                    labelField={"label"}
                    onSelect={(value: any) => {
                      onChangeAscDescValue("dueDate", value?.value);
                      handleOutsideClick();
                    }}
                    value={requestPayload?.ascending}
                  />
                  {selectedFilter?.dueDate && (
                    <MaterialIcon
                      name="check"
                      size={20}
                      color={AppColor.primary}
                      style={styles.checkMarkIcon}
                    />
                  )}
                </View>
                <View style={{ position: "relative" }}>
                  <SelectDropdown
                    label="Updated Date"
                    placeholder={"Updated Date"}
                    options={[
                      {
                        label: "Ascending",
                        value: true,
                      },
                      {
                        label: "Descending",
                        value: false,
                      },
                    ]}
                    valueField={"value"}
                    labelField={"label"}
                    onSelect={(value: any) => {
                      onChangeAscDescValue("updatedDate", value?.value);
                      handleOutsideClick();
                    }}
                    value={requestPayload?.ascending}
                  />
                  {selectedFilter?.updatedDate && (
                    <MaterialIcon
                      name="check"
                      size={20}
                      color={AppColor.primary}
                      style={styles.checkMarkIcon}
                    />
                  )}
                </View>
              </View>
            </ScrollView>
          </View>
        )}
      </View>
      {open || openFilter ? (
        <TouchableOpacity onPress={handleOutsideClick} style={styles.overlay} />
      ) : null}
    </>
  );
};

const styles = StyleSheet.create({
  searchContainer: {
    zIndex: 2,
  },
  searchInput: {
    borderColor: AppColor.inputBorder,
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 20,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: AppFontFamily.INTER_REGULAR,
    color: AppColor.Charcoal,
    paddingLeft: 40,
  },
  searchIcon: {
    position: "absolute",
    left: 10,
    top: 11,
  },
  filters: {
    flexDirection: "row",
    position: "absolute",
    right: 10,
    top: 11,
    columnGap: 10,
  },
  filterModal: {
    width: 240,
    right: 0,
    top: 50,
    alignItems: "flex-start",
    maxHeight: 400,
  },
  headingText: {
    fontFamily: AppFontFamily.INTER_MEDIUM,
    fontSize: 14,
    color: AppColor.greyBlue,
    paddingBottom: 30,
  },
  imgTextContainer: {
    rowGap: 15,
    borderBottomColor: "#AEB3BB3D",
    paddingBottom: 30,
    borderBottomWidth: 2,
    width: "100%",
    marginBottom: 20,
  },
  imgContainer: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 10,
  },
  assigneeText: {
    fontSize: 12,
    color: AppColor.Charcoal,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  fieldBlock: {
    width: "100%",
    rowGap: 15,
  },
  scrollar: {
    width: "100%",
    flex: 1,
  },
  iconContainer: {
    width: 20,
    alignItems: "center",
  },
  overlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    backgroundColor: "transparent",
    zIndex: 1,
    width: 1000,
    left: -20,
    right: -20,
  },
  archeiveModal: {
    shadowColor: "rgba(0, 0, 0, 0.051)",
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 5,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    backgroundColor: AppColor.white,
    padding: 15,
    borderRadius: 10,
    position: "absolute",
    top: 42,
    right: 30,
    width: 130,
    alignItems: "center",
    zIndex: 10,
  },
  checkMarkIcon: {
    position: "absolute",
    right: 10,
    top: 0,
  },
});

export default SearchFilter;
