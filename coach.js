/* KineNote offline coach
 * Front-end only: body-part detection, cautious feedback, and a conservative
 * recovery plan. No network calls and no medical diagnosis.
 *
 * Public API: window.coach = { detect(text, previous), reply(text, regions, history), plan(history, regions) }
 */
(function (root) {
  'use strict';

  var SIDE_LABELS = { left: '左侧', right: '右侧', both: '双侧' };

  var REGION_DEFS = [
    { name: '颈部', aliases: ['颈部', '脖子', '颈椎', '后颈', '项部', '颈'] },
    { name: '胸锁乳突肌', aliases: ['胸锁乳突肌', '锁乳突肌', '脖子侧面', '脖颈侧面', '颈侧', '脖子两侧', '颈前侧'] },
    { name: '斜方肌', aliases: ['斜方肌', '上斜方肌', '中斜方肌', '下斜方肌', '中下斜方肌', '肩颈', '肩颈肌肉', '肩膀靠近脖子', '肩颈连接处'] },
    { name: '三角肌', aliases: ['三角肌', '肩部', '肩膀', '肩前束', '肩中束', '肩后束', '肩外侧', '肩头', '肩部肌肉'] },
    { name: '胸大肌', aliases: ['胸大肌', '胸肌', '上胸', '胸部', '胸肌上部', '胸大肌上部', '胸部肌肉', '胸口'] },
    { name: '胸小肌', aliases: ['胸小肌'] },
    { name: '前锯肌', aliases: ['前锯肌', '肋骨外侧', '胸外侧', '肋骨侧面'] },
    { name: '肱二头肌', aliases: ['肱二头肌', '二头肌', '上臂前侧', '大臂前侧', '上臂', '大臂', '手臂', '胳膊'] },
    { name: '肱三头肌', aliases: ['肱三头肌', '三头肌', '上臂后侧', '大臂后侧', '上臂', '大臂', '手臂', '胳膊'] },
    { name: '前臂肌群', aliases: ['前臂肌群', '前臂', '小臂', '前臂肌肉', '手臂', '胳膊'] },
    { name: '背阔肌', aliases: ['背阔肌', '背阔', '背部', '后背', '背'] },
    { name: '菱形肌', aliases: ['菱形肌', '肩胛骨缝', '肩胛缝', '肩胛间区', '肩胛骨间', '肩胛骨内侧', '肩胛骨内侧缘', '肩胛内侧', '上背', '上背部', '中背', '中背部'] },
    { name: '竖脊肌', aliases: ['竖脊肌', '脊柱两侧', '脊柱旁', '腰背肌', '腰背肌肉', '后腰两侧', '脊柱两旁'] },
    { name: '腹直肌', aliases: ['腹直肌', '腹肌', '腹部', '小腹', '上腹', '下腹', '肚子', '肚脐周围'] },
    { name: '腹外斜肌', aliases: ['腹外斜肌', '腹斜肌', '侧腹', '腰侧', '侧腰', '腰腹两侧', '侧腹部'] },
    { name: '髂腰肌', aliases: ['髂腰肌', '髋屈肌', '髋屈肌群', '腰大肌', '髂肌', '腹股沟深部'] },
    { name: '腹股沟', aliases: ['腹股沟', '腹股沟区', '大腿根', '大腿根部', '胯根'] },
    { name: '髋关节', aliases: ['髋关节', '髋部', '髋', '大转子', '胯', '胯部'] },
    { name: '臀大肌', aliases: ['臀大肌', '臀部', '屁股', '臀', '臀部下侧'] },
    { name: '臀中肌', aliases: ['臀中肌', '臀部外侧', '臀外侧', '髋外侧', '臀部上外侧'] },
    { name: '梨状肌', aliases: ['梨状肌', '臀部深层', '臀部深部', '坐骨区', '坐骨附近', '梨状肌区'] },
    { name: '内收肌群', aliases: ['内收肌群', '内收肌', '大腿内侧', '大腿内收', '大腿根部内侧', '大腿'] },
    { name: '股四头肌', aliases: ['股四头肌', '大腿前侧', '大腿前面', '股四头', '大腿前侧肌群', '大腿前侧肌肉', '大腿'] },
    { name: '股直肌', aliases: ['股直肌', '大腿正前侧', '大腿前侧中间'] },
    { name: '股外侧肌', aliases: ['股外侧肌', '大腿前外侧', '大腿外侧前部', '大腿外侧'] },
    { name: '股内侧肌', aliases: ['股内侧肌', '大腿前内侧', '膝盖上方内侧'] },
    { name: '腘绳肌', aliases: ['腘绳肌', '大腿后侧', '大腿后面', '腿后侧', '大腿后侧肌群', '大腿后侧肌肉', '膝后侧', '膝盖后侧', '膝窝', '腘窝', '大腿'] },
    { name: '股二头肌', aliases: ['股二头肌', '大腿后外侧'] },
    { name: '半腱肌', aliases: ['半腱肌', '大腿后内侧', '半腱'] },
    { name: '膝关节', aliases: ['膝关节', '膝盖', '膝', '膝眼'] },
    { name: '腓肠肌', aliases: ['腓肠肌', '小腿肚', '小腿后侧', '小腿后上部', '小腿后侧上部', '小腿'] },
    { name: '比目鱼肌', aliases: ['比目鱼肌', '小腿后侧下部', '小腿后下部', '跟腱上方', '小腿'] },
    { name: '胫骨前肌', aliases: ['胫骨前肌', '小腿前侧', '迎面骨', '胫前', '小腿'] },
    { name: '踝关节', aliases: ['踝关节', '脚踝', '踝', '脚腕', '脚脖子'] },
    { name: '足底', aliases: ['足底', '脚底', '足弓', '脚掌', '脚心', '脚底板'] },
    { name: '肩关节', aliases: ['肩关节', '肩', '肩部关节', '肩锁关节', '肩峰'] },
    { name: '肘关节', aliases: ['肘关节', '手肘', '肘', '肘窝', '肘部'] },
    { name: '手腕', aliases: ['手腕', '腕关节', '腕', '手脖', '腕部'] },
    { name: '下背部', aliases: ['下背部', '下背', '腰部', '腰', '后腰', '腰背部', '腰背', '腰骶', '腰骶部', '骶髂', '骶髂关节', '尾骨', '尾椎'] },
    { name: '肩胛区', aliases: ['肩胛区', '肩胛骨', '肩胛', '肩胛骨周围', '肩胛骨外缘', '肩胛骨外援', '肩胛外缘', '肩胛骨下缘', '肩胛骨下角', '肩胛骨上缘', '肩胛骨外侧缘'] },
    { name: '腋下', aliases: ['腋下', '腋窝', '腋部', '腋下后侧', '腋窝后侧', '腋下肌肉'] }
  ];

  var NAME_SET = {};
  var aliasMap = {};
  var aliasKeys = [];

  (function buildDictionaries() {
    REGION_DEFS.forEach(function (def) {
      NAME_SET[def.name] = true;
      def.aliases.forEach(function (alias) {
        if (!alias) return;
        if (!aliasMap[alias]) {
          aliasMap[alias] = [];
          aliasKeys.push(alias);
        }
        if (aliasMap[alias].indexOf(def.name) === -1) aliasMap[alias].push(def.name);
      });
    });
    aliasKeys.sort(function (a, b) {
      if (b.length !== a.length) return b.length - a.length;
      return a < b ? -1 : (a > b ? 1 : 0);
    });
  })();

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  var REGION_RE_SOURCE = aliasKeys.map(escapeRegExp).join('|');

  // Longest-first alternation; the lookahead keeps posture words such as
  // "左侧卧" / "左旋" from being read as a left-right side cue.
  var SIDE_RE_SOURCE = '(?:双侧|两侧|两边|左右|左侧|左面|左边|左|右侧|右面|右边|右|双(?=(?:侧|肩|膝|腿|臂|手|脚|髋|踝|肘|腕|臀|胸|背|大|小|上|前|足))|两(?=(?:侧|边|肩|膝|腿|臂|手|脚|髋|踝|肘|腕|臀|胸|背)))(?!(?:边|面)?(?:侧?卧|侧?身|旋|转|翻|倾|偏|歪|斜))';

  var BREAK_RE = /[，,。；;！!？?\n]/;
  var SIDE_AFTER_RE = new RegExp('^\\s*(?:的\\s*)?((?:双侧|两侧|两边|左右|左侧|左面|左边|左|右侧|右面|右边|右|双(?=(?:侧|肩|膝|腿|臂|手|脚|髋|踝|肘|腕|臀|胸|背|大|小|上|前|足)))(?!(?:边|面)?(?:侧?卧|侧?身|旋|转|翻|倾|偏|歪|斜)))');

  var NEG_RE = /(?:不疼|不痛|不酸|不麻|不胀|不难受|不紧|不僵|不卡|好了|缓解|减轻|没事|正常了|没有感觉|没感觉)/;
  var IMPROVED_RE = /(?:好多了|好些了|缓解|改善|减轻|不疼了|不痛了|不酸了|不麻了|不胀了|不卡了|不紧了|不僵了|不难受了|轻松多了|好了)/;
  var SYMPTOM_RE = /(?:疼|痛|酸|麻|胀|不舒服|难受|紧|僵|卡|不适|闷)/;
  var FOLLOW_CUE_RE = /(?:也|同样|还是|依旧|仍然|一样|也是|都|又|同一个|同部位|那里|那个位置|那块|这块|这里|老地方|还有点|还有一点|还有)/;

  var RED_PATTERNS = [
    { re: /(?:胸痛|胸闷|胸口疼|胸口痛|胸部压榨|胸部发紧|呼吸困难|喘不上气|晕厥|晕倒|意识不清|意识模糊|剧烈头痛|视物模糊|说话不清|口角歪斜|眼前发黑)/g, label: '胸痛、胸闷、呼吸困难或晕厥等需要优先排查的信号' },
    { re: /(?:麻木|发麻|有点麻|手麻|脚麻|腿麻|脸麻|嘴唇麻|电击样|放射痛|手臂无力|上肢无力|腿无力|下肢无力|腿发软|手发软|使不上劲|用不上劲|握不住|抬不起来|踩不稳|一侧肢体无力|一侧无力)/g, label: '麻木、无力或放射痛等需要优先排查的神经症状' },
    { re: /(?:大小便失禁|大小便异常|不能站立|无法站立|不能承重|完全不能走路|关节卡住|关节交锁|脱位|肿胀|有点肿|肿了|肿得厉害|大片淤青|淤青|淤血|发热|发烧|夜间痛醒|疼醒|剧痛|剧烈疼痛|疼痛持续加重|越来越疼|外伤|扭伤|扭到|摔伤|摔到|撞到|磕到)/g, label: '肿胀、关节卡住、不能承重、发热或外伤后疼痛等需要尽快评估的信号' },
    { re: /(?:鼓包|包块|肿块|伤口.{0,4}(?:红肿|渗液|流脓))/g, label: '局部包块或伤口异常' },
    { re: /(?:明显心悸|心慌得厉害)/g, label: '明显心悸' }
  ];

  function normalizeText(input) {
    return String(input == null ? '' : input).replace(/\u3000/g, ' ').trim();
  }

  function sanitizeRegions(regions) {
    var out = [];
    if (!Array.isArray(regions)) return out;
    regions.forEach(function (r) {
      if (typeof r !== 'string') return;
      var s = r.trim();
      if (!s) return;
      if (out.indexOf(s) === -1) out.push(s);
    });
    return out;
  }

  function sanitizeHistory(history) {
    if (!Array.isArray(history)) return [];
    return history.filter(function (h) { return h && typeof h === 'object'; }).map(function (h) {
      return {
        role: h.role === 'assistant' ? 'assistant' : 'user',
        content: normalizeText(h.content),
        regions: sanitizeRegions(h.regions)
      };
    });
  }

  function parseRegionName(region) {
    if (typeof region !== 'string') return null;
    var s = region.replace(/\s+/g, '');
    var m = /^(左侧|右侧|双侧)?(.+)$/.exec(s);
    if (!m) return null;
    var base = m[2];
    if (!NAME_SET[base]) return null;
    var side = null;
    if (m[1] === '左侧') side = 'left';
    else if (m[1] === '右侧') side = 'right';
    else if (m[1] === '双侧') side = 'both';
    return { base: base, side: side };
  }

  function baseOf(region) {
    var p = parseRegionName(region);
    if (p) return p.base;
    return String(region == null ? '' : region).replace(/^(左侧|右侧|双侧)/, '').trim();
  }

  function applySideToRegion(region, side) {
    var p = parseRegionName(region);
    if (!p) return region;
    if (!side) return (p.side ? SIDE_LABELS[p.side] : '') + p.base;
    return (SIDE_LABELS[side] || '') + p.base;
  }

  function sideOfToken(token) {
    if (!token) return null;
    if (token.indexOf('双') === 0 || token.indexOf('两') === 0 || token === '左右') return 'both';
    if (token.indexOf('左') === 0) return 'left';
    if (token.indexOf('右') === 0) return 'right';
    return null;
  }

  function findSideTokens(text, start, end) {
    var sub = text.slice(start, end);
    var re = new RegExp(SIDE_RE_SOURCE, 'g');
    var out = [];
    var m;
    while ((m = re.exec(sub))) {
      if (!m[0]) { re.lastIndex++; continue; }
      out.push({
        start: start + m.index,
        end: start + m.index + m[0].length,
        text: m[0],
        side: sideOfToken(m[0])
      });
    }
    return out;
  }

  function sideFromTokens(tokens) {
    var has = { left: false, right: false, both: false };
    tokens.forEach(function (t) {
      if (t && t.side) has[t.side] = true;
    });
    if (has.both || (has.left && has.right)) return 'both';
    if (has.left) return 'left';
    if (has.right) return 'right';
    return null;
  }

  function maskSideTokens(text) {
    var tokens = findSideTokens(text, 0, text.length);
    if (!tokens.length) return text;
    var chars = text.split('');
    tokens.forEach(function (t) {
      for (var i = t.start; i < t.end; i++) chars[i] = ' ';
    });
    return chars.join('');
  }

  function getClauses(text) {
    var out = [];
    var start = 0;
    for (var i = 0; i < text.length; i++) {
      if (BREAK_RE.test(text.charAt(i))) {
        if (i > start) out.push({ start: start, end: i });
        start = i + 1;
      }
    }
    if (start < text.length) out.push({ start: start, end: text.length });
    return out;
  }

  function matchRegionOccurrences(text) {
    var re = new RegExp(REGION_RE_SOURCE, 'g');
    var out = [];
    var m;
    while ((m = re.exec(text))) {
      if (!m[0]) { re.lastIndex++; continue; }
      out.push({
        start: m.index,
        end: m.index + m[0].length,
        alias: m[0],
        names: (aliasMap[m[0]] || []).slice()
      });
    }
    return out;
  }

  function finalizeItems(items) {
    var groups = {};
    items.forEach(function (it) {
      if (!it || !it.base) return;
      if (!groups[it.base]) {
        groups[it.base] = {
          base: it.base, bare: false, left: false, right: false, both: false,
          firstIndex: Infinity, firstSeq: Infinity
        };
      }
      var g = groups[it.base];
      var side = it.side || 'bare';
      if (side === 'bare') g.bare = true;
      else if (side === 'left') g.left = true;
      else if (side === 'right') g.right = true;
      else if (side === 'both') g.both = true;
      if (it.index < g.firstIndex || (it.index === g.firstIndex && it.seq < g.firstSeq)) {
        g.firstIndex = it.index;
        g.firstSeq = it.seq;
      }
    });
    var out = [];
    Object.keys(groups).forEach(function (base) {
      var g = groups[base];
      var hasSide = g.left || g.right || g.both;
      if (!hasSide && !g.bare) return;
      var side = null;
      if (g.both || (g.left && g.right)) side = 'both';
      else if (g.left) side = 'left';
      else if (g.right) side = 'right';
      // A bare mention is dropped when a side-specific mention exists.
      var text = side ? (SIDE_LABELS[side] + base) : base;
      out.push({ index: g.firstIndex, seq: g.firstSeq, text: text });
    });
    out.sort(function (a, b) {
      if (a.index !== b.index) return a.index - b.index;
      return a.seq - b.seq;
    });
    return out.map(function (x) { return x.text; });
  }

  function parseItems(text) {
    var clauses = getClauses(text);
    // Mask side cues before matching regions, so "左侧腹股沟" does not
    // accidentally match the "侧腹" alias inside the side word.
    var occurrences = matchRegionOccurrences(maskSideTokens(text));
    var sideTokens = findSideTokens(text, 0, text.length);
    var items = [];
    var lastClauseItems = [];
    var seq = 0;

    clauses.forEach(function (clause) {
      var clauseText = text.slice(clause.start, clause.end);
      var cRegions = occurrences.filter(function (r) {
        return r.start >= clause.start && r.end <= clause.end;
      });
      var cTokens = sideTokens.filter(function (t) {
        return t.start >= clause.start && t.end <= clause.end;
      });

      if (!cRegions.length) {
        var sideOnly = sideFromTokens(cTokens);
        var cue = FOLLOW_CUE_RE.test(clauseText);
        var neg = NEG_RE.test(clauseText);
        if (sideOnly && cue && !neg && lastClauseItems.length) {
          lastClauseItems.forEach(function (prevIt) {
            items.push({ base: prevIt.base, side: sideOnly, index: clause.start, seq: seq++ });
          });
        }
        lastClauseItems = [];
        return;
      }

      var currentSide = null;
      var prevEnd = clause.start;
      var clauseItems = [];

      cRegions.forEach(function (reg, regIndex) {
        var prefixTokens = cTokens.filter(function (t) {
          return t.start >= prevEnd && t.end <= reg.start;
        });
        var side = prefixTokens.length ? sideFromTokens(prefixTokens) : currentSide;
        var consumedEnd = reg.end;

        var after = text.slice(reg.end, Math.min(clause.end, reg.end + 4));
        var sm = SIDE_AFTER_RE.exec(after);
        if (sm) {
          var suffixEnd = reg.end + sm[0].length;
          var nextReg = cRegions[regIndex + 1];
          // In "右膝盖左髋", the leading "左" belongs to 髋, not 膝.
          var belongsToNext = nextReg && suffixEnd === nextReg.start;
          if (!belongsToNext) {
            side = sideOfToken(sm[1]);
            consumedEnd = suffixEnd;
          }
        }

        reg.names.forEach(function (base) {
          var it = { base: base, side: side, index: reg.start, seq: seq++ };
          items.push(it);
          clauseItems.push(it);
        });
        currentSide = side;
        prevEnd = consumedEnd;
      });

      lastClauseItems = clauseItems;
    });

    return items;
  }

  function detect(text, previous) {
    var normalized = normalizeText(text);
    var prev = sanitizeRegions(previous);
    if (!normalized) return [];

    var items = parseItems(normalized);
    var result = finalizeItems(items);
    if (result.length) return result;

    // Follow-up phrases such as "还是疼", "左边也疼" may rely on the last selection.
    if (prev.length) {
      var negated = NEG_RE.test(normalized);
      var hasPositive = /(?:但|不过|还是|仍然|依旧|还|又|有点)/.test(normalized);
      if (negated && !hasPositive) return [];

      var sideTokens = findSideTokens(normalized, 0, normalized.length);
      var side = sideFromTokens(sideTokens);
      var cue = /(?:还是|仍然|依旧|又|还疼|还痛|还酸|还在|还难受|老地方|同一个地方|同部位|那里|那里还|那个位置|那块|这块|这里|同样|一样|也疼|也酸|也痛|也难受|也麻|也不舒服|都疼|都酸|都痛|还有点|还有一点|还有)/.test(normalized);
      var explicitPlace = /(?:老地方|同一个地方|同部位|那个位置|还是那里)/.test(normalized);
      if ((cue || explicitPlace) && (SYMPTOM_RE.test(normalized) || explicitPlace)) {
        return prev.map(function (r) { return applySideToRegion(r, side); });
      }
    }
    return [];
  }

  function findUnnegated(text, re) {
    re.lastIndex = 0;
    var m;
    while ((m = re.exec(text))) {
      if (!m[0]) { re.lastIndex++; continue; }
      var before = text.slice(Math.max(0, m.index - 6), m.index);
      if (/(?:不|没|无|未|没有|不太|并未|并没有|没觉得|不觉得|没有出现|没有感到|没出现)$/.test(before)) continue;
      return m[0];
    }
    return null;
  }

  function findUrgent(text) {
    for (var i = 0; i < RED_PATTERNS.length; i++) {
      var hit = findUnnegated(text, RED_PATTERNS[i].re);
      if (hit) return { match: hit, label: RED_PATTERNS[i].label };
    }
    return null;
  }

  function uniqueBases(regions) {
    var out = [];
    regions.forEach(function (r) {
      var b = baseOf(r);
      if (b && out.indexOf(b) === -1) out.push(b);
    });
    return out;
  }

  function hasAny(bases, names) {
    for (var i = 0; i < names.length; i++) {
      if (bases.indexOf(names[i]) !== -1) return true;
    }
    return false;
  }

  function areaTip(bases) {
    var tips = [];
    if (hasAny(bases, ['腹股沟', '髂腰肌', '梨状肌'])) {
      tips.push('腹股沟/髋前侧先避免深屈髋、弓步、把腿抬到疼；不要按压腹股沟。若出现鼓包、肿胀或走路明显痛，尽快就医。');
    }
    if (hasAny(bases, ['膝关节', '踝关节', '足底', '胫骨前肌', '腓肠肌', '比目鱼肌'])) {
      tips.push('膝、踝、足先减少跑跳、爬坡和长时间行走，不做深蹲/弓步到痛，穿有支撑的鞋。');
    }
    if (hasAny(bases, ['肩关节', '肩胛区', '腋下', '胸大肌', '胸小肌', '前锯肌', '背阔肌', '三角肌', '肱二头肌', '肱三头肌', '前臂肌群', '手腕', '肘关节'])) {
      tips.push('上肢先避开过顶推举、大幅度拉胸、按揉腋窝和憋气发力；若腋下出现包块/肿胀或手臂麻木无力，请就医。');
    }
    if (hasAny(bases, ['颈部', '胸锁乳突肌', '斜方肌'])) {
      tips.push('颈肩部不要猛转头、后仰或用力按压；若出现头晕、手臂麻木无力、视物异常，尽快就医。');
    }
    if (hasAny(bases, ['下背部', '竖脊肌', '腹直肌', '腹外斜肌'])) {
      tips.push('躯干先避免弯腰提重物、扭转和卷腹/平板/憋气发力；若腿麻、大小便异常或腹痛剧烈，及时就医。');
    }
    if (hasAny(bases, ['髋关节', '臀大肌', '臀中肌', '内收肌群', '股四头肌', '股直肌', '股外侧肌', '股内侧肌', '腘绳肌', '股二头肌', '半腱肌'])) {
      tips.push('下肢肌肉/髋部不适以休息和无痛范围活动为主；急性不适的48小时内不要深压或强行拉伸。');
    }
    return tips.join(' ');
  }

  function lastUserRegions(history) {
    for (var i = history.length - 1; i >= 0; i--) {
      if (history[i].role === 'user' && history[i].regions.length) {
        return history[i].regions.slice();
      }
    }
    return [];
  }

  function countPrior(history, base) {
    var n = 0;
    history.forEach(function (h) {
      if (h.role !== 'user') return;
      h.regions.forEach(function (r) {
        if (baseOf(r) === base) n++;
      });
    });
    return n;
  }

  function historyHasPostOp(history) {
    return history.some(function (h) {
      return h.role === 'user' && /(?:手术|术后)/.test(h.content);
    });
  }

  function historyHasRedFlag(history) {
    for (var i = 0; i < history.length; i++) {
      if (history[i].role !== 'user') continue;
      if (findUrgent(history[i].content)) return true;
    }
    return false;
  }

  function reply(text, regions, history) {
    var t = normalizeText(text);
    regions = sanitizeRegions(regions);
    history = sanitizeHistory(history);
    var bases = uniqueBases(regions);

    var urgent = findUrgent(t);
    if (urgent) {
      var lead = regions.length ? ('你提到的' + regions.join('、') + '需要重点留意。') : '';
      var action = /(?:胸痛|胸闷|胸口疼|胸口痛|胸部压榨|胸部发紧|呼吸困难|喘不上气|晕厥|晕倒|意识|说话不清|口角歪斜|一侧肢体无力)/.test(urgent.match)
        ? '请立即停止活动，尽快急诊或拨打急救电话。'
        : '请暂停训练、拉伸和按摩，尽快就医评估。';
      return lead + '描述里出现了“' + urgent.match + '”，这属于' + urgent.label + '。我不能在这里判断原因，但' + action;
    }

    if (!regions.length) {
      var prev = lastUserRegions(history);
      var msg = '这句话里没有识别到明确的部位。可以直接说带左右的名称（如“左侧膝盖”“右臀中肌”），或在身体图上点选。';
      if (prev.length && /(?:还是|那里|同|那个|也|又)/.test(t)) {
        msg += ' 如果还是之前那个部位，也可以说“还是那里”，我会按上次记录继续记。';
      }
      msg += ' 我不能只凭“不舒服”判断原因；先记录出现时间、诱发动作，以及是酸、胀、刺痛还是卡顿。';
      return msg;
    }

    var out = [];
    out.push('收到，我先按你提到的' + regions.join('、') + '做记录。我不能仅凭这些文字做诊断，也不会把它当成确诊结论。');

    if (IMPROVED_RE.test(t)) {
      out.push('如果这是比之前缓解，是好信号；先别马上把训练量加回去，观察1-2天有没有反复。');
    } else {
      out.push('先按“不加重”处理：暂停会诱发疼痛或卡顿的动作，不强行拉伸，也不深按不舒服的位置。');
    }

    var tip = areaTip(bases);
    if (tip) out.push(tip);

    var repeated = regions.filter(function (r) { return countPrior(history, baseOf(r)) >= 1; });
    if (repeated.length) {
      out.push('这些部位在历史记录里已出现过：' + repeated.join('、') + '。如果反复出现，建议安排一次线下评估（康复科或运动医学科），而不是只靠休息观察。');
    }
    if (historyHasPostOp(history)) {
      out.push('你有手术/术后背景，恢复训练仍以医生许可为准，先别急着加重量或加频率。');
    }
    if (historyHasRedFlag(history)) {
      out.push('历史记录里出现过需要重视的信号；如果现在仍有麻木、肿胀、夜间痛或不能承重，请先就医评估。');
    }
    if (!/(?:多久|几天|几周|持续时间|什么时候开始)/.test(t)) {
      out.push('方便补一句：持续多久了？是休息时也有，还是做某个动作才出现？');
    }
    return out.join('\n');
  }

  function plan(history, regions) {
    history = sanitizeHistory(history);
    regions = sanitizeRegions(regions);
    if (!regions.length) regions = lastUserRegions(history);
    var bases = uniqueBases(regions);
    if (historyHasRedFlag(history)) return '这段对话中有需要先评估的症状，暂不自动安排运动。若仍有胸痛、呼吸困难、晕厥或突发单侧无力，请立即寻求急救。其他异常请先联系医生，确认安全后再制定计划。';

    var lowerOrHip = hasAny(bases, ['髋关节', '腹股沟', '髂腰肌', '梨状肌', '臀大肌', '臀中肌', '内收肌群', '股四头肌', '股直肌', '股外侧肌', '股内侧肌', '腘绳肌', '股二头肌', '半腱肌', '膝关节', '腓肠肌', '比目鱼肌', '胫骨前肌', '踝关节', '足底', '下背部', '竖脊肌']);
    var upper = hasAny(bases, ['肩关节', '肩胛区', '腋下', '胸大肌', '胸小肌', '前锯肌', '背阔肌', '三角肌', '肱二头肌', '肱三头肌', '前臂肌群', '手腕', '肘关节', '颈部', '胸锁乳突肌', '斜方肌']);
    var trunk = hasAny(bases, ['下背部', '竖脊肌', '腹直肌', '腹外斜肌']);

    var lines = [];
    if (regions.length) {
      lines.push('当前记录：' + regions.join('、') + '。接下来7天先按“恢复活动、保护不适部位”安排，目标是恢复活动能力，不追求训练量。');
      lines.push('第1-3天：休息或10-15分钟慢走；腹式呼吸5分钟；只做不加重不适的动作；不做深压和拉到痛的拉伸。');
      lines.push('第4天：如果前3天没有加重，做15-20分钟低强度有氧（能说话不喘）；否则继续休息。');
      lines.push('第5天：休息或散步10-20分钟。');
      var opts = [];
      if (!lowerOrHip) opts.push('臀桥2组×10次');
      if (!upper) opts.push('弹力带划船2组×10次');
      if (!trunk) opts.push('靠墙站立或腹式呼吸');
      if (opts.length) {
        lines.push('第6天：若不适已明显缓解，只选无痛动作做2-3个，各2组×8-10次（例如：' + opts.join('、') + '）；重量以轻松完成为准。如果还疼，就只散步和呼吸。');
      } else {
        lines.push('第6天：仍以散步、呼吸为主，不加力量。');
      }
      lines.push('第7天：散步或休息，观察当晚和次日反应。');
    } else {
      lines.push('当前没有标记不适部位。接下来7天按轻量恢复期安排，目标是恢复活动能力，不追求训练量。');
      lines.push('第1-2天：散步或轻量活动15-20分钟；腹式呼吸5分钟。');
      lines.push('第3天：低强度有氧20分钟（能说话不喘）。');
      lines.push('第4天：休息或温和拉伸；不做深压和拉到痛。');
      lines.push('第5天：轻量基础动作2组×10次：臀桥、弹力带划船、靠墙站立；重量以轻松完成为准。');
      lines.push('第6天：休息或散步。');
      lines.push('第7天：低强度有氧20分钟，观察次日反应。');
    }

    var tip = areaTip(bases);
    if (tip) lines.push('注意：' + tip);

    var repeated = regions.filter(function (r) { return countPrior(history, baseOf(r)) >= 2; });
    if (repeated.length) {
      lines.push('反复记录：' + repeated.join('、') + ' 在历史中出现过不止一次，建议安排一次线下评估（康复科/运动医学科），再决定是否加量。');
    }
    if (historyHasPostOp(history)) {
      lines.push('手术/术后背景：恢复训练仍以医生许可为准，先不要急着加重量或加频率。');
    }
    if (historyHasRedFlag(history)) {
      lines.push('历史记录里出现过需要重视的信号；如果现在仍有麻木、肿胀、夜间痛或不能承重，请先就医评估。');
    }
    lines.push('判断标准：练后当晚和次日不更疼、不更累、不肿、不麻，才考虑下一次加量；连续2-3天无改善或加重，请就医评估。');
    return lines.join('\n');
  }

  var api = { detect: detect, reply: reply, plan: plan };
  root.coach = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
