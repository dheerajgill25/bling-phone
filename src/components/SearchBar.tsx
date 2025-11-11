import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Keyboard,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { AppColor } from '../theme';
import AppTextInput from './UI/AppTextInput';
import SearchIcon from '../../assets/Svgs/Icon.svg';
import GroupPhone from '../../assets/Svgs/GroupPhone.svg';
import AppButton from './UI/AppButton';
import ContactIcon from '../../assets/Svgs/Vector (1).svg';
import AppText from './UI/AppText';
interface Contact {
  id: string | number;
  name?: string;
  label?: string;
  phone?: string;
}

interface SearchDropdownProps {
  data: Contact[];
  searchQuery: string;
  onChangeSearch: (text: string) => void;
  onSelect: (item: Contact) => void;
  onAddContact?: () => void;
  onDropdownVisibleChange?: (visible: boolean) => void;
  loading?: boolean;
  onPress?: () => void;
}

// Shimmer Block Component
const ShimmerBlock: React.FC<{ style?: any }> = ({ style }) => {
  const translateX = useRef(new Animated.Value(-100)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(translateX, {
          toValue: 300,
          duration: 1200,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: -100,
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

// Shimmer Skeleton Item for dropdown
const ShimmerSkeletonItem: React.FC = () => {
  return (
    <View style={styles.shimmerItem}>
      <View style={styles.shimmerContent}>
        <ShimmerBlock style={styles.shimmerLabel} />
        <ShimmerBlock style={styles.shimmerSub} />
      </View>
    </View>
  );
};

const SearchDropdown: React.FC<SearchDropdownProps> = ({
  data,
  searchQuery,
  onChangeSearch,
  onSelect,
  onAddContact,
  onDropdownVisibleChange,
  loading = false,
  onPress
}) => {
  const [filteredData, setFilteredData] = useState<Contact[]>([]);
  const [isDropdownVisible, setDropdownVisible] = useState(false);

  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      const filtered = data.filter(item =>
        (item.label || item.name || '')
          .toLowerCase()
          .includes(searchQuery.toLowerCase()),
      );
      setFilteredData(filtered);
      setDropdownVisible(true);
      onDropdownVisibleChange?.(true);
    } else {
      setFilteredData([]);
      setDropdownVisible(false);
      onDropdownVisibleChange?.(false);
    }
  }, [searchQuery, data]);

  return (
    <>
      <View style={styles.container}>
        <AppTextInput
          style={styles.input}
          placeholder="Search contacts..."
          value={searchQuery}
          onChangeText={onChangeSearch}
          label={''}
          leftIcon={
            <SearchIcon
              onPress={e => {
                e.stopPropagation;
              }}
            />
          }
          containerStyle={{
            marginBottom: 0,
            flex: 1,
            backgroundColor: AppColor.white,
          }}
        //   style={{ paddingVertical: 10 }}
        />
        <TouchableOpacity
          style={styles.iconButton}
          onPress={onPress}
          activeOpacity={0.8}
        >
          {/* <Image source={require("../../assets/icons/searchBarCallIcon.png")}  /> */}
          <GroupPhone style={styles.iconImage} />
        </TouchableOpacity>
        {/* <TouchableOpacity style={styles.iconButton} onPress={onAddContact}>
          <Icon name="add-circle-outline" size={24} color={AppColor.primary} />
        </TouchableOpacity> */}
      </View>
      {isDropdownVisible && (
        <View style={styles.dropdown}>
          {loading ? (
            <View style={styles.shimmerContainer}>
              {[1, 2, 3].map(index => (
                <ShimmerSkeletonItem key={index} />
              ))}
            </View>
          ) : filteredData.length > 0 ? (
            <FlatList
              data={filteredData}
              keyExtractor={item => String(item.id)}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.dropdownItem}
                  onPress={() => {
                    onSelect(item);
                    setDropdownVisible(false);
                    onDropdownVisibleChange?.(false);
                    Keyboard.dismiss();
                  }}
                >
                  <AppText variant={'menuLabel'} color={AppColor.black}>
                    {item.label || item.name}
                  </AppText>
                  {item.phone && (
                    <AppText variant="caption">{item.phone}</AppText>
                  )}
                </TouchableOpacity>
              )}
            />
          ) : (
            <View style={styles.noResultBox}>
              <AppText variant="caption">No contacts found</AppText>
            </View>
          )}
          <View
            style={{
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <AppButton
              leftSvg={<ContactIcon width={17} height={20} />}
              label={'Add new contact'}
              width={'100%'}
              height={45}
              onPress={onAddContact}
            />
          </View>
        </View>
      )}
    </>
  );
};

export default SearchDropdown;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    maxHeight: '100%',
  },
  iconImage: {
    width: '100%',
    objectFit: 'contain',
    height: '100%',
  },
  //   inputContainer: {
  //     flexDirection: 'row',
  //     alignItems: 'center',
  //     borderWidth: 1,
  //     borderColor: AppColor.border,
  //     borderRadius: 10,
  //     // backgroundColor: '#fff',
  //     paddingHorizontal: 10,
  //   },
  input: {
    flex: 1,
    height: 42,
    fontSize: 16,
    color: '#000',
    paddingVertical: 10,
  },
  iconButton: {
    width: 30,
  },
  dropdown: {
    position: 'absolute',
    top: 45,
    left: 30,
    right: 0,

    borderRadius: 8,
    marginTop: 5,
    borderWidth: 1,
    borderColor: AppColor.border,
    maxHeight: 350,
    height: 'auto',
    paddingHorizontal: 15,
    paddingBottom: 10,
    shadowColor: AppColor.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 10,
    backgroundColor: AppColor.white,
    zIndex: 1000,
    width: '85%',
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: AppColor.gray200,
  },

  noResultBox: {
    alignItems: 'center',
    padding: 12,
  },

  shimmerContainer: {
    paddingVertical: 8,
  },
  shimmerItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: AppColor.gray400,
  },
  shimmerContent: {
    gap: 8,
  },
  shimmerLabel: {
    height: 16,
    borderRadius: 4,
    backgroundColor: '#E5E7EB',
    width: '70%',
  },
  shimmerSub: {
    height: 12,
    borderRadius: 4,
    backgroundColor: '#E5E7EB',
    width: '50%',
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
