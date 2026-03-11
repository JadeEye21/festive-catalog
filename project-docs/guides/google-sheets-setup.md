# Google Sheets Sync Setup Guide

## Prerequisites

- A Google account (personal Gmail is fine)
- Access to [Google Cloud Console](https://console.cloud.google.com/)

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Click **Select a project** (top-left) > **New Project**.
3. Name it something like `ruchkar-udyog`.
4. Click **Create**.

## Step 2: Enable APIs

1. In the project, go to **APIs & Services > Library**.
2. Search for and enable:
   - **Google Sheets API**
   - **Google Drive API**

## Step 3: Create a Service Account

1. Go to **IAM & Admin > Service Accounts**.
2. Click **Create Service Account**.
3. Name: `ruchkar-sync` (or any name).
4. Click **Create and Continue**.
5. Skip the optional roles step (click **Continue**).
6. Skip the optional grant users step (click **Done**).

## Step 4: Download JSON Key

1. Click on the service account you just created.
2. Go to the **Keys** tab.
3. Click **Add Key > Create new key**.
4. Select **JSON** format.
5. Click **Create** — a `.json` file downloads automatically.
6. Keep this file safe. Do NOT share it publicly.

## Step 5: Create a Google Spreadsheet

1. Go to [Google Sheets](https://sheets.google.com/).
2. Create a new blank spreadsheet.
3. Name it `Ruchkar Udyog Data` (or anything you like).
4. Copy the spreadsheet URL or ID:
   - URL example: `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit`
   - The ID is the long string between `/d/` and `/edit`.

## Step 6: Share the Spreadsheet

1. Open the spreadsheet.
2. Click **Share** (top-right).
3. Paste the service account email (found in the JSON key file as `client_email`, looks like `ruchkar-sync@project-id.iam.gserviceaccount.com`).
4. Set permission to **Editor**.
5. Uncheck "Notify people" (service accounts can't receive emails).
6. Click **Share**.

## Step 7: Configure the App

1. Open Ruchkar Udyog app.
2. Tap the **Settings** icon (gear) in the app header.
3. Under **Service account credentials**, tap **Import JSON key** and select the downloaded `.json` file.
4. Under **Google Spreadsheet**, paste the spreadsheet URL or ID and tap **Save**.
5. The status should show **Configured** with the service account email.

## Done

The app is now ready for sync (sync features will be enabled in upcoming updates).

## Troubleshooting

- **"Not configured" still showing**: Ensure the JSON file has `client_email`, `private_key`, and `project_id` fields.
- **Sync errors later**: Ensure the spreadsheet is shared with the service account email as Editor.
- **Wrong spreadsheet**: You can paste a new URL/ID anytime in Settings.
