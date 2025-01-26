import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import Contacts, {requestPermission} from 'react-native-contacts';
import {Icon} from 'react-native-paper';
import {AppColor} from '../theme/AppColor';
import {getAccessToken} from '../store/voice/accessToken';
import {useDispatch} from 'react-redux';
import {Dispatch} from '../store/app';
import {type RecipientType} from '../store/voice/call';
import {makeOutgoingCall as makeOutgoingCallAction} from '../store/voice/call/outgoingCall';
import {StackNavigationProp} from '../screens/types';
import {useNavigation} from '@react-navigation/native';
import {showAlert} from './Alert';
import AppText from './UI/AppText';

const ContactItem = ({contact, onPress}: any) => {
  return (
    contact?.phoneNumbers[0]?.number && (
      <TouchableOpacity
        style={styles.rowContainer}
        onPress={() => onPress(contact)}>
        <View style={styles.contactItem}>
          <Text
            style={{
              color: 'black',
            }}>{`${contact?.givenName?.trim()} ${contact?.familyName?.trim()}`}</Text>
          <Text
            style={{
              color: 'black',
            }}>{`${contact?.phoneNumbers[0]?.number}`}</Text>
        </View>
        <Icon source={'phone'} size={20} color={AppColor.primary} />
      </TouchableOpacity>
    )
  );
};

const ContactsScreen = () => {
  const [contacts, setContacts] = useState<any>([]);
  const dispatch = useDispatch<Dispatch>();
  const [isDisabled, setIsDisabled] = React.useState(false);
  const navigation = useNavigation<StackNavigationProp<'App'>>();

  useEffect(() => {
    requestReadContactsPermission();
  }, []);

  async function requestReadContactsPermission() {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          fetchContacts(); // Automatically fetch contacts after permission is granted
        } else {
          console.log('Read contacts permission denied');
        }
      } else {
        const status = await Contacts.checkPermission();
        if (status === 'denied' || status === 'undefined') {
          const newStatus = await Contacts.requestPermission();
          if (newStatus === 'authorized') {
            fetchContacts(); // Automatically fetch contacts after permission is granted
          }
        } else {
          fetchContacts();
        }
      }
    } catch (err) {
      console.warn(err);
    }
  }

  const fetchContacts = () => {
    Contacts.getAll()
      .then(_contacts => {
        setContacts(_contacts);
      })
      .catch(err => {
        console.warn('Error fetching contacts: ', err);
      });
  };

  const handlePress = (item: {to: string; recipientType: RecipientType}) => {
    if (!isDisabled) {
      setIsDisabled(true);
      doMakeCall({to: item?.to, recipientType: 'number'});
    }
  };

  const doMakeCall = async (item: {
    to: string;
    recipientType: RecipientType;
  }) => {
    const {to, recipientType} = item;
    const tokenAction = await dispatch(getAccessToken());
    if (getAccessToken.rejected.match(tokenAction)) {
      console.error(tokenAction.payload || tokenAction.error);
      return;
    }

    const callAction = await dispatch(
      makeOutgoingCallAction({
        recipientType,
        to,
      }),
    );
    if (makeOutgoingCallAction.rejected.match(callAction)) {
      console.error(callAction.payload || callAction.error);
      return;
    }

    navigation.navigate('Call', {});
    setIsDisabled(false);
  };

  const toggleSelectContact = (contact: any) => {
    const _number = contact?.phoneNumbers[0]?.number?.replace(/\s/g, '');
    if (_number?.length > 10) {
      handlePress({
        to: _number,
        recipientType: 'number',
      });
    } else {
      showAlert({message: 'Please update your contact with country code'});
    }
  };

  let allContacts = contacts?.sort((a: {givenName: any}, b: {givenName: any}) =>
    (a?.givenName || '').localeCompare(b?.givenName || ''),
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={allContacts}
        renderItem={({item}) => (
          <ContactItem
            contact={item}
            onPress={(contact: any) => toggleSelectContact(contact)}
          />
        )}
        keyExtractor={item => item.recordID}
        ListEmptyComponent={
          <View>
            <AppText style={{textAlign: 'center', color: '#000'}}>
              No contacts found
            </AppText>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: 'white',
  },
  contactItem: {
    padding: 10,
  },
  selectedContactsContainer: {
    marginTop: 20,
  },
  selectedContactsLabel: {
    fontWeight: 'bold',
    marginBottom: 10,
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
});

export default ContactsScreen;
