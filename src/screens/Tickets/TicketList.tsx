import { SafeAreaView, StyleSheet, View, Text, TouchableOpacity, FlatList, ActivityIndicator, } from "react-native";
import React, { useState, useEffect, useCallback, useMemo, useLayoutEffect } from "react";
import { AppColor, AppFontFamily } from "../../theme";
import SearchFilter from "../../components/Tickets/SearchFilter";
import Icon from "react-native-vector-icons/Ionicons";
import TicketCard from "../../components/Tickets/TicketCard";
import { navigationRef } from "./../../util/navigation";
import { ITicketStatus, setIsUpdate, setSelectedTicketId, } from "./../../store/ticket";
import useBlingTickets, { UseBlingTicketsParams } from "../../hooks/tickets/useTickets";
import { appDispatch } from "../../store/app";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import AppHeader from "../../components/AppHeader";
import { DrawerHeaderProps } from "@react-navigation/drawer";
import { NativeStackHeaderProps } from "@react-navigation/native-stack";
import moment from "moment";

const TicketList = () => {
    const [requestPayload, setRequestPayload] = useState<UseBlingTicketsParams>({
        page: 0,
        pageSize: 10,
        sortBy: "updatedDate",
        ascending: false,
        isArchive: false,
    });
    const [isFilterApplied, setIsFilterApplied] = useState<boolean>(false);
    const [selectedFilter, setSelectedFilter] = useState<object>({});
    const navigation = useNavigation();
    const {
        loading,
        error,
        fetchBlingTickets,
        totalPages,
        loadingMore,
        tickets,
        setLoadingMore,
        totalLength,
    } = useBlingTickets();

    useFocusEffect(
        React.useCallback(() => {
            fetchBlingTickets(requestPayload);
        }, [requestPayload])
    );

    useEffect(() => {
        fetchBlingTickets(requestPayload);
    }, [requestPayload]);

    React.useEffect(() => {
        const unsubscribe = navigation.addListener("blur", () => {
            setRequestPayload({
                page: 0,
                pageSize: 10,
                sortBy: "updatedDate",
                ascending: false,
                isArchive: false,
            });
        });

        return unsubscribe;
    }, [navigation]);

    const filteredTickets = useMemo(() => {
        return tickets;
    }, [tickets]);

    const editTicket = (id: number) => {
        navigationRef.navigate("EditTicket", { id });
        appDispatch(setIsUpdate(false));
    };

    const formatDate = (dateString: any) => {
        const date = new Date(dateString);
        return moment(date).format("DD-MM-YYYY");
    };

    const renderTicket = ({ item }: { item: ITicketStatus }) => (
        <TicketCard
            key={item.id}
            id={item.id}
            assigneeName={item.assignee}
            title={item.title}
            date={formatDate(item.dueDate)}
            onPress={() => editTicket(item.id)}
            ticketStatus={item.ticketStatus}
            priorityStatus={item.priority}
            isArchive={item.isArchive}
            fetchBlingTickets={fetchTickets}
        />
    );

    const renderFooter = () => {
        if (!loadingMore || tickets?.length < 8) return null;
        return (
            <View style={{ paddingBottom: 30 }}>
                <ActivityIndicator animating size="large" />
            </View>
        );
    };

    const loadMore = () => {
        setIsFilterApplied(false);
        if (!loadingMore && !isFilterApplied && requestPayload.page < totalPages) {
            setLoadingMore(true);
            setRequestPayload({
                ...requestPayload,
                page: requestPayload?.page + 1,
            });
        }
    };

    const clearFilters = useCallback(() => {
        setRequestPayload({
            page: 0,
            pageSize: 10,
        });
        setSelectedFilter({});
        setIsFilterApplied(false);
    }, [setRequestPayload, setIsFilterApplied]);

    const fetchTickets = () => {
        fetchBlingTickets(requestPayload);
    };

    useLayoutEffect(() => {
        navigation.setOptions({
            headerShown: true,
            header: (props: React.JSX.IntrinsicAttributes & (DrawerHeaderProps | NativeStackHeaderProps)) => (
                <AppHeader {...props} />
            ),
        });
    }, [navigation]);

    if (loading) {
        return (
            <View style={styles.activityIndicatorBox}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.mainContentContainer}>
                <SearchFilter
                    requestPayload={requestPayload}
                    onSearch={(query) => {
                        const isOnlyNumbers = /^\d+$/.test(query);
                        setRequestPayload({
                            ...requestPayload,
                            page: 0,
                            ...(isOnlyNumbers
                                ? { id: query, title: undefined }
                                : { title: query, id: undefined }),
                        });
                    }}
                    onChangeFilters={(key, value) => {
                        setRequestPayload({ ...requestPayload, page: 0, [key]: value });
                        setIsFilterApplied(requestPayload.isArchive ? false : true);
                        appDispatch(setIsUpdate(false));
                        setSelectedFilter({ ...selectedFilter, [key]: true });
                    }}
                    onChangeDate={(startDate: any, endDate: any) => {
                        setIsFilterApplied(requestPayload.isArchive ? false : true);
                        setRequestPayload({
                            ...requestPayload,
                            page: 0,
                            dueDateStart: startDate,
                            dueDateEnd: endDate,
                        });
                        appDispatch(setIsUpdate(false));
                        setSelectedFilter({ ...selectedFilter, ["dueDate"]: true });
                    }}
                    onChangeAscDescValue={(sortBy: string, ascending: boolean) => {
                        setIsFilterApplied(requestPayload.isArchive ? false : true);
                        setRequestPayload({
                            ...requestPayload,
                            page: 0,
                            sortBy: sortBy,
                            ascending: ascending,
                        });
                        appDispatch(setIsUpdate(false));
                        setSelectedFilter({
                            ...selectedFilter,
                            [sortBy]: true,
                        });
                    }}
                    isFilterApplied={isFilterApplied}
                    clearFilters={clearFilters}
                    selectedFilter={selectedFilter}
                />
                <View style={styles.pageHeader}>
                    <Text style={styles.pageHeading}>Tickets List ({totalLength})</Text>
                    <TouchableOpacity
                        style={styles.createListBtn}
                        onPress={() => {
                            navigationRef.navigate("CreateTicket");
                            appDispatch(setSelectedTicketId(-1));
                        }}
                    >
                        <Icon
                            name="add-circle-outline"
                            color={AppColor.darkJungleGreen}
                            size={14}
                        />
                        <Text style={styles.createText}>Create Ticket</Text>
                    </TouchableOpacity>
                </View>

                <FlatList
                    showsVerticalScrollIndicator={false}
                    data={filteredTickets}
                    keyExtractor={(item, index) => `${index}${item.id.toString()}`}
                    renderItem={renderTicket}
                    contentContainerStyle={styles.ticketContainer}
                    ListFooterComponent={renderFooter}
                    onEndReached={loadMore}
                    onEndReachedThreshold={0.4}
                    extraData={filteredTickets}
                    ListEmptyComponent={
                        <Text style={[styles.pageHeading, { textAlign: "center" }]}>
                            No tickets available.
                        </Text>
                    }
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: AppColor.white,
    },
    mainContentContainer: {
        flex: 1,
        backgroundColor: AppColor.white,
        paddingTop: 20,
        paddingHorizontal: 15,
    },
    pageHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingTop: 25,
        paddingBottom: 35,
    },
    pageHeading: {
        fontFamily: AppFontFamily.INTER_MEDIUM,
        fontSize: 14,
        color: AppColor.darkJungleGreen,
    },
    createText: {
        fontFamily: AppFontFamily.INTER_MEDIUM,
        fontSize: 12,
        color: AppColor.darkJungleGreen,
    },
    createListBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        height: 27,
        borderRadius: 4,
        backgroundColor: AppColor.ghostWhite,
        width: 110,
        columnGap: 5,
    },
    ticketContainer: {
        rowGap: 20,
        paddingBottom: 10,
        paddingHorizontal: 5,
    },
    activityIndicatorBox: {
        flex: 1,
        backgroundColor: AppColor.white,
        alignItems: "center",
        justifyContent: "center",
    },
});

export default TicketList;
