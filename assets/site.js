(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Nav state, progress bar, back-to-top, active section
  const nav = $(".nav"), bar = $(".progress"), top = $(".to-top");
  const links = $$(".nav ul a");
  const sections = links.map(a => $(a.getAttribute("href"))).filter(Boolean);
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle("scrolled", y > 10);
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    top.classList.toggle("show", y > 900);
    let cur = null;
    sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = s.id; });
    links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + cur));
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const menuBtn = $(".menu-btn"), menu = $(".nav ul");
  menuBtn.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  links.forEach(a => a.addEventListener("click", () => { menu.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }));

  // Typing roles
  const typed = $(".typed");
  const roles = ["Software Engineer", "AI / ML Engineer", "Data Scientist", "Full-Stack Developer"];
  if (typed) {
    if (reduce) typed.textContent = roles[0];
    else {
      let r = 0, i = 0, del = false;
      const tick = () => {
        const word = roles[r];
        i += del ? -1 : 1;
        typed.textContent = word.slice(0, i);
        let wait = del ? 45 : 85;
        if (!del && i === word.length) { del = true; wait = 1700; }
        else if (del && i === 0) { del = false; r = (r + 1) % roles.length; wait = 350; }
        setTimeout(tick, wait);
      };
      tick();
    }
  }

  // Reveal on scroll + count-up numbers
  const countUp = el => {
    const end = parseFloat(el.dataset.count), dec = (el.dataset.count.split(".")[1] || "").length;
    const suffix = el.dataset.suffix || "";
    if (reduce) { el.textContent = end.toFixed(dec) + suffix; return; }
    const t0 = performance.now(), dur = 1400;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * e).toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      $$("[data-count]", en.target).forEach(countUp);
      io.unobserve(en.target);
    });
  }, { threshold: 0.15 });
  $$(".reveal").forEach(el => io.observe(el));

  // Spotlight that follows the cursor on cards
  document.addEventListener("pointermove", e => {
    const c = e.target.closest && e.target.closest(".card");
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - r.left + "px");
    c.style.setProperty("--my", e.clientY - r.top + "px");
  });

  // Company logos: fall back to initials if an official logo can't load
  $$(".logo-box img").forEach(img => {
    const fail = () => {
      const box = img.parentElement;
      box.classList.add("dark");
      box.style.background = box.dataset.color || "#0E1730";
      box.innerHTML = `<span class="mono">${box.dataset.initials}</span>`;
    };
    const onErr = () => {
      if (img.dataset.alt && !img.dataset.tried) { img.dataset.tried = "1"; img.src = img.dataset.alt; return; }
      fail();
    };
    img.addEventListener("error", onErr);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) onErr();
  });
  const photo = $(".portrait .photo img");
  if (photo) photo.addEventListener("error", () => { photo.parentElement.textContent = "DS"; });

  // Project filters
  const fbtns = $$(".filters button"), projects = $$(".project");
  fbtns.forEach(b => b.addEventListener("click", () => {
    fbtns.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    const f = b.dataset.filter;
    projects.forEach(p => p.classList.toggle("hide", f !== "all" && !p.dataset.cat.split(" ").includes(f)));
  }));

  // Certificates
  const CERTS = [
    ["building-generative-ai-powered-applications-with-python", "Building Generative AI-Powered Applications with Python", "IBM · Coursera", "Feb 2025"],
    ["foundations-of-data-science", "Foundations of Data Science", "Google · Coursera", "Sep 2024"],
    ["ibm-python-for-data-science-ai-development", "Python for Data Science, AI & Development", "IBM · Coursera", "Apr 2024"],
    ["cs106a-standford", "Code in Place (CS106A)", "Stanford University", "Jun 2024"],
    ["accenture-north-america-completion-certificate", "Data Analytics & Visualization Job Simulation", "Accenture · Forage", "Jul 2024"],
    ["aspire-leaders-program", "Aspire Leaders Program", "Aspire Institute", "Aug 2024"],
    ["data-analysis-and-visualization", "Data Analysis and Visualization with Power BI", "Microsoft · Coursera", "Aug 2024"],
    ["data-modeling-in-power-bi", "Data Modeling in Power BI", "Microsoft · Coursera", "Jul 2024"],
    ["etl", "Extract, Transform and Load Data in Power BI", "Microsoft · Coursera", "Jun 2024"],
    ["harnessing-power-bi", "Harnessing the Power of Data with Power BI", "Microsoft · Coursera", "Apr 2024"],
    ["excel-certificate", "Preparing Data for Analysis with Microsoft Excel", "Microsoft · Coursera", "Mar 2024"],
    ["excel-guided-project", "Introduction to Data Analysis using Microsoft Excel", "Coursera Project Network", "Feb 2024"],
    ["distinction-letter-acm", "Distinction Letter, CodeHub Club", "ACM Student Chapter, CUI Wah", "Recognition"],
  ];
  const grid = $("#cert-grid");
  if (grid) {
    CERTS.forEach(([slug, title, issuer, date], i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "card cert reveal" + (i >= 8 ? " extra" : "");
      b.innerHTML = `<div class="cimg"><img src="assets/certs/${slug}-th.webp" alt="" loading="lazy" width="640" height="480"></div>
        <div class="cbody"><div class="issuer"></div><h3></h3><div class="date"></div></div>`;
      $(".issuer", b).textContent = issuer;
      $("h3", b).textContent = title;
      $(".date", b).textContent = date;
      b.setAttribute("aria-label", `View certificate: ${title}, ${issuer}`);
      b.addEventListener("click", () => openLb(slug, title, issuer, date, b));
      grid.append(b);
      io.observe(b);
    });
    const more = $("#cert-more");
    more.addEventListener("click", () => {
      const all = grid.classList.toggle("all");
      more.textContent = all ? "Show fewer" : `Show all ${CERTS.length} certificates`;
      $$(".cert.extra", grid).forEach(c => c.classList.add("in"));
    });
  }

  // Lightbox
  const lb = $(".lightbox"), lbImg = $(".lightbox img"), lbCap = $(".lightbox figcaption");
  let lastFocus = null;
  const openLb = (slug, title, issuer, date, from) => {
    lastFocus = from;
    lbImg.src = `assets/certs/${slug}.webp`;
    lbImg.alt = `${title} certificate`;
    lbCap.innerHTML = "";
    const b = document.createElement("b"); b.textContent = title;
    lbCap.append(b, document.createTextNode(` · ${issuer} · ${date}`));
    lb.classList.add("open");
    $(".lb-close").focus();
    document.body.style.overflow = "hidden";
  };
  const closeLb = () => { lb.classList.remove("open"); document.body.style.overflow = ""; lastFocus && lastFocus.focus(); };
  $(".lb-close").addEventListener("click", closeLb);
  lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && lb.classList.contains("open")) closeLb(); });

  // Case studies: zoomable gallery images and active table-of-contents link
  $$(".cs-content .gallery figure").forEach(fig => {
    const img = $("img", fig);
    fig.tabIndex = 0;
    fig.setAttribute("role", "button");
    fig.setAttribute("aria-label", "Enlarge: " + img.alt);
    const open = () => {
      lastFocus = fig;
      lbImg.src = img.src; lbImg.alt = img.alt;
      lbCap.textContent = ($("figcaption", fig) || {}).textContent || img.alt;
      lb.classList.add("open"); $(".lb-close").focus(); document.body.style.overflow = "hidden";
    };
    fig.addEventListener("click", open);
    fig.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
  const tocLinks = $$(".cs-toc a");
  if (tocLinks.length) {
    const secs = tocLinks.map(a => $(a.getAttribute("href")));
    const mark = () => {
      let cur = secs[0];
      secs.forEach(s => { if (s && s.getBoundingClientRect().top < innerHeight * 0.3) cur = s; });
      tocLinks.forEach((a, i) => a.classList.toggle("active", secs[i] === cur));
    };
    addEventListener("scroll", mark, { passive: true }); mark();
  }

  // Experience: expand extra bullets
  $$(".more-btn").forEach(btn => btn.addEventListener("click", () => {
    const list = $("#" + btn.getAttribute("aria-controls"));
    const open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", String(open));
    list.hidden = !open;
    btn.textContent = open ? "Show less" : "Show more";
  }));

  // Contact form: sends through FormSubmit; falls back to an email draft if it fails
  const form = $("#contact-form");
  if (form) form.addEventListener("submit", async e => {
    e.preventDefault();
    const out = $("#form-msg"), d = new FormData(form), btn = $("button[type=submit]", form);
    if (d.get("_honey")) return;
    const payload = {
      name: d.get("name"), email: d.get("email"), company: d.get("company") || "-",
      topic: d.get("topic"), message: d.get("message"),
      _subject: `Portfolio: ${d.get("topic")} from ${d.get("name")}`, _template: "table", _replyto: d.get("email")
    };
    out.textContent = "Sending…"; btn.disabled = true;
    try {
      const r = await fetch(form.action, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && String(j.success) !== "false") { form.reset(); out.textContent = "Message sent. I'll reply by email within a day or two."; }
      else throw new Error(j.message || "send failed");
    } catch {
      const body = encodeURIComponent(`${payload.message}\n\n${payload.name} (${payload.email})`);
      out.innerHTML = "";
      out.append("The message didn't send. ");
      const a = document.createElement("a"); a.href = `mailto:danialshah989@gmail.com?subject=${encodeURIComponent(payload._subject)}&body=${body}`; a.textContent = "Email me directly instead.";
      out.append(a);
    } finally { btn.disabled = false; }
  });

  $$("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));
})();
