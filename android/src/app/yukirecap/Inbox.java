package app.yukirecap;

import java.io.*;
import java.util.*;
import org.json.*;

/**
 * Files waiting for the page. They are copied here the moment they arrive, because the right to read a shared file
 * ends with the screen that received it. On disk each one is "id.times served.name", so nothing else has to be stored
 * for the next start to carry on.
 */
final class Inbox {
  static final long MAX = 80L << 20, ROOM = 500L << 20; // per file and altogether: any app can send files here
  static final int COUNT = 500, BATCH = 50;
  private final File dir; private final TreeMap<Integer, File> files = new TreeMap<>(); private final Set<Integer> sent = new HashSet<>(); private int next = 1;

  Inbox(File d) {
    dir = d; d.mkdirs(); File[] L = d.listFiles(); if (L == null) return;
    for (File f : L) {
      if (!f.getName().matches("\\d{1,9}\\.\\d\\..+")) { f.delete(); continue; } // a copy that was cut short
      int id = Integer.parseInt(part(f, 0)); files.put(id, f); next = Math.max(next, id + 1);
    }
  }
  static String part(File f, int i) { return f.getName().split("\\.", 3)[i]; }

  /** Another app chose this name, so it is only a label: no path, no control or direction marks, short enough for the file system. */
  static String clean(String n) {
    n = n == null ? "" : n.substring(Math.max(n.lastIndexOf('/'), n.lastIndexOf('\\')) + 1);
    if (n.length() > 80) n = n.substring(n.length() - 80); // the end holds the extension
    n = n.replaceAll("[\\p{C}\\p{Zl}\\p{Zp}]+", " ").trim(); return n.isEmpty() ? "shared.gpx" : n;
  }

  /** Reads a stream to the end into a file that is not listed yet. Null if it breaks off, is empty or is too large. */
  File copy(InputStream in) {
    File f = null; long left = Math.min(MAX, ROOM - bytes());
    try (InputStream i = in) {
      if (i == null) return null; f = File.createTempFile("part", null, dir);
      try (OutputStream o = new FileOutputStream(f)) { byte[] b = new byte[65536]; for (int r; (r = i.read(b)) >= 0; o.write(b, 0, r)) if ((left -= r) < 0) throw new IOException("too large"); }
      if (f.length() > 0) return f;
    } catch (Exception e) { } // the other app decides what is thrown here
    if (f != null) f.delete(); return null;
  }
  /**
   * Lists a copied file. With null, for one that could not be read, an empty entry lets the page say which one.
   * now: another app has just handed it over.
   */
  synchronized boolean put(String name, File f, boolean now) {
    File g = new File(dir, next + ".0." + clean(name));
    try { if (files.size() < COUNT && (f == null ? g.createNewFile() : f.renameTo(g))) { if (now) sent.add(next); files.put(next++, g); return true; } } catch (IOException e) { }
    if (f != null) f.delete(); return false;
  }

  /**
   * The file behind /inbox/id. One that was served twice and never finished has probably taken the page down with it;
   * it is refused from then on, or it would do so on every start.
   */
  synchronized File get(int id) throws IOException {
    File f = files.get(id); if (f == null || f.length() == 0 || part(f, 1).equals("2")) throw new FileNotFoundException();
    File g = new File(dir, id + "." + (Integer.parseInt(part(f, 1)) + 1) + "." + part(f, 2));
    if (f.renameTo(g)) files.put(id, g); return files.get(id);
  }
  /**
   * What the page should fetch next: a limited batch, since it holds all of them in memory at once. One that was served
   * before goes alone, so that if the page died over a batch, only the file that did it is given up. "folder" is false
   * for a file just sent by another app: the page may then return there by itself.
   */
  synchronized JSONArray list() throws JSONException {
    JSONArray a = new JSONArray(); long n = 0;
    for (Map.Entry<Integer, File> e : files.entrySet()) {
      File f = e.getValue(); boolean again = !part(f, 1).equals("0"); n += f.length();
      if (a.length() > 0 && (again || a.length() == BATCH || n > MAX)) break;
      a.put(new JSONObject().put("id", e.getKey()).put("name", part(f, 2)).put("folder", !sent.contains(e.getKey()))); if (again) break;
    }
    return a;
  }
  synchronized void remove(int id) { File f = files.remove(id); if (f != null) f.delete(); }
  synchronized void clear() { for (File f : files.values()) f.delete(); files.clear(); }
  synchronized int size() { return files.size(); }
  private synchronized long bytes() { long n = 0; for (File f : files.values()) n += f.length(); return n; }
}
