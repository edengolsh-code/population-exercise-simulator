/* שרת סטטי מינימלי לסימולטור (ללא תלויות). שימוש: node serve.mjs [port] */
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

// שורש ההגשה, **מנורמל ובלי מפריד בסוף**. `fileURLToPath(new URL("."))` מחזיר נתיב
// שמסתיים במפריד, ועד כה זה מה שהציל את השער למטה — **במקרה**. העותק המקביל
// במאגר האב (`serve.mjs` של population) בנה את ROOT ב-`join()`, שאינו משאיר מפריד,
// ושם השער היה עקיף: `/%2e%2e%2f<אחות>` החזיר קבצים עם קוד 200 (תוכנית 10,
// מועמד 4). אסור שהבטיחות כאן תישען על תו בלתי-נראה שעריכה תמימה תמחק.
const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)));
const PORT = Number(process.argv[2]) || 8123;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

http
  .createServer(async (req, res) => {
    try {
      let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (path === "/") path = "/index.html";
      const file = normalize(join(ROOT, path));
      // הבדיקה היא "השורש עצמו **או** נתיב שמתחיל בשורש + מפריד" — ולא
      // תחילית חשופה. בלעדיו `<שורש>-secret/` היה עובר כי שמו מתחיל באותה תחילית.
      if (file !== ROOT && !file.startsWith(ROOT + sep)) { res.writeHead(403).end("forbidden"); return; }
      const body = await readFile(file);
      res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("not found");
    }
  })
  .listen(PORT, () => console.log(`סימולטור תרגילי אוכלוסייה → http://localhost:${PORT}`));
