import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
const source = await readFile(new URL('../lib/seo.ts',import.meta.url),'utf8');
const { outputText } = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}});
const {pageMetadata,serializeJsonLd,SITE_URL} = await import('data:text/javascript;base64,'+Buffer.from(outputText).toString('base64'));
test('page metadata has matching canonical and share destinations with plain descriptions',()=>{
 const page=pageMetadata('Music | Aureyx','Hear releases from Aureyx artists.','/music');
 assert.equal(page.alternates.canonical,'/music');assert.equal(page.openGraph.url,'/music');assert.equal(page.description,page.openGraph.description);
 assert.equal(new URL(page.alternates.canonical,SITE_URL).href,SITE_URL+'/music');
});
test('JSON-LD cannot close its containing script tag',()=>{
 const value={name:'</script><script>alert(1)</script>\u2028'};
 const encoded=serializeJsonLd(value);assert.ok(!encoded.includes('<'));assert.deepEqual(JSON.parse(encoded),value);
});
