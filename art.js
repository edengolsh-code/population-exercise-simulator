/* ===========================================================================
 * סימולטור תרגילי אוכלוסייה — ספריית איורים (Inline SVG)
 * ---------------------------------------------------------------------------
 * סגנון: 2D שטוח, "חדר וחצי" — דמויות ואובייקטים מצוירים, ללא קבצי תמונה.
 * כל פריט הוא מחרוזת SVG עם viewBox אחיד 0 0 100 130 (פנים-לגוף) או 0 0 100 100
 * לאובייקטים. בהמשך אפשר להחליף בקלות באיורים/תמונות אמיתיים.
 * משתנה גלובלי: window.ART
 * =========================================================================== */
window.ART = (function () {
  // צללית/בסיס משותף מתחת לכל דמות (תחושת "עומד בזירה")
  const shadow = `<ellipse cx="50" cy="124" rx="26" ry="5" fill="rgba(0,0,0,.28)"/>`;

  // ראש גנרי עם גוון עור
  const head = (skin = "#e8b48c") =>
    `<circle cx="50" cy="40" r="15" fill="${skin}"/>`;

  // אייקוני UI אחידים (תוכנית 07): viewBox 24, קו 1.8, currentColor, קצוות עגולים
  const I = (body) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

  return {
    /* ---- 1. אתר ההרס: רקע הסצנה ---- */
    scene: `
<svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#cdd9e4"/><stop offset="1" stop-color="#e7d9c4"/>
    </linearGradient>
    <linearGradient id="dust" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="rgba(200,180,150,0)"/><stop offset="1" stop-color="rgba(180,150,110,.5)"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="600" fill="url(#sky)"/>
  <!-- מבנים שלמים ברקע -->
  <g fill="#9fb0bd" opacity=".8">
    <rect x="40" y="180" width="120" height="240"/><rect x="1040" y="160" width="130" height="260"/>
  </g>
  <g fill="#b9c6d1">
    <rect x="170" y="220" width="90" height="200"/><rect x="950" y="210" width="90" height="210"/>
  </g>
  <!-- בניין שקרס (אתר ההרס) במרכז -->
  <g>
    <polygon points="430,420 430,150 470,150 470,420" fill="#7c8a96"/>
    <polygon points="730,420 730,180 690,150 690,420" fill="#68757f"/>
    <polygon points="430,150 470,150 690,150 690,180 560,210 430,180" fill="#8b99a4"/>
    <!-- ערימת הריסות -->
    <path d="M360 420 L470 300 L560 360 L640 290 L760 420 Z" fill="#9a8a72"/>
    <path d="M360 420 L470 300 L520 380 L470 420 Z" fill="#8a7a62"/>
    <path d="M640 290 L760 420 L660 420 L620 350 Z" fill="#7d6f59"/>
    <!-- קורות בטון שבורות -->
    <rect x="500" y="330" width="120" height="14" fill="#b9ad97" transform="rotate(-12 560 337)"/>
    <rect x="560" y="370" width="90" height="12" fill="#a89d88" transform="rotate(8 605 376)"/>
    <g stroke="#5b6b75" stroke-width="2">
      <line x1="520" y1="330" x2="500" y2="300"/><line x1="600" y1="344" x2="630" y2="320"/>
    </g>
  </g>
  <!-- קרקע -->
  <rect x="0" y="418" width="1200" height="182" fill="#c9b48f"/>
  <rect x="0" y="418" width="1200" height="182" fill="url(#dust)"/>
  <!-- סרט תיחום אזהרה -->
  <g>
    <rect x="0" y="452" width="1200" height="16" fill="#ff7a00"/>
    <g fill="#1a1205" opacity=".85">
      ${Array.from({ length: 40 }, (_, i) => `<rect x="${i * 32}" y="452" width="14" height="16" transform="skewX(-20)"/>`).join("")}
    </g>
  </g>
</svg>`,

    /* ---- 2. שוטר ---- */
    police: `
<svg viewBox="0 0 100 130" xmlns="http://www.w3.org/2000/svg">${shadow}
  <rect x="30" y="58" width="40" height="52" rx="8" fill="#22324a"/>
  <rect x="44" y="58" width="12" height="52" fill="#1a2638"/>
  ${head()}
  <path d="M33 30 h34 v6 h-34 z" fill="#16243a"/>
  <path d="M35 30 a15 12 0 0 1 30 0 z" fill="#22324a"/>
  <rect x="46" y="24" width="8" height="6" fill="#f1c40f"/>
  <rect x="40" y="66" width="8" height="8" rx="1" fill="#f1c40f"/>
  <rect x="28" y="62" width="10" height="40" rx="5" fill="#22324a"/>
  <rect x="62" y="62" width="10" height="40" rx="5" fill="#22324a"/>
</svg>`,

    /* ---- 3. כבאי ---- */
    firefighter: `
<svg viewBox="0 0 100 130" xmlns="http://www.w3.org/2000/svg">${shadow}
  <rect x="29" y="58" width="42" height="54" rx="9" fill="#f4c430"/>
  <rect x="29" y="86" width="42" height="7" fill="#d9d9d9"/>
  <rect x="29" y="70" width="42" height="5" fill="#cfd4d8"/>
  ${head()}
  <path d="M32 34 a18 14 0 0 1 36 0 l4 4 h-44 z" fill="#c0392b"/>
  <rect x="44" y="22" width="12" height="10" rx="2" fill="#e74c3c"/>
  <rect x="26" y="62" width="11" height="42" rx="5" fill="#f4c430"/>
  <rect x="63" y="62" width="11" height="42" rx="5" fill="#f4c430"/>
</svg>`,

    /* ---- 4. חובש מד"א ---- */
    medic: `
<svg viewBox="0 0 100 130" xmlns="http://www.w3.org/2000/svg">${shadow}
  <rect x="30" y="58" width="40" height="52" rx="8" fill="#f4f6f8"/>
  <rect x="30" y="58" width="40" height="20" fill="#e74c3c"/>
  ${head()}
  <path d="M35 30 a15 11 0 0 1 30 0 z" fill="#e74c3c"/>
  <!-- מגן דוד אדום -->
  <g fill="#c0392b" transform="translate(50,84)">
    <polygon points="0,-9 2.6,-4.5 7.8,-4.5 5.2,0 7.8,4.5 2.6,4.5 0,9 -2.6,4.5 -7.8,4.5 -5.2,0 -7.8,-4.5 -2.6,-4.5"/>
  </g>
  <rect x="28" y="62" width="9" height="40" rx="4" fill="#f4f6f8"/>
  <rect x="63" y="62" width="9" height="40" rx="4" fill="#f4f6f8"/>
</svg>`,

    /* ---- 5. מהנדס (קסדה לבנה) ---- */
    engineer: `
<svg viewBox="0 0 100 130" xmlns="http://www.w3.org/2000/svg">${shadow}
  <rect x="31" y="58" width="38" height="52" rx="8" fill="#2e6da4"/>
  ${head()}
  <path d="M33 33 a17 13 0 0 1 34 0 z" fill="#f4f6f8"/>
  <rect x="33" y="32" width="34" height="5" rx="2" fill="#e6e9ec"/>
  <!-- לוח רישום -->
  <rect x="58" y="70" width="18" height="24" rx="2" fill="#d9c79a"/>
  <rect x="63" y="68" width="8" height="5" rx="1" fill="#9a8a6a"/>
  <rect x="61" y="76" width="12" height="2" fill="#7a6a4a"/><rect x="61" y="82" width="12" height="2" fill="#7a6a4a"/>
  <rect x="27" y="62" width="9" height="40" rx="4" fill="#2e6da4"/>
</svg>`,

    /* ---- 6. מטפל זק"א ---- */
    zaka: `
<svg viewBox="0 0 100 130" xmlns="http://www.w3.org/2000/svg">${shadow}
  <rect x="30" y="58" width="40" height="52" rx="8" fill="#2b2b2b"/>
  <rect x="30" y="58" width="40" height="40" fill="#f7e017"/>
  <rect x="44" y="58" width="12" height="40" fill="#2b2b2b"/>
  ${head()}
  <path d="M35 31 a15 11 0 0 1 30 0 z" fill="#2b2b2b"/>
  <rect x="27" y="62" width="9" height="40" rx="4" fill="#f7e017"/>
  <rect x="64" y="62" width="9" height="40" rx="4" fill="#f7e017"/>
</svg>`,

    /* ---- 7. נציג עירייה (ווסט זוהר) ---- */
    municipality: `
<svg viewBox="0 0 100 130" xmlns="http://www.w3.org/2000/svg">${shadow}
  <rect x="31" y="58" width="38" height="52" rx="8" fill="#3a4a5a"/>
  <rect x="33" y="58" width="34" height="48" rx="6" fill="#aef23c"/>
  <rect x="48" y="58" width="4" height="48" fill="#e8e8e8"/>
  <rect x="33" y="80" width="34" height="6" fill="#e8e8e8"/>
  ${head()}
  <path d="M37 32 a13 10 0 0 1 26 0 z" fill="#4a3b2a"/>
  <rect x="56" y="72" width="16" height="20" rx="2" fill="#fff"/>
  <rect x="59" y="76" width="10" height="2" fill="#999"/><rect x="59" y="81" width="10" height="2" fill="#999"/>
  <rect x="27" y="62" width="9" height="40" rx="4" fill="#3a4a5a"/>
</svg>`,

    /* ---- 8. בית חולים ---- */
    hospital: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <rect x="14" y="26" width="72" height="64" rx="3" fill="#eef2f6"/>
  <rect x="14" y="26" width="72" height="12" fill="#2e6da4"/>
  <g fill="#cdd9e4">
    <rect x="22" y="46" width="12" height="12"/><rect x="44" y="46" width="12" height="12"/><rect x="66" y="46" width="12" height="12"/>
    <rect x="22" y="64" width="12" height="12"/><rect x="66" y="64" width="12" height="12"/>
  </g>
  <rect x="42" y="64" width="16" height="26" fill="#9fb0bd"/>
  <!-- צלב אדום -->
  <g fill="#e74c3c"><rect x="46" y="28" width="8" height="8"/><rect x="44" y="30" width="12" height="4"/></g>
</svg>`,

    /* ---- 9. מרכז משפחות (אוהל + שלט) ---- */
    family_center: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <!-- שלט -->
  <rect x="18" y="14" width="64" height="16" rx="3" fill="#ff7a00"/>
  <text x="50" y="26" text-anchor="middle" font-size="9" font-family="Arial" fill="#1a1205" font-weight="bold">מרכז משפחות</text>
  <!-- אוהל -->
  <polygon points="50,34 18,86 82,86" fill="#e6d7b8"/>
  <polygon points="50,34 36,86 50,86" fill="#d8c6a0"/>
  <polygon points="50,34 64,86 50,86" fill="#cdb88f"/>
  <line x1="50" y1="34" x2="50" y2="86" stroke="#b9a576" stroke-width="2"/>
  <polygon points="44,86 50,60 56,86" fill="#8a7a5a"/>
</svg>`,

    /* ---- 10. מצלמת אבטחה ---- */
    camera: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <rect x="20" y="20" width="14" height="60" fill="#7a8893"/>
  <g transform="rotate(12 40 44)">
    <rect x="30" y="36" width="46" height="18" rx="5" fill="#3a4a5a"/>
    <rect x="70" y="40" width="12" height="10" rx="3" fill="#222"/>
    <circle cx="80" cy="45" r="3" fill="#6cc7ff"/>
    <rect x="38" y="32" width="22" height="6" rx="3" fill="#2a3744"/>
    <circle cx="36" cy="58" r="3" fill="#e74c3c"/>
  </g>
</svg>`,

    /* ---- 11. טלפון שפופרת ---- */
    phone: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <g transform="rotate(-35 50 50)">
    <rect x="30" y="40" width="40" height="14" rx="7" fill="#2b3a4a"/>
    <circle cx="30" cy="47" r="11" fill="#2b3a4a"/><circle cx="70" cy="47" r="11" fill="#2b3a4a"/>
    <circle cx="30" cy="47" r="5" fill="#1a2530"/><circle cx="70" cy="47" r="5" fill="#1a2530"/>
  </g>
</svg>`,

    /* ---- 12. אייפון ---- */
    iphone: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <rect x="34" y="14" width="32" height="72" rx="8" fill="#1a1a1c"/>
  <rect x="37" y="20" width="26" height="58" rx="3" fill="#3a5a7a"/>
  <rect x="44" y="16" width="12" height="3" rx="1.5" fill="#000"/>
  <circle cx="50" cy="82" r="2.5" fill="#444"/>
  <g fill="#cfe3f5" opacity=".9"><rect x="41" y="26" width="18" height="3" rx="1"/><rect x="41" y="33" width="14" height="3" rx="1"/></g>
</svg>`,

    /* ===== כלי הפינה (עיגולים בימין למעלה) ===== */

    /* 13. טבלת עוגן */
    tool_anchor: `
<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="2"/>
  <line x1="8" y1="20" x2="40" y2="20" stroke="currentColor" stroke-width="2"/>
  <line x1="8" y1="30" x2="40" y2="30" stroke="currentColor" stroke-width="2"/>
  <line x1="24" y1="8" x2="24" y2="40" stroke="currentColor" stroke-width="1.2" opacity=".5"/>
  <!-- עוגן במרכז -->
  <g stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round">
    <circle cx="24" cy="20" r="2.4"/>
    <line x1="24" y1="22.4" x2="24" y2="33"/>
    <path d="M17 28 a7 7 0 0 0 14 0"/>
    <line x1="20.5" y1="24.5" x2="27.5" y2="24.5"/>
  </g>
</svg>`,

    /* 14. תמונת מצב אוכלוסייה (משקפת) */
    tool_binoculars: `
<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
  <g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
    <path d="M14 16 l-4 16 a6 6 0 0 0 12 0 l-2 -14 z"/>
    <path d="M34 16 l4 16 a6 6 0 0 1 -12 0 l2 -14 z"/>
    <line x1="20" y1="18" x2="28" y2="18"/>
    <path d="M14 16 a4 3 0 0 1 6 0"/><path d="M28 16 a4 3 0 0 1 6 0"/>
  </g>
</svg>`,

    /* 15. מחברת + עיפרון */
    tool_notebook: `
<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
  <rect x="12" y="9" width="22" height="30" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>
  <line x1="16" y1="9" x2="16" y2="39" stroke="currentColor" stroke-width="2"/>
  <g stroke="currentColor" stroke-width="1.6" opacity=".7">
    <line x1="20" y1="16" x2="30" y2="16"/><line x1="20" y1="22" x2="30" y2="22"/><line x1="20" y1="28" x2="27" y2="28"/>
  </g>
  <!-- עיפרון -->
  <g transform="rotate(45 36 30)">
    <rect x="33" y="14" width="6" height="22" fill="currentColor"/>
    <polygon points="33,36 39,36 36,42" fill="currentColor"/>
  </g>
</svg>`,

    /* ===== אייקוני UI (תוכנית 07) — chrome בלבד, לא אמנות הזירה ===== */
    icons: {
      /* כניסות ותפקידים */
      settings: I(`<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>`),
      users: I(`<circle cx="9" cy="8" r="3.2"/><path d="M3.2 20c.4-3.3 2.7-5 5.8-5s5.4 1.7 5.8 5"/><path d="M15.5 5.4a3.2 3.2 0 0 1 0 5.9"/><path d="M17.5 15.3c2 .6 3.1 2.2 3.3 4.7"/>`),
      target: I(`<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.2"/>`),
      police: I(`<circle cx="12" cy="10.8" r="3"/><path d="M5.5 20.5c.5-3.3 3-5 6.5-5s6 1.7 6.5 5"/><path d="M8.1 8.2h7.8"/><path d="M8.6 8.2a3.6 2.9 0 0 1 6.8 0"/>`),
      firefighter: I(`<circle cx="12" cy="11" r="3"/><path d="M5.5 20.5c.5-3.3 3-5 6.5-5s6 1.7 6.5 5"/><path d="M6.4 8.6h11.2"/><path d="M8 8.6a4 3.2 0 0 1 8 0"/><rect x="10.9" y="5" width="2.2" height="2.4" rx=".5"/>`),
      medic: I(`<circle cx="12" cy="7.8" r="3"/><path d="M5.5 20.5c.5-3.6 3-5.4 6.5-5.4s6 1.8 6.5 5.4"/><path d="M12 12.6v4M10 14.6h4"/>`),
      engineer: I(`<circle cx="12" cy="11.2" r="3"/><path d="M5.5 20.5c.5-3.3 3-5 6.5-5s6 1.7 6.5 5"/><path d="M6.6 9h10.8"/><path d="M7.8 9a4.2 3.8 0 0 1 8.4 0"/><path d="M12 5.2V9"/>`),
      zaka: I(`<circle cx="12" cy="6.8" r="2.8"/><path d="M8.2 11.4h7.6l.8 2v7H7.4v-7z"/><path d="M8.6 13.2l3.4 2.8 3.4-2.8"/>`),
      municipality: I(`<path d="M4.5 9.5L12 5l7.5 4.5"/><path d="M5.5 9.5v9M18.5 9.5v9"/><path d="M9 12v6.5M12 12v6.5M15 12v6.5"/><path d="M4 18.5h16"/>`),
      /* מקורות מידע בזירה */
      camera: I(`<rect x="4" y="6" width="13" height="6" rx="1.5"/><circle cx="14.2" cy="9" r="1.2"/><path d="M8.5 12v3.5H4.5"/><path d="M17 9h3"/>`),
      hospital: I(`<rect x="4.5" y="7.5" width="15" height="13" rx="1"/><path d="M10.5 20.5v-4h3v4"/><path d="M12 10.2v4M10 12.2h4"/><path d="M4.5 7.5L12 3.5l7.5 4"/>`),
      tent: I(`<path d="M12 4.5L3 19.5h18L12 4.5z"/><path d="M12 9.5l3.4 10M12 9.5l-3.4 10"/>`),
      phone: I(`<path d="M21.5 16.9v2.6a1.8 1.8 0 0 1-2 1.8 17.8 17.8 0 0 1-7.8-2.8 17.6 17.6 0 0 1-5.4-5.4A17.8 17.8 0 0 1 3.5 5.2a1.8 1.8 0 0 1 1.8-2h2.6a1.8 1.8 0 0 1 1.8 1.5c.1.9.3 1.7.6 2.5a1.8 1.8 0 0 1-.4 1.9L8.8 10.2a14.4 14.4 0 0 0 5.4 5.4l1.1-1.1a1.8 1.8 0 0 1 1.9-.4c.8.3 1.6.5 2.5.6a1.8 1.8 0 0 1 1.8 1.9z"/>`),
      smartphone: I(`<rect x="7.5" y="3" width="9" height="18" rx="2"/><path d="M11 17.8h2"/>`),
      /* פעולות */
      plus: I(`<path d="M12 5.5v13M5.5 12h13"/>`),
      folder: I(`<path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4.2l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z"/>`),
      buildings: I(`<rect x="3.5" y="9" width="7" height="11.5"/><rect x="13.5" y="4" width="7" height="16.5"/><path d="M6 12h2M6 15h2M16 7.5h2M16 11h2M16 14.5h2"/><path d="M2.5 20.5h19"/>`),
      box: I(`<path d="M3.5 8L12 3.5 20.5 8v8L12 20.5 3.5 16z"/><path d="M3.5 8L12 12.5 20.5 8"/><path d="M12 12.5v8"/>`),
      download: I(`<path d="M12 3.5V15"/><path d="M7 10.5l5 5 5-5"/><path d="M4.5 19.5h15"/>`),
      upload: I(`<path d="M12 15V3.5"/><path d="M7 8.5l5-5 5 5"/><path d="M4.5 19.5h15"/>`),
      close: I(`<path d="M6 6l12 12M18 6L6 18"/>`),
      "chevron-back": I(`<path d="M9.5 6l6 6-6 6"/>`),
      lock: I(`<rect x="5.5" y="10.5" width="13" height="9.5" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><path d="M12 14.2v2.3"/>`),
      check: I(`<path d="M5 12.5l4.5 4.5L19 7.5"/>`),
      alert: I(`<path d="M10.7 4.6L3 17.8a1.5 1.5 0 0 0 1.3 2.2h15.4a1.5 1.5 0 0 0 1.3-2.2L13.3 4.6a1.5 1.5 0 0 0-2.6 0z"/><path d="M12 9.5v4"/><path d="M12 16.6v.1"/>`),
      book: I(`<path d="M4.5 19.5A2.5 2.5 0 0 1 7 17h12.5"/><path d="M7 2.5H19.5v19H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5z"/>`),
      tour: I(`<circle cx="12" cy="12" r="8.5"/><path d="M15.2 8.8l-1.8 4.6-4.6 1.8 1.8-4.6z"/>`),
      clipboard: I(`<rect x="5.5" y="4.5" width="13" height="16.5" rx="1.5"/><rect x="9" y="3" width="6" height="3" rx="1"/><path d="M8.5 10.5h7M8.5 14h7M8.5 17.5h4.5"/>`),
      pin: I(`<path d="M12 21s-6.5-5.2-6.5-10a6.5 6.5 0 0 1 13 0c0 4.8-6.5 10-6.5 10z"/><circle cx="12" cy="10.8" r="2.2"/>`),
      play: I(`<path d="M8 5.5v13l10.5-6.5z"/>`),
      rotate: I(`<path d="M3.5 4v5h5"/><path d="M4.8 15a8 8 0 1 0 1.8-8.5L3.5 9"/>`),
      /* כלי הפינה — גרסת 24px למודאלים */
      anchor: I(`<circle cx="12" cy="5.5" r="2.2"/><path d="M12 7.7V20"/><path d="M5 13.5a7 7 0 0 0 14 0"/><path d="M8.8 10.2h6.4"/>`),
      board: I(`<rect x="4" y="4.5" width="16" height="11" rx="1"/><path d="M7.5 8h5M7.5 11h7.5"/><path d="M12 15.5v2.5"/><path d="M12 18l-3.5 3M12 18l3.5 3"/>`),
      notebook: I(`<rect x="6.5" y="3.5" width="11" height="17" rx="1.5"/><path d="M9.5 3.5v17"/><path d="M12.2 8h3M12.2 11h3"/>`),
    },
  };
})();
