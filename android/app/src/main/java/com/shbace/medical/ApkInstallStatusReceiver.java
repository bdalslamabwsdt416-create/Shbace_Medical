package com.shbace.medical;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import android.widget.Toast;

import java.io.File;

/** Handles the explicit Android PackageInstaller confirmation and final install result. */
public final class ApkInstallStatusReceiver extends BroadcastReceiver {
    private static final String PREFS = "shbace_apk_update_v1";

    @Override
    @SuppressWarnings("deprecation")
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);

        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            prefs.edit().putString("install_state", "awaiting_user").apply();
            Intent confirmation = (Intent) intent.getParcelableExtra(Intent.EXTRA_INTENT);
            if (confirmation != null) {
                confirmation.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                try {
                    context.startActivity(confirmation);
                } catch (Throwable error) {
                    prefs.edit().putString("install_state", "failed").putString("reason",
                            "Android could not open the installation confirmation. Tap Install again.").apply();
                    Toast.makeText(context, "Open SHBACE Medical and tap Install update again", Toast.LENGTH_LONG).show();
                }
            }
            return;
        }

        if (status == PackageInstaller.STATUS_SUCCESS) {
            prefs.edit().putString("install_state", "installed").putString("status", "installed").apply();
            String apkPath = prefs.getString("path", "");
            if (apkPath != null && !apkPath.isEmpty()) {
                try { new File(apkPath).delete(); } catch (Throwable ignored) {}
                try { new File(apkPath + ".part").delete(); } catch (Throwable ignored) {}
            }
            Toast.makeText(context, "SHBACE Medical update installed", Toast.LENGTH_LONG).show();
            return;
        }

        String message = intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE);
        prefs.edit().putString("install_state", "failed")
                .putString("reason", message == null ? "Android cancelled or rejected the installation." : message)
                .apply();
        Toast.makeText(context, "SHBACE Medical update was not installed. You can retry.", Toast.LENGTH_LONG).show();
    }
}
