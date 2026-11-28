# User guide

## Start and move Luma

Download the Windows executable from [Releases](https://github.com/aymenki/luma-circle/releases/latest). Quit an older running circle before opening an update. The portable bundle may take a moment to extract.

Click the floating circle to reveal the twelve formats. Hold and drag its center or rim to move it, including onto another monitor. It remembers its position. Press Escape to collapse it.

![The floating circle](luma-circle-collapsed.png)

## Convert and find the result

Drop a file or a batch onto the **output** format. For example: PDF onto **Word**, TXT onto **Excel**, or XLS onto **PDF**. Clicking a format opens the file picker.

The **Activity** card shows every file's progress. When a file finishes, its result shows the filename and full saved path. **Open file** launches that output; **Open folder** reveals it in Explorer. **Change folder** selects where future outputs are saved. The default is **Downloads → Luma Conversions**. Existing files are never overwritten; repeated names receive a number.

![Activity and a completed conversion](luma-circle-converted.png)

Click **Activity** below the wheel to reopen or hide the card. Closing the card or collapsing the circle keeps jobs running. **Clear finished** removes completed, failed and cancelled entries from the card; it does not delete saved files. Activity is kept for the current session, not across app restarts.

## Batch controls

Each queued or active file has **Cancel**. Each failed or cancelled file has **Retry**. **Cancel all** stops cancellable active work and removes pending work from the queue. A file already being saved finishes saving. Outputs completed earlier remain in the output folder. Retry uses the current language and PDF mode.

Up to 50 unfinished files can be queued. Files are processed one at a time in a separate process, keeping the circle responsive. Quitting Luma stops unfinished jobs.

## OCR language

Choose **English**, **Français**, **العربية** or **English + Français + العربية** before adding files. The selection is remembered. The chosen language applies to newly added jobs and retries. Recognition runs locally using bundled models; no cloud account is needed. Review OCR text and inferred table columns. Clear, upright, high-resolution scans produce better results.

## PDF to Word

- **Editable text & tables** reconstructs selectable text, source font sizes and basic bold/italic styles, inferred aligned tables and embedded images. Fonts are substituted when the original font is unavailable. Scanned pages use OCR. Review column order, tables, rotated text and spacing; PDF has no underlying Word layout to recover perfectly.
- **Page appearance (images)** puts rendered PDF pages in a Word document at the original page size. It preserves visual appearance; the text is **not editable**. The output can be larger.

The mode is remembered and captured when a job is queued. Other text exports extract text/table values. Workbook conversions use cell values and cached formula results; macros are not executed and charts/styles are not retained.

## Windows controls

The purple **L** icon in the system tray offers **Show circle**, **Show conversions**, **Open output folder**, **Hide circle** and **Quit Luma**. Windows may place it under the hidden-icons arrow. **Ctrl+Shift+Space** restores the circle if another app has not claimed that shortcut. Right-click the circle for Options, destination selection, Always on top and Help.

## Common problems

| Problem | What to check |
| --- | --- |
| An older circle opens | Quit it through Options or its tray icon, then open the new executable. |
| Excel is not recognized | Drop the saved XLS/XLSX/XLSM/XLSB workbook, not a Windows .lnk shortcut. |
| Protected workbook or PDF | Open it in its original app and save an unprotected copy you are authorized to use. |
| Wrong OCR text | Select the correct language, use a clearer source and review the output. |
| Word layout changes | Try Page appearance when editable text is less important than appearance. |
| A result no longer opens | It may have been moved or deleted outside Luma. Browse the saved path or convert again. |
| Input is too large | Check the limits in the README and split the input. |
| Unknown publisher warning | This release is unsigned. See [signing information](CODE_SIGNING.md). |
