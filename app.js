/* ===========================================================================
 * סימולטור תרגילי אוכלוסייה — לוגיקת אפליקציה
 * ---------------------------------------------------------------------------
 * ניווט בין מסכים, כניסת חניך, חלונות קופצים (הסבר + טוטוריאל), ובניית זירת
 * ההרס עם נקודות הלחיצה וכלי הפינה.
 *
 * סטטוס: שלד עובד. מכניקת התרגיל (מה כל לחיצה עושה, תוכן טבלת העוגן, ניקוד)
 * עדיין placeholder — מסומן ב-TODO. נחדד יחד בהמשך.
 * =========================================================================== */
(function () {
  "use strict";

  /* ---- מצב גלובלי של המשחק ---- */
  const state = {
    trainee: { name: "", framework: "", code: "" },
    exercise: null,
    // האם זו התנסות ראשונה? משפיע על משך/תוכן חלון ההסבר. נשמר בין הפעלות.
    firstTime: localStorage.getItem("pop_sim_seen") !== "1",
    // היסטוריית צ'אט לכל דמות (לפי id), נשמרת למשך ההפעלה
    chats: {},
  };

  // דמויות שאפשר "לתחקר" — נפתח להן מסך תחקור עם צ'אט AI (כולל מהנדס)
  const INTERROGATABLE = ["police", "firefighter", "medic", "engineer", "zaka", "municipality"];

  // עמודות טבלת העוגן של המתורגל
  const ANCHOR_COLS = ["שם", "תפקיד", "סטטוס", "מיקום / הערה"];

  // מוקדים טלפוניים (שפופרת)
  const HOTLINES = [
    { key: "100", label: "100 — משטרת ישראל" },
    { key: "104", label: "104 — פיקוד העורף" },
    { key: "106", label: "106 — מוקד העירייה" },
  ];

  /* =========================================================================
   * אחסון תרגילים: מובנים (exercises.js) + מותאמים שהוזנו במנהל המערכת (localStorage)
   * הערה: באתר סטטי ללא שרת, תרגילים מותאמים נשמרים פר-דפדפן בלבד.
   * ========================================================================= */
  function getStoredExercises() {
    try {
      const arr = JSON.parse(localStorage.getItem("pop_sim_exercises"));
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }
  function saveStoredExercises(arr) {
    localStorage.setItem("pop_sim_exercises", JSON.stringify(arr)); // עלול לזרוק QuotaExceeded
  }
  function findExercise(code) {
    const c = (code || "").trim().toLowerCase();
    return (
      getStoredExercises().find((e) => (e.code || "").toLowerCase() === c) ||
      (window.EXERCISES || []).find((e) => (e.code || "").toLowerCase() === c) ||
      null
    );
  }

  // גישה לתוכן פיצ'ר: מודל חדש (content) עם נפילה-לאחור ל-intel הישן (צ'אט בלבד)
  function featureContent(ex, id) { return (ex && ex.content && ex.content[id]) || {}; }
  function chatInfo(ex, id) {
    const c = featureContent(ex, id);
    if (c.info) return c.info;
    return (ex && ex.intel && ex.intel[id]) || "";
  }

  /* ---- עזרי DOM ---- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  function showScreen(id) {
    $$(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  }

  /* =========================================================================
   * הגדרת נקודות הלחיצה בזירה
   * x = מרחק מימין (RTL) באחוזים, y = מלמעלה באחוזים.
   * ========================================================================= */
  const HOTSPOTS = [
    { id: "police",        label: "שוטר",        art: "police",       x: 14, y: 70, w: 92,  input: "chat" },
    { id: "firefighter",   label: "כבאי",        art: "firefighter",  x: 26, y: 78, w: 96,  input: "chat" },
    { id: "medic",         label: "חובש מד״א",   art: "medic",        x: 39, y: 72, w: 92,  input: "chat" },
    { id: "engineer",      label: "מהנדס",       art: "engineer",     x: 52, y: 80, w: 92,  input: "chat" },
    { id: "zaka",          label: "מטפל זק״א",    art: "zaka",         x: 64, y: 73, w: 92,  input: "chat" },
    { id: "municipality",  label: "נציג עירייה", art: "municipality", x: 76, y: 81, w: 92,  input: "chat" },
    { id: "hospital",      label: "בית חולים",   art: "hospital",     x: 9,  y: 40, w: 110, input: "evacuees", adminLabel: "בית חולים", itemLabel: "מפונה בהכרה" },
    { id: "family_center", label: "מרכז משפחות", art: "family_center",x: 88, y: 44, w: 120, input: "evacuees", adminLabel: "מרכז משפחות (מס״ר)", itemLabel: "מפונה" },
    { id: "camera",        label: "מצלמת אבטחה", art: "camera",       x: 34, y: 30, w: 70,  input: "images", adminLabel: "מצלמות אבטחה" },
    { id: "phone",         label: "טלפון",       art: "phone",        x: 70, y: 32, w: 64,  input: "hotlines", adminLabel: "מוקדים טלפוניים" },
    { id: "iphone",        label: "אייפון",      art: "iphone",       x: 58, y: 35, w: 56,  input: "social", adminLabel: "רשתות חברתיות" },
  ];

  function buildScene() {
    const scene = $(".scene");
    // רקע אתר ההרס
    $("#scene-bg").innerHTML = window.ART.scene;

    // הסרת נקודות לחיצה ישנות (אם נכנסים שוב)
    $$(".hotspot", scene).forEach((el) => el.remove());

    const toolsEl = $(".tools");
    HOTSPOTS.forEach((h) => {
      const el = document.createElement("button");
      el.className = "hotspot";
      el.dataset.id = h.id;
      el.style.insetInlineEnd = h.x + "%"; // מימין (RTL)
      el.style.top = h.y + "%";
      el.innerHTML = `<div style="width:${h.w}px">${window.ART[h.art]}</div><span class="tag">${h.label}</span>`;
      el.addEventListener("click", () => onHotspot(h));
      scene.insertBefore(el, toolsEl);
    });

    // אייקוני כלי הפינה
    $('[data-tool="anchor"]').insertAdjacentHTML("afterbegin", window.ART.tool_anchor);
    $('[data-tool="situation"]').insertAdjacentHTML("afterbegin", window.ART.tool_binoculars);
    $('[data-tool="notebook"]').insertAdjacentHTML("afterbegin", window.ART.tool_notebook);
  }

  /* =========================================================================
   * מודאל גנרי
   * ========================================================================= */
  const overlay = $("#overlay");
  let modalOpener = null; // האלמנט שפתח את המודאל — הפוקוס חוזר אליו בסגירה
  function openModal({ icon = "alert", title, bodyHTML, actions = [] }) {
    modalOpener = document.activeElement;
    $("#modal-icon").innerHTML = window.ART.icons[icon] || window.ART.icons.alert;
    $("#modal-title").textContent = title;
    $("#modal-body").innerHTML = bodyHTML;
    const foot = $("#modal-foot");
    foot.innerHTML = "";
    actions.forEach((a) => {
      const b = document.createElement("button");
      b.className = "btn " + (a.kind === "ghost" ? "btn-ghost" : "btn-primary");
      b.textContent = a.label;
      b.addEventListener("click", () => {
        if (a.onClick) a.onClick();
        if (a.close !== false) closeModal();
      });
      foot.appendChild(b);
    });
    overlay.classList.add("active");
  }
  function closeModal() {
    if (!overlay.classList.contains("active")) return;
    overlay.classList.remove("active");
    if (modalOpener && typeof modalOpener.focus === "function") modalOpener.focus();
    modalOpener = null;
  }

  /* =========================================================================
   * לחיצה על דמות/אובייקט בזירה
   * דמויות הניתנות לתחקור → מסך תחקור עם צ'אט. השאר → מודאל פשוט (בינתיים).
   * ========================================================================= */
  function onHotspot(h) {
    switch (h.input) {
      case "chat": return openInterrogation(h);
      case "images": return openCamera(h);
      case "evacuees": return openEvacuees(h);
      case "hotlines": return openHotlines(h);
      case "social": return openSocial(h);
      default: return openInterrogation(h);
    }
  }

  const emptyNote = (txt) => `<div class="placeholder-note">${window.ART.icons.folder}<span>${txt}</span></div>`;

  /* מצלמות אבטחה — גלריית תמונות שהוזנו במנהל המערכת */
  function openCamera(h) {
    const imgs = featureContent(state.exercise, "camera").images || [];
    openModal({
      icon: "camera", title: "מצלמות אבטחה",
      bodyHTML: imgs.length
        ? `<div class="view-gallery">${imgs.map((s) => `<img src="${s}" alt="">`).join("")}</div>`
        : emptyNote("לא הוזנו תמונות אבטחה לתרגיל זה."),
      actions: [{ label: "סגירה", kind: "ghost" }],
    });
  }

  /* בית חולים / מרכז משפחות — מידע לכל מפונה */
  function openEvacuees(h) {
    const items = (featureContent(state.exercise, h.id).items || []).filter((t) => (t || "").trim());
    openModal({
      icon: h.id === "hospital" ? "hospital" : "tent", title: h.label,
      bodyHTML: items.length
        ? `<div class="view-evac">${items.map((t, i) =>
            `<div class="evac-card"><b>${h.itemLabel || "מפונה"} ${i + 1}</b><p>${escapeHTML(t)}</p></div>`).join("")}</div>`
        : emptyNote(`לא הוזן מידע על מפונים עבור ${h.label} בתרגיל זה.`),
      actions: [{ label: "סגירה", kind: "ghost" }],
    });
  }

  /* שפופרת — שלושה מוקדים טלפוניים, המידע מוצג as-is */
  function openHotlines(h) {
    const lines = featureContent(state.exercise, "phone").lines || {};
    openModal({
      icon: "phone", title: "מוקדים טלפוניים",
      bodyHTML: `<div class="view-hotlines">${HOTLINES.map((hl) =>
        `<div class="hotline-card"><div class="hotline-name">${hl.label}</div>
         <p>${lines[hl.key] ? escapeHTML(lines[hl.key]) : '<span class="muted">— אין מידע —</span>'}</p></div>`).join("")}</div>`,
      actions: [{ label: "סגירה", kind: "ghost" }],
    });
  }

  /* אייפון — רשתות חברתיות (טקסט + תמונות) */
  function openSocial(h) {
    const posts = (featureContent(state.exercise, "iphone").posts || []).filter((p) => (p.text || "").trim() || p.image);
    openModal({
      icon: "smartphone", title: "רשתות חברתיות",
      bodyHTML: posts.length
        ? `<div class="view-feed">${posts.map((p) =>
            `<div class="post-card">${p.text ? `<p>${escapeHTML(p.text)}</p>` : ""}${p.image ? `<img src="${escapeHTML(p.image)}" alt="">` : ""}</div>`).join("")}</div>`
        : emptyNote("לא הוזנו פוסטים לתרגיל זה."),
      actions: [{ label: "סגירה", kind: "ghost" }],
    });
  }

  /* =========================================================================
   * מסך תחקור דמות: דמות(רבע ימני) | צ'אט(רבע) | טבלת עוגן(חצי שמאלי)
   * ========================================================================= */
  const interroRoot = $("#interro");

  function openInterrogation(h) {
    // אתחול היסטוריית צ'אט עם משפט פתיחה מהדמות (מקור המידע — בהמשך ממנהל המערכת)
    if (!state.chats[h.id]) {
      const opening = chatInfo(state.exercise, h.id);
      state.chats[h.id] = opening ? [{ who: "them", text: opening }] : [];
    }

    interroRoot.className = "interro"; // איפוס מצב הסתרת טבלה
    // במסך צר הטבלה מוסתרת כברירת מחדל — נפתחת בכפתור הצד
    if (window.matchMedia("(max-width: 820px)").matches) interroRoot.classList.add("no-table");
    interroRoot.innerHTML = `
      <button class="interro-back" data-interro-back>${window.ART.icons["chevron-back"]}<span>חזרה</span></button>

      <div class="interro-officer">
        <div class="fig">${window.ART[h.art]}</div>
        <div class="who">${h.label}</div>
      </div>

      <div class="interro-chat">
        <div class="chat-head">
          <span class="badge">שיחה</span>
          <strong>${h.label}</strong>
          <small>· מצב הדגמה</small>
        </div>
        <div class="chat-msgs" id="chat-msgs"></div>
        <div class="chat-input">
          <input type="text" id="chat-input" placeholder="כתוב/י הודעה ל${h.label}..." autocomplete="off" />
          <button id="chat-send">שלח</button>
        </div>
      </div>

      <div class="interro-table">
        <div class="table-head">
          <h3>טבלת עוגן — ${state.trainee.name || "מתורגל"}</h3>
          <button class="btn-mini" id="hide-table">הסתרת טבלה</button>
        </div>
        <div class="table-scroll" id="anchor-host"></div>
      </div>

      <button class="interro-show-table" id="show-table">טבלת עוגן</button>
    `;

    renderAnchorTable($("#anchor-host", interroRoot));
    renderChat(h.id);

    // חיווט
    $("[data-interro-back]", interroRoot).addEventListener("click", () => showScreen("screen-exercise"));
    $("#hide-table", interroRoot).addEventListener("click", () => interroRoot.classList.add("no-table"));
    $("#show-table", interroRoot).addEventListener("click", () => interroRoot.classList.remove("no-table"));
    const input = $("#chat-input", interroRoot);
    const send = () => sendChat(h, input);
    $("#chat-send", interroRoot).addEventListener("click", send);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") send(); });

    showScreen("screen-interrogation");
    input.focus();
  }

  function renderChat(id) {
    const box = $("#chat-msgs", interroRoot);
    box.innerHTML = state.chats[id]
      .map((m) => `<div class="msg ${m.who}">${escapeHTML(m.text)}</div>`)
      .join("");
    box.scrollTop = box.scrollHeight;
  }

  function sendChat(h, input) {
    const text = input.value.trim();
    if (!text) return;
    state.chats[h.id].push({ who: "me", text });
    input.value = "";
    renderChat(h.id);
    // TODO: כאן תתחבר תשובת ה-AI דרך ה-API של ג'מיני. בינתיים — תשובת הדגמה.
    setTimeout(() => {
      state.chats[h.id].push({
        who: "note",
        text: "מצב הדגמה — מנוע המענה של הדמויות טרם חובר.",
      });
      renderChat(h.id);
    }, 350);
  }

  function escapeHTML(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  /* =========================================================================
   * טבלת העוגן של המתורגל — נשמרת ב-localStorage, משותפת לפאנל ולכלי הפינה
   * ========================================================================= */
  function loadAnchor() {
    try {
      const data = JSON.parse(localStorage.getItem("pop_sim_anchor"));
      if (Array.isArray(data) && data.length) return data;
    } catch (_) {}
    return Array.from({ length: 5 }, () => ANCHOR_COLS.map(() => ""));
  }
  function saveAnchor(rows) { localStorage.setItem("pop_sim_anchor", JSON.stringify(rows)); }

  function renderAnchorTable(host) {
    const rows = loadAnchor();
    const build = () => {
      host.innerHTML =
        `<table class="anchor-table"><thead><tr>${ANCHOR_COLS.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>` +
        rows.map((r, ri) =>
          `<tr>${ANCHOR_COLS.map((_, ci) =>
            `<td><input data-r="${ri}" data-c="${ci}" value="${escapeHTML(r[ci] || "")}" /></td>`
          ).join("")}</tr>`
        ).join("") +
        `</tbody></table><button class="btn btn-ghost anchor-add" id="anchor-add">${window.ART.icons.plus}הוספת שורה</button>`;

      host.querySelectorAll("input").forEach((inp) =>
        inp.addEventListener("input", () => {
          rows[inp.dataset.r][inp.dataset.c] = inp.value;
          saveAnchor(rows);
        })
      );
      $("#anchor-add", host).addEventListener("click", () => {
        rows.push(ANCHOR_COLS.map(() => ""));
        saveAnchor(rows);
        build();
      });
    };
    build();
  }

  /* =========================================================================
   * כלי הפינה
   * ========================================================================= */
  function openTool(tool) {
    if (tool === "anchor") {
      // טבלת העוגן של המתורגל — אותה טבלה שמופיעה במסך התחקור (נתונים משותפים)
      openModal({
        icon: "anchor",
        title: "טבלת עוגן",
        bodyHTML: `<p>טבלת העוגן שאת/ה בונה לאורך התרגיל:</p><div id="anchor-host-modal"></div>`,
        actions: [{ label: "סגירה", kind: "ghost" }],
      });
      renderAnchorTable($("#anchor-host-modal"));
    } else if (tool === "situation") {
      openModal({
        icon: "board",
        title: "תמונת מצב אוכלוסייה",
        bodyHTML:
          `<p>כאן תתרכז תמונת המצב שהחניך בונה תוך כדי התרגיל — מי לכוד, מי פונה, מי נעדר.</p>` +
          `<div class="placeholder-note">הטבלה תתמלא לפי המידע שהחניך אוסף מהגורמים בזירה.</div>`,
        actions: [{ label: "סגירה", kind: "ghost" }],
      });
    } else if (tool === "notebook") {
      openModal({
        icon: "notebook",
        title: "מחברת",
        bodyHTML:
          `<p>מרחב כתיבה חופשי לחניך — רישום הערות, מספרים ומסקנות במהלך התרגיל.</p>` +
          `<textarea class="notebook-ta" placeholder="כתוב/י כאן...">${localStorage.getItem("pop_sim_notes") || ""}</textarea>`,
        actions: [
          { label: "שמירה", onClick: () => {
              const ta = $("#modal-body textarea");
              if (ta) localStorage.setItem("pop_sim_notes", ta.value);
            } },
          { label: "סגירה", kind: "ghost" },
        ],
      });
    }
  }

  /* =========================================================================
   * זרימת כניסת חניך → הסבר → טוטוריאל/דילוג → תרגיל
   * ========================================================================= */
  function enterExercise() {
    const name = $("#t-name").value.trim();
    const framework = $("#t-framework").value.trim();
    const code = $("#t-code").value.trim();
    const err = $("#t-error");

    if (!name || !framework || !code) {
      err.textContent = "יש למלא שם, מסגרת וקוד תרגיל.";
      return;
    }
    const ex = findExercise(code);
    if (!ex) {
      err.textContent = "קוד תרגיל לא נמצא. נסה/י: 4";
      return;
    }
    err.textContent = "";
    state.trainee = { name, framework, code };
    state.exercise = ex;

    // בניית הזירה (מוסתרת עדיין מאחורי המסך/המודאלים)
    showScreen("screen-exercise");
    $("#hud-title").textContent = ex.name;
    $("#hud-meta").textContent = `${name} · ${framework}`;
    $("#hud-code").textContent = ex.code || "";
    buildScene();

    // 1) חלון הסבר על אופן ניהול התרגיל
    showIntroModal();
  }

  function showIntroModal() {
    const longText = state.firstTime;
    openModal({
      icon: "book",
      title: "תדרוך כניסה לזירה",
      bodyHTML:
        `<p>תפקידך לבנות <b>תמונת מצב אוכלוסייה</b> — לאתר מי שהה בבניין, מי לכוד, מי פונה ומי נעדר — ולסגור את סיפור האוכלוסייה.</p>` +
        (longText
          ? `<ul>
               <li>לחצ/י על הגורמים בזירה (שוטר, כבאי, חובש, מהנדס ועוד) כדי לאסוף מידע.</li>
               <li>השתמש/י בכלים בפינה: <b>טבלת עוגן</b>, <b>תמונת מצב אוכלוסייה</b> ו<b>מחברת</b>.</li>
               <li>הצלב/י מידע ממקורות שונים — לא כל דיווח מדויק.</li>
             </ul>
             <p>אפשר לסגור את החלון בכל רגע.</p>`
          : ``),
      actions: [{ label: "המשך", onClick: showTutorialPrompt }],
    });
  }

  function showTutorialPrompt() {
    // סימון שהמשתמש כבר ראה את ההסבר (כדי לקצר בפעם הבאה)
    localStorage.setItem("pop_sim_seen", "1");
    state.firstTime = false;

    openModal({
      icon: "tour",
      title: "הדרכת מסך",
      bodyHTML: `<p>הדרכה קצרה על רכיבי המסך, או כניסה ישירה לתרגיל?</p>`,
      actions: [
        { label: "הדרכה קצרה", onClick: runTutorial },
        { label: "כניסה לתרגיל", kind: "ghost" },
      ],
    });
  }

  function runTutorial() {
    // TODO: טוטוריאל אינטראקטיבי מלא (הדגשת אלמנטים בזה אחר זה).
    openModal({
      icon: "tour",
      title: "רכיבי המסך",
      bodyHTML:
        `<ul>
           <li><b>הדמויות בזירה</b> — מקורות מידע. לחיצה פותחת דיווח.</li>
           <li><b>טבלת עוגן</b> (ימין למעלה) — תמונת האמת, נעולה עד התחקיר.</li>
           <li><b>תמונת מצב אוכלוסייה</b> — מה שבנית עד כה.</li>
           <li><b>מחברת</b> — הערות אישיות.</li>
         </ul>
         <div class="placeholder-note">בהמשך: סיור אינטראקטיבי שמדגיש כל רכיב בתורו.</div>`,
      actions: [{ label: "סגירה", kind: "ghost" }],
    });
  }

  /* =========================================================================
   * מנהל המערכת — בית, רשימת תרגילים, וטופס הזנת תרגיל
   * ========================================================================= */
  function makeEl(html) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function toast(msg) {
    openModal({ icon: "alert", title: "בפיתוח", bodyHTML: `<p>${escapeHTML(msg)}</p>`, actions: [{ label: "סגירה", kind: "ghost" }] });
  }
  function downloadBlob(content, filename, type) {
    const blob = new Blob([content], { type });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  // הקטנת תמונה ל-Data URL (כדי לא לפוצץ את אחסון הדפדפן)
  function resizeImage(file, maxDim = 900, quality = 0.72) {
    return new Promise((res) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        const m = Math.max(w, h);
        if (m > maxDim) { const r = maxDim / m; w = Math.round(w * r); h = Math.round(h * r); }
        const cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        cv.getContext("2d").drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        res(cv.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => { URL.revokeObjectURL(url); res(null); };
      img.src = url;
    });
  }
  function filesToImages(fileList, onEach) {
    [...fileList].forEach((file) => {
      if (file.type.startsWith("image/")) resizeImage(file).then((d) => { if (d) onEach(d); });
    });
  }

  function blankDraft() { const d = { code: "", name: "", framework: "", summary: "", content: {} }; ensureContentShape(d); return d; }
  function ensureContentShape(d) {
    d.content = d.content || {};
    HOTSPOTS.forEach((f) => {
      const c = (d.content[f.id] = d.content[f.id] || {});
      if (f.input === "chat") c.info = c.info || "";
      if (f.input === "images") c.images = c.images || [];
      if (f.input === "evacuees") c.items = c.items && c.items.length ? c.items : [""];
      if (f.input === "hotlines") { c.lines = c.lines || {}; HOTLINES.forEach((hl) => { if (c.lines[hl.key] === undefined) c.lines[hl.key] = ""; }); }
      if (f.input === "social") c.posts = c.posts && c.posts.length ? c.posts : [{ text: "", image: null }];
    });
  }

  function openAdmin() { showScreen("screen-admin"); renderAdminHome(); }

  function renderAdminHome() {
    const host = $("#admin-root");
    host.innerHTML = `
      <div class="admin-bar"><button type="button" class="btn-mini" id="adm-exit">${window.ART.icons["chevron-back"]}מסך הפתיחה</button><h2>מנהל מערכת</h2></div>
      <div class="admin-scroll"><div class="admin-cards">
        <button type="button" class="admin-card" id="card-new"><div class="ac-icon">${window.ART.icons.plus}</div><h3>הזנת תרגיל חדש</h3><small>יצירת סיפור אוכלוסייה</small></button>
        <button type="button" class="admin-card" id="card-list"><div class="ac-icon">${window.ART.icons.folder}</div><h3>תרגילים קיימים</h3><small>צפייה ועריכה</small></button>
        <button type="button" class="admin-card" id="card-yishuvim"><div class="ac-icon">${window.ART.icons.buildings}</div><h3>יישובים וציונים</h3><small>בפיתוח</small></button>
        <button type="button" class="admin-card" id="card-items"><div class="ac-icon">${window.ART.icons.box}</div><h3>פריטים</h3><small>בפיתוח</small></button>
      </div></div>`;
    $("#adm-exit", host).onclick = () => showScreen("screen-landing");
    $("#card-new", host).onclick = () => renderAdminForm(null);
    $("#card-list", host).onclick = () => showAdminList();
    $("#card-yishuvim", host).onclick = () => toast("תיקיית יישובים וציונים — בבנייה");
    $("#card-items", host).onclick = () => toast("תיקיית פריטים — בבנייה");
  }

  function exRow(e, kind, editable) {
    return `<div class="ex-row"><div class="ex-meta"><b>${escapeHTML(e.code)}</b> — ${escapeHTML(e.name || "")} <span class="ex-kind">${kind}</span></div>
      <div class="ex-actions">${editable
        ? `<button type="button" class="btn-mini" data-edit="${escapeHTML(e.code)}">עריכה</button><button type="button" class="btn-mini danger" data-del="${escapeHTML(e.code)}">מחיקה</button>`
        : `<span class="adm-file-name">קריאה בלבד</span>`}</div></div>`;
  }
  function showAdminList() {
    const host = $("#admin-root");
    const stored = getStoredExercises();
    const builtin = window.EXERCISES || [];
    host.innerHTML = `
      <div class="admin-bar"><button type="button" class="btn-mini" data-home>${window.ART.icons["chevron-back"]}חזרה</button><h2>תרגילים קיימים</h2></div>
      <div class="admin-scroll">
        <div class="ex-list">
          ${builtin.map((e) => exRow(e, "מובנה", false)).join("")}
          ${stored.map((e) => exRow(e, "מותאם", true)).join("")}
          ${!builtin.length && !stored.length ? '<p class="adm-hint">אין תרגילים עדיין.</p>' : ""}
        </div>
        <div class="list-new-row"><button type="button" class="btn btn-primary" id="list-new">${window.ART.icons.plus}הזנת תרגיל חדש</button></div>
      </div>`;
    $("[data-home]", host).onclick = () => renderAdminHome();
    $("#list-new", host).onclick = () => renderAdminForm(null);
    host.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => {
      const e = getStoredExercises().find((x) => x.code === b.dataset.edit);
      if (e) renderAdminForm(e);
    }));
    host.querySelectorAll("[data-del]").forEach((b) => (b.onclick = () => {
      if (confirm("למחוק את התרגיל " + b.dataset.del + "?")) {
        saveStoredExercises(getStoredExercises().filter((x) => x.code !== b.dataset.del));
        showAdminList();
      }
    }));
  }

  const FEAT_TYPE_LABEL = { chat: "צ׳אט AI", images: "תמונות", evacuees: "תיבות מפונים", hotlines: "3 מוקדים", social: "טקסט + תמונות" };
  const FEAT_ICON = { police: "police", firefighter: "firefighter", medic: "medic", engineer: "engineer", zaka: "zaka", municipality: "municipality", camera: "camera", hospital: "hospital", family_center: "tent", phone: "phone", iphone: "smartphone" };

  function renderFeatureSection(f, draft) {
    const c = draft.content[f.id];
    const sec = makeEl(`<section class="adm-sec feat"><h3>${window.ART.icons[FEAT_ICON[f.id]] || ""} ${f.adminLabel || f.label} <span class="feat-type">${FEAT_TYPE_LABEL[f.input] || ""}</span></h3><div class="feat-body"></div></section>`);
    const body = sec.querySelector(".feat-body");

    if (f.input === "chat") {
      const ta = makeEl(`<textarea class="adm-ta" rows="3" placeholder="המידע שברשות ה${f.label} — יוזן לצ׳אט ה-AI כידע הדמות"></textarea>`);
      ta.value = c.info || "";
      ta.oninput = () => { c.info = ta.value; };
      body.appendChild(ta);
    } else if (f.input === "images") {
      renderImageUploader(c.images, body);
    } else if (f.input === "evacuees") {
      renderEvacuees(c.items, body, f.itemLabel || "מפונה");
    } else if (f.input === "hotlines") {
      HOTLINES.forEach((hl) => {
        const wrap = makeEl(`<label class="adm-block"><span>${hl.label}</span><textarea class="adm-ta" rows="2"></textarea></label>`);
        const ta = wrap.querySelector("textarea");
        ta.value = c.lines[hl.key] || "";
        ta.oninput = () => { c.lines[hl.key] = ta.value; };
        body.appendChild(wrap);
      });
    } else if (f.input === "social") {
      renderSocial(c.posts, body);
    }
    return sec;
  }

  function renderImageUploader(images, host) {
    const draw = () => {
      host.innerHTML =
        `<div class="thumbs">${images.map((s, i) => `<div class="thumb"><img src="${s}"><button type="button" class="thumb-x" data-i="${i}">×</button></div>`).join("")}</div>` +
        `<label class="btn btn-ghost file-btn">${window.ART.icons.plus}הוספת תמונה<input type="file" accept="image/*" multiple hidden></label>`;
      host.querySelector("input[type=file]").onchange = (e) => { filesToImages(e.target.files, (d) => { images.push(d); draw(); }); };
      host.querySelectorAll(".thumb-x").forEach((b) => (b.onclick = () => { images.splice(+b.dataset.i, 1); draw(); }));
    };
    draw();
  }
  function renderEvacuees(items, host, itemLabel) {
    const draw = () => {
      host.innerHTML =
        items.map((t, i) => `<div class="evac-row"><span class="evac-num">${itemLabel} ${i + 1}</span><textarea class="adm-ta" rows="2" data-i="${i}">${escapeHTML(t || "")}</textarea>${items.length > 1 ? `<button type="button" class="icon-x" data-i="${i}">×</button>` : ""}</div>`).join("") +
        `<button type="button" class="btn btn-ghost" data-add>${window.ART.icons.plus}הוספת ${itemLabel}</button>`;
      host.querySelectorAll("textarea").forEach((ta) => (ta.oninput = () => { items[+ta.dataset.i] = ta.value; }));
      host.querySelectorAll(".icon-x").forEach((b) => (b.onclick = () => { items.splice(+b.dataset.i, 1); draw(); }));
      host.querySelector("[data-add]").onclick = () => { items.push(""); draw(); };
    };
    draw();
  }
  function renderSocial(posts, host) {
    const draw = () => {
      host.innerHTML =
        posts.map((p, i) => `<div class="post-edit"><div class="post-head">פוסט ${i + 1}${posts.length > 1 ? ` <button type="button" class="icon-x" data-i="${i}">×</button>` : ""}</div><textarea class="adm-ta" rows="2" data-i="${i}" placeholder="טקסט הפוסט">${escapeHTML(p.text || "")}</textarea><div class="post-img-slot" data-i="${i}">${p.image ? `<div class="thumb"><img src="${p.image}"><button type="button" class="thumb-x" data-img="${i}">×</button></div>` : `<label class="btn btn-ghost file-btn">${window.ART.icons.plus}תמונה<input type="file" accept="image/*" hidden></label>`}</div></div>`).join("") +
        `<button type="button" class="btn btn-ghost" data-add>${window.ART.icons.plus}הוספת פוסט</button>`;
      host.querySelectorAll(".post-edit > textarea").forEach((ta) => (ta.oninput = () => { posts[+ta.dataset.i].text = ta.value; }));
      host.querySelectorAll(".post-img-slot input[type=file]").forEach((inp) => (inp.onchange = (e) => {
        const i = +inp.closest(".post-img-slot").dataset.i;
        if (e.target.files[0]) resizeImage(e.target.files[0]).then((d) => { if (d) { posts[i].image = d; draw(); } });
      }));
      host.querySelectorAll(".thumb-x[data-img]").forEach((b) => (b.onclick = () => { posts[+b.dataset.img].image = null; draw(); }));
      host.querySelectorAll(".icon-x[data-i]").forEach((b) => (b.onclick = () => { posts.splice(+b.dataset.i, 1); draw(); }));
      host.querySelector("[data-add]").onclick = () => { posts.push({ text: "", image: null }); draw(); };
    };
    draw();
  }

  function downloadTemplateStub() {
    const lines = [];
    lines.push(["תבנית תשובון — סימולטור תרגילי אוכלוסייה (זמני, יוחלף בתבנית האקסל הרשמית)"]);
    lines.push([]);
    lines.push(["קוד תרגיל", ""]); lines.push(["שם תרגיל", ""]); lines.push(["מסגרת", ""]);
    lines.push([]); lines.push(["טבלת עוגן (תשובון)"]); lines.push(ANCHOR_COLS);
    for (let i = 0; i < 6; i++) lines.push(ANCHOR_COLS.map(() => ""));
    const csv = "﻿" + lines.map((r) => r.map((c) => `"${String(c || "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
    downloadBlob(csv, "תבנית-תשובון.csv", "text/csv;charset=utf-8");
  }

  function saveDraft(draft) {
    const err = $("#save-error");
    draft.code = (draft.code || "").trim();
    draft.name = (draft.name || "").trim();
    if (!draft.code || !draft.name) { err.textContent = "חובה למלא קוד ושם תרגיל."; return; }
    if ((window.EXERCISES || []).some((e) => e.code.toLowerCase() === draft.code.toLowerCase())) {
      err.textContent = "הקוד שמור לתרגיל מובנה — בחר/י קוד אחר."; return;
    }
    const stored = getStoredExercises();
    const i = stored.findIndex((e) => (e.code || "").toLowerCase() === draft.code.toLowerCase());
    if (i >= 0) stored[i] = draft; else stored.push(draft);
    try { saveStoredExercises(stored); }
    catch (_) { err.textContent = "אין מספיק מקום אחסון בדפדפן (כנראה בגלל תמונות). הסר/י תמונות ונסה/י שוב."; return; }
    openModal({
      icon: "check", title: "התרגיל נשמר",
      bodyHTML: `<p>התרגיל <b>${escapeHTML(draft.code)}</b> נשמר. אפשר להיכנס אליו בכניסת חניך עם הקוד הזה.</p>`,
      actions: [{ label: "לרשימת התרגילים", onClick: showAdminList }, { label: "סגירה", kind: "ghost" }],
    });
  }

  function renderAdminForm(existing) {
    const host = $("#admin-root");
    const draft = existing ? JSON.parse(JSON.stringify(existing)) : blankDraft();
    ensureContentShape(draft);
    host.innerHTML = `
      <div class="admin-bar"><button type="button" class="btn-mini" data-home>${window.ART.icons["chevron-back"]}חזרה</button><h2>${existing ? "עריכת תרגיל" : "הזנת תרגיל חדש"}</h2></div>
      <div class="admin-scroll"><div class="admin-form">
        <section class="adm-sec">
          <h3>${window.ART.icons.clipboard} פרטי התרגיל</h3>
          <div class="adm-grid">
            <label class="adm-block"><span>קוד תרגיל *</span><input id="f-code" ${existing ? "disabled" : ""} value="${escapeHTML(draft.code)}" placeholder="לדוגמה: 7"></label>
            <label class="adm-block"><span>שם התרגיל *</span><input id="f-name" value="${escapeHTML(draft.name)}"></label>
            <label class="adm-block"><span>מסגרת</span><input id="f-framework" value="${escapeHTML(draft.framework)}"></label>
          </div>
          <label class="adm-block"><span>תקציר</span><textarea id="f-summary" class="adm-ta" rows="2">${escapeHTML(draft.summary)}</textarea></label>
        </section>

        <section class="adm-sec">
          <h3>${window.ART.icons.anchor} עוגן / תשובון (אקסל)</h3>
          <p class="adm-hint">העוגן הוא תשובון התרגיל. הורד/י תבנית, מלא/י אותה, והעלה/י בחזרה — המערכת תתרגם אותה לנתוני התרגיל.</p>
          <div class="adm-row">
            <button type="button" class="btn btn-ghost" id="dl-template">${window.ART.icons.download}הורדת תבנית</button>
            <label class="btn btn-ghost file-btn">${window.ART.icons.upload}העלאת תשובון מלא<input type="file" id="up-answer" accept=".xlsx,.xls,.csv" hidden></label>
            <span id="up-answer-name" class="adm-file-name">${draft._answerName ? escapeHTML(draft._answerName) : ""}</span>
          </div>
          <div class="placeholder-note">פענוח קובץ האקסל יחובר כשתצורף תבנית התשובון. בינתיים אפשר להזין ידנית את שדות התוכן למטה.</div>
        </section>

        <h3 class="adm-divider">תוכן הפיצ׳רים במסך המתורגל</h3>
        <div id="feature-sections"></div>

        <div class="adm-actions">
          <button type="button" class="btn btn-primary" id="save-ex">שמירת תרגיל</button>
          <button type="button" class="btn btn-ghost" id="cancel-ex">ביטול</button>
          <span class="form-error" id="save-error"></span>
        </div>
      </div></div>`;

    const fs = $("#feature-sections", host);
    HOTSPOTS.forEach((f) => fs.appendChild(renderFeatureSection(f, draft)));

    const codeEl = $("#f-code", host);
    if (codeEl && !existing) codeEl.addEventListener("input", (e) => (draft.code = e.target.value));
    $("#f-name", host).addEventListener("input", (e) => (draft.name = e.target.value));
    $("#f-framework", host).addEventListener("input", (e) => (draft.framework = e.target.value));
    $("#f-summary", host).addEventListener("input", (e) => (draft.summary = e.target.value));

    $("#dl-template", host).onclick = downloadTemplateStub;
    $("#up-answer", host).onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      draft._answerName = f.name;
      $("#up-answer-name", host).textContent = f.name;
      openModal({ icon: "upload", title: "העלאת תשובון", bodyHTML: emptyNote("פענוח קובץ האקסל יחובר כשתצורף תבנית התשובון. כרגע נשמר שם הקובץ בלבד."), actions: [{ label: "הבנתי", kind: "ghost" }] });
    };

    $("[data-home]", host).onclick = () => renderAdminHome();
    $("#cancel-ex", host).onclick = () => renderAdminHome();
    $("#save-ex", host).onclick = () => saveDraft(draft);
  }

  /* =========================================================================
   * חיווט אירועים
   * ========================================================================= */
  function init() {
    // הזרקת אייקוני SVG לחריצים סטטיים ב-HTML (data-icon)
    $$("[data-icon]").forEach((n) => {
      const svg = window.ART.icons[n.dataset.icon];
      if (svg) n.innerHTML = svg;
    });

    // מסך פתיחה — שלוש כניסות
    $$(".gate").forEach((g) =>
      g.addEventListener("click", () => {
        const gate = g.dataset.gate;
        if (gate === "trainee") { showScreen("screen-trainee-login"); $("#t-name").focus(); }
        else if (gate === "admin") openAdmin();
        else if (gate === "manager") showScreen("screen-manager");
      })
    );

    // כפתורי "חזרה"
    $$("[data-back]").forEach((b) => b.addEventListener("click", () => showScreen("screen-landing")));

    // כניסת חניך
    $("#t-enter").addEventListener("click", enterExercise);
    $$("#screen-trainee-login input").forEach((inp) =>
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") enterExercise(); })
    );

    // יציאה מהתרגיל
    $("#hud-exit").addEventListener("click", () => {
      if (confirm("לצאת מהתרגיל ולחזור למסך הפתיחה?")) showScreen("screen-landing");
    });

    // כלי הפינה
    $$(".tool").forEach((t) => t.addEventListener("click", () => openTool(t.dataset.tool)));

    // סגירת מודאל: כפתור X / לחיצה על הרקע / Esc
    $("#modal-close").addEventListener("click", closeModal);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
