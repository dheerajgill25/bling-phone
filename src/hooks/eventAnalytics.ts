import { getAnalytics, logEvent } from '@react-native-firebase/analytics';
import { getApp } from '@react-native-firebase/app';

export const eventAnalytics = (event_name: any, event_description: String) => {
    const analytics = getAnalytics(getApp());

    logEvent(analytics, event_name, {
        description: event_description,
    });
}