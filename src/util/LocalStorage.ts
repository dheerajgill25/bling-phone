// src/utils/LocalStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export const LocalStorage = {
    setItem: async (key: string, value: any) => {
        try {
            const jsonValue = JSON.stringify(value);
            await AsyncStorage.setItem(key, jsonValue);
        } catch (e) {
            console.error('Error saving data:', e);
        }
    },

    getItem: async (key: string) => {
        try {
            const jsonValue = await AsyncStorage.getItem(key);

            return jsonValue != null ? JSON.parse(jsonValue) : null;
        } catch (e) {
            console.error('Error reading data:', e);
            return null;
        }
    },


    removeItem: async (key: string) => {
        try {
            await AsyncStorage.removeItem(key);
        } catch (e) {
            console.error('Error removing data:', e);
        }
    },

    clear: async () => {
        try {
            await AsyncStorage.clear();
        } catch (e) {
            console.error('Error clearing storage:', e);
        }
    },

    getAllKeys: async () => {
        try {
            return await AsyncStorage.getAllKeys();
        } catch (e) {
            console.error('Error getting all keys:', e);
            return [];
        }
    },

    multiGet: async (keys: string[]) => {
        try {
            return await AsyncStorage.multiGet(keys);
        } catch (e) {
            console.error('Error getting multiple items:', e);
            return [];
        }
    },
    multiRemove: async (keys: string[]) => {
        try {
            return await AsyncStorage.multiRemove(keys);
        } catch (e) {
            console.error('Error getting multiple items:', e);
            return [];
        }
    },
};
