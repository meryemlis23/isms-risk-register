// Test de fumée de bout en bout (Playwright).
// Usage : python3 -m http.server 8765   (à la racine du dépôt), puis : node tests/smoke.js
const { chromium } = require("playwright");
const URL = process.env.APP_URL || "http://localhost:8765/";
const ok = (cond, msg) => { if (!cond) { console.error("ÉCHEC :", msg); process.exitCode = 1; } else console.log("OK :", msg); };

(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));

  await page.goto(URL + "#tableau");
  await page.waitForSelector(".heat");
  ok((await page.textContent("h1")).includes("5 risques critiques sur 13"), "tableau de bord : titre calculé depuis l'exemple");
  ok(await page.locator(".cell.on").count() > 0, "carte de chaleur affichée");

  await page.click('[data-cell="3,5"]');
  ok(await page.locator("#tbl tbody tr").count() === 3, "clic sur la case V3×I5 : 3 risques filtrés");
  await page.click("#clrCell");
  ok(await page.locator("#tbl tbody tr").count() === 13, "filtre retiré : 13 risques");

  await page.click("#addR");
  await page.fill("#f_menace", "Test <script>alert(1)</script>");
  await page.selectOption("#f_v", "5"); await page.selectOption("#f_i", "5");
  ok((await page.textContent("#sc1")).includes("25"), "score calculé en direct (5×5 = 25)");
  await page.check("#f_m8\\.15");
  await page.click("button[value=ok]");
  ok(await page.locator("#tbl tbody tr").count() === 14, "nouveau risque enregistré");
  ok(await page.locator("#tbl script").count() === 0, "saisie échappée (pas d'injection HTML)");

  await page.goto(URL + "#soa"); await page.waitForSelector("#tbl tbody tr");
  ok(await page.locator("#tbl tbody tr").count() === 93, "SoA : 93 mesures de l'Annexe A");

  await page.goto(URL + "#actifs"); await page.waitForSelector("#tbl tbody tr");
  await page.click("tr[data-asset=a01]"); await page.click("#del");
  ok((await page.textContent("#ferr")).includes("risque(s) sont liés"), "suppression d'un actif lié bloquée");

  ok(errors.length === 0, "aucune erreur JavaScript " + (errors.join(" | ")));
  await page.evaluate(() => localStorage.clear());
  await browser.close();
})();
