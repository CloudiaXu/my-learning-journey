import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const read = (p) =>
  fs.readFileSync(new URL("../../" + p, import.meta.url), "utf8");
test("Apps Script build is two files with inlined assets", () => {
  const html = read("dist/apps-script/Index.html");
  assert.equal(/(?:src|href)="(?:client.js|media.js|style.css)"/.test(html), false);
  assert.equal(html.includes("<?"), false);
  assert.ok(html.includes("樣式開始：改外觀只改這一段"));
  assert.ok(html.includes("window.JourneyMedia"));
  const files = fs.readdirSync(new URL("../../dist/apps-script/", import.meta.url)).sort();
  assert.deepEqual(files, ["Code.gs", "Index.html", "appsscript.json"]);
});
test("REPO property can replace GITHUB_OWNER and GITHUB_REPO", async () => {
  const { fixture } = await import("./helpers.mjs");
  const f = fixture();
  delete f.props.GITHUB_OWNER;
  delete f.props.GITHUB_REPO;
  f.props.REPO = "someone/my-learning-journey";
  const c = f.c.config_();
  assert.equal(c.owner, "someone");
  assert.equal(c.repo, "my-learning-journey");
  f.props.REPO = "missing-slash";
  assert.throws(() => f.c.config_(), /REPO/);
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
