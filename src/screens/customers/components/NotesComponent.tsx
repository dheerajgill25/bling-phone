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
import { AppColor, AppFontFamily } from "../../../theme";
import DeleteIcon from "./DeleteIcon";
import EditIcon from "./EditIcon";
import { deleteNote, doAddNotes, doUpdateNotes } from "../../../util/customers";
import DeleteNoteModal from "./DeleteModal";
import AppText from "../../../components/UI/AppText";

interface Note {
  clientId?: string;
  id: string;
  text: string;
  date: string;
}

const NotesComponent: React.FC<{
  request: any;
  notes: any[];
  onRefresh: () => void;
  scrollToEnd: () => void;
}> = ({ request, notes: defaultNotes, onRefresh, scrollToEnd }) => {
  const [deleteModalShow, setDeleteModal] = useState(false);
  const [noteId, setNoteId] = useState<string>("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [inputText, setInputText] = useState("");
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [isFocused, setIsFocused] = useState(false); // To track focus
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

  const handleAddNote = () => {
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
      const newNote: Note = {
        id: Date.now().toString(),
        text: inputText,
        date: new Date().toLocaleDateString(),
      };
      doAddNotes(inputText, request.id, () => {
        onRefresh();
      });
    }
    setInputText("");
  };

  const handleEditNote = (note: Note) => {
    setInputText(note.text);
    setNoteId(note.id);
    setEditingNote(note);
    setIsFocused(true);
    inputRef.current?.focus();
    setTimeout(() => {
      scrollToEnd();
    }, 300);
  };

  const handleDeleteNote = (id: string) => {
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
          }} // Set focus
          onBlur={() => setIsFocused(false)} // Remove focus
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
    borderColor: AppColor.greyCCC,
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
    backgroundColor: AppColor.gray100,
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
