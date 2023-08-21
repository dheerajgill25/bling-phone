import { NavigationContainer } from '@react-navigation/native';
import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import StackNavigator from './screens/StackNavigator';
import { defaultStore } from './store/app';
import { PaperProvider } from 'react-native-paper';
import Sound from 'react-native-sound';
import {
  bootstrapCalls,
  bootstrapCallInvites,
  bootstrapUser,
  bootstrapNavigation,
} from './store/bootstrap';
import OneSignal from 'react-native-onesignal';
import { navigationRef } from './util/navigation';

OneSignal.setAppId('861eca4f-c15f-429a-ae70-63a9b18e161f');

// promptForPushNotificationsWithUserResponse will show the native iOS or Android notification permission prompt.
// We recommend removing the following code and instead using an In-App Message to prompt for notification permission (See step 8)
OneSignal.promptForPushNotificationsWithUserResponse();

// const soundFile = require('../assets/tone/ringg.wav');

//Method for handling notifications received while app in foreground
OneSignal.setNotificationWillShowInForegroundHandler(
  async (notificationReceivedEvent) => {
    console.log(
      'OneSignal: notification will show in foreground:',
      notificationReceivedEvent,
    );
    let notification = notificationReceivedEvent.getNotification();

    //PLAYING SOUND FROM HERE
    Sound.setCategory('Playback');
    var whoosh = new Sound('ringg.wav', Sound.MAIN_BUNDLE, (error) => {
      if (error) {
        console.log('failed to load the sound', error);
        return;
      }
      // loaded successfully
      console.log(
        'duration in seconds: ' +
          whoosh.getDuration() +
          'number of channels: ' +
          whoosh.getNumberOfChannels(),
      );

      // Play the sound with an onEnd callback
      whoosh.play((success) => {
        if (success) {
          console.log('successfully finished playing');
        } else {
          console.log('playback failed due to audio decoding errors');
        }
      });
    });

    whoosh.stop(() => {});

    //PLAYING SOUND TILL HERE

    console.log('notification: ', notification);
    const data = notification.additionalData;
    console.log('additionalData: ', data);
    // const id = await OneSignal.
    // await AsyncStorage.setItem('my-key', value);

    // Complete with null means don't show a notification.
    notificationReceivedEvent.complete(notification);
  },
);

//Method for handling notifications opened
OneSignal.setNotificationOpenedHandler((notification) => {
  console.log('OneSignal: notification opened:', notification);
});
const App = () => {
  /**
   * NOTE:
   * When Redux Toolkit dispatches a Thunk, it will put an `AbortController`
   * into the returned Promise as the `abort` member. Invoking the `abort`
   * method will prevent further actions from being dispatched in the Thunk.
   *
   * When a React component is unmounted, it will invoke the return value of any
   * `useEffect` functions. In this case, if the `App` component is unmounted
   * then the `abort` functions are called so the `bootstrap` actions can no
   * longer dispatch actions.
   */
  React.useEffect(() => {
    const bootstrap = async () => {
      await defaultStore.dispatch(bootstrapUser());
      await defaultStore.dispatch(bootstrapCalls());
      await defaultStore.dispatch(bootstrapCallInvites());
      await defaultStore.dispatch(bootstrapNavigation());
    };

    bootstrap();
  }, []);

  return (
    <Provider store={defaultStore}>
      <PaperProvider>
        <NavigationContainer ref={navigationRef}>
          <StackNavigator />
        </NavigationContainer>
      </PaperProvider>
    </Provider>
  );
};

export default App;
