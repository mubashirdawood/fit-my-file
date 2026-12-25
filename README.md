# Fit My File

A free Chrome extension that shrinks a photo or PDF under a size limit, for job, university and government forms that say "file must be under 200 KB".

**Your file never leaves your computer.** No account, no upload, no tracking.

![Fit My File](screenshot.png)

## Install

1. [Download the ZIP](https://github.com/mubashirdawood/fit-my-file/archive/refs/heads/main.zip) and unzip it.
2. Open `chrome://extensions` in Chrome (or `edge://extensions` in Edge).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and choose the unzipped folder that contains `manifest.json`.
5. Pin **Fit My File** from the puzzle icon in the toolbar.

Keep the folder: Chrome runs the extension from it.

## Use

1. Click the Fit My File icon.
2. Choose a photo (JPG, PNG, WebP) or a PDF.
3. Pick the limit: 50 KB to 2 MB.
4. Click **Shrink**. The smaller copy is saved to Downloads. Your original is not changed.

Open the new file and check it is readable before you submit it.

## Limits

- Photos are saved as JPG, so transparency becomes white.
- PDF pages are turned into pictures, so text can no longer be selected, and links stop working.
- Password-protected PDFs are not supported.
- A long PDF may not fit under a very small limit.

## Contributing

Issues and pull requests are welcome.

## Licence

[MIT](LICENSE). Includes [PDF.js](https://github.com/mozilla/pdf.js) 6.5.438 (Apache-2.0, see [lib/LICENSE](lib/LICENSE)); the font and decoder folders inside `lib/` carry their own licence files.
