import React, { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  StyleSheet,
} from "react-native";

interface KeyboardAvoidingWrapperProps {
  children: ReactNode;
  scrollable?: boolean;
}

const KeyboardAvoidingWrapper: React.FC<KeyboardAvoidingWrapperProps> = ({
  children,
  scrollable = true,
}) => {
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      enabled
    >
      {scrollable ? (
        <ScrollView
          bounces={false}
          contentContainerStyle={styles.scrollContainer}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={styles.nonScrollContainer}>{children}</View>
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  nonScrollContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default KeyboardAvoidingWrapper;
