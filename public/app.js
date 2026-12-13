const $ = id => document.getElementById(id);
let chunks = [], busy = false;

// textContent only: text from a PDF or a model is never run as HTML
function add(parent, tag, text, cls) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (cls) el.className = cls;
  parent.append(el);
  return el;
}
async function api(url, opts) {
  const res = await fetch(url, opts);
  if (res.status === 429) throw new Error("Too many requests. Wait a minute and try again.");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Request failed.");
  return data;
}
function setBusy(value) {
  busy = value;
  $("file").disabled = value;
  $("btn").disabled = value || !chunks.length;
  $("chips").hidden = !chunks.length;
  document.querySelectorAll("#chips button").forEach(b => b.disabled = value);
}
async function upload(file) {
  if (!file || busy) return;
  if (file.size > 4 * 1024 * 1024) { $("status").textContent = "PDF must be under 4 MB."; return; }
  chunks = []; $("log").textContent = ""; setBusy(true);
  $("name").textContent = file.name;
  $("status").textContent = "Reading your PDF…";
  const body = new FormData();
  body.append("file", file);
  try {
    chunks = (await api("/api/upload", {method: "POST", body})).chunks;
    $("status").textContent = "Ready. Ask a question or pick one below.";
  } catch (e) {
    $("status").textContent = e.message;
    $("name").textContent = "Drop a PDF here or click to choose";
  }
  $("file").value = "";
  setBusy(false);
}
async function ask(question) {
  if (busy || !chunks.length || !question.trim()) return;
  setBusy(true); $("status").textContent = ""; $("q").value = "";
  add($("log"), "div", question, "msg you");
  const bot = add($("log"), "div", "Thinking…", "msg bot wait");
  bot.scrollIntoView({block: "nearest"});
  try {
    const r = await api("/api/ask", {method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({question, chunks})});
    bot.textContent = r.answer;
    const copy = add(add(bot, "div", "", "tools"), "button", "Copy");
    copy.type = "button";
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(r.answer); copy.textContent = "Copied"; }
      catch { copy.textContent = "Couldn’t copy"; }
    };
    const d = add(bot, "details", "");
    add(d, "summary", "Show source passages");
    r.sources.forEach(s => add(d, "p", `Page ${s.page}: ${s.text}`));
  } catch (e) {
    bot.textContent = e.message;
    $("q").value = question;
  }
  bot.classList.remove("wait");
  setBusy(false);
}
$("file").onchange = () => upload($("file").files[0]);
["dragover", "dragleave", "drop"].forEach(type => $("drop").addEventListener(type, e => {
  e.preventDefault();
  $("drop").classList.toggle("over", type === "dragover");
  if (type === "drop") upload(e.dataTransfer.files[0]);
}));
document.querySelectorAll("#chips button").forEach(b => b.onclick = () => ask(b.textContent));
$("form").onsubmit = e => { e.preventDefault(); ask($("q").value); };
