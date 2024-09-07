package com.bling.cloud

import android.app.Application
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.load
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.facebook.soloader.SoLoader
import com.twiliovoicereactnative.VoiceApplicationProxy

class MainApplication : Application(), ReactApplication {

  // Use the custom MainReactNativeHost
  private val mainReactNativeHost = MainReactNativeHost(this)

  private val voiceApplicationProxy = VoiceApplicationProxy(mainReactNativeHost)

  override val reactNativeHost: MainReactNativeHost
    get() = mainReactNativeHost

  override val reactHost: ReactHost
    get() = getDefaultReactHost(applicationContext, reactNativeHost)

  override fun onCreate() {
    super.onCreate()
    SoLoader.init(this, false)
    voiceApplicationProxy.onCreate()
    if (BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {
      // Load the native entry point if New Architecture is enabled.
      load()
    }
  }

  override fun onTerminate() {
    voiceApplicationProxy.onTerminate()
    super.onTerminate()
  }
}
