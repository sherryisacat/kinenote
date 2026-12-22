// Metrics and profile never leave this browser unless sharing is enabled.
import { prefill, buildReport } from "./training.js";
const $ = (s) => document.querySelector(s),
  create = (t, c = "", v = "") => {
    const n = document.createElement(t);
    n.className = c;
    n.textContent = v;
    return n;
  };
const P = "kinenote-profile-v2",
  D = "kinenote-sessions-v2";
const get = (k, f) => {
  try {
    return JSON.parse(localStorage.getItem(k)) || f;
  } catch {
    return f;
  }
};
const day = (n = 0) => {
  let t = new Date();
  t.setDate(t.getDate() - n);
  return [
    t.getFullYear(),
    String(t.getMonth() + 1).padStart(2, "0"),
    String(t.getDate()).padStart(2, "0"),
  ].join("-");
};
function dateOf(s) {
  const a = String(s).match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
  return a ? `${a[1]}-${a[2].padStart(2, "0")}-${a[3].padStart(2, "0")}` : "";
}
const fields = [
  ["height", "身高 (cm)", 50, 260],
  ["weight", "体重 (kg)", 10, 500],
  ["age", "年龄", 1, 120],
  ["fat", "体脂率 (%)", 1, 80],
  ["goal", "目标与可训练时间"],
  ["health", "手术、伤病及医生限制"],
  ["notes", "常用动作、重量和偏好"],
];
export function journal({
  modal,
  body,
  dialog,
  btn,
  toast,
  db,
  load,
  view,
  selection,
  select,
  jump,
  mountFinder,
}) {
  let profile = get(P, {}),
    sessions = get(D, []),
    filter = "all",
    days = 30,
    active = false,
    hitList = [];
  const store = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch {
      alert("浏览器存储不可用或空间不足。请先备份记录。");
      return false;
    }
  };
  function openProfile() {
    modal("个人身体档案");
    const f = create("form", "formgrid");
    for (const [k, l, min, max] of fields) {
      const label = create("label", min ? "" : "wide", l),
        inp = create(min ? "input" : "textarea");
      inp.name = k;
      if (min) {
        inp.type = "number";
        inp.min = min;
        inp.max = max;
        inp.step = k === "age" ? 1 : 0.1;
      } else inp.maxLength = 600;
      inp.value = profile[k] || "";
      label.append(inp);
      f.append(label);
    }
    const consent = create(
      "label",
      "wide consent",
      "向所选在线模型附加这份档案与近 7 天训练摘要",
    );
    const check = create("input");
    check.type = "checkbox";
    check.checked = !!profile.share;
    consent.prepend(check);
    const save = create("button", "primary", "保存档案");
    save.type = "submit";
    f.append(
      consent,
      create(
        "div",
        "wide hint",
        "默认仅存本机。开启共享后，之后每次在线对话都会附加上述资料和统计，不包含日志原文。",
      ),
      save,
      btn("清空档案", (e) => {
        e.preventDefault();
        if (confirm("清空个人档案？保留训练与对话记录。")) {
          profile = {};
          localStorage.removeItem(P);
          dialog.close();
        }
      }),
    );
    f.onsubmit = (e) => {
      e.preventDefault();
      let p = { ...Object.fromEntries(new FormData(f)), share: check.checked };
      if (store(P, p)) {
        profile = p;
        dialog.close();
        toast("档案已保存在本机");
      }
    };
    body.append(f);
  }
  const range = (n) =>
    sessions.filter((x) => x.date >= day(n - 1) && x.date <= day());
  const avg = (arr, k) => {
    let v = arr.filter((x) => x[k] != null);
    return v.length
      ? (v.reduce((a, x) => a + x[k], 0) / v.length).toFixed(1)
      : "—";
  };
  const sum = (arr, k) => arr.reduce((a, x) => a + (x[k] || 0), 0);
  function context() {
    if (!profile.share) return "";
    const a = range(7);
    return (
      "\n\n【个人档案 · 用户自述】\n" +
      fields
        .filter(([k]) => profile[k])
        .map(([k, l]) => l + "：" + profile[k])
        .join("\n") +
      `\n近7天手动登记：${a.length}次训练，${sum(a, "duration")}分钟，平均主观用力程度${avg(a, "rpe")}/10，平均疲劳${avg(a, "fatigue")}/10。空白值代表未记录。`
    );
  }
  function editor(prev = {}, from) {
    modal(prev.id ? "编辑训练" : "登记训练与恢复");
    const f = create("form", "formgrid");
    const draft = prefill(from?.content || "");
    const init = prev.id
      ? { ...prev }
      : {
          date:
            (from?.draft ? draft.date : dateOf(from?.time) || draft.date) ||
            day(),
          type: draft.type,
          duration: draft.duration,
          rpe: draft.rpe,
          fatigue: draft.fatigue,
          sleep: draft.sleep,
        };
    if (!init.date) init.date = day();
    for (const [id, label, min, max] of [
      ["date", "训练日期"],
      ["type", "项目或动作"],
      ["duration", "时长（分钟）", 1, 1440],
      ["rpe", "体感强度 RPE（1–10）", 1, 10],
      ["fatigue", "次日疲劳（0–10，可后补）", 0, 10],
      ["sleep", "当晚睡眠（小时，可后补）", 0, 24],
    ]) {
      const l = create("label", "", label),
        i = create("input");
      i.name = id;
      i.type = id === "date" ? "date" : id === "type" ? "text" : "number";
      if (id === "date") i.max = day();
      if (i.type === "number") {
        i.min = min;
        i.max = max;
        i.step = id === "sleep" ? ".1" : "1";
      }
      i.maxLength = 70;
      i.required = !["sleep", "fatigue"].includes(id);
      i.value = init[id] ?? "";
      l.append(i);
      f.append(l);
    }
    const areas = [
      ...new Set([...(prev.pain || []), ...(from?.regions || selection())]),
    ];
    const checked = new Set(
      prev.id ? prev.pain || [] : prev.pain?.length ? prev.pain : from?.regions || [],
    );
    const row = create("div", "wide");
    row.append(create("div", "", "不适部位 · 仅勾选确有不适的位置"));
    const list = create("div", "catalog");
    const searchHost = create("div", "findbox");
    searchHost.hidden = true;
    function renderAreas() {
      list.replaceChildren();
      if (!areas.length)
        list.append(
          create("div", "hint", "尚未添加部位，可搜索选择，或在人体图上点选后再登记。"),
        );
      for (const name of areas) {
        const l = create("label", "consent", name),
          i = create("input");
        i.type = "checkbox";
        i.name = "pain";
        i.value = name;
        i.checked = checked.has(name);
        i.onchange = () => {
          if (i.checked) checked.add(name);
          else checked.delete(name);
        };
        l.prepend(i);
        list.append(l);
      }
    }
    renderAreas();
    const searchBtn = btn("＋ 搜索部位", () => {
      searchHost.hidden = !searchHost.hidden;
      if (!searchHost.hidden)
        mountFinder(searchHost, {
          onPick: (name) => {
            if (!areas.includes(name)) areas.push(name);
            checked.add(name);
            renderAreas();
          },
          isSelected: (name) => checked.has(name),
        });
    });
    searchBtn.type = "button";
    row.append(list, searchBtn, searchHost);
    const save = create("button", "primary", "保存训练");
    save.type = "submit";
    f.append(
      row,
      create(
        "div",
        "wide hint",
        "训练负荷 = 分钟 × 主观用力程度。1 为非常轻松，10 为极限。每次训练只登记一次，次日可补录恢复情况。",
      ),
      save,
    );
    if (prev.id)
      f.append(
        btn("删除本次", (e) => {
          e.preventDefault();
          if (confirm("确定删除这条训练登记？")) {
            const a = sessions.filter((x) => x.id !== prev.id);
            if (store(D, a)) {
              sessions = a;
              trend();
              refresh();
            }
          }
        }),
      );
    f.onsubmit = (e) => {
      e.preventDefault();
      const data = new FormData(f),
        entry = Object.fromEntries(data);
      entry.pain = [...checked];
      entry.id = prev.id || Date.now();
      entry.ref = prev.ref || from?.time;
      for (let k of ["duration", "rpe", "fatigue", "sleep"])
        entry[k] = entry[k] === "" ? null : +entry[k];
      entry.load = entry.duration * entry.rpe;
      let a = [entry, ...sessions.filter((x) => x.id !== entry.id)].sort(
        (a, b) => b.date.localeCompare(a.date),
      );
      if (store(D, a)) {
        sessions = a;
        if (from?.draft) {
          dialog.close();
          toast("训练已保存，可在「趋势」中查看或编辑");
        } else trend();
        refresh();
      }
    };
    body.append(f);
  }
  function trend() {
    modal("训练负荷与恢复");
    const row = create("div", "row");
    row.append(
      btn("＋ 登记训练", () => editor(), "primary"),
      create("span", "hint", "仅统计已确认的训练，不重复计算对话"),
    );
    body.append(row);
    const a = range(7);
    let panel = create("div", "stats");
    for (let [title, value] of [
      ["近 7 天训练", a.length + " 次"],
      ["训练时长", sum(a, "duration") + " 分钟"],
      ["平均疲劳", avg(a, "fatigue")],
    ]) {
      let card = create("div");
      card.append(create("small", "", title), create("b", "", value));
      panel.append(card);
    }
    body.append(panel);
    const week = Array.from({ length: 4 }, (_, i) =>
      range(28).filter(
        (e) => e.date >= day(27 - i * 7) && e.date <= day(21 - i * 7),
      ),
    );
    const max = Math.max(1, ...week.map((v) => sum(v, "load")));
    body.append(create("h4", "", "近四周 · 每 7 天汇总"));
    const chart = create("div", "chart");
    chart.innerHTML =
      "<div><span>起始日期</span><span>负荷</span><span>疲劳</span><span>睡眠 h</span></div>";
    week.forEach((a, i) => {
      const line = create("div");
      const bar = create("span", "track"),
        size = create("b");
      size.style.width = (sum(a, "load") / max) * 100 + "%";
      bar.append(size, create("span", "", a.length ? sum(a, "load") : "—"));
      line.append(
        create("span", "", day(27 - i * 7).slice(5)),
        bar,
        create("span", "", avg(a, "fatigue")),
        create("span", "", avg(a, "sleep")),
      );
      chart.append(line);
    });
    body.append(
      chart,
      create(
        "div",
        "hint",
        "负荷是时长 × RPE 的总和，疲劳和睡眠取已填均值。— 表示未记录，不代表 0。",
      ),
      create("h4", "", "全部训练 · 点击编辑或补录"),
    );
    if (!sessions.length)
      body.append(
        create("p", "", "暂无登记。可从对话气泡下方的「登记训练」开始。"),
      );
    for (let x of sessions) {
      const b = btn("", () => editor(x), "session");
      b.append(
        create("b", "", x.date + "  " + x.type),
        create(
          "small",
          "",
          `${x.duration} 分钟 · RPE ${x.rpe} · 疲劳 ${x.fatigue ?? "—"} · 睡眠 ${x.sleep ?? "—"} h`,
        ),
      );
      body.append(b);
    }
  }
  const legend = $("#legend");
  function refresh() {
    if (!active) return;
    hitList = [];
    if (filter === "all") {
      for (const r of db())
        for (const m of r.messages)
          if (
            m.role === "user" &&
            m.regions?.length &&
            !m.content.startsWith("请结合本次记录制定")
          )
            hitList.push({
              date: dateOf(m.time || r.date),
              text: m.content,
              names: m.regions,
              record: r,
            });
    } else
      for (const s of sessions)
        if (s.pain?.length)
          hitList.push({
            date: s.date,
            text: s.type,
            names: s.pain,
            session: s,
          });
    hitList = hitList.filter((x) => !days || x.date >= day(days - 1));
    const counts = {};
    for (const x of hitList)
      for (let k of new Set(x.names)) counts[k] = (counts[k] || 0) + 1;
    view()?.heat(counts);
    const area = $("#rank");
    area.replaceChildren();
    for (const [k, v] of Object.entries(counts).sort((a, b) => b[1] - a[1])) {
      const b = btn(`${k} · ${v}`, () => openHits(k));
      b.dataset.level = v >= 5 ? "3" : v >= 2 ? "2" : "1";
      area.append(b);
    }
    if (!area.children.length)
      area.append(
        filter === "all"
          ? "暂无部位记录，试试选择「全部」。"
          : "暂无不适标记，请在登记训练时勾选。",
      );
  }
  function openHits(k) {
    modal(k + " · " + (filter === "all" ? "历史提及" : "标记不适"));
    body.append(
      btn(
        "放大此部位",
        () => {
          dialog.close();
          exit();
          select([k], true);
        },
        "primary",
      ),
    );
    for (const h of hitList
      .filter((x) => x.names.includes(k))
      .sort((a, b) => b.date.localeCompare(a.date))) {
      let b = btn(
        "",
        () => {
          if (h.session) editor(h.session);
          else {
            exit();
            load(h.record);
            select([k], true);
          }
        },
        "session",
      );
      b.append(create("small", "", h.date), create("span", "", h.text));
      body.append(b);
    }
  }
  function exit() {
    if (!active) return;
    active = false;
    legend.hidden = true;
    $("#heat").classList.remove("on");
    view()?.heat(null);
    jump("全身");
  }
  $("#heat").onclick = () => {
    if (active) return exit();
    if (!view()) return toast("请等待模型载入");
    select([]);
    jump("全身");
    active = true;
    $("#heat").classList.add("on");
    $("#callouts").hidden = true;
    legend.hidden = false;
    refresh();
  };
  $("#leave").onclick = exit;
  $("#kind").onchange = (e) => {
    filter = e.target.value;
    refresh();
  };
  $("#period").onchange = (e) => {
    days = +e.target.value;
    refresh();
  };
  $("#profile").onclick = openProfile;
  $("#trends").onclick = trend;
  return {
    exit,
    refresh,
    context,
    openHits,
    log: (m) => editor(sessions.find((x) => x.ref === m.time) || {}, m),
    logDraft: (text, regions) =>
      editor({}, { content: text, regions, draft: true }),
    report: (n) => buildReport(sessions, n),
    sessions: () => sessions.slice(),
    active: () => active,
  };
}
