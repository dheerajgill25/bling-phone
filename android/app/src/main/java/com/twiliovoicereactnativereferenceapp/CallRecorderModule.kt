package com.bling.cloud

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class CallRecorderModule(reactContext: ReactApplicationContext) : 
    ReactContextBaseJavaModule(reactContext) {

    init {
        // Store context in service for event emission
        CallRecordingService.reactContext = reactContext
    }

    override fun getName(): String {
        return "CallRecorder"
    }

    @ReactMethod
    fun addListener(eventName: String) {
        // Required for EventEmitter - can be empty
    }

    @ReactMethod
    fun removeListeners(count: Int) {
        // Required for EventEmitter - can be empty
    }
}
