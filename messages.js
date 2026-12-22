// Never allow model-generated HTML, embedded requests, or arbitrary links.
const md = window
  .markdownit({ html: false, breaks: true, linkify: false, typographer: false })
  .disable(["image", "link", "autolink"]);
export function unpack(input) {
  let text = String(input || "").trim(),
    truncated = false;
  for (let i = 0; i < 3; i++) {
    const clean = text
      .replace(/^```(?:json)?\s*(?=\{)/i, "")
      .replace(/\}\s*```$/, "}");
    if (
      !/^\s*\{\s*"(?:reply|focus)"/.test(clean) &&
      !/^"\{\\"reply/.test(clean)
    )
      break;
    try {
      const obj = JSON.parse(clean);
      text = typeof obj === "string" ? obj : obj.reply || "";
    } catch {
      truncated = true;
      let s = clean.match(/"reply"\s*:\s*"([\s\S]*)/)?.[1] || "";
      s = s
        .split(/"\s*,\s*"focus"/)[0]
        .replace(/"\s*$/, "")
        .replace(/\\(?:u[\da-fA-F]{0,3})?$/, "");
      try {
        text = JSON.parse('"' + s + '"');
      } catch {
        text = s.replace(/\\n/g, "\n").replace(/\\"/g, '"');
      }
      break;
    }
  }
  return {
    text:
      text.replace(/\s*\[\[FOCUS[\s\S]*$/i, "").trim() ||
      "未收到完整内容，请重新发送。",
    truncated,
  };
}
export function renderText(content) {
  const d = document.createElement("div");
  d.className = "markdown";
  d.innerHTML = md.render(content);
  return d;
}
export function normalizeHistory(db) {
  for (const r of db)
    for (const m of r.messages) {
      if (m.role !== "assistant") continue;
      const x = unpack(m.content);
      m.content = x.text;
      if (x.truncated) m.truncated = true;
    }
}
