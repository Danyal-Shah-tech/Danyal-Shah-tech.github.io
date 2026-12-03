// Theme toggle (remembers choice when storage is available)
(function () {
  const root = document.documentElement;
  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) {}
  if (saved) root.dataset.theme = saved;
  document.querySelectorAll("[data-theme-toggle]").forEach(btn => {
    btn.addEventListener("click", () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      root.dataset.theme = next;
      btn.setAttribute("aria-label", next === "light" ? "Switch to dark theme" : "Switch to light theme");
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  });
})();

// Accessible tab groups: [role=tablist] with buttons controlling panels
function tabs(listSel, onSelect) {
  const list = document.querySelector(listSel);
  if (!list) return;
  const btns = [...list.querySelectorAll("[role=tab]")];
  const select = b => {
    btns.forEach(x => { x.setAttribute("aria-selected", String(x === b)); x.tabIndex = x === b ? 0 : -1; });
    onSelect(b.dataset.key);
  };
  btns.forEach((b, i) => {
    b.addEventListener("click", () => select(b));
    b.addEventListener("keydown", e => {
      const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"];
      if (!keys.includes(e.key)) return;
      e.preventDefault();
      const step = (e.key === "ArrowRight" || e.key === "ArrowDown") ? 1 : -1;
      const n = btns[(i + step + btns.length) % btns.length];
      n.focus(); select(n);
    });
  });
  select(btns.find(b => b.getAttribute("aria-selected") === "true") || btns[0]);
}

// Research demo — illustrative highlights only, not real model output
const MSG = {
  en: [["Congratulations", 1], "! You have ", ["won", 0], " a ", ["free", 1], " prize. ", ["Claim", 0], " it now before it expires."],
  ru: [["Mubarak", 0], " ho! Aap ne ", ["muft", 0], " ", ["inaam", 1], " jeeta hai. Abhi ", ["claim", 1], " karein, warna ", ["khatam", 1], " ho jaye ga."],
  mx: [["Congrats", 0], "! Aap ne ", ["free", 0], " prize ", ["jeeta", 1], " hai. Abhi claim karo, ", ["offer", 1], " ", ["expire", 0], " ho rahi hai."]
};
const msgEl = document.getElementById("msg");
if (msgEl) tabs("#demo-tabs", k => {
  msgEl.textContent = "";
  MSG[k].forEach(p => {
    if (typeof p === "string") { msgEl.append(p); return; }
    const m = document.createElement("mark");
    m.textContent = p[0];
    if (!p[1]) m.className = "lo";
    msgEl.append(m);
  });
});

// Toolkit
const TK = {
  ml: { t: "Machine learning and NLP", d: "Building and evaluating models, with a focus on how reliable their predictions and explanations are.",
        x: ["Python", "scikit-learn", "pandas", "NumPy", "Hugging Face Transformers", "Sentence-Transformers", "LIME", "Word2Vec / BERT embeddings"] },
  llm: { t: "LLMs and retrieval", d: "Applying language models to real documents and checking where they break.",
        x: ["Gemini API", "FAISS", "MiniLM embeddings", "BART summarisation", "Prompt design", "LLM coding agents", "Streamlit"] },
  sw: { t: "Production software", d: "Shipping features in a large codebase with a distributed team.",
        x: ["C++", "TypeScript", "Vue 3", "Protocol Buffers", "CMake", "Constraint solver (DCM)", "GitLab CI", "Code review"] },
  app: { t: "Web and mobile apps", d: "End-to-end apps, from requirements and UML to testing.",
        x: ["React", "Flutter", "Dart", "Firebase", "REST APIs", "Requirements & UML", "System testing"] },
  data: { t: "Data and analysis", d: "Cleaning, exploring and explaining data for decisions.",
        x: ["SQL", "Power BI", "Jupyter", "EDA", "RFM segmentation", "Time-series analysis"] }
};
const tkPanel = document.getElementById("tk-panel");
if (tkPanel) tabs("#tk-tabs", k => {
  const v = TK[k];
  tkPanel.innerHTML = "";
  const h = document.createElement("h3"); h.textContent = v.t;
  const p = document.createElement("p"); p.textContent = v.d;
  const ul = document.createElement("ul"); ul.className = "tags";
  v.x.forEach(s => { const li = document.createElement("li"); li.textContent = s; ul.append(li); });
  tkPanel.append(h, p, ul);
});

// Contact form: Formspree when configured, email draft otherwise
const form = document.getElementById("contact-form");
if (form) form.addEventListener("submit", async e => {
  e.preventDefault();
  const out = document.getElementById("form-msg");
  const data = new FormData(form);
  if (form.action.includes("YOUR_FORM_ID")) {
    const body = encodeURIComponent(`${data.get("message")}\n\n${data.get("name")} (${data.get("email")})`);
    location.href = `mailto:danialshah989@gmail.com?subject=${encodeURIComponent("Portfolio enquiry from " + data.get("name"))}&body=${body}`;
    out.textContent = "Your email app should open with the message ready to send.";
    return;
  }
  out.textContent = "Sending…";
  try {
    const r = await fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } });
    if (r.ok) { form.reset(); out.textContent = "Message sent. I'll reply by email."; }
    else out.textContent = "The message didn't send. Email me at danialshah989@gmail.com instead.";
  } catch (err) { out.textContent = "The message didn't send. Check your connection or email danialshah989@gmail.com."; }
});

document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
