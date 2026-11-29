package com.shbace.medical;

import android.app.Activity;
import android.util.Base64;
import android.util.Log;
import android.webkit.WebView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Separate, versioned private storage for Medara-derived ECG packages.
 * This manager never reads or writes student QBank/localStorage data and does not
 * share the generic Shbace remote-learning-content manifest or version pointer.
 */
final class EcgPackManager {
    private static final String TAG = "ShbaceEcg";
    private static final String BASE_URL =
            "https://raw.githubusercontent.com/bdalslamabwsdt416-create/Shbace_Medical/feat/android-ecg-library-20261129/for%20ApK/android-content/ecg/";
    private static final long MAX_MANIFEST_BYTES = 2L * 1024L * 1024L;
    private static final long MAX_FILE_BYTES = 32L * 1024L * 1024L;
    private static final long MAX_TOTAL_BYTES = 128L * 1024L * 1024L;
    private static final int MAX_FILES = 250;
    private static final int MAX_READ_CHUNK_BYTES = 256 * 1024;
    private static final int CONNECT_TIMEOUT_MS = 15000;
    private static final int READ_TIMEOUT_MS = 30000;

    private final Activity activity;
    private final WebView webView;
    private final File root;
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final Map<String, Boolean> downloading = new HashMap<>();
    private final Map<String, Long> progressBytes = new HashMap<>();
    private final Map<String, Long> progressTotals = new HashMap<>();
    private final Map<String, String> lastErrors = new HashMap<>();
    private volatile boolean closed = false;

    EcgPackManager(Activity activity, WebView webView) {
        this.activity = activity;
        this.webView = webView;
        this.root = new File(activity.getFilesDir(), "shbace-ecg");
        if (!root.exists()) root.mkdirs();
    }

    synchronized boolean startDownload(String rawSystem) {
        final String system = normalizeSystem(rawSystem);
        if (system == null || closed || executor.isShutdown()) return false;
        if (Boolean.TRUE.equals(downloading.get(system))) return false;
        downloading.put(system, true);
        progressBytes.put(system, 0L);
        progressTotals.put(system, 0L);
        lastErrors.remove(system);
        postEvent("shbace-ecg-pack-progress", eventJson(system, "starting", 0L, 0L, ""));
        executor.execute(new Runnable() {
            @Override public void run() {
                String error = "";
                try {
                    downloadNow(system);
                } catch (Throwable failure) {
                    error = String.valueOf(failure.getMessage() == null ? failure : failure.getMessage());
                    Log.e(TAG, "ECG package download failed: " + system, failure);
                    synchronized (EcgPackManager.this) {
                        lastErrors.put(system, error);
                    }
                } finally {
                    synchronized (EcgPackManager.this) {
                        downloading.put(system, false);
                    }
                    String status = error.length() == 0 ? "installed" : "error";
                    postEvent("shbace-ecg-pack-result",
                            eventJson(system, status, getProgress(system), getTotal(system), error));
                }
            }
        });
        return true;
    }

    synchronized String getState(String rawSystem) {
        String system = normalizeSystem(rawSystem);
        if (system == null) return "{\"installed\":false,\"error\":\"Unsupported system\"}";
        try {
            JSONObject state = new JSONObject();
            JSONObject manifest = readCurrentManifest(system);
            boolean installed = manifest != null && packageFilesPresent(system, manifest);
            state.put("system", system);
            state.put("installed", installed);
            state.put("downloading", Boolean.TRUE.equals(downloading.get(system)));
            state.put("downloadedBytes", getProgress(system));
            state.put("totalBytes", getTotal(system));
            state.put("error", lastErrors.containsKey(system) ? lastErrors.get(system) : "");
            if (manifest != null) {
                state.put("version", manifest.optString("version", ""));
                state.put("fileCount", manifest.optInt("fileCount", 0));
                state.put("packageBytes", manifest.optLong("totalBytes", 0L));
            }
            return state.toString();
        } catch (Throwable error) {
            Log.w(TAG, "Could not read ECG package state.", error);
            return "{\"system\":\"" + system + "\",\"installed\":false,\"downloading\":false}";
        }
    }

    synchronized long getFileSize(String rawSystem, String relativePath) {
        try {
            String system = normalizeSystem(rawSystem);
            if (system == null || !validPath(relativePath)) return -1L;
            JSONObject manifest = readCurrentManifest(system);
            if (manifest == null) return -1L;
            JSONObject item = findPackageFile(manifest, relativePath);
            if (item == null) return -1L;
            File file = installedFile(system, manifest.optString("version", ""), relativePath);
            if (file == null || !file.isFile()) return -1L;
            long expected = item.optLong("bytes", -1L);
            return expected >= 0L && file.length() == expected ? expected : -1L;
        } catch (Throwable error) {
            Log.w(TAG, "ECG package file size lookup failed: " + relativePath, error);
            return -1L;
        }
    }

    String readBase64Chunk(String rawSystem, String relativePath, long offset, int maxBytes) {
        try {
            String system = normalizeSystem(rawSystem);
            if (system == null || offset < 0L || maxBytes < 1 || maxBytes > MAX_READ_CHUNK_BYTES) return "";
            JSONObject manifest = readCurrentManifest(system);
            if (manifest == null) return "";
            JSONObject item = findPackageFile(manifest, relativePath);
            if (item == null) return "";
            File file = installedFile(system, manifest.optString("version", ""), relativePath);
            if (file == null || !file.isFile() || file.length() != item.optLong("bytes", -1L) ||
                    offset >= file.length()) return "";
            int wanted = (int) Math.min((long) maxBytes, file.length() - offset);
            byte[] bytes = new byte[wanted];
            try (RandomAccessFile input = new RandomAccessFile(file, "r")) {
                input.seek(offset);
                input.readFully(bytes);
            }
            return Base64.encodeToString(bytes, Base64.NO_WRAP);
        } catch (Throwable error) {
            Log.w(TAG, "Could not read ECG package chunk: " + relativePath, error);
            return "";
        }
    }

    synchronized void shutdown() {
        closed = true;
        executor.shutdownNow();
    }

    private void downloadNow(String system) throws Exception {
        URL manifestUrl = new URL(BASE_URL + "manifest.json");
        byte[] manifestBytes = downloadBytes(manifestUrl, MAX_MANIFEST_BYTES);
        JSONObject manifest = new JSONObject(new String(manifestBytes, java.nio.charset.StandardCharsets.UTF_8));
        validateManifest(system, manifest);
        String version = manifest.getString("version");
        JSONArray files = manifest.getJSONArray("files");
        long total = manifest.getLong("totalBytes");
        synchronized (this) { progressTotals.put(system, total); }
        long assembledBytes = 0L;
        JSONArray assembledForSpace = manifest.optJSONArray("assembledFiles");
        if (assembledForSpace != null) {
            for (int i = 0; i < assembledForSpace.length(); i++) assembledBytes += assembledForSpace.getJSONObject(i).optLong("bytes", 0L);
        }
        long requiredSpace = total + assembledBytes + (5L * 1024L * 1024L);
        if (root.getUsableSpace() < requiredSpace) throw new IllegalStateException("Not enough free storage for the complete ECG package and safe installation.");
        File systemRoot = new File(root, system);
        File versions = new File(systemRoot, "versions");
        if (!versions.exists() && !versions.mkdirs()) throw new IllegalStateException("Could not create pack storage.");
        File finalDir = safeChild(versions, version);
        if (finalDir.isDirectory() && packageFilesPresent(system, manifest)) {
            writeCurrentManifest(system, manifest);
            synchronized (this) { progressBytes.put(system, total); }
            postProgress(system, "verified", total, total, "");
            return;
        }
        File staging = new File(systemRoot, "staging-" + version + "-" + System.currentTimeMillis());
        if (!staging.mkdirs()) throw new IllegalStateException("Could not create a staging folder.");
        boolean committed = false;
        long downloaded = 0L;
        try {
            for (int i = 0; i < files.length(); i++) {
                JSONObject item = files.getJSONObject(i);
                String path = item.getString("path");
                long expectedBytes = item.getLong("bytes");
                String expectedHash = item.getString("sha256");
                File target = safeChild(staging, path);
                File parent = target.getParentFile();
                if (parent != null && !parent.exists() && !parent.mkdirs()) {
                    throw new IllegalStateException("Could not create folder for " + path);
                }
                URL fileUrl = new URL(BASE_URL + encodePath(path));
                long current = downloadVerified(fileUrl, target, expectedBytes, expectedHash);
                downloaded += current;
                synchronized (this) { progressBytes.put(system, downloaded); }
                postProgress(system, "downloading", downloaded, total, "");
            }
            File storedManifest = new File(staging, "package-manifest.json");
            writeAtomic(storedManifest, manifest.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8));
            assembleChunkedFiles(staging, manifest);
            verifyStagedPackage(system, staging, manifest);
            removeAssemblyChunks(staging, manifest);
            if (finalDir.exists()) deleteTree(finalDir);
            if (!staging.renameTo(finalDir)) throw new IllegalStateException("Could not install the verified ECG package.");
            writeCurrentManifest(system, manifest);
            synchronized (this) { progressBytes.put(system, total); }
            committed = true;
            postProgress(system, "verified", total, total, "");
        } finally {
            if (!committed && staging.exists()) deleteTree(staging);
        }
    }

    private void validateManifest(String system, JSONObject manifest) throws Exception {
        if (!"shbace-ecg-pack-v1".equals(manifest.optString("schema"))) throw new IllegalArgumentException("Unsupported ECG package manifest.");
        if (!"ecg-complete".equals(manifest.optString("packageId"))) throw new IllegalArgumentException("Unexpected ECG package identifier.");
        String version = manifest.optString("version", "");
        if (!version.matches("[A-Za-z0-9._-]{1,64}")) throw new IllegalArgumentException("Invalid ECG package version.");
        JSONArray files = manifest.optJSONArray("files");
        if (files == null || files.length() == 0 || files.length() > MAX_FILES || manifest.optInt("fileCount", -1) != files.length()) {
            throw new IllegalArgumentException("Invalid ECG package file list.");
        }
        long total = 0L;
        java.util.HashSet<String> paths = new java.util.HashSet<>();
        for (int i = 0; i < files.length(); i++) {
            JSONObject item = files.getJSONObject(i);
            String path = item.optString("path", "");
            long bytes = item.optLong("bytes", -1L);
            String hash = item.optString("sha256", "");
            if (!validPath(path) || !path.startsWith("assets/") || !isAllowedEcgAsset(path) || bytes < 0L ||
                    bytes > MAX_FILE_BYTES || !hash.matches("[A-Fa-f0-9]{64}") || !paths.add(path)) {
                throw new IllegalArgumentException("Invalid ECG package file entry: " + path);
            }
            total += bytes;
            if (total > MAX_TOTAL_BYTES) throw new IllegalArgumentException("ECG package is too large.");
        }
        if (total != manifest.optLong("totalBytes", -1L)) throw new IllegalArgumentException("ECG package byte total does not match its manifest.");
        JSONArray assembled = manifest.optJSONArray("assembledFiles");
        if (assembled == null || assembled.length() != 2) throw new IllegalArgumentException("ECG package must contain both 3D anatomy models.");
        java.util.HashSet<String> assembledTargets = new java.util.HashSet<>();
        for (int i = 0; i < assembled.length(); i++) {
            JSONObject target = assembled.getJSONObject(i);
            String path = target.optString("path", "");
            long bytes = target.optLong("bytes", -1L);
            String hash = target.optString("sha256", "");
            JSONArray chunks = target.optJSONArray("chunkPaths");
            if (!validPath(path) || !path.startsWith("assets/models/") || !path.endsWith(".bin") || bytes <= 0L ||
                    bytes > MAX_FILE_BYTES || !hash.matches("[A-Fa-f0-9]{64}") || chunks == null || chunks.length() == 0 ||
                    findFile(files, path) != null || !assembledTargets.add(path)) {
                throw new IllegalArgumentException("Invalid assembled ECG model: " + path);
            }
            long chunkBytes = 0L;
            java.util.HashSet<String> uniqueChunks = new java.util.HashSet<>();
            for (int j = 0; j < chunks.length(); j++) {
                String chunkPath = chunks.getString(j);
                JSONObject chunk = findFile(files, chunkPath);
                if (!validPath(chunkPath) || chunk == null || !uniqueChunks.add(chunkPath)) throw new IllegalArgumentException("Invalid ECG model chunk: " + chunkPath);
                chunkBytes += chunk.getLong("bytes");
            }
            if (chunkBytes != bytes) throw new IllegalArgumentException("ECG model chunk sizes do not match.");
        }
        if (!paths.contains("assets/models/thorax.json") || !paths.contains("assets/models/valve-heart.json") ||
                !assembledTargets.contains("assets/models/thorax.bin") || !assembledTargets.contains("assets/models/valve-heart.bin") ||
                !paths.contains("assets/ecg-cases/college-case-83.jpg")) {
            throw new IllegalArgumentException("ECG package is missing required clinical or anatomy assets.");
        }
    }

    private static boolean isAllowedEcgAsset(String path) {
        String lower = path.toLowerCase(java.util.Locale.US);
        if (lower.matches("assets/models/chunks/[a-z0-9_-]+\\.bin\\.part[0-9]{3}")) return true;
        return lower.endsWith(".json") || lower.endsWith(".jpg") || lower.endsWith(".jpeg") ||
                lower.endsWith(".png") || lower.endsWith(".webp") || lower.endsWith(".svg") ||
                lower.endsWith(".pdf") || lower.endsWith(".mp3") || lower.endsWith(".ogg") ||
                lower.endsWith(".wav") || lower.endsWith(".mp4") || lower.endsWith(".webm") ||
                lower.endsWith(".bin") || lower.endsWith(".glb") || lower.endsWith(".gltf");
    }

    private static boolean hasPackFileOrAssembly(JSONObject manifest, String path) throws Exception {
        if (findFile(manifest.optJSONArray("files"), path) != null) return true;
        JSONArray assembled = manifest.optJSONArray("assembledFiles");
        if (assembled == null) return false;
        for (int i = 0; i < assembled.length(); i++) {
            if (path.equals(assembled.getJSONObject(i).optString("path"))) return true;
        }
        return false;
    }

    private static boolean isAssemblyChunk(JSONObject manifest, String path) throws Exception {
        JSONArray assembled = manifest.optJSONArray("assembledFiles");
        if (assembled == null) return false;
        for (int i = 0; i < assembled.length(); i++) {
            JSONArray paths = assembled.getJSONObject(i).optJSONArray("chunkPaths");
            if (paths == null) continue;
            for (int j = 0; j < paths.length(); j++) if (path.equals(paths.getString(j))) return true;
        }
        return false;
    }

    private void assembleChunkedFiles(File staging, JSONObject manifest) throws Exception {
        JSONArray assembled = manifest.optJSONArray("assembledFiles");
        if (assembled == null) return;
        for (int i = 0; i < assembled.length(); i++) {
            JSONObject item = assembled.getJSONObject(i);
            String targetPath = item.getString("path");
            long expectedBytes = item.getLong("bytes");
            String expectedHash = item.getString("sha256");
            JSONArray chunkPaths = item.getJSONArray("chunkPaths");
            File target = safeChild(staging, targetPath);
            File parent = target.getParentFile();
            if (parent != null && !parent.exists() && !parent.mkdirs()) throw new IllegalStateException("Could not create assembled model folder.");
            File temporary = new File(parent, target.getName() + ".assembled");
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            long count = 0L;
            try (FileOutputStream output = new FileOutputStream(temporary)) {
                for (int j = 0; j < chunkPaths.length(); j++) {
                    String chunkPath = chunkPaths.getString(j);
                    JSONObject chunkEntry = findFile(manifest.getJSONArray("files"), chunkPath);
                    if (chunkEntry == null) throw new IllegalArgumentException("Missing assembly chunk entry: " + chunkPath);
                    File chunk = safeChild(staging, chunkPath);
                    if (!chunk.isFile() || chunk.length() != chunkEntry.getLong("bytes")) throw new IllegalStateException("Model chunk is missing or truncated: " + chunkPath);
                    try (InputStream input = new FileInputStream(chunk)) {
                        byte[] buffer = new byte[32768];
                        int read;
                        while ((read = input.read(buffer)) != -1) {
                            count += read;
                            if (count > expectedBytes || count > MAX_FILE_BYTES) throw new IllegalStateException("Assembled model exceeds its manifest size.");
                            digest.update(buffer, 0, read);
                            output.write(buffer, 0, read);
                        }
                    }
                }
                output.getFD().sync();
            }
            if (count != expectedBytes || !toHex(digest.digest()).equalsIgnoreCase(expectedHash)) { temporary.delete(); throw new IllegalStateException("Assembled model SHA-256 or byte-count verification failed: " + targetPath); }
            if (target.exists() && !target.delete()) { temporary.delete(); throw new IllegalStateException("Could not replace assembled model: " + targetPath); }
            if (!temporary.renameTo(target)) { temporary.delete(); throw new IllegalStateException("Could not finalize assembled model: " + targetPath); }
        }
    }

    private boolean fileHashMatches(File file, long expectedBytes, String expectedHash) throws Exception {
        if (file == null || !file.isFile() || file.length() != expectedBytes) return false;
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        try (InputStream input = new FileInputStream(file)) {
            byte[] buffer = new byte[32768]; int read;
            while ((read = input.read(buffer)) != -1) digest.update(buffer, 0, read);
        }
        return toHex(digest.digest()).equalsIgnoreCase(expectedHash);
    }

    private void removeAssemblyChunks(File staging, JSONObject manifest) throws Exception {
        JSONArray assembled = manifest.optJSONArray("assembledFiles");
        if (assembled == null) return;
        for (int i = 0; i < assembled.length(); i++) {
            JSONArray paths = assembled.getJSONObject(i).optJSONArray("chunkPaths");
            if (paths == null) continue;
            for (int j = 0; j < paths.length(); j++) {
                File chunk = safeChild(staging, paths.getString(j));
                if (chunk.exists() && !chunk.delete()) throw new IllegalStateException("Could not remove verified model chunk: " + paths.getString(j));
            }
        }
    }
    private void verifyStagedPackage(String system, File staging, JSONObject manifest) throws Exception {
        JSONArray files = manifest.getJSONArray("files");
        for (int i = 0; i < files.length(); i++) {
            JSONObject item = files.getJSONObject(i);
            String path = item.getString("path");
            File file = safeChild(staging, path);
            if (!fileHashMatches(file, item.getLong("bytes"), item.getString("sha256"))) throw new IllegalStateException("ECG package file failed SHA-256 verification: " + path);
        }
        JSONArray assembled = manifest.getJSONArray("assembledFiles");
        for (int i = 0; i < assembled.length(); i++) {
            JSONObject item = assembled.getJSONObject(i);
            File file = safeChild(staging, item.getString("path"));
            if (!fileHashMatches(file, item.getLong("bytes"), item.getString("sha256"))) throw new IllegalStateException("Assembled ECG model failed SHA-256 verification: " + item.getString("path"));
        }
        JSONObject thorax = new JSONObject(new String(readFile(safeChild(staging, "assets/models/thorax.json"), 2L * 1024L * 1024L), java.nio.charset.StandardCharsets.UTF_8));
        JSONObject heart = new JSONObject(new String(readFile(safeChild(staging, "assets/models/valve-heart.json"), 2L * 1024L * 1024L), java.nio.charset.StandardCharsets.UTF_8));
        if (thorax.optLong("bytes", -1L) != 13207248L || heart.optLong("bytes", -1L) != 1812624L) throw new IllegalStateException("ECG anatomy metadata does not match the assembled models.");
    }

    private long downloadVerified(URL url, File target, long expectedBytes, String expectedHash) throws Exception {
        HttpURLConnection connection = null;
        File part = new File(target.getParentFile(), target.getName() + ".part");
        try {
            connection = (HttpURLConnection) url.openConnection();
            connection.setConnectTimeout(CONNECT_TIMEOUT_MS);
            connection.setReadTimeout(READ_TIMEOUT_MS);
            connection.setRequestProperty("Cache-Control", "no-cache");
            connection.setRequestProperty("Accept", "application/octet-stream");
            connection.setInstanceFollowRedirects(true);
            int code = connection.getResponseCode();
            if (code < 200 || code >= 300) throw new IllegalStateException("Download failed with HTTP " + code + ": " + url);
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            long count = 0L;
            try (InputStream input = connection.getInputStream();
                 FileOutputStream output = new FileOutputStream(part)) {
                byte[] buffer = new byte[32768];
                int read;
                while ((read = input.read(buffer)) != -1) {
                    count += read;
                    if (count > expectedBytes || count > MAX_FILE_BYTES) {
                        throw new IllegalStateException("Downloaded file is larger than its manifest entry.");
                    }
                    digest.update(buffer, 0, read);
                    output.write(buffer, 0, read);
                }
                output.getFD().sync();
            }
            if (count != expectedBytes || !toHex(digest.digest()).equalsIgnoreCase(expectedHash)) {
                throw new IllegalStateException("SHA-256 or byte-count verification failed: " + url);
            }
            if (!part.renameTo(target)) throw new IllegalStateException("Could not finalize downloaded file: " + target.getName());
            return count;
        } finally {
            if (connection != null) connection.disconnect();
            if (part.exists()) part.delete();
        }
    }

    private byte[] downloadBytes(URL url, long limit) throws Exception {
        HttpURLConnection connection = null;
        try {
            connection = (HttpURLConnection) url.openConnection();
            connection.setConnectTimeout(CONNECT_TIMEOUT_MS);
            connection.setReadTimeout(READ_TIMEOUT_MS);
            connection.setRequestProperty("Cache-Control", "no-cache");
            connection.setInstanceFollowRedirects(true);
            int code = connection.getResponseCode();
            if (code < 200 || code >= 300) throw new IllegalStateException("Package manifest request failed: HTTP " + code);
            try (InputStream input = connection.getInputStream();
                 ByteArrayOutputStream output = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[8192];
                int read;
                while ((read = input.read(buffer)) != -1) {
                    if (output.size() + read > limit) throw new IllegalStateException("Package manifest is too large.");
                    output.write(buffer, 0, read);
                }
                return output.toByteArray();
            }
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    private JSONObject readCurrentManifest(String system) {
        try {
            File file = new File(new File(root, system), "current-manifest.json");
            if (!file.isFile()) file = new File(new File(root, system), "current-manifest.json.bak");
            if (!file.isFile() || file.length() > MAX_MANIFEST_BYTES) return null;
            return new JSONObject(new String(readFile(file, MAX_MANIFEST_BYTES),
                    java.nio.charset.StandardCharsets.UTF_8));
        } catch (Throwable ignored) { return null; }
    }

    private boolean packageFilesPresent(String system, JSONObject manifest) {
        try {
            JSONArray files = manifest.getJSONArray("files");
            String version = manifest.getString("version");
            for (int i = 0; i < files.length(); i++) {
                JSONObject item = files.getJSONObject(i);
                if (isAssemblyChunk(manifest, item.getString("path"))) continue;
                File file = installedFile(system, version, item.getString("path"));
                if (file == null || !file.isFile() || file.length() != item.getLong("bytes")) return false;
            }
            JSONArray assembled = manifest.optJSONArray("assembledFiles");
            if (assembled != null) {
                for (int i = 0; i < assembled.length(); i++) {
                    JSONObject item = assembled.getJSONObject(i);
                    File file = installedFile(system, version, item.getString("path"));
                    if (file == null || !file.isFile() || file.length() != item.getLong("bytes")) return false;
                }
            }
            return true;
        } catch (Throwable ignored) { return false; }
    }

    private File installedFile(String system, String version, String relativePath) throws Exception {
        if (!version.matches("[A-Za-z0-9._-]{1,64}") || !validPath(relativePath)) return null;
        return safeChild(new File(new File(new File(root, system), "versions"), version), relativePath);
    }

    private void writeCurrentManifest(String system, JSONObject manifest) throws Exception {
        File dir = new File(root, system);
        if (!dir.exists() && !dir.mkdirs()) throw new IllegalStateException("Could not create package storage.");
        writeAtomic(new File(dir, "current-manifest.json"),
                manifest.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8));
        activity.getSharedPreferences("shbace_ecg_packs", 0).edit()
                .putString(system + "_version", manifest.optString("version", ""))
                .putLong(system + "_installed_at", System.currentTimeMillis()).apply();
    }

    private static JSONObject findFile(JSONArray files, String path) throws Exception {
        if (files == null) return null;
        for (int i = 0; i < files.length(); i++) {
            JSONObject item = files.getJSONObject(i);
            if (path.equals(item.optString("path"))) return item;
        }
        return null;
    }

    // Model binaries are assembled from download chunks and stored as virtual package files.
    // Resolve both ordinary manifest files (audio/JSON/chunks) and assembled model targets.
    private static JSONObject findPackageFile(JSONObject manifest, String path) throws Exception {
        JSONObject item = findFile(manifest.optJSONArray("files"), path);
        if (item != null) return item;
        return findFile(manifest.optJSONArray("assembledFiles"), path);
    }

    private static boolean containsPath(JSONArray files, String path) throws Exception {
        return findFile(files, path) != null;
    }

    private static boolean validPath(String path) {
        if (path == null || path.length() == 0 || path.length() > 240 ||
                path.startsWith("/") || path.startsWith("\\") || path.contains("\\") ||
                path.contains(":") || path.contains("?") || path.contains("#") || path.contains("%")) return false;
        String[] parts = path.split("/");
        for (String part : parts) {
            if (part.length() == 0 || part.equals(".") || part.equals("..")) return false;
            for (int i = 0; i < part.length(); i++) {
                if (Character.isISOControl(part.charAt(i))) return false;
            }
        }
        return true;
    }

    private static File safeChild(File parent, String relativePath) throws Exception {
        if (!validPath(relativePath)) throw new IllegalArgumentException("Invalid package path.");
        File child = new File(parent, relativePath);
        String base = parent.getCanonicalPath() + File.separator;
        if (!child.getCanonicalPath().startsWith(base)) throw new IllegalArgumentException("Package path escapes its storage root.");
        return child;
    }

    private static byte[] readFile(File file, long limit) throws Exception {
        if (!file.isFile() || file.length() > limit) throw new IllegalArgumentException("File is missing or too large.");
        try (InputStream input = new FileInputStream(file);
             ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[32768];
            int read;
            while ((read = input.read(buffer)) != -1) {
                if (output.size() + read > limit) throw new IllegalArgumentException("File exceeds read limit.");
                output.write(buffer, 0, read);
            }
            return output.toByteArray();
        }
    }

    private static void writeAtomic(File file, byte[] bytes) throws Exception {
        File parent = file.getParentFile();
        if (parent != null && !parent.exists() && !parent.mkdirs()) throw new IllegalStateException("Could not create manifest folder.");
        File temp = new File(parent, file.getName() + ".tmp");
        try (FileOutputStream output = new FileOutputStream(temp)) {
            output.write(bytes);
            output.getFD().sync();
        }
        File backup = new File(parent, file.getName() + ".bak");
        if (backup.exists() && !backup.delete()) throw new IllegalStateException("Could not clear the previous manifest backup.");
        boolean hadCurrent = file.exists();
        if (hadCurrent && !file.renameTo(backup)) throw new IllegalStateException("Could not preserve the previous package manifest.");
        if (!temp.renameTo(file)) {
            if (hadCurrent && backup.exists()) backup.renameTo(file);
            throw new IllegalStateException("Could not commit package manifest.");
        }
        if (backup.exists()) backup.delete();
    }

    private static void deleteTree(File file) {
        if (file == null || !file.exists()) return;
        File[] children = file.listFiles();
        if (children != null) for (File child : children) deleteTree(child);
        file.delete();
    }

    private static String normalizeSystem(String system) {
        return "ecg";
    }

    private static String encodePath(String path) {
        String[] parts = path.split("/");
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < parts.length; i++) {
            if (i > 0) out.append('/');
            out.append(android.net.Uri.encode(parts[i]));
        }
        return out.toString();
    }

    private static String toHex(byte[] bytes) {
        StringBuilder out = new StringBuilder(bytes.length * 2);
        for (byte value : bytes) out.append(String.format(java.util.Locale.US, "%02x", value & 0xff));
        return out.toString();
    }

    private synchronized long getProgress(String system) { return progressBytes.containsKey(system) ? progressBytes.get(system) : 0L; }
    private synchronized long getTotal(String system) { return progressTotals.containsKey(system) ? progressTotals.get(system) : 0L; }

    private synchronized String eventJson(String system, String status, long downloaded, long total, String error) {
        JSONObject value = new JSONObject();
        try {
            value.put("system", system);
            value.put("status", status);
            value.put("downloadedBytes", downloaded);
            value.put("totalBytes", total);
            value.put("error", error == null ? "" : error);
        } catch (Exception ignored) {}
        return value.toString();
    }

    private void postProgress(String system, String status, long downloaded, long total, String error) {
        postEvent("shbace-ecg-pack-progress", eventJson(system, status, downloaded, total, error));
    }

    private void postEvent(final String name, final String detailJson) {
        if (webView == null || closed) return;
        webView.post(new Runnable() {
            @Override public void run() {
                String safeName = name.replaceAll("[^A-Za-z0-9_-]", "");
                webView.evaluateJavascript(
                        "window.dispatchEvent(new CustomEvent('" + safeName + "',{detail:" + detailJson + "}));",
                        null);
            }
        });
    }
}
