// import analytics from "@react-native-firebase/analytics";
// import crashlytics from "@react-native-firebase/crashlytics";

// class Logger {
//   private userId?: string;

//   registerUser = (userId: string | undefined) => {
//     this.userId = userId;
//   };

//   logScreen = async (
//     screenClass: string,
//     screenPath: string,
//     params: any | undefined
//   ) => {
//     const actualDate = new Date();
//     try {
//       const data = {
//         screen: screenClass,
//         logDateTime: actualDate,
//         params: params || null,
//         appUserKey: this.userId || null,
//       };
//       await analytics().logScreenView({
//         screen_name: screenPath,
//         screen_class: screenClass,
//       });
//     } catch (err) {
//       crashlytics().recordError(err as Error);
//     }
//   };

//   logEvent = async (event: string, param: any) => {
//     const actualDate = new Date();
//     try {
//     } catch (err) {
//       crashlytics().recordError(err as Error);
//     }
//   };

//   logError = async (error: Error) => {
//     crashlytics().recordError(error);
//   };

//   private geStringfyJsonWithoutSlash = (data: any): string =>
//     JSON.stringify(data).replace(/[/]/g, ":");
// }
// const LoggerInstance = new Logger();
// export default LoggerInstance;
