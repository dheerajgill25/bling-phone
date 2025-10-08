package com.bling.cloud

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactPackage
import com.twiliovoicereactnative.VoiceApplicationProxy 

class MainReactNativeHost(application: Application) : VoiceApplicationProxy.VoiceReactNativeHost(application) {

    override fun getUseDeveloperSupport(): Boolean {
        return BuildConfig.DEBUG
    }

    override fun getPackages(): List<ReactPackage> {
        val packages = PackageList(this).packages
        
        packages.add(CallRecorderPackage())
        packages.add(CallkeepHelperPackage())
        return packages
    }

    override fun getJSMainModuleName(): String {
        return "index"
    }
}
