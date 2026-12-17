// Interface : tableau de bord, actifs, risques, déclaration d'applicabilité.
{
const M = window.METHODE, A = window.ANNEXE_A, $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const d0 = new Date(), TODAY = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, "0")}-${String(d0.getDate()).padStart(2, "0")}`;
const ROUTES = ["tableau", "actifs", "risques", "soa", "rapport"];

let D = { assets: [], risks: [], mode: "chargement" };
let route = null, heatMode = "inh";
const F = { q: "", niv: "", trt: "", st: "", actif: "", cell: null };   // filtres du registre
const FA = { q: "" }, FS = { q: "", ret: "" };

// ---------- calculs ----------
const sInh = r => r.v * r.i, sRes = r => r.rv * r.ri;
const assetOf = id => D.assets.find(a => a.id === id);
const late = r => r.echeance && r.echeance < TODAY && r.statut !== "Traité";
const crit = a => Math.max(a.c, a.i, a.d);
const badge = s => { const n = niveau(s); return `<span class="lvl ${n.cls}" title="Score ${s}/25">${s} · ${n.nom}</span>`; };
const fmtDate = s => s ? new Date(s + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "—";
const retained = () => { const m = {}; D.risks.forEach(r => (r.mesures || []).forEach(x => (m[x] = m[x] || []).push(r))); return m; };
const nextCode = (list, p) => p + String(Math.max(0, ...list.map(x => +String(x.code).slice(1) || 0)) + 1).padStart(2, "0");
const newId = () => (crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2));
const bars = (rows, max) => rows.map(([l, n, col]) => `<div class="bar"><span>${esc(l)}</span><i style="width:${max ? n / max * 100 : 0}%;${col ? "background:" + col : ""}"></i><span>${esc(n)}</span></div>`).join("");

// ---------- tableau de bord ----------
function dash() {
  const R = D.risks, n = R.length;
  const nCrit = R.filter(r => sInh(r) >= 15).length, nLate = R.filter(late).length;
  const above = R.filter(r => sRes(r) > M.appetence).length;
  const tot = R.reduce((s, r) => s + sInh(r), 0), totR = R.reduce((s, r) => s + sRes(r), 0);
  const ret = retained(), nRet = Object.keys(ret).length;
  const top = [...R].sort((a, b) => sInh(b) - sInh(a) || sRes(b) - sRes(a)).slice(0, 6);
  const cnt = (k, v) => R.filter(r => r[k] === v).length;
  const theme = Object.entries(THEMES).map(([t, nom]) => { const all = A.filter(c => c.theme === t); return [`${t} · ${nom}`, all.filter(c => ret[c.ref]).length, null, all.length]; });

  return `
  <h1>${nCrit} risque${nCrit > 1 ? "s" : ""} critique${nCrit > 1 ? "s" : ""} sur ${n}${nLate ? `, ${nLate} action${nLate > 1 ? "s" : ""} en retard` : ""}</h1>
  <p class="lead">${esc(ORG.nom)} — ${esc(ORG.perimetre)}. Appétence au risque : score résiduel ≤ ${M.appetence}.</p>
  <div class="grid">
    <div>
      <div class="seg" role="group" aria-label="Vue de la carte">
        <button data-heat="inh" aria-pressed="${heatMode === "inh"}">Risque inhérent</button>
        <button data-heat="res" aria-pressed="${heatMode === "res"}">Risque résiduel (après traitement)</button>
      </div>
      ${heatmap()}
      <p class="note">Cliquez une case pour voir les risques correspondants.</p>
    </div>
    <div class="figs">
      <div class="fig"><span>Actifs inventoriés</span><b>${D.assets.length}</b></div>
      <div class="fig"><span>Risques identifiés</span><b>${n}</b></div>
      <div class="fig ${nCrit ? "alert" : ""}"><span>Critiques (inhérent)</span><b>${nCrit}</b></div>
      <div class="fig ${above ? "alert" : ""}"><span>Au-dessus de l'appétence après traitement</span><b>${above}</b></div>
      <div class="fig"><span>Réduction du score total visée</span><b>${tot ? Math.round((1 - totR / tot) * 100) : 0} %</b></div>
      <div class="fig"><span>Mesures de l'Annexe A retenues</span><b>${nRet}/${A.length}</b></div>
      <div class="fig ${nLate ? "alert" : ""}"><span>Actions en retard</span><b>${nLate}</b></div>
    </div>
  </div>
  <div class="cols">
    <div>
      <h2>Risques prioritaires</h2>
      <table class="stack"><thead><tr><th>Réf.</th><th>Risque</th><th>Inhérent</th><th>Résiduel</th></tr></thead><tbody>
      ${top.map(r => `<tr class="click" data-risk="${esc(r.id)}"><td>${esc(r.code)}</td><td>${esc(r.menace)}</td><td>${badge(sInh(r))}</td><td>${badge(sRes(r))}</td></tr>`).join("")}
      </tbody></table>
    </div>
    <div>
      <h2>Options de traitement</h2>
      ${bars(M.traitements.map(t => [t, cnt("traitement", t)]), n)}
      <h2 style="margin-top:28px">Avancement du plan</h2>
      ${bars(M.statuts.map(s => [s, cnt("statut", s), s === "Traité" ? "var(--faible)" : s === "En cours" ? "var(--modere)" : "var(--eleve)"]), n)}
    </div>
    <div>
      <h2>Mesures retenues par thème</h2>
      ${theme.map(([l, k, , all]) => `<div class="bar"><span>${esc(l)}</span><i style="width:${k / all * 100}%"></i><span>${k}/${all}</span></div>`).join("")}
      <p class="note">Une mesure est retenue lorsqu'elle traite au moins un risque du registre. Voir la <a href="#soa">déclaration d'applicabilité</a>.</p>
    </div>
  </div>
  ${recent()}`;
}

function recent() {
  const all = D.risks.flatMap(r => (r.historique || []).map(h => ({ ...h, r }))).sort((a, b) => b.quand.localeCompare(a.quand)).slice(0, 6);
  return all.length ? `<div style="margin-top:40px"><h2>Dernières modifications</h2><table class="stack"><thead><tr><th>Date</th><th>Risque</th><th>Modification</th></tr></thead><tbody>
    ${all.map(h => `<tr class="click" data-risk="${esc(h.r.id)}"><td class="num">${esc(h.quand)}</td><td>${esc(h.r.code)}</td><td>${esc(h.quoi)}</td></tr>`).join("")}</tbody></table></div>` : "";
}

function heatmap(mode = heatMode, still) {
  const key = mode === "inh" ? ["v", "i"] : ["rv", "ri"];
  let h = `<div class="heat" role="grid" aria-label="Carte de chaleur vraisemblance × impact">`;
  for (let v = 5; v >= 1; v--) {
    h += `<div class="ax">${v} · ${M.vraisemblance[v - 1]}</div>`;
    for (let i = 1; i <= 5; i++) {
      const k = D.risks.filter(r => r[key[0]] === v && r[key[1]] === i).length, n = niveau(v * i);
      h += `<${still ? "div" : "button"} class="cell ${n.cls} ${k ? "on" : ""}" ${still ? "" : `data-cell="${v},${i}"`} aria-label="Vraisemblance ${v}, impact ${i} : ${k} risque(s), niveau ${n.nom}">${k || ""}</${still ? "div" : "button"}>`;
    }
  }
  h += `<div></div>${M.impact.map((x, i) => `<div class="ax">${i + 1} · ${x}</div>`).join("")}<div class="heat-x">Impact →  ·  ↑ Vraisemblance</div></div>`;
  return h;
}

// ---------- risques ----------
function risquesShell() {
  const opt = (arr, all) => `<option value="">${all}</option>` + arr.map(x => `<option>${esc(x)}</option>`).join("");
  return `
  <h1>Registre des risques</h1>
  <p class="lead">Chaque risque relie un actif, une menace et une vulnérabilité. Score = vraisemblance × impact (1–25), avant et après traitement.</p>
  <div class="tools">
    <input id="rq" type="search" placeholder="Rechercher une menace, un actif, une mesure…" aria-label="Rechercher" value="${esc(F.q)}">
    <select id="rniv" aria-label="Niveau">${opt(M.niveaux.map(n => n.nom), "Tous niveaux")}</select>
    <select id="rtrt" aria-label="Traitement">${opt(M.traitements, "Tous traitements")}</select>
    <select id="rst" aria-label="Statut">${opt(M.statuts, "Tous statuts")}</select>
    <select id="ract" aria-label="Actif"></select>
  </div>
  <div class="tools"><button class="btn" id="addR">+ Nouveau risque</button><button class="btn ghost" id="csvR">Copier en CSV</button><span id="chip"></span></div>
  <div id="tbl"></div>`;
}
function risquesFill() {
  $("#rniv").value = F.niv; $("#rtrt").value = F.trt; $("#rst").value = F.st;
  $("#ract").innerHTML = `<option value="">Tous actifs</option>` + D.assets.map(a => `<option value="${esc(a.id)}">${esc(a.code)} · ${esc(a.nom)}</option>`).join("");
  $("#ract").value = F.actif;
  $("#chip").innerHTML = F.cell ? `<button class="btn ghost" id="clrCell">Case V${F.cell[1]} × I${F.cell[2]} (${F.cell[0] === "inh" ? "inhérent" : "résiduel"}) ✕</button>` : "";
  const rows = filteredRisks();
  $("#tbl").innerHTML = rows.length ? `<table class="stack"><thead><tr><th>Réf.</th><th>Risque</th><th>Inhérent</th><th>Traitement</th><th>Mesures Annexe A</th><th>Résiduel</th><th>Responsable</th><th>Échéance</th><th>Statut</th></tr></thead><tbody>
    ${rows.map(r => { const a = assetOf(r.assetId); return `<tr class="click" data-risk="${esc(r.id)}">
      <td>${esc(r.code)}</td>
      <td><b>${esc(r.menace)}</b><br><span class="note">${esc(r.vulnerabilite)}</span><br><span class="note">Actif : ${esc(a ? a.code + " " + a.nom : "—")}</span></td>
      <td class="num">${r.v}×${r.i}<br>${badge(sInh(r))}</td>
      <td>${esc(r.traitement)}</td>
      <td>${(r.mesures || []).map(m => `<span class="tag" title="${esc(A.find(c => c.ref === m)?.nom)}">${esc(m)}</span>`).join("") || "—"}</td>
      <td class="num">${r.rv}×${r.ri}<br>${badge(sRes(r))}</td>
      <td>${esc(r.responsable)}</td>
      <td class="num ${late(r) ? "late" : ""}">${fmtDate(r.echeance)}${late(r) ? "<br>en retard" : ""}</td>
      <td>${esc(r.statut)}</td></tr>`; }).join("")}
    </tbody></table><p class="note">${rows.length} risque(s) affiché(s) sur ${D.risks.length}.</p>` : `<p class="empty">Aucun risque ne correspond à ces filtres.</p>`;
}
function filteredRisks() {
  const q = F.q.toLowerCase();
  return D.risks.filter(r => {
    const a = assetOf(r.assetId);
    if (q && ![r.code, r.menace, r.vulnerabilite, r.plan, r.responsable, a?.nom, ...(r.mesures || [])].join(" ").toLowerCase().includes(q)) return false;
    if (F.niv && niveau(sInh(r)).nom !== F.niv) return false;
    if (F.trt && r.traitement !== F.trt) return false;
    if (F.st && r.statut !== F.st) return false;
    if (F.actif && r.assetId !== F.actif) return false;
    if (F.cell) { const [m, v, i] = F.cell; if (m === "inh" ? (r.v !== v || r.i !== i) : (r.rv !== v || r.ri !== i)) return false; }
    return true;
  }).sort((a, b) => sInh(b) - sInh(a) || String(a.code).localeCompare(b.code));
}

// ---------- actifs ----------
function actifsShell() {
  return `
  <h1>Inventaire des actifs</h1>
  <p class="lead">Besoins de sécurité notés de 1 (faible) à 4 (très fort) en confidentialité (C), intégrité (I) et disponibilité (D). La criticité est la note la plus haute (ISO 27001, mesure 5.9).</p>
  <div class="tools"><input id="aq" type="search" placeholder="Rechercher un actif, un propriétaire…" aria-label="Rechercher" value="${esc(FA.q)}"><button class="btn" id="addA">+ Nouvel actif</button></div>
  <div id="tbl"></div>`;
}
function actifsFill() {
  const q = FA.q.toLowerCase();
  const rows = D.assets.filter(a => !q || [a.code, a.nom, a.type, a.proprietaire, a.description].join(" ").toLowerCase().includes(q))
    .sort((a, b) => String(a.code).localeCompare(b.code));
  $("#tbl").innerHTML = rows.length ? `<table class="stack"><thead><tr><th>Réf.</th><th>Actif</th><th>Type</th><th>Propriétaire</th><th>C</th><th>I</th><th>D</th><th>Criticité</th><th>Risques liés</th></tr></thead><tbody>
    ${rows.map(a => { const rs = D.risks.filter(r => r.assetId === a.id), mx = Math.max(0, ...rs.map(sInh)); return `<tr class="click" data-asset="${esc(a.id)}">
      <td>${esc(a.code)}</td><td><b>${esc(a.nom)}</b><br><span class="note">${esc(a.description)}</span></td><td>${esc(a.type)}</td><td>${esc(a.proprietaire)}</td>
      <td class="num">${a.c}</td><td class="num">${a.i}</td><td class="num">${a.d}</td><td>${esc(M.echelleCID[crit(a) - 1])}</td>
      <td>${rs.length ? `${rs.length} · max ${badge(mx)}` : "Aucun"}</td></tr>`; }).join("")}
    </tbody></table>` : `<p class="empty">Aucun actif.</p>`;
}

// ---------- déclaration d'applicabilité ----------
function soaShell() {
  return `
  <h1>Déclaration d'applicabilité</h1>
  <p class="lead">Les 93 mesures de l'Annexe A de l'ISO/IEC 27001:2022, générées depuis le registre : une mesure est retenue lorsqu'elle traite au moins un risque. Une mesure non retenue doit être justifiée avant l'audit.</p>
  <div class="tools">
    <input id="sq" type="search" placeholder="Rechercher une mesure…" aria-label="Rechercher" value="${esc(FS.q)}">
    <select id="sret" aria-label="Filtre"><option value="">Toutes les mesures</option><option value="o">Retenues</option><option value="n">Non retenues</option></select>
    <button class="btn ghost" id="csvS">Copier en CSV</button>
  </div>
  <div id="tbl"></div>
  <p class="note">Intitulés des mesures résumés en français (traduction libre, non officielle).</p>`;
}
function soaRows() {
  const ret = retained(), q = FS.q.toLowerCase();
  return A.map(c => {
    const rs = ret[c.ref] || [];
    return { ...c, rs, etat: !rs.length ? "—" : rs.every(r => r.statut === "Traité") ? "Mise en œuvre" : "Planifiée" };
  }).filter(c => (!q || (c.ref + " " + c.nom).toLowerCase().includes(q)) && (!FS.ret || (FS.ret === "o") === !!c.rs.length));
}
function soaFill() {
  $("#sret").value = FS.ret;
  const rows = soaRows();
  $("#tbl").innerHTML = `<table class="stack"><thead><tr><th>Réf.</th><th>Mesure</th><th>Thème</th><th>Retenue</th><th>Justification</th><th>Mise en œuvre</th></tr></thead><tbody>
    ${rows.map(c => `<tr><td>${esc(c.ref)}</td><td>${esc(c.nom)}</td><td>${esc(THEMES[c.theme])}</td><td>${c.rs.length ? "Oui" : "Non"}</td>
      <td>${c.rs.length ? "Traite " + c.rs.map(r => `<a href="#risques" data-risk="${esc(r.id)}">${esc(r.code)}</a>`).join(", ") : '<span class="note">Aucun risque lié : justifier l\'exclusion</span>'}</td><td>${esc(c.etat)}</td></tr>`).join("")}
    </tbody></table><p class="note">${rows.length} mesure(s) affichée(s).</p>`;
}

// ---------- rapport de synthèse ----------
function rapport() {
  const R = [...D.risks].sort((a, b) => sInh(b) - sInh(a) || String(a.code).localeCompare(b.code));
  const by = f => R.filter(f).length, ret = Object.keys(retained()).length;
  const above = R.filter(r => sRes(r) > M.appetence), lt = R.filter(late), acc = R.filter(r => r.traitement === "Accepter");
  const list = (rs, txt) => rs.length ? `<ul>${rs.map(r => `<li><b>${esc(r.code)}</b> ${esc(r.menace)} — ${txt(r)}</li>`).join("")}</ul>` : "<p>Aucun.</p>";
  return `<article class="rep">
  <p class="note noprint"><button class="btn" id="print">Imprimer ou enregistrer en PDF</button></p>
  <h1>Rapport d'appréciation et de traitement des risques</h1>
  <p class="lead">${esc(ORG.nom)} (exemple fictif) · Périmètre : ${esc(ORG.perimetre)} · Référentiel : ISO/IEC 27001:2022, méthode inspirée de l'ISO/IEC 27005:2022 · Édité le ${fmtDate(TODAY)}</p>

  <h2>1. Synthèse</h2>
  <p>L'appréciation couvre <b>${D.assets.length} actifs</b> et <b>${R.length} risques</b>. Avant traitement, <b>${by(r => sInh(r) >= 15)} risques sont critiques</b> et ${by(r => { const s = sInh(r); return s >= 10 && s < 15; })} élevés.
  Une fois le plan réalisé, <b>${above.length} risque${above.length > 1 ? "s" : ""}</b> resterai${above.length > 1 ? "en" : ""}t au-dessus de l'appétence (score résiduel &gt; ${M.appetence}).
  Le plan s'appuie sur <b>${ret} mesures de l'Annexe A</b> sur ${A.length}. Avancement : ${by(r => r.statut === "Traité")} traités, ${by(r => r.statut === "En cours")} en cours, ${by(r => r.statut === "Ouvert")} ouverts, dont <b>${lt.length} en retard</b>.</p>

  <h2>2. Méthode</h2>
  <p>Score = vraisemblance (1 à 5) × impact (1 à 5). Niveaux : ${M.niveaux.slice().reverse().map(n => `${n.nom} (≥ ${n.min})`).join(", ")}. Un risque est acceptable lorsque son score résiduel est inférieur ou égal à ${M.appetence}.</p>

  <h2>3. Cartographie des risques</h2>
  <div class="cols two">
    <div><h3>Avant traitement</h3>${heatmap("inh", 1)}</div>
    <div><h3>Après traitement (visé)</h3>${heatmap("res", 1)}</div>
  </div>

  <h2>4. Registre et plan de traitement</h2>
  <table class="stack"><thead><tr><th>Réf.</th><th>Risque</th><th>Inhérent</th><th>Traitement</th><th>Mesures</th><th>Résiduel</th><th>Responsable</th><th>Échéance</th><th>Statut</th></tr></thead><tbody>
  ${R.map(r => `<tr><td>${esc(r.code)}</td><td>${esc(r.menace)}<br><span class="note">${esc(assetOf(r.assetId)?.nom)}</span></td><td>${badge(sInh(r))}</td><td>${esc(r.traitement)}</td><td>${esc((r.mesures || []).join(", ") || "—")}</td><td>${badge(sRes(r))}</td><td>${esc(r.responsable)}</td><td class="num">${fmtDate(r.echeance)}</td><td>${esc(r.statut)}</td></tr>`).join("")}
  </tbody></table>

  <h2>5. Points d'attention</h2>
  <h3>Actions en retard</h3>${list(lt, r => `échéance ${fmtDate(r.echeance)}, responsable ${esc(r.responsable)}`)}
  <h3>Risques résiduels au-dessus de l'appétence</h3>${list(above, r => `score résiduel ${sRes(r)}`)}
  <h3>Risques acceptés sans traitement complémentaire</h3>${list(acc, r => `score ${sInh(r)}, ${esc(r.plan)}`)}

  <h2>6. Validation par la direction (§6.1.3 f)</h2>
  <p>Les propriétaires des risques approuvent le plan de traitement et acceptent les risques résiduels présentés dans ce rapport.</p>
  <div class="sign">${["Direction générale", "Responsable de la sécurité (RSSI)"].map(x => `<div><b>${x}</b><p>Nom :</p><p>Date :</p><p>Signature :</p></div>`).join("")}</div>
  ${donnees()}
  </article>`;
}

// ---------- sauvegarde et import ----------
let pendingImport = null;
function donnees() {
  return `<section class="noprint"><h2>Annexe — Sauvegarde des données</h2>
  <p>Exportez le registre complet (actifs, risques, historique) au format JSON pour l'archiver ou le transférer, puis réimportez-le ici ou dans une autre copie de l'application.</p>
  <div class="tools"><button class="btn ghost" id="jsonCopy">Copier en JSON</button>${window.self === window.top ? '<button class="btn ghost" id="jsonDl">Télécharger (.json)</button>' : ""}
  <label class="btn ghost" for="jsonFile">Importer un fichier JSON</label><input type="file" id="jsonFile" accept=".json,application/json" hidden></div>
  <p id="impMsg" role="status"></p></section>`;
}
const exportData = () => JSON.stringify({ format: "isms-risk-register", version: 2, exporte: TODAY, organisation: ORG.nom, assets: D.assets, risks: D.risks }, null, 2);
// Valide et normalise une sauvegarde : rejette tout ce qui n'a pas la forme attendue.
function validate(o) {
  const str = v => String(v ?? "").slice(0, 2000), int = (v, max) => Math.min(max, Math.max(1, Math.round(+v) || 1));
  if (!o || !Array.isArray(o.assets) || !Array.isArray(o.risks)) throw new Error("le fichier doit contenir les listes « assets » et « risks »");
  const ids = new Set(), refs = new Set(A.map(c => c.ref));
  const assets = o.assets.map(a => { if (!a?.id || !a.code) throw new Error("actif sans id ou code"); ids.add(str(a.id));
    return { id: str(a.id), code: str(a.code), nom: str(a.nom), type: M.typesActif.includes(a.type) ? a.type : "Information", proprietaire: str(a.proprietaire), c: int(a.c, 4), i: int(a.i, 4), d: int(a.d, 4), description: str(a.description) }; });
  const risks = o.risks.map(r => { if (!r?.id || !r.code) throw new Error("risque sans id ou code"); if (!ids.has(str(r.assetId))) throw new Error(`le risque ${str(r.code)} vise un actif inconnu`);
    return { id: str(r.id), code: str(r.code), assetId: str(r.assetId), menace: str(r.menace), vulnerabilite: str(r.vulnerabilite), v: int(r.v, 5), i: int(r.i, 5),
      traitement: M.traitements.includes(r.traitement) ? r.traitement : "Réduire", mesures: (Array.isArray(r.mesures) ? r.mesures : []).map(String).filter(x => refs.has(x)),
      plan: str(r.plan), responsable: str(r.responsable), echeance: /^\d{4}-\d{2}-\d{2}$/.test(r.echeance) ? r.echeance : "", statut: M.statuts.includes(r.statut) ? r.statut : "Ouvert",
      rv: int(r.rv, 5), ri: int(r.ri, 5), historique: (Array.isArray(r.historique) ? r.historique : []).slice(0, 30).map(h => ({ quand: str(h?.quand), quoi: str(h?.quoi) })) }; });
  return { assets, risks };
}
function readImport(file) {
  const msg = $("#impMsg");
  file.text().then(t => {
    pendingImport = validate(JSON.parse(t));
    msg.innerHTML = `Fichier valide : ${pendingImport.assets.length} actifs et ${pendingImport.risks.length} risques. L'import <b>remplace</b> le registre actuel. <button class="btn" id="impOk">Confirmer l'import</button>`;
  }).catch(err => { pendingImport = null; msg.textContent = "Fichier refusé : " + (err.message || "JSON invalide") + "."; });
}

// ---------- rendu ----------
const VIEWS = { tableau: [dash, null], rapport: [rapport, null], actifs: [actifsShell, actifsFill], risques: [risquesShell, risquesFill], soa: [soaShell, soaFill] };
function render(force) {
  const r = ROUTES.includes(location.hash.slice(1)) ? location.hash.slice(1) : "tableau";
  document.querySelectorAll("nav a").forEach(a => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + r));
  $("#org").textContent = `${ORG.nom} · exemple fictif · ISO/IEC 27001:2022`;
  $("#banner").innerHTML = D.mode === "local" ? `<div class="banner">Mode local : les données sont enregistrées dans ce navigateur uniquement. <button class="btn ghost" id="reset" style="margin-inline-start:8px">Recharger l'exemple</button></div>` : "";
  const v = $("#view");
  if (D.mode === "chargement" || !D.pret) { v.innerHTML = `<p class="lead">Chargement du registre…</p>`; route = null; return; }
  if (D.vide) { v.innerHTML = `<div class="empty"><h1>Registre vide</h1><p class="lead">Commencez par un actif, ou chargez l'entreprise d'exemple.</p><button class="btn" id="seed">Charger l'exemple (Argane Distribution)</button> <button class="btn ghost" id="addA">+ Nouvel actif</button></div>`; route = null; return; }
  if (!VIEWS[r][1]) { v.innerHTML = VIEWS[r][0](); route = r; return; }
  if (r !== route || force) { v.innerHTML = VIEWS[r][0](); route = r; }
  VIEWS[r][1]();
}

// ---------- fenêtres d'édition ----------
const dlg = $("#dlg"), frm = $("#frm");
let draft = null;   // { kind, id } de la fiche ouverte
const sel = (name, arr, val, labels) => `<select name="${name}" id="f_${name}">${arr.map((x, k) => `<option value="${esc(labels ? k + 1 : x)}" ${String(labels ? k + 1 : x) === String(val) ? "selected" : ""}>${esc(labels ? `${k + 1} · ${x}` : x)}</option>`).join("")}</select>`;
const field = (lab, html, full) => `<label class="${full ? "full" : ""}">${lab}${html}</label>`;
const inp = (name, val, extra = "") => `<input name="${name}" id="f_${name}" value="${esc(val)}" ${extra}>`;

function openAsset(a) {
  const n = !a; a = a || { id: newId(), code: nextCode(D.assets, "A"), nom: "", type: "Information", proprietaire: "", c: 2, i: 2, d: 2, description: "" };
  draft = { kind: "asset", id: a.id, isNew: n };
  frm.innerHTML = `<h2>${n ? "Nouvel actif" : "Actif " + esc(a.code)}</h2><div class="form">
    ${field("Référence", inp("code", a.code, "required"))}${field("Type", sel("type", M.typesActif, a.type))}
    ${field("Nom de l'actif", inp("nom", a.nom, "required"), 1)}
    ${field("Propriétaire", inp("proprietaire", a.proprietaire), 1)}
    ${field("Confidentialité", sel("c", M.echelleCID, a.c, 1))}${field("Intégrité", sel("i", M.echelleCID, a.i, 1))}
    ${field("Disponibilité", sel("d", M.echelleCID, a.d, 1))}
    ${field("Description", `<textarea name="description" id="f_description">${esc(a.description)}</textarea>`, 1)}
  </div>${actions(n)}`;
  dlg.showModal();
}

function openRisk(r) {
  const n = !r; r = r || { id: newId(), code: nextCode(D.risks, "R"), assetId: F.actif || D.assets[0]?.id || "", menace: "", vulnerabilite: "", v: 3, i: 3, traitement: "Réduire", mesures: [], plan: "", responsable: "", echeance: "", statut: "Ouvert", rv: 2, ri: 3 };
  draft = { kind: "risk", id: r.id, isNew: n };
  const chosen = new Set(r.mesures || []);
  const picker = Object.entries(THEMES).map(([t, nom]) => `<h4>${t} · ${nom}</h4>` + A.filter(c => c.theme === t).map(c =>
    `<label data-t="${esc((c.ref + " " + c.nom).toLowerCase())}"><input type="checkbox" name="m" value="${c.ref}" id="f_m${c.ref}" ${chosen.has(c.ref) ? "checked" : ""}><span><b>${c.ref}</b> ${esc(c.nom)}</span></label>`).join("")).join("");
  frm.innerHTML = `<h2>${n ? "Nouveau risque" : "Risque " + esc(r.code)}</h2><div class="form">
    ${field("Référence", inp("code", r.code, "required"))}
    ${field("Actif concerné", `<select name="assetId" id="f_assetId" required>${D.assets.map(a => `<option value="${esc(a.id)}" ${a.id === r.assetId ? "selected" : ""}>${esc(a.code)} · ${esc(a.nom)}</option>`).join("")}</select>`)}
    ${field("Menace (scénario de risque)", inp("menace", r.menace, "required"), 1)}
    ${field("Vulnérabilité exploitée", inp("vulnerabilite", r.vulnerabilite), 1)}
    ${field("Vraisemblance", sel("v", M.vraisemblance, r.v, 1))}${field("Impact", sel("i", M.impact, r.i, 1))}
    <div class="score full" id="sc1"></div>
    ${field("Option de traitement", sel("traitement", M.traitements, r.traitement))}${field("Statut", sel("statut", M.statuts, r.statut))}
    <label class="full">Mesures de l'Annexe A (${A.length})<input type="search" id="f_pq" placeholder="Filtrer les mesures (ex. 8.5, sauvegarde)…"><div class="picker" id="picker">${picker}</div></label>
    ${field("Plan de traitement", `<textarea name="plan" id="f_plan">${esc(r.plan)}</textarea>`, 1)}
    ${field("Responsable", inp("responsable", r.responsable))}${field("Échéance", inp("echeance", r.echeance, 'type="date"'))}
    ${field("Vraisemblance résiduelle", sel("rv", M.vraisemblance, r.rv, 1))}${field("Impact résiduel", sel("ri", M.impact, r.ri, 1))}
    <div class="score full" id="sc2"></div>
    ${(r.historique || []).length ? `<details class="full"><summary>Historique des modifications (${r.historique.length})</summary><ul class="hist">${r.historique.map(h => `<li><b>${esc(h.quand)}</b> ${esc(h.quoi)}</li>`).join("")}</ul></details>` : ""}
  </div>${actions(n)}`;
  scores(); dlg.showModal();
}
const actions = n => `<p class="note" id="ferr" role="alert"></p><div class="actions">${n ? "" : '<button type="button" class="btn danger" id="del">Supprimer</button>'}<button type="button" class="btn ghost" id="cancel">Annuler</button><button type="submit" class="btn" value="ok">Enregistrer</button></div>`;
function scores() {
  const g = k => +frm.elements[k]?.value;
  if (!$("#sc1")) return;
  const s1 = g("v") * g("i"), s2 = g("rv") * g("ri");
  $("#sc1").innerHTML = `Risque inhérent : ${badge(s1)}`;
  $("#sc2").innerHTML = `Risque résiduel visé : ${badge(s2)} ${s2 > M.appetence ? '<span class="late">au-dessus de l\'appétence (' + M.appetence + ')</span>' : "dans l'appétence"}`;
}
function readForm() {
  const fd = new FormData(frm), o = Object.fromEntries([...fd.entries()].filter(([k]) => k !== "m"));
  ["v", "i", "rv", "ri", "c", "d"].forEach(k => k in o && (o[k] = +o[k]));
  if (draft.kind === "risk") o.mesures = fd.getAll("m");
  return { ...o, id: draft.id };
}

// Journal des modifications d'un risque (traçabilité, ISO 27001 §7.5 et §8.2)
const LIB = { v: "Vraisemblance", i: "Impact", rv: "Vraisemblance résiduelle", ri: "Impact résiduel", traitement: "Traitement", statut: "Statut", responsable: "Responsable", echeance: "Échéance", mesures: "Mesures", menace: "Menace", assetId: "Actif" };
function journal(old, o) {
  const n = new Date(), quand = `${TODAY} ${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`;
  const val = (k, r) => k === "mesures" ? (r.mesures || []).slice().sort().join(", ") || "aucune" : k === "assetId" ? assetOf(r.assetId)?.code || "—" : r[k] || "—";
  const ch = old ? Object.keys(LIB).filter(k => String(val(k, old)) !== String(val(k, o))).map(k => `${LIB[k]} : ${val(k, old)} → ${val(k, o)}`) : ["Création du risque"];
  const hist = old?.historique || [];
  return ch.length ? [{ quand, quoi: ch.join(" ; ") }, ...hist].slice(0, 30) : hist;
}

async function submit(e) {
  e.preventDefault();
  const o = readForm(), c = draft.kind === "asset" ? "assets" : "risks";
  if (!String(o.code).trim() || !(o.nom ?? o.menace)?.trim()) return ($("#ferr").textContent = "Renseignez la référence et le nom / la menace.");
  if (D[c].some(x => x.code === o.code && x.id !== o.id)) return ($("#ferr").textContent = `La référence ${o.code} existe déjà.`);
  if (c === "risks") o.historique = journal(D.risks.find(x => x.id === o.id), o);
  dlg.close(); draft = null;
  try { await Store.save(c, o); toast(`${o.code} enregistré.`); }
  catch (err) { toast("Enregistrement refusé : vous n'avez peut-être qu'un accès en lecture."); }
}
async function del() {
  const c = draft.kind === "asset" ? "assets" : "risks", obj = D[c].find(x => x.id === draft.id);
  if (c === "assets") { const k = D.risks.filter(r => r.assetId === obj.id).length; if (k) return ($("#ferr").textContent = `Impossible : ${k} risque(s) sont liés à cet actif.`); }
  const b = $("#del");
  if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = "Confirmer la suppression"; return; }
  dlg.close(); draft = null;
  try { await Store.remove(c, obj.id); toast(`${obj.code} supprimé.`, () => Store.save(c, obj)); }
  catch (err) { toast("Suppression refusée : accès en lecture seule."); }
}

let tt;
function toast(msg, undo) {
  const t = $("#toast"); clearTimeout(tt);
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button id="undo">Annuler</button>' : ""}`; t.hidden = false;
  if (undo) $("#undo").onclick = () => { undo().catch(() => {}); t.hidden = true; };
  tt = setTimeout(() => (t.hidden = true), 6000);
}

function csv(rows) {
  const s = rows.map(r => r.map(x => `"${String(x ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
  navigator.clipboard.writeText(s).then(() => toast("Copié : collez dans Excel ou Google Sheets."), () => toast("Copie refusée par le navigateur."));
}

// ---------- événements ----------
document.addEventListener("click", e => {
  const t = e.target.closest("button,[data-risk],[data-asset],[data-cell]");
  if (!t) return;
  if (t.dataset.heat) { heatMode = t.dataset.heat; render(); }
  else if (t.dataset.cell) { const [v, i] = t.dataset.cell.split(",").map(Number); Object.assign(F, { q: "", niv: "", trt: "", st: "", actif: "", cell: [heatMode, v, i] }); location.hash = "risques"; render(true); }
  else if (t.dataset.risk) { e.preventDefault(); openRisk(D.risks.find(r => r.id === t.dataset.risk)); }
  else if (t.dataset.asset) openAsset(D.assets.find(a => a.id === t.dataset.asset));
  else if (t.id === "addR") D.assets.length ? openRisk() : toast("Créez d'abord un actif.");
  else if (t.id === "addA") openAsset();
  else if (t.id === "print") { if (window.self !== window.top) toast("L'impression est bloquée dans cet aperçu : utilisez la version GitHub Pages."); else print(); }
  else if (t.id === "jsonCopy") navigator.clipboard.writeText(exportData()).then(() => toast("Sauvegarde JSON copiée."), () => toast("Copie refusée par le navigateur."));
  else if (t.id === "jsonDl") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([exportData()], { type: "application/json" })); a.download = `registre-risques-${TODAY}.json`; a.click(); }
  else if (t.id === "impOk" && pendingImport) { const p = pendingImport; pendingImport = null; Store.importAll(p).then(() => toast("Registre importé.")).catch(() => toast("Import refusé : accès en lecture seule.")); }
  else if (t.id === "clrCell") { F.cell = null; render(); }
  else if (t.id === "cancel") { dlg.close(); draft = null; }
  else if (t.id === "del") del();
  else if (t.id === "seed" || t.id === "reset") Store.loadExample().then(() => toast("Exemple chargé.")).catch(() => toast("Chargement refusé : accès en lecture seule."));
  else if (t.id === "csvR") csv([["Réf", "Actif", "Menace", "Vulnérabilité", "V", "I", "Score inhérent", "Niveau", "Traitement", "Mesures Annexe A", "Plan", "Responsable", "Échéance", "Statut", "V résid.", "I résid.", "Score résiduel"],
    ...filteredRisks().map(r => [r.code, assetOf(r.assetId)?.nom, r.menace, r.vulnerabilite, r.v, r.i, sInh(r), niveau(sInh(r)).nom, r.traitement, (r.mesures || []).join(", "), r.plan, r.responsable, r.echeance, r.statut, r.rv, r.ri, sRes(r)])]);
  else if (t.id === "csvS") csv([["Réf", "Mesure", "Thème", "Retenue", "Risques traités", "Mise en œuvre"], ...soaRows().map(c => [c.ref, c.nom, THEMES[c.theme], c.rs.length ? "Oui" : "Non", c.rs.map(r => r.code).join(", "), c.etat])]);
});
document.addEventListener("input", e => {
  const id = e.target.id;
  if (id === "rq") { F.q = e.target.value; risquesFill(); }
  else if (id === "aq") { FA.q = e.target.value; actifsFill(); }
  else if (id === "sq") { FS.q = e.target.value; soaFill(); }
  else if (id === "f_pq") { const q = e.target.value.toLowerCase(); $("#picker").querySelectorAll("label").forEach(l => (l.hidden = !l.dataset.t.includes(q))); }
  if (dlg.open) scores();
});
document.addEventListener("change", e => {
  const m = { rniv: "niv", rtrt: "trt", rst: "st", ract: "actif" }[e.target.id];
  if (m) { F[m] = e.target.value; risquesFill(); }
  if (e.target.id === "jsonFile" && e.target.files[0]) readImport(e.target.files[0]);
  if (e.target.id === "sret") { FS.ret = e.target.value; soaFill(); }
});
frm.addEventListener("submit", submit);
dlg.addEventListener("close", () => (draft = null));
addEventListener("hashchange", () => render());

// Conserve filtres et fiche en cours lors d'une mise à jour de la page.
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ F, FA, FS, heatMode, draft: draft && dlg.open ? { ...draft, vals: readForm() } : null }));
function boot(saved = {}) {
  Object.assign(F, saved.F || {}); Object.assign(FA, saved.FA || {}); Object.assign(FS, saved.FS || {});
  heatMode = saved.heatMode || heatMode;
  let pending = saved.draft;
  Store.start(data => {
    D = data; render();
    if (pending && D.pret) {
      const p = pending; pending = null;
      const base = p.kind === "asset" ? D.assets : D.risks, cur = p.isNew ? null : base.find(x => x.id === p.id);
      const merged = { ...(cur || {}), ...p.vals };
      p.kind === "asset" ? openAsset(p.isNew ? null : merged) : openRisk(p.isNew ? null : merged);
      if (p.isNew) Object.entries(p.vals).forEach(([k, v]) => { if (frm.elements[k] && !Array.isArray(v)) frm.elements[k].value = v; });
      scores();
    }
  });
}
hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});
}
