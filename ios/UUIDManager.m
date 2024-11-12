//
//  UUIDManager.m
//  TwilioVoiceReactNativeReferenceApp
//
//  Created by APPLE on 06/11/24.
//

#import "UUIDManager.h"
#import <React/RCTLog.h>

@implementation UUIDManager

// Expose this module to React Native
RCT_EXPORT_MODULE();

// Method to get the UUID from NSUserDefaults
RCT_EXPORT_METHOD(getUUID:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    NSString *uuid = [[NSUserDefaults standardUserDefaults] stringForKey:@"callUUID"];
    if (uuid) {
        resolve(uuid);
    } else {
        NSError *error = [NSError errorWithDomain:@"UUIDError"
                                             code:404
                                         userInfo:@{NSLocalizedDescriptionKey:@"UUID not found"}];
        reject(@"no_uuid", @"UUID not found", error);
    }
}

@end

