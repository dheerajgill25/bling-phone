import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import moment from "moment";
import { navigationRef } from "../../../util/navigation";
type ClientData = {
  additionalColumns?: any;
  city?: string | null;
  client?: string | null;
  clientId: number;
  createdDate: string;
  createdDateEnd?: string | null;
  createdDateStart?: string | null;
  crmExtended?: any;
  email?: string | null;
  externalSource?: string | null;
  fbId?: string | null;
  firstName?: string | null;
  fullName?: string | null;
  id: number;
  ids?: any;
  instaId?: string | null;
  labels?: any;
  lastContactDate: string;
  lastContactSource: string;
  lastContactedDateEnd?: string | null;
  lastContactedDateStart?: string | null;
  lastName?: string | null;
  middleName?: string | null;
  operatorId?: number | null;
  operatorName?: string | null;
  phone: string;
  saleAmount: number;
  state?: string | null;
  status?: string | null;
  tag?: string | null;
  updatedDate: string;
  updatedDateEnd?: string | null;
  updatedDateStart?: string | null;
  zipcode?: string | null;
};

const TableComponent: React.FC<{ tableData: ClientData[] }> = ({
  tableData,
}) => {
  const [data, setData] = useState<ClientData[]>([]);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [sortColumn, setSortColumn] = useState<string>("phone");
  useEffect(() => {
    setData(tableData || []);
  }, [tableData]);
  const sortData = (column: string) => {
    const newData = [...data];
    const order = sortOrder === "asc" ? "desc" : "asc";
    setSortOrder(order);
    setSortColumn(column);

    newData.sort((a, b) => {
      if (a[column as keyof ClientData] < b[column as keyof ClientData]) {
        return order === "asc" ? -1 : 1;
      }
      if (a[column as keyof ClientData] > b[column as keyof ClientData]) {
        return order === "asc" ? 1 : -1;
      }
      return 0;
    });

    setData(newData);
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <TouchableOpacity
        style={styles.headerCell}
        onPress={() => sortData("phone")}
      >
        <Text style={styles.headerText}>Name</Text>
        <Icon
          name={
            sortColumn === "phone" && sortOrder === "asc"
              ? "arrow-up"
              : "arrow-down"
          }
          size={16}
        />
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.headerCell}
        onPress={() => sortData("lastContactDate")}
      >
        <Text style={styles.headerText}>Last Contact</Text>
        <Icon
          name={
            sortColumn === "lastContactDate" && sortOrder === "asc"
              ? "arrow-up"
              : "arrow-down"
          }
          size={16}
        />
      </TouchableOpacity>
      <View style={[styles.headerCell, { maxWidth: 50 }]}></View>
    </View>
  );

  const renderItem = ({ item }: { item: ClientData }) => (
    <View style={styles.rowContainer}>
      <View style={styles.cell}>
        <Text style={styles.name}>{item?.firstName || item?.phone}</Text>
      </View>
      <View style={styles.cell}>
        <Text style={styles.name}>
          {moment(item.lastContactDate).format("MM/DD/YYYY")}
        </Text>
      </View>
      <TouchableOpacity
        onPress={() =>
          navigationRef.navigate("AddContact", {
            req: { isView: true, ...item },
          })
        }
        style={[styles.cell, { maxWidth: 50 }]}
      >
        <Icon name="eye" size={16} color="#98A2B3" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderHeader()}
      <FlatList
        data={data}
        keyExtractor={(item) => item?.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ height: 280 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  headerContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#F9FAFB",
  },
  headerCell: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    maxWidth: 175,
  },
  headerText: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: AppFontFamily.JOSEFIN_REGULAR,
    color: "#475467",
  },
  rowContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 1,
    borderColor: "#EAECF0",
  },
  cell: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontFamily: AppFontFamily.JOSEFIN_REGULAR,
    lineHeight: 20,
    color: "#475467",
  },
});

export default TableComponent;
