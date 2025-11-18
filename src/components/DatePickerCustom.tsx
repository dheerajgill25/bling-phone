import React, { useState } from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";

const days = ["S", "M", "T", "W", "T", "F", "S"];

interface Props {
    visible: boolean;
    onClose: () => void;
    onConfirm: (date: string) => void;
}

const DatePickerCustom: React.FC<Props> = ({ visible, onClose, onConfirm }) => {
    const today = new Date();
    const [currentMonth, setCurrentMonth] = useState(today.getMonth());
    const [currentYear, setCurrentYear] = useState(today.getFullYear());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();

    const emptyDays = Array(firstDay).fill(undefined);
    const datesArray = [
        ...emptyDays,
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];

    const handleMonthChange = (direction: "prev" | "next") => {
        if (direction === "prev") {
            if (currentMonth === 0) {
                setCurrentMonth(11);
                setCurrentYear(currentYear - 1);
            } else {
                setCurrentMonth(currentMonth - 1);
            }
        } else {
            if (currentMonth === 11) {
                setCurrentMonth(0);
                setCurrentYear(currentYear + 1);
            } else {
                setCurrentMonth(currentMonth + 1);
            }
        }
    };

    const handleSet = () => {
        if (!selectedDate) return;
        const yyyy = selectedDate.getFullYear();
        const mm = String(selectedDate.getMonth() + 1).padStart(2, "0");
        const dd = String(selectedDate.getDate()).padStart(2, "0");
        onConfirm(`${yyyy}-${mm}-${dd}`);
        onClose();
    };

    const handleClear = () => {
        setSelectedDate(null);
    };

    return (
        <Modal visible={visible} transparent animationType="slide">
            <View style={styles.overlay}>
                <View style={styles.box}>
                    {/* HEADER */}
                    <View style={styles.header}>
                        <Text style={styles.headerYear}>{currentYear}</Text>
                        <Text style={styles.headerDate}>
                            {selectedDate
                                ? selectedDate.toDateString()
                                : today.toDateString()}
                        </Text>
                    </View>

                    {/* MONTH SELECTOR */}
                    <View style={styles.monthRow}>
                        <TouchableOpacity onPress={() => handleMonthChange("prev")}>
                            <Text style={styles.arrow}>{"<"}</Text>
                        </TouchableOpacity>

                        <Text style={styles.monthText}>
                            {new Date(currentYear, currentMonth).toLocaleString("default", {
                                month: "long",
                            })}{" "}
                            {currentYear}
                        </Text>

                        <TouchableOpacity onPress={() => handleMonthChange("next")}>
                            <Text style={styles.arrow}>{">"}</Text>
                        </TouchableOpacity>
                    </View>

                    {/* WEEK ROW */}
                    <View style={styles.weekRow}>
                        {days.map((d) => (
                            <Text key={d} style={styles.weekDay}>
                                {d}
                            </Text>
                        ))}
                    </View>

                    {/* DATES GRID */}
                    <View style={styles.grid}>
                        {datesArray.map((date, index) =>
                            date ? (
                                <TouchableOpacity
                                    key={index}
                                    onPress={() =>
                                        setSelectedDate(new Date(currentYear, currentMonth, date))
                                    }
                                    style={[
                                        styles.dateCell,
                                        selectedDate &&
                                        selectedDate.getDate() === date &&
                                        selectedDate.getMonth() === currentMonth &&
                                        styles.selectedCell,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.dateText,
                                            selectedDate &&
                                            selectedDate.getDate() === date &&
                                            selectedDate.getMonth() === currentMonth &&
                                            styles.selectedDateText,
                                        ]}
                                    >
                                        {date}
                                    </Text>
                                </TouchableOpacity>
                            ) : (
                                <View key={index} style={styles.dateCell} />
                            )
                        )}
                    </View>

                    {/* BUTTONS */}
                    <View style={styles.buttonsRow}>
                        <TouchableOpacity onPress={handleClear}>
                            <Text style={styles.clear}>CLEAR</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.cancel}>CANCEL</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={handleSet}>
                            <Text style={styles.set}>SET</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

export default DatePickerCustom;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        paddingHorizontal: 20,
    },
    box: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 20,
        // borderRadius: 10,
    },
    header: { backgroundColor: "#009688", padding: 20 },
    headerYear: { color: "white", fontSize: 14 },
    headerDate: { color: "white", fontSize: 22, marginTop: 5 },
    monthRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        padding: 15,
    },
    arrow: { fontSize: 22, color: "#333" },
    monthText: { fontSize: 18, color: "#333" },
    weekRow: {
        flexDirection: "row",
        justifyContent: "space-around",
        paddingVertical: 5,
    },
    weekDay: { fontSize: 14, color: "#888" },
    grid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 10 },
    dateCell: {
        width: "14.28%",
        height: 45,
        justifyContent: "center",
        alignItems: "center",
    },
    dateText: { fontSize: 16, color: "#222" },
    selectedCell: {
        backgroundColor: "#448AFF",
        borderRadius: 50,
        width: 40,
        height: 40,
        justifyContent: "center",
        alignItems: "center",
    },
    selectedDateText: { color: "white", fontWeight: "bold" },
    buttonsRow: {
        flexDirection: "row",
        justifyContent: "space-around",
        padding: 15,
        marginTop: 10,
    },
    clear: { color: "#009688", fontSize: 16 },
    cancel: { color: "#009688", fontSize: 16 },
    set: { color: "#009688", fontSize: 16, fontWeight: "bold" },
});

