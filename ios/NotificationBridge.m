#import "NotificationManager.h"

@implementation NotificationManager

RCT_EXPORT_MODULE();

- (NSArray<NSString *> *)supportedEvents {
  return @[@"onNotificationReceived"];
}

// Implement the method that will send the notification data to React Native
- (void)sendNotificationToReactNative:(NSDictionary *)notificationData {
  [self sendEventWithName:@"onNotificationReceived" body:notificationData];
}

@end
