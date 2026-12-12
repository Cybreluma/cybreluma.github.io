(() => {
  "use strict";

  const locales = globalThis.CybrelumaLocales;
  const media = globalThis.CybrelumaMedia;
  const metrics = globalThis.CybrelumaImpact;
  const languageNames = { en: "English", az: "Azərbaycanca", ru: "Русский" };
  const localeCodes = { en: "en", az: "az-AZ", ru: "ru-RU" };
  const icons = {
    shield: '<path d="M12 22s7-3.5 7-9V5l-7-3-7 3v8c0 5.5 7 9 7 9Z"/><path d="m9 12 2 2 4-4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    play: '<path d="m8 5 11 7-11 7Z"/>',
    access: '<circle cx="12" cy="12" r="9"/><path d="M12 7h.01M7.5 10l4.5 1 4.5-1M12 11v3m0 0-2.5 3m2.5-3 2.5 3"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 4v16m8-16v16M3 9h5m-5 6h5m8-6h5m-5 6h5"/>',
    link: '<path d="M10 13a4 4 0 0 0 6 .5l4-4a4 4 0 0 0-5.7-5.7l-2 2M14 11a4 4 0 0 0-6-.5l-4 4a4 4 0 0 0 5.7 5.7l2-2"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12m0-12H8.5a2.5 2.5 0 1 1 2.4-3.2L12 8Zm0 0h3.5a2.5 2.5 0 1 0-2.4-3.2L12 8Z"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/>',
    message: '<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H4l1.5-3A7.5 7.5 0 1 1 20 11.5Z"/><path d="M8 11h8m-8 4h4"/>',
    fingerprint: '<path d="M5 10a7 7 0 1 1 14 0v3m-15 3a13 13 0 0 0 1-5m3 7c1-2 1-5 1-8a3 3 0 1 1 6 0c0 4-.4 7-1.4 10M12 10c0 4-.2 6-1.3 11m7.8-4c-.2 1-.5 2-1 3"/>',
    check: '<path d="m5 12 4 4 10-10"/>',
    download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
    document: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
    camera: '<rect x="3" y="6" width="12" height="12" rx="2"/><path d="m15 10 6-3v10l-6-3"/>',
    chart: '<path d="M4 4v16h16M8 16v-4m5 4V8m5 8v-7"/>',
  };
  const $ = (selector) => document.querySelector(selector);
  const dialog = $("#media-dialog");
  const quizPanel = $("#quiz-panel");
  const menu = $("#menu-toggle");
  const nav = $("#main-nav");
  const languageSelect = $("#language");
  let language = supportedLanguage(new URLSearchParams(location.search).get("lang"))
    ?? supportedLanguage(readStorage("cybreluma-language")) ?? "en";
  let activeMedia = null;
  let mediaTrigger = null;
  let activeQuiz = null;
  const quizRuns = loadRuns();

  function supportedLanguage(value) {
    return Object.hasOwn(languageNames, value) ? value : null;
  }

  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // The current session still works when storage is unavailable.
    }
  }

  function loadRuns() {
    try {
      const saved = JSON.parse(readStorage("cybreluma-quizzes-v1"));
      return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
    } catch {
      return {};
    }
  }

  function current() {
    return locales[language];
  }

  function copy(key) {
    return current().copy[key] ?? locales.en.copy[key] ?? "";
  }

  function format(key, values) {
    return copy(key).replace(/\{(\w+)\}/g, (_, name) => values[name]);
  }

  function translated(value) {
    if (typeof value === "string") return value;
    return value?.[language] ?? value?.en ?? value?.az ?? value?.ru ?? "";
  }

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof content === "string") node.textContent = content;
    else if (content) node.append(content);
    return node;
  }

  function paintIcon(node, name) {
    node.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">' + (icons[name] ?? icons.shield) + '</svg>';
  }

  function icon(name) {
    const node = element("span");
    node.dataset.icon = name;
    node.setAttribute("aria-hidden", "true");
    paintIcon(node, name);
    return node;
  }

  function iconTile(name) {
    return element("span", "tile-icon", icon(name));
  }

  function button(label, className, action, name) {
    const node = element("button", className);
    node.type = "button";
    if (name) node.append(icon(name));
    if (label) node.append(label);
    node.addEventListener("click", action);
    return node;
  }

  function list(values, tag = "ul") {
    const node = element(tag);
    values.forEach((value) => node.append(element("li", "", value)));
    return node;
  }

  function safeUrl(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const url = new URL(value, document.baseURI);
      return ["https:", "http:"].includes(url.protocol)
        || (url.protocol === "file:" && location.protocol === "file:") ? url : null;
    } catch {
      return null;
    }
  }

  function externalLink(url, label, name) {
    const link = element("a", "inline-link");
    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    if (name) link.append(icon(name));
    link.append(label);
    return link;
  }

  function renderNav() {
    const navEntries = Object.entries(current().nav);
    nav.replaceChildren(...navEntries.map(([id, label]) => navLink(id, label)));
    $("#footer-nav").replaceChildren(...["animations", "quiz", "teachers", "classroom"].map((id) => navLink(id, current().nav[id])));
    markCurrent();
  }

  function navLink(id, label) {
    const link = element("a", "", label);
    link.href = "#" + id;
    return link;
  }

  function markCurrent() {
    const id = location.hash || "#home";
    nav.querySelectorAll("a").forEach((link) => {
      if (link.getAttribute("href") === id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function toggleMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    paintIcon(menu, open ? "close" : "menu");
  }

  function renderPrinciples() {
    $("#principles").replaceChildren(...current().principles.map(([name, title, body]) => {
      const card = element("article", "principle-card");
      card.append(iconTile(name), element("h3", "", title), element("p", "", body));
      return card;
    }));
  }

  function videoFor(videos = {}) {
    for (const key of [language, "default", "en", "az", "ru"]) {
      const video = videos[key];
      const url = safeUrl(video?.src);
      if (url) return { ...video, url, language: key };
    }
    return null;
  }

  function topicArt(name, tone, source) {
    const art = element("div", "topic-art");
    art.dataset.tone = tone;
    art.setAttribute("aria-hidden", "true");
    art.append(icon(name));
    const url = safeUrl(translated(source));
    if (url) {
      const img = element("img");
      img.alt = "";
      img.loading = "lazy";
      img.addEventListener("error", () => img.remove(), { once: true });
      img.src = url.href;
      art.append(img);
    }
    return art;
  }

  function renderAnimations() {
    $("#animation-list").replaceChildren(...Object.entries(media.animations).map(([id, entry]) => {
      const module = current().modules[id] ?? locales.en.modules[id];
      if (!module) return document.createDocumentFragment();
      const card = element("article", "animation-card");
      card.dataset.mediaId = id;
      const body = element("div", "card-content");
      const available = Boolean(videoFor(entry.videos));
      const open = button(copy("openModule"), "inline-link", (event) => showMedia("animation", id, event.currentTarget), "play");
      open.setAttribute("aria-label", copy("openModule") + " · " + module.title);
      body.append(element("span", "topic-status" + (available ? " available" : ""), copy(available ? "videoReady" : "videoPending")),
        element("h3", "", module.title), element("p", "", module.description), open);
      card.append(topicArt(entry.icon, entry.tone, entry.thumbnail), body);
      return card;
    }));
  }

  function emptyState(name, title, description) {
    const state = element("div", "empty-state");
    const body = element("div");
    body.append(element("h3", "", copy(title)), element("p", "", copy(description)));
    state.append(iconTile(name), body);
    return state;
  }

  function calendarDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const date = new Date(value + "T00:00:00Z");
    if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value) return null;
    const node = element("time", "", new Intl.DateTimeFormat(localeCodes[language], { dateStyle: "long", timeZone: "UTC" }).format(date));
    node.dateTime = value;
    return node;
  }

  function classroomRecords() {
    return media.classroom.filter((record) =>
      record.clearedForPublication === true && record.id && translated(record.school));
  }

  function renderClassroom() {
    const records = classroomRecords();
    const gallery = $("#classroom-gallery");
    if (!records.length) {
      gallery.replaceChildren(emptyState("camera", "classroomEmptyTitle", "classroomEmptyText"));
      return;
    }
    gallery.replaceChildren(...records.map((record) => {
      const card = element("article", "classroom-card");
      card.dataset.mediaId = record.id;
      const school = translated(record.school);
      const logoUrl = safeUrl(record.schoolLogo);
      if (logoUrl) {
        const logo = element("img", "school-logo");
        logo.src = logoUrl.href;
        logo.alt = "";
        logo.loading = "lazy";
        card.append(logo);
      }
      card.append(element("h3", "", school));
      const date = calendarDate(record.date);
      if (date) card.append(date);
      const description = translated(record.description);
      if (description) card.append(element("p", "", description));
      const video = videoFor(record.videos);
      if (video) card.append(topicArt("camera", "indigo", record.thumbnail));
      const label = copy(video ? "playVideo" : "classroomDetails");
      const details = button(label, "inline-link", (event) => showMedia("classroom", record.id, event.currentTarget), video ? "play" : "document");
      details.setAttribute("aria-label", label + " · " + school);
      card.append(details);
      return card;
    }));
  }

  function embedUrl(url) {
    const host = url.hostname.replace(/^www\./, "");
    const pieces = url.pathname.split("/").filter(Boolean);
    if (["youtube.com", "youtube-nocookie.com", "m.youtube.com", "youtu.be"].includes(host)) {
      const id = host === "youtu.be" ? pieces[0] : url.searchParams.get("v") ?? pieces[1];
      if (/^[\w-]{11}$/.test(id ?? "")) {
        const embed = new URL("https://www.youtube-nocookie.com/embed/" + id);
        embed.searchParams.set("hl", language);
        embed.searchParams.set("cc_lang_pref", language);
        return embed;
      }
    }
    if (["vimeo.com", "player.vimeo.com"].includes(host)) {
      const id = pieces.find((piece) => /^\d+$/.test(piece));
      if (id) {
        const embed = new URL("https://player.vimeo.com/video/" + id + "?dnt=1");
        const privacyHash = url.searchParams.get("h") ?? pieces[pieces.indexOf(id) + 1];
        if (/^[\da-f]+$/i.test(privacyHash ?? "")) embed.searchParams.set("h", privacyHash);
        return embed;
      }
    }
    return null;
  }

  function videoPlayer(video, title, thumbnail) {
    const fragment = document.createDocumentFragment();
    if (!video) {
      const empty = element("div", "player-empty");
      empty.append(icon("film"), element("p", "", copy("videoPlaceholder")));
      fragment.append(empty);
      return fragment;
    }
    const wrapper = element("div", "player-wrap");
    const embed = embedUrl(video.url);
    const direct = video.kind === "mp4" || /\.(mp4|webm|ogv)$/i.test(video.url.pathname);
    if (direct) {
      const player = element("video");
      player.controls = true;
      player.playsInline = true;
      player.preload = "metadata";
      player.setAttribute("aria-label", title);
      const poster = safeUrl(translated(thumbnail));
      if (poster) player.poster = poster.href;
      if (video.crossOrigin === true) player.crossOrigin = "anonymous";
      for (const [locale, source] of Object.entries(video.tracks ?? {})) {
        const url = safeUrl(source);
        if (!supportedLanguage(locale) || !url) continue;
        const track = element("track");
        track.kind = "subtitles";
        track.src = url.href;
        track.srclang = locale;
        track.label = languageNames[locale];
        track.default = locale === language;
        player.append(track);
      }
      const fallback = element("p", "video-fallback");
      fallback.hidden = true;
      fallback.setAttribute("role", "status");
      player.addEventListener("error", () => {
        fallback.textContent = copy("videoError");
        fallback.hidden = false;
      }, { once: true });
      player.src = video.url.href;
      wrapper.append(player);
      fragment.append(wrapper, fallback);
    } else if (embed && video.kind !== "link") {
      const frame = element("iframe");
      frame.src = embed.href;
      frame.title = title;
      frame.allow = "accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen";
      frame.allowFullscreen = true;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      wrapper.append(frame);
      fragment.append(wrapper);
    }
    if (video.language !== "default" && video.language !== language) {
      fragment.append(element("p", "video-availability", languageNames[video.language]));
    }
    fragment.append(externalLink(video.url, copy("openExternal"), "play"));
    return fragment;
  }

  function showMedia(kind, id, trigger) {
    activeMedia = { kind, id };
    mediaTrigger = trigger;
    renderMediaDialog();
    dialog.showModal();
    $("#close-dialog").focus();
  }

  function renderMediaDialog() {
    const { kind, id } = activeMedia;
    const content = $("#dialog-content");
    const animation = kind === "animation";
    const entry = animation ? media.animations[id] : classroomRecords().find((record) => record.id === id);
    const module = animation ? current().modules[id] ?? locales.en.modules[id] : null;
    const title = animation ? module.title : translated(entry.school);
    const heading = element("h2", "", title);
    heading.id = "modal-title";
    content.replaceChildren(heading);
    const description = animation ? module.description : translated(entry.description);
    if (!animation) {
      const date = calendarDate(entry.date);
      if (date) content.append(date);
    }
    if (description) content.append(element("p", "", description));
    const video = videoFor(entry.videos);
    if (animation || video) content.append(videoPlayer(video, title, entry.thumbnail));
    if (animation) {
      content.append(element("h3", "", copy("learningPoints")), list(module.points));
      return;
    }
    const notes = element("dl", "record-details");
    [["screening", entry.screening], ["teacherFeedback", entry.teacherFeedback]].forEach(([label, value]) => {
      const text = translated(value);
      if (!text) return;
      const group = element("div");
      group.append(element("dt", "", copy(label)), element("dd", "", text));
      notes.append(group);
    });
    if (notes.childElementCount) content.append(notes);
    const documentItems = (entry.documents ?? []).flatMap((documentEntry) => {
      const url = safeUrl(translated(documentEntry.src));
      const label = translated(documentEntry.title);
      return url && label ? [element("li", "", externalLink(url, label, "document"))] : [];
    });
    if (documentItems.length) {
      const files = element("ul");
      files.append(...documentItems);
      content.append(element("h3", "", copy("documents")), files);
    }
  }

  function renderImpact() {
    const results = Object.entries(metrics).filter(([, item]) =>
      item.verified === true && Number.isSafeInteger(item.value) && item.value >= 0);
    const dashboard = $("#impact-dashboard");
    if (!results.length) {
      dashboard.replaceChildren(emptyState("chart", "impactEmptyTitle", "impactEmptyText"));
      return;
    }
    const counters = element("dl", "metric-grid");
    const numbers = new Intl.NumberFormat(localeCodes[language]);
    results.forEach(([id, item]) => {
      const group = element("div");
      group.dataset.metricId = id;
      group.append(element("dt", "", copy(id)), element("dd", "", numbers.format(item.value)));
      counters.append(group);
    });
    dashboard.replaceChildren(counters);
  }

  function renderFounder() {
    const card = $("#founder-visual");
    const initials = element("span", "founder-mark", media.founder.initials);
    initials.setAttribute("aria-hidden", "true");
    card.replaceChildren(initials);
    const photo = safeUrl(media.founder.photo);
    if (!photo) return;
    const image = element("img");
    image.src = photo.href;
    image.alt = $("#founder-title").textContent;
    image.loading = "lazy";
    image.addEventListener("error", () => image.remove(), { once: true });
    card.append(image);
  }

  function downloadResource(id, lesson, type) {
    const numbered = (lines) => lines.map((line, index) => (index + 1) + ". " + line).join("\n");
    const header = ["Cybreluma", lesson.title, lesson.timing].join("\n");
    const text = type === "handout"
      ? [header, copy("handout"), numbered(lesson.handout)].join("\n\n")
      : [header, lesson.summary, copy("plan") + "\n" + numbered(lesson.steps),
        copy("discussion") + "\n" + numbered(lesson.questions), copy("activity") + "\n" + lesson.activity].join("\n\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", text, "\n"], { type: "text/plain;charset=utf-8" }));
    const link = element("a");
    link.href = url;
    link.download = ["cybreluma", id, type, language].join("-") + ".txt";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function renderTeachers() {
    const lessonIcons = ["link", "lock", "message"];
    const openIds = [...document.querySelectorAll("#teacher-resources details[open]")].map((node) => node.parentElement.dataset.lessonId);
    $("#teacher-resources").replaceChildren(...Object.entries(current().lessons).map(([id, lesson], index) => {
      const card = element("article", "teacher-card");
      card.dataset.lessonId = id;
      const details = element("details", "lesson-details");
      details.open = openIds.includes(id);
      details.append(element("summary", "", copy("viewPlan")),
        element("h4", "", copy("plan")), list(lesson.steps, "ol"),
        element("h4", "", copy("discussion")), list(lesson.questions),
        element("h4", "", copy("activity")), element("p", "", lesson.activity));
      const downloads = element("div", "download-group");
      downloads.append(button(copy("downloadPlan"), "inline-link", () => downloadResource(id, lesson, "plan"), "download"),
        button(copy("downloadHandout"), "inline-link", () => downloadResource(id, lesson, "handout"), "download"));
      card.append(iconTile(lessonIcons[index % lessonIcons.length]), element("p", "timing", lesson.timing),
        element("h3", "", lesson.title), element("p", "", lesson.summary), details, downloads);
      return card;
    }));
  }

  function getRun(id, questions) {
    const empty = { index: 0, answers: [] };
    const run = quizRuns[id];
    if (!Number.isInteger(run?.index) || run.index < 0 || run.index > questions.length || !Array.isArray(run.answers)) return empty;
    if (run.answers.length < run.index || run.answers.length > Math.min(run.index + 1, questions.length)) return empty;
    const valid = run.answers.every((answer, index) => Number.isInteger(answer) && answer >= 0 && answer < questions[index].answers.length);
    return valid ? { index: run.index, answers: [...run.answers] } : empty;
  }

  function saveRun(id, run) {
    quizRuns[id] = run;
    writeStorage("cybreluma-quizzes-v1", JSON.stringify(quizRuns));
  }

  function calculateScore(run, questions) {
    return run.answers.filter((answer, index) => answer === questions[index].correct).length;
  }

  function quizHeading(title, focus) {
    const heading = element("h3", "", title);
    heading.tabIndex = -1;
    quizPanel.append(heading);
    if (focus) requestAnimationFrame(() => heading.focus());
    return heading;
  }

  function renderQuiz(focus = false) {
    quizPanel.replaceChildren();
    if (!activeQuiz) {
      quizHeading(copy("quizChoose"), focus);
      const options = element("div", "quiz-track-list");
      for (const [id, track] of Object.entries(current().quizzes)) {
        const run = getRun(id, track.questions);
        const description = run.index === track.questions.length
          ? format("quizCompleted", { score: calculateScore(run, track.questions), total: track.questions.length })
          : [track.description, run.answers.length ? copy("quizResume") : ""].filter(Boolean).join(" · ");
        const choice = button("", "track-button", () => {
          activeQuiz = id;
          renderQuiz(true);
        });
        choice.append(element("strong", "", track.title), element("small", "", description), icon("play"));
        options.append(choice);
      }
      quizPanel.append(options);
      return;
    }
    const track = current().quizzes[activeQuiz];
    const total = track.questions.length;
    const run = getRun(activeQuiz, track.questions);
    const goBack = button(copy("quizBack"), "inline-link", () => {
      activeQuiz = null;
      renderQuiz(true);
    });
    if (run.index === total) {
      quizHeading(copy("quizResult"), focus);
      const score = calculateScore(run, track.questions);
      const scoreText = element("p", "quiz-score", score + "/" + total);
      scoreText.setAttribute("aria-label", format("quizScore", { score, total }));
      const actions = element("div", "quiz-footer");
      actions.append(goBack, button(copy("quizRetry"), "button button-primary", () => {
        saveRun(activeQuiz, { index: 0, answers: [] });
        renderQuiz(true);
      }));
      quizPanel.append(scoreText, element("p", "quiz-result-copy", copy(score === total ? "quizPerfect" : "quizReview")), actions);
      return;
    }
    const question = track.questions[run.index];
    const chosen = run.answers[run.index];
    const answered = chosen !== undefined;
    const progressLabel = format("quizQuestion", { current: run.index + 1, total });
    const top = element("div", "quiz-progress");
    top.append(element("span", "", track.title), element("span", "", progressLabel));
    const progress = element("progress");
    progress.setAttribute("aria-label", progressLabel);
    progress.max = total;
    progress.value = run.answers.length;
    quizPanel.append(top, progress);
    quizHeading(question.question, focus);
    const answers = element("div", "answer-list");
    const status = element("p", "quiz-feedback");
    status.setAttribute("role", "status");
    status.tabIndex = -1;
    status.hidden = !answered;

    function markAnswer(answer, answerIndex, selectedIndex) {
      answer.disabled = true;
      if (answerIndex === question.correct) {
        answer.classList.add("is-right");
        answer.firstChild.replaceChildren(icon("check"));
      } else if (answerIndex === selectedIndex) {
        answer.classList.add("is-wrong");
        answer.firstChild.replaceChildren(icon("close"));
      }
    }

    function setExplanation(index) {
      const correct = index === question.correct;
      status.hidden = false;
      status.replaceChildren(element("strong", "", copy(correct ? "quizCorrect" : "quizTryAgain") + " "), question.explanation);
    }

    const footer = element("div", "quiz-footer");
    const next = button(copy(run.index + 1 === total ? "quizFinish" : "quizNext"), "button button-primary", () => {
      if (run.answers[run.index] === undefined) return;
      saveRun(activeQuiz, { index: run.index + 1, answers: run.answers });
      renderQuiz(true);
    });
    next.disabled = !answered;

    question.answers.forEach((text, index) => {
      const answer = button("", "answer", () => {
        if (run.answers[run.index] !== undefined) return;
        run.answers.push(index);
        saveRun(activeQuiz, run);
        progress.value = run.answers.length;
        [...answers.children].forEach((node, answerIndex) => markAnswer(node, answerIndex, index));
        setExplanation(index);
        next.disabled = false;
        status.focus();
      });
      const letter = element("span", "answer-letter", String.fromCharCode(65 + index));
      letter.setAttribute("aria-hidden", "true");
      answer.append(letter, document.createTextNode(text));
      if (answered) markAnswer(answer, index, chosen);
      answers.append(answer);
    });
    if (answered) setExplanation(chosen);
    footer.append(goBack, next);
    quizPanel.append(answers, status, footer);
  }

  function renderLanguage() {
    document.documentElement.lang = language;
    languageSelect.value = language;
    document.title = copy("metaTitle");
    $('meta[name="description"]').content = copy("metaDescription");
    $('meta[property="og:title"]').content = copy("metaTitle");
    $('meta[property="og:description"]').content = copy("metaDescription");
    document.querySelectorAll("[data-copy]").forEach((node) => { node.textContent = copy(node.dataset.copy); });
    menu.setAttribute("aria-label", copy("menu"));
    nav.setAttribute("aria-label", copy("mainNav"));
    $("#footer-nav").setAttribute("aria-label", copy("footerNav"));
    $("#close-dialog").setAttribute("aria-label", copy("close"));
    renderNav();
    renderPrinciples();
    renderAnimations();
    renderQuiz();
    renderTeachers();
    renderClassroom();
    renderImpact();
    renderFounder();
    if (activeMedia) renderMediaDialog();
  }

  document.querySelectorAll("[data-icon]").forEach((node) => paintIcon(node, node.dataset.icon));
  languageSelect.addEventListener("change", () => {
    language = supportedLanguage(languageSelect.value) ?? "en";
    writeStorage("cybreluma-language", language);
    if (location.protocol !== "file:") {
      const url = new URL(location.href);
      url.searchParams.set("lang", language);
      history.replaceState(history.state, "", url);
    }
    renderLanguage();
  });
  menu.addEventListener("click", () => toggleMenu(menu.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) toggleMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      toggleMenu(false);
      menu.focus();
    }
  });
  $("#close-dialog").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    const outside = event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (outside) dialog.close();
  });
  dialog.addEventListener("close", () => {
    $("#dialog-content").replaceChildren();
    activeMedia = null;
    mediaTrigger?.focus();
    mediaTrigger = null;
  });
  window.addEventListener("hashchange", markCurrent);
  renderLanguage();
})();
