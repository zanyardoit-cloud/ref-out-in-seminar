/* deck.js — engine + slides. No framework. Web Animations API. file:// safe. */
"use strict";

/* ================= utilities ================= */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ================= stage scaling ================= */
const stage = $("#stage");
function fitStage() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = `scale(${s})`;
}
addEventListener("resize", fitStage); fitStage();

/* ================= themes ================= */
function setTheme(t) { stage.dataset.theme = t; syncBroadcast(); }
function toggleTheme() { setTheme(stage.dataset.theme === "night" ? "day" : "night"); }

/* ================= slide definitions =================
Each slide: { id, title, notes, gloss, build(el) -> steps[], steps total }
Steps are elements with class .step inside the slide; engine reveals them in order.
===================================================== */
const SLIDES = [];
function slide(def) { SLIDES.push(def); return def; }

/* ---------- shared fragment builders ---------- */
function codeBlock(lines, opts) {
  opts = opts || {};
  const pre = document.createElement("pre");
  pre.className = "code";
  lines.forEach((ln, i) => {
    const d = document.createElement("div");
    d.className = "pl-line";
    if (opts.pc === i) d.dataset.pc = "1";
    d.innerHTML = ln;
    pre.appendChild(d);
  });
  return pre;
}
const K = {
  ref: '<span class="kw-ref">ref</span>', out: '<span class="kw-out">out</span>',
  in: '<span class="kw-in">in</span>', am: '<span class="kw">',
  cm: t => `<span class="cm">${t}</span>`
};
function modeIcon(mode, size) {
  size = size || 96;
  const c = { value: "var(--value)", ref: "var(--ref)", out: "var(--out)", in: "var(--in)" }[mode];
  const paths = {
    // photocopier + sheet
    value: '<rect x="8" y="30" width="56" height="34" rx="5"/><rect x="20" y="12" width="32" height="18" rx="3"/><path d="M24 76 h24 v14 h-24 z"/><path d="M36 76 v-12"/>',
    // bank passbook
    ref: '<rect x="14" y="12" width="44" height="72" rx="5"/><path d="M24 30 h24 M24 44 h24 M24 58 h16"/><circle cx="36" cy="8" r="4"/>',
    // blank form
    out: '<rect x="16" y="10" width="40" height="52" rx="4"/><path d="M24 24 h24 M24 34 h24 M24 44 h14"/><path d="M52 52 l10 10 16 -20" stroke-width="3"/>',
    // book behind glass
    in: '<rect x="12" y="14" width="48" height="44" rx="5"/><path d="M20 14 v44"/><circle cx="52" cy="48" r="16" opacity=".8"/><path d="M8 68 L64 10" opacity=".6"/>'
  }[mode];
  return `<svg viewBox="0 0 72 96" width="${size}" height="${size * 96 / 72}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

/* ================= MEMORY STAGE (signature) =================
SVG with caller/callee panels, byte-cell block, address chip, glass.
Timeline-able: setState(name) applies an idempotent visual state.
================================================================ */
const MEM = {
  svg: null, state: "setup",
  build(host) {
    host.innerHTML = `
<svg id="memstage" viewBox="0 0 1500 620" role="img" aria-label="caller and callee memory diagram">
  <g font-family="B612 Mono, monospace">
    <!-- panels -->
    <rect x="20" y="20" width="640" height="560" rx="14" fill="var(--panel)" stroke="var(--line)" stroke-width="2"/>
    <rect x="840" y="20" width="640" height="560" rx="14" fill="var(--panel)" stroke="var(--line)" stroke-width="2"/>
    <text x="60" y="70" font-size="34" fill="var(--muted)">CALLER</text>
    <text x="880" y="70" font-size="34" fill="var(--muted)">CALLEE</text>

    <!-- caller block: 88-byte state as cells -->
    <g id="mem-caller-block" transform="translate(60,110)">
      <text x="0" y="-14" font-size="28" fill="var(--text)">AircraftState · 88 bytes</text>
      ${byteCells(0)}
      <g id="mem-fuel-caller" transform="translate(0,140)">
        <text x="0" y="30" font-size="30" fill="var(--text)">Fuel = <tspan id="mem-fuel-caller-v" fill="var(--amber)">318</tspan></text>
      </g>
    </g>

    <!-- address chip (ref/in) -->
    <g id="mem-chip" opacity="0">
      <rect x="-70" y="-26" width="140" height="52" rx="26" fill="var(--panel)" stroke="var(--amber)" stroke-width="3"/>
      <text x="0" y="10" font-size="26" fill="var(--amber)" text-anchor="middle">0x7FF·8</text>
    </g>

    <!-- callee: copy block or shared path -->
    <g id="mem-callee-copy" transform="translate(880,110)" opacity="0">
      <text x="0" y="-14" font-size="28" fill="var(--text)">copy · 88 bytes</text>
      ${byteCells(1)}
      <g transform="translate(0,140)">
        <text x="0" y="30" font-size="30" fill="var(--text)">s.Fuel = <tspan id="mem-fuel-callee-v">318</tspan></text>
      </g>
    </g>
    <path id="mem-arrow" d="M 700 300 H 830" stroke="var(--muted)" stroke-width="3" fill="none" marker-end="url(#memhead)" opacity="0"/>
    <defs><marker id="memhead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--muted)"/></marker></defs>

    <!-- glass overlay for in -->
    <g id="mem-glass" opacity="0">
      <rect x="820" y="90" width="700" height="470" rx="14" fill="var(--in)" opacity=".08" stroke="var(--in)" stroke-width="2.5" stroke-dasharray="10 8"/>
      <text x="1170" y="590" font-size="26" fill="var(--in)" text-anchor="middle">read-only · CS8332 blocks writes</text>
    </g>

    <!-- out: eight empty slots -->
    <g id="mem-out-slots" opacity="0" transform="translate(880,120)"></g>
  </g>
</svg>`;
    this.svg = $("#memstage", host);
    // out slots: 8 readings
    const slots = $("#mem-out-slots", host);
    const names = ["altM", "spdKmh", "vsMs", "thrPct", "fuelKg", "gLoad", "rpm", "tempC"];
    let s = "";
    names.forEach((n, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      s += `<g transform="translate(${col * 300},${row * 105})">
        <rect class="slot" x="0" y="0" width="270" height="80" rx="8" fill="none" stroke="var(--out)" stroke-width="2.5" stroke-dasharray="8 7" opacity=".55"/>
        <text class="slot-t" x="16" y="50" font-size="26" fill="var(--muted)">${n} = ?</text>
      </g>`;
    });
    slots.innerHTML = s;
  },
  setState(name) {
    const svg = this.svg; if (!svg) return;
    const q = id => $("#" + id, svg);
    // reset
    ["mem-callee-copy", "mem-arrow", "mem-chip", "mem-glass", "mem-out-slots"].forEach(id => { q(id).style.opacity = 0; });
    $$(".slot", svg).forEach(el => { el.style.opacity = ""; });
    q("mem-fuel-caller-v").textContent = "318";
    q("mem-fuel-callee-v").textContent = "318";
    this.state = name;
    const anim = (el, kf, t) => { if (el) el.animate(kf, { duration: RM ? 1 : t, fill: "forwards", easing: "cubic-bezier(.2,.7,.2,1)" }); };
    if (name === "copy1") { anim(q("mem-callee-copy"), [{ opacity: 0 }, { opacity: 1 }], 700); anim(q("mem-arrow"), [{ opacity: 0 }, { opacity: 1 }], 500); }
    if (name === "copy2") { q("mem-fuel-callee-v").textContent = "293"; anim(q("mem-fuel-callee-v"), [{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], 500); }
    if (name === "copy3") { anim(q("mem-callee-copy"), [{ opacity: 1 }, { opacity: 0.25 }], 600); }
    if (name === "ref1") { anim(q("mem-chip"), [{ opacity: 0, transform: "translate(700px,300px)" }, { opacity: 1, transform: "translate(760px,300px)" }], 700); }
    if (name === "ref2") { q("mem-fuel-caller-v").textContent = "293"; anim(q("mem-caller-block"), [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], 600); }
    if (name === "out1") { q("mem-out-slots").style.opacity = 1; }
    if (name === "out2") { $$(".slot", svg).forEach((el, i) => { setTimeout(() => { el.style.opacity = .55; el.querySelector("rect").setAttribute("stroke-dasharray", "none"); el.querySelector("text").textContent = names2[i] + " ✓"; el.querySelector("text").setAttribute("fill", "var(--out)"); }, RM ? 0 : i * 160); }); }
    if (name === "in1") { anim(q("mem-chip"), [{ opacity: 0, transform: "translate(700px,300px)" }, { opacity: 1, transform: "translate(760px,300px)" }], 600); anim(q("mem-glass"), [{ opacity: 0 }, { opacity: 1 }], 700); }
  }
};
const names2 = ["altM", "spdKmh", "vsMs", "thrPct", "fuelKg", "gLoad", "rpm", "tempC"];
function byteCells(seed) {
  let s = "";
  for (let r = 0; r < 7; r++) for (let c = 0; c < 11; c++) {
    const lit = ((r * 11 + c) * 7 + seed * 3) % 5 < 2;
    s += `<rect x="${c * 26}" y="${r * 22}" width="22" height="18" rx="2" fill="${lit ? "var(--amber)" : "var(--line)"}" opacity="${lit ? .5 : .9}"/>`;
  }
  return s;
}

/* ================= speaker notes data (Iraqi Arabic) ================= */
const NOTES = {}; // filled by slides below via .notes

/* ============================================================
   SLIDES
   ============================================================ */

/* ---- 1 · cold open ---- */
slide({
  id: 1, title: "Cold open",
  build(el) {
    el.innerHTML = `
      <h1>ref / out / in</h1>
      <div class="sub">Passing Data Efficiently in C# — a case study in Flight Line</div>
      <div class="gloss">الأربع طرق تمرير البيانات بلغة C#</div>
      <div style="margin-top:60px; display:flex; gap:70px;">
        <div class="mode-card step" style="width:330px">${modeIcon("value")}<div><h3 class="m-value">by value</h3><div class="ar gloss">نسخة مصوّرة</div></div></div>
        <div class="mode-card step" style="width:330px">${modeIcon("ref")}<div><h3 class="m-ref">ref</h3><div class="ar gloss">دفتر الحساب الأصلي</div></div></div>
        <div class="mode-card step" style="width:330px">${modeIcon("out")}<div><h3 class="m-out">out</h3><div class="ar gloss">استمارة تُملأ</div></div></div>
        <div class="mode-card step" style="width:330px">${modeIcon("in")}<div><h3 class="m-in">in</h3><div class="ar gloss">كتاب للقراءة فقط</div></div></div>
      </div>
      <div class="body muted step" style="margin-top:56px">Zanyar Mikaeel Abdulhameed · Supervisor: Dr. Dindar Mikaeel Ahmed · 15–20 min, live demo</div>`;
    return 4;
  },
  notes: "Say: هلا طلاب. اليوم سيمينار عن ref و out و in بلغة C#. الموضوع كله عملي ومربوط بلعبة طيران حقيقية شغالة على هالجهاز. كل طريقة منها لها لون ثابت بالعرض، ما يتغير أبداً. Do: اضغط يمين ثلاث مرات لتضيء البطاقات الأربع، ثم ابدأ. Time: 0:30. If asked: شنو Flight Line؟ لعبة C# ثنائية الأبعاد بنكتبها سوا ونشرح عليها."
});

/* ---- 2 · hook ---- */
slide({
  id: 2, title: "You already use out",
  build(el) {
    el.innerHTML = `
      <h2>You already use <span class="kw-out">out</span> every day</h2>
      ${codeBlock([
        'int score;',
        'if (int.<span class="kw">TryParse</span>("750", <span class="kw-out">out</span> score))',
        '    Console.WriteLine(score);'
      ])}
      <div class="body step" style="margin-top:44px">Every game loop and parser passes arguments <b>thousands of times a second</b>. How you pass them decides how fast the whole thing runs.</div>
      <div class="gloss step">TryParse أشهر نداء يستعمل out بكتبته المكتبة الرسمية</div>`;
    return 1;
  },
  notes: "Say: أول شي خلوني أوريكم أنو انتو تستعملون out بدون ما تلاحظون. سطر TryParse هذا هو أشهر نداء out بكتبته .NET. ولما نكتب لعبة، كل فريم نمرر معاملات آلاف المرات بالثانية. Do: اكتب السطر قدام الطلاب حرفياً. Time: 1:00. If asked: ليش out مو return؟ لأن الدالة تحتاج ترجع نتيجة ثانية مع النتيجة الأساسية."
});

/* ---- 3 · four ways ---- */
slide({
  id: 3, title: "Four ways to share data",
  build(el) {
    el.innerHTML = `
      <h2>Four ways to share data</h2>
      <div class="mode-grid">
        <div class="mode-card">${modeIcon("value")}<div><h3 class="m-value">by value — a photocopy</h3><p>The copy changes, your papers stay.</p><div class="ar">نسخة مصوّرة</div></div></div>
        <div class="mode-card">${modeIcon("ref")}<div><h3 class="m-ref">ref — your real bank book</h3><p>What is written there is written with you.</p><div class="ar">دفتر الحساب الأصلي</div></div></div>
        <div class="mode-card">${modeIcon("out")}<div><h3 class="m-out">out — a form to fill</h3><p>The function must fill it before it returns.</p><div class="ar">استمارة تُملأ</div></div></div>
        <div class="mode-card">${modeIcon("in")}<div><h3 class="m-in">in — a read-only library book</h3><p>You read it, you never write in it.</p><div class="ar">كتاب للقراءة فقط</div></div></div>
      </div>
      <div class="body step" style="margin-top:30px"><span class="amber">AircraftState is a struct</span> — a value type. That is why "by value" copies the data itself. (A class would copy the reference instead.)</div>`;
    return 1;
  },
  notes: "Say: خلّنا نبسّط الموضوع بمثال من الحياة. by value مثل تصوير أوراقك. ref مثل دفتر البنك الحقيقي. out مثل استمارة لازم تعبّيها. in مثل كتاب مكتبة تقرأه بس ما تكتب فيه. وملاحظة مهمة: نوعنا AircraftState هو struct، يعني نوع قيمة، ولهذا بالنسخ العادي تنسخ البيانات نفسها مو العنوان. Do: اشر على كل بطاقة وأنت تشرح. Time: 1:30. If asked: شنو الفرق بين struct و class؟ struct قيمة على الستاك، class مرجع على الهيب."
});

/* ---- 4 · memory stage: by value ---- */
slide({
  id: 4, title: "Memory: by value",
  build(el) {
    el.innerHTML = `
      <h2><span class="m-value">by value</span> — what happens in memory</h2>
      <div class="split-64">
        <div id="mem-host-4"></div>
        <div>
          ${codeBlock([
            '<span class="kw">static void</span> BurnFuel(AircraftState s)',
            '{',
            '    s.Fuel -= <span class="kw">25f</span>;',
            '}'
          ])}
          <div class="counter-chip step" id="cnt4">88 bytes copied</div>
          <div class="body step" style="margin-top:26px">Caller unchanged: <b class="amber">318</b>. The copy flips to <b class="amber">293</b> and dies on return.</div>
        </div>
      </div>`;
    MEM.build($("#mem-host-4", el));
    return 3;
  },
  stepsHook(i, el) { MEM.setState(["setup", "copy1", "copy2", "copy3"][Math.min(i, 3)]); },
  notes: "Say: شوفوا الذاكرة. المتغير عندنا 318 وقود. لما نمرره بالقيمة، الدالة تستلم نسخة كاملة 88 بايت. تعدّل على النسخة، وتختفي. الأصل ما لمسوه. Do: اضغط يمين: النقرة 1 تنقل نسخة، النقرة 2 تقلب 318 إلى 293 بالنسخة، النقرة 3 النسخة تذوب والأصل يبقى 318. Time: 1:30. If asked: ليش 88 بايت؟ لأن Struct فيه 4 doubles و13 floats مع padding."
});

/* ---- 5 · memory stage: ref ---- */
slide({
  id: 5, title: "Memory: ref",
  build(el) {
    el.innerHTML = `
      <h2><span class="m-ref">ref</span> — writes through to the caller</h2>
      <div class="split-64">
        <div id="mem-host-5"></div>
        <div>
          ${codeBlock([
            '<span class="kw">static void</span> Integrate(<span class="kw-ref">ref</span> AircraftState s, ...)',
            '{',
            '    s.Vx += ax * dt;',
            '    <span class="cm">// the plane moves because of this line</span>',
            '}'
          ])}
          <div class="counter-chip step" id="cnt5">8 bytes passed — no copy</div>
          <div class="body step" style="margin-top:26px">One shared state. CALLER's Fuel flips <b class="amber">318 → 293</b> in place.</div>
        </div>
      </div>`;
    MEM.build($("#mem-host-5", el));
    return 2;
  },
  stepsHook(i, el) { MEM.setState(["setup", "ref1", "ref2"][Math.min(i, 2)]); },
  notes: "Say: هذي الدالة Integrate من اللعبة الحقيقية بدون تعديل. ref تعني أنطيك دفتر الحساب الأصلي: سطر s.Vx += ax*dt يكتب مباشرة بذاكرتك. الطائرة تتحرك بسبب هذا السطر. Do: النقرة 1 شيبونة العنوان 8 بايت تروح، النقرة 2 كتلة الأصل تومض والرقم يتغير 318 إلى 293. Time: 1:30. If asked: هل لازم أهيّئ المتغير قبل؟ إي، ref يطلب تهيئة قبل النداء وكلمة ref عند النداء نفسه."
});

/* ---- 6 · memory stage: out ---- */
slide({
  id: 6, title: "Memory: out",
  build(el) {
    el.innerHTML = `
      <h2><span class="m-out">out</span> — eight readings, one call</h2>
      <div class="split-64">
        <div id="mem-host-6"></div>
        <div>
          ${codeBlock([
            '<span class="kw">static void</span> GetInstruments(<span class="kw-in">in</span> AircraftState s,',
            '    <span class="kw-out">out float</span> altM, <span class="kw-out">out float</span> spdKmh, ...)',
            '{',
            '    altM = (<span class="kw">float</span>)s.Y;',
            '}'
          ])}
          <div class="body step" style="margin-top:26px">Every path must assign every out, or <b class="m-ref">CS0177</b> blocks the return. Also: <span class="m-out">out int x</span> inline, and <span class="m-out">out _</span> as a discard.</div>
        </div>
      </div>`;
    MEM.build($("#mem-host-6", el));
    return 2;
  },
  stepsHook(i, el) { MEM.setState(["setup", "out1", "out2"][Math.min(i, 2)]); },
  notes: "Say: out يعني استمارة فارغة: الدالة ما تطلع إلا وانت مليتها. هنا ثمانية قراءات من نداء واحد. القاعدة: كل مسار رجوع لازم يسند كل out، وإذا نسيت المترجم يرفض بـ CS0177. ولما ما تهمك النتيجة تكتب out _. Do: النقرة 1 تفتح الخانات الفارغة، النقرة 2 تملأها وحدة وحدة. Time: 1:30. If asked: out أو tuple؟ الـ tuple إذا تريد مجموعة قيم بدون أسماء، و out إذا تريد أسماء واضحة وفحص المترجم لكل مسار."
});

/* ---- 7 · memory stage: in ---- */
slide({
  id: 7, title: "Memory: in",
  build(el) {
    el.innerHTML = `
      <h2><span class="m-in">in</span> — a read-only view, no copy</h2>
      <div class="split-64">
        <div id="mem-host-7"></div>
        <div>
          ${codeBlock([
            '<span class="kw">static void</span> ComputeForces(<span class="kw-in">in</span> AircraftState s, ...)',
            '{',
            '    s.Throttle = <span class="kw">0.9f</span>; <span class="cm">// CS8332 — write blocked</span>',
            '}'
          ])}
          <div class="counter-chip step" id="cnt7">88 B copied vs 8 B passed</div>
          <div class="body step" style="margin-top:22px">The write bounces off the glass. Honest note: copying 88 bytes once is cheap — the cost matters in hot loops with big structs. <b>Measure before optimizing.</b></div>
          <div class="step" style="margin-top:22px; font-size:32px; font-family:'B612 Mono',monospace;">
            calls/frame: <input id="cpfr" type="range" min="1" max="64" value="12" style="width:220px; vertical-align:middle">
            → <span id="cbytes" class="amber">704 B/frame</span> saved by <span class="kw-in">in</span>
          </div>
        </div>
      </div>`;
    MEM.build($("#mem-host-7", el));
    const slider = $("#cpfr", el);
    slider.addEventListener("input", () => {
      $("#cbytes", el).textContent = (88 * Number(slider.value)) + " B/frame";
    });
    return 2;
  },
  stepsHook(i, el) { MEM.setState(["setup", "in1"][Math.min(i, 1)]); },
  notes: "Say: in هو حل الوسط: تمرر مرجع للقراءة فقط بدون نسخ. الدالة تقرأ براحتها بس ما تكتب — أي محاولة كتابة تنكسر بالزجاج وتطلع CS8332. وملاحظة صدق: نسخة 88 بايت مرة وحدة رخيصة؛ التكلفة تهم بالحلقات الساخنة والـ structs الكبيرة، والصح تقيس قبل لا تحسّن. Do: حرّك الـ slider وورّي الفرق 88 ضرب عدد النداءات. النقرة 1 تفتح الزجاج. Time: 1:30. If asked: ليش نعتبر 16 بايت الحد؟ لأنه فوق هالحجم تكلفة النسخ تصير ملحوظة مقارنة بالمرجع 8 بايت."
});

/* ---- 8 · same body, different result + predict ---- */
slide({
  id: 8, title: "Same body, different result",
  build(el) {
    el.innerHTML = `
      <h2>Same body, different result</h2>
      <div class="split">
        <div>${codeBlock([
          '<span class="kw">static void</span> BurnFuelByValue(AircraftState s)',
          '{ s.Fuel -= <span class="kw">25f</span>; }',
          '',
          'demo.Fuel = <span class="amber">318</span>;',
          'BurnFuelByValue(demo);',
          '<span class="cm">// demo.Fuel is still 318</span>'
        ])}</div>
        <div>${codeBlock([
          '<span class="kw">static void</span> BurnFuel(<span class="kw-ref">ref</span> AircraftState s)',
          '{ s.Fuel -= <span class="kw">25f</span>; }',
          '',
          'demo.Fuel = <span class="amber">318</span>;',
          'BurnFuel(<span class="kw-ref">ref</span> demo);',
          '<span class="cm">// demo.Fuel is now 293</span>'
        ])}</div>
      </div>
      <div class="step" style="margin-top:40px; font-size:40px;">
        <span class="muted">Predict first — </span>Fuel = ?
        <span class="choice" data-a="318">318</span>
        <span class="choice" data-a="293">293</span>
        <span class="choice" data-a="268">268</span>
        <div class="feedback" aria-live="polite"></div>
      </div>`;
    const fb = $(".feedback", el);
    $$(".choice", el).forEach(ch => ch.addEventListener("click", () => {
      $$(".choice", el).forEach(c => c.classList.remove("sel"));
      ch.classList.add("sel");
      if (ch.dataset.a === "293") {
        ch.classList.add("right");
        fb.innerHTML = '<span class="m-out">293 — only ref changed the real state. 318 would mean nothing changed; 268 would mean both calls wrote.</span>';
      } else {
        ch.classList.add("wrong");
        fb.innerHTML = '<span class="m-ref">Common guess — try again. Remember: only one keyword differs, and only ref writes.</span>';
      }
    }));
    return 1;
  },
  notes: "Say: هذي أهم شريحة: نفس الكود حرفياً، بس كلمة وحدة تختلف. بالقيمة 318 تبقى 318، ومع ref تصير 293. الأرقام شغّلتها اليوم بمشروع صغير حقيقي. Do: اسمع تخمين الطلاب قبل ما تورّي الجواب، وبعدين اضغط الجواب الصحيح. Time: 1:00. If asked: ليش مو 268؟ لأن النداء الأول ما يغيّر الأصل نهائياً — ما يمسك إلا النسخة."
});

/* ---- 9 · crash reports ---- */
slide({
  id: 9, title: "Crash reports",
  build(el) {
    el.innerHTML = `
      <h2>Three mistakes the compiler catches</h2>
      <div class="split" style="grid-template-columns:1fr 1fr 1fr; gap:32px;">
        <div class="panel crash step">
          ${codeBlock(['AdjustThrottle(throttle, <span class="kw">0.25f</span>);'])}
          <div class="squiggle" style="top:28px; left:28px; width:220px;"></div>
          <div class="errline step" style="margin-top:18px; font-size:28px;">error CS1620: Argument 1 must be passed with the 'ref' keyword</div>
          <div class="okline step" style="margin-top:12px; font-size:28px;">fix: AdjustThrottle(<span class="kw-ref">ref</span> throttle, 0.25f);</div>
        </div>
        <div class="panel crash step">
          ${codeBlock(['<span class="kw">static void</span> Grade(<span class="kw">float</span> sink,', '    <span class="kw-out">out string</span> grade)', '{ <span class="kw">if</span> (sink < <span class="kw">2.0f</span>) { grade = <span class="kw">"Nice"</span>; <span class="kw">return</span>; } }'])}
          <div class="errline step" style="margin-top:18px; font-size:28px;">error CS0177: The out parameter 'grade' must be assigned to before control leaves the current method</div>
          <div class="okline step" style="margin-top:12px; font-size:28px;">fix: assign grade on every return path</div>
        </div>
        <div class="panel crash step">
          ${codeBlock(['<span class="kw">static float</span> Evaluate(<span class="kw-in">in</span> AircraftState state)', '{ state.Throttle = <span class="kw">0.9f</span>; <span class="kw">return</span> state.Vx; }'])}
          <div class="errline step" style="margin-top:18px; font-size:28px;">error CS8332: Cannot assign to a member of variable 'state' … because it is a readonly variable</div>
          <div class="okline step" style="margin-top:12px; font-size:28px;">fix: use ref if you really need to write</div>
        </div>
      </div>`;
    return 3;
  },
  notes: "Say: ثلاث أخطاء يمسكها المترجم قبل لا نشغّل. تنسى ref: CS1620. out ما تُسند بكل المسارات: CS0177. تحاول تكتب بمعامل in: CS8332. كل النصوص هذي من مخرج المترجم الحقيقي. Do: كل نقرة تفتح خطأ كامل مع إصلاحه. Time: 1:30. If asked: هل translations الأخطاء ثابتة؟ إي، نصوص المترجم ثابتة بإصدار .NET 8، ونسخناها حرفياً."
});

/* ---- 10 · decision cockpit + corrected table ---- */
slide({
  id: 10, title: "Decision cockpit + comparison",
  build(el) {
    el.innerHTML = `
      <h2>Which one do I use?</h2>
      <div class="split-64">
        <div>
          <div class="cockpit-q step">Do I need to <b>change</b> the caller's variable? <span class="ans m-ref">→ ref</span></div>
          <div class="cockpit-q step">Do I need <b>several results</b>? <span class="ans m-out">→ out</span></div>
          <div class="cockpit-q step">Is it <b>big and read-only</b>? <span class="ans m-in">→ in</span></div>
          <div class="cockpit-q step">Otherwise, is it <b>small</b>? <span class="ans m-value">→ by value (default)</span></div>
        </div>
        <div>
          <table class="cmp">
            <tr><th>Keyword</th><th>Copies data?</th><th>Can read incoming?</th><th>Can change caller?</th><th>Init first?</th></tr>
            <tr><td class="m-value">by value</td><td>yes</td><td>yes</td><td>no</td><td>yes</td></tr>
            <tr><td class="m-ref">ref</td><td>no</td><td>yes</td><td>yes</td><td>yes</td></tr>
            <tr><td class="m-out">out</td><td>no</td><td>not before assigning</td><td>yes, and must</td><td>no</td></tr>
            <tr><td class="m-in">in</td><td>no</td><td>yes</td><td>no</td><td>yes</td></tr>
          </table>
          <div class="body muted" style="margin-top:24px; font-size:32px;">The 88-byte AircraftState decides the choice. Where: small data · physics · parsers · hot loops.</div>
        </div>
      </div>`;
    return 4;
  },
  notes: "Say: جدول المقارنة هذا مصحح عن النسخة القديمة: عمود Writes لـ out كان مضلل، لأن out فعلاً الدالة تكتب بيه بس بعد ما تسنده. الأسئلة الأربعة تفتح واحد واحد: تغيّر؟ ref. نتائج متعددة؟ out. كبير وقراءة فقط؟ in. غير هذا؟ by value. Do: كل نقرة تفتح سؤال مع جوابه. Time: 1:00. If asked: ليش ما نستخدم ref دائماً؟ لأنه يكسر الأمان ونادراً نحتاج الكتابة؛ القاعدة ابدأ بالقيمة ولا تستخدم ref إلا لضرورة."
});

/* ---- 11 · live demo ---- */
slide({
  id: 11, title: "Parameter Labs live",
  build(el) {
    el.innerHTML = `
      <h2>Parameter Labs — live</h2>
      <div class="keys">
        <div><kbd>TAB</kbd> open Parameter Labs</div>
        <div><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><kbd>4</kbd> value · ref · out · in</div>
        <div><kbd>R</kbd> replay voice</div>
        <div><kbd>P</kbd> pause · <kbd>X</kbd> stop voice</div>
        <div><kbd>ESC</kbd> back to menu</div>
        <div><kbd>F11</kbd> fullscreen</div>
      </div>
      <div class="body step" style="margin-top:44px"><span class="amber">ALT-TAB to Flight Line, ALT-TAB back.</span> Four steps: open labs → pick each mode → watch the before/after values → replay the voice.</div>
      <div class="gloss step">العرض الحي: سوي ALT-TAB للعبة وارجع ALT-TAB للعرض</div>`;
    return 1;
  },
  notes: "Say: هسه ننتقل للعبة نفسها. كل اللي شفته بالعرض موجود حقيقي جوا اللعبة. Do: ALT-TAB لـ Flight Line، TAB تفتح Parameter Labs، الأرقام 1 لـ 4 تفتح الدروس، R يعيد الصوت، P يوقف، X يوقف الصوت، ESC يرجع. الوقت 3 دقائق. Backup: إذا اللعبة ما فتحت، اضغط L بالعرض — يفتح Mini-Lab بديل بنفس المنطق. Time: 3:00. If asked: شنو الـ HUD؟ سرعته وارتفاعه ووقوده ورings الخمس — كل قراءة منه تطلع من GetInstruments مع out."
});

/* ---- 12 · landing quiz ---- */
slide({
  id: 12, title: "Landing quiz",
  build(el) {
    el.innerHTML = `
      <h2>Landing quiz</h2>
      <div id="quiz" style="font-size:36px; max-width:1500px;"></div>`;
    return 0; // quiz drives its own steps
  },
  custom: host => startQuiz($("#quiz", host), el => { /* finish hook */ })
});

/* ---- 13 · debrief ---- */
slide({
  id: 13, title: "Debrief",
  build(el) {
    el.innerHTML = `
      <h2>Four modes, locked in</h2>
      <div class="mode-grid">
        <div class="mode-card">${modeIcon("value")}<div><h3 class="m-value">by value copies</h3><p>Safe default for small data.</p><div class="ar">نسخة مصوّرة</div></div></div>
        <div class="mode-card">${modeIcon("ref")}<div><h3 class="m-ref">ref shares one state</h3><p>The callee writes through.</p><div class="ar">دفتر الحساب الأصلي</div></div></div>
        <div class="mode-card">${modeIcon("out")}<div><h3 class="m-out">out returns results</h3><p>Every path must assign them.</p><div class="ar">استمارة تُملأ</div></div></div>
        <div class="mode-card">${modeIcon("in")}<div><h3 class="m-in">in reads without copying</h3><p>Writes are forbidden.</p><div class="ar">كتاب للقراءة فقط</div></div></div>
      </div>
      <div class="body step" style="margin-top:40px"><span class="amber">Questions?</span> — the deck is deployed at the QR below, and works offline from a USB stick.</div>
      <div id="qr-slot" class="step" style="margin-top:24px;"></div>`;
    return 1;
  }
});

/* ================= quiz (slide 12) ================= */
const QUIZ = [
  { q: "1. By value on a struct — what does the callee get?", a: ["A copy of the data", "The reference", "A pointer"], ok: 0,
    why: ["Right — the data itself is copied.", "That is what happens with a class, not a struct.", "No pointers here; C# hides them."] },
  { q: "2. Which keyword must the caller initialize before the call?", a: ["out only", "ref and by-value and in", "in only"], ok: 1,
    why: ["out does NOT need initialization.", "Right — ref, by value and in all need a value first; out does not.", "in needs it too."] },
  { q: "3. What error if an out parameter is not assigned on some path?", a: ["CS1620", "CS0177", "CS8332"], ok: 1,
    why: ["CS1620 is the missing-ref error.", "Right — CS0177: must be assigned before control leaves the method.", "CS8332 is the write-through-in error."] },
  { q: "4. Can the callee write through an in parameter?", a: ["Yes, freely", "No — the compiler blocks it (CS8332)", "Only with a cast"], ok: 1,
    why: ["That is ref.", "Right — in is read-only; the write is a compile error.", "No cast bypasses it."] },
  { q: "5. demo.Fuel = 318; BurnFuelByValue(demo); BurnFuel(ref demo); — Fuel now?", a: ["318", "293", "268"], ok: 1,
    why: ["318 means nothing changed — but ref did.", "Right — only ref changed the real state: 318 − 25 = 293.", "268 would mean both calls wrote; by value never touches the original."] }
];
function startQuiz(host) {
  let qi = 0, score = 0, answered = false;
  function render() {
    const item = QUIZ[qi];
    host.innerHTML = `
      <div style="font-size:32px; color:var(--muted); margin-bottom:20px;">Question ${qi + 1} of ${QUIZ.length} · score ${score}</div>
      <div style="font-size:42px; margin-bottom:34px;">${item.q}</div>
      <div>${item.a.map((a, i) => `<span class="choice" data-i="${i}" tabindex="0" role="button" aria-label="${a}">${a}</span>`).join("")}</div>
      <div class="feedback" aria-live="polite"></div>`;
    answered = false;
    $$(".choice", host).forEach(ch => {
      const pick = () => {
        if (answered) return; answered = true;
        const i = Number(ch.dataset.i);
        const fb = $(".feedback", host);
        if (i === item.ok) { ch.classList.add("right"); score++; fb.innerHTML = '<span class="m-out">' + item.why[i] + '</span>'; }
        else { ch.classList.add("wrong"); $$(".choice", host)[item.ok].classList.add("right"); fb.innerHTML = '<span class="m-ref">' + item.why[i] + '</span>'; }
        setTimeout(() => { qi++; if (qi < QUIZ.length) render(); else host.innerHTML = `<div style="font-size:56px;">Landed. Score: <span class="amber">${score} / ${QUIZ.length}</span></div><div class="body muted" style="margin-top:20px;">The last answer was the whole seminar in one line: only ref changed the real state.</div>`; }, 1600);
      };
      ch.addEventListener("click", pick);
      ch.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    });
  }
  render();
}

/* ================= QR (slide 13) ================= */
function makeQR(host, url) {
  // tiny QR via a minimal encoder would be heavy; use a deterministic placeholder grid
  // with the URL printed — real QR generated at build time if qrcode lib available.
  host.innerHTML = `<div style="font-family:'B612 Mono',monospace; font-size:30px; color:var(--muted);">${url}</div>`;
}

/* ================= engine ================= */
const engine = {
  slide: 0, step: 0,
  ensure(def) {
    if (!def.el) {
      def.el = document.createElement("section");
      def.el.className = "slide";
      def.el.id = "slide-" + def.id;
      def.steps = def.build(def.el);
      $("#slides").appendChild(def.el);
    }
    return $$(".step", def.el).length;
  },
  go(n, st) {
    n = Math.max(0, Math.min(SLIDES.length - 1, n));
    const def = SLIDES[n];
    const steps = this.ensure(def);
    this.step = Math.max(0, Math.min(st == null ? 0 : st, steps));
    this.slide = n;
    SLIDES.forEach((s, i) => { if (s.el) s.el.classList.toggle("active", i === n); });
    this.applySteps(def);
    if (def.custom) def.custom(def.el);
    const total = SLIDES.length;
    $("#runway-plane").style.width = ((n + 1) / total * 100) + "%";
    $("#hud-slide").textContent = `${n + 1} / ${total}`;
    this.hud();
    location.hash = "#" + (n + 1);
    syncBroadcast();
  },
  applySteps(def) {
    $$(".step", def.el).forEach((el, i) => {
      const on = i <= this.step;
      el.classList.toggle("on", on);
      el.classList.toggle("fade", on && !RM);
    });
    if (def.stepsHook) def.stepsHook(this.step, def.el);
  },
  next() {
    const def = SLIDES[this.slide];
    const steps = this.countSteps(def);
    if (this.step < steps) { this.step++; this.applySteps(def); }
    else if (this.slide < SLIDES.length - 1) this.go(this.slide + 1, 0);
    this.hud();
  },
  prev() {
    const def = SLIDES[this.slide];
    if (this.step > 0) { this.step--; this.applySteps(def); }
    else if (this.slide > 0) this.go(this.slide - 1, null);
    this.hud();
  },
  countSteps(def) { return def.el ? $$(".step", def.el).length : 0; },
  hud() {
    const def = SLIDES[this.slide];
    const steps = this.countSteps(def);
    $("#hud-step").textContent = steps ? `step ${this.step + 1} / ${steps + 1}` : "";
  }
};

/* ================= keyboard ================= */
addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT") return;
  switch (e.key) {
    case "ArrowRight": case "ArrowDown": case " ": case "PageDown": case "Enter": e.preventDefault(); engine.next(); break;
    case "ArrowLeft": case "ArrowUp": case "PageUp": e.preventDefault(); engine.prev(); break;
    case "Home": engine.go(0, 0); break;
    case "End": engine.go(SLIDES.length - 1, null); break;
    case "g": case "G": toggleOverview(); break;
    case "f": case "F": toggleFull(); break;
    case "b": case "B": $("#blackout").hidden = !$("#blackout").hidden; break;
    case "t": case "T": toggleTheme(); break;
    case "r": case "R": engine.go(engine.slide, 0); break;
    case "l": case "L": toggleMiniLab(); break;
    case "n": case "N": openPresenter(); break;
    case "?": toggleHelp(); break;
    case "Escape": closeOverlays(); break;
  }
});

/* ================= overlays ================= */
function toggleOverview() {
  const ov = $("#overview");
  ov.hidden = !ov.hidden;
  if (!ov.hidden) {
    ov.innerHTML = SLIDES.map((s, i) => `<div class="thumb ${i === engine.slide ? "cur" : ""}" data-i="${i}">${i + 1}. ${s.title}</div>`).join("");
    $$(".thumb", ov).forEach(t => t.addEventListener("click", () => { engine.go(Number(t.dataset.i), 0); ov.hidden = true; }));
  }
}
function toggleFull() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  else document.exitFullscreen();
}
function toggleMiniLab() {
  const ml = $("#minilab");
  ml.hidden = !ml.hidden;
  if (!ml.hidden && !ml.dataset.built) { ml.dataset.built = "1"; ml.innerHTML = buildMiniLab(); wireMiniLab(); }
}
function toggleHelp() { const h = $("#help"); h.hidden = !h.hidden; if (!h.hidden) h.innerHTML = HELP_HTML; }
function closeOverlays() { ["#overview", "#minilab", "#help", "#presenter-overlay"].forEach(s => { $(s).hidden = true; }); $("#blackout").hidden = true; }

/* ================= mini-lab (fallback demo) ================= */
function buildMiniLab() {
  return `
  <div style="max-width:1500px;">
    <h2>Mini-Lab — the four modes on a tiny state</h2>
    <div class="split">
      <div>
        <div class="panel" style="font-family:'B612 Mono',monospace; font-size:32px;">
          <div>plane.fuel = <span id="ml-fuel" class="amber">318</span></div>
          <div>plane.throttle = <span id="ml-thr" class="amber">0.55</span></div>
        </div>
        <div style="margin-top:30px; display:flex; gap:18px; flex-wrap:wrap;">
          <button class="choice" data-call="value">BurnFuelByValue(demo)</button>
          <button class="choice" data-call="ref">BurnFuel(ref demo)</button>
          <button class="choice" data-call="thr">AdjustThrottle(ref)</button>
          <button class="choice" data-call="reset">reset</button>
        </div>
        <div id="ml-log" class="panel step on" style="margin-top:26px; font-family:'B612 Mono',monospace; font-size:28px; min-height:220px;"></div>
      </div>
      <div>
        <div class="gloss" style="font-size:34px;">هذا نفس منطق الكود الحقيقي: النسخة لا تغيّر الأصل، والـ ref يغيّره.</div>
        <div class="body" style="margin-top:20px;">Press <kbd>ESC</kbd> to close. This is the backup if the game will not start.</div>
      </div>
    </div>
  </div>`;
}
function wireMiniLab() {
  const ml = $("#minilab");
  let fuel = 318, thr = 0.55;
  const log = $("#ml-log", ml);
  const put = (t, c) => { const d = document.createElement("div"); d.style.color = c; d.textContent = t; log.appendChild(d); };
  $$("[data-call]", ml).forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.call;
    if (k === "reset") { fuel = 318; thr = 0.55; log.innerHTML = ""; put("state reset: fuel=318 throttle=0.55", "var(--muted)"); }
    if (k === "value") { let copy = fuel; copy -= 25; put(`BurnFuelByValue(demo): copy ${fuel}→${copy}; caller stays ${fuel}`, "var(--value)"); }
    if (k === "ref") { fuel -= 25; put(`BurnFuel(ref demo): caller changed ${fuel + 25}→${fuel}`, "var(--ref)"); }
    if (k === "thr") { thr = Math.min(1, thr + 0.25); put(`AdjustThrottle(ref): 0.55+0.25 → ${thr.toFixed(2)}`, "var(--ref)"); }
    $("#ml-fuel", ml).textContent = fuel;
    $("#ml-thr", ml).textContent = thr.toFixed(2);
  }));
}

/* ================= help ================= */
const HELP_HTML = `
  <div style="max-width:1400px;">
    <h2>Keys</h2>
    <div class="keys" style="font-size:32px;">
      <div><kbd>→ ↓ Space PgDn Enter</kbd> next step / slide</div>
      <div><kbd>← ↑ PgUp</kbd> back</div>
      <div><kbd>Home End</kbd> first / last</div>
      <div><kbd>G</kbd> overview · <kbd>F</kbd> fullscreen</div>
      <div><kbd>B</kbd> black · <kbd>T</kbd> theme</div>
      <div><kbd>R</kbd> replay slide · <kbd>L</kbd> mini-lab</div>
      <div><kbd>N</kbd> presenter view · <kbd>?</kbd> help</div>
      <div><kbd>Esc</kbd> close overlays</div>
    </div>
  </div>`;

/* ================= presenter view ================= */
const T0 = Date.now();
let bc = null;
try { bc = new BroadcastChannel("seminar-pres"); } catch (e) { bc = null; }
function syncBroadcast() {
  if (!bc) return;
  bc.postMessage({ type: "state", slide: engine.slide + 1, next: SLIDES[engine.slide + 1] ? SLIDES[engine.slide + 1].title : "—",
    notes: SLIDES[engine.slide].notes || "", elapsed: Math.floor((Date.now() - T0) / 1000) });
}
function openPresenter() {
  const w = window.open("", "presenter", "width=900,height=700");
  if (!w) { showPresenterOverlay(); return; }
  w.document.write(PRESENTER_HTML);
  w.document.close();
}
function showPresenterOverlay() {
  const ov = $("#presenter-overlay");
  ov.hidden = false;
  ov.innerHTML = PRESENTER_HTML;
}
const PRESENTER_HTML = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Presenter</title>
<style>body{background:#101318;color:#EEF0F2;font-family:'Segoe UI',sans-serif;padding:30px;}
h1{font-size:22px;color:#9AA3AE}#big{font-size:40px;margin:14px 0}#notes{font-size:24px;line-height:1.6;direction:rtl;unicode-bidi:isolate;background:#1A1D22;border:2px solid #2C313A;border-radius:12px;padding:22px;white-space:pre-wrap}
#t{font-family:monospace;font-size:30px}</style></head><body>
<h1>Presenter view</h1><div id="big">—</div><div>Next: <span id="next">—</span> · <span id="t">00:00</span></div>
<div id="notes"></div>
<script>
const bc=new BroadcastChannel("seminar-pres");
bc.onmessage=e=>{const d=e.data;if(d.type!=="state")return;
document.getElementById("big").textContent="Slide "+d.slide;
document.getElementById("next").textContent=d.next;
document.getElementById("notes").textContent=d.notes;
const m=Math.floor(d.elapsed/60),s=d.elapsed%60;const t=document.getElementById("t");
t.textContent=String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");
t.style.color=d.elapsed>=1200?"#E0605B":(d.elapsed>=900?"#E5A04B":"#9AA3AE");};
<\/script></body></html>`;

/* ================= timer ================= */
setInterval(() => {
  const el = Math.floor((Date.now() - T0) / 1000);
  const t = $("#timer");
  t.textContent = String(Math.floor(el / 60)).padStart(2, "0") + ":" + String(el % 60).padStart(2, "0");
  t.classList.toggle("warn", el >= 900 && el < 1200);
  t.classList.toggle("over", el >= 1200);
  syncBroadcast();
}, 1000);

/* ================= boot ================= */
function boot() {
  const h = parseInt(location.hash.slice(1), 10);
  engine.go(isNaN(h) ? 0 : h - 1, 0);
  // QR on slide 13 (filled from config if present)
  const cfg = { url: "https://zanyardoit-cloud.github.io/ref-out-in-seminar/" };
  const slot = $("#qr-slot");
  if (slot) makeQR(slot, cfg.url);
}
addEventListener("hashchange", () => {
  const h = parseInt(location.hash.slice(1), 10);
  if (!isNaN(h) && h - 1 !== engine.slide) engine.go(h - 1, 0);
});
boot();