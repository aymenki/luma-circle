# User guide

## Start and move Luma

1. Download the Windows executable from [Releases](https://github.com/aymenki/luma-circle/releases/latest).
2. Quit an older running Luma circle before opening the new executable. The portable bundle may take a moment to extract on first launch.
3. Click the floating circle to reveal the twelve formats. Hold and drag its center or rim to move it; it remembers its position.

![The floating circle](luma-circle-collapsed.png)

## Convert a file

Drop one file or a batch directly onto the **output** format you want. For example, drop a PDF onto **Word**, a TXT file onto **Excel**, or an XLS workbook onto **PDF**. You can also click a format circle to browse for files.

The center shows progress. A successful conversion shows **Saved to your folder** and the output filename. Multiple image pages are bundled in a ZIP.

![A completed example conversion](luma-circle-converted.png)

## Find the saved files

The default folder is **Downloads → Luma Conversions**.

- With the format menu open, click **Open output folder** at the bottom.
- Or right-click the circle and choose **Open output folder**.
- To change the destination, right-click and choose **Choose output folder…**.

Existing files are not overwritten. A repeated filename receives a number.

## Common problems

| Problem | What to check |
| --- | --- |
| An older circle opens | Quit it through Options, then open the new executable. |
| Excel input is not recognized | Version 1.3 supports XLS, XLSX, XLSM, XLSB and common templates. Drop the saved workbook, not a Windows .lnk shortcut. |
| Password-protected workbook or PDF | Open it in its original app and save an unprotected copy you are authorized to use. |
| Wrong OCR text or columns | English OCR and inferred table columns need review. Use a clearer source image or edit the output. |
| Document layout changes | Text extraction preserves text, not complex page layout or embedded images. Use PDF-to-image for page appearance. |
| Large input is rejected | Check the limits in the README and split the input if needed. |
| Windows reports an unknown publisher | The current release is unsigned. See [signing information](CODE_SIGNING.md) and verify the checksum before deciding whether to use it. |

Right-click the circle for **Always on top**, **Help**, or **Quit**. Press Escape to collapse the format menu.
