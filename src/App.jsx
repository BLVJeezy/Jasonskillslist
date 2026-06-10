import React, { useState, useEffect, useCallback } from "react";

const LEVELS = ["Beginner", "Intermediate", "Expert", "Master"];
const LEVEL_COLORS = {
  Beginner: "#7dd3fc",
  Intermediate: "#fbbf24",
  Expert: "#fb923c",
  Master: "#f87171",
};
const CATEGORIES = ["Music", "Body & Fitness", "Languages", "Technology", "Business", "Other"];

const seedSkills = [
  { id: "s1", name: "Lyric Writing", cat: "Music", level: 3, focus: false, note: "" },
  { id: "s2", name: "Singing", cat: "Music", level: 3, focus: false, note: "" },
  { id: "s3", name: "Rapping", cat: "Music", level: 3, focus: false, note: "" },
  { id: "s4", name: "Audio Engineering", cat: "Music", level: 3, focus: false, note: "" },
  { id: "s5", name: "Strength", cat: "Body & Fitness", level: 3, focus: false, note: "" },
  { id: "s6", name: "Explosiveness", cat: "Body & Fitness", level: 2, focus: false, note: "Intermediate → Expert" },
  { id: "s7", name: "Cardio", cat: "Body & Fitness", level: 2, focus: false, note: "Intermediate → Expert" },
  { id: "s8", name: "Dutch", cat: "Languages", level: 3, focus: false, note: "Mother tongue · writing · translation" },
  { id: "s9", name: "English", cat: "Languages", level: 3, focus: false, note: "Fluent · writing · translation" },
  { id: "s10", name: "French", cat: "Languages", level: 3, focus: false, note: "Fluent · writing · translation" },
  { id: "s11", name: "AI Prompting", cat: "Technology", level: 3, focus: false, note: "Extracting answers out of AI" },
  { id: "s12", name: "Vibe Coding (Websites)", cat: "Technology", level: 3, focus: false, note: "" },
  { id: "s13", name: "Beat Production", cat: "Music", level: 1, focus: false, note: "Instrumentals" },
  { id: "s14", name: "Calisthenics", cat: "Body & Fitness", level: 1, focus: false, note: "" },
  { id: "s15", name: "Running", cat: "Body & Fitness", level: 1, focus: false, note: "Fast, room to improve" },
  { id: "s16", name: "Web Design", cat: "Technology", level: 1, focus: false, note: "" },
  { id: "s17", name: "Marketing", cat: "Business", level: 1, focus: false, note: "" },
  { id: "s18", name: "Sales", cat: "Business", level: 1, focus: false, note: "Beginner → Intermediate, leaning Intermediate" },
  { id: "s19", name: "SEO", cat: "Technology", level: 0, focus: true, note: "Search Engine Optimization" },
  { id: "s20", name: "Fighter", cat: "Body & Fitness", level: 1, focus: false, note: "" },
  { id: "s21", name: "Melee Weapons", cat: "Body & Fitness", level: 1, focus: false, note: "" },
];

const seedWishlist = [];

export default function SkillAtlas() {
  const [skills, setSkills] = useState(seedSkills);
  const [wishlist, setWishlist] = useState(seedWishlist);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState("all");
  const [levelFilter, setLevelFilter] = useState(null);
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [newSkill, setNewSkill] = useState({ name: "", cat: "Technology", level: 0, note: "" });
  const [newWish, setNewWish] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const raw = localStorage.getItem("skill-atlas-data");
        if (raw) {
          const d = JSON.parse(raw);
          let loadedSkills = d.skills || seedSkills;
          // merge in any new seed skills not yet saved
          seedSkills.forEach(seed => {
            if (!loadedSkills.some(s => s.name.toLowerCase() === seed.name.toLowerCase())) {
              loadedSkills = [...loadedSkills, seed];
            }
          });
          setSkills(loadedSkills);
          if (d.wishlist) setWishlist(d.wishlist);
        }
      } catch (e) { /* first run, keep seeds */ }
      setLoaded(true);
    })();
  }, []);

  const save = useCallback(async (s, w) => {
    try {
      localStorage.setItem("skill-atlas-data", JSON.stringify({ skills: s, wishlist: w }));
    } catch (e) { console.error("save failed", e); }
  }, []);

  const update = (s, w) => {
    setSkills(s); setWishlist(w);
    if (loaded) save(s, w);
  };

  const setLevel = (id, level) => update(skills.map(s => s.id === id ? { ...s, level } : s), wishlist);
  const toggleFocus = (id) => update(skills.map(s => s.id === id ? { ...s, focus: !s.focus } : s), wishlist);
  const removeSkill = (id) => update(skills.filter(s => s.id !== id), wishlist);
  const setNote = (id, note) => update(skills.map(s => s.id === id ? { ...s, note } : s), wishlist);

  const addSkill = () => {
    if (!newSkill.name.trim()) return;
    const s = { ...newSkill, id: "s" + Date.now(), focus: false };
    update([...skills, s], wishlist);
    setNewSkill({ name: "", cat: "Technology", level: 0, note: "" });
    setAdding(false);
  };

  const addWish = () => {
    if (!newWish.trim()) return;
    update(skills, [...wishlist, { id: "w" + Date.now(), name: newWish.trim() }]);
    setNewWish("");
  };

  const promoteWish = (w) => {
    update([...skills, { id: "s" + Date.now(), name: w.name, cat: "Other", level: 0, focus: true, note: "" }],
      wishlist.filter(x => x.id !== w.id));
  };

  const focusSkills = skills.filter(s => s.focus);
  const counts = LEVELS.map((_, i) => skills.filter(s => s.level === i).length);

  const baseVisible = tab === "all" ? skills : tab === "focus" ? focusSkills : skills.filter(s => s.cat === tab);
  const visible = levelFilter === null ? baseVisible : baseVisible.filter(s => s.level === levelFilter);
  const cats = CATEGORIES.filter(c => skills.some(s => s.cat === c));

  return (
    <div style={{ minHeight: "100vh", background: "#0c0e13", color: "#e7e9ee", fontFamily: "'Georgia', serif" }}>
      <style>{`
        .sans { font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; }
        .seg { transition: all .25s ease; cursor: pointer; }
        .seg:hover { transform: scaleY(1.25); }
        .card { background: #14171f; border: 1px solid #232733; border-radius: 14px; transition: border-color .2s; }
        .card:hover { border-color: #3a4154; }
        button { cursor: pointer; }
        input, select, textarea { background:#0c0e13; border:1px solid #2c3242; color:#e7e9ee; border-radius:8px; padding:8px 10px; font-size:14px; outline:none; }
        input:focus, textarea:focus { border-color:#fbbf24; }
        .tab { padding:6px 14px; border-radius:999px; border:1px solid #2c3242; background:transparent; color:#9aa3b5; font-size:13px; }
        .tab.active { background:#e7e9ee; color:#0c0e13; border-color:#e7e9ee; font-weight:600; }
        .h1 { font-size:42px; }
        .skill-row { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
        .meter { display:flex; flex-direction:column; gap:5px; min-width:170px; }
        @media (max-width: 560px) {
          .h1 { font-size:28px; }
          .wrap { padding: 24px 14px 70px !important; }
          .skill-row { flex-direction:row !important; flex-wrap:wrap; gap:8px !important; }
          .card { padding: 10px 12px !important; }
          .card .skill-name { font-size:15px !important; }
          .card .note { font-size:11px !important; }
          .meter { min-width:0; width:100%; flex-direction:row !important; align-items:center; gap:8px !important; }
          .meter > div:first-child { flex:1; }
          .meter .seg { height:10px !important; }
          .meter .lvl-label { font-size:11px !important; min-width:88px; text-align:right; }
          .actions { margin-left:auto; }
          .actions button { padding:4px 8px !important; font-size:12px !important; }
          .filters > div { max-width:none !important; }
        }
        .filter-select { border:1px solid #2c3242; background-color:#14171f; }
        .filter-select:focus { border-color:#fbbf24; }
      `}</style>

      <div className="wrap" style={{ maxWidth: 880, margin: "0 auto", padding: "40px 20px 80px" }}>
        {/* Header */}
        <div style={{ marginBottom: 36 }}>
          <div className="sans" style={{ fontSize: 12, letterSpacing: 3, color: "#fbbf24", textTransform: "uppercase", marginBottom: 8 }}>Skill Atlas</div>
          <h1 className="h1" style={{ margin: 0, fontWeight: 400, lineHeight: 1.1 }}>Jason — the full picture.</h1>
          <p className="sans" style={{ color: "#9aa3b5", fontSize: 14, marginTop: 10 }}>
            {skills.length} skills tracked · {focusSkills.length} in focus · {wishlist.length} on the wishlist
          </p>
          {/* Level distribution strip */}
          <div style={{ display: "flex", gap: 6, marginTop: 18 }}>
            {LEVELS.map((lv, i) => (
              <div key={lv} style={{ flex: Math.max(counts[i], 0.4) }}>
                <div style={{ height: 8, borderRadius: 4, background: LEVEL_COLORS[lv], opacity: counts[i] ? 1 : 0.15 }} />
                <div className="sans" style={{ fontSize: 11, color: "#9aa3b5", marginTop: 5 }}>{lv} · {counts[i]}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="sans filters" style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 24 }}>
          <div style={{ flex: "1 1 180px", maxWidth: 260 }}>
            <label style={{ display: "block", fontSize: 11, color: "#6b7387", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 5 }}>Categorie</label>
            <select className="filter-select" value={tab} onChange={e => setTab(e.target.value)}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 10, fontSize: 14, appearance: "none", WebkitAppearance: "none", backgroundImage: "url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%228%22><path d=%22M1 1l5 5 5-5%22 stroke=%22%239aa3b5%22 stroke-width=%222%22 fill=%22none%22/></svg>')", backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center" }}>
              <option value="all">Alle categorieën</option>
              <option value="focus">🎯 Focus ({focusSkills.length})</option>
              {cats.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ flex: "1 1 180px", maxWidth: 260 }}>
            <label style={{ display: "block", fontSize: 11, color: "#6b7387", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 5 }}>Niveau</label>
            <select className="filter-select" value={levelFilter === null ? "all" : levelFilter}
              onChange={e => setLevelFilter(e.target.value === "all" ? null : +e.target.value)}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 10, fontSize: 14, appearance: "none", WebkitAppearance: "none", backgroundImage: "url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%228%22><path d=%22M1 1l5 5 5-5%22 stroke=%22%239aa3b5%22 stroke-width=%222%22 fill=%22none%22/></svg>')", backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center" }}>
              <option value="all">Alle niveaus</option>
              {LEVELS.map((lv, i) => <option key={lv} value={i}>{lv}</option>)}
            </select>
          </div>
        </div>

        {/* Skill cards */}
        <div style={{ display: "grid", gap: 12 }}>
          {visible.map(s => (
            <div key={s.id} className="card" style={{ padding: "16px 18px" }}>
              <div className="skill-row">
                <div style={{ flex: "1 1 200px" }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
                    <span className="skill-name" style={{ fontSize: 19 }}>{s.name}</span>
                    <span className="sans" style={{ fontSize: 11, color: "#6b7387", textTransform: "uppercase", letterSpacing: 1.5 }}>{s.cat}</span>
                  </div>
                  {s.note && <div className="sans note" style={{ fontSize: 12.5, color: "#9aa3b5", marginTop: 3 }}>{s.note}</div>}
                </div>

                {/* 4-segment level meter */}
                <div className="meter">
                  <div style={{ display: "flex", gap: 4 }}>
                    {LEVELS.map((lv, i) => (
                      <div key={lv} className="seg" title={lv} onClick={() => setLevel(s.id, i)}
                        style={{
                          height: 12, flex: 1, borderRadius: 3,
                          background: i <= s.level ? LEVEL_COLORS[LEVELS[s.level]] : "#232733",
                        }} />
                    ))}
                  </div>
                  <div className="sans lvl-label" style={{ fontSize: 12, color: LEVEL_COLORS[LEVELS[s.level]], fontWeight: 600 }}>
                    {LEVELS[s.level]}
                  </div>
                </div>

                <div className="sans actions" style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => toggleFocus(s.id)} title="Toggle current focus"
                    style={{ background: s.focus ? "#fbbf2422" : "transparent", border: `1px solid ${s.focus ? "#fbbf24" : "#2c3242"}`, borderRadius: 8, padding: "6px 10px", color: s.focus ? "#fbbf24" : "#9aa3b5", fontSize: 13 }}>
                    🎯
                  </button>
                  <button onClick={() => setEditing(editing === s.id ? null : s.id)}
                    style={{ background: "transparent", border: "1px solid #2c3242", borderRadius: 8, padding: "6px 10px", color: "#9aa3b5", fontSize: 13 }}>✎</button>
                  <button onClick={() => removeSkill(s.id)}
                    style={{ background: "transparent", border: "1px solid #2c3242", borderRadius: 8, padding: "6px 10px", color: "#6b7387", fontSize: 13 }}>✕</button>
                </div>
              </div>

              {editing === s.id && (
                <div className="sans" style={{ marginTop: 12 }}>
                  <textarea rows={2} style={{ width: "100%", boxSizing: "border-box" }} placeholder="Notes, resources, goals for this skill…"
                    value={s.note} onChange={e => setNote(s.id, e.target.value)} />
                </div>
              )}
            </div>
          ))}
          {visible.length === 0 && (
            <div className="sans" style={{ color: "#6b7387", padding: 30, textAlign: "center" }}>
              Nothing here yet. Mark skills with 🎯 to add them to your focus.
            </div>
          )}
        </div>

        {/* Add skill */}
        <div className="sans" style={{ marginTop: 18 }}>
          {!adding ? (
            <button onClick={() => setAdding(true)}
              style={{ width: "100%", padding: 14, border: "1px dashed #2c3242", borderRadius: 14, background: "transparent", color: "#9aa3b5", fontSize: 14 }}>
              + Add a skill
            </button>
          ) : (
            <div className="card" style={{ padding: 16, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <input style={{ flex: "1 1 160px" }} autoFocus placeholder="Skill name" value={newSkill.name}
                onChange={e => setNewSkill({ ...newSkill, name: e.target.value })}
                onKeyDown={e => e.key === "Enter" && addSkill()} />
              <select value={newSkill.cat} onChange={e => setNewSkill({ ...newSkill, cat: e.target.value })}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              <select value={newSkill.level} onChange={e => setNewSkill({ ...newSkill, level: +e.target.value })}>
                {LEVELS.map((l, i) => <option key={l} value={i}>{l}</option>)}
              </select>
              <button onClick={addSkill} style={{ background: "#fbbf24", color: "#0c0e13", border: "none", borderRadius: 8, padding: "9px 16px", fontWeight: 700 }}>Add</button>
              <button onClick={() => setAdding(false)} style={{ background: "transparent", border: "1px solid #2c3242", borderRadius: 8, padding: "9px 12px", color: "#9aa3b5" }}>Cancel</button>
            </div>
          )}
        </div>

        {/* Wishlist */}
        <div style={{ marginTop: 48 }}>
          <h2 style={{ fontSize: 24, fontWeight: 400, marginBottom: 4 }}>Future skills</h2>
          <p className="sans" style={{ color: "#9aa3b5", fontSize: 13, marginTop: 0 }}>Things you want to learn. Press ↑ to start learning one — it moves into your skills as a Beginner with focus on.</p>
          <div className="sans" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
            {wishlist.map(w => (
              <div key={w.id} style={{ display: "flex", alignItems: "center", gap: 8, background: "#14171f", border: "1px solid #232733", borderRadius: 999, padding: "8px 8px 8px 16px", fontSize: 14 }}>
                {w.name}
                <button onClick={() => promoteWish(w)} title="Start learning"
                  style={{ background: "#7dd3fc22", border: "1px solid #7dd3fc", color: "#7dd3fc", borderRadius: 999, padding: "3px 9px", fontSize: 12 }}>↑</button>
                <button onClick={() => update(skills, wishlist.filter(x => x.id !== w.id))}
                  style={{ background: "transparent", border: "none", color: "#6b7387", fontSize: 13 }}>✕</button>
              </div>
            ))}
            <div style={{ display: "flex", gap: 6 }}>
              <input placeholder="e.g. Paid ads, Stripe, Spanish…" value={newWish}
                onChange={e => setNewWish(e.target.value)} onKeyDown={e => e.key === "Enter" && addWish()} />
              <button onClick={addWish} style={{ background: "transparent", border: "1px solid #2c3242", borderRadius: 8, padding: "8px 14px", color: "#e7e9ee" }}>+ Add</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
