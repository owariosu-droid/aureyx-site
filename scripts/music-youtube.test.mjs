import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
let source=await readFile(new URL('../data/music-youtube.ts',import.meta.url),'utf8');
const snapshots=[];
for(const [,name,path] of source.matchAll(/import (\w+) from "(.+\.json)";/g)){
 const snapshot=JSON.parse(await readFile(new URL('../data/'+path,import.meta.url),'utf8'));
 snapshots.push(snapshot);source=source.replace(`import ${name} from "${path}";`,`const ${name} = ${JSON.stringify(snapshot)};`);
}
const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}});
const {savedMusicVideos,mergedMusicVideos}=await import('data:text/javascript;base64,'+Buffer.from(outputText).toString('base64'));
test('each artist uses only its verified saved channel videos during a feed outage',()=>{
 for(const channel of snapshots){
  assert.deepEqual(savedMusicVideos(channel.channelId),channel.videos);
  assert.deepEqual(mergedMusicVideos(channel.channelId,[]),channel.videos);
  for(const video of channel.videos){assert.match(video.id,/^[\w-]{11}$/);assert.ok(Number.isFinite(Date.parse(video.published)));}
 }
 assert.deepEqual(savedMusicVideos('unknown'),[]);
});
test('a stale live cache cannot hide newer saved uploads and duplicate IDs retain live metadata',()=>{
 const channel=snapshots.find(item=>item.videos.length>1);
 const old=channel.videos.at(-1);
 const live={...old,title:'Updated title'};
 const merged=mergedMusicVideos(channel.channelId,[live]);
 assert.equal(merged[0].id,channel.videos[0].id);
 assert.equal(merged.find(item=>item.id===old.id).title,'Updated title');
 assert.equal(new Set(merged.map(item=>item.id)).size,merged.length);
});
