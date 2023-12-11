import React from 'react'
import { View,StyleSheet, TouchableOpacity } from 'react-native';
import { AppColor } from '../../theme/AppColor';
import AppText from '../../components/UI/AppText';
import { StackNavigationProp, StackParamList } from '../types';
import { useNavigation } from '@react-navigation/native';
// import second from '../../../assets/Svgs/'
const ChatCompoment = ({ data }:any) => {
  const navigation = useNavigation<StackNavigationProp<"Messages">>();
  const messageTime = new Date(data?.messageTime).toLocaleString("en-US", {
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  });
  return (
    <TouchableOpacity
      onPress={() => {
        navigation.navigate("ChatSupport", { data });
      }}
    >
      <View style={styles.row}>
        <View style={styles.userThumbanil}></View>
        <View style={styles.messageBox}>
          <AppText style={styles.numberText}>
            {data?.userId}
          </AppText>
          <AppText style={styles.messageText} numberOfLines={1}>
            {data?.messageId}
          </AppText>
        </View>
        <View style={styles.message_details}>
          <AppText style={styles.time}>{messageTime}</AppText>
          {data?.newMsgCount > 0 && data?.seen === false && (
            <AppText style={styles.round}>{data?.newMsgCount}</AppText>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default ChatCompoment
const styles = StyleSheet.create({
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#DFDFDF",
    alignItems:'center',
  },
  userThumbanil: {
    backgroundColor: AppColor.textSecondary,
    padding: 15,
    flex: 1,
    borderRadius: 70,
    height: 70,
    maxWidth: 70,
    width: 70,
  },
  messageBox: {
    flexDirection: "column",
    flex: 1,
    paddingHorizontal: 10,
  },

  numberText: {
    color: "black",
    fontSize: 18,
    fontWeight: "700",
    marginBottom:7,
  },
  message_details: {
    flexDirection: "column",
    alignItems: "flex-end",
    maxWidth: 75,
    Width: 75,
  },
  messageText: {
    fontSize: 14,
    overflow:"hidden",
    
  },
  time: {
    fontSize: 14,
    textTransform: "uppercase",
    marginBottom: 2,
   
  },
  round: {
    backgroundColor: AppColor.primary,
    borderRadius: 100,
    color: "white",
    paddingHorizontal: 5,
    paddingVertical: 5,
    width: 26,
    height: 26,
    textAlign: "center",
    fontSize: 10,
  },
});