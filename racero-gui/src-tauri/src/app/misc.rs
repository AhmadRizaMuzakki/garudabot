use std::fs;

#[tauri::command]
pub fn file_write(path: String, data: Vec<u8>) -> Result<(), String> {
    fs::write(&path, data).map_err(|e| format!("Failed to write file: {}", e))
}

#[tauri::command]
pub fn file_read(path: String) -> Result<Vec<u8>, String> {
    fs::read(&path).map_err(|e| format!("Failed to read file: {}", e))
}

#[tauri::command]
pub fn app_quit(app_handle: tauri::AppHandle) {
    app_handle.exit(0);
}
