//
//  NotificationManager.m
//  
//
//  Created by APPLE on 21/09/24.
//

#import <React/RCTEventEmitter.h>
#import <React/RCTBridgeModule.h>

@interface NotificationManager : RCTEventEmitter <RCTBridgeModule>
@end

@implementation NotificationManager

RCT_EXPORT_MODULE();

// This method tells React Native that we support sending events
- (NSArray<NSString *> *)supportedEvents {
  return @[@"onNotificationReceived"];
}

// Method to send notification data to React Native
- (void)sendNotificationToReactNative:(NSDictionary *)notificationData {
  [self sendEventWithName:@"onNotificationReceived" body:notificationData];
}

@end

