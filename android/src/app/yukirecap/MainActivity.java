package app.yukirecap;

import android.app.Activity;
import android.content.*;
import android.database.Cursor;
import android.graphics.Insets;
import android.net.Uri;
import android.os.*;
import android.provider.*;
import android.util.Base64;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.Pattern;
import org.json.*;

/** Shows the bundled site and gives it what a web page lacks: shared files, a watched folder, saving to the gallery. */
public class MainActivity extends Activity {
  static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/index.html";
  static final int PICK = 1, TREE = 2;
  // the bridge below is visible to every script and frame in the WebView, so the page may run nothing but its own files
  static final Map<String, String> SAFE = Map.of("Content-Security-Policy", "script-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'", "X-Content-Type-Options", "nosniff",
      "Access-Control-Allow-Origin", "https://" + HOST); // for the stylesheet below, which the page expects from another address
  // what yukiyama and file managers call a track: a.gpx, a.gpx (1), a.gpx.xml, yukiyama_20261222_123730.txt
  static final Pattern TRACK = Pattern.compile("(?i)(.*\\.gpx|yukiyama_\\d+_\\d+)([ _.-]*\\(?\\d+\\)?)?(\\.(xml|txt|bin))?([ _.-]*\\(?\\d+\\)?)?|.*\\.zip");

  // these outlive a screen that is rebuilt while files are still coming in
  static final ExecutorService io = Executors.newSingleThreadExecutor(); static Inbox inbox; static MainActivity live;
  final long born = SystemClock.elapsedRealtime(); final Bridge bridge = new Bridge();
  WebView web; ValueCallback<Uri[]> chooser; SharedPreferences prefs; boolean shown, gone;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    live = this; prefs = getSharedPreferences("app", 0);
    if (inbox == null) { inbox = new Inbox(new File(getNoBackupFilesDir(), "inbox")); io.execute(this::tidy); }
    web = new WebView(this); web.setBackgroundColor(0xFF1238D8); // seen until the page has painted; white by default
    FrameLayout box = new FrameLayout(this); box.addView(web); setContentView(box);
    // The theme opts out of drawing behind the system bars, which only counts up to targetSdk 35. Without it, stay clear of bars, cutout and keyboard here.
    if (Build.VERSION.SDK_INT >= 30) box.setOnApplyWindowInsetsListener((v, w) -> { Insets i = w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); v.setPadding(i.left, i.top, i.right, i.bottom); return WindowInsets.CONSUMED; });
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100);
    web.addJavascriptInterface(bridge, "Android");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        String h = r.getUrl().getHost(); // null for data: and the like
        if (HOST.equals(h)) return serve(r.getUrl().getPath());
        if ("fonts.googleapis.com".equals(h)) return serve("/fonts/fonts.css"); // the page's web fonts are part of the app
        // Nothing goes out to the network, and nothing may come in: another page in this one's place would inherit the bridge.
        return h != null || r.isForMainFrame() ? missing() : null;
      }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
        // The page's process died, mostly for lack of memory. Records and waiting files are on disk, so build the screen again: at once if it
        // is in view, else when it is next looked at. Dying again within 20 seconds means it cannot run now.
        gone = true; if (shown) { if (SystemClock.elapsedRealtime() - born > 20000) recreate(); else finish(); }
        return true;
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (HOST.equals(r.getUrl().getHost())) return false;
        if (r.isForMainFrame() && String.valueOf(r.getUrl().getScheme()).matches("https?")) go(new Intent(Intent.ACTION_VIEW, r.getUrl()));
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (chooser != null) chooser.onReceiveValue(null);
        chooser = cb;
        // GPX has no reliable MIME type on Android, so show every file
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        try { startActivityForResult(i, PICK); } catch (ActivityNotFoundException e) { chooser = null; return false; }
        return true;
      }
    });
    if (b == null) receive(getIntent()); // otherwise the screen is being rebuilt and has had this intent before
    web.loadUrl(HOME);
  }

  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); receive(i); }
  @Override protected void onStart() { super.onStart(); shown = true; if (gone) recreate(); }
  @Override protected void onResume() { super.onResume(); io.execute(this::scan); }
  @Override protected void onStop() { shown = false; super.onStop(); }
  @Override protected void onDestroy() { if (live == this) live = null; bridge.drop(); ((FrameLayout) web.getParent()).removeView(web); web.destroy(); super.onDestroy(); }
  /** The page has no history to go back through, and staying in memory keeps a running import or export alive. */
  @Override public void onBackPressed() { moveTaskToBack(true); }
  /** Opens another app, from any thread, and tells whether that worked. */
  boolean go(Intent i) {
    FutureTask<Boolean> f = new FutureTask<>(() -> { startActivity(i); return true; });
    runOnUiThread(f); try { return f.get(5, TimeUnit.SECONDS); } catch (Exception e) { return false; }
  }
  /** The share sheet, without this app in it: it accepts every kind of file and so would be offered its own pictures. */
  boolean choose(Intent i) { return go(Intent.createChooser(i, null).putExtra(Intent.EXTRA_EXCLUDE_COMPONENTS, new ComponentName[]{getComponentName()})); }

  /** Collects the files another app sent. */
  void receive(Intent i) {
    // opened again from Recents: that brings the old intent back
    if (i == null || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
    if (!Arrays.asList(Intent.ACTION_VIEW, Intent.ACTION_SEND, Intent.ACTION_SEND_MULTIPLE).contains(i.getAction())) return;
    List<Uri> L = new ArrayList<>(); Uri u = i.getData();
    try {
      // "open with" has the file in data and a share has it in EXTRA_STREAM, but not every app gets that right, so look on
      if (Intent.ACTION_VIEW.equals(i.getAction()) && u != null) L.add(u);
      Object x = L.isEmpty() && i.getExtras() != null ? i.getExtras().get(Intent.EXTRA_STREAM) : null;
      for (Object o : x instanceof List ? (List<?>) x : Collections.singletonList(x)) if (o instanceof Uri) L.add((Uri) o);
      if (L.isEmpty() && u != null) L.add(u);
      ClipData c = i.getClipData(); if (L.isEmpty() && c != null) for (int k = 0; k < c.getItemCount(); k++) L.add(c.getItemAt(k).getUri());
    } catch (RuntimeException e) { } // extras that cannot be unpacked; anyone may send anything
    take(L);
  }
  /** Copies them right away, off the main thread because the app that owns them may be slow, and apart from the folder scan because it may never answer. */
  void take(List<Uri> L) {
    // only content:// - a file:// path could point back into this app's own storage
    L.removeIf(u -> u == null || !"content".equals(u.getScheme())); if (L.isEmpty()) return;
    new Thread(() -> { for (Uri u : new LinkedHashSet<>(L)) if (!inbox.put(name(u), inbox.copy(open(u)), true)) break; tell(); }).start();
  }
  InputStream open(Uri u) { try { return getContentResolver().openInputStream(u); } catch (Exception e) { return null; } }
  String name(Uri u) {
    try (Cursor c = getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) { if (c != null && c.moveToFirst() && c.getString(0) != null) return c.getString(0); } catch (Exception e) { }
    return u.getLastPathSegment();
  }
  /** Lets the page know that files are waiting or the folder changed. A page that is still loading asks by itself when it is ready. */
  static void tell() { MainActivity a = live; if (a != null) a.runOnUiThread(() -> { if (a == live && !a.gone) a.web.evaluateJavascript("window.nativeInbox&&nativeInbox()", null); }); }

  /** Copies in the tracks of the chosen folder that did not come in before. Goes in batches: when the page has taken one, done() starts the next. */
  void scan() {
    String t = prefs.getString("tree", null); if (t == null) return;
    Uri tree = Uri.parse(t); Set<String> seen = new HashSet<>(prefs.getStringSet("seen", Collections.emptySet())); int n = seen.size();
    try (Cursor c = getContentResolver().query(DocumentsContract.buildChildDocumentsUriUsingTree(tree, DocumentsContract.getTreeDocumentId(tree)), new String[]{"document_id", "_display_name", "last_modified", "_size"}, null, null, null)) {
      while (c != null && c.moveToNext() && inbox.size() < Inbox.BATCH && t.equals(prefs.getString("tree", null))) {
        String nm = c.getString(1), key = c.getString(0) + "@" + c.getLong(2);
        if (nm == null || !TRACK.matcher(nm).matches() || seen.contains(key)) continue;
        if (c.getLong(3) <= Inbox.MAX) { File f = inbox.copy(open(DocumentsContract.buildDocumentUriUsingTree(tree, c.getString(0)))); if (f == null || !inbox.put(nm, f, false)) continue; } // not readable now: next time
        seen.add(key);
      }
    } catch (SecurityException e) { leave(t); tell(); } // access was taken back
    catch (RuntimeException e) { } // the folder is away for now, for example on a card that was taken out
    if (seen.size() > n) { prefs.edit().putStringSet("seen", seen).apply(); tell(); }
  }
  /** Gives up a folder, which may have been replaced by another one in the meantime. */
  void leave(String t) {
    if (t == null) return; if (t.equals(prefs.getString("tree", null))) prefs.edit().remove("tree").apply();
    try { getContentResolver().releasePersistableUriPermission(Uri.parse(t), Intent.FLAG_GRANT_READ_URI_PERMISSION); } catch (SecurityException e) { }
  }

  WebResourceResponse serve(String p) {
    try {
      if (p.startsWith("/inbox/")) return new WebResourceResponse("application/octet-stream", null, 200, "OK", SAFE, new FileInputStream(inbox.get(Integer.parseInt(p.substring(7)))));
      String f = p.equals("/") ? "index.html" : p.substring(1);
      return new WebResourceResponse(f.endsWith(".js") ? "text/javascript" : f.endsWith(".css") ? "text/css" : f.endsWith(".woff2") ? "font/woff2" : "text/html", "utf-8", 200, "OK", SAFE, getAssets().open(f));
    } catch (Exception e) { return missing(); }
  }
  static WebResourceResponse missing() { return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", SAFE, new ByteArrayInputStream(new byte[0])); }

  @Override protected void onActivityResult(int q, int r, Intent d) {
    if (q == PICK) {
      List<Uri> L = new ArrayList<>();
      if (r == RESULT_OK && d != null) { ClipData c = d.getClipData(); if (c != null) for (int i = 0; i < c.getItemCount(); i++) L.add(c.getItemAt(i).getUri()); else if (d.getData() != null) L.add(d.getData()); }
      if (chooser == null) take(L); // this app was closed to save memory while the picker was open; the page that asked is gone
      else { chooser.onReceiveValue(L.isEmpty() ? null : L.toArray(new Uri[0])); chooser = null; }
    } else if (q == TREE && r == RESULT_OK && d != null && d.getData() != null) {
      String t = d.getData().toString(), old = prefs.getString("tree", null);
      try { getContentResolver().takePersistableUriPermission(d.getData(), Intent.FLAG_GRANT_READ_URI_PERMISSION); } catch (SecurityException e) { return; }
      prefs.edit().putString("tree", t).apply(); if (!t.equals(old)) leave(old); tell(); // onResume comes next and scans it
    }
  }

  /** What the page can call, as window.Android. */
  final class Bridge {
    final ArrayList<Uri> saved = new ArrayList<>(); Uri cur; OutputStream out; String mime = "";

    /** [{id, name, folder}]: the page reads /inbox/id and then calls done(id). */
    @JavascriptInterface public String pending() throws JSONException { return inbox.list().toString(); }
    @JavascriptInterface public void done(int id) { inbox.remove(id); if (inbox.size() == 0) io.execute(MainActivity.this::scan); }
    @JavascriptInterface public void folder() { runOnUiThread(() -> { try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION), TREE); } catch (ActivityNotFoundException e) { } }); }
    @JavascriptInterface public boolean hasFolder() { return prefs.contains("tree"); }
    /** After the page wipes its records, folder files may come in again. */
    @JavascriptInterface public void forget() { leave(prefs.getString("tree", null)); io.execute(() -> { prefs.edit().remove("seen").apply(); inbox.clear(); }); }
    @JavascriptInterface public boolean yukiyama() { Intent i = getPackageManager().getLaunchIntentForPackage("jp.co.kdl.yukiyama"); return i != null && go(i); }
    /** Back to the app the user came from, to export the next day. */
    @JavascriptInterface public void back() { runOnUiThread(() -> moveTaskToBack(true)); }
    @JavascriptInterface public void toast(String text) { runOnUiThread(() -> Toast.makeText(MainActivity.this, text, Toast.LENGTH_SHORT).show()); }
    @JavascriptInterface public String version() { try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return ""; } }

    @JavascriptInterface public boolean saveFile(String name, String type, String text) {
      Uri u = null;
      try { u = create(MediaStore.Downloads.EXTERNAL_CONTENT_URI, "Download", name, type); try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(text.getBytes(StandardCharsets.UTF_8)); } publish(u); return true; } catch (Exception e) { delete(u); return false; }
    }
    @JavascriptInterface public synchronized boolean begin(String name, String type, boolean first) {
      drop(); if (first) saved.clear();
      boolean v = type.startsWith("video/"); mime = v ? "video/*" : "image/*";
      try { cur = create(v ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI : MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v ? "Movies" : "Pictures", name, type); out = getContentResolver().openOutputStream(cur); return out != null || fail(); } catch (Exception e) { return fail(); }
    }
    @JavascriptInterface public synchronized boolean chunk(String b64) { try { out.write(Base64.decode(b64, Base64.DEFAULT)); return true; } catch (Exception | OutOfMemoryError e) { return fail(); } }
    @JavascriptInterface public synchronized boolean end() { try { out.close(); out = null; publish(cur); saved.add(cur); cur = null; return true; } catch (Exception e) { return fail(); } }
    @JavascriptInterface public synchronized void share() {
      if (saved.isEmpty()) return; ArrayList<Uri> L = new ArrayList<>(saved);
      Intent i = new Intent(L.size() > 1 ? Intent.ACTION_SEND_MULTIPLE : Intent.ACTION_SEND).setType(mime).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
      if (L.size() > 1) i.putParcelableArrayListExtra(Intent.EXTRA_STREAM, L); else i.putExtra(Intent.EXTRA_STREAM, L.get(0));
      ClipData c = new ClipData(null, new String[]{mime}, new ClipData.Item(L.get(0))); for (int k = 1; k < L.size(); k++) c.addItem(new ClipData.Item(L.get(k))); i.setClipData(c); // the grant covers only what is in here
      choose(i);
    }

    /** A new file in shared storage, invisible to other apps until publish(). */
    Uri create(Uri where, String dir, String name, String type) throws IOException {
      ContentValues c = new ContentValues(); c.put(MediaStore.MediaColumns.DISPLAY_NAME, name); c.put(MediaStore.MediaColumns.MIME_TYPE, type); c.put(MediaStore.MediaColumns.RELATIVE_PATH, dir + "/YukiRecap"); c.put(MediaStore.MediaColumns.IS_PENDING, 1);
      Uri u = getContentResolver().insert(where, c); if (u == null) throw new IOException(); return u;
    }
    void publish(Uri u) throws IOException { ContentValues c = new ContentValues(); c.put(MediaStore.MediaColumns.IS_PENDING, 0); if (getContentResolver().update(u, c, null, null) != 1) throw new IOException(); }
    void delete(Uri u) { if (u != null) try { getContentResolver().delete(u, null, null); } catch (Exception e) { } }
    /** Removes a file that was begun and not ended. */
    synchronized void drop() { try { if (out != null) out.close(); } catch (Exception e) { } delete(cur); out = null; cur = null; }
    /** The page says "not saved, try again", so the finished ones of this set go too, or the next try leaves them in the album twice. */
    boolean fail() { drop(); for (Uri u : saved) delete(u); saved.clear(); return false; }
  }
  /** Files that were half written when the app was last stopped: hidden from the gallery, but they take up space for a week. */
  void tidy() {
    for (Uri u : new Uri[]{MediaStore.Images.Media.EXTERNAL_CONTENT_URI, MediaStore.Video.Media.EXTERNAL_CONTENT_URI, MediaStore.Downloads.EXTERNAL_CONTENT_URI})
      try { getContentResolver().delete(MediaStore.setIncludePending(u), "is_pending=1 AND date_added<?", new String[]{String.valueOf(System.currentTimeMillis() / 1000)}); } catch (Exception e) { }
  }
}
