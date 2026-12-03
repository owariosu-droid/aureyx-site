import { Mp3Encoder } from "@breezystack/lamejs";

self.onmessage = (event: MessageEvent<{ channels: Float32Array[]; rate: number }>) => {
  try {
    const { channels, rate } = event.data;
    const encoder = new Mp3Encoder(channels.length, rate, 192);
    const parts: Uint8Array<ArrayBuffer>[] = [];
    const pcm = (data: Float32Array) => Int16Array.from(data, value => {
      const sample = Math.max(-1, Math.min(1, value));
      return Math.round(sample * (sample < 0 ? 32768 : 32767));
    });
    let lastPercent = -1;
    for (let offset = 0; offset < channels[0].length; offset += 1152) {
      const left = pcm(channels[0].subarray(offset, offset + 1152));
      const right = channels[1] ? pcm(channels[1].subarray(offset, offset + 1152)) : undefined;
      const bytes = encoder.encodeBuffer(left, right);
      if (bytes.length) parts.push(new Uint8Array(bytes));
      const percent = Math.floor(offset / channels[0].length * 100);
      if (percent >= lastPercent + 2) { self.postMessage({ progress: percent }); lastPercent = percent; }
    }
    const tail = encoder.flush();
    if (tail.length) parts.push(new Uint8Array(tail));
    self.postMessage({ blob: new Blob(parts, { type: "audio/mpeg" }) });
  } catch { self.postMessage({ error: "MP3 encoding failed. Try a shorter audio file." }); }
};
