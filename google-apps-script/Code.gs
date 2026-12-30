/**
 * ============================================================================
 * HOPE'S CHRISTMAS SHOP — GOOGLE DRIVE FORMS, SHEETS & PDF AUTOMATION
 * ============================================================================
 * Connects all 3 forms on https://hopes-christmas-shop.pages.dev to dedicated
 * Google Sheets inside your "Hopes Christmas Shop" Drive folder and generates
 * a clean, branded PDF receipt in each form's "Submission PDFs" folder.
 *
 * ONE-TIME DEPLOYMENT (~30 seconds):
 * 1. Go to https://script.google.com and click "New project".
 * 2. Name the project "Hopes Christmas Shop Forms Backend".
 * 3. Replace the default Code.gs contents with this entire file and Save.
 * 4. (Optional) Select "setupSheetFormatting" from the function dropdown and
 *    click Run once to style all 3 Google Sheet headers in Forest Green.
 * 5. Click "Deploy" -> "New deployment" -> gear icon -> "Web app":
 *      - Description: Hope's Christmas Shop Form Handler
 *      - Execute as: Me (jbrown02116@gmail.com)
 *      - Who has access: Anyone
 * 6. Click "Deploy", authorize Google Drive & Sheets access, and copy the
 *    Web app URL (https://script.google.com/macros/s/.../exec).
 * 7. Paste that URL into `config.js` -> `links.googleAppsScriptUrl` (or share
 *    it with Antigravity to wire up and redeploy automatically).
 */

const CONFIG = {
  TIMEZONE: "America/Indiana/Indianapolis",
  ORG_NAME: "Hope’s Christmas Shop",
  ORG_SUBTITLE: "Boone County, Indiana · Christmas Assistance for Children Ages 0–15",
  DIRECTOR_NAME: "Kim Brown",
  CONTACT_PHONE: "765-482-1709",
  ADMIN_ADDRESS: "665 West 375 North, Lebanon, IN 46052",

  // Official circular logo in your Google Drive (embedded cleanly in every PDF)
  LOGO_FILE_ID: "1vRWhsr_0ft7CVgH_Y8v12Ww3nmVxUlEq",

  // Optional: set an email address below to also get notified on every submission
  NOTIFY_EMAIL: "", // e.g., "jbrown02116@gmail.com"

  // Exact Google Drive Folder & Spreadsheet IDs inside "Hopes Christmas Shop"
  ROOT_FOLDER_ID: "130gTrCn6dRfjFJLKLGa7eZG4yNHARg4V",

  FORMS: {
    "2027_reminder": {
      prefix: "REM",
      title: "2027 Application Reminder Signup",
      badgeText: "2027 Family Reminder",
      accentColor: "#9E1B1B",
      sheetId: "1DkbWdkA6IfMoMAbojiTNAEB8tt2v2f9VbW1UA5jwDfQ",
      pdfFolderId: "1MD5g23boAGCyvCqjH3HVCgcyYxpKyh0R",
      headers: [
        "Submitted At",
        "Submission ID",
        "Full Name",
        "Email Address",
        "Mobile Phone (SMS)",
        "Children Ages 0-15",
        "PDF Receipt",
      ],
    },
    eligibility_question: {
      prefix: "ELIG",
      title: "Eligibility Inquiry",
      badgeText: "Eligibility Question",
      accentColor: "#0B6B3A",
      sheetId: "1zMEZHpP16yUdg01_SBwBuPK-HvV9LGhh8TLvcSVzwWs",
      pdfFolderId: "1yY04oI50zFOgrGGyqVAtCnNsCiMU1XYu",
      headers: [
        "Submitted At",
        "Submission ID",
        "Full Name",
        "Phone or Email",
        "Question",
        "PDF Receipt",
      ],
    },
    volunteer: {
      prefix: "VOL",
      title: "Volunteer & Community Partner Interest",
      badgeText: "Volunteer / Partner",
      accentColor: "#0B6B3A",
      sheetId: "1nzg7NOqyiBNGVyPk_sQpk3LXxVWREpAmhtBPKjNB6FU",
      pdfFolderId: "1Rw9LzBh9pBb3IeWLX5SpZBe4WZY1EmRk",
      headers: [
        "Submitted At",
        "Submission ID",
        "Involvement Type",
        "Full Name",
        "Church / School / Group",
        "Email Address",
        "Phone Number",
        "Selected Roles",
        "Availability / Notes",
        "PDF Receipt",
      ],
    },
  },
};

/**
 * Health check endpoint (GET)
 */
function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({
      ok: true,
      service: "Hope's Christmas Shop Form Handler",
      forms: Object.keys(CONFIG.FORMS),
    })
  ).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Main webhook receiver for all 3 website forms (POST)
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);

  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const payload = JSON.parse(raw);
    const result = processSubmission_(payload);

    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        submissionId: result.submissionId,
        pdfUrl: result.pdfUrl,
        sheetUrl: result.sheetUrl,
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({
        ok: false,
        error: String(err && err.message ? err.message : err),
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Routes a submission to the right Sheet + generates & saves its branded PDF
 */
function processSubmission_(payload) {
  const rawType = String(payload.type || "").trim().toLowerCase();
  const formKey =
    rawType === "partner" || rawType === "volunteer"
      ? "volunteer"
      : rawType;

  const formCfg = CONFIG.FORMS[formKey];
  if (!formCfg) {
    throw new Error("Unknown form type: " + rawType);
  }

  const now = new Date();
  const submittedDisplay = Utilities.formatDate(
    now,
    CONFIG.TIMEZONE,
    "MMM d, yyyy 'at' h:mm a z"
  );
  const fileDate = Utilities.formatDate(now, CONFIG.TIMEZONE, "yyyy-MM-dd");
  const rand = Math.floor(1000 + Math.random() * 9000);
  const submissionId = "HCS-" + formCfg.prefix + "-" + fileDate.replace(/-/g, "") + "-" + rand;

  // Build structured fields list for the PDF & spreadsheet row
  let fields = [];
  let rowValues = [];
  const submitterName = clean_(payload.name) || "Anonymous";

  if (formKey === "2027_reminder") {
    const email = clean_(payload.email);
    const phone = clean_(payload.phone);
    const childrenCount = clean_(payload.childrenCount) || "Not specified";

    fields = [
      { label: "Full Name", value: submitterName },
      { label: "Email Address", value: email || "Not provided" },
      { label: "Mobile Phone (SMS)", value: phone || "Not provided" },
      { label: "Children Ages 0–15", value: childrenCount },
    ];
    rowValues = [
      submittedDisplay,
      submissionId,
      submitterName,
      email,
      phone,
      childrenCount,
    ];
  } else if (formKey === "eligibility_question") {
    const contact = clean_(payload.contact);
    const question = clean_(payload.question);

    fields = [
      { label: "Full Name", value: submitterName },
      { label: "Phone or Email", value: contact },
      { label: "Eligibility Question", value: question, multiline: true },
    ];
    rowValues = [
      submittedDisplay,
      submissionId,
      submitterName,
      contact,
      question,
    ];
  } else if (formKey === "volunteer") {
    const involvementType =
      rawType === "partner" ? "Community Partner (Church / School / Group)" : "Individual Volunteer";
    const org = clean_(payload.organization);
    const email = clean_(payload.email);
    const phone = clean_(payload.phone);
    const roles = Array.isArray(payload.roles)
      ? payload.roles.map(clean_).filter(Boolean).join(", ")
      : clean_(payload.roles);
    const notes = clean_(payload.notes);

    fields = [
      { label: "Involvement Type", value: involvementType },
      { label: "Full Name", value: submitterName },
      { label: "Church, School, or Group", value: org || "Not specified" },
      { label: "Email Address", value: email },
      { label: "Phone Number", value: phone || "Not provided" },
      { label: "Selected Roles", value: roles || "None selected" },
      { label: "Availability / Notes", value: notes || "None provided", multiline: true },
    ];
    rowValues = [
      submittedDisplay,
      submissionId,
      involvementType,
      submitterName,
      org,
      email,
      phone,
      roles,
      notes,
    ];
  }

  // 1. Create clean branded PDF in the form's Submission PDFs folder
  const pdfFile = createSubmissionPdf_({
    formCfg: formCfg,
    submissionId: submissionId,
    submittedDisplay: submittedDisplay,
    fileDate: fileDate,
    submitterName: submitterName,
    fields: fields,
  });
  const pdfUrl = pdfFile.getUrl();

  // 2. Append row to the dedicated Google Sheet with clickable PDF hyperlink
  const ss = SpreadsheetApp.openById(formCfg.sheetId);
  const sheet = ss.getSheets()[0];
  ensureSheetHeadersStyled_(sheet, formCfg.headers);

  const nextRow = sheet.getLastRow() + 1;
  const fullRow = rowValues.concat([""]);
  sheet.getRange(nextRow, 1, 1, fullRow.length).setValues([fullRow]);

  // Write clickable hyperlink formula in the PDF Receipt column
  const pdfCol = fullRow.length;
  sheet
    .getRange(nextRow, pdfCol)
    .setFormula('=HYPERLINK("' + pdfUrl + '","View PDF")')
    .setFontColor("#0B6B3A")
    .setFontWeight("bold");

  // Clean row styling (alternating parchment tint & wrap)
  const rowRange = sheet.getRange(nextRow, 1, 1, fullRow.length);
  rowRange
    .setVerticalAlignment("top")
    .setWrap(true)
    .setFontFamily("Arial")
    .setFontSize(10)
    .setBackground(nextRow % 2 === 0 ? "#FFFFFF" : "#FAF7EE");

  // 3. Optional email notification
  if (CONFIG.NOTIFY_EMAIL) {
    try {
      MailApp.sendEmail({
        to: CONFIG.NOTIFY_EMAIL,
        subject: "[Hope's Christmas Shop] New " + formCfg.title + " — " + submitterName,
        body:
          "A new submission was received for " +
          formCfg.title +
          ".\n\n" +
          "Submission ID: " +
          submissionId +
          "\n" +
          "Submitted: " +
          submittedDisplay +
          "\n" +
          "Name: " +
          submitterName +
          "\n\n" +
          "View PDF: " +
          pdfUrl +
          "\n" +
          "View Spreadsheet: " +
          ss.getUrl(),
        attachments: [pdfFile.getAs(MimeType.PDF)],
      });
    } catch (_) {
      // Never fail a form save if optional email fails
    }
  }

  return {
    submissionId: submissionId,
    pdfUrl: pdfUrl,
    sheetUrl: ss.getUrl(),
  };
}

/**
 * Generates a clean, print-ready branded PDF in Google Drive
 */
function createSubmissionPdf_(opts) {
  const { formCfg, submissionId, submittedDisplay, fileDate, submitterName, fields } = opts;

  const logoDataUri = getLogoDataUri_();
  const safeName = submitterName
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36) || "Submission";
  const pdfFileName = fileDate + "_" + safeName + "_" + submissionId + ".pdf";

  const rowsHtml = fields
    .map(function (f, idx) {
      const bg = idx % 2 === 0 ? "#FAF7EE" : "#FFFFFF";
      const valHtml = escapeHtml_(f.value || "—").replace(/\n/g, "<br>");
      return (
        '<tr style="background:' + bg + ';">' +
        '<td style="width:32%;padding:13px 16px;font-weight:700;color:#0E4D2B;font-size:12.5px;border-bottom:1px solid #E5DFCE;vertical-align:top;">' +
        escapeHtml_(f.label) +
        "</td>" +
        '<td style="width:68%;padding:13px 16px;color:#17231C;font-size:13px;line-height:1.55;border-bottom:1px solid #E5DFCE;vertical-align:top;">' +
        valHtml +
        "</td>" +
        "</tr>"
      );
    })
    .join("");

  const logoHtml = logoDataUri
    ? '<img src="' + logoDataUri + '" width="68" height="68" style="border-radius:50%;background:#FAF7EE;padding:3px;border:2px solid #F2D57C;display:block;" />'
    : "";

  const html =
    '<!DOCTYPE html><html><head><meta charset="UTF-8"><style>' +
    "@page { size: letter; margin: 0.55in; }" +
    "body { font-family: Helvetica, Arial, sans-serif; color: #17231C; margin: 0; padding: 0; background: #FFFFFF; }" +
    "</style></head><body>" +

    // Header Banner
    '<div style="background:#0B6B3A;color:#FFFFFF;border-radius:14px;padding:22px 26px;border-bottom:4px solid #C59B27;">' +
      '<table style="width:100%;border-collapse:collapse;"><tr>' +
        (logoHtml ? '<td style="width:82px;vertical-align:middle;">' + logoHtml + "</td>" : "") +
        '<td style="vertical-align:middle;">' +
          '<div style="font-size:21px;font-weight:700;letter-spacing:-0.2px;margin-bottom:4px;">' + escapeHtml_(CONFIG.ORG_NAME) + "</div>" +
          '<div style="font-size:11.5px;color:#E5F2EB;">' + escapeHtml_(CONFIG.ORG_SUBTITLE) + "</div>" +
        "</td>" +
        '<td style="text-align:right;vertical-align:middle;">' +
          '<span style="display:inline-block;background:' + formCfg.accentColor + ';color:#FFFFFF;border:1px solid rgba(255,255,255,0.35);padding:6px 12px;border-radius:20px;font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;">' +
            escapeHtml_(formCfg.badgeText) +
          "</span>" +
        "</td>" +
      "</tr></table>" +
    "</div>" +

    // Document Title & Metadata Strip
    '<div style="margin-top:20px;margin-bottom:16px;padding:14px 18px;background:#F5F2E9;border:1px solid #DAD2BA;border-left:4px solid #C59B27;border-radius:10px;">' +
      '<table style="width:100%;border-collapse:collapse;"><tr>' +
        '<td>' +
          '<div style="font-size:16px;font-weight:700;color:#08341D;margin-bottom:3px;">' + escapeHtml_(formCfg.title) + "</div>" +
          '<div style="font-size:11.5px;color:#4B5C52;">Submitted on ' + escapeHtml_(submittedDisplay) + "</div>" +
        "</td>" +
        '<td style="text-align:right;vertical-align:middle;">' +
          '<div style="font-size:10px;text-transform:uppercase;letter-spacing:0.8px;color:#8C6810;font-weight:700;">Submission ID</div>' +
          '<div style="font-size:12.5px;font-weight:700;color:#0E4D2B;font-family:Courier, monospace;">' + escapeHtml_(submissionId) + "</div>" +
        "</td>" +
      "</tr></table>" +
    "</div>" +

    // Submission Details Table
    '<div style="border:1px solid #DAD2BA;border-radius:10px;overflow:hidden;">' +
      '<div style="background:#0E4D2B;color:#F2D57C;padding:9px 16px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">Submitted Details</div>' +
      '<table style="width:100%;border-collapse:collapse;">' +
        rowsHtml +
      "</table>" +
    "</div>" +

    // Notes / Internal Follow-Up Box
    '<div style="margin-top:22px;padding:14px 18px;border:1px dashed #C5BFA8;border-radius:10px;background:#FCFAF5;">' +
      '<div style="font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#5D6E64;margin-bottom:26px;">Staff Follow-Up Notes (Optional)</div>' +
      '<div style="border-bottom:1px solid #E5DFCE;margin-bottom:20px;"></div>' +
      '<div style="border-bottom:1px solid #E5DFCE;"></div>' +
    "</div>" +

    // Footer
    '<div style="margin-top:26px;padding-top:12px;border-top:1px solid #DAD2BA;font-size:10.5px;color:#5D6E64;">' +
      '<table style="width:100%;border-collapse:collapse;"><tr>' +
        '<td><strong>' + escapeHtml_(CONFIG.ORG_NAME) + "</strong> · Director: " + escapeHtml_(CONFIG.DIRECTOR_NAME) + " · " + escapeHtml_(CONFIG.CONTACT_PHONE) + "</td>" +
        '<td style="text-align:right;">' + escapeHtml_(CONFIG.ADMIN_ADDRESS) + "</td>" +
      "</tr></table>" +
    "</div>" +

    "</body></html>";

  const pdfBlob = Utilities.newBlob(html, "text/html", "submission.html")
    .getAs(MimeType.PDF)
    .setName(pdfFileName);

  const folder = DriveApp.getFolderById(formCfg.pdfFolderId);
  return folder.createFile(pdfBlob);
}

/**
 * Loads the official logo PNG from Google Drive as a base64 data URI (cached)
 */
function getLogoDataUri_() {
  try {
    const cache = CacheService.getScriptCache();
    const cached = cache.get("hcs_logo_b64");
    if (cached) return cached;

    const file = DriveApp.getFileById(CONFIG.LOGO_FILE_ID);
    const bytes = file.getBlob().getBytes();
    // Keep cache-safe if under 90KB, otherwise still return directly without caching
    const dataUri = "data:image/png;base64," + Utilities.base64Encode(bytes);
    if (dataUri.length < 95000) {
      cache.put("hcs_logo_b64", dataUri, 21600);
    }
    return dataUri;
  } catch (_) {
    return "";
  }
}

/**
 * Styles the header row cleanly on any of the 3 Google Sheets
 */
function ensureSheetHeadersStyled_(sheet, headers) {
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  const currentBg = headerRange.getCell(1, 1).getBackground();
  if (currentBg && currentBg.toLowerCase() === "#0b6b3a") {
    return;
  }

  headerRange
    .setValues([headers])
    .setBackground("#0B6B3A")
    .setFontColor("#FFFFFF")
    .setFontFamily("Arial")
    .setFontSize(10)
    .setFontWeight("bold")
    .setVerticalAlignment("middle")
    .setWrap(true);

  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 32);

  headers.forEach(function (h, i) {
    const col = i + 1;
    const width =
      h.indexOf("Question") >= 0 || h.indexOf("Notes") >= 0 || h.indexOf("Roles") >= 0
        ? 260
        : h.indexOf("Email") >= 0 || h.indexOf("Submitted") >= 0 || h.indexOf("Church") >= 0
        ? 200
        : 155;
    sheet.setColumnWidth(col, width);
  });
}

/**
 * RUN THIS ONCE (optional) from the Apps Script editor to format all 3 Sheets!
 */
function setupSheetFormatting() {
  Object.keys(CONFIG.FORMS).forEach(function (key) {
    const cfg = CONFIG.FORMS[key];
    const ss = SpreadsheetApp.openById(cfg.sheetId);
    const sheet = ss.getSheets()[0];
    sheet.setName(cfg.badgeText);
    ensureSheetHeadersStyled_(sheet, cfg.headers);
  });
  Logger.log("All 3 Hope's Christmas Shop sheets formatted cleanly!");
}

/**
 * RUN THIS (optional) to create 1 sample row + 1 sample PDF for each form to preview!
 */
function testAllThreeForms() {
  const samples = [
    {
      type: "2027_reminder",
      name: "Sample Family (Test)",
      email: "sample@example.com",
      phone: "765-555-0199",
      childrenCount: "2",
    },
    {
      type: "eligibility_question",
      name: "Sample Parent (Test)",
      contact: "765-555-0144",
      question: "We recently moved to Lebanon — what proof of Boone County residency should we bring?",
    },
    {
      type: "partner",
      name: "Sample Coordinator (Test)",
      organization: "Boone County Community Church",
      email: "partner@example.com",
      phone: "765-555-0188",
      roles: ["Host a Gift Drive", "Sort Gifts", "Load Vehicles"],
      notes: "Our youth group would love to host a toy drive for ages 12-15!",
    },
  ];

  samples.forEach(function (s) {
    const res = processSubmission_(s);
    Logger.log(s.type + " -> " + res.submissionId + " | PDF: " + res.pdfUrl);
  });
}

function clean_(val) {
  return val == null ? "" : String(val).trim();
}

function escapeHtml_(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
