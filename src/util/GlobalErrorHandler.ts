import crashlytics from "@react-native-firebase/crashlytics";

export const initializeGlobalErrorHandler = () => {
  const defaultHandler = ErrorUtils.getGlobalHandler();

  ErrorUtils.setGlobalHandler((error: any, isFatal: boolean) => {
    crashlytics().recordError(error);

    crashlytics().log(
      `[JS Exception] Fatal: ${isFatal}, Message: ${error?.message}`
    );

    // call original RN handler
    defaultHandler(error, isFatal);
  });
};
