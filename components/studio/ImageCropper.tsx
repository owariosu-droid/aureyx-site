"use client";

import { useEffect, useRef, useState } from "react";
import { cropGeometry } from "@/lib/studio";
import { studioLimits } from "@/lib/studio-limits";

export default function ImageCropper() {
  const bitmap = useRef<ImageBitmap | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const generation = useRef(0);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [name, setName] = useState("artwork");
  const [ratio, setRatio] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: .5, y: .5 });
  const [format, setFormat] = useState("image/png");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  useEffect(() => () => { generation.current++; bitmap.current?.close(); }, []);
  useEffect(() => {
    const target = canvas.current;
    if (!target || !bitmap.current || !size) return;
    const crop = cropGeometry(size.width, size.height, ratio, zoom, position.x, position.y);
    const context = target.getContext("2d");
    context?.clearRect(0, 0, target.width, target.height);
    context?.drawImage(bitmap.current, crop.x, crop.y, crop.width, crop.height, 0, 0, target.width, target.height);
  }, [size, ratio, zoom, position]);

  async function choose(file?: File) {
    if (!file) return;
    const version = ++generation.current;
    setError("");
    if (!/^image\/(png|jpeg|webp|avif)$/.test(file.type) || !file.size || file.size > studioLimits.imageMB * 1024 * 1024) { setError(`Choose a JPG, PNG, WebP, or AVIF up to ${studioLimits.imageMB} MB.`); setBusy(false); return; }
    setBusy(true);
    try {
      const image = await createImageBitmap(file, { imageOrientation: "from-image" });
      if (generation.current !== version) { image.close(); return; }
      if (image.width * image.height > studioLimits.imagePixels) { image.close(); throw new Error(`Choose an image up to ${studioLimits.imagePixels / 1_000_000} megapixels so the editor stays responsive.`); }
      bitmap.current?.close(); bitmap.current = image;
      setSize({ width: image.width, height: image.height });
      setName(file.name.replace(/\.[^.]+$/, "")); setZoom(1); setPosition({ x: .5, y: .5 });
    } catch (cause) { if (generation.current === version) setError(cause instanceof Error ? cause.message : "This image couldn’t be opened."); }
    finally { if (generation.current === version) setBusy(false); }
  }

  async function download() {
    if (!bitmap.current || !size) return;
    setExporting(true); setError("");
    try {
      const crop = cropGeometry(size.width, size.height, ratio, zoom, position.x, position.y);
      const output = document.createElement("canvas");
      const scale = Math.min(1, studioLimits.imageExportPixels / Math.max(crop.width, crop.height));
      output.width = Math.max(1, Math.round(crop.width * scale)); output.height = Math.max(1, Math.round(crop.height * scale));
      const context = output.getContext("2d");
      if (!context) throw new Error("The image couldn’t be exported.");
      if (format === "image/jpeg") { context.fillStyle = "#fff"; context.fillRect(0, 0, output.width, output.height); }
      context.drawImage(bitmap.current, crop.x, crop.y, crop.width, crop.height, 0, 0, output.width, output.height);
      const blob = await new Promise<Blob | null>(resolve => output.toBlob(resolve, format, .94));
      output.width = output.height = 1;
      if (!blob) throw new Error("The image couldn’t be exported.");
      const url = URL.createObjectURL(blob); const anchor = document.createElement("a");
      anchor.href = url; anchor.download = name + "-crop." + (blob.type === "image/jpeg" ? "jpg" : blob.type.split("/")[1]);
      anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Export failed. Try again."); }
    finally { setExporting(false); }
  }
  return <div className="studio-cropper">
    <label className="studio-upload">Choose an image<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={busy || exporting} onChange={e => { void choose(e.target.files?.[0]); e.target.value = ""; }} /><small>Free: up to {studioLimits.imageMB} MB / {studioLimits.imagePixels / 1_000_000} megapixels, exports up to {studioLimits.imageExportPixels}px. No account or watermark.</small></label>
    {busy && <p role="status">Opening image…</p>}
    {size && <>
      <div className="studio-crop-stage" style={{ aspectRatio: ratio, maxWidth: Math.min(700, 600 * ratio) }}><canvas ref={canvas} width={Math.max(1, Math.round(Math.min(800, 800 * ratio)))} height={Math.max(1, Math.round(Math.min(800, 800 / ratio)))} role="img" aria-label="Crop preview. Drag to move the image, or use the position sliders." onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, px: position.x, py: position.y }; }} onPointerMove={e => {
        if (!drag.current) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const crop = cropGeometry(size.width, size.height, ratio, zoom, position.x, position.y);
        setPosition({ x: Math.min(1, Math.max(0, drag.current.px - (e.clientX - drag.current.x) / rect.width * crop.width / Math.max(1, size.width - crop.width))), y: Math.min(1, Math.max(0, drag.current.py - (e.clientY - drag.current.y) / rect.height * crop.height / Math.max(1, size.height - crop.height))) });
      }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }} /></div>
      <p className="studio-note">Drag the preview to frame your image. Sliders work with a keyboard too.</p>
      <div className="studio-controls"><label>Shape<select value={ratio} onChange={e => setRatio(Number(e.target.value))}><option value={1}>Square / album cover</option><option value={4 / 5}>Portrait / 4:5</option><option value={16 / 9}>Wide / 16:9</option><option value={size.width / size.height}>Original ratio</option></select></label><label>Save as<select value={format} onChange={e => setFormat(e.target.value)}><option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select></label></div>
      <div className="studio-controls"><label>Zoom<input type="range" min="1" max="4" step=".01" value={zoom} onChange={e => setZoom(Number(e.target.value))} /></label><label>Horizontal position<input type="range" min="0" max="1" step=".01" value={position.x} onChange={e => setPosition(p => ({ ...p, x: Number(e.target.value) }))} /></label><label>Vertical position<input type="range" min="0" max="1" step=".01" value={position.y} onChange={e => setPosition(p => ({ ...p, y: Number(e.target.value) }))} /></label></div>
      <button className="studio-action" type="button" onClick={() => { setZoom(1); setPosition({ x: .5, y: .5 }); }}>Reset crop</button> <button className="studio-action primary" type="button" disabled={exporting || busy} onClick={() => void download()}>{exporting ? "Saving…" : "Download image"}</button>
    </>}
    {error && <p className="studio-error" role="alert">{error}</p>}
  </div>;
}
