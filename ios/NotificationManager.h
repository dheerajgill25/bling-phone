#import <React/RCTEventEmitter.h>
#import <React/RCTBridgeModule.h>

@interface NotificationManager : RCTEventEmitter <RCTBridgeModule>

// Add this declaration to make the method visible to other classes
- (void)sendNotificationToReactNative:(NSDictionary *)notificationData;

@end
