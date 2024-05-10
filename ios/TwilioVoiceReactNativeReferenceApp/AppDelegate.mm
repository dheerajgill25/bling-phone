#import "AppDelegate.h"
#import <React/RCTBridge.h>
#import <React/RCTBundleURLProvider.h>
#import <React/RCTRootView.h>
#import <PushKit/PushKit.h>
#import <React/RCTLinkingManager.h>
#import "RNVoipPushNotificationManager.h"
#import "RNCallKeep.h"
#import "RNBootSplash.h"

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
    // Initialize React Native bridge
    RCTBridge *bridge = [[RCTBridge alloc] initWithDelegate:self launchOptions:launchOptions];
    
    // Create React Native root view
    RCTRootView *rootView = [[RCTRootView alloc] initWithBridge:bridge
                                                     moduleName:@"TwilioVoiceReactNativeReferenceApp"
                                              initialProperties:nil];
    
    // Set root view background color
    rootView.backgroundColor = [UIColor whiteColor];
    
    // Create and configure window
    self.window = [[UIWindow alloc] initWithFrame:[UIScreen mainScreen].bounds];
    UIViewController *rootViewController = [UIViewController new];
    rootViewController.view = rootView;
    self.window.rootViewController = rootViewController;
    [self.window makeKeyAndVisible];
    
    // Register VoIP push token
    [RNVoipPushNotificationManager voipRegistration];
    
    return YES;
}

// Method to handle open URL
- (BOOL)application:(UIApplication *)application openURL:(NSURL *)url
            options:(NSDictionary<UIApplicationOpenURLOptionsKey, id> *)options
{
    return [RCTLinkingManager application:application openURL:url options:options];
}

// PushKit delegate methods

// Handle updated push credentials
- (void)pushRegistry:(PKPushRegistry *)registry didUpdatePushCredentials:(PKPushCredentials *)credentials forType:(PKPushType)type {
    [RNVoipPushNotificationManager didUpdatePushCredentials:credentials forType:type];
}

// Handle invalidated push token
- (void)pushRegistry:(PKPushRegistry *)registry didInvalidatePushTokenForType:(PKPushType)type {
    // Handle invalidated push token if needed
}

// Handle incoming pushes
- (void)pushRegistry:(PKPushRegistry *)registry didReceiveIncomingPushWithPayload:(PKPushPayload *)payload forType:(PKPushType)type withCompletionHandler:(void (^)(void))completion {
    // Handle incoming push notification
    [RNVoipPushNotificationManager didReceiveIncomingPushWithPayload:payload forType:type];
    
    // You may want to integrate RNCallKeep here to handle incoming calls
    
    // Call the completion handler to signal that processing of the push is complete
    completion();
}

- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge { 
 
}

@end
