import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { TextInput, Chip } from "react-native-paper";
import AppTextInput from "../../components/UI/AppTextInput";

interface CrmDetails {
  labels: string[];
}

interface Props {
  crmDetails: CrmDetails;
  setCrmDetails: React.Dispatch<React.SetStateAction<CrmDetails>>;
}

const AppTextInputWithChips: React.FC<Props> = ({
  crmDetails,
  setCrmDetails,
}) => {
  const [text, setText] = useState<string>("");

  const handleAddLabels = () => {
    if (!text.trim()) return; // Prevent adding empty values

    const newLabels = text
      .split(",")
      .map((label) => label.trim())
      .filter(Boolean);

    setCrmDetails((prev) => ({
      ...prev,
      labels: [...(prev.labels || []), ...newLabels],
    }));

    setText(""); // Clear input
  };

  const handleRemoveLabel = (index: number) => {
    setCrmDetails((prev) => ({
      ...prev,
      labels: prev.labels.filter((_, i) => i !== index),
    }));
  };
  console.log("crmDetails?.labels", crmDetails?.labels);
  return (
    <View style={styles.container}>
      {/* TextInput for adding labels */}
      <AppTextInput
        label="Labels"
        placeholder="Search or Add Label"
        placeholderTextColor="#888"
        value={text}
        onChangeText={setText}
        onSubmitEditing={handleAddLabels}
        returnKeyType="done"
      />

      <View style={styles.chipContainer}>
        {crmDetails?.labels &&
          Array.isArray(crmDetails?.labels) &&
          (crmDetails?.labels ?? [])?.map((label, index) => (
            <Chip
              key={index}
              onClose={() => handleRemoveLabel(index)}
              style={styles.chip}
            >
              {label}
            </Chip>
          ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {},
  input: {},
  chipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    marginBottom: 10,
  },
  chip: {
    marginRight: 5,
  },
});

export default AppTextInputWithChips;
