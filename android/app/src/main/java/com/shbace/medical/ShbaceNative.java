package com.shbace.medical;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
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
import org.json.JSONObject;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.BufferedInputStream;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;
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
    private static final String APK_UPDATE_PREFS = "shbace_apk_update_v1";
    private static final String APK_UPDATE_REVISION = "20261202.1";
    private static final String APK_UPDATE_PACKAGE = "com.shbace.medical";
    private static final String APK_UPDATE_CERT_SHA256 =
            "8412e14418309829ca3d2432643672508ff5d6e9f00b727a3ce9654745a53337";

    private final Activity activity;
    private final RemoteContentManager remoteContent;
    private final AuscultationPackManager auscultationPacks;
    private final EcgPackManager ecgPacks;
    private WebView printView;            // kept alive until the print job has been handed to the PrintManager
    private final WebView speechWebView;
    private final AtomicLong speechSequence = new AtomicLong(0L);
    private final SharedPreferences apkUpdatePrefs;
    private final ExecutorService apkDownloadExecutor = Executors.newSingleThreadExecutor();
    private final ExecutorService apkInstallExecutor = Executors.newSingleThreadExecutor();
    private final AtomicBoolean apkDownloadRunning = new AtomicBoolean(false);
    private final AtomicBoolean apkInstallRunning = new AtomicBoolean(false);
    private volatile boolean apkDownloadCancelled = false;
    private volatile HttpURLConnection apkDownloadConnection;

    ShbaceNative(Activity activity, WebView webView) {
        this.activity = activity;
        this.speechWebView = webView;
        this.apkUpdatePrefs = activity.getSharedPreferences(APK_UPDATE_PREFS, Context.MODE_PRIVATE);
        String savedDownloadState = apkUpdatePrefs.getString("status", "idle");
        if ("pending".equals(savedDownloadState) || "running".equals(savedDownloadState)) {
            apkUpdatePrefs.edit().putString("status", "paused")
                    .putString("reason", "Previous download paused. Tap Download to resume.")
                    .apply();
        }
        if ("preparing".equals(apkUpdatePrefs.getString("install_state", "idle"))) {
            apkUpdatePrefs.edit().putString("install_state", "failed")
                    .putString("reason", "The previous installation did not complete. Tap Install update to retry.")
                    .apply();
        }
        this.remoteContent = new RemoteContentManager(activity, webView);
        this.auscultationPacks = new AuscultationPackManager(activity, webView);
        this.ecgPacks = new EcgPackManager(activity, webView);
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
                    "\nUpdater revision: " + APK_UPDATE_REVISION +
                    "\nAndroid: " + Build.VERSION.RELEASE + " · API " + Build.VERSION.SDK_INT +
                    "\nDevice: " + model + "\nBuild: " +
                    (((activity.getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) ? "debug" : "release");
        } catch (Throwable t) { return "Package: " + activity.getPackageName() + "\nAndroid API: " + Build.VERSION.SDK_INT; }
    }


    // In-app APK updater. The download stays in app-private storage and never opens a browser.
    @JavascriptInterface
    public boolean startApkUpdateDownload(String rawUrl) {
        if (!isApprovedApkReleaseUrl(rawUrl) || apkDownloadRunning.get()) return false;
        try {
            File target = apkUpdateFile();
            File partial = new File(target.getParentFile(), target.getName() + ".part");
            String oldUrl = apkUpdatePrefs.getString("url", "");
            if (!rawUrl.equals(oldUrl)) {
                if (partial.exists()) partial.delete();
                if (target.exists()) target.delete();
            }
            if (target.isFile() && target.length() > 0 &&
                    "success".equals(apkUpdatePrefs.getString("status", ""))) return true;
            if (!apkDownloadRunning.compareAndSet(false, true)) return false;
            apkDownloadCancelled = false;
            apkUpdatePrefs.edit().putString("url", rawUrl).putString("status", "pending")
                    .putString("reason", "").putLong("downloaded", partial.isFile() ? partial.length() : 0L)
                    .putLong("total", -1L).putString("path", target.getAbsolutePath()).apply();
            apkDownloadExecutor.execute(new Runnable() {
                @Override public void run() { downloadApkUpdate(rawUrl); }
            });
            return true;
        } catch (Throwable t) {
            apkDownloadRunning.set(false);
            Log.e(TAG, "Could not queue APK update download", t);
            return false;
        }
    }

    @JavascriptInterface
    public String getApkUpdateDownloadStatus() {
        try {
            File target = apkUpdateFile();
            String state = apkUpdatePrefs.getString("status", "idle");
            long downloaded = apkUpdatePrefs.getLong("downloaded", 0L);
            long total = apkUpdatePrefs.getLong("total", -1L);
            if ("success".equals(state) && (!target.isFile() || target.length() <= 0L)) {
                state = "failed";
            }
            if ("success".equals(state)) downloaded = target.length();
            if ("success".equals(state) && total <= 0L) total = downloaded;
            int percent = total > 0L ? (int) Math.min(100L, (downloaded * 100L) / total) : -1;
            JSONObject result = new JSONObject();
            result.put("status", state);
            result.put("downloaded", downloaded);
            result.put("total", total);
            result.put("percent", percent);
            result.put("reason", apkUpdatePrefs.getString("reason", ""));
            result.put("installState", apkUpdatePrefs.getString("install_state", "idle"));
            result.put("hasFile", target.isFile() && target.length() > 0L);
            return result.toString();
        } catch (Throwable t) {
            Log.w(TAG, "Could not read APK updater state", t);
            return "{\"status\":\"failed\",\"downloaded\":0,\"total\":-1,\"percent\":-1,\"reason\":\"Update status unavailable\"}";
        }
    }

    @JavascriptInterface
    public boolean cancelApkUpdateDownload() {
        if (!apkDownloadRunning.get()) return false;
        apkDownloadCancelled = true;
        HttpURLConnection connection = apkDownloadConnection;
        if (connection != null) {
            try { connection.disconnect(); } catch (Throwable ignored) {}
        }
        return true;
    }

    @JavascriptInterface
    public String installApkUpdate() {
        try {
            File apk = apkUpdateFile();
            if (!apk.isFile() || apk.length() <= 0L ||
                    !"success".equals(apkUpdatePrefs.getString("status", ""))) return "not_downloaded";
            String installState = apkUpdatePrefs.getString("install_state", "idle");
            if ("awaiting_user".equals(installState)) return "awaiting_confirmation";
            if (!apkInstallRunning.compareAndSet(false, true)) return "busy";

            PackageManager pm = activity.getPackageManager();
            if (Build.VERSION.SDK_INT >= 26 && !pm.canRequestPackageInstalls()) {
                apkInstallRunning.set(false);
                activity.runOnUiThread(new Runnable() {
                    @Override public void run() {
                        try {
                            Intent settings = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                    Uri.parse("package:" + activity.getPackageName()));
                            activity.startActivity(settings);
                        } catch (Throwable t) {
                            Log.e(TAG, "Could not open install permission settings", t);
                            toast("Enable permission to install unknown apps for SHBACE Medical");
                        }
                    }
                });
                return "permission";
            }

            String validation = validateApkUpdate(apk);
            if (!"ok".equals(validation)) {
                apkInstallRunning.set(false);
                return validation;
            }
            apkUpdatePrefs.edit().putString("install_state", "preparing").apply();
            apkInstallExecutor.execute(new Runnable() {
                @Override public void run() { commitApkUpdate(apk); }
            });
            return "started";
        } catch (Throwable t) {
            apkInstallRunning.set(false);
            Log.e(TAG, "Could not start APK update installation", t);
            return "failed";
        }
    }

    private boolean isApprovedApkReleaseUrl(String rawUrl) {
        try {
            if (rawUrl == null || rawUrl.length() == 0) return false;
            Uri uri = Uri.parse(rawUrl);
            return "https".equalsIgnoreCase(uri.getScheme()) &&
                    "github.com".equalsIgnoreCase(uri.getHost()) &&
                    uri.getPort() == -1 && uri.getUserInfo() == null &&
                    uri.getQuery() == null && uri.getFragment() == null &&
                    uri.getPath() != null &&
                    uri.getPath().matches("/bdalslamabwsdt416-create/Shbace_Medical/releases/download/android-v[0-9]+\\.[0-9]+\\.[0-9]+/app-release\\.apk");
        } catch (Throwable ignored) { return false; }
    }

    private boolean isApprovedGithubAssetRedirect(String rawUrl) {
        try {
            Uri uri = Uri.parse(rawUrl);
            String host = uri.getHost();
            return "https".equalsIgnoreCase(uri.getScheme()) && host != null &&
                    ("github.com".equalsIgnoreCase(host) ||
                     host.toLowerCase(java.util.Locale.US).endsWith(".githubusercontent.com"));
        } catch (Throwable ignored) { return false; }
    }

    private File apkUpdateFile() throws Exception {
        File dir = activity.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
        if (dir == null) dir = new File(activity.getFilesDir(), "downloads");
        if (!dir.exists() && !dir.mkdirs()) throw new IllegalStateException("Cannot create app download folder");
        return new File(dir, "shbace-medical-update.apk");
    }

    private void downloadApkUpdate(String rawUrl) {
        HttpURLConnection connection = null;
        try {
            File target = apkUpdateFile();
            File partial = new File(target.getParentFile(), target.getName() + ".part");
            long offset = partial.isFile() ? partial.length() : 0L;
            URL requestUrl = new URL(rawUrl);
            connection = (HttpURLConnection) requestUrl.openConnection();
            connection.setInstanceFollowRedirects(true);
            connection.setConnectTimeout(20000);
            connection.setReadTimeout(30000);
            connection.setUseCaches(false);
            connection.setRequestMethod("GET");
            connection.setRequestProperty("Accept", "application/vnd.android.package-archive, application/octet-stream");
            connection.setRequestProperty("User-Agent", "SHBACE-Medical-Android-Updater");
            if (offset > 0L) connection.setRequestProperty("Range", "bytes=" + offset + "-");
            apkDownloadConnection = connection;

            int responseCode = connection.getResponseCode();
            if (!isApprovedGithubAssetRedirect(connection.getURL().toString())) {
                throw new java.io.IOException("The APK download redirected to an unapproved host");
            }
            if (responseCode != HttpURLConnection.HTTP_OK && responseCode != HttpURLConnection.HTTP_PARTIAL) {
                throw new java.io.IOException("APK server returned HTTP " + responseCode);
            }
            boolean append = responseCode == HttpURLConnection.HTTP_PARTIAL && offset > 0L;
            if (!append) offset = 0L;

            long total = -1L;
            int contentLength = connection.getContentLength();
            if (contentLength >= 0) total = offset + (long) contentLength;
            String contentRange = connection.getHeaderField("Content-Range");
            if (contentRange != null) {
                int slash = contentRange.lastIndexOf('/');
                if (slash >= 0 && slash + 1 < contentRange.length()) {
                    try {
                        long parsed = Long.parseLong(contentRange.substring(slash + 1).trim());
                        if (parsed > 0L) total = parsed;
                    } catch (NumberFormatException ignored) {}
                }
            }

            updateApkDownloadState("running", offset, total, "");
            byte[] buffer = new byte[64 * 1024];
            long downloaded = offset;
            long lastUpdate = 0L;
            try (InputStream input = new BufferedInputStream(connection.getInputStream());
                 FileOutputStream output = new FileOutputStream(partial, append)) {
                int count;
                while ((count = input.read(buffer)) != -1) {
                    if (apkDownloadCancelled || Thread.currentThread().isInterrupted()) {
                        throw new java.io.IOException("Download cancelled");
                    }
                    output.write(buffer, 0, count);
                    downloaded += count;
                    long now = android.os.SystemClock.elapsedRealtime();
                    if (now - lastUpdate >= 250L) {
                        updateApkDownloadState("running", downloaded, total, "");
                        lastUpdate = now;
                    }
                }
                output.flush();
                output.getFD().sync();
            }
            if (downloaded <= 0L || (total > 0L && downloaded != total)) {
                throw new java.io.IOException("The downloaded APK is incomplete");
            }
            if (target.exists() && !target.delete()) throw new java.io.IOException("Could not replace the previous APK file");
            if (!partial.renameTo(target)) {
                try (InputStream input = new FileInputStream(partial);
                     FileOutputStream output = new FileOutputStream(target, false)) {
                    int count;
                    while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
                    output.flush();
                    output.getFD().sync();
                }
                if (!partial.delete()) Log.w(TAG, "Could not remove completed APK partial file");
            }
            updateApkDownloadState("success", target.length(), target.length(), "");
        } catch (Throwable t) {
            boolean cancelled = apkDownloadCancelled;
            Log.e(TAG, "APK update download failed", t);
            String message = cancelled ? "Download cancelled. Tap Download to resume." :
                    "Download failed. Check your connection and try again.";
            long partialBytes = 0L;
            try { partialBytes = apkUpdatePartialFile().length(); } catch (Throwable ignored) {}
            updateApkDownloadState(cancelled ? "cancelled" : "failed", partialBytes, -1L, message);
        } finally {
            if (connection != null) {
                try { connection.disconnect(); } catch (Throwable ignored) {}
            }
            apkDownloadConnection = null;
            apkDownloadRunning.set(false);
            apkDownloadCancelled = false;
        }
    }

    private File apkUpdatePartialFile() throws Exception {
        File target = apkUpdateFile();
        return new File(target.getParentFile(), target.getName() + ".part");
    }

    private void updateApkDownloadState(String state, long downloaded, long total, String reason) {
        apkUpdatePrefs.edit().putString("status", state).putLong("downloaded", Math.max(0L, downloaded))
                .putLong("total", total).putString("reason", reason == null ? "" : reason).apply();
    }

    private String validateApkUpdate(File apk) {
        try {
            PackageManager pm = activity.getPackageManager();
            int flags = Build.VERSION.SDK_INT >= 28
                    ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
            PackageInfo archive = pm.getPackageArchiveInfo(apk.getAbsolutePath(), flags);
            if (archive == null || !APK_UPDATE_PACKAGE.equals(archive.packageName)) return "invalid_package";
            long incomingCode = Build.VERSION.SDK_INT >= 28 ? archive.getLongVersionCode() : archive.versionCode;
            PackageInfo installed = pm.getPackageInfo(activity.getPackageName(), 0);
            long installedCode = Build.VERSION.SDK_INT >= 28 ? installed.getLongVersionCode() : installed.versionCode;
            if (incomingCode < installedCode) return "older_version";
            Signature[] signatures = null;
            if (Build.VERSION.SDK_INT >= 28 && archive.signingInfo != null) {
                signatures = archive.signingInfo.getApkContentsSigners();
            } else if (archive.signatures != null) {
                signatures = archive.signatures;
            }
            if (signatures == null || signatures.length == 0) return "invalid_signature";
            boolean trusted = false;
            for (Signature signature : signatures) {
                byte[] digest = MessageDigest.getInstance("SHA-256").digest(signature.toByteArray());
                StringBuilder hex = new StringBuilder();
                for (byte value : digest) hex.append(String.format(java.util.Locale.US, "%02x", value & 0xff));
                if (APK_UPDATE_CERT_SHA256.equals(hex.toString())) { trusted = true; break; }
            }
            return trusted ? "ok" : "invalid_signature";
        } catch (Throwable t) {
            Log.e(TAG, "APK update validation failed", t);
            return "invalid_apk";
        }
    }

    private void commitApkUpdate(File apk) {
        PackageInstaller.Session session = null;
        try {
            PackageInstaller installer = activity.getPackageManager().getPackageInstaller();
            PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
            params.setSize(apk.length());
            if (Build.VERSION.SDK_INT >= 31) params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_REQUIRED);
            int sessionId = installer.createSession(params);
            session = installer.openSession(sessionId);
            try (InputStream input = new BufferedInputStream(new FileInputStream(apk));
                 OutputStream output = session.openWrite("base.apk", 0L, apk.length())) {
                byte[] buffer = new byte[64 * 1024];
                int count;
                while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
                output.flush();
                session.fsync(output);
            }
            Intent callback = new Intent(activity, ApkInstallStatusReceiver.class);
            callback.setAction(APK_UPDATE_PACKAGE + ".APK_INSTALL_STATUS");
            int pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= 31) pendingFlags |= PendingIntent.FLAG_MUTABLE;
            PendingIntent pending = PendingIntent.getBroadcast(activity, sessionId, callback, pendingFlags);
            session.commit(pending.getIntentSender());
            apkUpdatePrefs.edit().putString("install_state", "awaiting_user").apply();
        } catch (Throwable t) {
            Log.e(TAG, "Could not stage APK update installation", t);
            apkUpdatePrefs.edit().putString("install_state", "failed").putString("reason",
                    "Android could not prepare the update installer. You can retry.").apply();
            toast("Could not prepare the SHBACE update installer");
        } finally {
            if (session != null) {
                try { session.close(); } catch (Throwable ignored) {}
            }
            apkInstallRunning.set(false);
        }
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
        try { cancelApkUpdateDownload(); } catch (Throwable ignored) {}
        try { apkDownloadExecutor.shutdownNow(); } catch (Throwable ignored) {}
        try { apkInstallExecutor.shutdownNow(); } catch (Throwable ignored) {}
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
