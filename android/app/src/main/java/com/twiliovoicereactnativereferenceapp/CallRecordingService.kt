package com.bling.cloud

import android.app.Service
import android.content.ContentValues
import android.content.Intent
import android.media.MediaRecorder
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.os.IBinder
import android.provider.MediaStore
import android.util.Log
import android.widget.Toast
import com.facebook.react.bridge.Arguments
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.io.File

class CallRecordingService : Service() {
    
    private var recorder: MediaRecorder? = null
    private var filePath: String? = null
    private var fileUri: Uri? = null
    private var currentAudioSource = -1
    
    companion object {
        private const val TAG = "CallRecordingService"
        var reactContext: com.facebook.react.bridge.ReactApplicationContext? = null
        
        // Audio sources to try in priority order
        private val AUDIO_SOURCES = intArrayOf(
            MediaRecorder.AudioSource.VOICE_CALL,           // Best: Both sides
            MediaRecorder.AudioSource.VOICE_COMMUNICATION,  // VoIP calls
            MediaRecorder.AudioSource.MIC,                  // Your side via mic
            MediaRecorder.AudioSource.VOICE_RECOGNITION     // Fallback
        )
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            "START_RECORDING" -> startRecording()
            "STOP_RECORDING" -> stopRecording()
        }
        return START_NOT_STICKY
    }

    private fun startRecording() {
        Log.d(TAG, "Starting recording...")
        
        // Try each audio source until one works
        for (audioSource in AUDIO_SOURCES) {
            try {
                Log.d(TAG, "Trying: ${getAudioSourceName(audioSource)}")
                
                val success = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    startRecordingWithMediaStore(audioSource)
                } else {
                    startRecordingLegacy(audioSource)
                }

                if (success) {
                    currentAudioSource = audioSource
                    Log.d(TAG, "✅ Recording started with: ${getAudioSourceName(audioSource)}")
                    Toast.makeText(
                        this, 
                        "Recording started (${getAudioSourceName(audioSource)})", 
                        Toast.LENGTH_SHORT
                    ).show()
                    return
                }
            } catch (e: Exception) {
                Log.e(TAG, "❌ Failed ${getAudioSourceName(audioSource)}: ${e.message}")
                recorder?.release()
                recorder = null
            }
        }
        
        // All sources failed
        Log.e(TAG, "❌ All audio sources failed!")
        Toast.makeText(
            this, 
            "Failed: Device may not support call recording", 
            Toast.LENGTH_LONG
        ).show()
    }

    private fun startRecordingWithMediaStore(audioSource: Int): Boolean {
        val fileName = "call_${System.currentTimeMillis()}.m4a"
        
        val contentValues = ContentValues().apply {
            put(MediaStore.MediaColumns.DISPLAY_NAME, fileName)
            put(MediaStore.MediaColumns.MIME_TYPE, "audio/mp4")
            put(MediaStore.MediaColumns.RELATIVE_PATH, "${Environment.DIRECTORY_MUSIC}/Call Recordings")
        }

        val resolver = contentResolver
        fileUri = resolver.insert(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, contentValues)

        return fileUri?.let { uri ->
            val fileDescriptor = resolver.openFileDescriptor(uri, "w")
            fileDescriptor?.let { fd ->
                recorder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    MediaRecorder(this)
                } else {
                    @Suppress("DEPRECATION")
                    MediaRecorder()
                }

                recorder?.apply {
                    setAudioSource(audioSource)
                    setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
                    setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
                    setAudioEncodingBitRate(128000)
                    setAudioSamplingRate(44100)
                    setOutputFile(fd.fileDescriptor)
                    prepare()
                    start()
                }

                filePath = "Music/Call Recordings/$fileName"
                true
            } ?: false
        } ?: false
    }

    private fun startRecordingLegacy(audioSource: Int): Boolean {
        val musicDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_MUSIC)
        val dir = File(musicDir, "Call Recordings")
        
        if (!dir.exists()) {
            val created = dir.mkdirs()
            Log.d(TAG, "Directory created: $created at ${dir.absolutePath}")
        }

        val fileName = "call_${System.currentTimeMillis()}.m4a"
        val file = File(dir, fileName)
        filePath = file.absolutePath

        recorder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            MediaRecorder(this)
        } else {
            @Suppress("DEPRECATION")
            MediaRecorder()
        }

        recorder?.apply {
            setAudioSource(audioSource)
            setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
            setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
            setAudioEncodingBitRate(128000)
            setAudioSamplingRate(44100)
            setOutputFile(filePath)
            prepare()
            start()
        }
        
        return true
    }

    private fun stopRecording() {
        try {
            recorder?.apply {
                stop()
                release()
            }
            recorder = null
            
            val sourceName = getAudioSourceName(currentAudioSource)
            Log.d(TAG, "Recording saved: $filePath (Source: $sourceName)")
            Toast.makeText(
                this, 
                "Recording saved using $sourceName", 
                Toast.LENGTH_LONG
            ).show()
            
            // Send event to React Native
            sendEventToReactNative("onCallEnded", filePath, sourceName)
            
        } catch (e: Exception) {
            Log.e(TAG, "Failed to stop recording: ${e.message}", e)
        } finally {
            stopSelf()
        }
    }

    private fun sendEventToReactNative(eventName: String, recordingPath: String?, audioSource: String) {
        try {
            reactContext?.let { context ->
                val params = Arguments.createMap().apply {
                    putString("filePath", recordingPath ?: "Unknown")
                    putLong("timestamp", System.currentTimeMillis())
                    putString("audioSource", audioSource)
                }
                
                context
                    .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                    ?.emit(eventName, params)
                
                Log.d(TAG, "✅ Event '$eventName' sent to React Native")
            } ?: Log.e(TAG, "❌ React context is null, cannot send event")
        } catch (e: Exception) {
            Log.e(TAG, "Failed to send event: ${e.message}", e)
        }
    }

    private fun getAudioSourceName(source: Int): String {
        return when (source) {
            MediaRecorder.AudioSource.VOICE_CALL -> "VOICE_CALL"
            MediaRecorder.AudioSource.VOICE_COMMUNICATION -> "VOICE_COMM"
            MediaRecorder.AudioSource.MIC -> "MIC"
            MediaRecorder.AudioSource.VOICE_RECOGNITION -> "VOICE_REC"
            else -> "UNKNOWN"
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        recorder?.release()
        recorder = null
    }
}
