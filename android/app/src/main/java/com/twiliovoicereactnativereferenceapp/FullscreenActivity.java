package com.bling.cloud;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;

public class FullscreenActivity extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Set content view to your custom layout
        setContentView(R.layout.activity_fullscreen);

        // Hide the status bar for fullscreen mode
        View decorView = getWindow().getDecorView();
        decorView.setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN);
    }
}
