package com.bling.cloud

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.widget.Toast
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.ReactRootView
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.twiliovoicereactnative.VoiceActivityProxy
import com.zoontek.rnbootsplash.RNBootSplash
import io.wazo.callkeep.RNCallKeepModule // Import CallKeep module
import androidx.annotation.NonNull // Kotlin equivalent of @NonNull


class MainActivity : ReactActivity() {

    private val micPermissionRequestCode = 1
    private val activityProxy: VoiceActivityProxy = VoiceActivityProxy(this) { permission ->
        when (permission) {
            Manifest.permission.RECORD_AUDIO -> {
                Toast.makeText(
                    this@MainActivity,
                    "Microphone permissions needed. Please allow in your application settings.",
                    Toast.LENGTH_LONG
                ).show()
            }
            Manifest.permission.BLUETOOTH_CONNECT -> if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                Toast.makeText(
                    this@MainActivity,
                    "Bluetooth permissions needed. Please allow in your application settings.",
                    Toast.LENGTH_LONG
                ).show()
            }
            Manifest.permission.POST_NOTIFICATIONS -> if (Build.VERSION.SDK_INT > Build.VERSION_CODES.S_V2) {
                Toast.makeText(
                    this@MainActivity,
                    "Notification permissions needed. Please allow in your application settings.",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }

    private fun checkPermissionForMicrophone(): Boolean {
        val resultMic = ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
        return resultMic == PackageManager.PERMISSION_GRANTED
    }

    private fun requestPermissionForMicrophone() {
        if (ActivityCompat.shouldShowRequestPermissionRationale(this, Manifest.permission.RECORD_AUDIO)) {
            Log.d(TAG, "Microphone permissions needed. Please allow in your application settings.")
        } else {
            ActivityCompat.requestPermissions(
                this,
                arrayOf(Manifest.permission.RECORD_AUDIO),
                micPermissionRequestCode
            )
        }
    }
     override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == RNCallKeepModule.REQUEST_READ_PHONE_STATE) {
            RNCallKeepModule.onRequestPermissionsResult(requestCode, permissions, grantResults)
        }
    }
    override fun getMainComponentName(): String = "TwilioVoiceReactNativeReferenceApp"

    override fun createReactActivityDelegate(): ReactActivityDelegate {
        // Using DefaultReactActivityDelegate to adhere to the latest setup
        return DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        RNBootSplash.init(this, R.style.BootTheme)  // Initialize the splash screen
        super.onCreate(savedInstanceState)
        activityProxy.onCreate(savedInstanceState)  // Initialize the VoiceActivityProxy
        if (!checkPermissionForMicrophone()) {
            requestPermissionForMicrophone()  // Check and request microphone permission
        }
    }

    override fun onDestroy() {
        activityProxy.onDestroy()  // Handle cleanup for VoiceActivityProxy
        super.onDestroy()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        activityProxy.onNewIntent(intent)  // Handle new intent for VoiceActivityProxy
    }

    companion object {
        private const val TAG = "MainActivity"
    }
}
