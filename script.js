function setupNavigation() {
  const header = document.querySelector(".site-header");
  function updateHeader() {
    header.classList.toggle("at-top", window.scrollY < 12);
  }
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
  const nav = document.querySelector("#nav");
  const menuButton = document.querySelector(".menu-button");
  const menus = [...nav.querySelectorAll(".service-menu")];
  const narrow = matchMedia("(max-width: 800px)");

  function menuContaining(node) {
    return menus.find((menu) => menu.contains(node));
  }

  function closeMenus(except) {
    menus.forEach((menu) => {
      if (menu !== except) menu.open = false;
    });
  }

  function closeNav(restoreFocus = false) {
    nav.classList.remove("open");
    header.classList.remove("menu-open");
    closeMenus();
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
    if (restoreFocus) menuButton.focus();
  }

  menuButton.addEventListener("click", () => {
    if (nav.classList.contains("open")) {
      closeNav();
      return;
    }
    nav.classList.add("open");
    header.classList.add("menu-open");
    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Close menu");
    nav.querySelector("a").focus();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openMenu = menus.find((menu) => menu.open);
    if (openMenu) {
      openMenu.open = false;
      openMenu.querySelector("summary").focus();
    } else if (nav.classList.contains("open")) {
      closeNav(true);
    }
  });

  document.addEventListener("pointerdown", (event) => {
    closeMenus(menuContaining(event.target));
    if (!nav.contains(event.target) && !menuButton.contains(event.target))
      closeNav();
  });

  nav.addEventListener("focusout", (event) => {
    if (!event.relatedTarget) return;
    closeMenus(menuContaining(event.relatedTarget));
    if (!nav.contains(event.relatedTarget) && event.relatedTarget !== menuButton)
      closeNav();
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (nav.classList.contains("open")) closeNav(true);
      else closeMenus();
    });
  });
  // Only one dropdown stays open at a time.
  menus.forEach((menu) =>
    menu.addEventListener("toggle", () => {
      if (menu.open) closeMenus(menu);
    }),
  );
  narrow.addEventListener("change", () => closeNav());
}

function setupHero(hero, reducedMotion) {
  const media = hero.querySelector(".hero-media");
  const poster = hero.querySelector(".motion-fallback");
  const selector = hero.querySelector(".hero-wayfinder");
  const toggle = hero.querySelector(".motion-toggle");
  const dots = [...selector.querySelectorAll(".hero-dot")];
  const serviceLink = hero.querySelector(".hero-service-link");
  const status = hero.querySelector(".hero-status");
  const first = media.querySelector("video");
  const second = first.cloneNode(false);
  const dataSaver = Boolean(navigator.connection?.saveData);
  const rotationDelay = 8000; // Matches the .progress animation in styles.css.
  const fadeTime = 750; // Matches --slow in styles.css.

  media.append(second);
  second.muted = first.muted = true;
  let active = 0;
  let visibleVideo = null;
  let buffer = first;
  let selection = null;
  let rotationTimer;
  let fadeTimer;
  let paused = false;
  let inView = true;
  let hovering = false;
  let keyboardFocus = false;

  const allowMotion = () => !reducedMotion.matches && !dataSaver;
  const canPlay = () => allowMotion() && !paused && inView && !document.hidden;
  const hasFrame = (video) =>
    video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA;

  function updateToggle() {
    const motionEnabled = allowMotion();
    toggle.hidden = !motionEnabled;
    toggle.setAttribute(
      "aria-label",
      paused ? "Play slideshow" : "Pause slideshow",
    );
  }

  function scheduleRotation() {
    clearTimeout(rotationTimer);
    hero.classList.remove("is-rotating");
    if (!selection && canPlay() && !hovering && !keyboardFocus) {
      void hero.offsetWidth; // Restart the progress bar together with the timer.
      hero.classList.add("is-rotating");
      rotationTimer = setTimeout(
        () => selectSlide((active + 1) % dots.length),
        rotationDelay,
      );
    }
  }

  function loadClip(video, source) {
    if (video.getAttribute("src") === source && !video.error) return;
    video.pause();
    video.preload = "auto";
    video.src = source;
    video.load();
  }

  function preloadNext() {
    if (visibleVideo && canPlay() && !selection && !fadeTimer) {
      loadClip(buffer, dots[(active + 1) % dots.length].dataset.src);
    }
  }

  function updateSlide(index, manual) {
    active = index;
    const { service, label: name } = dots[index].dataset;
    hero.dataset.activeService = service;
    dots.forEach((dot, i) =>
      dot.setAttribute("aria-pressed", String(i === index)),
    );
    serviceLink.href = `services/${service}/`;
    const label = `Explore ${name}`;
    if (serviceLink.textContent.trim() !== label) {
      const text = document.createElement("span");
      text.textContent = label;
      serviceLink.replaceChildren(text);
      serviceLink.classList.add("swap");
    }
    if (manual)
      status.textContent = `Slide ${index + 1} of ${dots.length}: ${name}`;
  }

  // Retire whatever sits beneath the current clip once it has faded in.
  function endFade() {
    clearTimeout(fadeTimer);
    fadeTimer = undefined;
    poster.hidden = Boolean(visibleVideo);
    if (buffer.classList.contains("leaving")) {
      buffer.classList.remove("leaving");
      buffer.pause();
    }
  }

  function showFrame(video) {
    endFade();
    const previous = visibleVideo;
    if (previous && previous !== video) {
      previous.classList.replace("playing", "leaving");
    }
    video.classList.add("playing");
    visibleVideo = video;
    buffer = video === first ? second : first;
    fadeTimer = setTimeout(() => {
      endFade();
      preloadNext();
    }, fadeTime);
  }

  function showPoster() {
    endFade();
    poster.hidden = false;
    visibleVideo?.classList.remove("playing");
    visibleVideo?.pause();
    visibleVideo = null;
  }

  function finish(request, withVideo) {
    if (selection !== request) return;
    selection = null;
    request.controller.abort();
    request.dot.removeAttribute("aria-busy");
    if (withVideo) showFrame(request.video);
    else {
      request.video.pause();
      poster.removeAttribute("srcset");
      poster.src = request.dot.dataset.poster;
      showPoster();
    }
    updateSlide(request.index, request.manual);
    preloadNext();
    scheduleRotation();
  }

  function cancelSelection() {
    if (!selection) return;
    selection.controller.abort();
    selection.video.pause();
    selection.dot.removeAttribute("aria-busy");
    selection = null;
  }

  function waitForPresentedFrame(request) {
    const video = request.video;
    // Older browsers can paint a decoded frame without exposing a frame callback.
    if (!video.requestVideoFrameCallback) {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => finish(request, true)),
      );
      return;
    }
    const frame = video.requestVideoFrameCallback(() => finish(request, true));
    const timer = setTimeout(() => {
      if (hasFrame(video)) finish(request, true);
    }, 450);
    request.controller.signal.addEventListener(
      "abort",
      () => {
        video.cancelVideoFrameCallback(frame);
        clearTimeout(timer);
      },
      { once: true },
    );
  }

  function attempt(request) {
    if (selection !== request || !hasFrame(request.video) || request.starting)
      return;
    if (!canPlay()) {
      finish(request, true);
      return;
    }
    request.starting = true;
    request.video
      .play()
      .then(() => {
        if (selection === request) waitForPresentedFrame(request);
      })
      .catch(() => {
        if (selection !== request) return;
        if (canPlay()) paused = true;
        updateToggle();
        finish(request, hasFrame(request.video));
      });
  }

  function selectSlide(index, manual = false) {
    clearTimeout(rotationTimer);
    cancelSelection();
    if (index === active && visibleVideo) {
      if (manual) updateSlide(index, true);
      preloadNext();
      scheduleRotation();
      return;
    }

    endFade();
    const dot = dots[index];
    const controller = new AbortController();
    const request = {
      index,
      manual,
      dot,
      controller,
      video: buffer,
      starting: false,
    };
    selection = request;
    if (!allowMotion()) {
      // Keep the responsive source set on the initial poster.
      if (!manual && index === 0 && !visibleVideo) {
        selection = null;
        scheduleRotation();
      } else finish(request, false);
      return;
    }

    dot.setAttribute("aria-busy", "true");
    const { signal } = controller;
    loadClip(buffer, dot.dataset.src);
    buffer.addEventListener("loadeddata", () => attempt(request), { signal });
    buffer.addEventListener("canplay", () => attempt(request), { signal });
    buffer.addEventListener("error", () => finish(request, false), {
      signal,
      once: true,
    });
    const deadline = setTimeout(() => finish(request, false), 12000);
    signal.addEventListener("abort", () => clearTimeout(deadline), {
      once: true,
    });
    attempt(request);
  }

  function syncMotion() {
    if (!allowMotion()) {
      cancelSelection();
      if (visibleVideo) {
        poster.removeAttribute("srcset");
        poster.src = dots[active].dataset.poster;
        showPoster();
      }
    } else if (!canPlay()) {
      visibleVideo?.pause();
      if (selection) {
        selection.video.pause();
        if (hasFrame(selection.video)) finish(selection, true);
      }
    } else if (visibleVideo) {
      visibleVideo.play().catch(() => {
        paused = true;
        updateToggle();
        scheduleRotation();
      });
      preloadNext();
    } else if (!selection) {
      selectSlide(active);
    }
    updateToggle();
    scheduleRotation();
  }

  let swipeStart = null;
  hero.addEventListener("touchstart", (event) => {
    swipeStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });

  hero.addEventListener("touchcancel", () => {
    swipeStart = null;
  });

  hero.addEventListener("touchend", (event) => {
    const start = swipeStart;
    swipeStart = null;
    if (!start || event.touches.length !== 0) return;
    const end = Array.from(event.changedTouches).find(
      (touch) => touch.identifier === start.identifier,
    );
    if (!end) return;

    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;

    if (event.cancelable) event.preventDefault();
    const current = selection?.index ?? active;
    const direction = dx < 0 ? 1 : -1;
    selectSlide((current + direction + dots.length) % dots.length, true);
  }, { passive: false });

  dots.forEach((dot, index) =>
    dot.addEventListener("click", () => selectSlide(index, true)),
  );
  toggle.addEventListener("click", () => {
    paused = !paused;
    syncMotion();
  });
  // Keep the destination stable while someone is choosing or following a service.
  for (const control of [selector, serviceLink]) {
    control.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      hovering = true;
      scheduleRotation();
    });
    control.addEventListener("pointerleave", () => {
      hovering = false;
      scheduleRotation();
    });
  }
  for (const control of [selector, toggle, serviceLink]) {
    control.addEventListener("focusin", (event) => {
      keyboardFocus = event.target.matches(":focus-visible");
      scheduleRotation();
    });
    control.addEventListener("focusout", (event) => {
      if (control.contains(event.relatedTarget)) return;
      keyboardFocus = false;
      scheduleRotation();
    });
  }
  selector
    .addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key))
        return;
      event.preventDefault();
      const current = dots.indexOf(event.target);
      const offset = event.key === "ArrowLeft" ? -1 : 1;
      let next = (current + offset + dots.length) % dots.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = dots.length - 1;
      selectSlide(next, true);
      dots[next].focus();
    });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        syncMotion();
      },
      { threshold: 0.12 },
    );
    observer.observe(hero);
  }
  document.addEventListener("visibilitychange", syncMotion);
  reducedMotion.addEventListener("change", syncMotion);
  hero.classList.add("carousel-enhanced");
  updateToggle();
  selectSlide(0);
}

function setupFeature(video, reducedMotion) {
  const toggle = document.querySelector(".feature-motion-toggle");
  if (navigator.connection?.saveData) return;
  let inView = false;
  let paused = false;

  function syncPlayback() {
    if (!inView || paused || reducedMotion.matches || document.hidden) {
      video.pause();
      if (reducedMotion.matches) {
        video.classList.remove("playing");
        toggle.hidden = true;
      }
      return;
    }
    if (!video.hasAttribute("src")) video.src = video.dataset.src;
    video.play().catch(() => {});
  }

  video.addEventListener("playing", () => {
    video.classList.add("playing");
    toggle.hidden = false;
  });
  video.addEventListener("error", () => {
    video.classList.remove("playing");
    toggle.hidden = true;
  });
  toggle.addEventListener("click", () => {
    paused = !paused;
    toggle.textContent = paused ? "Play video" : "Pause video";
    syncPlayback();
  });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.15 },
    );
    observer.observe(video.parentElement);
  } else {
    inView = true;
    syncPlayback();
  }
  reducedMotion.addEventListener("change", syncPlayback);
  document.addEventListener("visibilitychange", syncPlayback);
}

function setupEstimate(form) {
  const service = form.elements.service;
  const requestedService = new URLSearchParams(location.search).get("service");
  const copy = form.querySelector(".form-copy");
  const output = form.querySelector(".form-copy-output");
  const status = form.querySelector(".form-status");

  if (
    [...service.options].some((option) => option.value === requestedService)
  ) {
    service.value = requestedService;
  }

  // With data-endpoint set, the form posts to that service. Empty keeps the email draft.
  const endpoint = (form.dataset.endpoint || "").trim();
  const submit = form.querySelector('[type="submit"]');
  let sending = false;
  if (endpoint.startsWith("https://")) {
    form.classList.add("has-endpoint");
    submit.textContent = "Send Request";
  }

  async function send(subject, body) {
    sending = true;
    submit.disabled = true;
    status.textContent = "Sending your request…";
    const data = new FormData(form);
    data.set("subject", subject);
    data.set("message", body);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      status.textContent = "Thanks. Your request was sent.";
    } catch {
      status.textContent =
        "That didn’t send. Your details are still here: use Copy Request, or call or text Lokal.";
    } finally {
      sending = false;
      submit.disabled = false;
    }
  }

  function prepareRequest() {
    const fields = new FormData(form);
    const title = service.selectedOptions[0].text;
    const optional = (name) => (fields.get(name) || "").trim() || "Not provided";
    return {
      subject: `Lokal estimate request — ${title}`,
      body: [
        `Name: ${fields.get("name").trim()}`,
        `Phone: ${fields.get("phone").trim()}`,
        `Email: ${optional("email")}`,
        `Best way to reach: ${optional("reach")}`,
        `Address: ${optional("address")}`,
        `Service: ${title}`,
        `Insurance claim: ${optional("claim")}`,
        "",
        "Project details:",
        fields.get("details").trim(),
      ].join("\r\n"),
    };
  }

  function checkTextFields() {
    for (const field of [
      form.elements.name,
      form.elements.phone,
      form.elements.details,
    ]) {
      field.setCustomValidity(
        field.value.trim() ? "" : "Please fill out this field.",
      );
    }
    return form.reportValidity();
  }

  form.addEventListener("input", (event) => {
    if (event.target.setCustomValidity) event.target.setCustomValidity("");
    if (!output.hidden) output.hidden = true;
    status.textContent = "";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!checkTextFields()) return;
    const { subject, body } = prepareRequest();
    if (form.classList.contains("has-endpoint")) {
      if (!sending) send(subject, body);
      return;
    }
    status.textContent =
      "Send the draft from your email app. If it didn’t open, use Copy Request or call Lokal.";
    location.href = `${form.getAttribute("action")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  copy.hidden = false;
  copy.addEventListener("click", async () => {
    if (!checkTextFields()) return;
    const { subject, body } = prepareRequest();
    const request = `Subject: ${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(request);
      output.hidden = true;
      status.textContent =
        "Request copied. Paste it into an email to JDtheROOFGUY@gmail.com.";
    } catch {
      output.hidden = false;
      output.value = request;
      output.focus();
      output.select();
      status.textContent =
        "Copy the selected text into an email to JDtheROOFGUY@gmail.com.";
    }
  });
}

function setupFieldGuide(root) {
  const index = root.querySelector(".fg-index");
  const plates = root.querySelector(".fg-panels");
  const tabs = [...root.querySelectorAll(".fg-tab")];
  const panels = tabs.map((tab) => root.querySelector(tab.getAttribute("href")));
  const arrow = (path) =>
    `<svg aria-hidden="true" width="24" height="16" viewBox="0 0 24 16" fill="none" stroke="currentColor" stroke-width="2.4"><path d="${path}"/></svg>`;

  let current = -1;
  const pager = document.createElement("div");
  pager.className = "fg-pager";
  pager.innerHTML = `<div>
    <button type="button" aria-label="Previous example">${arrow("M24 8H2M9 1 2 8l7 7")}</button>
    <span aria-hidden="true"></span>
    <button type="button" aria-label="Next example">${arrow("M0 8h22M15 1l7 7-7 7")}</button></div>
    <p class="sr-only" aria-live="polite"></p>`;
  plates.append(pager);
  const step = (offset) =>
    select((current + offset + tabs.length) % tabs.length, { announce: true });
  pager.querySelectorAll("button").forEach((button, i) => {
    button.addEventListener("click", () => step(i ? 1 : -1));
  });

  function select(next, { focus = false, announce = false, updateHash = true } = {}) {
    if (next === current) return;
    const previous = current;
    current = next;
    root.classList.toggle("has-changed", previous >= 0);
    const tab = tabs[next];
    pager.querySelector("span").textContent = `${next + 1} of ${tabs.length}`;
    if (announce) {
      pager.querySelector("[aria-live]").textContent =
        `Example ${next + 1} of ${tabs.length}: ${tab.textContent.trim()}`;
    }
    tabs.forEach((other, i) => {
      const on = i === next;
      other.setAttribute("aria-selected", String(on));
      other.tabIndex = on ? 0 : -1;
      panels[i].inert = !on;
      panels[i].classList.toggle("is-active", on);
      // The outgoing photograph stays beneath while the next one wipes across it.
      panels[i].classList.toggle("was-active", i === previous);
    });
    if (updateHash) history.replaceState(null, "", tab.getAttribute("href"));
    // Keep the chosen thumbnail in view on narrow screens without moving the page.
    if (index.scrollWidth > index.clientWidth) {
      const box = tab.getBoundingClientRect();
      const frame = index.getBoundingClientRect();
      index.scrollTo({
        left: index.scrollLeft + box.left - frame.left - (frame.width - box.width) / 2,
        behavior: previous < 0 || reducedMotion.matches ? "auto" : "smooth",
      });
    }
    if (focus) tab.focus({ preventScroll: true });
  }

  index.setAttribute("role", "tablist");
  tabs.forEach((tab, i) => {
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panels[i].id);
    panels[i].setAttribute("role", "tabpanel");
    panels[i].setAttribute("aria-labelledby", tab.id);
    panels[i].tabIndex = 0;
    tab.addEventListener("click", (event) => {
      event.preventDefault();
      select(i);
    });
    tab.addEventListener("keydown", (event) => {
      const keys = {
        ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1,
        Home: 0, End: tabs.length - 1,
      };
      if (event.key === " ") {
        event.preventDefault();
        select(i);
      }
      if (!(event.key in keys)) return;
      event.preventDefault();
      select((keys[event.key] + tabs.length) % tabs.length, { focus: true });
    });
  });

  let start = null;
  plates.addEventListener("touchstart", (event) => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  plates.addEventListener("touchend", (event) => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  root.classList.add("fg-enhanced");
  const linked = tabs.findIndex((tab) => tab.getAttribute("href") === location.hash);
  select(Math.max(linked, 0), { updateHash: false });
}

// Pointing at a trade, or tabbing to it, brings up its photograph.
function setupTrades(root) {
  const items = [...root.querySelectorAll(".trade-list li")];
  let current = items[0];
  current.classList.add("is-active");
  root.classList.add("is-live");
  function show(item) {
    if (item === current) return;
    root.classList.add("has-changed");
    items.forEach((other) => other.classList.toggle("was-active", other === current));
    current.classList.remove("is-active");
    item.classList.add("is-active");
    current = item;
  }
  items.forEach((item) => {
    item.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") show(item);
    });
    item.addEventListener("focusin", () => show(item));
  });
}

// Links the roof drawing to its list. Pointing previews a part, and choosing one keeps it lit.
function setupRoof(root) {
  const parts = [...root.querySelectorAll("[data-part], [data-mark]")];
  const figure = root.querySelector(".system-figure");
  let chosen = null;
  const numberOf = (element) => element.dataset.part ?? element.dataset.mark;
  function show(number) {
    figure.classList.toggle("has-part", Boolean(number));
    parts.forEach((part) => part.classList.toggle("is-on", numberOf(part) === number));
  }
  function choose(number) {
    chosen = chosen === number ? null : number;
    buttons.forEach((button, key) =>
      button.setAttribute("aria-pressed", String(key === chosen)),
    );
    show(chosen);
  }
  const buttons = new Map();
  root.querySelectorAll(".parts li").forEach((item) => {
    const row = item.firstElementChild;
    const button = document.createElement("button");
    button.type = "button";
    button.className = row.className;
    button.setAttribute("aria-pressed", "false");
    button.append(...row.childNodes);
    row.replaceWith(button);
    buttons.set(item.dataset.part, button);
  });
  for (const target of root.querySelectorAll(".parts li, [data-mark], .roof-art [data-part]")) {
    const number = numberOf(target);
    target.addEventListener("click", () => choose(number));
    target.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") show(number);
    });
    target.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") show(chosen);
    });
  }
}

// Hides only what is still below the fold, then plays each entrance once.
function setupEntrances() {
  if (reducedMotion.matches || !("IntersectionObserver" in window)) return;
  const enter = (selector, rootMargin) => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.classList.remove("pre");
          observer.unobserve(target);
        }
      },
      { rootMargin },
    );
    document.querySelectorAll(selector).forEach((element) => {
      if (element.getBoundingClientRect().top < innerHeight) return;
      element.classList.add("pre");
      observer.observe(element);
    });
  };
  enter("[data-wipe]:not(.pitch), [data-enter]", "0px 0px -48px 0px");
  // Like the page heroes, an angled photograph starts once its roofline and main area are in view.
  const pitch = document.querySelector(".pitch[data-wipe]");
  if (pitch) {
    const needed = Math.min(pitch.offsetWidth, pitch.offsetHeight) / innerHeight;
    enter(".pitch[data-wipe]", `0px 0px -${Math.round(Math.min(needed, 0.8) * 100)}% 0px`);
  }
  // The drawings need to be well in view before they start.
  enter("[data-stage]", "0px 0px -24% 0px");
}

// Marks the section being read in the on-page contents list.
function setupContents(toc) {
  if (!("IntersectionObserver" in window)) return;
  const links = new Map(
    [...toc.querySelectorAll("a")].map((link) => [
      document.querySelector(link.getAttribute("href")),
      link,
    ]),
  );
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.find((item) => item.isIntersecting);
      if (!entry) return;
      links.forEach((link) => link.removeAttribute("aria-current"));
      links.get(entry.target).setAttribute("aria-current", "true");
    },
    { rootMargin: "-22% 0px -70% 0px" },
  );
  links.forEach((_, section) => observer.observe(section));
}

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
setupNavigation();
setupEntrances();
const fieldGuide = document.querySelector(".fg");
const trades = document.querySelector(".trades");
const roof = document.querySelector(".system-grid");
const contents = document.querySelector(".guide-toc");
const hero = document.querySelector(".hero");
const feature = document.querySelector(".feature-loop");
const estimate = document.querySelector("#estimate");
if (hero) setupHero(hero, reducedMotion);
if (fieldGuide) setupFieldGuide(fieldGuide);
if (trades) setupTrades(trades);
if (roof) setupRoof(roof);
if (contents) setupContents(contents);
if (feature) setupFeature(feature, reducedMotion);
if (estimate) setupEstimate(estimate);
