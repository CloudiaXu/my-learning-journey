import vm from "node:vm";
import fs from "node:fs";
import crypto from "node:crypto";
const base = new URL("../", import.meta.url);
export function fixture() {
  const files = new Map(),
    calls = [],
    faults = [];
  let writes = 0,
    locked = false,
    active = "owner@example.test",
    privateRepo = true;
  const props = {
    GITHUB_OWNER: "example",
    GITHUB_REPO: "notes",
    GITHUB_TOKEN: "test-placeholder",
    GITHUB_BRANCH: "main",
    OWNER_EMAIL: active,
    GEMINI_API_KEY: "test-placeholder",
    GEMINI_MODEL: "test-model",
  };
  const response = (code, data) => ({
    getResponseCode: () => code,
    getContentText: () => JSON.stringify(data),
  });
  let aiResponse = { candidates: [] };
  const context = vm.createContext({
    console,
    Date,
    JSON,
    Math,
    Error,
    isFinite,
    encodeURIComponent,
    Utilities: {
      getUuid: () => crypto.randomUUID(),
      Charset: { UTF_8: "utf8" },
      DigestAlgorithm: { SHA_256: "sha256", SHA_1: "sha1" },
      computeDigest: (algorithm, s) =>
        Array.from(
          crypto
            .createHash(algorithm)
            .update(typeof s === "string" ? s : Buffer.from(s))
            .digest(),
        ),
      base64EncodeWebSafe: (b) => Buffer.from(b).toString("base64url"),
      base64Encode: (s) => Buffer.from(s).toString("base64"),
      base64Decode: (s) => Buffer.from(s, "base64"),
      newBlob: (b) => ({
        getDataAsString: () => Buffer.from(b).toString("utf8"),
        getBytes: () => Buffer.from(b),
      }),
      sleep: () => {},
    },
    Session: {
      getActiveUser: () => ({ getEmail: () => active }),
      getEffectiveUser: () => ({ getEmail: () => props.OWNER_EMAIL }),
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperties: () => ({ ...props }),
        getProperty: (k) => props[k],
      }),
    },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => {
          if (locked) return false;
          locked = true;
          return true;
        },
        releaseLock: () => {
          locked = false;
        },
      }),
    },
    UrlFetchApp: {
      fetch: (url, opts) => {
        calls.push({ url, opts });
        if (faults.length) {
          const fault = faults.shift();
          const result = fault(url, opts);
          if (result !== undefined) return result;
        }
        if (url.includes("generativelanguage"))
          return response(200, aiResponse);
        const u = new URL(url),
          path = u.pathname.replace("/repos/example/notes", "");
        if (path === "") return response(200, { private: privateRepo });
        if (path.startsWith("/git/trees/"))
          return response(200, {
            tree: [...files.keys()].map((path) => ({ path, type: "blob" })),
            truncated: false,
          });
        if (path.startsWith("/git/blobs/")) {
          const sha = path.slice("/git/blobs/".length),
            entry = [...files.values()].find((e) => e.sha === sha);
          if (!entry) return response(404, {});
          const bytes = entry.bytes || Buffer.from(entry.text);
          return response(200, {
            encoding: "base64",
            content: bytes.toString("base64"),
            size: bytes.length,
            sha,
          });
        }
        const file = decodeURIComponent(path.replace("/contents/", ""));
        if (opts.method === "get")
          return files.has(file)
            ? response(200, {
                type: "file",
                size: (
                  files.get(file).bytes || Buffer.from(files.get(file).text)
                ).length,
                encoding: "base64",
                content: (
                  files.get(file).bytes || Buffer.from(files.get(file).text)
                ).toString("base64"),
                sha: files.get(file).sha,
              })
            : response(404, {});
        if (opts.method === "put") {
          const p = JSON.parse(opts.payload),
            old = files.get(file);
          if ((old && old.sha !== p.sha) || (!old && p.sha))
            return response(409, {});
          const bytes = Buffer.from(p.content, "base64");
          writes++;
          const entry = {
            bytes,
            text: bytes.toString("utf8"),
            sha: crypto
              .createHash("sha1")
              .update("blob " + bytes.length + "\0")
              .update(bytes)
              .digest("hex"),
          };
          files.set(file, entry);
          return response(201, { content: { sha: entry.sha } });
        }
        throw new Error("Unexpected request " + url);
      },
    },
  });
  context.SCHEMAS_ = Object.fromEntries(
    ["capture", "review", "planning", "discussion"].map((k) => [
      k,
      JSON.parse(
        fs.readFileSync(
          new URL(`schemas/${k}-output.schema.json`, base),
          "utf8",
        ),
      ),
    ]),
  );
  for (const name of ["Core", "Config", "GitHub", "Media", "Gemini", "Service"])
    vm.runInContext(
      fs.readFileSync(new URL("apps-script/" + name + ".gs", base), "utf8"),
      context,
      { filename: name + ".gs" },
    );
  for (const name of ["system", "capture", "review", "planning", "discussion"])
    files.set("prompts/" + name + ".md", {
      text: fs.readFileSync(new URL("../prompts/" + name + ".md", base), "utf8"),
      sha: "prompt-" + name,
    });
  return {
    c: context,
    files,
    calls,
    faults,
    props,
    response,
    setAi: (v) => {
      aiResponse = v;
    },
    setActive: (v) => {
      active = v;
    },
    setPrivate: (v) => {
      privateRepo = v;
    },
    writes: () => writes,
    locked: () => locked,
  };
}
export function payload(f, raw = "我原本以為要整理完整，現在想先記下一句話。") {
  const content = f.c.emptyContent_();
  content.title = "我的判斷";
  return {
    id: f.c.newId_(),
    requestId: crypto.randomUUID(),
    collection: "DevFest Taipei 2026",
    rawContent: raw,
    content,
    ai: null,
  };
}
