import React from "react";
import { View, Image, Text, StyleSheet, TouchableOpacity, ImageSourcePropType, Linking, Alert } from "react-native";

interface FileRecordProps {
    fileName: string;
    fileSize?: string;
    fileIcon?: any;
    deleteIcon?: any;
    progress?: number; // Optional, 1-100
    onDelete?: () => void;
    audioUrl?: string; // Optional URL for audio playback
    showDelete?: boolean; // Optional flag to show/hide delete button
}

const FileRecord: React.FC<FileRecordProps> = ({
    fileName,
    fileSize,
    fileIcon,
    deleteIcon,
    progress,
    onDelete,
    audioUrl,
    showDelete = true,
}) => {

    return (
        <TouchableOpacity
            style={styles.filePreviewContainer}
            activeOpacity={audioUrl ? 0.7 : 1}
            disabled={!audioUrl}
        >
            <View style={styles.fileHeaderRow}>
                {fileIcon}
                {/* <Image
                    source={typeof fileIcon === "string" ? { uri: fileIcon } : fileIcon}
                    resizeMode="stretch"
                    style={styles.fileIcon}
                /> */}
                <View style={styles.fileInfoRow}>
                    <View style={styles.fileInfoColumn}>
                        <Text
                            style={styles.fileName}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {fileName}
                        </Text>
                        {fileSize && <Text style={styles.fileSize}>{fileSize}</Text>}
                        {audioUrl && (
                            <Text style={styles.playHint}>Tap to play</Text>
                        )}
                    </View>
                    {showDelete && onDelete && (
                        <TouchableOpacity onPress={onDelete}>
                            {/* <Image
                                source={typeof deleteIcon === "string" ? { uri: deleteIcon } : deleteIcon}
                                resizeMode="stretch"
                                style={styles.deleteIcon}
                            /> */}
                            {deleteIcon}
                        </TouchableOpacity>
                    )}
                </View>
            </View>
            {progress !== undefined && (
                <View style={styles.progressBarRow}>
                    <View
                        style={[
                            styles.progressBarFill,
                            { width: `${progress}%` }
                        ]}
                    />
                    <Text style={styles.progressText}>{`${progress}%`}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    filePreviewContainer: {
        backgroundColor: "#f1eafc",
        paddingVertical: 13,
        borderRadius: 10
    },
    fileHeaderRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 9,
        marginHorizontal: 11
    },
    fileInfoRow: {
        flex: 1,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginLeft: 8,
    },
    fileInfoColumn: {
        paddingVertical: 2,
        paddingRight: 27
    },
    fileName: {
        color: "#344054",
        fontSize: 14,
        marginBottom: 4
    },
    fileSize: {
        color: "#77787B",
        fontSize: 12
    },
    deleteIcon: {
        width: 18,
        height: 18,
        tintColor: "#77787B"
    },
    progressBarRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginHorizontal: 12,
        marginTop: 4
    },
    progressBarFill: {
        height: 6,
        backgroundColor: "#855CF8",
        borderRadius: 10,
        marginRight: 6,
        maxWidth: 275,
    },
    progressText: {
        color: "#855CF8",
        fontSize: 12
    },
    playHint: {
        color: "#855CF8",
        fontSize: 11,
        marginTop: 2,
        fontStyle: "italic"
    }
});

export default FileRecord;
// import React, { useState } from "react";
// import { View, Text, TouchableOpacity, Image, StyleSheet, Slider } from "react-native";
// import { FontAwesome5 } from "@react-native-vector-icons/FontAwesome5";
// const formatTime = (sec) => {
//     const m = Math.floor(sec / 60);
//     const s = Math.floor(sec % 60);
//     return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
// };

// const FileRecord = ({
//     fileName,
//     fileSize,
//     fileIcon,
//     deleteIcon,
//     progress,
//     onDelete,
//     audioUrl,
//     showDelete = true,
// }) => {
//     const [isPlaying, setIsPlaying] = useState(false);
//     const [duration, setDuration] = useState(160); // Example: 2 min 40 sec, dummy duration
//     const [position, setPosition] = useState(0);

//     const togglePlayPause = () => {
//         setIsPlaying(!isPlaying);
//     };

//     const handleSlider = (val) => {
//         setPosition(val);
//     };

//     return (
//         <View style={styles.filePreviewContainer}>
//             <View style={styles.fileHeaderRow}>
//                 {fileIcon && (
//                     <Image
//                         source={typeof fileIcon === "string" ? { uri: fileIcon } : fileIcon}
//                         style={styles.fileIcon}
//                     />
//                 )}
//                 <View style={styles.fileInfoRow}>
//                     <View style={styles.fileInfoColumn}>
//                         <Text style={styles.fileName} numberOfLines={1}>
//                             {fileName}
//                         </Text>
//                         {fileSize && (
//                             <Text style={styles.fileSize}>{fileSize}</Text>
//                         )}
//                     </View>
//                 </View>
//                 {showDelete && onDelete && (
//                     <TouchableOpacity onPress={onDelete}>{deleteIcon}</TouchableOpacity>
//                 )}
//             </View>
//             {audioUrl && (
//                 <View style={styles.playerContainer}>
//                     <TouchableOpacity onPress={togglePlayPause}>
//                         <FontAwesome5
//                             name={isPlaying ? "pause-circle" : "play-circle"}
//                             size={32}
//                             color="#855CF8"
//                         />
//                     </TouchableOpacity>
//                     <Text style={styles.timeText}>
//                         {formatTime(position)} / {formatTime(duration)}
//                     </Text>
//                     <Slider
//                         style={styles.slider}
//                         minimumValue={0}
//                         maximumValue={duration}
//                         value={position}
//                         onValueChange={handleSlider}
//                         minimumTrackTintColor="#855CF8"
//                         maximumTrackTintColor="#ddd"
//                     />
//                 </View>
//             )}
//             {progress !== undefined && (
//                 <Text style={styles.progressText}>{`${progress}%`}</Text>
//             )}
//         </View>
//     );
// };

// const styles = StyleSheet.create({
//     filePreviewContainer: {
//         backgroundColor: "#f1eafc",
//         paddingVertical: 13,
//         borderRadius: 10,
//     },
//     fileHeaderRow: {
//         flexDirection: "row",
//         alignItems: "center",
//         marginBottom: 5,
//     },
//     fileIcon: {
//         width: 34,
//         height: 34,
//         marginRight: 12,
//         borderRadius: 7,
//     },
//     fileInfoRow: {
//         flex: 1,
//     },
//     fileInfoColumn: {
//         justifyContent: "center",
//     },
//     fileName: {
//         fontSize: 15,
//         fontWeight: "bold",
//         color: "#222",
//     },
//     fileSize: {
//         fontSize: 13,
//         color: "#855CF8",
//     },
//     progressText: {
//         fontSize: 13,
//         color: "#855CF8",
//         marginTop: 5,
//         textAlign: "right",
//     },
//     playerContainer: {
//         flexDirection: "row",
//         alignItems: "center",
//         paddingVertical: 8,
//         backgroundColor: "#f0f4ff",
//         borderRadius: 8,
//         marginTop: 6,
//     },
//     timeText: {
//         marginHorizontal: 12,
//         fontSize: 13,
//         color: "#855CF8",
//         minWidth: 65,
//         textAlign: "center",
//     },
//     slider: {
//         flex: 1,
//         marginHorizontal: 10,
//     },
// });

// export default FileRecord;
