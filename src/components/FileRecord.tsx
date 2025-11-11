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
    const handlePlay = async () => {
        if (audioUrl) {
            try {
                const supported = await Linking.canOpenURL(audioUrl);
                if (supported) {
                    await Linking.openURL(audioUrl);
                } else {
                    Alert.alert('Error', 'Cannot open audio file');
                }
            } catch (error) {
                Alert.alert('Error', 'Failed to play audio');
                console.error('Error opening audio URL:', error);
            }
        }
    };

    const handlePress = audioUrl ? handlePlay : undefined;

    return (
        <TouchableOpacity
            style={styles.filePreviewContainer}
            onPress={handlePress}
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
