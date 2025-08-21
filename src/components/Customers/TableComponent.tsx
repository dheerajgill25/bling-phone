import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, FlatList, StyleSheet, } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { navigationRef } from "../../util/navigation";
import AppText from "../../components/UI/AppText";

type TClientData = {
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

const TableComponent: React.FC<{ tableData: TClientData[] }> = ({
    tableData,
}) => {
    const [data, setData] = useState<TClientData[]>([]);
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
            if (a[column as keyof TClientData] < b[column as keyof TClientData]) {
                return order === "asc" ? -1 : 1;
            }
            if (a[column as keyof TClientData] > b[column as keyof TClientData]) {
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
                onPress={() => sortData("fullName")}
            >
                <Text style={styles.headerText}>Name</Text>
                <Icon
                    name={
                        sortColumn === "fullName" && sortOrder === "asc"
                            ? "arrow-up"
                            : "arrow-down"
                    }
                    size={16}
                />
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.headerCell}
                onPress={() => sortData("phone")}
            >
                <Text style={styles.headerText}>Phone</Text>
                <Icon
                    name={
                        sortColumn === "phone" && sortOrder === "asc"
                            ? "arrow-up"
                            : "arrow-down"
                    }
                    size={16}
                />
            </TouchableOpacity>
        </View>
    );

    const renderItem = ({ item }: { item: TClientData }) => (
        <TouchableOpacity
            onPress={() =>
                navigationRef.navigate("AddNewContact", {
                    req: { isView: true, ...item },
                })
            }
            activeOpacity={0.6}
            style={styles.rowContainer}
        >
            <View style={styles.cell}>
                <Text style={styles.name}>
                    {item?.fullName || `~ unsaved contact ~`}
                </Text>
            </View>
            <View style={styles.cell}>
                <Text style={styles.name}>{item?.phone}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {renderHeader()}
            <FlatList
                data={data}
                keyExtractor={(item) => item?.id.toString()}
                renderItem={renderItem}
                nestedScrollEnabled={true}
                ListEmptyComponent={
                    <>
                        <View style={styles.noResult}>
                            <AppText style={styles.noResultText}>No Results</AppText>
                            <AppText style={styles.noResultTextDescription}>
                                There were no results found.
                            </AppText>
                        </View>
                    </>
                }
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
        justifyContent: "space-between",
    },
    headerCell: {
        flexDirection: "row",
        alignItems: "center",
    },
    headerText: {
        fontSize: 12,
        lineHeight: 18,
        fontFamily: AppFontFamily.INTER_REGULAR,
        color: "#475467",
    },
    rowContainer: {
        flexDirection: "row",
        alignItems: "center",
        padding: 12,
        borderBottomWidth: 1,
        borderColor: "#EAECF0",
        justifyContent: "space-between",
    },
    cell: {},
    name: {
        fontSize: 14,
        fontFamily: AppFontFamily.INTER_REGULAR,
        lineHeight: 20,
        color: "#475467",
    },
    noResult: {
        flex: 1,
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 5,
    },
    noResultText: {
        fontSize: 16,
        color: "#344054",
    },
    noResultTextDescription: {
        fontSize: 13,
        color: "#344054",
    },
});

export default TableComponent;
