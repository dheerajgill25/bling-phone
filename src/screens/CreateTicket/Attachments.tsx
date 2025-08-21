import React, { useEffect, useMemo, useState } from "react";
import { View, TouchableOpacity, Modal, Text, Image, ScrollView, Pressable, StyleSheet, ActivityIndicator, } from "react-native";
import Icon from "react-native-vector-icons/AntDesign";
import AppText from "../../components/UI/AppText";
import { AppColor } from "../../theme";
import { appDispatch, State } from "../../store/app";
import { showToast } from "../../store/toast";
import WebView from "react-native-webview";
import { useSelector } from "react-redux";
import useUploadAttachment from "./hook/useUploadAttachment";
import { navigationRef } from "../../util/navigation";
import TicketSuccessModal from "./TicketSuccessModal";
import useAttachments from "../TicketList/hook/useAttachments";
import useDeleteTicketAttachment from "./hook/useDeleteTicketAttachment";
import { showAlert } from "../../components/Alert";
import { launchImageLibrary } from "react-native-image-picker";
import { PERMISSIONS, requestMultiple } from "react-native-permissions";
import { ITicket, setCreatedTicket, setNewTicketCreated, setSelectedTicketId, } from "../../store/ticket";

interface IAttachment {
  [key: string]: string
}

interface ISelectedFile {
  [key: string]: string
}

const Attachments = ({ ticketCreated }: { ticketCreated: boolean }) => {
  const [attachments, setAttachments] = useState<IAttachment[]>([]);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [selectedFile, setSelectedFile] = useState<ISelectedFile | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);
  const { loading, uploadAttachment } = useUploadAttachment();
  const {
    fetchAttachments,
    attachments: attachmentsData,
    loading: fetchLoading,
  } = useAttachments();
  const { deleteTicketAttachment, isLoading } = useDeleteTicketAttachment();
  const load = useMemo(() => {
    return loading || fetchLoading || isLoading;
  }, [loading, fetchLoading, isLoading]);
  const createdTicket = useSelector(
    (state: State) => state.ticketSlice.createdTicket
  );
  const selectedTicketId = useSelector(
    (state: State) => state.ticketSlice.selectedTicketId
  );
  const newTicketCreated = useSelector(
    (state: State) => state.ticketSlice.newTicketCreated
  );
  useEffect(() => {
    requestMultiple([
      PERMISSIONS.IOS.CAMERA,
      PERMISSIONS.IOS.PHOTO_LIBRARY,
    ]).then((statuses) => {
      console.log("Camera", statuses[PERMISSIONS.IOS.CAMERA]);
      console.log("photo", statuses[PERMISSIONS.IOS.PHOTO_LIBRARY]);
    });
  }, []);
  useEffect(() => {
    fetchAttachments(selectedTicketId);
  }, [selectedTicketId]);

  useEffect(() => {
    if (
      newTicketCreated &&
      createdTicket &&
      createdTicket.id &&
      attachments?.length > 0
    ) {
      uploadAttachment(
        createdTicket.id,
        attachments?.[0].uri,
        attachments?.[0]?.type
      ).then((response) => {
        if (response && response.success) {
          setShowSuccessModal(true);
        }
      });
    } else if (
      newTicketCreated &&
      createdTicket &&
      createdTicket.id &&
      attachments?.length == 0
    ) {
      setShowSuccessModal(true);
    }
  }, [newTicketCreated, createdTicket]);
  useEffect(() => {
    if (selectedTicketId > 0 && attachments?.length > 0) {
      uploadAttachment(
        selectedTicketId,
        attachments?.[0].uri,
        attachments?.[0]?.type
      ).then((response) => {
        if (response && response.success) {
          appDispatch(
            showToast({ message: "Ticket updated successfully", visible: true })
          );
          setAttachments([]);
          fetchAttachments(selectedTicketId);
        }
      });
    }
  }, [selectedTicketId, attachments]);
  const handlePickImage = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: "photo",
        selectionLimit: 0,
        quality: 0.9,
      });

      if (result.didCancel) {
        console.log("User cancelled image picker");
        return;
      }
      const MAX_SIZE = 2 * 1024 * 1024;

      if (result.assets && result.assets.length > 0) {
        const asset = result.assets[0];

        if (asset.fileSize && asset.fileSize > MAX_SIZE) {
          appDispatch(
            showToast({
              message:
                "Some images exceed the 2MB size limit and were not added.",
              visible: true,
            })
          );
          return;
        }
      }

      setAttachments([...attachments, ...(result.assets as any)]);
    } catch (err) {
      console.error("Image Picker Error:", err);
    }
  };
  const handlePreview = (file: any) => {
    setSelectedFile(file);
    setPreviewVisible(true);
  };
  const handleNavigateToList = () => {
    setShowSuccessModal(false);
    navigationRef.current?.navigate("TicketList");
    appDispatch(setCreatedTicket({} as ITicket));
    setAttachments([]);
    appDispatch(setNewTicketCreated(false));
    appDispatch(setSelectedTicketId(-1));
  };
  const handleDeleteFile = (id: number) => {
    showAlert({
      title: "Remove Attachment",
      message: "Are you sure you want to remove this attachment?",
      buttons: [
        {
          title: "Okay",
          onPress: () => {
            deleteTicketAttachment(id, (success) => {
              if (success) {
                fetchAttachments(selectedTicketId);
              }
            });
          },
        },
        {
          title: "Cancel",
          onPress: () => { },
        },
      ],
    });
  };

  if (load) {
    return <ActivityIndicator />;
  }
  return (
    <View>
      <TouchableOpacity style={styles.attachments} onPress={handlePickImage}>
        <AppText>Attachments</AppText>
        <Icon name="pluscircleo" size={20} color={AppColor.Charcoal} />
      </TouchableOpacity>

      <ScrollView style={styles.previewContainer}>
        {attachments.map((file, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => handlePreview(file)}
            style={styles.fileContainer}
          >
            {file.type?.startsWith("image/") ? (
              <Image source={{ uri: file.uri }} style={styles.imageThumbnail} />
            ) : (
              <Icon name="filetext1" size={40} color={AppColor.Charcoal} />
            )}
            <Text style={styles.fileName} numberOfLines={1}>
              {file.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.previewContainer}>
        <View style={styles.filesContainer}>
          {attachmentsData &&
            attachmentsData.length > 0 &&
            attachmentsData.map((file, index) => (
              <View key={index} style={styles.fileContainer}>
                <TouchableOpacity
                  onPress={() =>
                    handlePreview({
                      uri: `data:image/png;base64, ${file?.fileData}`,
                      type: file?.fileType,
                      name: file?.fileName,
                    })
                  }
                  style={styles.fileContentContainer}
                >
                  {file?.fileType?.startsWith("image/") ? (
                    <Image
                      source={{
                        uri: `data:image/png;base64, ${file?.fileData}`,
                      }}
                      style={styles.imageThumbnail}
                    />
                  ) : (
                    <Icon
                      name="filetext1"
                      size={40}
                      color={AppColor.Charcoal}
                    />
                  )}
                  <Text style={styles.fileName} numberOfLines={1}>
                    {file?.fileName}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDeleteFile(file?.id)}
                  style={styles.deleteIconContainer}
                >
                  <Icon name="delete" size={24} color={AppColor.red} />
                </TouchableOpacity>
              </View>
            ))}
        </View>
      </ScrollView>

      <Modal visible={previewVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Pressable
              onPress={() => setPreviewVisible(false)}
              style={styles.closeButton}
            >
              <Icon name="closecircle" size={30} color="red" />
            </Pressable>

            {selectedFile?.type?.startsWith("image/") ? (
              <Image
                source={{ uri: selectedFile.uri }}
                style={styles.fullImage}
              />
            ) : selectedFile?.type === "application/pdf" ? (
              <WebView
                source={{ uri: selectedFile.uri }}
                style={styles.pdfPreview}
              />
            ) : (
              <AppText style={styles.documentText}>
                Preview not available for this file type
              </AppText>
            )}

            <AppText style={styles.fileName}>{selectedFile?.name}</AppText>
          </View>
        </View>
      </Modal>
      {showSuccessModal && (
        <TicketSuccessModal
          isVisible={showSuccessModal}
          onClose={handleNavigateToList}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  attachments: {
    borderRadius: 8,
    height: 50,
    borderColor: AppColor.inputBorder,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  previewContainer: {
    marginTop: 10,
  },
  fileContainer: {
    marginBottom: 10,
    paddingBottom: 10,
    flex: 1,
    borderBottomWidth: 1,
    borderColor: "#ddd",
  },
  imagePreview: {
    width: 150,
    height: 150,
    borderRadius: 10,
  },
  pdfPreview: {
    width: 150,
    height: 200,
    borderRadius: 10,
  },
  fileName: {
    fontSize: 12,
    marginTop: 5,
    textAlign: "center",
    flex: 1,
    maxWidth: 150,
  },
  imageThumbnail: {
    width: 50,
    height: 50,
    borderRadius: 5,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    width: "80%",
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    alignItems: "center",
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
  },
  fullImage: {
    width: 250,
    height: 400,
    marginBottom: 10,
  },
  documentText: {
    fontSize: 16,
    color: "black",
    marginBottom: 10,
  },
  filesContainer: {
    // flexDirection: "row",
    // alignItems: "center",
    // gap: 10,
  },
  deleteIconContainer: {
    position: "absolute",
    top: 10, // Adjust the position as needed
    right: 10, // Adjust the position as needed
  },
  fileContentContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
});

export default Attachments;
