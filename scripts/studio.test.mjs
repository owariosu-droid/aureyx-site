import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
const source = await readFile(new URL('../lib/studio.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const { youtubeVideoId, cropGeometry, studioTool } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

test('YouTube IDs come only from exact HTTPS YouTube hosts and known video routes', () => {
  for (const url of ['https://youtu.be/c0ed8NQsNNA?si=share', 'https://www.youtube.com/watch?v=c0ed8NQsNNA&list=123', 'https://m.youtube.com/shorts/c0ed8NQsNNA', 'https://music.youtube.com/watch?v=c0ed8NQsNNA']) assert.equal(youtubeVideoId(url), 'c0ed8NQsNNA');
  for (const url of ['http://youtu.be/c0ed8NQsNNA','https://youtube.com.evil.example/watch?v=c0ed8NQsNNA','https://127.0.0.1/watch?v=c0ed8NQsNNA','https://user:pass@youtube.com/watch?v=c0ed8NQsNNA','https://youtube.com:123/watch?v=c0ed8NQsNNA','https://youtube.com/playlist?list=123','https://youtu.be/../../secrets','file:///etc/passwd']) assert.equal(youtubeVideoId(url), null);
});

test('square, portrait, and wide crops stay inside the source image at every zoom and position', () => {
  for (const [width,height] of [[1200,800],[800,1200],[300,300]]) for (const ratio of [1,4/5,16/9]) for (const zoom of [1,2,4]) for (const position of [0,.5,1]) {
    const crop = cropGeometry(width,height,ratio,zoom,position,position);
    assert.ok(crop.x >= 0 && crop.y >= 0);
    assert.ok(crop.x+crop.width <= width+.00001 && crop.y+crop.height <= height+.00001);
    assert.ok(Math.abs(crop.width/crop.height-ratio)<.00001);
  }
  assert.equal(studioTool('invalid'), 'crop');
  assert.equal(studioTool('pitch'), 'pitch');
});
