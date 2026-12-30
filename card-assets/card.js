/* Digital business card — interactions.
   Edit PROFILE to change what the card, the QR codes and the saved contact contain. */
(() => {
  "use strict";

  const PROFILE = {
    givenName: "Muhammed Amjad",
    familyName: "Abdushakkoor",
    fullName: "Muhammed Amjad Abdushakkoor",
    email: "amjadshukkoor@gmail.com",
    linkedin: "https://www.linkedin.com/in/muhammed-amjad-ma5",
    linkedinLabel: "linkedin.com/in/muhammed-amjad-ma5",
    github: "https://github.com/Amjad-MA5",
    city: "Darmstadt",
    timeZone: "Europe/Berlin",
    photo: "card-assets/contact-photo.jpg",
    logo: "HD_logo_gold_V2.png",
  };

  const I18N = {
    en: {
      "aria.portfolio": "Open the full portfolio",
      "aria.stage": "Business card",
      "aria.card": "Business card for Muhammed Amjad Abdushakkoor. Press Enter to flip.",
      "aria.tags": "Focus areas",
      "aria.modes": "What the QR code opens",
      "lang.switch": "Switch language to German",
      "top.portfolio": "Full portfolio",
      "top.share": "Share",
      "greet.morning": "Good morning",
      "greet.afternoon": "Good afternoon",
      "greet.evening": "Good evening",
      "greet.plain": "{greet}, nice to meet you.",
      "greet.to": "Hi {to}, great to meet you.",
      "greet.toAt": "Hi {to}, great meeting you at {at}.",
      "greet.at": "Great meeting you at {at}.",
      "front.status": "Open to roles",
      "front.title": "AI & Software Engineer",
      "front.for": "for {to}",
      "front.edu": "M.Sc. AI & ML · TU Darmstadt",
      "tag.agentic": "Agentic AI",
      "tag.graphs": "Knowledge graphs",
      "tag.fullstack": "Full-stack",
      "hint": "Tap to flip · drag to spin",
      "tilt": "Tilt to shine",
      "modes.label": "QR opens",
      "mode.contact": "Contact",
      "mode.card": "This card",
      "qr.linkedin.kicker": "Scan to connect",
      "qr.linkedin.title": "LinkedIn",
      "qr.contact.kicker": "Scan to save my contact",
      "qr.contact.title": "Contact card",
      "qr.contact.caption": "vCard · works without internet",
      "qr.card.kicker": "Scan to open this card",
      "qr.card.title": "This card",
      "qr.aria": "QR code that opens {target}",
      "intro.eyebrow": "Digital business card",
      "intro.title1": "Let’s stay",
      "intro.title2": "in touch.",
      "intro.lead": "I’ve built AI for power grids, CNC machines and drone surveys. Save my contact below or add me on LinkedIn.",
      "act.save": "Save contact",
      "act.saveSub": "Adds me to your phone",
      "act.saveSubMet": "With a note: met {phrase}",
      "act.linkedinSub": "Connect with me",
      "act.email": "Say hello",
      "act.emailSub": "Opens your email",
      "act.present": "Show QR",
      "act.presentSub": "Full screen, for scanning",
      "act.share": "Share card",
      "act.shareSub": "Pass it to someone",
      "met.title": "Where did we meet?",
      "met.sub": "Pick one so future-you remembers me. It’s added as a note when you save my contact.",
      "met.fair": "Career fair",
      "met.conf": "Conference",
      "met.campus": "On campus",
      "met.other": "Somewhere else…",
      "met.customLabel": "Where did we meet?",
      "met.placeholder": "e.g. PyData Frankfurt",
      "phrase.tedx": "at TEDx",
      "phrase.fair": "at a career fair",
      "phrase.conf": "at a conference",
      "phrase.meetup": "at a meetup",
      "phrase.campus": "on campus",
      "phrase.online": "online",
      "phrase.other": "at {place}",
      "brief.title": "The 20-second version",
      "brief.nowLabel": "Now",
      "brief.now": "Software engineering at ABB. Before that, my Master’s thesis there: LLM agents that answer engineers’ questions from a knowledge graph.",
      "brief.proofLabel": "Highlights",
      "brief.proof": "1st place at two hackathons in 2026 (Microsoft and CTRL Construction), and a product-passport framework now used at ABB.",
      "brief.nextLabel": "Looking for",
      "brief.next": "Full-time roles in AI, ML or software engineering, from April 2027.",
      "link.portfolio": "Portfolio",
      "link.resume": "Résumé",
      "clock": "{time} in Darmstadt",
      "clock.same": "{time} in Darmstadt · same as you",
      "install": "Add to home screen",
      "close": "Close",
      "present.tip": "Tip: turn your brightness up for a faster scan.",
      "present.awake": "Your screen stays on while this is open.",
      "sheet.eyebrow": "Share",
      "sheet.title": "Pass the card on",
      "sheet.copy": "Copy",
      "sheet.copied": "Copied ✓",
      "sheet.native": "Share via…",
      "sheet.personalTitle": "Make it personal",
      "sheet.personalSub": "Add their name and where you met. The card will greet them when they open it.",
      "sheet.to": "Their name",
      "sheet.at": "Where you met",
      "sheet.preview": "They’ll see",
      "sheet.sharePersonal": "Share personal link",
      "share.title": "Muhammed Amjad | Digital card",
      "share.text": "Here’s my digital business card:",
      "share.textPersonal": "Hi {to}! Here’s my digital business card:",
      "toast.copied": "Link copied",
      "toast.saved": "Contact downloaded. Open it to add me.",
      "toast.spin": "Whoa, that’s a lot of spin ✳",
      "toast.spinMany": "You clearly like this card. Say hello? ✳",
      "email.subjectMet": "Great meeting you {phrase}",
      "email.subject": "Hello from your digital card",
      "email.bodyMet": "Hi Amjad,\n\nWe met {phrase} on {date}.\n\n",
      "email.body": "Hi Amjad,\n\nI came across your digital card and wanted to say hello.\n\n",
      "vcard.title": "AI & Software Engineer",
      "vcard.about": "AI & software engineer: agentic LLM systems, RAG, knowledge graphs.",
      "vcard.met": "Met {phrase} · {date}.",
      "vcard.country": "Germany",
    },
    de: {
      "aria.portfolio": "Zum vollständigen Portfolio",
      "aria.stage": "Visitenkarte",
      "aria.card": "Visitenkarte von Muhammed Amjad Abdushakkoor. Mit Enter umdrehen.",
      "aria.tags": "Schwerpunkte",
      "aria.modes": "Was der QR-Code öffnet",
      "lang.switch": "Sprache auf Englisch umstellen",
      "top.portfolio": "Zum Portfolio",
      "top.share": "Teilen",
      "greet.morning": "Guten Morgen",
      "greet.afternoon": "Guten Tag",
      "greet.evening": "Guten Abend",
      "greet.plain": "{greet}, schön, dich kennenzulernen.",
      "greet.to": "Hallo {to}, schön, dich kennenzulernen.",
      "greet.toAt": "Hallo {to}, schön, dass wir uns bei {at} kennengelernt haben.",
      "greet.at": "Schön, dass wir uns bei {at} kennengelernt haben.",
      "front.status": "Offen für Jobs",
      "front.title": "KI- & Softwareentwickler",
      "front.for": "für {to}",
      "front.edu": "M.Sc. KI & ML · TU Darmstadt",
      "tag.agentic": "Agentische KI",
      "tag.graphs": "Wissensgraphen",
      "tag.fullstack": "Full-Stack",
      "hint": "Tippen zum Umdrehen · ziehen zum Drehen",
      "tilt": "Neigen & glänzen",
      "modes.label": "QR öffnet",
      "mode.contact": "Kontakt",
      "mode.card": "Diese Karte",
      "qr.linkedin.kicker": "Scannen & vernetzen",
      "qr.linkedin.title": "LinkedIn",
      "qr.contact.kicker": "Scannen & Kontakt speichern",
      "qr.contact.title": "Kontaktkarte",
      "qr.contact.caption": "vCard · funktioniert ohne Internet",
      "qr.card.kicker": "Scannen & Karte öffnen",
      "qr.card.title": "Diese Karte",
      "qr.aria": "QR-Code, der {target} öffnet",
      "intro.eyebrow": "Digitale Visitenkarte",
      "intro.title1": "Bleiben wir",
      "intro.title2": "in Kontakt.",
      "intro.lead": "Ich habe KI für Stromnetze, CNC-Maschinen und Drohnenbilder gebaut. Speichere unten meinen Kontakt oder vernetze dich mit mir auf LinkedIn.",
      "act.save": "Kontakt speichern",
      "act.saveSub": "Direkt in dein Adressbuch",
      "act.saveSubMet": "Mit Notiz: kennengelernt {phrase}",
      "act.linkedinSub": "Vernetze dich mit mir",
      "act.email": "Sag Hallo",
      "act.emailSub": "Öffnet dein E-Mail-Programm",
      "act.present": "QR zeigen",
      "act.presentSub": "Vollbild zum Scannen",
      "act.share": "Karte teilen",
      "act.shareSub": "An jemanden weitergeben",
      "met.title": "Wo haben wir uns kennengelernt?",
      "met.sub": "Wähle etwas aus, damit du dich später an mich erinnerst. Es wird beim Speichern als Notiz hinzugefügt.",
      "met.fair": "Jobmesse",
      "met.conf": "Konferenz",
      "met.campus": "Auf dem Campus",
      "met.other": "Woanders …",
      "met.customLabel": "Wo haben wir uns kennengelernt?",
      "met.placeholder": "z. B. PyData Frankfurt",
      "phrase.tedx": "bei TEDx",
      "phrase.fair": "auf einer Jobmesse",
      "phrase.conf": "auf einer Konferenz",
      "phrase.meetup": "bei einem Meetup",
      "phrase.campus": "auf dem Campus",
      "phrase.online": "online",
      "phrase.other": "bei {place}",
      "brief.title": "Die 20-Sekunden-Version",
      "brief.nowLabel": "Aktuell",
      "brief.now": "Softwareentwicklung bei ABB. Davor habe ich dort meine Masterarbeit über LLM-Agenten geschrieben, die Fachfragen anhand eines Wissensgraphen beantworten.",
      "brief.proofLabel": "Highlights",
      "brief.proof": "1. Platz bei zwei Hackathons 2026 (Microsoft und CTRL Construction) und ein Produktpass-Framework, das heute bei ABB im Einsatz ist.",
      "brief.nextLabel": "Gesucht",
      "brief.next": "Vollzeitstellen in KI, Machine Learning oder Softwareentwicklung, ab April 2027.",
      "link.portfolio": "Portfolio",
      "link.resume": "Lebenslauf",
      "clock": "{time} Uhr in Darmstadt",
      "clock.same": "{time} Uhr in Darmstadt · wie bei dir",
      "install": "Zum Home-Bildschirm",
      "close": "Schließen",
      "present.tip": "Tipp: Helligkeit hochdrehen, dann klappt das Scannen schneller.",
      "present.awake": "Der Bildschirm bleibt an, solange das hier offen ist.",
      "sheet.eyebrow": "Teilen",
      "sheet.title": "Gib die Karte weiter",
      "sheet.copy": "Kopieren",
      "sheet.copied": "Kopiert ✓",
      "sheet.native": "Teilen über …",
      "sheet.personalTitle": "Persönlich machen",
      "sheet.personalSub": "Füge Name und Ort eures Treffens hinzu. Die Karte begrüßt die Person dann persönlich.",
      "sheet.to": "Name",
      "sheet.at": "Wo ihr euch getroffen habt",
      "sheet.preview": "Angezeigt wird",
      "sheet.sharePersonal": "Persönlichen Link teilen",
      "share.title": "Muhammed Amjad | Digitale Visitenkarte",
      "share.text": "Hier ist meine digitale Visitenkarte:",
      "share.textPersonal": "Hallo {to}! Hier ist meine digitale Visitenkarte:",
      "toast.copied": "Link kopiert",
      "toast.saved": "Kontakt heruntergeladen. Öffne die Datei, um mich zu speichern.",
      "toast.spin": "Wow, ganz schön viel Schwung ✳",
      "toast.spinMany": "Die Karte gefällt dir offenbar. Sag doch Hallo? ✳",
      "email.subjectMet": "Schön, dich {phrase} kennengelernt zu haben",
      "email.subject": "Hallo über deine digitale Visitenkarte",
      "email.bodyMet": "Hallo Amjad,\n\nwir haben uns am {date} {phrase} kennengelernt.\n\n",
      "email.body": "Hallo Amjad,\n\nich bin auf deine digitale Visitenkarte gestoßen und wollte Hallo sagen.\n\n",
      "vcard.title": "KI- & Softwareentwickler",
      "vcard.about": "KI- & Softwareentwickler: agentische LLM-Systeme, RAG, Wissensgraphen.",
      "vcard.met": "Kennengelernt {phrase} · {date}.",
      "vcard.country": "Deutschland",
    },
  };

  // ---------- Helpers ----------
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const store = {
    get(key) {
      try { return window.localStorage.getItem(`amjad-card:${key}`); } catch { return null; }
    },
    set(key, value) {
      try {
        if (value == null) window.localStorage.removeItem(`amjad-card:${key}`);
        else window.localStorage.setItem(`amjad-card:${key}`, value);
      } catch { /* storage unavailable: fine */ }
    },
  };
  const tidy = (value, max = 40) => (value || "").replace(/\s+/g, " ").trim().slice(0, max);

  const params = new URLSearchParams(window.location.search);
  const visitor = { to: tidy(params.get("to"), 32), at: tidy(params.get("at")) };
  const pageUrl = window.location.href.split(/[?#]/)[0];
  const portfolioUrl = new URL("./", pageUrl).href;
  const prettyUrl = (url) => url.replace(/^[a-z]+:\/\/(www\.)?/i, "").replace(/\/$/, "");

  let lang = store.get("lang");
  if (!I18N[lang]) lang = (navigator.language || "en").toLowerCase().startsWith("de") ? "de" : "en";
  const t = (key, vars = {}) => {
    const template = I18N[lang][key] ?? I18N.en[key] ?? key;
    return template.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
  };
  const formatDate = () => new Intl.DateTimeFormat(lang === "de" ? "de-DE" : "en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date());

  // ---------- Elements ----------
  const card = $(".card");
  const inner = $(".card-inner");
  const front = $(".front");
  const back = $(".back");
  const shadow = $(".card-shadow");
  const hint = $(".card-hint");
  const tiltButton = $(".tilt-button");
  const langToggle = $(".lang-toggle");
  const saveLink = $("[data-action='save']");
  const saveNote = $("[data-save-note]");
  const emailLink = $("[data-action='email']");
  const metInputWrap = $(".met-custom");
  const metInput = $(".met-custom input");
  const presentDialog = $(".present");
  const sheet = $(".sheet");
  const toastEl = $(".toast");

  // ---------- Toast & sparks ----------
  let toastTimer;
  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
  }

  function burst(origin) {
    if (reduceMotion || !origin || !Element.prototype.animate) return;
    const rect = origin.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const colors = ["#e6bd55", "#e8937a", "#f4ece3"];
    for (let i = 0; i < 18; i += 1) {
      const particle = document.createElement("span");
      particle.className = "spark-particle";
      particle.textContent = i % 3 === 0 ? "✳" : "•";
      particle.style.color = colors[i % colors.length];
      document.body.append(particle);
      const angle = (i / 18) * Math.PI * 2 + Math.random() * 0.35;
      const distance = 46 + Math.random() * 64;
      particle
        .animate(
          [
            { transform: `translate(${x}px, ${y}px) scale(.3)`, opacity: 1 },
            { transform: `translate(${x + Math.cos(angle) * distance}px, ${y + Math.sin(angle) * distance}px) scale(1) rotate(${Math.round(Math.random() * 240)}deg)`, opacity: 0 },
          ],
          { duration: 650 + Math.random() * 350, easing: "cubic-bezier(.2, .7, .2, 1)" },
        )
        .addEventListener("finish", () => particle.remove());
    }
  }

  // ---------- Where we met ----------
  const met = { key: null, custom: "" };
  const MET_KEYS = ["tedx", "fair", "conf", "meetup", "campus", "online", "other"];

  function metPhrase() {
    if (!met.key) return "";
    if (met.key === "other") return met.custom ? t("phrase.other", { place: met.custom }) : "";
    return t(`phrase.${met.key}`);
  }

  function initMet() {
    if (visitor.at) {
      met.key = "other";
      met.custom = visitor.at;
      return;
    }
    try {
      const saved = JSON.parse(store.get("met") || "null");
      if (saved && MET_KEYS.includes(saved.key)) {
        met.key = saved.key;
        met.custom = tidy(saved.custom);
      }
    } catch { /* ignore */ }
  }

  function renderMet() {
    $$("[data-met]").forEach((chip) => chip.setAttribute("aria-pressed", String(chip.dataset.met === met.key)));
    metInputWrap.hidden = met.key !== "other";
    if (metInput.value !== met.custom) metInput.value = met.custom;
    const phrase = metPhrase();
    saveNote.textContent = phrase ? t("act.saveSubMet", { phrase }) : t("act.saveSub");
    saveNote.classList.toggle("has-note", Boolean(phrase));
    const subject = phrase ? t("email.subjectMet", { phrase }) : t("email.subject");
    const body = phrase ? t("email.bodyMet", { phrase, date: formatDate() }) : t("email.body");
    emailLink.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function setMet(key, custom = met.custom) {
    met.key = key;
    met.custom = tidy(custom);
    store.set("met", met.key ? JSON.stringify(met) : null);
    renderMet();
    if (qrMode === "contact") refreshQr(true);
  }

  $$("[data-met]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.dataset.met;
      if (met.key === key) {
        setMet(null, "");
        return;
      }
      setMet(key, key === "other" ? met.custom : "");
      if (key === "other") metInput.focus();
    });
  });
  metInput.addEventListener("input", () => setMet("other", metInput.value));
  metInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") metInput.blur();
  });

  // ---------- vCard ----------
  let photoBase64 = "";
  const escapeVCard = (value) => String(value).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
  const fold = (line) => {
    const chars = Array.from(line); // code points, so emoji are never split
    if (chars.length <= 75) return line;
    const parts = [chars.slice(0, 75).join("")];
    for (let i = 75; i < chars.length; i += 74) parts.push(` ${chars.slice(i, i + 74).join("")}`);
    return parts.join("\r\n");
  };

  // compact: the smallest valid vCard, for the "Contact" QR code (fewer bytes = an easier scan).
  function buildVCard({ compact = false } = {}) {
    const phrase = metPhrase();
    const note = [phrase ? t("vcard.met", { phrase, date: formatDate() }) : "", compact ? "" : t("vcard.about")].filter(Boolean).join(" ");
    const lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${escapeVCard(PROFILE.familyName)};${escapeVCard(PROFILE.givenName)}${compact ? "" : ";;;"}`,
      `FN:${escapeVCard(PROFILE.fullName)}`,
      `TITLE:${escapeVCard(t("vcard.title"))}`,
      `EMAIL${compact ? "" : ";TYPE=INTERNET"}:${PROFILE.email}`,
    ];
    if (compact) {
      lines.push(`URL:${PROFILE.linkedin}`);
      if (note) lines.push(`NOTE:${escapeVCard(note)}`);
      lines.push("END:VCARD");
      return lines.join("\n");
    } else {
      lines.push(`item1.URL:${PROFILE.linkedin}`, "item1.X-ABLabel:LinkedIn");
      lines.push(`item2.URL:${PROFILE.github}`, "item2.X-ABLabel:GitHub");
      if (/^https?:/.test(portfolioUrl)) lines.push(`item3.URL:${portfolioUrl}`, "item3.X-ABLabel:Portfolio");
      lines.push(`X-SOCIALPROFILE;TYPE=linkedin:${PROFILE.linkedin}`);
      lines.push(`ADR;TYPE=WORK:;;;${escapeVCard(PROFILE.city)};;;${escapeVCard(t("vcard.country"))}`);
    }
    if (note) lines.push(`NOTE:${escapeVCard(note)}`);
    if (!compact && photoBase64) lines.push(`PHOTO;ENCODING=b;TYPE=JPEG:${photoBase64}`);
    lines.push("END:VCARD");
    return `${lines.map(fold).join("\r\n")}\r\n`;
  }

  function loadPhoto() {
    if (!window.fetch || window.location.protocol === "file:") return;
    fetch(PROFILE.photo)
      .then((response) => (response.ok ? response.blob() : null))
      .then(
        (blob) =>
          blob &&
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
            reader.onerror = () => resolve("");
            reader.readAsDataURL(blob);
          }),
      )
      .then((base64) => {
        if (base64) photoBase64 = base64;
      })
      .catch(() => {});
  }

  saveLink.addEventListener("click", (event) => {
    event.preventDefault();
    const blob = new Blob([buildVCard()], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Muhammed-Amjad.vcf";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    burst(saveLink.querySelector(".action-icon"));
    toast(t("toast.saved"));
  });

  // ---------- QR codes ----------
  const SVG_NS = "http://www.w3.org/2000/svg";
  const QR_MODES = {
    linkedin: () => ({ data: PROFILE.linkedin, ec: "H", logo: true, caption: PROFILE.linkedinLabel }),
    contact: () => ({ data: buildVCard({ compact: true }), ec: "M", logo: false, caption: t("qr.contact.caption") }),
    card: () => ({ data: pageUrl, ec: "H", logo: true, caption: prettyUrl(pageUrl) }),
  };
  let qrMode = "linkedin";
  const qrCache = new Map();

  function makeMatrix(text, ec) {
    if (typeof window.qrcode !== "function") return null;
    try {
      window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs["UTF-8"];
      const qr = window.qrcode(0, ec);
      qr.addData(text, "Byte");
      qr.make();
      return { n: qr.getModuleCount(), isDark: (row, col) => qr.isDark(row, col) };
    } catch {
      return null;
    }
  }

  function qrFor(mode) {
    const spec = QR_MODES[mode]();
    const key = `${mode}|${spec.data}`;
    if (!qrCache.has(key)) {
      let logo = spec.logo;
      let matrix = makeMatrix(spec.data, spec.ec);
      // From version 7 up there is an alignment pattern in the centre, so drop the logo there.
      if (matrix && logo && matrix.n > 41) {
        logo = false;
        matrix = makeMatrix(spec.data, "M");
      }
      qrCache.set(key, matrix ? { matrix, logo } : null);
    }
    return { spec, qr: qrCache.get(key) };
  }

  const roundRect = (x, y, w, r) => {
    const s = w - 2 * r;
    const f = (v) => Number(v.toFixed(3));
    return `M${f(x + r)} ${f(y)}h${f(s)}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(r)}v${f(s)}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(r)}h${f(-s)}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(-r)}v${f(-s)}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(-r)}z`;
  };

  function buildQrSvg({ n, isDark }, logo) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${n} ${n}`);
    svg.setAttribute("class", "qr-svg");
    svg.setAttribute("role", "img");
    const centre = (n - 1) / 2;
    let clear = 0;
    if (logo) {
      clear = Math.round(n * 0.25);
      if (clear % 2 === 0) clear += 1;
    }
    const half = (clear - 1) / 2;
    const inFinder = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    const inClear = (r, c) => clear > 0 && Math.abs(r - centre) <= half && Math.abs(c - centre) <= half;

    const rings = new Map();
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        if (!isDark(r, c) || inFinder(r, c) || inClear(r, c)) continue;
        const ring = Math.max(Math.abs(r - centre), Math.abs(c - centre));
        rings.set(ring, (rings.get(ring) || "") + roundRect(c + 0.04, r + 0.04, 0.92, 0.3));
      }
    }
    const firstRing = Math.min(...rings.keys());
    [...rings.entries()]
      .sort((a, b) => a[0] - b[0])
      .forEach(([ring, d]) => {
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("class", "m ring");
        path.setAttribute("d", d);
        path.style.setProperty("--i", String(ring - firstRing));
        svg.append(path);
      });

    [[0, 0], [0, n - 7], [n - 7, 0]].forEach(([row, col]) => {
      const eye = document.createElementNS(SVG_NS, "g");
      eye.setAttribute("class", "eye");
      const outer = document.createElementNS(SVG_NS, "path");
      outer.setAttribute("class", "eye-o");
      outer.setAttribute("d", roundRect(col, row, 7, 2.1) + roundRect(col + 1, row + 1, 5, 1.35));
      const pupil = document.createElementNS(SVG_NS, "path");
      pupil.setAttribute("class", "eye-i");
      pupil.setAttribute("d", roundRect(col + 2, row + 2, 3, 0.95));
      eye.append(outer, pupil);
      svg.append(eye);
    });
    return { svg, badge: logo ? ((clear - 1) / n) * 100 : 0 };
  }

  function renderQr(target) {
    const box = $(`[data-qr-target="${target}"]`);
    if (!box) return;
    const { spec, qr } = qrFor(qrMode);
    box.replaceChildren();
    if (!qr) {
      const fallback = document.createElement("a");
      fallback.className = "qr-fallback";
      fallback.href = qrMode === "card" ? pageUrl : PROFILE.linkedin;
      fallback.textContent = spec.caption;
      box.append(fallback);
      return;
    }
    const { svg, badge } = buildQrSvg(qr.matrix, qr.logo);
    svg.setAttribute("aria-label", t("qr.aria", { target: qrMode === "contact" ? t("qr.contact.title") : spec.caption }));
    box.append(svg);
    if (badge) {
      const badgeEl = document.createElement("span");
      badgeEl.className = "qr-badge";
      badgeEl.style.setProperty("--badge", `${badge.toFixed(2)}%`);
      const img = document.createElement("img");
      img.src = PROFILE.logo;
      img.alt = "";
      img.draggable = false;
      badgeEl.append(img);
      box.append(badgeEl);
    }
  }

  function renderQrText() {
    const { spec } = qrFor(qrMode);
    $$("[data-qr-kicker]").forEach((el) => { el.textContent = t(`qr.${qrMode}.kicker`); });
    $$("[data-qr-title]").forEach((el) => { el.textContent = t(`qr.${qrMode}.title`); });
    $$("[data-qr-caption]").forEach((el) => { el.textContent = spec.caption; });
    $$("[data-mode]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.mode === qrMode)));
  }

  function revealQr(target) {
    if (reduceMotion) return;
    const wrap = $(`[data-qr-target="${target}"]`)?.closest(".qr-wrap");
    if (!wrap) return;
    wrap.classList.remove("is-revealing");
    void wrap.offsetWidth;
    wrap.classList.add("is-revealing");
  }

  function refreshQr(animate) {
    renderQr("card");
    if (presentDialog.open) renderQr("present");
    renderQrText();
    if (!animate) return;
    if (presentDialog.open) revealQr("present");
    else if (motion.showingBack) revealQr("card");
  }

  $$("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.mode === qrMode) {
        if (!presentDialog.open && !motion.showingBack) showSide("back");
        return;
      }
      qrMode = button.dataset.mode;
      refreshQr(true);
      if (!presentDialog.open && !motion.showingBack) showSide("back");
    });
  });

  // ---------- 3D card physics ----------
  const SPRING = { k: 190, zeta: 0.7 };
  const INTRO_SPRING = { k: 34, zeta: 1 };
  const motion = {
    rot: reduceMotion ? 0 : -540,
    vel: 0,
    target: 0,
    tiltX: 0,
    tiltY: 0,
    goalX: 0,
    goalY: 0,
    spring: reduceMotion ? SPRING : INTRO_SPRING,
    intro: !reduceMotion,
    dragging: false,
    showingBack: null,
    raf: 0,
    last: 0,
  };
  const isBackAt = (deg) => ((Math.round(deg / 180) % 2) + 2) % 2 === 1;

  function render() {
    const ry = motion.rot + motion.tiltY;
    inner.style.transform = `rotateX(${motion.tiltX.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    const rad = (ry * Math.PI) / 180;
    const nx = clamp(motion.tiltY / 14, -1, 1);
    const ny = clamp(-motion.tiltX / 12, -1, 1);
    const spin = Math.sin(rad);
    card.style.setProperty("--foil-x", `${clamp(50 + nx * 34 + spin * 48 + ny * 10, -30, 130).toFixed(1)}%`);
    card.style.setProperty("--gx", `${clamp(50 + nx * 42 + spin * 30, 0, 100).toFixed(1)}%`);
    card.style.setProperty("--gy", `${clamp(30 - ny * 38, 0, 100).toFixed(1)}%`);
    card.style.setProperty("--sheen-o", (0.28 + Math.min(1, Math.abs(nx) + Math.abs(ny) * 0.7 + Math.abs(spin)) * 0.6).toFixed(2));
    shadow.style.setProperty("--shadow-sx", (0.32 + 0.68 * Math.abs(Math.cos(rad))).toFixed(3));

    const angle = ((ry % 360) + 360) % 360;
    const showingBack = angle > 90 && angle < 270;
    if (showingBack !== motion.showingBack) {
      motion.showingBack = showingBack;
      front.style.visibility = showingBack ? "hidden" : "";
      back.style.visibility = showingBack ? "" : "hidden";
      front.setAttribute("aria-hidden", String(showingBack));
      back.setAttribute("aria-hidden", String(!showingBack));
      document.body.classList.toggle("is-back", showingBack);
      if (showingBack && !motion.intro) revealQr("card");
    }
  }

  function tick(now) {
    const dt = Math.min(0.034, Math.max(0.001, (now - motion.last) / 1000));
    motion.last = now;
    if (!motion.dragging) {
      const { k, zeta } = motion.spring;
      const c = 2 * zeta * Math.sqrt(k);
      const h = dt / 2;
      for (let i = 0; i < 2; i += 1) {
        motion.vel += (k * (motion.target - motion.rot) - c * motion.vel) * h;
        motion.rot += motion.vel * h;
      }
    }
    const follow = 1 - Math.exp(-dt * 9);
    motion.tiltX += (motion.goalX - motion.tiltX) * follow;
    motion.tiltY += (motion.goalY - motion.tiltY) * follow;
    render();

    const settled =
      !motion.dragging &&
      Math.abs(motion.target - motion.rot) < 0.06 &&
      Math.abs(motion.vel) < 0.6 &&
      Math.abs(motion.goalX - motion.tiltX) < 0.03 &&
      Math.abs(motion.goalY - motion.tiltY) < 0.03;
    if (settled) {
      const normalised = ((motion.target % 360) + 360) % 360;
      motion.rot = motion.target = normalised;
      motion.vel = 0;
      motion.tiltX = motion.goalX;
      motion.tiltY = motion.goalY;
      render();
      motion.raf = 0;
      if (motion.intro) finishIntro();
      return;
    }
    motion.raf = window.requestAnimationFrame(tick);
  }

  function wake() {
    if (motion.raf) return;
    motion.last = performance.now();
    motion.raf = window.requestAnimationFrame(tick);
  }

  function flip(direction = 1) {
    motion.target = Math.round(motion.target / 180) * 180 + 180 * direction;
    if (reduceMotion) {
      motion.rot = motion.target;
      render();
      return;
    }
    wake();
  }

  function showSide(side) {
    if ((side === "back") !== isBackAt(motion.target)) flip(1);
  }

  // Intro: the card is dealt in with a spin, then nudges once if nobody touches it.
  let interacted = false;
  function noteInteraction() {
    interacted = true;
    hint.classList.remove("is-nudging");
  }
  function finishIntro() {
    motion.intro = false;
    motion.spring = SPRING;
    window.setTimeout(() => {
      if (interacted || document.hidden) return;
      hint.classList.add("is-nudging");
      motion.vel = 340;
      wake();
    }, 2400);
  }

  // Spins (a little reward for playing with it)
  let totalSpins = 0;
  let praised = false;
  function countSpins(degrees) {
    const turns = Math.floor(degrees / 360);
    if (turns < 1) return;
    totalSpins += turns;
    if (totalSpins >= 6 && !praised) {
      praised = true;
      toast(t("toast.spinMany"));
    } else if (turns >= 2) {
      toast(t("toast.spin"));
    }
  }

  // Pointer: tap to flip, drag to spin, fling to keep spinning.
  let drag = null;
  card.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    noteInteraction();
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, rot0: motion.rot, moved: false, samples: [[event.timeStamp, event.clientX]] };
  });

  card.addEventListener("pointermove", (event) => {
    if (finePointer && event.pointerType === "mouse" && !motion.dragging && !reduceMotion) {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      motion.goalY = clamp((x - 0.5) * 22, -12, 12);
      motion.goalX = clamp((0.5 - y) * 18, -10, 10);
      wake();
    }
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy)) return;
      drag.moved = true;
      drag.x = event.clientX;
      drag.rot0 = motion.rot;
      motion.dragging = true;
      card.classList.add("is-dragging");
      try { card.setPointerCapture(event.pointerId); } catch { /* ignore */ }
    }
    motion.rot = drag.rot0 + (event.clientX - drag.x) * (200 / card.clientWidth);
    motion.vel = 0;
    drag.samples.push([event.timeStamp, event.clientX]);
    if (drag.samples.length > 8) drag.samples.shift();
    if (reduceMotion) render();
    else wake();
  });

  function endDrag(event, cancelled) {
    if (!drag || event.pointerId !== drag.id) return;
    const current = drag;
    drag = null;
    if (!current.moved) {
      if (cancelled) return;
      const rect = card.getBoundingClientRect();
      flip(event.clientX >= rect.left + rect.width / 2 ? 1 : -1);
      return;
    }
    motion.dragging = false;
    card.classList.remove("is-dragging");
    const recent = current.samples.filter(([time]) => event.timeStamp - time < 110);
    let velocity = 0;
    if (recent.length >= 2) {
      const [t0, x0] = recent[0];
      const [t1, x1] = recent[recent.length - 1];
      if (t1 > t0) velocity = ((x1 - x0) * (200 / card.clientWidth)) / ((t1 - t0) / 1000);
    }
    velocity = clamp(velocity, -4200, 4200);
    motion.target = Math.round((motion.rot + velocity * 0.24) / 180) * 180;
    motion.vel = velocity;
    countSpins(Math.abs(motion.target - current.rot0));
    if (reduceMotion) {
      motion.rot = motion.target;
      render();
    } else {
      wake();
    }
  }
  card.addEventListener("pointerup", (event) => endDrag(event, false));
  card.addEventListener("pointercancel", (event) => endDrag(event, true));
  card.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse" || motion.dragging) return;
    motion.goalX = 0;
    motion.goalY = 0;
    wake();
  });

  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " " || event.key === "ArrowRight") {
      event.preventDefault();
      noteInteraction();
      flip(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      noteInteraction();
      flip(-1);
    }
  });

  hint.addEventListener("click", () => {
    noteInteraction();
    flip(1);
  });

  // Phone tilt (gyroscope) makes the foil catch the light.
  let gyroOn = false;
  let betaRest = null;
  function onOrientation(event) {
    if (event.beta == null || event.gamma == null || motion.dragging) return;
    if (betaRest == null) betaRest = event.beta;
    betaRest += (event.beta - betaRest) * 0.006;
    const goalX = clamp((event.beta - betaRest) * -0.55, -12, 12);
    const goalY = clamp(event.gamma * 0.5, -14, 14);
    if (Math.abs(goalX - motion.goalX) + Math.abs(goalY - motion.goalY) < 0.15) return;
    motion.goalX = goalX;
    motion.goalY = goalY;
    wake();
  }
  function startGyro() {
    if (gyroOn) return;
    gyroOn = true;
    window.addEventListener("deviceorientation", onOrientation);
  }
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!reduceMotion && !finePointer && "DeviceOrientationEvent" in window) {
    if (isIOS && typeof window.DeviceOrientationEvent.requestPermission === "function") {
      tiltButton.hidden = false; // iOS asks for permission, so make it an explicit choice.
      tiltButton.addEventListener("click", () => {
        window.DeviceOrientationEvent.requestPermission()
          .then((state) => {
            if (state === "granted") startGyro();
          })
          .catch(() => {})
          .finally(() => { tiltButton.hidden = true; });
      });
    } else {
      startGyro();
    }
  }

  // ---------- Full-screen QR ----------
  let wakeLock = null;
  async function keepAwake() {
    try {
      if (!navigator.wakeLock || wakeLock) return;
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => { wakeLock = null; });
    } catch {
      wakeLock = null;
    }
    renderPresentTip();
  }
  function renderPresentTip() {
    $("[data-present-tip]").textContent = wakeLock ? `${t("present.awake")} ${t("present.tip")}` : t("present.tip");
  }
  function openPresent() {
    renderQr("present");
    renderQrText();
    renderPresentTip();
    presentDialog.showModal();
    revealQr("present");
    keepAwake();
  }
  presentDialog.addEventListener("close", () => {
    wakeLock?.release().catch(() => {});
    wakeLock = null;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && presentDialog.open) keepAwake();
  });

  // ---------- Share sheet ----------
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      (sheet.open ? sheet : document.body).append(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      area.remove();
      return ok;
    }
  }
  function confirmCopied(button) {
    button.textContent = t("sheet.copied");
    window.setTimeout(() => { button.textContent = t("sheet.copy"); }, 1800);
  }

  const toInput = $(".sheet input[name='to']");
  const atInput = $(".sheet input[name='at']");
  function personalUrl() {
    const url = new URL(pageUrl);
    const to = tidy(toInput.value, 32);
    const at = tidy(atInput.value);
    if (to) url.searchParams.set("to", to);
    if (at) url.searchParams.set("at", at);
    return url.href;
  }
  function greetingFor(to, at) {
    if (to && at) return t("greet.toAt", { to, at });
    if (to) return t("greet.to", { to });
    if (at) return t("greet.at", { at });
    return t("greet.plain", { greet: t(timeGreetingKey()) });
  }
  function renderPersonal() {
    const to = tidy(toInput.value, 32);
    const at = tidy(atInput.value);
    $("[data-personal-preview]").textContent = greetingFor(to, at);
    $("[data-personal-url]").textContent = prettyUrl(personalUrl());
    $("[data-action='share-personal']").hidden = !navigator.share || !(to || at);
  }
  [toInput, atInput].forEach((input) => input.addEventListener("input", renderPersonal));

  function openSheet() {
    $("[data-share-url]").textContent = prettyUrl(pageUrl);
    $("[data-action='native-share']").hidden = !navigator.share;
    renderPersonal();
    sheet.showModal();
  }
  sheet.addEventListener("click", (event) => {
    if (event.target === sheet) sheet.close();
  });

  // ---------- Greeting, clock, language ----------
  function timeGreetingKey() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "greet.morning";
    if (hour >= 12 && hour < 18) return "greet.afternoon";
    return "greet.evening";
  }

  function renderGreeting() {
    const el = $("[data-greeting]");
    const key = visitor.to && visitor.at ? "greet.toAt" : visitor.to ? "greet.to" : visitor.at ? "greet.at" : "greet.plain";
    const template = (I18N[lang][key] ?? I18N.en[key]).replace("{greet}", () => t(timeGreetingKey())).replace("{at}", () => visitor.at);
    el.replaceChildren();
    template.split("{to}").forEach((part, index) => {
      if (index > 0) {
        const name = document.createElement("em");
        name.textContent = visitor.to;
        el.append(name);
      }
      el.append(part);
    });
    const forEl = $("[data-for]");
    forEl.hidden = !visitor.to;
    forEl.textContent = visitor.to ? t("front.for", { to: visitor.to }) : "";
  }

  function renderClock() {
    const locale = lang === "de" ? "de-DE" : "en-GB";
    const now = new Date();
    const there = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: PROFILE.timeZone }).format(now);
    const here = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(now);
    const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: PROFILE.timeZone }).format(now));
    $("[data-clock-icon]").textContent = hour >= 7 && hour < 20 ? "☀" : "☾";
    $("[data-clock]").textContent = t(there === here ? "clock.same" : "clock", { time: there });
  }

  function applyLanguage() {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
    $$("[data-i18n-ph]").forEach((el) => el.setAttribute("placeholder", t(el.dataset.i18nPh)));
    langToggle.textContent = lang === "de" ? "EN" : "DE";
    langToggle.setAttribute("aria-label", t("lang.switch"));
    renderGreeting();
    renderMet();
    renderClock();
    renderPresentTip();
    if (sheet.open) renderPersonal();
  }

  langToggle.addEventListener("click", () => {
    lang = lang === "en" ? "de" : "en";
    store.set("lang", lang);
    applyLanguage();
    refreshQr(false);
  });

  // ---------- Actions ----------
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-action]");
    if (!trigger) return;
    const action = trigger.dataset.action;
    if (action === "share") openSheet();
    else if (action === "present") openPresent();
    else if (action === "close-present") presentDialog.close();
    else if (action === "close-sheet") sheet.close();
    else if (action === "copy-link") copyText(pageUrl).then((ok) => ok && confirmCopied(trigger));
    else if (action === "copy-personal") copyText(personalUrl()).then((ok) => ok && confirmCopied(trigger));
    else if (action === "native-share") navigator.share?.({ title: t("share.title"), text: t("share.text"), url: pageUrl }).catch(() => {});
    else if (action === "share-personal") {
      const to = tidy(toInput.value, 32);
      navigator.share?.({ title: t("share.title"), text: to ? t("share.textPersonal", { to }) : t("share.text"), url: personalUrl() }).catch(() => {});
    }
  });

  // Install as an app (Chrome/Edge/Android). iOS users can use "Add to Home Screen".
  let installPrompt = null;
  const installButton = $("[data-action='install']");
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    installButton.hidden = false;
  });
  installButton.addEventListener("click", () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.finally(() => {
      installPrompt = null;
      installButton.hidden = true;
    });
  });

  // Works offline once visited, which helps at events with bad signal.
  if ("serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("card-sw.js", { scope: "./card" }).catch(() => {});
    });
  }

  // ---------- Start ----------
  initMet();
  applyLanguage();
  renderQr("card");
  renderQrText();
  render();
  loadPhoto();
  window.setInterval(renderClock, 30000);
  if (motion.intro) window.setTimeout(wake, 220);
})();
