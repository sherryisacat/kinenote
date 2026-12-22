import { terms } from "./terms.js";
import * as T from "./vendor/three.module.min.js";
import { GLTFLoader } from "./vendor/GLTFLoader.js";
import { DRACOLoader } from "./vendor/DRACOLoader.js";
const groups = {
  颈部: "sternocleidomastoid|scalene|splenius capitis",
  胸锁乳突肌: "sternocleidomastoid",
  斜方肌: "trapezius muscle",
  三角肌: "deltoid muscle",
  胸大肌: "pectoralis major",
  胸小肌: "pectoralis minor",
  前锯肌: "serratus anterior",
  肱二头肌: "biceps brachii",
  肱三头肌: "triceps brachii",
  前臂肌群: "carpi|brachioradialis|pronator|supinator|palmaris longus",
  背阔肌: "latissimus dorsi",
  菱形肌: "rhomboid",
  竖脊肌: "longissimus|iliocostalis|spinalis thoracis",
  腹直肌: "rectus abdominis",
  腹外斜肌: "external abdominal oblique",
  髂腰肌: "psoas major|iliacus muscle",
  腹股沟: "inguinal ligament",
  髋关节: "capsule of hip joint|iliofemoral|ischiofemoral|pubofemoral",
  臀大肌: "gluteus maximus",
  臀中肌: "gluteus medius",
  梨状肌: "piriformis muscle",
  内收肌群: "adductor (longus|brevis|magnus|minimus)|gracilis muscle|pectineus",
  股四头肌: "rectus femoris|vastus ",
  股直肌: "rectus femoris",
  股外侧肌: "vastus lateralis",
  股内侧肌: "vastus medialis",
  腘绳肌: "biceps femoris|semitendinosus|semimembranosus",
  股二头肌: "biceps femoris",
  半腱肌: "semitendinosus",
  膝关节: "knee joint|cruciate ligament|meniscus|patellar ligament",
  腓肠肌: "head of gastrocnemius",
  比目鱼肌: "soleus muscle",
  胫骨前肌: "tibialis anterior muscle",
  踝关节:
    "tibiofibular ligament|tibiotalar ligament|tibiocalcaneal ligament|tibionavicular ligament",
  足底: "plantar aponeurosis|quadratus plantae|flexor digitorum brevis",
  肩关节: "capsule of glenohumeral|glenohumeral ligament",
  肘关节: "capsule of elbow|annular ligament of radius",
  手腕: "capsule of radiocarpal",
  下背部: "quadratus lumborum|multifidus lumborum|iliocostalis lumborum",
  肩胛区: "infraspinatus muscle|supraspinatus|teres minor|teres major|rhomboid",
  腋下: "teres major|serratus anterior",
  臀小肌: "gluteus minimus",
  半膜肌: "semimembranosus",
  股中间肌: "vastus intermedius",
  缝匠肌: "sartorius",
  阔筋膜张肌: "tensor fasciae latae",
  冈上肌: "supraspinatus",
  冈下肌: "infraspinatus",
  大圆肌: "teres major",
  小圆肌: "teres minor",
  肩胛提肌: "levator scapulae",
  腰大肌: "psoas major",
  髂肌: "iliacus muscle",
  长收肌: "adductor longus",
  短收肌: "adductor brevis",
  大收肌: "adductor magnus",
  股薄肌: "gracilis muscle",
  肱肌: "brachialis muscle",
  肱桡肌: "brachioradialis",
  髂胫束: "iliotibial tract",
  跟腱: "calcaneal tendon",
  腹内斜肌: "internal abdominal oblique",
  腘肌: "popliteus muscle",
  腰方肌: "quadratus lumborum",
  肩胛下肌: "subscapularis",
  胸大肌锁骨部: "clavicular head of pectoralis major",
  腹横肌: "transversus abdominis",
  膈肌: "^diaphragm$",
  髌骨: "^patella$",
  肩胛骨: "^scapula$",
  股骨: "^femur$",
  肋骨: " rib$",
  锁骨: "^clavicle$",
  胫骨: "^tibia$",
  腓骨: "^fibula$",
  肱骨: "^humerus$",
};
Object.assign(groups, {
  肱肌: "^brachialis muscle",
  喙肱肌: "coracobrachialis muscle",
  三角肌前束: "clavicular part of deltoid",
  三角肌中束: "acromial part of deltoid",
  三角肌后束: "scapular spinal part of deltoid",
  肱三头肌长头: "long head of triceps",
  肱三头肌外侧头: "lateral head of triceps",
  肱三头肌内侧头: "medial head of triceps",
  肱二头肌长头: "long head of biceps brachii",
  肱二头肌短头: "short head of biceps brachii",
  大菱形肌: "rhomboid major",
  小菱形肌: "rhomboid minor",
  斜方肌上束: "descending part of trapezius",
  斜方肌中束: "transverse part of trapezius",
  斜方肌下束: "ascending part of trapezius",
  腓骨短肌: "fibularis brevis",
  腓骨长肌: "fibularis longus",
  胫骨后肌: "tibialis posterior",
  耻骨肌: "pectineus",
  股方肌: "quadratus femoris",
  闭孔外肌: "obturator externus",
  闭孔内肌: "obturator internus",
  旋后肌: "supinator",
  掌长肌: "palmaris longus",
  旋前圆肌: "pronator teres",
  旋前方肌: "pronator quadratus",
  膈肌: "^diaphragm$",
});
export const catalog = Object.keys(groups);
const rules = catalog.map((k) => [k, new RegExp(groups[k], "i")]);
const rear =
  /斜方|背|菱形|脊|臀|梨状|腘|股二|半腱|半膜|腓肠|比目|肩胛|肱三|冈下|圆肌|跟腱/;
export const zones = {
  全身: [0.84, 1.94, 0],
  肩颈: [1.42, 0.52, 3.14],
  胸背: [1.26, 0.72, 0],
  手臂: [1.11, 0.93, 0],
  腰腹: [1.06, 0.55, 0],
  髋关节: [0.86, 0.47, 0.32],
  臀部: [0.86, 0.54, 3.14],
  大腿: [0.625, 0.69, 0],
  膝关节: [0.45, 0.38, 0],
  小腿与足: [0.22, 0.57, 0],
};
const side = (s) => (s.startsWith("左") ? 1 : s.startsWith("右") ? -1 : 0),
  base = (s) => s.replace(/^(左侧|右侧|双侧|左|右)/, "");
export async function atlas(el, notify, onHistory) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 15),
    render = new T.WebGLRenderer({ antialias: true, alpha: true });
  render.setPixelRatio(Math.min(1.8, devicePixelRatio));
  render.outputColorSpace = T.SRGBColorSpace;
  const canvas = render.domElement;
  el.prepend(canvas);
  canvas.style.touchAction = "none";
  scene.add(new T.HemisphereLight(0xfff8f8, 0xbabccc, 1.9));
  for (let [x, y, z, i] of [
    [3, 5, 4, 2],
    [-2, 2, -4, 1.65],
    [-4, 0, 2, 0.6],
  ]) {
    let l = new T.DirectionalLight(0xffffff, i);
    l.position.set(x, y, z);
    scene.add(l);
  }
  const draco = new DRACOLoader()
    .setDecoderPath("./vendor/")
    .setDecoderConfig({ type: "wasm" })
    .setWorkerLimit(3);
  const loader = new GLTFLoader().setDRACOLoader(draco);
  let list = [],
    selected = [],
    mode = "肌肉",
    hover,
    dirty = true,
    w,
    h,
    drag,
    pts = new Map(),
    gap = 0;
  const goal = { x: 0, y: 0.84, z: 0, size: 1.94, a: 0, b: 0 },
    now = { ...goal };
  const v = new T.Vector3(),
    cast = new T.Raycaster(),
    tip = document.querySelector("#tip");
  const mat = (color, opacity = 1) =>
    new T.MeshStandardMaterial({
      color,
      roughness: 0.74,
      side: T.DoubleSide,
      transparent: opacity < 1,
      opacity,
      depthWrite: opacity === 1,
    });
  const metal = mat(0x3357f9),
    hot = mat(0xffac75),
    ghost = mat(0xb5b8c5, 0.072),
    joint = mat(0xb9c9d3),
    bone = mat(0xf1e7d9);
  const arr = await Promise.all(
    ["muscular", "skeletal", "joints"].map((k) =>
      loader.loadAsync("./" + k + ".glb"),
    ),
  );
  arr.forEach(({ scene: s }, layer) => {
    scene.add(s);
    s.updateMatrixWorld(true);
    s.traverse((m) => {
      if (!m.isMesh) return;
      const raw = m.userData.za_name || m.parent.userData.za_name || m.name,
        n = raw.replace(/\.[lr]$/i, ""),
        lr = raw.endsWith(".l") ? 1 : raw.endsWith(".r") ? -1 : 0;
      if (
        !layer &&
        /\bfascia\b|bursa|retinaculum|sheath|platysma|epicranial|aponeurosis(?!.*plantar)/i.test(
          n,
        ) &&
        !/plantar aponeurosis/i.test(n)
      ) {
        m.visible = false;
        return;
      }
      const names = rules.filter(([k, r]) => r.test(n)).map(([k]) => k),
        name = terms[n] || names.at(-1) || n;
      names.push(name);
      const prefix = lr === 1 ? "左侧" : lr === -1 ? "右侧" : "";
      const box = new T.Box3().setFromObject(m),
        center = box.getCenter(new T.Vector3());
      const c = new T.Color().setHSL(
        0.016 + ((n.length * 7) % 5) * 0.003,
        0.45,
        0.54 + ((n.length * 13) % 9) * 0.009,
      );
      const normal =
        layer === 1
          ? bone
          : layer === 2
            ? joint
            : mat(
                m.material.name === "Tendon" ||
                  /tendon|tract|ligament|aponeurosis|linea alba/i.test(n)
                  ? 0xe9d6c4
                  : c.multiplyScalar(0.74),
              );
      m.info = {
        lr,
        layer,
        box,
        center,
        n,
        names,
        label: prefix + name,
        normal,
      };
      list.push(m);
      m.material = normal;
    });
  });
  draco.dispose();
  // Regional markers are locators, not diagnoses or individual muscles.
  for (let sign of [1, -1])
    for (let [n, x, y, z] of [
      ["腹股沟", 0.069, 0.861, 0.089],
      ["腋下", 0.151, 1.267, 0.021],
    ]) {
      const m = new T.Mesh(new T.SphereGeometry(0.016, 24, 18), metal);
      m.position.set(x * sign, y, z);
      scene.add(m);
      const box = new T.Box3().setFromObject(m);
      m.info = {
        lr: sign,
        layer: 3,
        box,
        center: m.position,
        n,
        names: [n],
        label: (sign == 1 ? "左侧" : "右侧") + n,
        normal: metal,
      };
      list.push(m);
    }
  const fits = (m, k) => {
    const d = m.info;
    return (
      (!side(k) || !d.lr || d.lr === side(k)) &&
      (d.names.includes(base(k)) || d.n === base(k))
    );
  };
  const isDeep =
    /胸小肌|梨状肌|腰大肌|髂肌|臀中肌|臀小肌|菱形肌|冈上肌|冈下肌|肩胛下肌|小圆肌|大圆肌|前锯肌|比目鱼肌|股中间肌|腘肌|腰方肌|腹横肌|闭孔|股方肌|髂腰肌|肩胛提肌|短收肌|半膜肌|腹内斜肌/;
  const inner = mat(0xbe6153),
    muted = mat(0xc3ceda),
    cold = mat(0xb9c7d6, 0.065),
    warm = [mat(0xffce65), mat(0xff8848), mat(0xe23c47)];
  let heatData = {},
    heatOn = false;
  const picker = document.querySelector("#depth"),
    closePicker = () => {
      picker.hidden = true;
      picker.replaceChildren();
    };
  function paint() {
    for (const m of list) {
      let d = m.info,
        sel = selected.some((k) => fits(m, k));
      m.visible =
        sel ||
        (d.layer !== 3 &&
          (mode === "肌肉" ||
            (mode === "骨骼" && d.layer !== 0) ||
            mode === "透视"));
      if (heatOn) {
        m.visible = d.layer !== 3 || !!d.hits;
        m.material =
          m === hover
            ? hot
            : d.hits
              ? warm[d.hits >= 5 ? 2 : d.hits >= 2 ? 1 : 0]
              : d.layer === 0
                ? cold
                : muted;
        continue;
      }
      m.material =
        m === hover
          ? hot
          : sel
            ? metal
            : mode === "透视" && d.layer === 0
              ? !selected.length && isDeep.test(d.label)
                ? inner
                : ghost
              : d.normal;
    }
    dirty = true;
  }
  function heat(data) {
    heatOn = !!data;
    heatData = data || {};
    hover = null;
    tip.hidden = true;
    closePicker();
    for (const m of list) {
      const matches = Object.keys(heatData)
        .filter((k) => fits(m, k))
        .sort((a, b) => heatData[b] - heatData[a]);
      m.info.heatLabel = matches[0];
      m.info.hits = heatData[matches[0]] || 0;
    }
    paint();
    sync();
  }
  function zone(k) {
    const [y, size, a] = zones[k];
    Object.assign(goal, { x: 0, y, z: 0, size, a, b: 0 });
    if (k === "全身" || mode === "单独") mode = "肌肉";
    closePicker();
    paint();
    sync();
  }
  function sync() {
    document
      .querySelectorAll("[data-layer]")
      .forEach((b) =>
        b.classList.toggle("on", !heatOn && b.dataset.layer === mode),
      );
  }
  function focus(keys, move = true) {
    closePicker();
    hover = null;
    tip.hidden = true;
    selected = [...keys];
    const targets = list.filter((m) => keys.some((k) => fits(m, k)));
    if (move && targets.length) {
      let box = new T.Box3();
      targets.forEach((m) => box.union(m.info.box));
      const ct = box.getCenter(v),
        dim = box.getSize(new T.Vector3()),
        s = Math.max(
          0.32,
          dim.y * 1.7,
          (dim.x * 1.65) / Math.min(1, w / h),
          dim.z * 1.65,
        );
      const names = keys.join("");
      Object.assign(goal, {
        x: ct.x,
        y: ct.y,
        z: ct.z,
        size: Math.min(2.1, s),
        a: rear.test(keys[0]) ? Math.PI : 0,
        b: 0,
      });
      if (names.includes("腹股沟") && keys.length === 1) {
        goal.y = 0.85;
        goal.size = 0.43;
        goal.z = 0.05;
      }
      mode =
        isDeep.test(names) ||
        /关节|手腕|髂腰|梨状|臀中|臀小|菱形|胸小|竖脊|比目|前锯|髂肌|腰大|下背|股中间|腹横|短收|肩胛骨|股骨|肱骨|髌骨|锁骨/.test(
          names,
        ) ||
        targets.some((m) => m.info.layer === 1)
          ? "透视"
          : "肌肉";
      sync();
    }
    paint();
  }
  function resize() {
    w = el.clientWidth;
    h = el.clientHeight;
    render.setSize(w, h);
    dirty = true;
  }
  new ResizeObserver(resize).observe(el);
  resize();
  paint();
  let stamp = performance.now();
  function frame() {
    requestAnimationFrame(frame);
    let moving = false;
    const t = performance.now(),
      ease = 1 - Math.exp(-Math.min(t - stamp, 85) / 115);
    stamp = t;
    for (let k in now) {
      let dif = goal[k] - now[k];
      if (k === "a") dif = Math.atan2(Math.sin(dif), Math.cos(dif));
      if (Math.abs(dif) > 0.0001) {
        now[k] += dif * ease;
        moving = true;
      }
    }
    if (!moving && !dirty) return;
    dirty = false;
    const { x, y, z, a, b, size } = now,
      half = (size / 2) * Math.max(1, (0.54 * h) / w);
    camera.top = half;
    camera.bottom = -half;
    camera.right = (half * w) / h;
    camera.left = -camera.right;
    camera.position.set(
      x + 4 * Math.sin(a) * Math.cos(b),
      y + 4 * Math.sin(b),
      z + 4 * Math.cos(a) * Math.cos(b),
    );
    camera.lookAt(x, y, z);
    camera.updateProjectionMatrix();
    render.render(scene, camera);
    document.querySelector("#scale").textContent = Math.round(194 / size) + "%";
  }
  frame();
  function ray(e) {
    const rect = canvas.getBoundingClientRect();
    cast.setFromCamera(
      {
        x: (2 * (e.clientX - rect.left)) / w - 1,
        y: 1 - (2 * (e.clientY - rect.top)) / h,
      },
      camera,
    );
    const hits = cast.intersectObjects(
        list.filter((m) => m.visible && (!heatOn || m.info.hits)),
        false,
      ),
      unique = new Map();
    for (const hit of hits) {
      const m = hit.object;
      if (!unique.has(m.info.label)) unique.set(m.info.label, m);
    }
    let result = [...unique.values()];
    if (mode === "透视" && !heatOn)
      result.sort((a, b) => priority(b) - priority(a));
    return result;
  }
  const priority = (m) =>
    selected.some((k) => fits(m, k))
      ? 4
      : isDeep.test(m.info.label)
        ? 3
        : m.info.layer === 0
          ? 1
          : 2;
  function pick(e) {
    return ray(e)[0];
  }
  function chooseDepth(e, hits) {
    closePicker();
    picker.hidden = false;
    const top = document.createElement("div");
    top.textContent = "点选穿过的结构";
    const close = document.createElement("button");
    close.textContent = "×";
    close.onclick = closePicker;
    top.append(close);
    picker.append(top);
    for (const m of hits) {
      const b = document.createElement("button");
      b.textContent = m.info.label;
      const tag = document.createElement("small");
      tag.textContent = ["肌肉", "骨骼", "关节", "区域"][m.info.layer];
      if (m.info.layer === 0 && isDeep.test(m.info.label))
        tag.textContent = "深层";
      b.append(tag);
      b.onmouseenter = () => {
        hover = m;
        paint();
      };
      b.onmouseleave = () => {
        hover = null;
        paint();
      };
      b.onclick = () => {
        closePicker();
        notify(m.info.label);
      };
      picker.append(b);
    }
    picker.style.left =
      Math.max(6, Math.min(w - picker.offsetWidth - 8, e.offsetX + 12)) + "px";
    picker.style.top =
      Math.max(6, Math.min(h - picker.offsetHeight - 8, e.offsetY - 35)) + "px";
  }
  const zoom = (f) => {
    goal.size = T.MathUtils.clamp(goal.size * f, 0.105, 2.8);
  };
  canvas.onwheel = (e) => {
    e.preventDefault();
    zoom(Math.exp(Math.sign(e.deltaY) * 0.145));
  };
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onpointerdown = (e) => {
    closePicker();
    canvas.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, e);
    drag = {
      x: e.clientX,
      y: e.clientY,
      len: pts.size > 1 ? 10 : 0,
      pan: e.shiftKey || e.button === 2,
    };
    tip.hidden = true;
    hover = null;
    paint();
  };
  canvas.onpointermove = (e) => {
    if (pts.has(e.pointerId)) {
      pts.set(e.pointerId, e);
      if (pts.size === 2) {
        let [a, b] = pts.values(),
          g = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        if (gap && g) zoom(gap / g);
        gap = g;
        return;
      }
      if (!drag) return;
      let dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      drag.len += Math.hypot(dx, dy);
      drag.x = e.clientX;
      drag.y = e.clientY;
      if (drag.pan) {
        goal.y += (dy * goal.size) / h;
        goal.x -= ((dx * goal.size) / h) * Math.cos(goal.a);
        goal.z += ((dx * goal.size) / h) * Math.sin(goal.a);
      } else {
        goal.a -= dx * 0.011;
        goal.b = T.MathUtils.clamp(goal.b + dy * 0.007, -1.36, 1.36);
      }
      return;
    }
    if (e.pointerType !== "mouse") return;
    let m = pick(e);
    if (m !== hover) {
      hover = m;
      paint();
    }
    tip.hidden = !m;
    canvas.style.cursor = m ? "pointer" : "grab";
    if (m) {
      tip.textContent = heatOn
        ? m.info.heatLabel + " · " + m.info.hits + " 条"
        : m.info.label + (mode === "透视" ? " · 点击选层" : "");
      tip.style.left = Math.min(w - tip.offsetWidth - 8, e.offsetX + 14) + "px";
      tip.style.top = Math.max(4, e.offsetY - 38) + "px";
    }
  };
  canvas.onpointerup = (e) => {
    pts.delete(e.pointerId);
    gap = 0;
    if (drag && drag.len < 6) {
      const hits = ray(e),
        m = hits[0];
      if (m) {
        if (heatOn) onHistory(m.info.heatLabel);
        else if (mode === "透视" && hits.length > 1) chooseDepth(e, hits);
        else notify(m.info.label);
      }
    }
    drag = null;
  };
  canvas.onpointercancel = () => {
    pts.clear();
    drag = null;
    gap = 0;
  };
  canvas.onpointerleave = () => {
    hover = null;
    tip.hidden = true;
    paint();
  };
  return {
    heat,
    focus,
    zone,
    zoom,
    turn: () => (goal.a += Math.PI),
    layer: (k) => {
      closePicker();
      mode = k;
      sync();
      paint();
    },
    names: [...new Set(list.map((m) => terms[m.info.n] || m.info.n))],
    has: (k) => list.some((m) => fits(m, k)),
    count: list.length,
  };
}
