import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const remoteContent = readFileSync(
  new URL("../js/45-android-remote-content.js", import.meta.url),
  "utf8"
);
const remoteManager = readFileSync(
  new URL("../../for%20ApK/native/com/shbace/medical/RemoteContentManager.java", import.meta.url),
  "utf8"
);

const remoteManager = readFileSync(
  new URL("../../for%20ApK/native/com/shbace/medical/RemoteContentManager.java", import.meta.url),
  "utf8"
);

function block(source, start, end) {
  const from = source.indexOf(start);
  assert.notEqual(from, -1, "missing source marker: " + start);
  const to = source.indexOf(end, from + start.length);
  assert.notEqual(to, -1, "missing source marker: " + end);
  return source.slice(from, to);
}

test("verified content updates wait until the next launch without reloading", () => {
  const completion = block(
    remoteContent,
    "window.__shbRemoteContentSyncComplete = function (raw) {",
    "function renderSettingsStatus()"
  );
  const updated = block(completion, "if (result.status === 'updated') {", "} else if (result.status === 'up-to-date')");
  assert.match(updated, /next app launch/);
  assert.doesNotMatch(updated, /location\.reload/);
  assert.match(remoteContent, /syncWasManual = !!manual/);
  assert.match(updated, /if \(manual\) toast/);
});

test("the user's verified rollback remains available and reloads restored content", () => {
  const rollback = block(remoteContent, "function startRollback() {", "window.__shbRemoteContentSyncComplete");
  const completion = block(
    remoteContent,
    "window.__shbRemoteContentSyncComplete = function (raw) {",
    "function renderSettingsStatus()"
  );
  assert.match(rollback, /N\.startRemoteContentRollback\(\)/);
  assert.match(completion, /result\.status === 'rolled-back'[\s\S]*?location\.reload\(\)/);
});

test("downloaded content stays staged for this session and activates on the next app launch", () => {
  const sync = block(remoteManager, "private String syncNow() throws Exception {", "private String rollbackNow()");
  const activation = block(remoteManager, "private void activatePendingManifest() {", "synchronized boolean startSync(String manifestUrl)");
  const rollback = block(remoteManager, "private String rollbackNow() throws Exception {", "private void validateManifest(");
  assert.match(sync, /pending-manifest\.json/);
  assert.doesNotMatch(sync, /writeAtomic\(new File\(root, "current-manifest\.json"/);
  assert.match(activation, /current-manifest\.json/);
  assert.match(activation, /packageFilesPresent\(pending, true\)/);
  assert.match(rollback, /pending-manifest\.json/);
  assert.match(rollback, /writeAtomic\(currentFile, targetBytes\)/);
});
