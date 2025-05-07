import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import AppTextInput from "../../../components/UI/AppTextInput";
import CommentCard from "./CommentCard";
import styles from "./styles";
import useComments from "../../TicketList/hook/useComments";
import AppText from "../../../components/UI/AppText";
import Attachments from "../../CreateTicket/Attachments";

interface Props {
  selectedValue: string;
  comment: string;
  activeTab: string;
  setComment: React.Dispatch<React.SetStateAction<string>>;
  setActiveTab: React.Dispatch<React.SetStateAction<string>>;
  setCommentAdded: React.Dispatch<React.SetStateAction<boolean>>;
  commentAdded: boolean;
}

const CommentsAndAttachments: React.FC<Props> = ({
  selectedValue,
  comment,
  setComment,
  commentAdded,
  setCommentAdded,
  setActiveTab,
  activeTab
}) => {
  const { comments, fetchComments, loading } = useComments(
    activeTab == "Comments" ? "comment" : "activity"
  );
  const [height, setHeight] = useState(80);

  useEffect(() => {
    if (commentAdded) {
      setComment("")
      fetchComments();
      setCommentAdded(false);
    }
  }, [commentAdded]);
  const handleContentSizeChange = (e: any) => {
    const contentHeight = e.nativeEvent.contentSize.height; // Extract contentHeight
    setHeight(contentHeight);
  };
  if (loading) {
    return <ActivityIndicator />;
  }
  return (
    <View>
      {/* Attachments Section */}
      {selectedValue === "Attachments" && (
        <>
          <View style={[styles.attachmentBlock, { marginBottom: 20 }]}>
            <Text style={styles.attachmentText}>Attachments</Text>
            {/* <TouchableOpacity>
              <Text style={styles.linkBlue}>Add Attachments</Text>
              <View style={styles.underline} />
            </TouchableOpacity> */}
          </View>
          <Attachments ticketCreated={false} />
        </>
      )}

      {/* Comments Section */}
      {selectedValue === "Comments" && (
        <View style={styles.attachmentBlock}>
          <Text style={styles.attachmentText}>
            Comments ({comments?.length})
          </Text>
          <View style={styles.tabSection}>
            <TouchableOpacity onPress={() => setActiveTab("Comments")}>
              <Text
                style={[
                  styles.inactiveTab,
                  activeTab === "Comments" && styles.linkBlue,
                ]}
              >
                Comments
              </Text>
              {activeTab === "Comments" && <View style={styles.underline} />}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setActiveTab("Activity")}>
              <Text
                style={[
                  styles.inactiveTab,
                  activeTab === "Activity" && styles.linkBlue,
                ]}
              >
                Activity
              </Text>
              {activeTab === "Activity" && <View style={styles.underline} />}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Conditional Rendering Based on Active Tab */}
      {selectedValue === "Comments" && activeTab === "Comments" && (
        <View style={styles.commentBox}>
          <AppTextInput
            label="Comments"
            placeholder="Enter your comments"
            value={comment}
            onChangeText={setComment}
            numberOfLines={4}
            inputStyle={{
              verticalAlign: "top",
              minHeight: height,
              maxHeight: 200

            }}
            onContentSizeChange={handleContentSizeChange}
            multiline
          />
          {/* <DescriptionInput onChangeText={setComment} value={comment} /> */}
          <View style={styles.commentBox}>
            <Text style={styles.activitytext}>Comments:</Text>
            {comments && comments?.length > 0 ? (
              comments?.map((item, index) => (
                <CommentCard item={item} key={index} />
              ))
            ) : (
              <AppText>No comments found</AppText>
            )}
          </View>
        </View>
      )}

      {selectedValue === "Comments" && activeTab === "Activity" && (
        <View style={styles.commentBox}>
          <Text style={styles.activitytext}>Activity</Text>
          {comments && comments?.length > 0 ? (
            comments?.map((item, index) => (
              <CommentCard item={item} key={index} />
            ))
          ) : (
            <AppText>No Activity found</AppText>
          )}
        </View>
      )}
    </View>
  );
};

export default CommentsAndAttachments;
