import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setUserData } from '../store/appUser';

const useUserData = () => {
      const dispatch = useDispatch();
      useEffect(() => {
            const fetchUserData = async () => {
                  try {
                        const profileData = await AsyncStorage.getItem('profileData');
                        if (profileData) {
                              const parsedData = JSON.parse(profileData);
                              dispatch(setUserData(parsedData));
                        }
                  } catch (error) {
                        console.error('Error loading profileData from AsyncStorage', error);
                  }
            };

            fetchUserData();
      }, [dispatch]);
};

export default useUserData;
