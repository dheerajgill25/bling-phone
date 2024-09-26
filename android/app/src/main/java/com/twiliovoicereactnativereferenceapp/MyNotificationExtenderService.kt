package com.bling.cloud

import com.onesignal.NotificationExtenderService
import com.onesignal.OSNotificationReceivedResult
import android.util.Log
import android.content.Context
import android.os.Bundle
import com.facebook.react.HeadlessJsTaskService
import com.example.MyHeadlessTask

class MyNotificationExtenderService : NotificationExtenderService() {
    override fun onNotificationProcessing(notification: OSNotificationReceivedResult): Boolean {
        Log.i("MyExtender", "Notification received: ${notification.payload.body}")
        
        // Start Headless JS task to trigger RNCallKeep logic in the background
        val context = applicationContext
        val bundle = Bundle()
        bundle.putString("callerName", notification.payload.additionalData.optString("customerName"))
        bundle.putString("callerId", notification.payload.additionalData.optString("confId"))

        val intent = Intent(context, MyHeadlessTask::class.java)
        intent.putExtras(bundle)
        context.startService(intent)
        HeadlessJsTaskService.acquireWakeLockNow(context)

        return true // Prevent default notification behavior
    }
}
