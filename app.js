import { terms } from "./terms.js";
import { journal } from "./journal.js";
import { renderText, normalizeHistory, unpack } from "./messages.js";
import { atlas, zones, catalog } from "./atlas.js";
import { reportDays } from "./training.js";
const $ = (s) => document.querySelector(s),
  make = (tag, cl = "", txt = "") => {
    let e = document.createElement(tag);
    e.className = cl;
    e.textContent = txt;
    return e;
  },
  icon = (id) =>
    `<svg aria-hidden="true" class="ico"><use href="icons.svg#${id}"/></svg>`;
for (const i of document.querySelectorAll("i"))
  i.outerHTML = icon(i.textContent);
const btn = (txt, fn, cl = "", ic = "") => {
  const b = make("button", cl, txt);
  if (ic) b.insertAdjacentHTML("afterbegin", icon(ic));
  b.onclick = fn;
  return b;
};
let viewer,
  selection = [],
  manual = false,
  db = [],
  busy = false,
  config = null,
  toastId;
const dialog = $("dialog"),
  body = $("#body"),
  input = $("#input"),
  feed = $("#feed"),
  coach = window.coach,
  storage = "kinenote-v1";
try {
  db = JSON.parse(localStorage.getItem(storage) || "[]");
} catch {}
normalizeHistory(db);
for (const r of db)
  for (const m of r.messages)
    m.regions = (m.regions || []).map((n) => {
      const prefix = n.match(/^(?:左侧|右侧|双侧)/)?.[0] || "";
      const k = n.slice(prefix.length);
      return prefix + (terms[k] || k);
    });
const empty = () => ({
  id: Date.now(),
  messages: [],
  date: new Date().toLocaleString("zh-CN"),
});
let current = db[0] || empty();
function save() {
  db = [current, ...db.filter((x) => x.id !== current.id)];
  try {
    localStorage.setItem(storage, JSON.stringify(db));
  } catch {
    toast("浏览器无法保存，请及时导出");
  }
}
function toast(s) {
  $("#toast").textContent = s;
  $("#toast").hidden = false;
  clearTimeout(toastId);
  toastId = setTimeout(() => ($("#toast").hidden = true), 3500);
}
function modal(t) {
  $("#title").textContent = t;
  body.replaceChildren();
  dialog.showModal();
}
$("#close").onclick = () => dialog.close();
dialog.onclose = () => body.replaceChildren();
dialog.onclick = (e) => {
  if (e.target === dialog && e.clientX < dialog.getBoundingClientRect().left)
    dialog.close();
};
const underneath = (s) => s.replace(/^(左侧|右侧|双侧|左|右)/, ""),
  short = (s) =>
    s.startsWith("左")
      ? "左侧"
      : s.startsWith("右")
        ? "右侧"
        : s.startsWith("双")
          ? "双侧"
          : "";
const links = {
  腹股沟: ["髂腰肌", "内收肌群", "髋关节", "股直肌"],
  髋关节: ["臀中肌", "梨状肌", "髂腰肌", "腹股沟"],
  膝关节: ["股内侧肌", "股外侧肌", "腘绳肌", "腘肌"],
  臀大肌: ["臀中肌", "梨状肌", "髋关节"],
  肩胛区: ["菱形肌", "斜方肌", "冈下肌", "大圆肌"],
  腋下: ["背阔肌", "大圆肌", "肱三头肌", "前锯肌"],
  肩关节: ["三角肌", "冈上肌", "胸小肌"],
  股四头肌: ["股直肌", "股内侧肌", "股外侧肌"],
  腘绳肌: ["半膜肌", "半腱肌", "股二头肌"],
  内收肌群: ["长收肌", "短收肌", "大收肌"],
  下背部: ["腰方肌", "竖脊肌", "臀大肌"],
};
const book = journal({
  modal,
  body,
  dialog,
  btn,
  toast,
  db: () => db,
  load,
  view: () => viewer,
  selection: () => selection,
  select,
  jump,
  mountFinder,
});
function pick(s) {
  const yes = selection.includes(s);
  select(yes ? selection.filter((x) => x !== s) : [...selection, s], true);
  if (!yes) toast("已选 " + s + " · 可继续点选或直接发送");
}
function select(arr, user = false, move = true) {
  book.exit();
  selection = [...new Set(arr)].slice(0, 16);
  manual = user;
  viewer?.focus(selection, move);
  const chips = $("#chips"),
    near = $("#links");
  chips.replaceChildren();
  near.replaceChildren();
  for (const s of selection) chips.append(btn(s + " ×", () => pick(s), "chip"));
  if (selection.length) {
    chips.append(
      btn("单独查看", () => {
        viewer?.focus(selection);
        viewer?.layer("单独");
      }),
      btn("清空", () => select([])),
    );
    const s = selection.find((x) => links[underneath(x)]);
    if (s) {
      near.append("邻近结构");
      for (let x of links[underneath(s)]) {
        const n = short(s) + x;
        if (!selection.includes(n)) near.append(btn("+ " + x, () => pick(n)));
      }
    }
    $("#zone span").textContent = "局部";
  } else if (viewer && move) jump("全身");
  $("#callouts").hidden = !!selection.length;
}
function jump(n) {
  viewer?.zone(n);
  $("#zone span").textContent = n;
  $("#menu").hidden = true;
  $("#callouts").hidden = book.active() || n !== "全身" || selection.length > 0;
}
for (let z in zones)
  $("#menu").append(
    btn(z, () => {
      jump(z);
      if (z === "髋关节" || z === "膝关节") viewer?.layer("透视");
    }),
  );
$("#zone").onclick = () => ($("#menu").hidden = !$("#menu").hidden);
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#zone,#menu")) $("#menu").hidden = true;
});
for (const b of document.querySelectorAll("[data-layer]"))
  b.onclick = () => {
    book.exit();
    viewer?.layer(b.dataset.layer);
    $("#callouts").hidden = true;
  };
for (const [k, f] of Object.entries({
  in: () => viewer?.zoom(0.78),
  out: () => viewer?.zoom(1.28),
  flip: () => viewer?.turn(),
  reset: () => jump("全身"),
}))
  $("#" + k).onclick = () => {
    if (k !== "reset") $("#callouts").hidden = true;
    f();
  };
for (let event of ["pointerdown", "wheel"])
  $("#viewport").addEventListener(event, () => ($("#callouts").hidden = true));
function callouts() {
  const el = $("#callouts");
  el.replaceChildren();
  const w = $("#map").clientWidth,
    h = $("#map").clientHeight,
    unit = Math.min(h / 1.94, w / 1.048);
  for (const [x, y, n] of [
    [-0.193, 1.34, "右侧三角肌"],
    [0.096, 1.29, "左侧胸大肌"],
    [-0.048, 1.065, "右侧腹直肌"],
    [0.11, 0.65, "左侧股直肌"],
    [-0.084, 0.44, "右侧膝关节"],
  ]) {
    const right = x > 0,
      mark = btn(n, () => pick(n), "callout" + (right ? " right" : ""));
    const delta = Math.min(w * 0.31, unit * 0.52);
    mark.style[right ? "left" : "right"] = w * 0.5 + delta + "px";
    mark.style.top = h * 0.5 + (0.84 - y) * unit + "px";
    mark.style.setProperty(
      "--len",
      Math.max(5, delta - unit * Math.abs(x)) + "px",
    );
    el.append(mark);
  }
}
new ResizeObserver(callouts).observe($("#map"));
function mountFinder(
  host,
  { onPick, isSelected = () => false, initialSide = "左侧" } = {},
) {
  host.replaceChildren();
  let d = initialSide;
  const q = make("input"),
    sides = make("div", "pick"),
    all = make("div", "catalog");
  q.placeholder = "搜索肌肉、关节或区域（也可输入英文检索）";
  function results() {
    all.replaceChildren();
    const query = q.value.trim().toLowerCase();
    for (const name of [
      ...new Set([...catalog, ...(viewer?.names || [])]),
    ].filter(
      (s) =>
        s.toLowerCase().includes(query) ||
        (query &&
          Object.keys(terms).some(
            (k) => terms[k] === s && k.toLowerCase().includes(query),
          )),
    )) {
      const choice = btn(
        name,
        () => {
          onPick(d + name);
          results();
        },
        isSelected(d + name) ? "on" : "",
      );
      choice.type = "button";
      all.append(choice);
    }
    if (!all.children.length)
      all.append("没有匹配项，可以回到对话里描述大致位置。");
  }
  for (const x of ["左侧", "右侧", "双侧"]) {
    const sideBtn = btn(
      x,
      () => {
        d = x;
        for (const s of sides.children)
          s.classList.toggle("on", s.textContent === d);
        results();
      },
      x === d ? "on" : "",
    );
    sideBtn.type = "button";
    sides.append(sideBtn);
  }
  q.oninput = results;
  results();
  host.append(q, sides, all);
}
function finder() {
  modal("选择身体部位");
  const host = make("div");
  body.append(host, btn("完成", () => dialog.close(), "primary"));
  mountFinder(host, {
    onPick: (name) => pick(name),
    isSelected: (name) => selection.includes(name),
  });
}
$("#find").onclick = finder;
$("#credit").onclick = () => {
  modal("模型与许可");
  body.innerHTML = `<p><strong>3D 解剖模型</strong><br>BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan<br>Z-Anatomy - The open source atlas of anatomy - CC-BY-SA 4.0</p><p>肌肉、骨骼、关节模型来自 <a href="https://github.com/nqwrc/3d-anatomy" target="_blank" rel="noreferrer">3d-anatomy</a>，由 BodyParts3D 与 Z-Anatomy 工作派生。本应用仅分发这三项模型文件，按 CC BY-SA 4.0 共享；运行时仅调整配色、结构分组和可见图层。<br><a href="NOTICE.md" target="_blank">完整署名与第三方声明</a> · <a href="LICENSE" target="_blank">代码许可 (MIT)</a> · <a href="LICENSE-MODELS.md" target="_blank">模型许可 (CC BY-SA 4.0)</a></p><p>部位标识用于沟通。蓝色小球表示腹股沟、腋下等大致区域，非病灶。拖动旋转，滚轮或双指缩放，按 Shift 拖动可平移。</p>`;
};
function home() {
  const w = make("div", "welcome");
  w.innerHTML = `<div class="logo">${icon("activity")}</div><h1>今天，身体感觉怎么样？</h1><p>描述训练和身体感受，或点选人体图上的部位。<br>我会帮你定位、记录，再一起安排下一步。</p>`;
  for (const [ic, text] of [
    ["crosshair", "深蹲后，左侧腹股沟有点疼"],
    ["dumbbell", "练背后右侧肩胛骨附近酸胀"],
    ["notebook-pen", "今天骑行 30 分钟，状态不错"],
  ]) {
    let b = btn(
      text,
      () => {
        input.value = text;
        input.dispatchEvent(new Event("input"));
        input.focus();
      },
      "example",
      ic,
    );
    b.insertAdjacentHTML("beforeend", icon("arrow-up-right"));
    w.append(b);
  }
  feed.append(w);
}
function show() {
  feed.replaceChildren();
  if (!current.messages.length) home();
  for (const m of current.messages) {
    let el = make("div", "msg " + m.role);
    if (m.role !== "user") {
      const s = make("small", "", m.source || "训练助手");
      s.insertAdjacentHTML("afterbegin", icon("activity"));
      el.append(s);
    }
    if (m.role === "assistant") {
      el.append(renderText(m.content));
      if (m.truncated) {
        const n = make("div", "cut", "回复未完整生成 ");
        n.append(btn("继续生成", () => resume(m), "", "arrow-up-right"));
        el.append(n);
      }
    } else {
      el.append(m.content);
    }
    if (m.regions?.length) {
      el.append(make("br"));
      for (const n of m.regions)
        el.append(btn(n, () => select(m.regions, true), "tag"));
    }
    feed.append(el);
  }
  if (busy) feed.append(make("div", "hint", "正在整理这次记录…"));
  feed.scrollTop = feed.scrollHeight;
}
function load(rec) {
  if (busy) return;
  current = rec;
  select([]);
  input.value = "";
  show();
  dialog.close();
}
$("#new").onclick = () => load(empty());
$("#history").onclick = () => {
  modal("历史记录");
  if (!db.length) body.append("发送第一条消息后，记录会保存在这里。");
  for (let r of db) {
    const row = make("div", "record"),
      b = btn(r.messages[0].content, () => load(r));
    b.prepend(
      make(
        "small",
        "",
        r.date +
          " · " +
          r.messages.filter((x) => x.role === "user").length +
          " 条",
      ),
    );
    row.append(
      b,
      btn(
        "删除",
        () => {
          if (!confirm("确认删除这段对话？")) return;
          db = db.filter((x) => x.id !== r.id);
          localStorage.setItem(storage, JSON.stringify(db));
          if (current.id === r.id) load(empty());
          else {
            row.remove();
            book.refresh();
          }
        },
        "",
        "trash-2",
      ),
    );
    body.append(row);
  }
};
const models = {
  deepseek: ["DeepSeek", "deepseek-chat"],
  openai: ["OpenAI", "gpt-4.1-mini"],
  qwen: ["通义千问", "qwen-plus"],
  gemini: ["Gemini", "gemini-2.5-flash"],
  anthropic: ["Claude", "claude-sonnet-4-5"],
};
$("#settings").onclick = () => {
  modal("模型设置");
  body.innerHTML = `<label>服务商<select id="vendor"><option value="">本地模式 · 规则匹配</option>${Object.keys(
    models,
  )
    .map((k) => `<option value="${k}">${models[k][0]}</option>`)
    .join(
      "",
    )}</select></label><div id="credentials"><label>模型 ID<input id="model" autocomplete="off"></label><label>API Key<input type="password" autocomplete="off" id="key" placeholder="仅用于本次页面会话"></label></div><p id="notice"></p>`;
  let v = $("#vendor");
  v.value = config?.provider || "";
  v.onchange = () => {
    $("#credentials").hidden = !v.value;
    $("#key").value = config?.provider === v.value ? config.key : "";
    $("#model").value =
      config?.provider === v.value ? config.model : models[v.value]?.[1] || "";
    $("#notice").textContent = v.value
      ? "启用后，发送消息或生成计划会将当前对话的近期内容、部位和已授权共享的档案及摘要发送给所选服务商，可能产生费用。请确认账号可用的模型 ID，避免提交身份信息。密钥不写入记录。"
      : "离线匹配常用部位、保守反馈和计划模板，不调用大模型。历史记录保存在本机浏览器，清除网站数据后会丢失。";
  };
  v.onchange();
  body.append(
    btn(
      "应用设置",
      () => {
        let key = $("#key").value.trim(),
          model = $("#model").value.trim();
        if (v.value && (!key || !model)) {
          $("#notice").textContent = "请填写模型 ID 和密钥。";
          return;
        }
        config = v.value ? { provider: v.value, model, key } : null;
        $("#provider").textContent = config ? models[v.value][0] : "本地模式";
        $("#privacy").textContent = config
          ? "发送时共享近期对话给所选模型"
          : "对话保存在当前浏览器";
        dialog.close();
      },
      "primary",
    ),
  );
};
const last = () =>
  current.messages.filter((m) => m.role === "user" && m.regions.length).at(-1)
    ?.regions || [];
function detect(t) {
  const chunks = t
    .split(/[，,。；;！!？?\n]/)
    .filter(
      (c) =>
        /疼|痛|麻|不适|酸|难受|肿|僵硬|紧|胀/.test(c) &&
        !/(不|没|无)(疼|痛|麻|不适|酸|胀)/.test(c),
    );
  const targeted = chunks.flatMap((c) => coach.detect(c, []));
  if (targeted.length) t = chunks.join("，");
  let a = coach.detect(t, []);
  for (let k of catalog.slice(41)) {
    let i = t.indexOf(k);
    if (i < 0) continue;
    let p = t.slice(Math.max(0, i - 2), i).match(/([左右双])侧?$/);
    a = a.filter(
      (x) => !coach.detect(k, []).some((y) => underneath(x) === underneath(y)),
    );
    a.push((p ? p[1] + "侧" : "") + k);
  }
  const expanded = [...new Set(Object.values(terms))].filter(
    (k) => k.length >= 2 && !catalog.includes(k) && t.includes(k),
  );
  for (let k of expanded) {
    const i = t.indexOf(k),
      p = t.slice(Math.max(0, i - 2), i).match(/([左右双])侧?$/);
    if (!expanded.some((q) => q !== k && q.includes(k)))
      a.push((p ? p[1] + "侧" : "") + k);
  }
  return a.length ? [...new Set(a)] : coach.detect(t, last());
}
let timer;
input.oninput = () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (!manual && !busy) {
      let a = detect(input.value);
      if (a.length || selection.length) select(a);
    }
  }, 350);
};
function lock(flag) {
  busy = flag;
  for (let id of ["send", "new", "history", "plan", "settings", "input", "log"])
    $("#" + id).disabled = flag;
  show();
}
async function query(history, regions, continuing = false, extra = "") {
  const messages = history
    .slice(-18)
    .map((x, i, arr) => ({
      role: x.role,
      content:
        (i === arr.length - 1
          ? x.content.slice(0, 7000)
          : continuing && i === arr.length - 2
            ? x.content.slice(-6000)
            : x.content.slice(0, 1100)) +
        (x.regions?.length
          ? "\n关联部位：" + x.regions.join("、").slice(0, 320)
          : ""),
    }));
  const suffix = book.context() + extra;
  messages.at(-1).content =
    messages.at(-1).content.slice(0, Math.max(0, 11600 - suffix.length)) +
    suffix;
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...config, messages, regions, catalog }),
  });
  const j = await res.json();
  if (!res.ok || !j.reply) throw Error("调用失败");
  const x = unpack(j.reply);
  return { ...j, reply: x.text, truncated: j.truncated || x.truncated };
}
async function resume(m) {
  if (busy) return;
  if (!config) {
    toast("请先在右上角设置模型，再继续生成");
    return;
  }
  const i = current.messages.indexOf(m);
  if (i < 0) return;
  const history = current.messages.slice(0, i + 1);
  const regions = history[i - 1]?.regions || [];
  lock(true);
  try {
    const j = await query(
      [
        ...history,
        {
          role: "user",
          content:
            "上条回复中断了。请从最后几个字后直接接续，不重复前文，不添加开场白。",
        },
      ],
      regions,
      true,
    );
    m.content += j.reply;
    m.truncated = !!j.truncated;
    m.source = models[config.provider][0];
    save();
  } catch {
    toast("续写失败，已保留原回复。请检查模型和网络");
  } finally {
    lock(false);
    feed.querySelectorAll(".msg")[i]?.scrollIntoView({ block: "nearest" });
  }
}
async function send(isPlan = false) {
  if (busy) return;
  clearTimeout(timer);
  let t = input.value.trim();
  if (isPlan) t = "请结合本次记录制定一周训练与恢复计划。" + t;
  if (!t && !selection.length) return input.focus();
  if (!t) t = "我在图上确认了这些部位，请结合上一条记录继续分析。";
  const analysisDays = isPlan ? 0 : reportDays(t);
  const report = analysisDays ? book.report(analysisDays) : null;
  if (report && config && !confirm(`将把近 ${analysisDays} 天已确认的训练明细（${report.count} 条）发送给所选模型用于分析，是否继续？`)) return;
  const prior = current.messages.slice(),
    picked =
      manual && selection.length ? selection : isPlan ? selection : detect(t);
  let regions = [...new Set(picked)];
  let m = {
    role: "user",
    content: t,
    regions,
    time: new Date().toLocaleString("zh-CN"),
  };
  current.messages.push(m);
  input.value = "";
  select(regions);
  manual = false;
  save();
  lock(true);
  let reply,
    source = "本地助手 · 规则模式",
    focus = [],
    truncated = false;
  if (config)
    try {
      const j = await query(
        current.messages,
        regions,
        false,
        report?.context || "",
      );
      reply = j.reply;
      truncated = !!j.truncated;
      source = models[config.provider][0];
      focus = (j.focus || [])
        .map((k) => short(k) + underneath(k))
        .filter((k) => viewer?.has(k));
      if (!regions.length && focus.length && !manual) {
        select(focus);
        m.regions = focus;
      }
    } catch {
      source = "模型调用失败 · 已切换为本地反馈";
      toast("请检查模型 ID、密钥及网络");
    }
  if (!reply) {
    if (report) reply = report.text;
    else if (isPlan)
      reply = coach.plan([...prior, m], regions.length ? regions : last());
    else {
      reply = coach.reply(t, regions, prior);
      if (
        !regions.length &&
        /骑行|训练|跑步|散步|健身|爬坡/.test(t) &&
        reply.startsWith("这句话")
      )
        reply =
          "这次活动已记下。可以再补充体感强度（0–10 分）、训练时长和当晚睡眠，方便下次对比。\n\n如果没有不适，不必为了记录而指定某块肌肉。";
      if (regions.length && reply.startsWith("这句话"))
        reply =
          "已标注：" +
          regions.join("、") +
          "。这个位置仅供沟通。请补充诱发动作、持续时间和是否影响日常活动；出现明显无力或持续疼痛时先停止相关动作并就医。";
      if (
        regions.some((s) => underneath(s) === "腹股沟") &&
        !/急诊|立即停止/.test(reply)
      )
        reply =
          "已定位到腹股沟区域，还不能确定具体肌肉。你可以在图上选择邻近结构，也可以只保留这个区域。\n\n" +
          reply;
    }
  }
  const logs = current.messages.filter(
    (x) => x.role === "user" && !x.content.startsWith("请结合本次记录制定"),
  );
  if (!truncated && !isPlan && !report && logs.length && logs.length % 5 === 0) {
    const batch = logs.slice(-5);
    reply +=
      "\n\n最近 5 条记录回顾\n" +
      batch
        .map(
          (x, i) =>
            `${i + 1}. ${x.content.slice(0, 75)}${x.content.length > 75 ? "…" : ""}`,
        )
        .join("\n") +
      "\n提及部位：" +
      ([...new Set(batch.flatMap((x) => x.regions))].join("、") || "未标注");
  }
  current.messages.push({
    role: "assistant",
    content: reply,
    regions: focus,
    source,
    truncated,
    time: new Date().toLocaleString("zh-CN"),
  });
  save();
  lock(false);
  const first = feed.querySelector(".msg:nth-last-child(1)");
  if (first && first.clientHeight > feed.clientHeight)
    feed.scrollTop +=
      first.getBoundingClientRect().top - feed.getBoundingClientRect().top - 14;
}
$("#send").onclick = () => send();
$("#plan").onclick = () => send(true);
$("#log").onclick = () => {
  if (busy) return;
  book.logDraft(input.value, detect(input.value));
};
input.onkeydown = (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    send();
  }
};
$("#export").onclick = () => {
  modal("导出训练手记");
  let title = make("input"),
    text = make("textarea"),
    row = make("div", "row");
  title.value = "训练与恢复手记 " + current.date.split(" ")[0];
  text.value =
    current.messages
      .map(
        (m) =>
          "## " +
          (m.role === "user" ? "个人记录" : m.source) +
          " · " +
          m.time +
          "\n\n" +
          (m.regions.length ? "部位：" + m.regions.join("、") + "\n\n" : "") +
          m.content +
          (m.truncated ? "\n\n[此回复尚未生成完整]" : ""),
      )
      .join("\n\n") ||
    "部位：" +
      selection.join("、") +
      "\n\n训练内容：\n\n身体感受：\n\n后续计划：";
  const dl = async (ext) => {
    let a = make("a"),
      b = new Blob(["# " + title.value + "\n\n" + text.value], {
        type: "text/markdown;charset=utf-8",
      });
    if (ext === "docx")
      try {
        let r = await fetch("/api/docx", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: title.value, text: text.value }),
        });
        if (!r.ok) throw Error();
        b = await r.blob();
      } catch {
        return toast("Word 导出失败，请确认本地服务仍在运行");
      }
    a.href = URL.createObjectURL(b);
    a.download = title.value.replace(/[\\/:*?"<>|]/g, "-") + "." + ext;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };
  row.append(
    btn("Markdown", () => dl("md"), "", "file-text"),
    btn("Word 文档", () => dl("docx"), "primary", "download"),
  );
  body.append(
    title,
    text,
    make("p", "hint", "可编辑本次导出的内容，不改变原始对话。"),
    row,
  );
};
show();
atlas($("#viewport"), pick, book.openHits)
  .then((v) => {
    viewer = v;
    $("#loading").hidden = true;
    v.focus(selection);
    console.info(
      "未匹配标签",
      catalog.filter((s) => !v.has(s)),
    );
  })
  .catch((e) => {
    console.error(e);
    $("#loading").textContent =
      "3D 加载失败，请打开浏览器硬件加速。仍可通过「选部位」记录。";
  });
