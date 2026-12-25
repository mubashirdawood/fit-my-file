import { makePdf } from "./pdfwrite.js";

const $ = (id) => document.getElementById(id);
const say = (text) => { $("status").textContent = text; };
const kb = (bytes) => `${Math.ceil(bytes / 1024)} KB`;

// Tried in order, best looking first.
const STEPS = [[1, .85], [1, .7], [.85, .7], [.7, .65], [.6, .6], [.5, .55], [.4, .5], [.3, .5], [.22, .45], [.15, .4]];

function draw(source, width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; // JPEG has no transparency
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (source) ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}
const toJpeg = (canvas, q) => new Promise((ok, fail) =>
  canvas.toBlob((b) => (b ? ok(b) : fail(new Error("Could not encode the picture."))), "image/jpeg", q));

async function shrinkImage(file, limit) {
  const img = await createImageBitmap(file);
  for (const [scale, q] of STEPS) {
    const blob = await toJpeg(draw(img, img.width * scale, img.height * scale), q);
    if (blob.size <= limit) return { blob, ext: "jpg" };
  }
  return null;
}

async function shrinkPdf(file, limit) {
  let pdfjs;
  try { pdfjs = await import("./lib/pdf.min.mjs"); }
  catch { throw new Error("The PDF library is missing from the lib folder."); }
  pdfjs.GlobalWorkerOptions.workerSrc = "lib/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()),
    // Fonts and image decoders: without these some PDFs render with blank or wrong pages.
    wasmUrl: "lib/wasm/", cMapUrl: "lib/cmaps/", cMapPacked: true,
    standardFontDataUrl: "lib/standard_fonts/", iccUrl: "lib/iccs/",
  }).promise;
  for (const [scale, q] of STEPS) {
    const pages = [];
    let total = 0;
    for (let n = 1; n <= doc.numPages; n++) {
      say(`Working on page ${n} of ${doc.numPages}…`);
      const page = await doc.getPage(n);
      const points = page.getViewport({ scale: 1 });
      // 144 dpi at full scale, capped so very large pages still fit in a canvas.
      const zoom = Math.min(scale * 2, 4000 / Math.max(points.width, points.height));
      const viewport = page.getViewport({ scale: zoom });
      const canvas = draw(null, viewport.width, viewport.height);
      await page.render({ canvas, viewport }).promise;
      const jpeg = new Uint8Array(await (await toJpeg(canvas, q)).arrayBuffer());
      total += jpeg.length;
      if (total > limit) break;
      pages.push({ jpeg, w: canvas.width, h: canvas.height, ptW: points.width, ptH: points.height });
    }
    if (pages.length === doc.numPages) {
      const blob = makePdf(pages);
      if (blob.size <= limit) return { blob, ext: "pdf" };
    }
  }
  return null;
}

function save(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

$("go").addEventListener("click", async () => {
  const file = $("file").files[0];
  if (!file) return say("Choose a file first.");
  const limit = Number($("limit").value) * 1024;
  if (file.size <= limit) return say(`This file is already ${kb(file.size)}, so it is under your limit.`);
  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  $("go").disabled = true;
  say("Shrinking…");
  try {
    const out = await (isPdf ? shrinkPdf : shrinkImage)(file, limit);
    if (!out) return say("Could not get this file under that limit. Try a bigger limit.");
    const name = `${file.name.replace(/\.[^.]+$/, "")}-small.${out.ext}`;
    save(out.blob, name);
    say(`Saved ${name} to Downloads.\n${kb(file.size)} → ${kb(out.blob.size)}` +
      (isPdf ? "\nText in this PDF can no longer be selected. Open it and check it is readable." : "\nOpen it and check it looks clear."));
  } catch (e) {
    say(e.name === "PasswordException" ? "This PDF has a password. Remove it first." : `Could not shrink this file. ${e.message}`);
  } finally {
    $("go").disabled = false;
  }
});
