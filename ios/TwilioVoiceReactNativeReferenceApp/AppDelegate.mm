#import "AppDelegate.h"
#import <React/RCTBundleURLProvider.h>
#import "RNBootSplash.h"
#import <PushKit/PushKit.h>
#import "RNVoipPushNotificationManager.h"
#import <RNCallKeep/RNCallKeep.h>
#import <UserNotifications/UserNotifications.h>
#import "NotificationManager.h"
#import "UUIDManager.h"
#import <React/RCTLinkingManager.h>

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
    self.moduleName = @"TwilioVoiceReactNativeReferenceApp";
    self.initialProps = @{};
    
    // Setting up CallKeep
    [RNCallKeep setup:@{
        @"appName": @"Bling Phone Incoming Call",
        @"maximumCallGroups": @1,
        @"maximumCallsPerCallGroup": @1,
        @"supportsVideo": @YES,
    }];
    
    // Registering VoIP push notifications
    [RNVoipPushNotificationManager voipRegistration];
    
    // Request authorization for remote notifications
    UNUserNotificationCenter *center = [UNUserNotificationCenter currentNotificationCenter];
    [center requestAuthorizationWithOptions:(UNAuthorizationOptionAlert + UNAuthorizationOptionSound + UNAuthorizationOptionBadge)
                          completionHandler:^(BOOL granted, NSError * _Nullable error) {
        if (error) {
            NSLog(@"Failed to request authorization for notifications: %@", error);
            return;
        }
        if (granted) {
            dispatch_async(dispatch_get_main_queue(), ^{
                [[UIApplication sharedApplication] registerForRemoteNotifications];
            });
        } else {
            NSLog(@"User denied notifications");
        }
    }];
    
    return [super application:application didFinishLaunchingWithOptions:launchOptions];
}

- (void)customizeRootView:(RCTRootView *)rootView {
    [RNBootSplash initWithStoryboard:@"BlingScreen" rootView:rootView];
}

- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge {
    return [self bundleURL];
}

- (BOOL)application:(UIApplication *)application continueUserActivity:(NSUserActivity *)userActivity restorationHandler:(void (^)(NSArray<id<UIUserActivityRestoring>> * __nullable restorableObjects))restorationHandler {
    return [RNCallKeep application:application continueUserActivity:userActivity restorationHandler:restorationHandler];
}

#pragma mark - PushKit

// Handle updated push credentials
- (void)pushRegistry:(PKPushRegistry *)registry didUpdatePushCredentials:(PKPushCredentials *)credentials forType:(NSString *)type {
    [RNVoipPushNotificationManager didUpdatePushCredentials:credentials forType:type];
}

// Handle incoming pushes
- (void)pushRegistry:(PKPushRegistry *)registry didReceiveIncomingPushWithPayload:(PKPushPayload *)payload forType:(NSString *)type {
    [RNVoipPushNotificationManager didReceiveIncomingPushWithPayload:payload forType:type];
}

- (void)pushRegistry:(PKPushRegistry *)registry 
    didReceiveIncomingPushWithPayload:(PKPushPayload *)payload 
                              forType:(PKPushType)type 
                withCompletionHandler:(void (^)(void))completion {
    
    NSString *uuid = [[[NSUUID UUID] UUIDString] lowercaseString];
    NSDictionary *callerData = payload.dictionaryPayload[@"payload"];
    NSString *callerName = callerData[@"name"] ?: callerData[@"customerNumber"];
    NSString *handle = callerData[@"customerNumber"] ?: @"Unknown Handle";

    // Save UUID to NSUserDefaults
    [[NSUserDefaults standardUserDefaults] setObject:uuid forKey:@"callUUID"];
    [[NSUserDefaults standardUserDefaults] synchronize];
    
    [RNVoipPushNotificationManager addCompletionHandler:uuid completionHandler:completion];
    [RNVoipPushNotificationManager didReceiveIncomingPushWithPayload:payload forType:type];

    [RNCallKeep reportNewIncomingCall:uuid
                               handle:handle
                           handleType:@"generic"
                             hasVideo:YES
                  localizedCallerName:callerName
                      supportsHolding:YES
                         supportsDTMF:YES
                     supportsGrouping:NO
                   supportsUngrouping:YES
                          fromPushKit:YES
                              payload:nil
                withCompletionHandler:completion];
    
    NSLog(@"New incoming call reported to CallKit.");
    
    completion();
}

- (void)application:(UIApplication *)application didReceiveRemoteNotification:(NSDictionary *)userInfo fetchCompletionHandler:(void (^)(UIBackgroundFetchResult))completionHandler {
    NSLog(@"Received Remote Notification: %@", userInfo);
    
    // Extract the notification data
    NSDictionary *notificationData = userInfo[@"aps"];
    
    // Send the notification data to React Native
    NotificationManager *notificationManager = [self.bridge moduleForClass:[NotificationManager class]];
    if ([notificationManager respondsToSelector:@selector(sendNotificationToReactNative:)]) {
        [notificationManager sendNotificationToReactNative:userInfo];
    } else {
        NSLog(@"NotificationManager does not respond to sendNotificationToReactNative:");
    }
    
    completionHandler(UIBackgroundFetchResultNewData);
}

- (NSURL *)bundleURL {
#if DEBUG
    return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
#else
    return [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
#endif
}

// Add this inside `@implementation AppDelegate` above `@end`:
- (BOOL)application:(UIApplication *)application
   openURL:(NSURL *)url
   options:(NSDictionary<UIApplicationOpenURLOptionsKey,id> *)options
{
  return [RCTLinkingManager application:application openURL:url options:options];
}

@end
