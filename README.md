# PingHR — Phase 1 Setup Guide

**PingHR** automates daily job applications at **₹0 cost** using **Google Apps Script + Gmail + Google Sheets + Google Drive**.

## Folder Structure
- `phase1-apps-script/Code.gs` — Google Apps Script backend (bulk individual email sender, duplicate cooldown check, Drive resume attachment, and auto-logging).
- `phase1-apps-script/Index.html` — Built-in Web App UI (Send Applications, Dashboard & History, Settings).

---

## 5-Minute Setup Steps

### 1. Upload Your Resume to Google Drive
1. Upload your latest resume PDF to Google Drive.
2. Right-click the PDF → **Share** → **Copy link**.
3. Extract the File ID from the URL:
   `https://drive.google.com/file/d/`**`YOUR_FILE_ID`**`/view`

### 2. Create the Google Sheet & Apps Script
1. Go to [Google Sheets](https://sheets.google.com) and create a blank spreadsheet named **`PingHR Tracker`**.
2. Click **Extensions → Apps Script**.
3. Delete any default code in `Code.gs`, paste the contents of `phase1-apps-script/Code.gs`, and save (**Ctrl + S**).
4. In the Apps Script sidebar, click **+ (Add a file) → HTML**, name it **`Index`** (it creates `Index.html`), paste the contents of `phase1-apps-script/Index.html`, and save.

### 3. Initialize & Deploy Web App
1. In the Apps Script top toolbar, select **`setupSheets`** and click **Run** (accept Google permissions when prompted — click *Advanced → Go to project* if it shows an unverified personal script warning).
2. Click **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Only myself**
3. Click **Deploy** and bookmark the **Web app URL**.

### 4. Configure Resume & Start Applying
1. Open your bookmarked **Web app URL**.
2. Go to the **Settings** tab, paste your **Google Drive Resume File ID**, review your email template, and click **Save Settings**.
3. Go to **Send Applications**, paste recruiter email IDs, and click **Send Applications**!
