package app.yukirecap;

import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;

import android.app.Activity;
import android.content.*;
import android.content.pm.*;
import android.content.res.TypedArray;
import android.database.*;
import android.graphics.*;
import android.graphics.drawable.*;
import android.net.Uri;
import android.os.*;
import android.provider.DocumentsContract;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;
import org.junit.*;
import org.junit.runner.*;
import org.junit.runner.notification.*;
import org.robolectric.*;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.*;
import org.robolectric.shadows.*;

/** Run with android/test/run.sh. SDK 29 is the oldest the app supports, 35 the one it targets, 36 Android 16. */
@RunWith(RobolectricTestRunner.class) @Config(sdk = {29, 35, 36})
public class AppTest {
  static final String FILE = "yukiyama_20261222_123730.gpx", GPX = "application/gpx+xml";

  /** yukiyama's side: hands out files by content:// address for as long as the grant lasts. */
  public static class Yukiyama extends ContentProvider {
    static final Map<String, byte[]> files = new HashMap<>(); static final Map<String, String> names = new HashMap<>(); static boolean granted; static int opened; static CountDownLatch gate;
    static Uri uri(String id) { return Uri.parse("content://jp.co.kdl.yukiyama.files/cache/" + Uri.encode(id)); }
    static Uri add(String id, String name, byte[] b) { files.put(id, b); names.put(id, name); return uri(id); }
    static Uri add(String name) { return add(name, name, ("<gpx>" + name).getBytes()); }
    @Override public boolean onCreate() { return true; }
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
      if (!granted) throw new SecurityException("no grant"); String n = names.get(u.getLastPathSegment()); if (n == null) return null;
      MatrixCursor c = new MatrixCursor(new String[]{"_display_name"}); c.addRow(new Object[]{n}); return c;
    }
    @Override public String getType(Uri u) { return null; }
    @Override public ParcelFileDescriptor openFile(Uri u, String m) throws FileNotFoundException {
      if (!granted) throw new SecurityException("no grant"); String id = u.getLastPathSegment(); opened++;
      if (id.equals("slow")) try { gate.await(); } catch (InterruptedException e) { }
      if (id.equals("crash")) throw new IllegalStateException("thrown by the other app");
      if (id.equals("huge")) return sparse(Inbox.MAX + 1);
      if (!files.containsKey(id)) throw new FileNotFoundException(id); return open(files.get(id));
    }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
  }
  static ParcelFileDescriptor open(byte[] b) throws FileNotFoundException { try { File f = File.createTempFile("src", null); f.deleteOnExit(); java.nio.file.Files.write(f.toPath(), b); return ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY); } catch (IOException e) { throw new FileNotFoundException(e.toString()); } }
  static ParcelFileDescriptor sparse(long n) throws FileNotFoundException { try { File f = File.createTempFile("src", null); f.deleteOnExit(); try (RandomAccessFile r = new RandomAccessFile(f, "rw")) { r.setLength(n); } return ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY); } catch (IOException e) { throw new FileNotFoundException(e.toString()); } }

  /** The folder the user picked, as the system's documents provider shows it. */
  public static class Folder extends ContentProvider {
    static final Uri SKI = Uri.parse("content://docs/tree/primary%3ADownload%2Fski"); static final Map<String, Long> files = new LinkedHashMap<>(); static boolean granted, there; static int opened; static long size;
    @Override public boolean onCreate() { return true; }
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
      if (!granted) throw new SecurityException("access was taken back"); if (!there) return null;
      MatrixCursor c = new MatrixCursor(p); if (!u.getPath().equals("/tree/primary:Download/ski/document/primary:Download/ski/children")) return c;
      for (Map.Entry<String, Long> f : files.entrySet()) { MatrixCursor.RowBuilder r = c.newRow(); r.add("document_id", "primary:Download/ski/" + f.getKey()).add("_display_name", f.getKey()).add("last_modified", f.getValue()).add("_size", size); }
      return c;
    }
    @Override public String getType(Uri u) { return null; }
    @Override public ParcelFileDescriptor openFile(Uri u, String m) throws FileNotFoundException { opened++; String id = DocumentsContract.getDocumentId(u); if (id.contains("locked")) throw new FileNotFoundException(id); return AppTest.open(id.getBytes(StandardCharsets.UTF_8)); }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
  }

  /** The phone's MediaStore: rows with a file behind each. */
  public static class Media extends ContentProvider {
    static final class Row { String table; ContentValues v; File f; byte[] bytes() throws IOException { return java.nio.file.Files.readAllBytes(f.toPath()); } }
    static final Map<Long, Row> rows = new TreeMap<>(); static long next; static int inserts, failInsertAt, failWriteAt; static boolean failPublish;
    @Override public boolean onCreate() { return true; }
    @Override public synchronized Uri insert(Uri u, ContentValues v) {
      if (++inserts == failInsertAt) return null; Row r = new Row(); r.table = u.getPath(); r.v = new ContentValues(v); r.v.put("date_added", System.currentTimeMillis() / 1000 + 5);
      try { r.f = File.createTempFile("media", null); r.f.deleteOnExit(); } catch (IOException e) { throw new RuntimeException(e); } rows.put(++next, r); return ContentUris.withAppendedId(u, next);
    }
    @Override public ParcelFileDescriptor openFile(Uri u, String m) throws FileNotFoundException { return ParcelFileDescriptor.open(rows.get(ContentUris.parseId(u)).f, inserts == failWriteAt ? ParcelFileDescriptor.MODE_READ_ONLY : ParcelFileDescriptor.MODE_WRITE_ONLY); }
    @Override public synchronized int update(Uri u, ContentValues v, String s, String[] a) { if (failPublish) return 0; rows.get(ContentUris.parseId(u)).v.putAll(v); return 1; }
    @Override public synchronized int delete(Uri u, String s, String[] a) {
      if (s == null) return rows.remove(ContentUris.parseId(u)) == null ? 0 : 1;
      assertEquals("is_pending=1 AND date_added<?", s); if (!u.getBooleanQueryParameter("includePending", false)) return 0; int n = rows.size();
      rows.values().removeIf(r -> r.table.equals(u.getPath()) && r.v.getAsInteger("is_pending") == 1 && r.v.getAsLong("date_added") < Long.parseLong(a[0])); return n - rows.size();
    }
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) { return null; }
    @Override public String getType(Uri u) { return null; }
  }

  ActivityController<? extends MainActivity> con; MainActivity a;

  @Before public void before() {
    Yukiyama.files.clear(); Yukiyama.names.clear(); Yukiyama.granted = true; Yukiyama.opened = 0; Folder.files.clear(); Folder.granted = Folder.there = true; Folder.opened = 0; Folder.size = 1000;
    Media.rows.clear(); Media.inserts = 0; Media.failInsertAt = Media.failWriteAt = -1; Media.failPublish = false;
    Robolectric.buildContentProvider(Yukiyama.class).create("jp.co.kdl.yukiyama.files"); Robolectric.buildContentProvider(Folder.class).create("docs"); Robolectric.buildContentProvider(Media.class).create("media");
  }
  @After public void after() throws Exception { if (con != null) try { con.pause().stop().destroy(); } catch (IllegalStateException e) { } settle(); stopped(); }

  // ---- helpers
  MainActivity start(Intent i) { con = Robolectric.buildActivity(MainActivity.class, i); a = con.setup().get(); return a; }
  static Intent main() { return new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER); }
  static Intent view(Uri u) { return new Intent(Intent.ACTION_VIEW).setDataAndType(u, GPX); }
  static Intent send(Uri... u) { return u.length == 1 ? new Intent(Intent.ACTION_SEND).setType("*/*").putExtra(Intent.EXTRA_STREAM, u[0]) : new Intent(Intent.ACTION_SEND_MULTIPLE).setType("*/*").putParcelableArrayListExtra(Intent.EXTRA_STREAM, new ArrayList<>(Arrays.asList(u))); }
  /** The process is gone: nothing held in memory survives, files do. */
  static void stopped() { MainActivity.inbox = null; MainActivity.live = null; }
  /** Lets the folder thread and everything it posted finish. */
  static void settle() throws Exception { for (int i = 0; i < 3; i++) { MainActivity.io.submit(() -> { }).get(20, TimeUnit.SECONDS); shadowOf(Looper.getMainLooper()).idle(); } }
  static void until(Callable<Boolean> c) throws Exception { long t = System.nanoTime(); while (!c.call()) { if (System.nanoTime() - t > 20e9) throw new AssertionError("timed out"); shadowOf(Looper.getMainLooper()).idle(); Thread.sleep(2); } }
  List<String> names() throws Exception { JSONArray j = new JSONArray(a.bridge.pending()); List<String> L = new ArrayList<>(); for (int i = 0; i < j.length(); i++) L.add(j.getJSONObject(i).getString("name")); return L; }
  int id(int i) throws Exception { return new JSONArray(a.bridge.pending()).getJSONObject(i).getInt("id"); }
  void waiting(int n) throws Exception { until(() -> MainActivity.inbox.size() == n); }
  static File[] onDisk() { return RuntimeEnvironment.getApplication().getNoBackupFilesDir().toPath().resolve("inbox").toFile().listFiles(); }
  WebResourceResponse get(String url, boolean page) {
    return shadowOf(a.web).getWebViewClient().shouldInterceptRequest(a.web, new WebResourceRequest() {
      @Override public Uri getUrl() { return Uri.parse(url); } @Override public boolean isForMainFrame() { return page; } @Override public boolean isRedirect() { return false; } @Override public boolean hasGesture() { return false; } @Override public String getMethod() { return "GET"; } @Override public Map<String, String> getRequestHeaders() { return Collections.emptyMap(); }
    });
  }
  /** What fetch() gives the page: the body, or null for a 404. */
  String fetch(String path) throws Exception { WebResourceResponse r = get("https://appassets.androidplatform.net" + path, false); try (InputStream i = r.getData()) { String s = new String(i.readAllBytes(), StandardCharsets.UTF_8); return r.getStatusCode() == 200 ? s : null; } }
  /** Does what app.js does: reads all that is waiting and reports each as done. */
  List<String> pull() throws Exception { List<String> L = new ArrayList<>(); JSONArray j = new JSONArray(a.bridge.pending()); for (int i = 0; i < j.length(); i++) { int id = j.getJSONObject(i).getInt("id"); assertNotNull(fetch("/inbox/" + id)); L.add(j.getJSONObject(i).getString("name")); a.bridge.done(id); } return L; }

  // ---- being offered by yukiyama's "open with"
  boolean offered(Intent i) { for (ResolveInfo r : RuntimeEnvironment.getApplication().getPackageManager().queryIntentActivities(i, PackageManager.MATCH_DEFAULT_ONLY)) if (r.activityInfo.name.equals("app.yukirecap.MainActivity")) return true; return false; }
  static Intent view(String uri, String type) { return new Intent(Intent.ACTION_VIEW).setDataAndType(Uri.parse(uri), type); }
  @Test public void offeredForTracks() {
    String no = "content://p/document/123", gpx = "content://jp.co.kdl.yukiyama.provider/cache/" + FILE;
    for (String t : new String[]{GPX, "application/gpx", "text/xml", "application/xml", "text/plain", "application/octet-stream", "application/zip", "*/*"}) assertTrue(t, offered(view(no, t)));
    for (String t : new String[]{"application/x-something", "application/vnd.gpx", "image/png", null}) assertTrue("path with type " + t, offered(view(gpx, t)));
    // FileProvider roots often spell out the whole path, package name included
    for (String p : new String[]{"/root/data/user/0/jp.co.kdl.yukiyama/files/", "/external_files/Android/data/jp.co.kdl.yukiyama/cache/1.2/"}) for (String t : new String[]{"application/x-something", null}) assertTrue(p, offered(view("content://p" + p + FILE, t)));
    // only the patterns are tried here: Robolectric reads the manifest with Android's old parser, which skips pathSuffix
    assertTrue(offered(new Intent(Intent.ACTION_SEND).setType(GPX))); assertTrue(offered(new Intent(Intent.ACTION_SEND_MULTIPLE).setType("application/octet-stream"))); assertTrue(offered(view(gpx, GPX).addCategory(Intent.CATEGORY_BROWSABLE)));
  }
  @Test public void notOfferedForOtherThings() {
    assertFalse(offered(view("content://p/a.pdf", "application/pdf"))); assertFalse(offered(view("content://p/document/123", "application/pdf"))); assertFalse(offered(view("content://p/a.jpg", "image/jpeg")));
    assertFalse(offered(view("content://p/a.b.c.pdf", null))); assertFalse(offered(view("https://example.com/a.gpx", null))); assertFalse(offered(view("https://example.com/a.gpx", GPX)));
  }

  // ---- files coming in
  @Test public void fileIsCopiedBeforeTheGrantEnds() throws Exception {
    start(view(Yukiyama.add(FILE))); waiting(1); until(() -> shadowOf(a.web).getLastEvaluatedJavascript() != null); assertEquals("window.nativeInbox&&nativeInbox()", shadowOf(a.web).getLastEvaluatedJavascript());
    Yukiyama.granted = false; assertEquals(Arrays.asList(FILE), names()); int id = id(0); assertEquals("<gpx>" + FILE, fetch("/inbox/" + id));
    a.bridge.done(id); assertEquals(0, names().size()); assertEquals(0, onDisk().length); assertNull(fetch("/inbox/" + id));
  }
  @Test public void manyAtOnce() throws Exception {
    Uri[] u = new Uri[13]; for (int i = 0; i < 12; i++) u[i] = Yukiyama.add("day" + (10 + i) + ".gpx"); u[12] = u[3]; // one of them twice
    start(send(u)); waiting(12); assertEquals(12, pull().size()); assertEquals(12, Yukiyama.opened); settle(); assertEquals(0, MainActivity.inbox.size());
  }
  @Test public void fileInAnUnusualPlace() throws Exception {
    ClipData c = ClipData.newRawUri("", Yukiyama.add("clip.gpx")), thumb = ClipData.newRawUri("", Yukiyama.add("thumb.png")); Intent both = send(Yukiyama.add("right.gpx")); both.setClipData(thumb); Intent clip = new Intent(Intent.ACTION_SEND).setType(GPX); clip.setClipData(c);
    start(new Intent(Intent.ACTION_SEND).setDataAndType(Yukiyama.add("data.gpx"), GPX)); waiting(1); con.newIntent(clip); waiting(2); con.newIntent(new Intent(Intent.ACTION_VIEW).putExtra(Intent.EXTRA_STREAM, Yukiyama.add("extra.gpx"))); waiting(3); con.newIntent(new Intent(Intent.ACTION_SEND).putParcelableArrayListExtra(Intent.EXTRA_STREAM, new ArrayList<>(Arrays.asList(Yukiyama.add("list.gpx"))))); waiting(4);
    con.newIntent(both); waiting(5); assertEquals("and not the preview picture", Arrays.asList("data.gpx", "clip.gpx", "extra.gpx", "list.gpx", "right.gpx"), names());
  }
  @Test public void newFileWhilePageIsStillLoading() throws Exception {
    start(main()); con.pause().newIntent(view(Yukiyama.add("a.gpx"))).resume(); con.pause().newIntent(send(Yukiyama.add("b.gpx"))).resume(); waiting(2); assertEquals(new HashSet<>(Arrays.asList("a.gpx", "b.gpx")), new HashSet<>(pull()));
  }
  @Test public void sameIntentAgain() throws Exception {
    Intent i = view(Yukiyama.add(FILE)); start(i); waiting(1); pull();
    con.recreate(); a = con.get(); settle(); assertEquals("rebuilt, for example for a new language", 0, MainActivity.inbox.size());
    con.pause().stop().destroy(); settle(); stopped(); start(new Intent(i).addFlags(Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY)); settle(); Thread.sleep(50); assertEquals("reopened from Recents", 0, MainActivity.inbox.size()); assertEquals(1, Yukiyama.opened);
    con.pause().newIntent(view(Yukiyama.uri(FILE))).resume(); waiting(1); // but the user may well send the same file twice
  }
  @Test public void nextDayAfterTheAppWasKilledInTheBackground() throws Exception {
    Yukiyama.add("day1.gpx"); con = Robolectric.buildActivity(MainActivity.class, view(Yukiyama.uri("day1.gpx"))); a = con.create(new Bundle()).start().newIntent(view(Yukiyama.add("day2.gpx"))).resume().visible().get(); // the system brings the old intent and the saved state back, then the new intent
    waiting(1); settle(); assertEquals(Arrays.asList("day2.gpx"), names()); assertFalse(folder(0));
  }
  @Test public void leftoversAfterRestart() throws Exception {
    start(send(Yukiyama.add("a.gpx"), Yukiyama.add("b.gpx"))); waiting(2); int last = id(1); con.pause().stop().destroy(); settle();
    File dir = onDisk()[0].getParentFile(); assertTrue(new File(dir, "part123.tmp").createNewFile()); assertTrue(new File(dir, "junk").createNewFile()); stopped(); Yukiyama.granted = false;
    start(main()); assertEquals(Arrays.asList("a.gpx", "b.gpx"), names()); assertEquals(2, onDisk().length); Yukiyama.granted = true;
    con.pause().newIntent(view(Yukiyama.add("c.gpx"))).resume(); waiting(3); assertEquals("ids are not reused", last + 1, id(2)); assertEquals("<gpx>a.gpx", fetch("/inbox/" + id(0)));
  }
  @Test public void fileThatKillsThePageIsGivenUp() throws Exception {
    start(view(Yukiyama.add(FILE))); waiting(1); int id = id(0);
    for (int i = 0; i < 2; i++) { assertNotNull(fetch("/inbox/" + id)); con.pause().stop().destroy(); settle(); stopped(); start(main()); }
    assertNull(fetch("/inbox/" + id)); assertEquals("still listed, so that the page can name it", Arrays.asList(FILE), names()); a.bridge.done(id); assertEquals(0, onDisk().length);
  }
  @Test public void oneBadFileDoesNotTakeTheOthersWithIt() throws Exception {
    Uri[] u = new Uri[9]; for (int i = 0; i < 9; i++) u[i] = Yukiyama.add(i + ".gpx"); start(send(u)); waiting(9); List<String> good = new ArrayList<>(), bad = new ArrayList<>();
    for (int run = 0; run < 4; run++) {
      page: for (JSONArray j; (j = new JSONArray(a.bridge.pending())).length() > 0; ) { // app.js reads a whole batch and then takes it apart; 5.gpx kills the page
        String[] body = new String[j.length()]; for (int i = 0; i < body.length; i++) body[i] = fetch("/inbox/" + j.getJSONObject(i).getInt("id"));
        for (String b : body) if (b != null && b.endsWith("5.gpx")) break page;
        for (int i = 0; i < body.length; i++) { (body[i] == null ? bad : good).add(j.getJSONObject(i).getString("name")); a.bridge.done(j.getJSONObject(i).getInt("id")); }
      }
      con.pause().stop().destroy(); settle(); stopped(); start(main());
    }
    assertEquals(Arrays.asList("5.gpx"), bad); assertEquals(8, good.size()); assertEquals(0, onDisk().length);
  }
  boolean folder(int i) throws Exception { return new JSONArray(a.bridge.pending()).getJSONObject(i).getBoolean("folder"); }
  @Test public void tellsWhatWasJustSentFromTheRest() throws Exception {
    start(view(Yukiyama.add(FILE))); waiting(1); assertFalse("sent by an app the page may return to", folder(0)); con.pause().stop().destroy(); settle(); stopped();
    start(main()); assertTrue("left over from last time: opened from the launcher, so stay", folder(0)); pull(); Folder.files.put("a.gpx", 1L); pick(Folder.SKI); settle(); assertTrue(folder(0));
  }
  @Test public void unreadableFilesAreNamed() throws Exception {
    Yukiyama.names.put("huge", "huge.zip"); Yukiyama.names.put("crash", "crash.gpx"); Yukiyama.names.put("gone", "gone.gpx"); Yukiyama.add("empty", "empty.gpx", new byte[0]);
    start(send(Yukiyama.uri("huge"), Yukiyama.uri("crash"), Yukiyama.uri("gone"), Yukiyama.uri("empty"), Yukiyama.add("good.gpx"))); waiting(5);
    assertEquals(Arrays.asList("huge.zip", "crash.gpx", "gone.gpx", "empty.gpx", "good.gpx"), names()); for (int i = 0; i < 4; i++) assertNull(fetch("/inbox/" + id(i))); assertEquals("<gpx>good.gpx", fetch("/inbox/" + id(4)));
    for (File f : onDisk()) assertTrue("nothing is left of the broken copies", f.length() < 100);
  }
  @Test public void hostileIntents() throws Exception {
    File own = new File(RuntimeEnvironment.getApplication().getDataDir(), "shared_prefs/app.xml"); own.getParentFile().mkdirs(); java.nio.file.Files.write(own.toPath(), "secret".getBytes());
    start(view(Uri.fromFile(own))); Bundle strings = new Bundle(), odd = new Bundle(); strings.putStringArrayList(Intent.EXTRA_STREAM, new ArrayList<>(Arrays.asList("content://x/1", null))); odd.putString(Intent.EXTRA_STREAM, "content://x/1");
    for (Intent i : new Intent[]{new Intent(Intent.ACTION_VIEW), new Intent(Intent.ACTION_SEND), new Intent(), send(Uri.fromFile(own)), send((Uri) null), view(Uri.parse("android.resource://app.yukirecap/raw/x")), view(Uri.parse("https://example.com/a.gpx")), new Intent(Intent.ACTION_SEND_MULTIPLE).putExtras(strings), new Intent(Intent.ACTION_SEND).putExtras(odd), send(Uri.fromFile(own), null, Uri.parse("file:///etc/hosts"))}) con.newIntent(i);
    settle(); Thread.sleep(50); assertEquals(0, MainActivity.inbox.size());
    Yukiyama.add("evil", "../../shared_prefs/app.xml", "overwritten".getBytes()); con.newIntent(send(Uri.parse("content://app.yukirecap/shared_prefs/app.xml"), Yukiyama.uri("evil"))); waiting(2);
    assertNull("this app has no provider to read itself through", fetch("/inbox/" + id(0))); assertEquals("app.xml", names().get(1)); assertEquals("secret", new String(java.nio.file.Files.readAllBytes(own.toPath())));
    for (String p : new String[]{"/inbox/", "/inbox/x", "/inbox/-1", "/inbox/99", "/inbox/../../shared_prefs/app.xml", "/../classes.dex", "/none.js"}) assertNull(p, fetch(p));
  }
  @Test public void appThatNeverAnswersHoldsUpNobody() throws Exception {
    Yukiyama.gate = new CountDownLatch(1); start(view(Yukiyama.add("slow"))); con.pause().newIntent(view(Yukiyama.add(FILE))).resume(); waiting(1); assertEquals(Arrays.asList(FILE), names()); Yukiyama.gate.countDown(); waiting(2);
  }
  @Test public void names_() {
    String[][] t = {{FILE, FILE}, {null, "shared.gpx"}, {"", "shared.gpx"}, {"  \n ", "shared.gpx"}, {"a/b\\c.gpx", "c.gpx"}, {"../..", ".."}, {"滑走 1月.gpx", "滑走 1月.gpx"}, {"a\u202Expg.gpx", "a xpg.gpx"}, {"a\0b\u2028c.zip", "a b c.zip"}};
    for (String[] x : t) assertEquals(x[1], Inbox.clean(x[0]));
    String longest = Inbox.clean("雪".repeat(5000) + ".gpx"); assertEquals(80, longest.length()); assertTrue(longest.endsWith("雪.gpx")); assertFalse(Inbox.clean("🎿".repeat(300) + "a.gpx").contains("?"));
  }
  @Test public void limits() throws Exception {
    start(main()); Inbox b = MainActivity.inbox; for (int i = 0; i < Inbox.COUNT; i++) assertTrue(b.put("雪".repeat(200) + i + ".gpx", b.copy(new ByteArrayInputStream(new byte[]{1})), true)); assertFalse(b.put("one too many", b.copy(new ByteArrayInputStream(new byte[]{1})), true)); assertEquals(Inbox.COUNT, onDisk().length);
    int n = 0; for (int k; (k = pull().size()) > 0; n += k) assertTrue(k <= Inbox.BATCH); assertEquals("the page gets all of them, a batch at a time", Inbox.COUNT, n);
    for (int i = 0; i < 3; i++) { File f = File.createTempFile("part", null, onDisk0()); try (RandomAccessFile r = new RandomAccessFile(f, "rw")) { r.setLength(50L << 20); } assertTrue(b.put(i + ".gpx", f, true)); } assertEquals("three of 50 MB are too much to hold at once", 1, b.list().length());
  }
  static File onDisk0() { return new File(RuntimeEnvironment.getApplication().getNoBackupFilesDir(), "inbox"); }

  // ---- watched folder
  void pick(Uri tree) { a.bridge.folder(); shadowOf(Looper.getMainLooper()).idle(); con.pause(); Intent asked = shadowOf(a).getNextStartedActivityForResult().intent; assertEquals(Intent.ACTION_OPEN_DOCUMENT_TREE, asked.getAction()); shadowOf(a).receiveResult(asked, Activity.RESULT_OK, new Intent().setData(tree)); con.resume(); }
  @Test public void folderOfHundreds() throws Exception {
    for (int i = 0; i < 230; i++) Folder.files.put("yukiyama_20260101_" + (100000 + i) + ".gpx", 1000L + i);
    String[] odd = {"yukiyama_20261222_123730.gpx (1)", "yukiyama_20261222_123731.gpx.xml", "yukiyama_20261222_123732.gpx.xml (2)", "yukiyama_20261222_123733.gpx(1).xml", "yukiyama_20261222_123734.txt", "yukiyama_20261222_123735", "Tour.GPX", "season.zip", "track_1.gpx.bin"}; for (String n : odd) Folder.files.put(n, 5L);
    for (String n : new String[]{"photo.jpg", "yukiyama_20261222_123730.png", "a.gpx.crdownload", "notes.txt", "gpx", "backup.json", "x.gpx.part"}) Folder.files.put(n, 5L);
    start(main()); assertFalse(a.bridge.hasFolder()); pick(Folder.SKI); assertTrue(a.bridge.hasFolder()); Set<String> got = new HashSet<>(); int n = 0;
    for (int rounds = 0; rounds < 9; rounds++) { settle(); assertTrue(MainActivity.inbox.size() <= Inbox.BATCH); List<String> L = pull(); n += L.size(); got.addAll(L); }
    assertEquals(239, n); assertEquals(239, got.size()); assertTrue(got.containsAll(Arrays.asList(odd))); assertEquals(239, Folder.opened);
    con.pause().resume(); settle(); assertEquals("nothing new", 0, MainActivity.inbox.size()); con.pause().stop().destroy(); settle(); stopped(); start(main()); settle(); assertEquals("nor after a restart", 0, MainActivity.inbox.size());
    Folder.files.put("Tour.GPX", 6L); Folder.files.put("new.gpx", 7L); con.pause().resume(); settle(); assertEquals(Arrays.asList("Tour.GPX", "new.gpx"), pull());
  }
  @Test public void folderTakenBackIsForgotten() throws Exception {
    Folder.files.put("a.gpx", 1L); start(main()); pick(Folder.SKI); settle(); assertEquals(1, pull().size()); Folder.there = false; con.pause().resume(); settle(); assertTrue("a missing folder may come back", a.bridge.hasFolder());
    Folder.there = true; Folder.granted = false; con.pause().resume(); settle(); assertFalse(a.bridge.hasFolder()); assertEquals(0, a.getContentResolver().getPersistedUriPermissions().size()); assertEquals(0, MainActivity.inbox.size());
  }
  @Test public void folderChangedAndForgotten() throws Exception {
    Folder.files.put("a.gpx", 1L); start(main()); pick(Uri.parse("content://docs/tree/primary%3Aold")); pick(Folder.SKI); settle(); List<UriPermission> p = a.getContentResolver().getPersistedUriPermissions(); assertEquals(1, p.size()); assertEquals(Folder.SKI, p.get(0).getUri()); assertEquals(1, pull().size());
    a.leave("content://docs/tree/primary%3Aold"); assertTrue("a late answer about the old folder does not touch the new one", a.bridge.hasFolder());
    a.bridge.forget(); assertFalse(a.bridge.hasFolder()); settle(); assertEquals(0, a.getContentResolver().getPersistedUriPermissions().size()); pick(Folder.SKI); settle(); assertEquals("after a wipe it all comes in again", 1, pull().size());
  }
  @Test public void folderFilesThatCannotBeRead() throws Exception {
    Folder.files.put("locked.gpx", 1L); Folder.files.put("ok.gpx", 1L); start(main()); pick(Folder.SKI); settle(); assertEquals("passed over without a word", Arrays.asList("ok.gpx"), pull()); settle(); int n = Folder.opened; con.pause().resume(); settle(); assertEquals("and tried again", n + 1, Folder.opened);
    Folder.size = Inbox.MAX + 1; Folder.files.remove("locked.gpx"); Folder.files.put("huge.gpx", 1L); con.pause().resume(); settle(); assertEquals("too large to try", n + 1, Folder.opened); assertEquals(0, MainActivity.inbox.size());
  }

  // ---- the page and the bridge
  @Test public void servesThePageAndNothingElse() throws Exception {
    start(main()); assertEquals(MainActivity.HOME, shadowOf(a.web).getLastLoadedUrl()); String html = fetch("/index.html"); assertEquals(html, fetch("/")); WebResourceResponse r = get(MainActivity.HOME, true); assertEquals("text/html", r.getMimeType());
    String csp = r.getResponseHeaders().get("Content-Security-Policy"); assertTrue(csp.contains("script-src 'self';")); assertTrue(csp.contains("frame-src 'none'"));
    java.util.regex.Matcher m = java.util.regex.Pattern.compile("<script\\b([^>]*)>").matcher(html); int n = 0; while (m.find()) { n++; String src = m.group(1).replaceAll(".*src=\"([^\"]*)\".*", "$1"); assertNotNull("not in the APK, or an inline script, which the app blocks: " + m.group(1), fetch("/" + src)); assertEquals("text/javascript", get("https://appassets.androidplatform.net/" + src, false).getMimeType()); }
    assertTrue(n >= 4); assertFalse("inline handlers are blocked too", html.matches("(?s).*<[^>]+\\son[a-z]+=.*"));
    r = get("https://fonts.googleapis.com/css2?family=Anton", false); assertEquals("text/css", r.getMimeType()); assertEquals("https://appassets.androidplatform.net", r.getResponseHeaders().get("Access-Control-Allow-Origin"));
    m = java.util.regex.Pattern.compile("url\\(([^)]*)\\)").matcher(new String(r.getData().readAllBytes(), "UTF-8")); n = 0; while (m.find()) { n++; WebResourceResponse f = get(m.group(1), false); assertEquals("font/woff2", f.getMimeType()); assertTrue(f.getData().readAllBytes().length > 9000); }
    assertEquals(5, n); assertEquals("nothing goes out", 404, get("https://fonts.gstatic.com/a.woff2", false).getStatusCode());
    String[] asked = a.getPackageManager().getPackageInfo(a.getPackageName(), android.content.pm.PackageManager.GET_PERMISSIONS).requestedPermissions; assertTrue("no permissions at all", asked == null || asked.length == 0); assertEquals("no other site can take the page's place", 404, get("https://example.com/", true).getStatusCode());
    WebSettings s = a.web.getSettings(); assertFalse(s.getAllowFileAccess()); assertFalse(s.getAllowContentAccess()); assertTrue(s.getDomStorageEnabled());
  }
  @Test public void linksOpenInTheBrowser() {
    start(main()); WebViewClient c = shadowOf(a.web).getWebViewClient(); assertFalse(c.shouldOverrideUrlLoading(a.web, req(MainActivity.HOME, true)));
    assertTrue(c.shouldOverrideUrlLoading(a.web, req("https://example.com/", true))); shadowOf(Looper.getMainLooper()).idle(); Intent i = shadowOf(a).getNextStartedActivity(); assertEquals(Intent.ACTION_VIEW, i.getAction()); assertEquals("https://example.com/", i.getDataString());
    for (String u : new String[]{"intent://x#Intent;package=other;end", "file:///sdcard/a", "content://media/1", "javascript:1"}) assertTrue(c.shouldOverrideUrlLoading(a.web, req(u, true))); assertTrue(c.shouldOverrideUrlLoading(a.web, req("https://example.com/frame", false))); shadowOf(Looper.getMainLooper()).idle(); assertNull(shadowOf(a).getNextStartedActivity());
  }
  static WebResourceRequest req(String url, boolean page) { return new WebResourceRequest() { @Override public Uri getUrl() { return Uri.parse(url); } @Override public boolean isForMainFrame() { return page; } @Override public boolean isRedirect() { return false; } @Override public boolean hasGesture() { return true; } @Override public String getMethod() { return "GET"; } @Override public Map<String, String> getRequestHeaders() { return Collections.emptyMap(); } }; }
  @Test public void pickedFiles() throws Exception {
    start(main()); Uri[][] got = new Uri[1][]; int[] calls = {0}; ValueCallback<Uri[]> cb = v -> { got[0] = v; calls[0]++; }; WebChromeClient w = shadowOf(a.web).getWebChromeClient(); Uri one = Yukiyama.add("1.gpx"), two = Yukiyama.add("2.gpx");
    Intent both = new Intent(); ClipData c = ClipData.newRawUri("", one); c.addItem(new ClipData.Item(two)); both.setClipData(c);
    assertTrue(w.onShowFileChooser(a.web, cb, null)); Intent asked = shadowOf(a).getNextStartedActivityForResult().intent; shadowOf(a).receiveResult(asked, Activity.RESULT_OK, both); assertArrayEquals(new Uri[]{one, two}, got[0]);
    assertTrue(w.onShowFileChooser(a.web, cb, null)); shadowOf(a).receiveResult(shadowOf(a).getNextStartedActivityForResult().intent, Activity.RESULT_CANCELED, null); assertNull(got[0]); assertEquals(2, calls[0]);
    a.onActivityResult(MainActivity.PICK, Activity.RESULT_OK, both); waiting(2); assertEquals("the app was closed while the picker was open", 2, pull().size());
  }
  @Test public void smallCalls() throws Exception {
    start(main()); assertEquals("1.2.1", a.bridge.version()); a.bridge.toast("雪"); shadowOf(Looper.getMainLooper()).idle(); assertEquals("雪", ShadowToast.getTextOfLatestToast());
    assertFalse(a.bridge.yukiyama()); String y = "jp.co.kdl.yukiyama"; ComponentName m = new ComponentName(y, y + ".Main"); ShadowPackageManager pm = shadowOf(a.getPackageManager()); pm.addActivityIfNotPresent(m); IntentFilter f = new IntentFilter(Intent.ACTION_MAIN); f.addCategory(Intent.CATEGORY_LAUNCHER); pm.addIntentFilterForActivity(m, f);
    assertTrue(a.bridge.yukiyama()); shadowOf(Looper.getMainLooper()).idle(); assertEquals(m, shadowOf(a).getNextStartedActivity().getComponent());
    String x = new String(java.nio.file.Files.readAllBytes(Paths.get("android/AndroidManifest.xml"))); assertTrue("Android 11 hides the app without this", x.contains("<queries><package android:name=\"" + y + "\"/></queries>"));
  }
  public static class Watched extends MainActivity { int back; @Override public boolean moveTaskToBack(boolean root) { assertTrue(root); back++; return true; } }
  @Test public void backKeepsTheAppAlive() {
    ActivityController<Watched> w = Robolectric.buildActivity(Watched.class, main()); con = w; a = w.setup().get(); a.bridge.back(); shadowOf(Looper.getMainLooper()).idle(); assertEquals(1, w.get().back); a.onBackPressed(); assertEquals(2, w.get().back); assertFalse(a.isFinishing());
  }
  @Test public void pageProcessDies() throws Exception {
    start(view(Yukiyama.add(FILE))); waiting(1); WebViewClient c = shadowOf(a.web).getWebViewClient(); SystemClock.setCurrentTimeMillis(SystemClock.uptimeMillis() + 30000); MainActivity first = a;
    assertTrue(c.onRenderProcessGone(a.web, null)); shadowOf(Looper.getMainLooper()).idle(); a = MainActivity.live; assertNotNull(a); assertFalse(first.isFinishing()); assertEquals("the file is still there", Arrays.asList(FILE), names());
  }
  @Test public void pageProcessDiesAtOnceOrInTheBackground() throws Exception {
    start(main()); shadowOf(a.web).getWebViewClient().onRenderProcessGone(a.web, null); assertTrue("no endless loop", a.isFinishing()); after();
    start(main()); con.pause().stop(); shadowOf(a.web).getWebViewClient().onRenderProcessGone(a.web, null); assertFalse(a.isFinishing()); MainActivity first = a; con.start(); shadowOf(Looper.getMainLooper()).idle(); assertNotSame("rebuilt when it is looked at again", first, MainActivity.live); 
  }

  // ---- saving and sharing
  static String b64(byte[] b) { return android.util.Base64.encodeToString(b, android.util.Base64.NO_WRAP); }
  static byte[] picture(int i) { byte[] b = new byte[1500000 + i]; new Random(i).nextBytes(b); return b; }
  boolean put(String name, String type, boolean first, byte[] b) { if (!a.bridge.begin(name, type, first)) return false; for (int o = 0; o < b.length; o += 786432) if (!a.bridge.chunk(b64(Arrays.copyOfRange(b, o, Math.min(b.length, o + 786432))))) return false; return a.bridge.end(); }
  @Test public void savesAndSharesTwelvePictures() throws Exception {
    start(main()); for (int i = 0; i < 12; i++) assertTrue(put("card-" + i + ".png", "image/png", i == 0, picture(i))); assertEquals(12, Media.rows.size()); int k = 0;
    for (Media.Row r : Media.rows.values()) { assertEquals("/external/images/media", r.table); assertEquals("Pictures/YukiRecap", r.v.getAsString("relative_path")); assertEquals("card-" + k + ".png", r.v.getAsString("_display_name")); assertEquals("image/png", r.v.getAsString("mime_type")); assertEquals(0, (int) r.v.getAsInteger("is_pending")); assertArrayEquals(picture(k++), r.bytes()); }
    a.bridge.share(); shadowOf(Looper.getMainLooper()).idle(); Intent c = shadowOf(a).getNextStartedActivity(), s = c.getParcelableExtra(Intent.EXTRA_INTENT); assertEquals(Intent.ACTION_CHOOSER, c.getAction()); assertEquals(Intent.ACTION_SEND_MULTIPLE, s.getAction()); assertEquals("image/*", s.getType()); assertEquals("not offered to itself", a.getComponentName(), c.getParcelableArrayExtra(Intent.EXTRA_EXCLUDE_COMPONENTS)[0]);
    assertEquals(12, s.getParcelableArrayListExtra(Intent.EXTRA_STREAM).size()); for (Intent i : new Intent[]{c, s}) { assertEquals(12, i.getClipData().getItemCount()); assertTrue(i.getClipData().getDescription().hasMimeType("image/*")); assertTrue((i.getFlags() & Intent.FLAG_GRANT_READ_URI_PERMISSION) != 0); }
    assertTrue(put("film.mp4", "video/mp4", true, picture(99))); assertEquals(13, Media.rows.size()); a.bridge.share(); shadowOf(Looper.getMainLooper()).idle(); s = shadowOf(a).getNextStartedActivity().getParcelableExtra(Intent.EXTRA_INTENT); assertEquals(Intent.ACTION_SEND, s.getAction()); assertEquals("video/*", s.getType()); assertTrue(s.getParcelableExtra(Intent.EXTRA_STREAM).toString().startsWith("content://media/external/video/media/"));
  }
  @Test public void failedSaveLeavesNothingBehind() throws Exception {
    start(main()); byte[] b = {1, 2, 3}; assertTrue(put("old.png", "image/png", true, b));
    assertTrue(put("1.png", "image/png", true, b)); Media.failWriteAt = 3; assertFalse("disk full", put("2.png", "image/png", false, b)); assertEquals("only the earlier set is left", 1, Media.rows.size()); assertFalse(a.bridge.end()); a.bridge.share(); shadowOf(Looper.getMainLooper()).idle(); assertNull(shadowOf(a).getNextStartedActivity());
    Media.failInsertAt = 4; assertFalse(put("1.png", "image/png", true, b)); Media.failPublish = true; assertFalse(put("1.png", "image/png", true, b)); Media.failPublish = false; assertEquals(1, Media.rows.size()); assertFalse(a.bridge.chunk("AAAA")); assertTrue(put("1.png", "image/png", true, b)); assertEquals(2, Media.rows.size());
  }
  @Test public void halfWrittenFilesAreRemoved() throws Exception {
    start(main()); assertTrue(a.bridge.begin("1.png", "image/png", true)); assertTrue(a.bridge.begin("2.png", "image/png", true)); assertEquals("the page gave up on the first", 1, Media.rows.size()); con.pause().stop().destroy(); assertEquals("closed in the middle", 0, Media.rows.size()); settle(); stopped();
    ContentResolver r = RuntimeEnvironment.getApplication().getContentResolver(); ContentValues v = new ContentValues(); v.put("is_pending", 1); for (String t : new String[]{"images", "video", "downloads"}) { r.insert(Uri.parse("content://media/external/" + (t.equals("downloads") ? t : t + "/media")), v); } v.put("is_pending", 0); r.insert(Uri.parse("content://media/external/images/media"), v); for (Media.Row x : Media.rows.values()) x.v.put("date_added", 1L);
    start(main()); settle(); assertEquals("the process was killed in the middle", 1, Media.rows.size());
  }
  @Test public void savesTheBackupFile() throws Exception {
    start(main()); String json = "{\"resort\":\"蔵王温泉\"}"; assertTrue(a.bridge.saveFile("yuki-recap.json", "application/json", json)); Media.Row r = Media.rows.values().iterator().next(); assertEquals("/external/downloads", r.table); assertEquals("Download/YukiRecap", r.v.getAsString("relative_path")); assertEquals(0, (int) r.v.getAsInteger("is_pending")); assertEquals(json, new String(r.bytes(), StandardCharsets.UTF_8));
    assertTrue(a.bridge.begin("1.png", "image/png", true)); Media.failWriteAt = 3; assertFalse(a.bridge.saveFile("b.json", "application/json", json)); Media.failWriteAt = -1; assertTrue("does not disturb a running export", a.bridge.chunk("AAAA") && a.bridge.end()); assertEquals(2, Media.rows.size()); assertFalse(a.bridge.saveFile("b.json", "application/json", null));
  }

  // ---- looks
  int attr(int id) { TypedArray t = a.obtainStyledAttributes(new int[]{id}); try { return t.getInt(0, -1); } finally { t.recycle(); } }
  @Test public void blueFromTheFirstFrame() {
    start(main()); int blue = 0xFF1F5D8A; assertEquals(blue, ((ColorDrawable) a.getWindow().getDecorView().getBackground()).getColor()); assertEquals(blue, shadowOf(a.web).getBackgroundColor()); assertEquals(0, attr(android.R.attr.windowLightStatusBar)); assertNotEquals(0, attr(android.R.attr.isLightTheme)); if (Build.VERSION.SDK_INT >= 31) assertEquals(blue, attr(android.R.attr.windowSplashScreenBackground));
  }
  @Test @Config(qualifiers = "night") public void darkThemeReachesThePage() { start(main()); assertEquals(0, attr(android.R.attr.isLightTheme)); assertEquals(0, attr(android.R.attr.windowLightStatusBar)); assertEquals(0xFF1F5D8A, ((ColorDrawable) a.getWindow().getDecorView().getBackground()).getColor()); }
  @Test @Config(sdk = {35, 36}) public void staysClearOfBarsAndKeyboard() {
    start(main()); View box = (View) a.web.getParent(); WindowInsets.Builder b = new WindowInsets.Builder().setInsets(WindowInsets.Type.statusBars(), Insets.of(0, 24, 0, 0)).setInsets(WindowInsets.Type.navigationBars(), Insets.of(0, 0, 0, 48));
    box.dispatchApplyWindowInsets(b.build()); assertEquals("24 48", box.getPaddingTop() + " " + box.getPaddingBottom()); box.dispatchApplyWindowInsets(b.setInsets(WindowInsets.Type.ime(), Insets.of(0, 0, 0, 700)).build()); assertEquals("24 700", box.getPaddingTop() + " " + box.getPaddingBottom());
  }
  @Test @Config(sdk = 35) @GraphicsMode(GraphicsMode.Mode.NATIVE) public void iconFitsTheSafeCircle() throws Exception {
    start(main()); AdaptiveIconDrawable d = (AdaptiveIconDrawable) a.getDrawable(a.getResources().getIdentifier("icon", "mipmap", "app.yukirecap")); int n = 432; String out = System.getenv("ICON");
    for (Drawable x : new Drawable[]{d.getForeground(), d.getMonochrome()}) {
      Bitmap b = Bitmap.createBitmap(n, n, Bitmap.Config.ARGB_8888); x.setBounds(0, 0, n, n); x.draw(new Canvas(b)); double far = 0; int seen = 0; for (int i = 0; i < n * n; i++) if (Color.alpha(b.getPixel(i % n, i / n)) > 40) { seen++; far = Math.max(far, Math.hypot(i % n + .5 - n / 2., i / n + .5 - n / 2.)); }
      assertTrue("empty", seen > n * n / 20); assertTrue("reaches " + far * 108 / n + " dp from the middle, 33 are safe", far * 108 / n <= 33);
    }
    if (out != null) { // round, square and themed side by side, to look at
      Bitmap all = Bitmap.createBitmap(3 * n, n, Bitmap.Config.ARGB_8888); Canvas c = new Canvas(all); c.drawColor(0xFFE8E8E8); Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); float r = n / 3f;
      for (int k = 0; k < 3; k++) { c.save(); c.translate(k * n, 0); android.graphics.Path m = new android.graphics.Path(); if (k == 1) m.addRoundRect(n / 6f, n / 6f, n * 5 / 6f, n * 5 / 6f, r / 2, r / 2, android.graphics.Path.Direction.CW); else m.addCircle(n / 2f, n / 2f, r, android.graphics.Path.Direction.CW); c.clipPath(m); c.drawColor(k == 2 ? 0xFFD3E3FD : 0xFF1F5D8A); Drawable x = k == 2 ? d.getMonochrome() : d.getForeground(); if (k == 2) x.setTint(0xFF0842A0); x.draw(c); c.restore(); }
      try (OutputStream o = new FileOutputStream(out)) { all.compress(Bitmap.CompressFormat.PNG, 100, o); }
    }
  }

  public static void main(String[] x) {
    JUnitCore j = new JUnitCore(); String only = System.getenv("ONLY"); j.addListener(new RunListener() {
      boolean bad; @Override public void testStarted(Description d) { bad = false; } @Override public void testFailure(Failure f) { bad = true; System.out.println("FAIL " + f.getDescription().getMethodName() + "\n" + f.getTrace().lines().filter(l -> !l.startsWith("\tat ") || l.contains("yukirecap")).limit(12).collect(java.util.stream.Collectors.joining("\n"))); }
      @Override public void testFinished(Description d) { if (!bad) System.out.println("ok   " + d.getMethodName()); }
    });
    Result r = only == null ? j.run(AppTest.class) : j.run(Request.aClass(AppTest.class).filterWith(new org.junit.runner.manipulation.Filter() { @Override public boolean shouldRun(Description d) { return d.isSuite() || d.getMethodName().matches(only + "(\\[.*)?"); } @Override public String describe() { return only; } })); System.out.println(r.getRunCount() + " tests, " + r.getFailureCount() + " failed, " + r.getRunTime() / 1000 + " s"); System.exit(r.wasSuccessful() ? 0 : 1);
  }
}
