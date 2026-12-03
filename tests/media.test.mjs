import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { fixture, payload } from "./helpers.mjs";
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l1sAAAAASUVORK5CYII=",
  "base64",
);
function image(f, bytes = png) {
  return {
    noteId: f.c.newId_(),
    id: crypto.randomUUID(),
    name: "投影片.png",
    mimeType: "image/png",
    origin: "external",
    data: bytes.toString("base64"),
  };
}
function savedImage(f) {
  const upload = image(f),
    asset = f.c.stageAttachment(upload);
  assert.equal(asset.ok, true, JSON.stringify(asset));
  const p = {
    ...payload(f, ""),
    id: upload.noteId,
    attachments: [asset.data],
    links: [],
  };
  const saved = f.c.saveNote(p);
  assert.equal(saved.ok, true, JSON.stringify(saved));
  return { upload, asset: asset.data, p, saved: saved.data };
}
test("photo-only capture saves exact original bytes without Gemini or base64 in Markdown", () => {
  const f = fixture();
  delete f.props.GEMINI_API_KEY;
  const { asset, saved } = savedImage(f);
  assert.equal(saved.record.rawContent, "");
  assert.equal(saved.record.schemaVersion, 2);
  assert.ok(saved.record.title);
  assert.equal(saved.record.processing.state, "raw_saved");
  assert.deepEqual(f.files.get(asset.path).bytes, png);
  assert.equal(
    f.c.serialize_(saved.record).includes(png.toString("base64")),
    false,
  );
  const read = f.c.getAttachment(saved.record.id, asset.id);
  assert.equal(read.ok, true);
  assert.equal(read.data.data, png.toString("base64"));
  assert.equal(
    f.calls.some((x) => x.url.includes("generativelanguage")),
    false,
  );
});
test("upload replay is idempotent; same asset ID cannot overwrite originals", () => {
  const f = fixture(),
    p = image(f);
  assert.equal(f.c.stageAttachment(p).ok, true);
  assert.equal(f.c.stageAttachment(p).ok, true);
  assert.equal(f.writes(), 1);
  const changed = Buffer.concat([png, Buffer.from([1])]);
  assert.equal(
    f.c.stageAttachment({ ...p, data: changed.toString("base64") }).error.code,
    "CONFLICT",
  );
  assert.equal(f.writes(), 1);
});
test("media rejects type spoofing, path traversal, public storage and excessive size", () => {
  const f = fixture(),
    p = image(f);
  assert.equal(
    f.c.stageAttachment({
      ...p,
      data: Buffer.from("not a png").toString("base64"),
    }).error.code,
    "MEDIA_TYPE",
  );
  assert.equal(f.c.stageAttachment({ ...p, id: "../../x" }).ok, false);
  assert.equal(
    f.c.stageAttachment({ ...p, mimeType: "image/svg+xml" }).ok,
    false,
  );
  f.setPrivate(false);
  assert.equal(f.c.stageAttachment(p).error.code, "PRIVATE_REPO");
  assert.equal(f.writes(), 0);
});
test("large originals read through Git blobs and remain byte identical", () => {
  const f = fixture(),
    bytes = Buffer.concat([png, Buffer.alloc(1024 * 1024 + 100, 3)]);
  const upload = image(f, bytes),
    asset = f.c.stageAttachment(upload).data;
  const loaded = f.c.readAsset_(f.c.config_(), asset);
  assert.equal(loaded.data, bytes.toString("base64"));
  assert.ok(f.calls.some((x) => x.url.includes("/git/blobs/")));
});
test("unreferenced uploads survive failed note save and can be reattached by retry", () => {
  const f = fixture(),
    upload = image(f),
    asset = f.c.stageAttachment(upload).data,
    p = {
      ...payload(f, ""),
      id: upload.noteId,
      attachments: [asset],
      links: [],
    };
  const original = f.c.writeRecord_;
  f.c.writeRecord_ = () => f.c.fail_("NETWORK", "unknown");
  assert.equal(f.c.saveNote(p).ok, false);
  assert.deepEqual(f.files.get(asset.path).bytes, png);
  f.c.writeRecord_ = original;
  assert.equal(f.c.saveNote(p).ok, true);
  assert.equal(f.writes(), 2);
});
test("photo-only AI receives inlineData and cannot invent personal judgments", () => {
  const f = fixture(),
    { saved, asset } = savedImage(f);
  const content = f.c.emptyContent_();
  content.externalKnowledge = ["投影片中的外部知識"];
  f.setAi({
    candidates: [
      {
        finishReason: "STOP",
        content: { parts: [{ text: JSON.stringify(content) }] },
      },
    ],
  });
  const output = f.c.organizeNote(saved.record.id);
  assert.equal(output.ok, true, JSON.stringify(output));
  const request = f.calls.find((x) => x.url.includes(":generateContent"));
  const parts = JSON.parse(request.opts.payload).contents[0].parts;
  assert.equal(parts[2].inlineData.data, png.toString("base64"));
  assert.equal(JSON.parse(parts[1].text).assetId, asset.id);
  content.judgments = ["我認同投影片"];
  f.setAi({
    candidates: [
      {
        finishReason: "STOP",
        content: { parts: [{ text: JSON.stringify(content) }] },
      },
    ],
  });
  assert.equal(f.c.organizeNote(saved.record.id).error.code, "AI_OUTPUT");
});
test("AI failure cannot erase the saved original media", () => {
  const f = fixture(),
    { saved, asset } = savedImage(f);
  f.setAi({ candidates: [] });
  assert.equal(f.c.organizeNote(saved.record.id).ok, false);
  assert.deepEqual(f.files.get(asset.path).bytes, png);
  assert.equal(f.c.getNote(saved.record.id).ok, true);
});
test("URL-only record is valid but cannot hallucinate fetched article content", () => {
  const f = fixture(),
    p = {
      ...payload(f, ""),
      links: [{ url: "https://example.com/article", status: "not_fetched" }],
      attachments: [],
    };
  assert.equal(f.c.saveNote(p).ok, true);
  assert.equal(f.c.organizeNote(p.id).error.code, "LINK_NOT_FETCHED");
  assert.equal(
    f.calls.some((x) => x.url.includes("example.com/article")),
    false,
  );
  assert.equal(
    f.c.saveNote({
      ...payload(f, ""),
      links: [{ url: "javascript:alert(1)", status: "not_fetched" }],
    }).ok,
    false,
  );
});
test("confirmed AI versions are retained and original media cannot be changed", () => {
  const f = fixture(),
    { p, saved, asset } = savedImage(f);
  const proposal = f.c.emptyContent_();
  proposal.externalKnowledge = ["外部內容"];
  const ai = {
    proposal,
    model: "test",
    generatedAt: new Date().toISOString(),
    promptVersion: "test-v1",
    demo: false,
  };
  const first = f.c.saveNote({
    ...p,
    requestId: "confirm-1",
    expectedSha: saved.sha,
    content: proposal,
    ai,
  });
  assert.equal(first.ok, true);
  const second = f.c.saveNote({
    ...p,
    requestId: "confirm-2",
    expectedSha: first.data.sha,
    content: proposal,
    ai,
  });
  assert.equal(second.ok, true);
  assert.equal(second.data.record.aiHistory.length, 1);
  assert.equal(
    f.c.saveNote({
      ...p,
      requestId: "replace",
      expectedSha: second.data.sha,
      attachments: [],
    }).error.code,
    "IMMUTABLE_RAW",
  );
  assert.deepEqual(f.files.get(asset.path).bytes, png);
});
test("v1 notes remain readable after schema extension", () => {
  const f = fixture(),
    p = payload(f);
  const record = f.c.noteFromInput_(p, null);
  record.schemaVersion = 1;
  delete record.attachments;
  delete record.links;
  delete record.aiHistory;
  delete record.processing;
  delete record.content.externalKnowledge;
  delete record.content.expressedThoughts;
  delete record.content.transcripts;
  delete record.content.uncertainties;
  assert.equal(f.c.parseRecord_(f.c.serialize_(record)).schemaVersion, 1);
});

test("mixed audio and image preserve originals and transcript source IDs", () => {
  const f = fixture(),
    photo = image(f),
    a = f.c.stageAttachment(photo).data;
  const wav = Buffer.alloc(100);
  wav.write("RIFF");
  wav.write("WAVE", 8);
  const audio = {
    noteId: photo.noteId,
    id: crypto.randomUUID(),
    name: "my-thought.wav",
    mimeType: "audio/wav",
    origin: "self",
    data: wav.toString("base64"),
  };
  const b = f.c.stageAttachment(audio).data;
  const p = {
    ...payload(f, ""),
    id: photo.noteId,
    attachments: [a, b],
    links: [],
  };
  assert.equal(f.c.saveNote(p).ok, true);
  const proposal = f.c.emptyContent_();
  proposal.transcripts = [
    { assetId: b.id, text: "My synthetic thought.", uncertainties: [] },
  ];
  proposal.judgments = ["This is my expressed thought."];
  f.setAi({
    candidates: [
      {
        finishReason: "STOP",
        content: { parts: [{ text: JSON.stringify(proposal) }] },
      },
    ],
  });
  assert.equal(f.c.organizeNote(p.id).ok, true);
  proposal.transcripts[0].assetId = a.id;
  f.setAi({
    candidates: [
      {
        finishReason: "STOP",
        content: { parts: [{ text: JSON.stringify(proposal) }] },
      },
    ],
  });
  assert.equal(f.c.organizeNote(p.id).error.code, "AI_OUTPUT");
});
test("media-aware review includes unprocessed originals and stable note citations", () => {
  const f = fixture(),
    { saved } = savedImage(f);
  const output = {
    title: "review",
    observations: [
      {
        kind: "observation",
        text: "external slide",
        sourceIds: [saved.record.id],
      },
    ],
    openQuestions: [],
    optionalDirections: [],
    suggestedQuestion: "",
  };
  f.setAi({
    candidates: [
      {
        finishReason: "STOP",
        content: { parts: [{ text: JSON.stringify(output) }] },
      },
    ],
  });
  const r = f.c.generateReview({
    intent: "",
    selected: [{ kind: "notes", id: saved.record.id }],
  });
  assert.equal(r.ok, true);
  const request = f.calls.find((x) => x.url.includes(":generateContent"));
  const parts = JSON.parse(request.opts.payload).contents[0].parts;
  assert.equal(parts[2].inlineData.mimeType, "image/png");
  assert.equal(JSON.parse(parts[1].text).noteId, saved.record.id);
});
test("AI discussion is an explicit proposal; saved transcript keeps roles and append-only history", () => {
  const f = fixture(),
    p = payload(f, "Synthetic learning thought."),
    saved = f.c.saveNote(p).data;
  const result = {
    reply: "An AI suggestion, not your decision.",
    suggestedQuestion: "What matters to you?",
    relatedNoteIds: [p.id],
  };
  f.setAi({
    candidates: [
      {
        finishReason: "STOP",
        content: { parts: [{ text: JSON.stringify(result) }] },
      },
    ],
  });
  const before = f.writes(),
    response = f.c.discussNote(p.id, "What should I notice?");
  assert.equal(response.ok, true);
  assert.equal(f.writes(), before);
  const conversation = [
    { role: "user", text: response.data.userMessage },
    {
      role: "assistant",
      text: response.data.proposal.reply,
      model: response.data.model,
      generatedAt: response.data.generatedAt,
      promptVersion: response.data.promptVersion,
    },
  ];
  const update = {
    ...p,
    requestId: "chat-save",
    expectedSha: saved.sha,
    conversation,
  };
  const r = f.c.saveNote(update);
  assert.equal(r.ok, true);
  assert.equal(r.data.record.conversation[1].role, "assistant");
  assert.equal(r.data.record.content.judgments.length, 0);
  assert.equal(
    f.c.saveNote({
      ...update,
      requestId: "rewrite-chat",
      expectedSha: r.data.sha,
      conversation: [],
    }).error.code,
    "IMMUTABLE_RAW",
  );
});

test('a conversation-only original is valid and readable without text or attachments',()=>{const f=fixture(),p={...payload(f,''),conversation:[{role:'user',text:'I want to understand this experience.'}]};const saved=f.c.saveNote(p);assert.equal(saved.ok,true);assert.equal(f.c.getNote(p.id).ok,true);assert.equal(saved.data.record.rawContent,'');assert.equal(saved.data.record.conversation[0].role,'user');});

test("RPC key reordering preserves originals while actual changes remain rejected", () => {
  const f = fixture(), {p, saved, asset} = savedImage(f);
  const reordered = Object.fromEntries(Object.entries(asset).reverse());
  const updated = f.c.saveNote({...p, expectedSha:saved.sha, requestId:"reordered", attachments:[reordered]});
  assert.equal(updated.ok, true, JSON.stringify(updated));
  const changed = f.c.saveNote({...p, expectedSha:updated.data.sha, requestId:"changed", attachments:[{...reordered,name:"different.png"}]});
  assert.equal(changed.ok,false);
  assert.equal(changed.error.code,"IMMUTABLE_RAW");
  assert.equal(f.c.stableJson_([{url:"https://example.com",status:"not_fetched"}]), f.c.stableJson_([{status:"not_fetched",url:"https://example.com"}]));
  assert.notEqual(f.c.stableJson_([1,2]), f.c.stableJson_([2,1]));
});

test("same AI save recovers at history limit and after transport key reordering",()=>{
 const f=fixture(), {p,saved}=savedImage(f);
 const proposal=f.c.emptyContent_(), ai={proposal,model:"test",generatedAt:new Date().toISOString(),promptVersion:"v1",demo:false};
 let prior=saved, last;
 for(let i=0;i<11;i++){last={...p,requestId:"history-"+i,expectedSha:prior.sha,content:proposal,ai};const r=f.c.saveNote(last);assert.equal(r.ok,true,JSON.stringify(r));prior=r.data;}
 const writes=f.writes();
 const reverse=v=>Array.isArray(v)?v.map(reverse):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).reverse().map(([k,x])=>[k,reverse(x)])):v;
 const replay=f.c.saveNote(reverse(last));assert.equal(replay.ok,true,JSON.stringify(replay));assert.equal(f.writes(),writes);
 assert.equal(f.c.saveNote({...last,requestId:"another",expectedSha:prior.sha}).error.code,"HISTORY_LIMIT");
});
test("legacy request digests still accept exact recovery payloads",()=>{
 const f=fixture(), p=payload(f), saved=f.c.saveNote(p).data;
 saved.record.submissionDigest=f.c.submissionDigest_(p,true);
 assert.equal(f.c.replayRecord_(saved,p).sha,saved.sha);
 assert.throws(()=>f.c.replayRecord_(saved,{...p,rawContent:"different"}));
});
