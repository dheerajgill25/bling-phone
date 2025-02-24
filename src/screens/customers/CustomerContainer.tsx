import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
} from "react-native";
import { AppFontFamily } from "../../theme/AppFontFamily";
import TableComponent from "./components/TableComponent";
import Pagination from "./components/Pagination";
import { navigationRef } from "../../util/navigation";
import { getCrmSummary, getCustomerTableData } from "../../util/customers";
import { useIsFocused } from "@react-navigation/native";
import AppTextInput from "../../components/UI/AppTextInput";
import { ActivityIndicator } from "react-native-paper";
import AppText from "../../components/UI/AppText";
import { AppColor } from "../../theme";
const TotalCustomer = require("../../../assets/new/total_customer.png");
const HotLead = require("../../../assets/new/hot_leads.png");
const WarmLeads = require("../../../assets/new/warm_leads.png");
const NotSelected = require("../../../assets/new/not_selected.png");
const colors = {
  background: "#fff",
  headerText: "#000",
  statBoxBackground: "#F0F0F0",
  statBoxBorder: "rgba(234, 236, 240, 1)",
  statNumber: "#101828",
  statLabel: "#475467",
  searchInputBorder: "#ccc",
  searchButtonBackground: "#7C54F7",
  searchButtonText: "#fff",
  paginationBackground: "#fff",
};

const CustomerContainer: React.FC = ({ route }: any) => {
  const sort = route?.params?.filter;
  const [customerData, setCustomerData] = useState<any>({});
  const [summaryData, setSummaryData] = useState<any>({});
  const isFocused = useIsFocused();
  const [currentPage, setCurrentPage] = useState(0);
  const [firstName, setFirstName] = useState("");
  const [searchTimeout, setSearchTimeout] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    getTableData();
  }, [isFocused, currentPage, sort]);

  const getTableData = async () => {
    const _data = await getCustomerTableData(
      currentPage,
      firstName.length > 1 ? firstName : "",
      sort
    );
    const _summary = await getCrmSummary();
    setSummaryData(_summary?.data);
    setCustomerData(_data);
    setIsLoading(false);
  };

  const handleSearchInputChange = (text: string) => {
    setCurrentPage(0);
    setFirstName(text);
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
    const timeout = setTimeout(() => {
      getTableData();
    }, 1000); // 500ms delay
    setSearchTimeout(timeout);
  };
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
        <AppText style={{ color: AppColor.textPrimary }}>Loading</AppText>
      </View>
    );
  }
  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 50 }}
        nestedScrollEnabled={true}
      >
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Image source={TotalCustomer} style={styles.icons} />
            <Text style={styles.statLabel}>Total Customers</Text>
            <Text style={styles.statNumber}>{summaryData?.total}</Text>
          </View>
          <View style={styles.statBox}>
            <Image source={HotLead} style={styles.icons} />

            <Text style={styles.statLabel}>Hot Leads</Text>
            <Text style={styles.statNumber}>{summaryData?.hot}</Text>
          </View>
          <View style={styles.statBox}>
            <Image source={WarmLeads} style={styles.icons} />

            <Text style={styles.statLabel}>Warm Leads</Text>
            <Text style={styles.statNumber}>{summaryData?.warm}</Text>
          </View>
          <View style={styles.statBox}>
            <Image source={NotSelected} style={styles.icons} />

            <Text style={styles.statLabel}>Not Selected</Text>
            <Text style={styles.statNumber}>{summaryData?.other}</Text>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <AppTextInput
            inputStyle={styles.searchInput}
            placeholder="Search Name"
            value={firstName}
            onChangeText={handleSearchInputChange}
            placeholderTextColor={"gray"}
            label={""}
            containerStyle={{ flex: 1, marginBottom: 0 }}
          />
          <TouchableOpacity
            onPress={() => navigationRef.navigate("Filters")}
            style={styles.searchButton}
          >
            <Text style={styles.searchButtonText}>Options</Text>
          </TouchableOpacity>
        </View>
        <TableComponent tableData={customerData?.content} />
      </ScrollView>
      {customerData &&
        customerData?.content &&
        customerData?.content?.length > 0 && (
          <View style={styles.paginationComponent}>
            <Pagination
              totalPages={customerData?.totalPages}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
            />
          </View>
        )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerText: {
    fontSize: 18,
    color: colors.headerText,
  },
  statsContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    padding: 16,
  },
  statBox: {
    margin: 4,
    backgroundColor: colors.statBoxBackground,
    borderRadius: 8,
    minWidth: 150,
    borderWidth: 1,
    borderColor: colors.statBoxBorder,
    paddingVertical: 20,
    paddingHorizontal: 16,
    shadowColor: "#fff",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    flex: 1,
    elevation: 5,
  },
  statNumber: {
    fontSize: 30,
    color: colors.statNumber,
    fontFamily: AppFontFamily.INTER_BOLD,
    lineHeight: 38,
  },
  statLabel: {
    fontSize: 14,
    color: colors.statLabel,
    fontFamily: AppFontFamily.INTER_REGULAR,
    lineHeight: 20,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    width: "100%",
    gap: 10,
  },
  searchInput: {
    paddingVertical: 5,
    // borderWidth: 1,
    // borderColor: colors.searchInputBorder,
    // borderRadius: 8,
    marginRight: 8,
    color: colors.headerText,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  searchButton: {
    backgroundColor: colors.searchButtonBackground,
    padding: 8,
    borderRadius: 8,
  },

  searchButtonText: {
    color: colors.searchButtonText,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  paginationComponent: {
    position: "absolute",
    bottom: -10,
    left: 0,
    right: 0,
    backgroundColor: colors.paginationBackground,
  },
  icons: {
    height: 20,
    width: 20,
  },
});

export default CustomerContainer;
