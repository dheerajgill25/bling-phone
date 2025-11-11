import React, { useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  Image,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
  TextInput,
  Animated,
  Easing,
} from 'react-native';

interface Contact {
  id: string;
  name: string;
  imageUrl: string;
  phone?: string;
  label?: string;
}

interface ContactDropdownProps {
  visible: boolean;
  contacts: Contact[];
  onAddContact: () => void;
  onSelectContact?: (contact: Contact) => void;
  onClose?: () => void;
  loading?: boolean;
  query?: string;
  onChangeQuery?: (text: string) => void;
}

const ContactDropdown: React.FC<ContactDropdownProps> = ({
  visible,
  contacts,
  onAddContact,
  onSelectContact,
  onClose,
  loading = false,
  query = '',
  onChangeQuery,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.dropdownContainer}>
          <View style={styles.searchRow}>
            <TextInput
              placeholder="Search contact"
              placeholderTextColor="#9CA3AF"
              value={query}
              onChangeText={onChangeQuery}
              style={styles.searchInput}
            />
          </View>
          {/* Close icon at top-right */}
          <TouchableOpacity style={styles.closeIcon} onPress={onClose}>
            {/* You can use an SVG, Icon or image here */}
            <Text style={{ fontSize: 18, color: '#344054' }}>✕</Text>
          </TouchableOpacity>

          {loading ? (
            <ScrollView>
              <View style={styles.contactsListColumn}>
                {Array.from({ length: 8 }).map((_, idx) => (
                  <View key={`sk-${idx}`} style={styles.contactRow}>
                    <ShimmerBlock style={styles.avatarImage} />
                    <ShimmerBlock style={styles.contactLine} />
                  </View>
                ))}
              </View>
            </ScrollView>
          ) : contacts.length === 0 ? (
            <View style={styles.emptyMessageContainer}>
              <Text style={styles.emptyText}>Don't have any contact</Text>
              <TouchableOpacity
                style={styles.addContactButton}
                onPress={onAddContact}
              >
                <Image
                  source={{
                    uri: 'https://storage.googleapis.com/tagjs-prod.appspot.com/v1/6VYy5QoRdp/ronwam2x_expires_30_days.png',
                  }}
                  resizeMode={'stretch'}
                  style={styles.addIcon}
                />
                <Text style={styles.addContactText}>Add new contact</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <ScrollView>
                <View style={styles.contactsListColumn}>
                  {contacts.map(contact => (
                    <TouchableOpacity
                      key={contact.id}
                      style={styles.contactRow}
                      onPress={() => onSelectContact?.(contact)}
                      activeOpacity={0.8}
                    >
                      <Image
                        source={{ uri: contact.imageUrl }}
                        style={styles.avatarImage}
                        resizeMode="stretch"
                      />
                      <Text style={styles.contactText}>{contact.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
              <TouchableOpacity
                style={styles.addContactButton}
                onPress={onAddContact}
              >
                <Image
                  source={{
                    uri: 'https://storage.googleapis.com/tagjs-prod.appspot.com/v1/6VYy5QoRdp/ronwam2x_expires_30_days.png',
                  }}
                  resizeMode={'stretch'}
                  style={styles.addIcon}
                />
                <Text style={styles.addContactText}>Add new contact</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </Pressable>
    </Modal>
  );
};

// Local shimmer block for dropdown placeholders
const ShimmerBlock: React.FC<{ style?: any }> = ({ style }) => {
  const translateX = useRef(new Animated.Value(-80)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(translateX, {
          toValue: 260,
          duration: 1100,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: -80,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [translateX]);

  return (
    <View style={[styles.shimmerBase, style]}>
      <Animated.View
        pointerEvents="none"
        style={[styles.shimmerHighlight, { transform: [{ translateX }] }]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.10)',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  dropdownContainer: {
    minWidth: 230,
    maxWidth: 340,
    marginTop: 112,
    marginLeft: 25,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#00000040',
    shadowOpacity: 0.3,
    shadowOffset: {
      width: 2,
      height: 2,
    },
    shadowRadius: 4,
    elevation: 5,
    paddingVertical: 8,
    paddingHorizontal: 0,
    height: 340,
    flexDirection: 'column',
    position: 'relative',
  },
  searchRow: {
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: '#111827',
  },
  contactsListColumn: {
    marginVertical: 3,
    flex: 1,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginBottom: 2,
  },
  avatarImage: {
    width: 26,
    height: 26,
    borderRadius: 13,
    marginRight: 14,
    backgroundColor: '#F5F5F5',
  },
  contactLine: {
    height: 14,
    borderRadius: 7,
    backgroundColor: '#F3F4F6',
    flex: 1,
  },
  contactText: {
    color: '#344054',
    fontSize: 16,
  },
  addContactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7C54F7',
    borderRadius: 5,
    paddingVertical: 13,
    paddingHorizontal: 36,
    marginVertical: 10,
    alignSelf: 'center',
  },
  addIcon: {
    width: 14,
    height: 14,
    marginRight: 6,
  },
  addContactText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  emptyMessageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#344054',
    fontSize: 16,
    marginVertical: 20,
    marginTop: 100,
    textAlign: 'center',
    flex: 1,
  },
  closeIcon: {
    position: 'absolute',
    top: 12,
    right: 15,
    zIndex: 10,
  },
  shimmerBase: {
    backgroundColor: '#E5E7EB',
    overflow: 'hidden',
    position: 'relative',
  },
  shimmerHighlight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 100,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
});

export default ContactDropdown;
