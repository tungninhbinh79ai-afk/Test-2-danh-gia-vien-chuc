const ROOT_FOLDER_ID = "1g91kHJIkdaYFfKFzjd_pC6JZxlqnbRGM"; // Minh-chung-danh-gia-vien-chuc
const DB_FILE_NAME = "kpi_cloud_db.json";

function getOrCreateFolder(parent, name) {
  const it = parent.getFoldersByName(name);
  if (it.hasNext()) return it.next();
  return parent.createFolder(name);
}

function readCloudDb(root) {
  const files = root.getFilesByName(DB_FILE_NAME);
  if (!files.hasNext()) return null;
  try {
    return JSON.parse(files.next().getBlob().getDataAsString("UTF-8"));
  } catch (e) {
    return null;
  }
}

function writeCloudDb(root, dbObj) {
  const files = root.getFilesByName(DB_FILE_NAME);
  const text = JSON.stringify(dbObj);
  if (files.hasNext()) {
    files.next().setContent(text);
  } else {
    root.createFile(DB_FILE_NAME, text, MimeType.PLAIN_TEXT);
  }
}

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || "pull";
  if (action === "pull") {
    const root = DriveApp.getFolderById(ROOT_FOLDER_ID);
    const db = readCloudDb(root);
    return jsonOut({ ok: true, payload: db });
  }
  return jsonOut({ ok: false, error: "Unsupported action" });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const body = JSON.parse(e.postData.contents);
    const root = DriveApp.getFolderById(ROOT_FOLDER_ID);

    if (body.action === "saveUser" && body.email) {
      let db = readCloudDb(root) || { accounts: {}, pwResetRequests: [], yearData: {} };
      if (!db.accounts) db.accounts = {};
      if (!db.yearData) db.yearData = {};

      if (body.account) {
        db.accounts[body.email] = body.account;
      }
      if (body.records) {
        Object.keys(body.records).forEach(function(y) {
          if (!db.yearData[y]) db.yearData[y] = { year: y, isTransition: y === "2026-2027", htxs25: false, staff: [], records: {} };
          if (!db.yearData[y].records) db.yearData[y].records = {};
          db.yearData[y].records[body.email] = body.records[y];
        });
      }
      if (body.assignments) {
        Object.keys(body.assignments).forEach(function(y) {
          if (!db.yearData[y]) db.yearData[y] = { year: y, isTransition: y === "2026-2027", htxs25: false, staff: [], assignments: {}, records: {} };
          if (!db.yearData[y].assignments) db.yearData[y].assignments = {};
          db.yearData[y].assignments[body.email] = body.assignments[y];
        });
      }
      writeCloudDb(root, db);
      return jsonOut({ ok: true });
    }

    if (body.action === "push" && body.payload) {
      writeCloudDb(root, body.payload);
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
  } finally {
    lock.releaseLock();
  }
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
