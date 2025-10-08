import React, {
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
} from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { ActivityIndicator } from "react-native-paper";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { AppColor } from "../../theme";
import TableComponent from "./components/TableComponent";
import Pagination from "./components/Pagination";
import AppTextInput from "../../components/UI/AppTextInput";
import AppText from "../../components/UI/AppText";
import { navigationRef } from "../../util/navigation";
import { getCrmSummary, getCustomerTableData } from "../../util/customers";
import { useSelector } from "react-redux";
import { State } from "../../store/app";

const TotalCustomer = require("../../../assets/new/total_customer.png");
const HotLead = require("../../../assets/new/hot_leads.png");
const WarmLeads = require("../../../assets/new/warm_leads.png");
const NotSelected = require("../../../assets/new/not_selected.png");

const colors = {
  background: AppColor.white,
  headerText: AppColor.black,
  statBoxBackground: AppColor.FlashWhite,
  statBoxBorder: "rgba(234, 236, 240, 1)",
  statNumber: AppColor.darkJungleGreen,
  statLabel: AppColor.slate700,
  searchInputBorder: AppColor.greyCCC,
  searchButtonBackground: AppColor.purple,
  searchButtonText: AppColor.white,
  paginationBackground: AppColor.white,
};

const CustomerContainer: React.FC = ({ route }: any) => {
  const sort = route?.params?.filter;
  const isFocused = useIsFocused();
const userData = useSelector((state: State) => state.appUser.userData);
  // State variables
  const [customerData, setCustomerData] = useState<any>(null);
  const [summaryData, setSummaryData] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [firstName, setFirstName] = useState("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const dataCache = useRef<{ tableData: any; summaryData: any }>({
    tableData: null,
    summaryData: null,
  });

  const getTableData = useCallback(async () => { 
    setIsLoading(true);
    try {
      const [tableResponse, summaryResponse] = await Promise.all([
         getCustomerTableData(
          currentPage,
          firstName.length > 1 ? firstName : "",
          sort,
          userData // Pass userData here
        ),
        getCrmSummary(userData),
      ]);

      // Always update state
      setCustomerData({ ...tableResponse });
      setSummaryData({ ...summaryResponse?.data });

      // Update cache
      dataCache.current.tableData = tableResponse;
      dataCache.current.summaryData = summaryResponse?.data;
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, firstName, sort,userData?.client?.id]);

  // Reset cache when filters change and fetch new data
  useEffect(() => {
    dataCache.current = { tableData: null, summaryData: null };
    getTableData();
  }, [firstName, currentPage, sort, isFocused,userData?.client?.id]);
 
  const handleSearchInputChange = (text: string) => {
    setCurrentPage(0);
    setFirstName(text);
      if (searchTimeoutRef.current) {
    clearTimeout(searchTimeoutRef.current);
  }

  searchTimeoutRef.current = setTimeout(() => {
    getTableData();
  }, 800);
  };

  const memoizedSummary = useMemo(() => summaryData || {}, [summaryData]);
  if (isLoading && !customerData) {
    return (
      <View style={styles.loaderContainer}>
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
        {/* Summary Stats */}
        <View style={styles.statsContainer}>
          {[
            {
              label: "Total Customers",
              value: memoizedSummary?.total,
              icon: TotalCustomer,
            },
            { label: "Hot Leads", value: memoizedSummary?.hot, icon: HotLead },
            {
              label: "Warm Leads",
              value: memoizedSummary?.warm,
              icon: WarmLeads,
            },
            {
              label: "Not Selected",
              value: memoizedSummary?.other,
              icon: NotSelected,
            },
          ].map((item, index) => (
            <View key={index} style={styles.statBox}>
              <Image source={item.icon} style={styles.icons} />
              <Text style={styles.statLabel}>{item.label}</Text>
              <Text style={styles.statNumber}>{item.value ?? 0}</Text>
            </View>
          ))}
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <AppTextInput
            inputStyle={styles.searchInput}
            placeholder="Search Name"
            value={firstName}
            onChangeText={handleSearchInputChange}
            placeholderTextColor={"gray"}
            label={"  "}
            containerStyle={{ flex: 1, marginBottom: 0 }}
          />
          <TouchableOpacity
            onPress={() => navigationRef.navigate("Filters")}
            style={styles.searchButton}
          >
            <Text style={styles.searchButtonText}>Options</Text>
          </TouchableOpacity>
        </View>

        {/* Customer Table */}
        <TableComponent tableData={customerData?.content} />
      </ScrollView>

      {/* Pagination */}
      {customerData?.content?.length > 0 && (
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

export default CustomerContainer;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loaderContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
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
    flex: 1,
    elevation: 5,
  },
  statNumber: {
    fontSize: 30,
    color: colors.statNumber,
    fontFamily: AppFontFamily.INTER_BOLD,
  },
  statLabel: {
    fontSize: 14,
    color: colors.statLabel,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    width: "100%",
    gap: 10,
  },
  searchInput: {
    paddingVertical: 8,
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
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  paginationComponent: {
    position: "absolute",
    bottom: -10,
    left: 0,
    right: 0,
    backgroundColor: colors.paginationBackground,
  },
  icons: { height: 20, width: 20 },
});
