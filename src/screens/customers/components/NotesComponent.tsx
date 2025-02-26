import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import Feather from "react-native-vector-icons/Feather";

// components
import { AppText } from "../../../components";
import DeleteIcon from "./DeleteIcon";
import EditIcon from "./EditIcon";
import DeleteNoteModal from "./DeleteModal";

// helpers
import { AppColor, AppFontFamily } from "../../../theme";
import { deleteNote, doAddNotes, doUpdateNotes } from "../../../util";

interface Note {
  clientId?: string;
  id: string;
  text: string;
  date: string;
}

type NotesComponentProp = {
  request: any;
  notes: any[];
  onRefresh: () => void;
  scrollToEnd: () => void;
};

const NotesComponent = ({
  request,
  notes: defaultNotes,
  onRefresh,
  scrollToEnd,
}: NotesComponentProp): React.JSX.Element => {
  //

  const [deleteModalShow, setDeleteModal] = useState<boolean>(false);
  const [noteId, setNoteId] = useState<string>("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [inputText, setInputText] = useState<string>("");
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (defaultNotes) {
      setNotes(
        defaultNotes
          //@ts-ignore
          .sort((a, b) => new Date(b?.createdDate) - new Date(a?.createdDate)) // Sorting the notes based on createdDate
          .map((note) => ({
            id: note.id?.toString() || Date.now().toString(),
            text: note.note || "",
            date: note.createdDate
              ? new Date(note.createdDate).toLocaleDateString()
              : "",
          }))
      );
    }
  }, [defaultNotes]);

  const handleAddNote = (): void => {
    if (inputText.trim() === "") return;

    if (editingNote) {
      setNotes((prevNotes) =>
        prevNotes.map((note) =>
          note.id === editingNote.id ? { ...note, text: inputText } : note
        )
      );
      setEditingNote(null);
      doUpdateNotes(inputText, request.id, noteId, () => {
        onRefresh();
      });
    } else {
      doAddNotes(inputText, request.id, () => {
        onRefresh();
      });
    }
    setInputText("");
  };

  const handleEditNote = (note: Note): void => {
    setInputText(note.text);
    setNoteId(note.id);
    setEditingNote(note);
    setIsFocused(true);
    inputRef.current?.focus();
    setTimeout(() => {
      scrollToEnd();
    }, 300);
  };

  const handleDeleteNote = (id: string): void => {
    setDeleteModal(true);
    setNoteId(id);
    setNotes(notes.filter((note) => note.id !== id));
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <Text style={styles.title}>Notes</Text>
        <TouchableOpacity onPress={handleAddNote} style={styles.addButton}>
          {isFocused ? (
            <AppText style={{ color: AppColor.primary }}>
              Save Notes{" "}
              <Feather name={"save"} size={18} color={AppColor.primary} />
            </AppText>
          ) : (
            <Feather name={"plus-circle"} size={18} color={AppColor.primary} />
          )}
        </TouchableOpacity>
      </View>

      <View>
        <TextInput
          ref={inputRef}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type your note here"
          style={[
            styles.input,
            { minHeight: Math.max(35, inputText.split("\n").length * 20) },
          ]}
          multiline
          numberOfLines={5}
          onFocus={() => {
            setIsFocused(true);
            setTimeout(() => {
              scrollToEnd();
            }, 300);
          }}
          onBlur={() => setIsFocused(false)}
          autoFocus={isFocused}
        />
      </View>

      <FlatList
        keyboardShouldPersistTaps="always"
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.noteContainer}>
            <View style={styles.noteTextContainer}>
              <Text style={styles.date}>{item.date}</Text>
              <Text style={styles.noteText}>{item.text}</Text>
            </View>
            <TouchableOpacity
              onPress={() => handleEditNote(item)}
              style={styles.iconButton}
            >
              <EditIcon />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleDeleteNote(item.id)}
              style={styles.iconButton}
            >
              <DeleteIcon />
            </TouchableOpacity>
          </View>
        )}
      />

      <DeleteNoteModal
        isVisible={deleteModalShow}
        onClose={() => setDeleteModal(false)}
        onDelete={() => {
          deleteNote(noteId, () => {
            onRefresh();
            setDeleteModal(false);
          });
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 0,
    marginTop: -10,
  },
  title: {
    fontSize: 14,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    color: AppColor.textPrimary,
    paddingVertical: 10,
    flex: 1,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    color: AppColor.textPrimary,
  },
  addButton: {
    marginLeft: 10,
  },
  noteContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    marginBottom: 5,
  },
  noteTextContainer: {
    flex: 1,
  },
  date: {
    fontSize: 12,
    color: "gray",
  },
  noteText: {
    fontSize: 16,
  },
  iconButton: {
    marginRight: 10,
  },
});

export default NotesComponent;
