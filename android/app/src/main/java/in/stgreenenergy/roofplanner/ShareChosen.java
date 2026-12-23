/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
package in.stgreenenergy.roofplanner;

import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.SystemClock;

/**
 * 6.18.2, build 159. Told by Android's share sheet which app the person chose (Intent.createChooser with an
 * IntentSender, MainActivity.startChooser). MainActivity reads it when the person is back: the design PDF goes
 * first with its message, and the video follows to the same app without the share sheet a second time.
 */
public class ShareChosen extends BroadcastReceiver {
    /** The package of the app chosen in the share sheet; empty when nothing was chosen since the last share. */
    static volatile String chosen = "";
    /** When it was chosen (SystemClock.elapsedRealtime). */
    static volatile long at = 0;

    @Override
    public void onReceive(Context context, Intent intent) {
        ComponentName c = null;
        try {
            if (intent != null) c = (ComponentName) intent.getParcelableExtra(Intent.EXTRA_CHOSEN_COMPONENT);
        } catch (Exception e) {
            c = null;
        }
        at = SystemClock.elapsedRealtime();
        chosen = c == null ? "?" : c.getPackageName();
    }
}
