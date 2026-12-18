use std::env;
use std::fs;
use std::path::{Path, PathBuf};

fn clear_readonly(path: &Path) {
    let Ok(entries) = fs::read_dir(path) else {
        return;
    };
    for entry in entries.flatten() {
        let path = entry.path();
        if path.is_dir() {
            clear_readonly(&path);
            continue;
        }
        let Ok(metadata) = fs::metadata(&path) else {
            continue;
        };
        let mut permissions = metadata.permissions();
        if permissions.readonly() {
            permissions.set_readonly(false);
            let _ = fs::set_permissions(&path, permissions);
        }
    }
}

fn profile_dir() -> Option<PathBuf> {
    // OUT_DIR = <target>/<profile>/build/<package>/out
    let out = PathBuf::from(env::var_os("OUT_DIR")?);
    out.parent()?.parent()?.parent().map(Path::to_path_buf)
}

fn main() {
    // Library MRTFriends membawa atribut ReadOnly. fs::copy menyalin atribut itu,
    // lalu rebuild berikutnya gagal menimpa file tujuan dengan Access is denied.
    clear_readonly(Path::new("mrtxuno-libraries"));
    if let Some(profile) = profile_dir() {
        clear_readonly(&profile.join("mrtxuno-libraries"));
    }
    tauri_build::build()
}
