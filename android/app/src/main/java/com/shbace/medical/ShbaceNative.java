package com.shbace.medical;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Arrays;
import java.util.UUID;
import org.json.JSONObject;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Two things a plain Android WebView cannot do on its own, exposed to the page as window.ShbaceNative:
 *
 *  - saveFile(name, mime, base64): the app's "Export backup" / "Export feedback" buttons create a Blob and click an
 *    <a download> link. WebView ignores that, so the page (see the shim in www/index.html) hands the bytes here and they
 *    are stored in the public Downloads folder (MediaStore on Android 10+, the app's own Downloads folder before that:
 *    no storage permission is needed in either case).
 *  - printHtml(html): the "Export PDF" button calls window.print(), which WebView does not implement. The generated
 *    document is rendered in a private WebView and handed to the system print dialog ("Save as PDF" / printers).
 *
 * Everything is wrapped in try/catch: on any failure the JS side simply falls back to the previous behaviour.
 */
final class ShbaceNative {
    private static final String TAG = "ShbaceNative";
    private static final String ANALYTICS_PREFS = "shbace_usage_analytics_v1";
    private static final String ANALYTICS_ID_KEY = "install_id";
    // Public origin only. Fill this after the hosting domain is approved; never put a secret here.
    private static final String ANALYTICS_API_BASE_URL = "https://shbacemedical-www.vercel.app";

    private final Activity activity;
    private final RemoteContentManager remoteContent;
    private final AuscultationPackManager auscultationPacks;
    private final EcgPackManager ecgPacks;
    private WebView printView;            // kept alive until the print job has been handed to the PrintManager
    private final WebView speechWebView;
    private final AtomicLong speechSequence = new AtomicLong(0L);

    // In-app APK updater state. The APK is kept in private app storage and exposed to the
    // Android package installer only through the existing FileProvider.
    private final Object apkUpdateLock = new Object();
    private volatile String apkDownloadStatus = "idle";
    private volatile String apkDownloadError = "";
    private volatile long apkDownloadedBytes = 0L;
    private volatile long apkTotalBytes = -1L;
    private volatile File apkUpdateFile = null;
    private volatile boolean apkDownloadRunning = false;

    ShbaceNative(Activity activity, WebView webView) {
        this.activity = activity;
        this.speechWebView = webView;
        this.remoteContent = new RemoteContentManager(activity, webView);
        this.auscultationPacks = new AuscultationPackManager(activity, webView);
        this.ecgPacks = new EcgPackManager(activity, webView);
    }


    /** Start a verified GitHub release APK download directly inside the app. */
    @JavascriptInterface
    public boolean startApkUpdateDownload(final String rawUrl) {
        if (!isTrustedApkReleaseUrl(rawUrl)) {
            apkDownloadStatus = "failed";
            apkDownloadError = "The APK URL is not an official SHBACE release asset.";
            return false;
        }
        synchronized (apkUpdateLock) {
            if (apkDownloadRunning) return true;
            apkDownloadRunning = true;
            apkDownloadStatus = "downloading";
            apkDownloadError = "";
            apkDownloadedBytes = 0L;
            apkTotalBytes = -1L;
        }
        Thread worker = new Thread(new Runnable() {
            @Override public void run() {
                downloadApkUpdate(rawUrl);
            }
        }, "ShbaceApkUpdateDownload");
        worker.setDaemon(true);
        worker.start();
        return true;
    }

    @JavascriptInterface
    public String getApkUpdateDownloadState() {
        try {
            JSONObject state = new JSONObject();
            state.put("status", apkDownloadStatus);
            state.put("downloadedBytes", apkDownloadedBytes);
            state.put("totalBytes", apkTotalBytes);
            int percent = apkDownloadStatus.equals("completed") ? 100 :
                    (apkTotalBytes > 0L ? (int) Math.min(99L, apkDownloadedBytes * 100L / apkTotalBytes) : -1);
            state.put("percent", percent);
            state.put("error", apkDownloadError);
            state.put("fileName", "app-release.apk");
            return state.toString();
        } catch (Throwable error) {
            return "{\"status\":\"failed\",\"error\":\"Could not read APK download state\"}";
        }
    }

    /** Launch the Android system package installer for the downloaded APK. */
    @JavascriptInterface
    public boolean installApkUpdate() {
        final File apk = apkUpdateFile != null ? apkUpdateFile :
                new File(new File(activity.getFilesDir(), "apk-updates"), "app-release.apk");
        if (!apk.isFile() || apk.length() <= 0L || !"completed".equals(apkDownloadStatus)) {
            return false;
        }
        if (!isCompatibleApkUpdate(apk)) {
            apkDownloadError = "The downloaded APK does not match the installed SHBACE Medical package and signing certificate. It was not opened.";
            Log.e(TAG, apkDownloadError);
            return false;
        }
        if (Build.VERSION.SDK_INT >= 26 && !activity.getPackageManager().canRequestPackageInstalls()) {
            activity.runOnUiThread(new Runnable() {
                @Override public void run() {
                    try {
                        Intent settings = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                Uri.parse("package:" + activity.getPackageName()));
                        activity.startActivity(settings);
                    } catch (Throwable error) {
                        Log.e(TAG, "Could not open unknown-app install permission settings", error);
                        toast("Allow SHBACE Medical to install APK updates in Android settings");
                    }
                }
            });
            return false;
        }
        activity.runOnUiThread(new Runnable() {
            @Override public void run() {
                try {
                    Uri apkUri = androidx.core.content.FileProvider.getUriForFile(
                            activity, activity.getPackageName() + ".fileprovider", apk);
                    Intent install = new Intent(Intent.ACTION_VIEW);
                    install.setDataAndType(apkUri, "application/vnd.android.package-archive");
                    install.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    install.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    activity.startActivity(install);
                } catch (Throwable error) {
                    Log.e(TAG, "Could not launch Android APK installer", error);
                    toast("Android could not open the downloaded APK installer");
                }
            }
        });
        return true;
    }

    /** Ensure the downloaded APK can update this exact installed app without replacing its identity. */
    @SuppressWarnings("deprecation")
    private boolean isCompatibleApkUpdate(File apk) {
        try {
            PackageManager pm = activity.getPackageManager();
            PackageInfo installed = pm.getPackageInfo(activity.getPackageName(), PackageManager.GET_SIGNATURES);
            PackageInfo candidate = pm.getPackageArchiveInfo(apk.getAbsolutePath(), PackageManager.GET_SIGNATURES);
            if (candidate == null || !activity.getPackageName().equals(candidate.packageName)) return false;
            Signature[] installedSignatures = installed.signatures;
            Signature[] candidateSignatures = candidate.signatures;
            if (installedSignatures == null || candidateSignatures == null ||
                    installedSignatures.length == 0 ||
                    installedSignatures.length != candidateSignatures.length) return false;
            boolean[] matched = new boolean[candidateSignatures.length];
            for (Signature current : installedSignatures) {
                boolean found = false;
                for (int i = 0; i < candidateSignatures.length; i++) {
                    if (!matched[i] && Arrays.equals(current.toByteArray(), candidateSignatures[i].toByteArray())) {
                        matched[i] = true;
                        found = true;
                        break;
                    }
                }
                if (!found) return false;
            }
            return true;
        } catch (Throwable error) {
            Log.e(TAG, "Could not verify APK package identity and signing certificate", error);
            return false;
        }
    }

    private boolean isTrustedApkReleaseUrl(String rawUrl) {
        try {
            if (rawUrl == null) return false;
            Uri uri = Uri.parse(rawUrl);
            String host = uri.getHost();
            String path = uri.getPath();
            return "https".equalsIgnoreCase(uri.getScheme()) &&
                    "github.com".equalsIgnoreCase(host) &&
                    path != null &&
                    path.matches("^/bdalslamabwsdt416-create/Shbace_Medical/releases/download/android-v[0-9]+\\.[0-9]+\\.[0-9]+/app-release\\.apk$");
        } catch (Throwable error) {
            return false;
        }
    }

    private void downloadApkUpdate(String rawUrl) {
        HttpURLConnection connection = null;
        InputStream input = null;
        FileOutputStream output = null;
        File partial = null;
        try {
            URL url = new URL(rawUrl);
            connection = (HttpURLConnection) url.openConnection();
            connection.setInstanceFollowRedirects(true);
            connection.setConnectTimeout(20000);
            connection.setReadTimeout(30000);
            connection.setRequestProperty("User-Agent", "SHBACE-Medical-Android-Updater");
            connection.setRequestProperty("Accept", "application/vnd.android.package-archive, application/octet-stream");
            int response = connection.getResponseCode();
            if (response != HttpURLConnection.HTTP_OK) {
                throw new IllegalStateException("GitHub APK server returned HTTP " + response + ".");
            }
            String finalHost = connection.getURL().getHost();
            if (finalHost == null || !(
                    "github.com".equalsIgnoreCase(finalHost) ||
                    "release-assets.githubusercontent.com".equalsIgnoreCase(finalHost) ||
                    "objects.githubusercontent.com".equalsIgnoreCase(finalHost))) {
                throw new SecurityException("The APK download redirected to an untrusted host.");
            }
            long total = connection.getContentLengthLong();
            if (total > 0L && total > 160L * 1024L * 1024L) {
                throw new IllegalStateException("The APK file is larger than the allowed download size.");
            }
            apkTotalBytes = total > 0L ? total : -1L;

            File directory = new File(activity.getFilesDir(), "apk-updates");
            if (!directory.exists() && !directory.mkdirs()) {
                throw new IllegalStateException("Could not create the private APK update folder.");
            }
            partial = new File(directory, "app-release.apk.part");
            File completed = new File(directory, "app-release.apk");
            if (partial.exists() && !partial.delete()) {
                throw new IllegalStateException("Could not clear the previous partial APK download.");
            }
            input = connection.getInputStream();
            output = new FileOutputStream(partial, false);
            byte[] buffer = new byte[64 * 1024];
            int count;
            long received = 0L;
            while ((count = input.read(buffer)) != -1) {
                if (count == 0) continue;
                received += count;
                if (received > 160L * 1024L * 1024L) {
                    throw new IllegalStateException("The APK file is larger than the allowed download size.");
                }
                output.write(buffer, 0, count);
                apkDownloadedBytes = received;
            }
            output.flush();
            output.getFD().sync();
            output.close();
            output = null;
            input.close();
            input = null;
            if (received <= 0L || (apkTotalBytes > 0L && received != apkTotalBytes)) {
                throw new IllegalStateException("The APK download ended before the complete file was received.");
            }
            if (completed.exists() && !completed.delete()) {
                throw new IllegalStateException("Could not replace the previous downloaded APK.");
            }
            if (!partial.renameTo(completed)) {
                throw new IllegalStateException("Could not finalize the APK download.");
            }
            apkUpdateFile = completed;
            apkDownloadedBytes = received;
            apkTotalBytes = received;
            apkDownloadStatus = "completed";
        } catch (Throwable error) {
            apkDownloadError = error.getMessage() == null ? "APK download failed." : error.getMessage();
            apkDownloadStatus = "failed";
            Log.e(TAG, "In-app APK download failed", error);
            try { if (partial != null && partial.exists()) partial.delete(); } catch (Throwable ignored) {}
        } finally {
            try { if (input != null) input.close(); } catch (Throwable ignored) {}
            try { if (output != null) output.close(); } catch (Throwable ignored) {}
            try { if (connection != null) connection.disconnect(); } catch (Throwable ignored) {}
            synchronized (apkUpdateLock) { apkDownloadRunning = false; }
        }
    }

    /** Open only official GitHub HTTPS pages/assets in the user's external browser. */
    @JavascriptInterface
    public boolean openExternalUrl(String rawUrl) {
        try {
            if (rawUrl == null || rawUrl.length() == 0) return false;
            Uri uri = Uri.parse(rawUrl);
            String scheme = uri.getScheme();
            String host = uri.getHost();
            if (!"https".equalsIgnoreCase(scheme) || host == null ||
                    !("github.com".equalsIgnoreCase(host) || "www.github.com".equalsIgnoreCase(host))) {
                return false;
            }
            Intent intent = new Intent(Intent.ACTION_VIEW, uri);
            intent.addCategory(Intent.CATEGORY_BROWSABLE);
            activity.startActivity(intent);
            return true;
        } catch (Throwable t) {
            Log.e(TAG, "openExternalUrl failed", t);
            return false;
        }
    }

    @JavascriptInterface
    public boolean saveFile(String name, String mime, String base64) {
        try {
            final byte[] data = Base64.decode(base64, Base64.DEFAULT);
            final String safeName = sanitize(name);
            final String type = (mime == null || mime.length() == 0) ? "application/octet-stream" : mime;
            final String where = write(safeName, type, data);
            toast(safeName + " -> " + where);
            return true;
        } catch (Throwable t) {
            Log.e(TAG, "saveFile failed", t);
            toast("Could not save the file");
            return false;
        }
    }

    @JavascriptInterface
    public boolean printHtml(final String html) {
        if (html == null || html.length() == 0) return false;
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    final WebView wv = new WebView(activity);
                    wv.getSettings().setJavaScriptEnabled(false);          // static document only
                    wv.setWebViewClient(new WebViewClient() {
                        private boolean printed = false;

                        @Override
                        public void onPageFinished(WebView view, String url) {
                            if (printed) return;
                            printed = true;
                            try {
                                PrintManager pm = (PrintManager) activity.getSystemService(Context.PRINT_SERVICE);
                                PrintDocumentAdapter adapter = view.createPrintDocumentAdapter("SHBACE Medical");
                                pm.print("SHBACE Medical", adapter, new PrintAttributes.Builder().build());
                            } catch (Throwable t) {
                                Log.e(TAG, "print failed", t);
                                toast("Printing is not available on this device");
                            }
                        }
                    });
                    printView = wv;
                    wv.loadDataWithBaseURL("about:blank", html, "text/html", "UTF-8", null);
                } catch (Throwable t) {
                    Log.e(TAG, "printHtml failed", t);
                    toast("Printing is not available on this device");
                }
            }
        });
        return true;
    }


    @JavascriptInterface
    public void keepScreenOn(final boolean enabled) {
        activity.runOnUiThread(new Runnable() {
            @Override public void run() {
                if (enabled) activity.getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else activity.getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
        });
    }

    @JavascriptInterface
    public void haptic(String kind) {
        try {
            android.os.Vibrator vibrator = (android.os.Vibrator) activity.getSystemService(Context.VIBRATOR_SERVICE);
            if (vibrator == null || !vibrator.hasVibrator()) return;
            String k = kind == null ? "light" : kind.toLowerCase(java.util.Locale.US);
            long[] pattern;
            int[] amplitude;
            if ("correct".equals(k)) {
                pattern = new long[]{0, 24, 42, 30};
                amplitude = new int[]{0, 90, 0, 135};
            } else if ("wrong".equals(k)) {
                pattern = new long[]{0, 42, 48, 42, 48, 42};
                amplitude = new int[]{0, 150, 0, 120, 0, 150};
            } else {
                pattern = new long[]{0, 12};
                amplitude = new int[]{0, 70};
            }
            if (Build.VERSION.SDK_INT >= 26) {
                vibrator.vibrate(android.os.VibrationEffect.createWaveform(pattern, amplitude, -1));
            } else {
                vibrator.vibrate(pattern, -1);
            }
        } catch (Throwable t) {
            Log.w(TAG, "haptic unavailable", t);
        }
    }

    @JavascriptInterface
    public void updateStudyTimer(long elapsedMs, boolean running) {
        try {
            android.content.Intent intent = new android.content.Intent(activity, StudyTimerService.class);
            intent.setAction(StudyTimerService.ACTION_UPDATE);
            intent.putExtra(StudyTimerService.EXTRA_ELAPSED, Math.max(0L, elapsedMs));
            intent.putExtra(StudyTimerService.EXTRA_RUNNING, running);
            if (Build.VERSION.SDK_INT >= 26) androidx.core.content.ContextCompat.startForegroundService(activity, intent);
            else activity.startService(intent);
        } catch (Throwable t) {
            Log.e(TAG, "Could not update study timer notification", t);
        }
    }

    @JavascriptInterface
    public void stopStudyTimer() {
        try { activity.stopService(new android.content.Intent(activity, StudyTimerService.class)); }
        catch (Throwable t) { Log.e(TAG, "Could not stop study timer notification", t); }
    }

    @JavascriptInterface
    public String speakText(final String text, final String language, final float rate) {
        if (text == null || text.trim().length() == 0) return "";
        final String requestId = "shbace-question-" + speechSequence.incrementAndGet();
        activity.runOnUiThread(new Runnable() {
            @Override public void run() {
                try {
                    pendingSpeech = text;
                    pendingSpeechId = requestId;
                    pendingLanguage = (language == null || language.length() == 0) ? "en-US" : language;
                    pendingRate = Math.max(0.65f, Math.min(1.4f, rate));
                    if (tts == null) {
                        tts = new android.speech.tts.TextToSpeech(activity, status -> {
                            if (status == android.speech.tts.TextToSpeech.SUCCESS) {
                                ttsReady = true;
                                installTtsProgressListener();
                                speakPending();
                            } else {
                                ttsReady = false;
                                String failedId = pendingSpeechId;
                                pendingSpeech = null;
                                pendingSpeechId = null;
                                if (failedId != null) notifySpeechState(failedId, false);
                                toast("Speech engine is not available");
                            }
                        });
                    } else if (ttsReady) {
                        speakPending();
                    }
                } catch (Throwable t) {
                    Log.e(TAG, "Text to speech failed", t);
                    String failedId = pendingSpeechId;
                    pendingSpeech = null;
                    pendingSpeechId = null;
                    if (failedId != null) notifySpeechState(failedId, false);
                    toast("Could not read this question aloud");
                }
            }
        });
        return requestId;
    }

    @JavascriptInterface
    public void stopSpeaking() {
        activity.runOnUiThread(new Runnable() {
            @Override public void run() {
                String stoppedId = activeSpeechId != null ? activeSpeechId : pendingSpeechId;
                activeSpeechId = null;
                pendingSpeechId = null;
                pendingSpeech = null;
                try { if (tts != null) tts.stop(); }
                catch (Throwable t) { Log.w(TAG, "TTS stop failed", t); }
                if (stoppedId != null) notifySpeechState(stoppedId, false);
            }
        });
    }

    private android.speech.tts.TextToSpeech tts;
    private boolean ttsReady = false;
    private String pendingSpeech = null;
    private String pendingSpeechId = null;
    private String activeSpeechId = null;
    private String pendingLanguage = "en-US";
    private float pendingRate = 1f;

    private void installTtsProgressListener() {
        if (tts == null) return;
        tts.setOnUtteranceProgressListener(new android.speech.tts.UtteranceProgressListener() {
            @Override public void onStart(String utteranceId) {
                dispatchSpeechCallback(utteranceId, true);
            }
            @Override public void onDone(String utteranceId) {
                dispatchSpeechCallback(utteranceId, false);
            }
            @Override public void onError(String utteranceId) {
                dispatchSpeechCallback(utteranceId, false);
            }
            @Override public void onStop(String utteranceId, boolean interrupted) {
                dispatchSpeechCallback(utteranceId, false);
            }
        });
    }

    private void dispatchSpeechCallback(final String utteranceId, final boolean speaking) {
        activity.runOnUiThread(new Runnable() {
            @Override public void run() {
                if (utteranceId == null || !utteranceId.equals(activeSpeechId)) return;
                if (!speaking) activeSpeechId = null;
                notifySpeechState(utteranceId, speaking);
            }
        });
    }

    private void notifySpeechState(final String utteranceId, final boolean speaking) {
        if (utteranceId == null || speechWebView == null) return;
        speechWebView.post(new Runnable() {
            @Override public void run() {
                String js = "window.dispatchEvent(new CustomEvent('shbace-speech-state',{detail:{speaking:"
                        + speaking + ",utteranceId:'" + utteranceId + "'}}));";
                try { speechWebView.evaluateJavascript(js, null); }
                catch (Throwable t) { Log.w(TAG, "Could not notify speech state", t); }
            }
        });
    }

    private void speakPending() {
        if (tts == null || !ttsReady || pendingSpeech == null) return;
        String utteranceId = pendingSpeechId;
        String text = pendingSpeech;
        try {
            java.util.Locale locale = java.util.Locale.forLanguageTag(pendingLanguage);
            tts.setLanguage(locale);
            tts.setSpeechRate(pendingRate);
            // Prefer a voice whose provider explicitly labels it male; fall back to the best matching English voice.
            if (Build.VERSION.SDK_INT >= 21) {
                android.speech.tts.Voice chosen = null;
                java.util.Set<android.speech.tts.Voice> voices = tts.getVoices();
                if (voices != null) {
                    for (android.speech.tts.Voice voice : voices) {
                        if (voice == null || voice.getLocale() == null) continue;
                        if (!voice.getLocale().getLanguage().equalsIgnoreCase(locale.getLanguage())) continue;
                        String name = voice.getName() == null ? "" : voice.getName().toLowerCase(java.util.Locale.US);
                        if (name.contains("male") || name.contains("masculine")) {
                            chosen = voice;
                            break;
                        }
                        if (chosen == null || voice.getQuality() > chosen.getQuality()) chosen = voice;
                    }
                }
                if (chosen != null) tts.setVoice(chosen);
            }
            if (utteranceId == null) throw new IllegalStateException("Missing speech request ID");
            activeSpeechId = utteranceId;
            pendingSpeech = null;
            pendingSpeechId = null;
            int result = tts.speak(text, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, utteranceId);
            if (result == android.speech.tts.TextToSpeech.ERROR) {
                activeSpeechId = null;
                notifySpeechState(utteranceId, false);
            }
        } catch (Throwable t) {
            Log.e(TAG, "Could not start speech", t);
            activeSpeechId = null;
            pendingSpeech = null;
            pendingSpeechId = null;
            if (utteranceId != null) notifySpeechState(utteranceId, false);
            toast("Could not read this question aloud");
        }
    }

    @JavascriptInterface
    public void copyText(final String text) {
        if (text == null) return;
        activity.runOnUiThread(new Runnable() {
            @Override public void run() {
                try {
                    android.content.ClipboardManager cm = (android.content.ClipboardManager) activity.getSystemService(Context.CLIPBOARD_SERVICE);
                    if (cm != null) cm.setPrimaryClip(android.content.ClipData.newPlainText("Shbace Medical", text));
                    // Success feedback is shown once by the calling web UI.
                } catch (Throwable t) { toast("Could not copy text"); }
            }
        });
    }

    @JavascriptInterface
    public void shareText(final String text) {
        if (text == null || text.trim().length() == 0) return;
        activity.runOnUiThread(new Runnable() {
            @Override public void run() {
                try {
                    android.content.Intent send = new android.content.Intent(android.content.Intent.ACTION_SEND);
                    send.setType("text/plain");
                    send.putExtra(android.content.Intent.EXTRA_TEXT, text);
                    activity.startActivity(android.content.Intent.createChooser(send, "Share question"));
                } catch (Throwable t) { toast("Could not open sharing options"); }
            }
        });
    }

    @JavascriptInterface
    public void shareImage(final String base64) {
        if (base64 == null || base64.length() == 0) return;
        activity.runOnUiThread(new Runnable() {
            @Override public void run() {
                java.io.FileOutputStream out = null;
                try {
                    byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
                    java.io.File dir = new java.io.File(activity.getCacheDir(), "shared");
                    if (!dir.exists() && !dir.mkdirs()) throw new IllegalStateException("cache folder unavailable");
                    java.io.File file = new java.io.File(dir, "shbace-progress-" + System.currentTimeMillis() + ".png");
                    out = new java.io.FileOutputStream(file);
                    out.write(bytes); out.flush(); out.close(); out = null;
                    Uri uri = androidx.core.content.FileProvider.getUriForFile(activity,
                            activity.getPackageName() + ".fileprovider", file);
                    android.content.Intent send = new android.content.Intent(android.content.Intent.ACTION_SEND);
                    send.setType("image/png");
                    send.putExtra(android.content.Intent.EXTRA_STREAM, uri);
                    send.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    activity.startActivity(android.content.Intent.createChooser(send, "Share study progress"));
                } catch (Throwable t) {
                    Log.e(TAG, "shareImage failed", t);
                    toast("Could not share the progress card");
                } finally {
                    if (out != null) try { out.close(); } catch (Exception ignored) {}
                }
            }
        });
    }

    /** A random per-install UUID, isolated from Android system/device identifiers. */
    @JavascriptInterface
    public String getAnalyticsInstallId() {
        try {
            SharedPreferences prefs = activity.getSharedPreferences(ANALYTICS_PREFS, Context.MODE_PRIVATE);
            String saved = prefs.getString(ANALYTICS_ID_KEY, null);
            if (saved != null) {
                try { return UUID.fromString(saved).toString(); }
                catch (IllegalArgumentException ignored) { /* replace invalid stored value */ }
            }
            String created = UUID.randomUUID().toString();
            if (!prefs.edit().putString(ANALYTICS_ID_KEY, created).commit()) return "";
            return created;
        } catch (Throwable t) {
            Log.w(TAG, "Usage analytics identifier is unavailable", t);
            return "";
        }
    }

    /** Empty until an approved HTTPS hosting origin is configured for a future APK build. */
    @JavascriptInterface
    public String getAnalyticsApiBaseUrl() { return ANALYTICS_API_BASE_URL; }

    @JavascriptInterface
    public String getDeviceInfo() {
        try {
            android.content.pm.PackageInfo p = activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0);
            long code = Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : p.versionCode;
            String name = p.versionName == null ? "unknown" : p.versionName;
            String model = Build.MANUFACTURER + " " + Build.MODEL;
            return "Package: " + activity.getPackageName() + "\nVersion: " + name + " (" + code + ")" +
                    "\nAndroid: " + Build.VERSION.RELEASE + " · API " + Build.VERSION.SDK_INT +
                    "\nDevice: " + model + "\nBuild: " +
                    (((activity.getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) ? "debug" : "release");
        } catch (Throwable t) { return "Package: " + activity.getPackageName() + "\nAndroid API: " + Build.VERSION.SDK_INT; }
    }

    // Android-only remote learning-content bridge. All files remain in private app storage.
    @JavascriptInterface
    public String getRemoteContentManifest() { return remoteContent.getManifest(); }

    @JavascriptInterface
    public String getRemoteContentState() { return remoteContent.getState(); }

    @JavascriptInterface
    public String readRemoteContentText(String relativePath) { return remoteContent.readText(relativePath); }

    @JavascriptInterface
    public String readRemoteContentBase64(String relativePath) { return remoteContent.readBase64(relativePath); }

    @JavascriptInterface
    public boolean openRemoteContentFile(final String relativePath) {
        final File file = remoteContent.getVerifiedFile(relativePath);
        if (file == null) return false;
        activity.runOnUiThread(new Runnable() {
            @Override public void run() {
                try {
                    Uri uri = androidx.core.content.FileProvider.getUriForFile(activity,
                            activity.getPackageName() + ".fileprovider", file);
                    String mime = android.webkit.MimeTypeMap.getSingleton()
                            .getMimeTypeFromExtension(android.webkit.MimeTypeMap.getFileExtensionFromUrl(file.getName()));
                    if (mime == null || mime.length() == 0) {
                        mime = java.net.URLConnection.guessContentTypeFromName(file.getName());
                    }
                    if (mime == null || mime.length() == 0) mime = "application/octet-stream";
                    android.content.Intent view = new android.content.Intent(android.content.Intent.ACTION_VIEW);
                    view.setDataAndType(uri, mime);
                    view.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    activity.startActivity(android.content.Intent.createChooser(view, "Open SHBACE learning resource"));
                } catch (android.content.ActivityNotFoundException error) {
                    toast("No app is available to open this file");
                    Log.w(TAG, "No app can open remote content file", error);
                } catch (Throwable error) {
                    toast("Could not open this learning resource");
                    Log.e(TAG, "Could not open remote content file", error);
                }
            }
        });
        return true;
    }

    @JavascriptInterface
    public boolean startRemoteContentSync(String manifestUrl) { return remoteContent.startSync(manifestUrl); }

    @JavascriptInterface
    public boolean startRemoteContentRollback() { return remoteContent.startRollback(); }

    // Independent offline Heart/Lung auscultation packs. These APIs never touch QBank state.
    @JavascriptInterface
    public String getAuscultationPackState(String system) { return auscultationPacks.getState(system); }

    @JavascriptInterface
    public boolean startAuscultationPackDownload(String system) { return auscultationPacks.startDownload(system); }

    @JavascriptInterface
    public long getAuscultationFileSize(String system, String relativePath) {
        return auscultationPacks.getFileSize(system, relativePath);
    }

    @JavascriptInterface
    public String readAuscultationFileBase64Chunk(String system, String relativePath, long offset, int maxBytes) {
        return auscultationPacks.readBase64Chunk(system, relativePath, offset, maxBytes);
    }

    // Single complete offline ECG package. Executable runtime code remains APK-bundled.
    @JavascriptInterface
    public String getEcgPackState() { return ecgPacks.getState("ecg"); }

    @JavascriptInterface
    public boolean startEcgPackDownload() { return ecgPacks.startDownload("ecg"); }

    @JavascriptInterface
    public long getEcgFileSize(String relativePath) {
        return ecgPacks.getFileSize("ecg", relativePath);
    }

    @JavascriptInterface
    public String readEcgFileBase64Chunk(String relativePath, long offset, int maxBytes) {
        return ecgPacks.readBase64Chunk("ecg", relativePath, offset, maxBytes);
    }

    void shutdown() {
        try { remoteContent.shutdown(); } catch (Throwable ignored) {}
        try { auscultationPacks.shutdown(); } catch (Throwable ignored) {}
        try { ecgPacks.shutdown(); } catch (Throwable ignored) {}
        try { if (tts != null) { tts.stop(); tts.shutdown(); tts = null; ttsReady = false; } }
        catch (Throwable ignored) {}
        try { activity.getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }
        catch (Throwable ignored) {}
    }

    // ------------------------------------------------------------------------------------------------------------

    private String write(String name, String mime, byte[] data) throws Exception {
        if (Build.VERSION.SDK_INT >= 29) {
            final ContentResolver resolver = activity.getContentResolver();
            final ContentValues values = new ContentValues();
            values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            values.put(MediaStore.MediaColumns.MIME_TYPE, mime);
            values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
            final Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            if (uri == null) throw new IllegalStateException("MediaStore insert failed");
            final OutputStream os = resolver.openOutputStream(uri);
            if (os == null) throw new IllegalStateException("openOutputStream failed");
            try {
                os.write(data);
            } finally {
                os.close();
            }
            return "Downloads";
        }
        File dir = activity.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
        if (dir == null) dir = activity.getFilesDir();
        if (!dir.exists() && !dir.mkdirs()) throw new IllegalStateException("cannot create " + dir);
        File out = new File(dir, name);
        int n = 1;
        while (out.exists()) {
            final int dot = name.lastIndexOf('.');
            out = new File(dir, dot > 0 ? name.substring(0, dot) + " (" + n + ")" + name.substring(dot) : name + " (" + n + ")");
            n++;
        }
        final OutputStream os = new FileOutputStream(out);
        try {
            os.write(data);
        } finally {
            os.close();
        }
        return out.getAbsolutePath();
    }

    private static String sanitize(String name) {
        String n = (name == null) ? "" : name.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "_").trim();
        if (n.length() == 0) n = "shbace-medical-file";
        return n.length() > 120 ? n.substring(0, 120) : n;
    }

    private void toast(final String msg) {
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                Toast.makeText(activity, msg, Toast.LENGTH_LONG).show();
            }
        });
    }
}
