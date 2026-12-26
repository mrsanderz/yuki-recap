package app.yukirecap;

import android.app.Activity;
import android.content.*;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.provider.*;
import android.util.Base64;
import android.webkit.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;

/** Shows the bundled site and gives it what a web page lacks: shared files, a watched folder, saving to the gallery. */
public class MainActivity extends Activity {
  static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/index.html";
  static final long MAX = 80L << 20;
  static final int PICK = 1, TREE = 2;
  static final class In { String name, seen; Uri uri; In(String n, Uri u, String s) { name = n; uri = u; seen = s; } }

  final ExecutorService io = Executors.newSingleThreadExecutor();
  static final Map<Integer, In> inbox = new LinkedHashMap<>(); // survives recreate()
  static int next = 1; final long born = System.currentTimeMillis(); WebView web; ValueCallback<Uri[]> chooser; SharedPreferences prefs;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    prefs = getSharedPreferences("app", 0);
    web = new WebView(this); setContentView(web);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100);
    web.addJavascriptInterface(new Bridge(), "Android");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        return HOST.equals(r.getUrl().getHost()) ? serve(r.getUrl().getPath()) : null;
      }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
        // the page's process died (low memory); rebuild the screen. Records are on disk and the inbox is still queued.
        if (System.currentTimeMillis() - born > 20000) recreate(); else finish();
        return true;
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (HOST.equals(r.getUrl().getHost())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { }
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
    if (b == null) receive(getIntent());
    web.loadUrl(HOME);
  }

  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); receive(i); }
  @Override protected void onResume() { super.onResume(); io.execute(this::scan); }
  @Override protected void onDestroy() { io.shutdown(); web.destroy(); super.onDestroy(); }
  @Override public void onBackPressed() { moveTaskToBack(true); }

  void receive(Intent i) {
    if (i == null || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
    List<Uri> L = new ArrayList<>();
    if (Intent.ACTION_SEND.equals(i.getAction())) { Uri u = i.getParcelableExtra(Intent.EXTRA_STREAM); if (u != null) L.add(u); }
    else if (Intent.ACTION_SEND_MULTIPLE.equals(i.getAction())) { List<Uri> m = i.getParcelableArrayListExtra(Intent.EXTRA_STREAM); if (m != null) L.addAll(m); }
    else if (Intent.ACTION_VIEW.equals(i.getAction()) && i.getData() != null) L.add(i.getData());
    // only content:// - a file:// path could point back into this app's own storage
    for (Uri u : L) if (u != null && "content".equals(u.getScheme())) put(name(u), u, null);
    if (!L.isEmpty()) tell();
  }
  void put(String n, Uri u, String seen) {
    synchronized (inbox) { for (In x : inbox.values()) if (x.uri.equals(u)) return; inbox.put(next++, new In(n, u, seen)); }
  }
  void tell() { runOnUiThread(() -> web.evaluateJavascript("window.nativeInbox&&nativeInbox()", null)); }
  String name(Uri u) {
    try (Cursor c = getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) { if (c != null && c.moveToFirst() && c.getString(0) != null) return c.getString(0); } catch (Exception e) { }
    return "shared.gpx";
  }

  /** Queues GPX/ZIP files in the chosen folder that were not imported before. */
  void scan() {
    String t = prefs.getString("tree", null); if (t == null) return;
    Uri tree = Uri.parse(t); Set<String> seen = prefs.getStringSet("seen", Collections.emptySet()); int n = 0;
    Uri kids = DocumentsContract.buildChildDocumentsUriUsingTree(tree, DocumentsContract.getTreeDocumentId(tree));
    try (Cursor c = getContentResolver().query(kids, new String[]{"document_id", "_display_name", "last_modified"}, null, null, null)) {
      while (c != null && c.moveToNext()) {
        String nm = c.getString(1), key = c.getString(0) + "@" + c.getLong(2); if (nm == null) continue;
        String l = nm.toLowerCase(Locale.ROOT);
        if (!(l.endsWith(".gpx") || l.endsWith(".zip")) || seen.contains(key)) continue;
        put(nm, DocumentsContract.buildDocumentUriUsingTree(tree, c.getString(0)), key); n++;
      }
    } catch (Exception e) { prefs.edit().remove("tree").apply(); } // folder gone or access revoked
    if (n > 0) tell();
  }

  WebResourceResponse serve(String p) {
    try {
      if (p.startsWith("/inbox/")) {
        In x; synchronized (inbox) { x = inbox.get(Integer.parseInt(p.substring(7))); }
        if (x == null) throw new FileNotFoundException();
        InputStream in = getContentResolver().openInputStream(x.uri); if (in == null) throw new FileNotFoundException();
        return new WebResourceResponse("application/octet-stream", null, new Capped(in));
      }
      String f = p.equals("/") ? "index.html" : p.substring(1);
      return new WebResourceResponse(f.endsWith(".js") ? "text/javascript" : "text/html", "utf-8", getAssets().open(f));
    } catch (Exception e) {
      return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }
  }
  static final class Capped extends FilterInputStream {
    long n; Capped(InputStream i) { super(i); }
    @Override public int read() throws IOException { int r = super.read(); if (r >= 0 && ++n > MAX) throw new IOException("too large"); return r; }
    @Override public int read(byte[] b, int o, int l) throws IOException { int r = super.read(b, o, l); if (r > 0 && (n += r) > MAX) throw new IOException("too large"); return r; }
  }

  @Override protected void onActivityResult(int q, int r, Intent d) {
    if (q == PICK && chooser != null) {
      List<Uri> L = new ArrayList<>();
      if (r == RESULT_OK && d != null) { ClipData c = d.getClipData(); if (c != null) for (int i = 0; i < c.getItemCount(); i++) L.add(c.getItemAt(i).getUri()); else if (d.getData() != null) L.add(d.getData()); }
      chooser.onReceiveValue(L.isEmpty() ? null : L.toArray(new Uri[0])); chooser = null;
    } else if (q == TREE && r == RESULT_OK && d != null && d.getData() != null) {
      getContentResolver().takePersistableUriPermission(d.getData(), Intent.FLAG_GRANT_READ_URI_PERMISSION);
      prefs.edit().putString("tree", d.getData().toString()).apply(); io.execute(this::scan); tell();
    }
  }

  /** Reachable only from the bundled page: every other address opens in the browser. */
  final class Bridge {
    final ArrayList<Uri> saved = new ArrayList<>(); Uri cur; OutputStream out; String mime = "";

    @JavascriptInterface public String pending() {
      JSONArray a = new JSONArray();
      synchronized (inbox) { for (Map.Entry<Integer, In> e : inbox.entrySet()) try { a.put(new JSONObject().put("id", e.getKey()).put("name", e.getValue().name)); } catch (JSONException x) { } }
      return a.toString();
    }
    @JavascriptInterface public void done(int id) {
      In x; synchronized (inbox) { x = inbox.remove(id); }
      if (x != null && x.seen != null) synchronized (prefs) { Set<String> s = new HashSet<>(prefs.getStringSet("seen", Collections.emptySet())); s.add(x.seen); prefs.edit().putStringSet("seen", s).apply(); }
    }
    @JavascriptInterface public void folder() { runOnUiThread(() -> { try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION), TREE); } catch (ActivityNotFoundException e) { } }); }
    @JavascriptInterface public boolean hasFolder() { return prefs.getString("tree", null) != null; }
    /** After the page wipes its records, folder files may come in again. */
    @JavascriptInterface public void forget() { prefs.edit().remove("seen").remove("tree").apply(); }
    @JavascriptInterface public boolean yukiyama() {
      Intent i = getPackageManager().getLaunchIntentForPackage("jp.co.kdl.yukiyama");
      if (i == null) return false; runOnUiThread(() -> startActivity(i)); return true;
    }

    @JavascriptInterface public synchronized boolean begin(String name, String type, boolean first) {
      try {
        if (first) saved.clear();
        boolean v = type.startsWith("video/"); mime = v ? "video/*" : "image/*"; ContentValues c = new ContentValues();
        c.put(MediaStore.MediaColumns.DISPLAY_NAME, name); c.put(MediaStore.MediaColumns.MIME_TYPE, type); c.put(MediaStore.MediaColumns.RELATIVE_PATH, (v ? "Movies" : "Pictures") + "/YukiRecap"); c.put(MediaStore.MediaColumns.IS_PENDING, 1);
        cur = getContentResolver().insert(v ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI : MediaStore.Images.Media.EXTERNAL_CONTENT_URI, c);
        out = getContentResolver().openOutputStream(cur); return out != null;
      } catch (Exception e) { return fail(); }
    }
    @JavascriptInterface public synchronized boolean chunk(String b64) { try { out.write(Base64.decode(b64, Base64.DEFAULT)); return true; } catch (Exception e) { return fail(); } }
    @JavascriptInterface public synchronized boolean end() {
      try { out.close(); out = null; ContentValues c = new ContentValues(); c.put(MediaStore.MediaColumns.IS_PENDING, 0); getContentResolver().update(cur, c, null, null); saved.add(cur); return true; } catch (Exception e) { return fail(); }
    }
    boolean fail() { try { if (out != null) out.close(); } catch (Exception e) { } out = null; try { if (cur != null) getContentResolver().delete(cur, null, null); } catch (Exception e) { } cur = null; return false; }
    @JavascriptInterface public synchronized void share() {
      if (saved.isEmpty()) return; ArrayList<Uri> L = new ArrayList<>(saved);
      Intent i = new Intent(L.size() > 1 ? Intent.ACTION_SEND_MULTIPLE : Intent.ACTION_SEND).setType(mime).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
      if (L.size() > 1) i.putParcelableArrayListExtra(Intent.EXTRA_STREAM, L); else i.putExtra(Intent.EXTRA_STREAM, L.get(0));
      ClipData c = ClipData.newRawUri("", L.get(0)); for (int k = 1; k < L.size(); k++) c.addItem(new ClipData.Item(L.get(k))); i.setClipData(c);
      runOnUiThread(() -> startActivity(Intent.createChooser(i, null)));
    }
  }
}
