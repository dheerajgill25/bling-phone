package com.bling.cloud

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.telephony.TelephonyManager
import android.util.Log

class PhoneStateReceiver : BroadcastReceiver() {
    
    companion object {
        private const val TAG = "PhoneStateReceiver"
        private var lastState = TelephonyManager.CALL_STATE_IDLE
    }

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == TelephonyManager.ACTION_PHONE_STATE_CHANGED) {
            val state = intent.getStringExtra(TelephonyManager.EXTRA_STATE)
            
            when (state) {
                TelephonyManager.EXTRA_STATE_RINGING -> {
                    Log.d(TAG, "📞 Phone is ringing")
                    lastState = TelephonyManager.CALL_STATE_RINGING
                }
                
                TelephonyManager.EXTRA_STATE_OFFHOOK -> {
                    Log.d(TAG, "📲 Call is active (Off Hook)")
                    startRecording(context)
                    lastState = TelephonyManager.CALL_STATE_OFFHOOK
                }
                
                TelephonyManager.EXTRA_STATE_IDLE -> {
                    Log.d(TAG, "📴 Phone is idle")
                    if (lastState == TelephonyManager.CALL_STATE_OFFHOOK) {
                        stopRecording(context)
                    }
                    lastState = TelephonyManager.CALL_STATE_IDLE
                }
            }
        }
    }
    
    private fun startRecording(context: Context) {
        val intent = Intent(context, CallRecordingService::class.java)
        intent.action = "START_RECORDING"
        context.startService(intent)
    }
    
    private fun stopRecording(context: Context) {
        val intent = Intent(context, CallRecordingService::class.java)
        intent.action = "STOP_RECORDING"
        context.startService(intent)
    }
}
