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
    closeMenus();
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
    if (restoreFocus) menuButton.focus();
  }

  document.documentElement.classList.add("nav-enhanced");
  menuButton.addEventListener("click", () => {
    if (nav.classList.contains("open")) {
      closeNav();
      return;
    }
    nav.classList.add("open");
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
  const controls = hero.querySelector(".hero-bottom");
  const toggle = controls.querySelector(".motion-toggle");
  const dots = [...controls.querySelectorAll(".hero-dot")];
  const serviceLink = hero.querySelector(".hero-service-link");
  const status = controls.querySelector(".hero-status");
  const first = media.querySelector("video");
  const second = first.cloneNode(false);
  const dataSaver = Boolean(navigator.connection?.saveData);
  const rotationDelay = 8000;

  media.append(second);
  second.muted = first.muted = true;
  let active = 0;
  let visibleVideo = null;
  let buffer = first;
  let selection = null;
  let rotationTimer;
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
    toggle.textContent = paused ? "Play" : "Pause";
    toggle.setAttribute(
      "aria-label",
      paused ? "Play slideshow" : "Pause slideshow",
    );
  }

  function scheduleRotation() {
    clearTimeout(rotationTimer);
    if (!selection && canPlay() && !hovering && !keyboardFocus) {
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
    if (visibleVideo && canPlay() && !selection) {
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
    serviceLink.textContent = `Explore ${name}`;
    if (manual)
      status.textContent = `Slide ${index + 1} of ${dots.length}: ${name}`;
  }

  function showFrame(video) {
    const previous = visibleVideo;
    video.classList.add("playing");
    visibleVideo = video;
    buffer = video === first ? second : first;
    // Both visibility changes run in the same task, leaving no empty paint between videos.
    if (previous && previous !== video) {
      previous.classList.remove("playing");
      previous.pause();
    }
    poster.hidden = true;
  }

  function showPoster() {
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
  controls.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hovering = true;
    scheduleRotation();
  });
  controls.addEventListener("pointerleave", () => {
    hovering = false;
    scheduleRotation();
  });
  controls.addEventListener("focusin", (event) => {
    keyboardFocus = event.target.matches(":focus-visible");
    scheduleRotation();
  });
  controls.addEventListener("focusout", (event) => {
    if (controls.contains(event.relatedTarget)) return;
    keyboardFocus = false;
    scheduleRotation();
  });
  controls
    .querySelector(".hero-wayfinder")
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
  const tabs = [...root.querySelectorAll(".fg-tab")];
  const panels = tabs.map((tab) => root.querySelector(tab.getAttribute("href")));

  let current = 0;
  const pager = document.createElement("div");
  pager.className = "fg-pager";
  pager.innerHTML = `
    <button type="button" aria-label="Previous example">←</button>
    <span aria-live="polite" aria-atomic="true"></span>
    <button type="button" aria-label="Next example">→</button>`;
  index.after(pager);
  pager.querySelectorAll("button").forEach((button, i) => {
    button.addEventListener("click", () => {
      select((current + (i ? 1 : -1) + tabs.length) % tabs.length);
    });
  });

  function select(next, focus = false, updateHash = true) {
    current = next;
    const number = String(next + 1).padStart(2, "0");
    const total = String(tabs.length).padStart(2, "0");
    pager.querySelector("span").textContent =
      `${number} / ${total}   ·   ${tabs[next].textContent.trim()}`;
    tabs.forEach((tab, i) => {
      const on = i === next;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      panels[i].classList.toggle("is-active", on);
    });
    const tab = tabs[next];
    if (updateHash) history.replaceState(null, "", tab.getAttribute("href"));
    // Keep the chosen thumbnail in view on narrow screens without moving the page.
    const box = tab.closest(".fg-group").getBoundingClientRect();
    const frame = index.getBoundingClientRect();
    if (box.left < frame.left || box.right > frame.right) {
      index.scrollLeft += box.left - frame.left - 4;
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
      const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      if (event.key === " ") {
        event.preventDefault();
        select(i);
      }
      if (!(event.key in keys)) return;
      event.preventDefault();
      select((keys[event.key] + tabs.length) % tabs.length, true);
    });
  });
  root.classList.add("fg-enhanced");
  const linked = tabs.findIndex((tab) => tab.getAttribute("href") === location.hash);
  select(Math.max(linked, 0), false, false);
}

setupNavigation();
const fieldGuide = document.querySelector(".fg");
if (fieldGuide) setupFieldGuide(fieldGuide);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const hero = document.querySelector(".hero");
const feature = document.querySelector(".feature-loop");
const estimate = document.querySelector("#estimate");
if (hero) setupHero(hero, reducedMotion);
if (feature) setupFeature(feature, reducedMotion);
if (estimate) setupEstimate(estimate);
