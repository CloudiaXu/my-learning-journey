import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const read = (p) =>
  fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
test("Apps Script build embeds assets instead of relative web URLs", () => {
  const html = read("dist/apps-script/Index.html");
  assert.ok(html.includes("include_('Styles')"));
  assert.ok(html.includes("include_('Client')"));
  assert.ok(html.includes("include_('Media')"));
  assert.equal(/(?:src|href)="(?:client.js|media.js|style.css)"/.test(html), false);
});
test("bundled backend compiles and default deployment is private", () => {
  new vm.Script(read("dist/apps-script/Code.gs"));
  const manifest = JSON.parse(read("dist/apps-script/appsscript.json"));
  assert.equal(manifest.webapp.access, "MYSELF");
  assert.equal(manifest.webapp.executeAs, "USER_DEPLOYING");
  assert.deepEqual(manifest.oauthScopes, [
    "https://www.googleapis.com/auth/script.external_request",
    "https://www.googleapis.com/auth/userinfo.email",
  ]);
});
