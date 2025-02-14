import React, { useEffect, useState } from "react";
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
import { deleteNote, doAddNotes } from "../../../util/customers";
import DeleteNoteModal from "./DeleteModal";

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
}> = ({ request, notes: defaultNotes, onRefresh }) => {
  const [deleteModalShow, setDeleteModal] = useState(false);
  const [noteId, setNoteId] = useState<string>("");
  const [notes, setNotes] = useState<Note[]>([]);
  useEffect(() => {
    if (defaultNotes) {
      setNotes(
        defaultNotes.map((note) => ({
          id: note.id?.toString() || Date.now().toString(),
          text: note.note || "",
          date: note.createdDate
            ? new Date(note.createdDate).toLocaleDateString()
            : "",
        }))
      );
    }
  }, [defaultNotes]);
  const [inputText, setInputText] = useState("");
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  const handleAddNote = () => {
    if (inputText.trim() === "") return;

    if (editingNote) {
      setNotes((prevNotes) =>
        prevNotes.map((note) =>
          note.id === editingNote.id ? { ...note, text: inputText } : note
        )
      );
      setEditingNote(null);
    } else {
      const newNote: Note = {
        id: Date.now().toString(),
        text: inputText,
        date: new Date().toLocaleDateString(),
      };
      doAddNotes(inputText, request.id, () => {});
      setNotes([...notes, newNote]);
    }
    setInputText("");
  };

  const handleEditNote = (note: Note) => {
    setInputText(note.text);
    setEditingNote(note);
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
          <Feather name="plus-circle" size={24} color="blue" />
        </TouchableOpacity>
      </View>
      <View>
        <TextInput
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type your note here"
          style={styles.input}
        />
      </View>
      <FlatList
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
    color:AppColor.textPrimary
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
