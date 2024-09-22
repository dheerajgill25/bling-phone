#import "NotificationManager.h"

@implementation NotificationManager

RCT_EXPORT_MODULE();

- (NSArray<NSString *> *)supportedEvents {
  return @[@"onNotificationReceived"];
}

- (void)sendNotificationToReactNative:(NSDictionary *)notificationData {
  [self sendEventWithName:@"onNotificationReceived" body:notificationData];
}

@end
