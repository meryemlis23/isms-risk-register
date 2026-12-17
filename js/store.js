// Couche de persistance.
// 1) Hébergée comme artifact Claude : base partagée `db` (une ligne par actif / risque).
// 2) Ailleurs (GitHub Pages, fichier local) : localStorage du navigateur, initialisé avec l'exemple.
window.Store = (() => {
  const KEY = "isms-risques-v1";
  const COLL = ["assets", "risks"];
  let db = null, mode = "chargement", onChange = () => {};
  const data = { assets: [], risks: [] };
  const loaded = { assets: false, risks: false };

  const emit = () => {
    const both = loaded.assets && loaded.risks, empty = !data.assets.length && !data.risks.length;
    onChange({ ...data, mode, pret: mode === "local" || both || !empty, vide: mode === "db" && both && empty });
  };

  function local() {
    mode = "local";
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    const src = saved || structuredClone(window.SEED);
    data.assets = src.assets; data.risks = src.risks;
    persistLocal(); emit();
  }
  function persistLocal() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  async function start(cb) {
    onChange = cb;
    const use = window.claude?.use;
    if (!use) return local();
    const timer = setTimeout(() => { if (mode === "chargement") local(); }, 10000);
    try { db = await use("db"); } catch (e) { db = null; }
    if (mode !== "chargement") return;           // déjà basculé en local
    if (!db) { clearTimeout(timer); return local(); }
    mode = "db";
    COLL.forEach(c => db.collection(c).onSnapshot(snap => {
      clearTimeout(timer);
      data[c] = snap.docs.map(d => ({ ...d.data(), id: d.id }));
      if (!snap.metadata?.fromCache) loaded[c] = true;
      emit();
    }, err => { clearTimeout(timer); console.warn(err); emit(); }));
  }

  // Écriture d'un élément (création ou modification)
  // Mise à jour optimiste ; annulée si la base refuse (ex. lecteur sans droit d'écriture).
  async function commit(c, next, write) {
    const prev = data[c];
    data[c] = next; emit();
    if (mode !== "db") return persistLocal();
    try { await write(); } catch (e) { data[c] = prev; emit(); throw e; }
  }
  const save = (c, obj) => commit(c,
    data[c].some(x => x.id === obj.id) ? data[c].map(x => x.id === obj.id ? obj : x) : [...data[c], obj],
    () => db.doc(c + "/" + obj.id).set(obj));
  const remove = (c, id) => commit(c, data[c].filter(x => x.id !== id),
    () => db.doc(c + "/" + id).delete());
  // Recharge l'entreprise d'exemple (action explicite de l'utilisateur)
  async function loadExample() {
    const s = structuredClone(window.SEED);
    if (mode === "db") {
      for (const c of COLL) for (const o of s[c]) await db.doc(c + "/" + o.id).set(o);
    } else { data.assets = s.assets; data.risks = s.risks; persistLocal(); emit(); }
  }

  // Remplace tout le registre (import d'une sauvegarde JSON déjà validée)
  async function importAll(src) {
    if (mode !== "db") { data.assets = src.assets; data.risks = src.risks; persistLocal(); return emit(); }
    for (const c of COLL) {
      const keep = new Set(src[c].map(o => o.id));
      for (const o of data[c]) if (!keep.has(o.id)) await db.doc(c + "/" + o.id).delete();
      for (const o of src[c]) await db.doc(c + "/" + o.id).set(o);
    }
  }

  return { start, save, remove, loadExample, importAll, get mode() { return mode; } };
})();
