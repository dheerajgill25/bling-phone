package com.bling.cloud

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactPackage
import com.twiliovoicereactnative.VoiceApplicationProxy
import com.bling.cloud.CallkeepHelperPackage // <-- Import the correct package

class MainReactNativeHost(application: Application) : VoiceApplicationProxy.VoiceReactNativeHost(application) {

    override fun getUseDeveloperSupport(): Boolean {
        return BuildConfig.DEBUG
    }

    override fun getPackages(): List<ReactPackage> {
        val packages = PackageList(this).packages
        
        // Packages that cannot be autolinked yet can be added manually here
        packages.add(CallkeepHelperPackage() as ReactPackage)  // Cast to ReactPackage here
        return packages
    }

    override fun getJSMainModuleName(): String {
        return "index"
    }
}
