const ROOT_FOLDER_ID = "1g91kHJIkdaYFfKFzjd_pC6JZxlqnbRGM"; // Minh-chung-danh-gia-vien-chuc
const DB_FILE_NAME = "kpi_cloud_db.json";

function getOrCreateFolder(parent, name) {
  const it = parent.getFoldersByName(name);
  if (it.hasNext()) return it.next();
  return parent.createFolder(name);
}

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || "pull";
  if (action === "pull") {
    const root = DriveApp.getFolderById(ROOT_FOLDER_ID);
    const files = root.getFilesByName(DB_FILE_NAME);
    if (!files.hasNext()) {
      return jsonOut({ ok: true, payload: null });
    }
    const content = files.next().getBlob().getDataAsString("UTF-8");
    return jsonOut({ ok: true, payload: JSON.parse(content) });
  }
  return jsonOut({ ok: false, error: "Unsupported action" });
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const root = DriveApp.getFolderById(ROOT_FOLDER_ID);

    if (body.action === "push") {
      const files = root.getFilesByName(DB_FILE_NAME);
      const text = JSON.stringify(body.payload);
      if (files.hasNext()) {
        files.next().setContent(text);
      } else {
        root.createFile(DB_FILE_NAME, text, MimeType.PLAIN_TEXT);
      }
      return jsonOut({ ok: true });
    }

    if (body.action === "uploadEvidence") {
      const staffFolder = getOrCreateFolder(root, body.staffName || "Khac");
      const yearFolder = getOrCreateFolder(staffFolder, body.year || "2026-2027");
      const bytes = Utilities.base64Decode(body.base64Data || "");
      const blob = Utilities.newBlob(bytes, body.mimeType || "application/octet-stream", body.fileName || "minh_chung");
      const file = yearFolder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      return jsonOut({ ok: true, fileUrl: file.getUrl(), fileId: file.getId() });
    }

    return jsonOut({ ok: false, error: "Unknown action" });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
