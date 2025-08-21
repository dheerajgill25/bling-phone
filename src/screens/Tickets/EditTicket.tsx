import { SafeAreaView, ScrollView, View, Text, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, } from "react-native";
import React, { useCallback, useMemo, useState } from "react";
import { AppColor } from "../../theme";
import Icon from "react-native-vector-icons/Entypo";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StackParamList } from "../types";
import styles from "./styles";
import DescriptionTab from "../../components/Tickets/DescriptionTab";
import CommentsAndAttachments from "../../components/Tickets/CommentsAndAttachments";
import useAddComments from "../CreateTicket/hook/useAddComment";
import { appDispatch } from "../../store/app";
import { showToast } from "../../store/toast";

type TeditTicketProp = NativeStackScreenProps<StackParamList, "EditTicket">;

const EditTicket = ({ route }: TeditTicketProp) => {
    const [isOpen, setIsOpen] = useState(false);
    const [commentAdded, setCommentAdded] = useState(false);
    const [selectedValue, setSelectedValue] = useState("Description");
    const options = ["Description", "Comments", "Attachments"];
    const [comment, setComment] = useState<string>("");
    const [activeTab, setActiveTab] = useState("Comments");
    const { doCreateComments, loading } = useAddComments();

    const toggleDropdown = () => {
        setIsOpen(!isOpen);
    };

    const handleOptionPress = (option: string) => {
        setSelectedValue(option);
        setIsOpen(false);
    };

    const handleAddComments = useCallback(() => {
        if (!!comment) {
            doCreateComments(comment, (success) => {
                setCommentAdded(success);
            });
        } else {
            appDispatch(
                showToast({ visible: true, message: "Please add a comment first" })
            );
        }
    }, [doCreateComments]);

    const isButtonDisabled = useMemo(() => {
        return !comment || !comment.trim();
    }, [comment]);

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                keyboardVerticalOffset={120}
            >
                <ScrollView
                    nestedScrollEnabled
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="always"
                >
                    <TouchableWithoutFeedback onPress={() => setIsOpen(false)}>
                        <View style={{ paddingBottom: 30, flex: 1 }}>
                            <View style={styles.headingBlock}>
                                <View style={styles.breadcrumbs}>
                                    <Text style={styles.breadcrumbsText}>Ticket</Text>
                                    <Text style={styles.breadcrumbsText}>&gt;</Text>
                                    <Text style={styles.breadcrumbsText}>
                                        #{route.params?.id}
                                    </Text>
                                </View>
                                <TouchableOpacity
                                    style={styles.dropdown}
                                    onPress={toggleDropdown}
                                >
                                    <Text style={styles.dropdownText}>{selectedValue}</Text>
                                    <Icon
                                        name="chevron-small-down"
                                        size={14}
                                        color={AppColor.Charcoal}
                                    />
                                    {isOpen && (
                                        <View style={styles.dropdownBox}>
                                            {options.map((option, index) => (
                                                <TouchableOpacity
                                                    key={option}
                                                    style={[
                                                        styles.option,
                                                        index === options.length - 1 && styles.lastOption,
                                                    ]}
                                                    onPress={() => handleOptionPress(option)}
                                                >
                                                    <Text style={styles.optionText}>{option}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    )}
                                </TouchableOpacity>
                            </View>

                            {selectedValue === "Description" && <DescriptionTab />}
                            {selectedValue === "Comments" ||
                                selectedValue === "Attachments" ? (
                                <CommentsAndAttachments
                                    comment={comment}
                                    setComment={setComment}
                                    selectedValue={selectedValue}
                                    commentAdded={commentAdded}
                                    setCommentAdded={setCommentAdded}
                                    setActiveTab={setActiveTab}
                                    activeTab={activeTab}

                                />
                            ) : null}
                        </View>
                    </TouchableWithoutFeedback>
                </ScrollView>
                {(selectedValue === "Comments" && activeTab === "Activity") ||
                    selectedValue === "Attachments" ? (
                    ""
                ) : selectedValue === "Comments" && activeTab === "Comments" ? (
                    <View style={styles.btnGroup}>
                        <TouchableOpacity
                            onPress={() => setSelectedValue("Description")}
                            style={styles.outlinebtn}
                        >
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            disabled={isButtonDisabled}
                            onPress={handleAddComments}
                            style={[
                                styles.outlinebtn,
                                styles.filledBtn,
                                { opacity: isButtonDisabled ? 0.6 : 1 },
                            ]}
                        >
                            {loading ? (
                                <ActivityIndicator />
                            ) : (
                                <>
                                    <Text style={styles.saveText}>
                                        {selectedValue === "Comments" && activeTab === "Comments"
                                            ? "Add Comment"
                                            : "Create Ticket"}
                                    </Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                ) : null}
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default EditTicket;
