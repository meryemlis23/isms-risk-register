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
  await page.click("#cancel");

  // v2 — journal des modifications
  await page.goto(URL + "#risques"); await page.waitForSelector("#tbl tbody tr");
  await page.click("tr[data-risk=r04]"); await page.selectOption("#f_statut", "En cours"); await page.click("button[value=ok]");
  await page.click("tr[data-risk=r04]");
  ok((await page.textContent("#frm details")).includes("Statut : Ouvert → En cours"), "journal : changement de statut tracé");
  await page.click("#cancel");
  await page.goto(URL + "#tableau"); await page.waitForSelector(".heat");
  ok((await page.textContent("main")).includes("Dernières modifications"), "tableau de bord : dernières modifications");

  // v2 — rapport
  await page.goto(URL + "#rapport"); await page.waitForSelector(".rep");
  ok(await page.locator(".rep .heat").count() === 2, "rapport : cartes avant et après traitement");
  ok(await page.locator(".sign > div").count() === 2, "rapport : bloc de validation par la direction");

  // v2 — import JSON
  const bad = { name: "bad.json", mimeType: "application/json", buffer: Buffer.from('{"assets":[]}') };
  await page.setInputFiles("#jsonFile", bad); await page.waitForTimeout(200);
  ok((await page.textContent("#impMsg")).includes("Fichier refusé"), "import : fichier invalide refusé");
  const good = { assets: [{ id: "x1", code: "A01", nom: "Actif importé", c: 9, i: 2, d: 2 }], risks: [{ id: "y1", code: "R01", assetId: "x1", menace: "<img src=x onerror=alert(1)>", v: 4, i: 4, mesures: ["8.5", "99.9"] }] };
  await page.setInputFiles("#jsonFile", { name: "ok.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(good)) });
  await page.waitForSelector("#impOk"); await page.click("#impOk"); await page.waitForTimeout(200);
  await page.goto(URL + "#risques"); await page.waitForSelector("#tbl tbody tr");
  ok(await page.locator("#tbl tbody tr").count() === 1 && await page.locator("#tbl img").count() === 0, "import : registre remplacé, contenu échappé");
  ok((await page.textContent("#tbl")).includes("8.5") && !(await page.textContent("#tbl")).includes("99.9"), "import : mesure inconnue écartée");

  ok(errors.length === 0, "aucune erreur JavaScript " + (errors.join(" | ")));
  await page.evaluate(() => localStorage.clear());
  await browser.close();
})();
