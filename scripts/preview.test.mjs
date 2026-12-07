import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
async function load(path){const source=await readFile(new URL(path,import.meta.url),'utf8');const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}});return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);}
const { previewSource, stopAtPreviewEnd } = await load('../lib/preview.ts');
const { videoViewLabel } = await load('../lib/video-views.ts');
test('only published local excerpts can enter the preview player',()=>{
 for(const path of ['/previews/song.m4a','/previews/bandcamp/bandcamp-abc.m4a','/hanatekk-previews/rejection.wav']) assert.equal(previewSource(path),path);
 for(const path of [null,'https://example.com/full.mp3','//example.com/full.mp3','/previews/../full.mp3','/song.mp3']) assert.equal(previewSource(path),null);
});
test('playback and seeking stop at the excerpt boundary',()=>{
 let pauses=0; const audio={currentTime:14,pause(){pauses++;}};
 assert.equal(stopAtPreviewEnd(audio),false); assert.equal(pauses,0);
 audio.currentTime=45; assert.equal(stopAtPreviewEnd(audio),true); assert.equal(audio.currentTime,15); assert.equal(pauses,1);
});
test('unavailable platform counts never become invented zero views',()=>{
 assert.equal(videoViewLabel(undefined),null); assert.equal(videoViewLabel(-1),null); assert.equal(videoViewLabel('123'),null);
 assert.equal(videoViewLabel(0),'0 views'); assert.equal(videoViewLabel(1),'1 view'); assert.equal(videoViewLabel(12500),'12.5K views');
});
