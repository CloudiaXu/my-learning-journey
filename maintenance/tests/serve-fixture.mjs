// Local-only browser fixture. Memory-backed services; no external credentials or network.
import http from "node:http";
import vm from "node:vm";
import fs from "node:fs";
import { fixture } from "./helpers.mjs";
const f = fixture();
vm.runInContext(fs.readFileSync(new URL("./demo-proposal.fixture.js", import.meta.url), "utf8"), f.c);
f.c.gemini_ = (_c, task, input, ids) => f.c.demoProposal_(task, input, ids);
const bridge = `window.google={script:{get run(){let success=()=>{},failure=()=>{};const proxy=new Proxy({},{get(_,name){if(name==='withSuccessHandler')return cb=>{success=cb;return proxy};if(name==='withFailureHandler')return cb=>{failure=cb;return proxy};return (...args)=>fetch('/rpc',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,args})}).then(r=>r.json()).then(success,failure);}});return proxy;}}};`;
http
  .createServer(async (req, res) => {
    try {
      if (req.url === "/rpc") {
        let body = "";
        for await (const chunk of req) body += chunk;
        if (body.length > 200000) throw Error("too big");
        const { name, args } = JSON.parse(body);
        if (
          ![
            "getAppConfig",
            "newRecordId",
            "testConnections",
            "saveNote",
            "getNote",
            "listNotes",
            "listReviews",
            "organizeCapture",
            "stageAttachment",
            "getAttachment",
            "organizeNote",
            "discussNote",
            "generateReview",
            "generatePlan",
            "saveReview",
            "savePlan",
          ].includes(name)
        )
          throw Error("invalid method");
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify(f.c[name](...args)));
        return;
      }
      if (req.url === "/bridge.js") {
        res.setHeader("content-type", "application/javascript");
        res.end(bridge);
        return;
      }
      const name = req.url.split("?")[0];
      if (
        !["/", "/index.html", "/style.css", "/client.js", "/media.js"].includes(
          name,
        )
      ) {
        res.writeHead(404);
        res.end();
        return;
      }
      const file = name === "/" ? "index.html" : name.slice(1);
      let data = fs.readFileSync(
        new URL("../web/" + file, import.meta.url),
        "utf8",
      );
      if (file === "index.html")
        data = data
          .replace(
            "<body>",
            '<body><p style="padding:12px;background:#ffd56a;color:#302d43">僅供自動測試：所有服務為記憶體模擬，不會連接 GitHub 或 Gemini。</p>',
          )
          .replace(
            '<script src="client.js">',
            '<script src="/bridge.js"></script><script src="client.js">',
          );
      res.setHeader(
        "content-type",
        file.endsWith(".css")
          ? "text/css"
          : file.endsWith(".js")
            ? "application/javascript"
            : "text/html;charset=utf-8",
      );
      res.end(data);
    } catch (e) {
      res.writeHead(500);
      res.end(JSON.stringify({ ok: false, error: { message: e.message } }));
    }
  })
  .listen(Number(process.env.MLJ_FIXTURE_PORT || 4176), "127.0.0.1", () =>
    console.log("Browser fixture: http://127.0.0.1:4176 (memory only)"),
  );
