import React from "react";
import { StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import { type RecipientType } from "../../store/voice/call";
import AppText from "../../components/UI/AppText";
import { formatPhoneNumber } from "../../util/behavior";

export type TProps = {
  outgoingNumber: string;
  outgoingIdentity: string;
  recipientType: RecipientType;
  setOutgoingIdentity: (id: string) => void;
  onLongPress?: () => void;
  onPaste?: () => void;
};

const OutgoingRemoteParticipant: React.FC<TProps> = ({
  outgoingNumber,
  outgoingIdentity,
  recipientType,
  setOutgoingIdentity,
  onLongPress,
  onPaste,
}) => {
  const formattedNumber = React.useMemo(() => {
    if (outgoingNumber.length === 0) {
      return "";
    }

    return outgoingNumber.charAt(0) === "+"
      ? outgoingNumber.slice(1)
      : outgoingNumber;
  }, [outgoingNumber]);

  return (
    <TouchableOpacity onLongPress={onPaste} style={styles.container}>
      {recipientType === "client" ? (
        <TextInput
          autoFocus={true}
          defaultValue={outgoingIdentity}
          onChangeText={setOutgoingIdentity}
          style={styles.title}
          testID="client_text_input"
        />
      ) : (
        <TouchableOpacity onLongPress={onLongPress}>
          <AppText style={numberStyle} testID="formatted_number">
            {formatPhoneNumber(formattedNumber)}
          </AppText>
        </TouchableOpacity>
      )}
      <AppText style={styles.subtitle} children={undefined} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {},
  title: {
    color: "black",
    fontSize: 24,
    textAlign: "center",
  },
  subtitle: {
    color: "black",
    fontSize: 12,
    textAlign: "center",
  },
  number: {
    padding: 10.5,
  },
});

const numberStyle = {
  ...styles.title,
  ...styles.number,
};

export default OutgoingRemoteParticipant;
