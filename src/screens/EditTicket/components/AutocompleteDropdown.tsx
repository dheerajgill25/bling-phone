import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  View,
  FlatList,
  Text,
  StyleSheet,
  Platform,
  TouchableOpacity,
  TextInput,
} from "react-native";
import debounce from "lodash/debounce";
import AppTextInput from "../../../components/UI/AppTextInput";
import { defaultUrl } from "../../../util/fetch";
import { useSelector } from "react-redux";
import { State } from "../../../store/app";
import { AppColor, AppFontFamily } from "../../../theme";
import AppText from "../../../components/UI/AppText";
import { useNavigation } from "@react-navigation/native";

const AutocompleteDropdown = ({
  onSelect,
  selected,
}: {
  onSelect: (text: string) => void;
  selected: string;
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [openList, setOpenList] = useState<boolean>(false);
  const userData = useSelector((state: State) => state.user);
  const [selectedEmail, setSelectedEmail] = useState(selected || "");
  const abortControllerRef = useRef<AbortController | null>(null);
  const navigation = useNavigation();

  React.useEffect(() => {
    const unsubscribe = navigation.addListener("blur", () => {
      setSelectedEmail("");
    });

    return unsubscribe;
  }, [navigation]);
  const fetchSuggestions = async (searchQuery: string) => {
    if (!searchQuery || userData.status !== "fulfilled" || !userData?.userId)
      return;

    // Abort any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setOpenList(true);
    // Create a new AbortController for the new request
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;
    setLoading(true);
    try {
      const response = await fetch(
        `${defaultUrl}/crm/search/emailsAndIds?clientId=${
          userData.userId
        }&emailLike=${searchQuery?.toLowerCase()}`,
        { method: "GET", signal }
      );
      const data = await response.json();
      setResults(data?.data?.data || []);
    } catch (error: any) {
      if (error.name === "AbortError") {
        console.log("Request aborted");
      } else {
        console.error(error);
        setResults([]); // Ensure clearing stale results on failure
      }
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = useCallback(
    debounce((query: string) => fetchSuggestions(query), 500),
    []
  );

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleInputChange = (text: string) => {
    setQuery(text);
    if (text.length >= 2) {
      debouncedSearch(text);
    } else {
      setResults([]);
      setOpenList(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppText style={styles.label}>Customer Email</AppText>
      <TextInput
        style={styles.input}
        value={query}
        onChangeText={handleInputChange}
        placeholder="Search emails..."
        autoCapitalize="none"
      />
      {openList && results?.length > 0 && (
        <View style={styles.flatlistContainer}>
          {loading && <Text>Loading...</Text>}
          <FlatList
            data={results}
            nestedScrollEnabled
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => {
                  setQuery("");
                  onSelect(item.id);
                  setOpenList(false);
                  setSelectedEmail(item?.email);
                }}
              >
                <AppText style={styles.item}>{item.email}</AppText>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
      {selectedEmail || selected ? (
        <AppText style={styles.selectedEmail}>
          {selectedEmail || selected}
        </AppText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  input: {
    height: 40,
    borderWidth: 1,
    borderColor: AppColor.inputBorder,
    borderRadius: 8,
    paddingLeft: 10,
    paddingRight: 10,
    color: AppColor.textPrimary,
  },
  item: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: AppColor.greyCCC,
  },
  flatlistContainer: {
    maxHeight: 200,
    padding: 10,
    backgroundColor: AppColor.white,
    borderRadius: 5,
    ...Platform.select({
      ios: {
        shadowColor: AppColor.black,
        shadowOffset: { width: 5, height: 1 },
        shadowOpacity: 0.9,
        shadowRadius: 10,
      },
      android: {
        elevation: 5,
      },
    }),
    marginBottom: 10,
  },
  selectedEmail: {
    borderColor: AppColor.lightRose,
    backgroundColor: AppColor.softPink,
    padding: 5,
    borderRadius: 10,
    width: 240,
    marginTop: 5,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    color: AppColor.textPrimary,
    letterSpacing: 0.5,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
});

export default AutocompleteDropdown;
