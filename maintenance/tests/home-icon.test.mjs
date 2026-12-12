import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fixture } from './helpers.mjs';
function htmlFixture(f) {
  const result={source:null,title:null,icon:null,meta:[],error:null};
  const output={setTitle(v){result.title=v;return this;},setFaviconUrl(v){result.icon=v;return this;},addMetaTag(name,value){assert.ok(['apple-mobile-web-app-capable','google-site-verification','mobile-web-app-capable','viewport'].includes(name));result.meta.push([name,value]);return this;}};
  f.c.HtmlService={createHtmlOutputFromFile(name){result.source=name;return output;},createHtmlOutput(text){result.error=text;return output;}};
  return result;
}
test('owner HTML configures supported outer-page favicon and mobile metadata',()=>{
  const f=fixture(),r=htmlFixture(f);f.c.doGet();
  assert.equal(r.source,'Index');assert.equal(r.error,null);
  assert.equal(r.icon,'https://raw.githubusercontent.com/CloudiaXu/my-learning-journey/main/assets/icons/icon-512.png');
  assert.deepEqual(r.meta,[['apple-mobile-web-app-capable','yes'],['mobile-web-app-capable','yes'],['viewport','width=device-width, initial-scale=1, viewport-fit=cover']]);
});
test('owner can provide a public icon URL without changing the data repo',()=>{
  const f=fixture(),r=htmlFixture(f);f.props.APP_ICON_URL='https://example.test/public-icon.png';f.c.doGet();assert.equal(r.icon,f.props.APP_ICON_URL);
});
test('icon metadata does not bypass anonymous access protection',()=>{
  const f=fixture(),r=htmlFixture(f);f.setActive('');f.c.doGet();assert.equal(r.source,null);assert.equal(r.icon,null);assert.match(r.error,/無法存取/);
});
test('home icon PNG assets have the promised dimensions',()=>{
  for(const size of [512,180]){const data=fs.readFileSync(new URL(`../../assets/icons/icon-${size}.png`,import.meta.url));assert.equal(data.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(data.readUInt32BE(16),size);assert.equal(data.readUInt32BE(20),size);}
});
