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

  // דמויות שאפשר "לתחקר" — נפתח להן מסך תחקור עם צ'אט (השאר: מודאל פשוט בינתיים)
  const INTERROGATABLE = ["police", "firefighter", "municipality", "medic", "zaka"];

  // עמודות טבלת העוגן של המתורגל
  const ANCHOR_COLS = ["שם", "תפקיד", "סטטוס", "מיקום / הערה"];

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
    { id: "police",        label: "שוטר",            art: "police",       x: 14, y: 70, w: 92 },
    { id: "firefighter",   label: "כבאי",            art: "firefighter",  x: 26, y: 78, w: 96 },
    { id: "medic",         label: "חובש מד״א",       art: "medic",        x: 39, y: 72, w: 92 },
    { id: "engineer",      label: "מהנדס",           art: "engineer",     x: 52, y: 80, w: 92 },
    { id: "zaka",          label: "מטפל זק״א",        art: "zaka",         x: 64, y: 73, w: 92 },
    { id: "municipality",  label: "נציג עירייה",     art: "municipality", x: 76, y: 81, w: 92 },
    { id: "hospital",      label: "בית חולים",       art: "hospital",     x: 9,  y: 40, w: 110 },
    { id: "family_center", label: "מרכז משפחות",     art: "family_center",x: 88, y: 44, w: 120 },
    { id: "camera",        label: "מצלמת אבטחה",      art: "camera",       x: 34, y: 30, w: 70 },
    { id: "phone",         label: "טלפון",           art: "phone",        x: 70, y: 32, w: 64 },
    { id: "iphone",        label: "אייפון",          art: "iphone",       x: 58, y: 35, w: 56 },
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
  function openModal({ emoji = "📍", title, bodyHTML, actions = [] }) {
    $("#modal-emoji").textContent = emoji;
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
  function closeModal() { overlay.classList.remove("active"); }

  /* =========================================================================
   * לחיצה על דמות/אובייקט בזירה
   * דמויות הניתנות לתחקור → מסך תחקור עם צ'אט. השאר → מודאל פשוט (בינתיים).
   * ========================================================================= */
  function onHotspot(h) {
    if (INTERROGATABLE.includes(h.id)) { openInterrogation(h); return; }
    const intel = state.exercise && state.exercise.intel && state.exercise.intel[h.id];
    openModal({
      emoji: "📍",
      title: h.label,
      bodyHTML:
        `<p>${intel || "אין מידע זמין מהגורם הזה בשלב זה."}</p>` +
        `<div class="placeholder-note">לאלמנט הזה עוד לא הוגדרה מכניקה — נגדיר יחד מה קורה בלחיצה.</div>`,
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
      const opening = state.exercise && state.exercise.intel && state.exercise.intel[h.id];
      state.chats[h.id] = opening ? [{ who: "them", text: opening }] : [];
    }

    interroRoot.className = "interro"; // איפוס מצב הסתרת טבלה
    interroRoot.innerHTML = `
      <button class="interro-back" data-interro-back>↩ <span>חזרה</span></button>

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
          <button class="btn-mini" id="hide-table">הסתר ⟩</button>
        </div>
        <div class="table-scroll" id="anchor-host"></div>
      </div>

      <button class="interro-show-table" id="show-table">‹ טבלת עוגן</button>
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
        text: "🔌 תשובת הדמות תיווצר כאן ע\"י ה-AI (API של ג'מיני) — בשלב זה מצב הדגמה בלבד.",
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
        `</tbody></table><button class="btn btn-ghost anchor-add" id="anchor-add">+ הוסף שורה</button>`;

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
        emoji: "⚓",
        title: "טבלת עוגן",
        bodyHTML: `<p>טבלת העוגן שאת/ה בונה לאורך התרגיל:</p><div id="anchor-host-modal"></div>`,
        actions: [{ label: "סגירה", kind: "ghost" }],
      });
      renderAnchorTable($("#anchor-host-modal"));
    } else if (tool === "situation") {
      openModal({
        emoji: "🔭",
        title: "תמונת מצב אוכלוסייה",
        bodyHTML:
          `<p>כאן תתרכז תמונת המצב שהחניך בונה תוך כדי התרגיל — מי לכוד, מי פונה, מי נעדר.</p>` +
          `<div class="placeholder-note">שלד — הטבלה תתמלא לפי המידע שהחניך אוסף מהגורמים בזירה.</div>`,
        actions: [{ label: "סגירה", kind: "ghost" }],
      });
    } else if (tool === "notebook") {
      openModal({
        emoji: "📓",
        title: "מחברת",
        bodyHTML:
          `<p>מרחב כתיבה חופשי לחניך — רישום הערות, מספרים ומסקנות במהלך התרגיל.</p>` +
          `<textarea style="width:100%;min-height:140px;border:1.5px solid #c9b597;border-radius:9px;padding:10px;font-family:inherit;font-size:.95rem;" placeholder="כתוב/י כאן...">${localStorage.getItem("pop_sim_notes") || ""}</textarea>`,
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
    const ex = (window.EXERCISES || []).find((e) => e.code.toLowerCase() === code.toLowerCase());
    if (!ex) {
      err.textContent = "קוד תרגיל לא נמצא. נסה/י: PT-2026-014";
      return;
    }
    err.textContent = "";
    state.trainee = { name, framework, code };
    state.exercise = ex;

    // בניית הזירה (מוסתרת עדיין מאחורי המסך/המודאלים)
    showScreen("screen-exercise");
    $("#hud-title").textContent = ex.name;
    $("#hud-meta").textContent = `${name} · ${framework}`;
    buildScene();

    // 1) חלון הסבר על אופן ניהול התרגיל
    showIntroModal();
  }

  function showIntroModal() {
    const longText = state.firstTime;
    openModal({
      emoji: "📖",
      title: "איך מתנהל התרגיל?",
      bodyHTML:
        `<p>ברוך/ה הבא/ה לזירת ההרס. תפקידך לבנות <b>תמונת מצב אוכלוסייה</b> — לאתר מי בבניין, מי לכוד, מי פונה ומי נעדר — ולסגור את סיפור האוכלוסייה.</p>` +
        (longText
          ? `<ul>
               <li>לחצ/י על הגורמים בזירה (שוטר, כבאי, חובש, מהנדס ועוד) כדי לאסוף מידע.</li>
               <li>השתמש/י בכלים בפינה: <b>טבלת עוגן</b>, <b>תמונת מצב אוכלוסייה</b> ו<b>מחברת</b>.</li>
               <li>הצלב/י מידע ממקורות שונים — לא כל דיווח מדויק.</li>
             </ul>
             <p>אפשר לסגור את החלון בכל רגע.</p>`
          : ``),
      actions: [{ label: "הבנתי, ממשיכים", onClick: showTutorialPrompt }],
    });
  }

  function showTutorialPrompt() {
    // סימון שהמשתמש כבר ראה את ההסבר (כדי לקצר בפעם הבאה)
    localStorage.setItem("pop_sim_seen", "1");
    state.firstTime = false;

    openModal({
      emoji: "🧭",
      title: "טוטוריאל קצר?",
      bodyHTML: `<p>רוצה לעבור הדרכה קצרה על המסך, או לדלג ישר לתרגיל?</p>`,
      actions: [
        { label: "טוטוריאל קצר", onClick: runTutorial },
        { label: "דלג/י לתרגיל", kind: "ghost" },
      ],
    });
  }

  function runTutorial() {
    // TODO: טוטוריאל אינטראקטיבי מלא (הדגשת אלמנטים בזה אחר זה).
    openModal({
      emoji: "🧭",
      title: "סיור קצר במסך",
      bodyHTML:
        `<ul>
           <li><b>הדמויות בזירה</b> — מקורות מידע. לחיצה פותחת דיווח.</li>
           <li><b>⚓ טבלת עוגן</b> (ימין למעלה) — תמונת האמת, נעולה עד התחקיר.</li>
           <li><b>🔭 תמונת מצב אוכלוסייה</b> — מה שבנית עד כה.</li>
           <li><b>📓 מחברת</b> — הערות אישיות.</li>
         </ul>
         <div class="placeholder-note">בהמשך נהפוך את זה לסיור אינטראקטיבי שמדגיש כל אלמנט בתורו.</div>`,
      actions: [{ label: "מתחילים!", kind: "ghost" }],
    });
  }

  /* =========================================================================
   * חיווט אירועים
   * ========================================================================= */
  function init() {
    // מסך פתיחה — שלוש כניסות
    $$(".gate").forEach((g) =>
      g.addEventListener("click", () => {
        const gate = g.dataset.gate;
        if (gate === "trainee") showScreen("screen-trainee-login");
        else if (gate === "admin") showScreen("screen-admin");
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

    // סגירת מודאל בלחיצה על הרקע / Esc
    overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
