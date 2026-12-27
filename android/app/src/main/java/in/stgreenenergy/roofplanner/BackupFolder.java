/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
package in.stgreenenergy.roofplanner;

import android.Manifest;
import android.content.Context;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Environment;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Arrays;
import java.util.List;

/**
 * The folder Documents/SuryaX on the phone (6.2): a copy of every plan, shared design PDF and video, in
 * Plans, PDF and Videos. It is in the phone's shared storage, so uninstalling the app leaves it and a
 * reinstall finds it again. That needs the phone's "All files access" for this app (Android 11 and later),
 * asked once; on Android 10 and earlier the storage permission.
 */
final class BackupFolder {
    static final String NAME = BuildConfig.FOLDER;   // 7.0.0: "SuryaX", or "SuryaX Test" for the app of the branch suryax-next
    private static final List<String> PARTS = Arrays.asList("Plans", "PDF", "Videos");
    private static final int MAX_TEXT = 4 * 1024 * 1024;

    private BackupFolder() {
    }

    static File root() {
        return new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOCUMENTS), NAME);
    }

    /** May the app read and write the folder now? */
    static boolean allowed(Context context) {
        if (!Environment.MEDIA_MOUNTED.equals(Environment.getExternalStorageState())) return false;
        if (Build.VERSION.SDK_INT >= 30) return Environment.isExternalStorageManager();
        return context.checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED;
    }

    /** A file name with no folder in it: letters, digits, dot, space, dash, underscore. */
    static String clean(String name) {
        String n = new File(name == null ? "" : name).getName().replaceAll("[^A-Za-z0-9._ -]", "_").trim();
        while (n.startsWith(".")) n = n.substring(1);
        if (n.length() > 120) n = n.substring(n.length() - 120);
        return n.isEmpty() ? "file" : n;
    }

    /** The folder of one part (Plans, PDF or Videos), made when missing; null for any other name. */
    static File part(String part) {
        if (!PARTS.contains(part)) return null;
        File dir = new File(root(), part);
        if (!dir.isDirectory() && !dir.mkdirs()) return null;
        return dir;
    }

    static boolean write(String part, String name, byte[] bytes) {
        File dir = part(part);
        if (dir == null || bytes == null) return false;
        File target = new File(dir, clean(name)), temp = new File(dir, "." + clean(name) + ".part");
        try {
            OutputStream out = new FileOutputStream(temp);
            try {
                out.write(bytes);
            } finally {
                out.close();
            }
            if (target.exists() && !target.delete()) return false;
            return temp.renameTo(target);
        } catch (IOException e) {
            temp.delete();
            return false;
        }
    }

    static boolean copy(File from, String part, String name) {
        File dir = part(part);
        if (dir == null || from == null || !from.isFile()) return false;
        return copyFile(from, new File(dir, clean(name)), new File(dir, "." + clean(name) + ".part"));
    }

    /** A file of one part copied out, to a place of the app's own. */
    static boolean copyOut(String part, String name, File to) {
        File dir = part(part);
        if (dir == null || to == null) return false;
        File from = new File(dir, clean(name));
        if (!from.isFile()) return false;
        return copyFile(from, to, new File(to.getParentFile(), "." + to.getName() + ".part"));
    }

    private static boolean copyFile(File from, File target, File temp) {
        try {
            InputStream in = new FileInputStream(from);
            try {
                OutputStream out = new FileOutputStream(temp);
                try {
                    byte[] buffer = new byte[65536];
                    for (int n = in.read(buffer); n > 0; n = in.read(buffer)) out.write(buffer, 0, n);
                } finally {
                    out.close();
                }
            } finally {
                in.close();
            }
            if (target.exists() && !target.delete()) return false;
            return temp.renameTo(target);
        } catch (IOException e) {
            temp.delete();
            return false;
        }
    }

    /** The files of one part, newest first: [{"name", "size", "time"}] as JSON text. */
    static String list(String part) {
        JSONArray out = new JSONArray();
        File dir = part(part);
        File[] files = dir == null ? null : dir.listFiles();
        if (files == null) return out.toString();
        Arrays.sort(files, (a, b) -> Long.compare(b.lastModified(), a.lastModified()));
        for (File f : files) {
            if (!f.isFile() || f.getName().startsWith(".")) continue;
            try {
                out.put(new JSONObject().put("name", f.getName()).put("size", f.length()).put("time", f.lastModified()));
            } catch (Exception e) {
                // a name JSON cannot carry: left out
            }
        }
        return out.toString();
    }

    /** A text file of one part (a plan), up to 4 MB; empty when it is not there. */
    static String readText(String part, String name) {
        File dir = part(part);
        if (dir == null) return "";
        File f = new File(dir, clean(name));
        if (!f.isFile() || f.length() > MAX_TEXT) return "";
        try {
            InputStream in = new FileInputStream(f);
            try {
                ByteArrayOutputStream all = new ByteArrayOutputStream();
                byte[] buffer = new byte[65536];
                for (int n = in.read(buffer); n > 0; n = in.read(buffer)) all.write(buffer, 0, n);
                return all.toString("UTF-8");
            } finally {
                in.close();
            }
        } catch (IOException e) {
            return "";
        }
    }

    static boolean delete(String part, String name) {
        File dir = part(part);
        if (dir == null) return false;
        File f = new File(dir, clean(name));
        return !f.exists() || f.delete();
    }
}
