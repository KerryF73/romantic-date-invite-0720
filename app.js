(() => {
  "use strict";

  const config = window.INVITE_CONFIG;
  const state = {
    dateType: null,
    date: null,
    time: null,
    place: null,
    thinkAttempts: 0,
    musicStarted: false,
    musicWarningShown: false,
    transitioning: false
  };

  const screens = [...document.querySelectorAll(".screen")];
  const bgMusic = document.getElementById("bgMusic");
  const musicToggle = document.getElementById("musicToggle");
  const envelopeStage = document.getElementById("envelopeStage");
  const openInvitation = document.getElementById("openInvitation");
  const dateTypeList = document.getElementById("dateTypeList");
  const invitationText = document.getElementById("invitationText");
  const optionGroups = document.getElementById("optionGroups");
  const toFinal = document.getElementById("toFinal");
  const thinkButton = document.getElementById("thinkButton");
  const yesButton = document.getElementById("yesButton");
  const gentleResponse = document.getElementById("gentleResponse");
  const successView = document.getElementById("successView");
  const finalIntro = document.getElementById("finalIntro");
  const confettiLayer = document.getElementById("confettiLayer");
  const rippleLayer = document.getElementById("rippleLayer");
  const toast = document.getElementById("toast");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function applyConfig() {
    document.title = `${config.recipientName}，给你的一封约会邀请`;
    document.querySelector('meta[name="theme-color"]').content = config.themeColor;
    document.documentElement.style.setProperty("--theme", config.themeColor);
    document.documentElement.style.setProperty("--theme-rgb", hexToRgb(config.themeColor).join(", "));

    document.querySelectorAll("[data-config]").forEach((node) => {
      const key = node.dataset.config;
      if (config[key]) node.textContent = config[key];
    });

    document.getElementById("recipientName").textContent = config.recipientName;
    document.getElementById("inviterName").textContent = config.inviterName;
    document.getElementById("paperSign").textContent = `— ${config.inviterName}`;
    bgMusic.src = config.musicUrl;
  }

  function hexToRgb(hex) {
    const normalized = hex.replace("#", "");
    const value = normalized.length === 3
      ? normalized.split("").map((char) => char + char).join("")
      : normalized;
    const number = Number.parseInt(value, 16);
    return [(number >> 16) & 255, (number >> 8) & 255, number & 255];
  }

  function renderMessage() {
    invitationText.innerHTML = config.invitationText
      .map((line, index) => `<p class="type-line" style="--line-index:${index}">${escapeHtml(line)}</p>`)
      .join("");

    dateTypeList.innerHTML = config.dateTypes.map((item, index) => `
      <button class="date-type-card" type="button" data-date-type="${item.id}" style="--card-delay:${0.95 + index * 0.12}s">
        <span class="date-icon" aria-hidden="true">${item.icon}</span>
        <span class="date-card-copy"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.description)}</small></span>
        <span class="card-arrow" aria-hidden="true">›</span>
      </button>
    `).join("");
  }

  function renderOptions() {
    const groups = [
      { key: "date", icon: "♡", title: "日期", items: config.dateOptions },
      { key: "time", icon: "◷", title: "时间", items: config.timeOptions },
      { key: "place", icon: "⌖", title: "地点", items: config.placeOptions }
    ];

    optionGroups.innerHTML = groups.map((group) => `
      <section class="option-group" aria-labelledby="${group.key}Label">
        <h3 class="option-group-title" id="${group.key}Label"><span aria-hidden="true">${group.icon}</span>${group.title}</h3>
        <div class="option-list" role="group" aria-label="${group.title}选项">
          ${group.items.map((item) => `<button class="option-chip" type="button" data-group="${group.key}" data-value="${escapeAttribute(item)}">${escapeHtml(item)}</button>`).join("")}
        </div>
      </section>
    `).join("");
  }

  function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = String(value);
    return div.innerHTML;
  }

  function escapeAttribute(value) {
    return escapeHtml(value).replace(/"/g, "&quot;");
  }

  function showScreen(name) {
    if (state.transitioning) return;
    const current = screens.find((screen) => screen.classList.contains("is-active"));
    const next = screens.find((screen) => screen.dataset.screen === name);
    if (!next || next === current) return;

    state.transitioning = true;
    current?.classList.add("is-leaving");

    window.setTimeout(() => {
      if (current) {
        current.classList.remove("is-active", "is-leaving");
        current.hidden = true;
      }
      next.hidden = false;
      next.scrollTop = 0;
      requestAnimationFrame(() => requestAnimationFrame(() => next.classList.add("is-active")));
      state.transitioning = false;
      if (name === "message") animateInvitationText();
    }, reducedMotion ? 10 : 540);
  }

  function animateInvitationText() {
    document.querySelectorAll(".type-line").forEach((line, index) => {
      window.setTimeout(() => line.classList.add("is-visible"), reducedMotion ? 0 : 170 + index * 280);
    });
  }

  function createEnvelopeBurst() {
    const holder = document.getElementById("burstHearts");
    holder.innerHTML = "";
    const pieces = [
      [-62, -88, -18, 18], [-24, -118, 11, 13], [18, -105, -9, 21], [58, -84, 17, 15], [2, -140, 5, 12]
    ];
    pieces.forEach(([dx, dy, rotation, size], index) => {
      const heart = document.createElement("span");
      heart.className = "burst-heart";
      heart.textContent = index % 2 ? "✦" : "♥";
      heart.style.cssText = `--dx:${dx}px;--dy:${dy}px;--rotation:${rotation}deg;--size:${size}px;--delay:${index * 0.06}s`;
      holder.appendChild(heart);
    });
  }

  async function startMusic() {
    if (state.musicStarted || !config.musicUrl) return;
    musicToggle.dataset.musicStatus = "loading";
    try {
      bgMusic.volume = 0.26;
      await bgMusic.play();
      state.musicStarted = true;
      musicToggle.dataset.musicStatus = "playing";
      updateMusicButton(true);
    } catch (error) {
      musicToggle.dataset.musicStatus = "blocked";
      updateMusicButton(false);
      if (!state.musicWarningShown) {
        state.musicWarningShown = true;
        showToast("浏览器暂未允许播放，请再轻触音乐按钮");
      }
    }
  }

  function updateMusicButton(isPlaying) {
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicToggle.setAttribute("aria-label", isPlaying ? "关闭背景音乐" : "打开背景音乐");
    musicToggle.querySelector(".music-label").textContent = isPlaying ? "播放中" : "音乐";
  }

  function toggleMusic(event) {
    event.stopPropagation();
    if (bgMusic.paused) {
      state.musicStarted = false;
      musicToggle.dataset.musicAction = "play";
      startMusic();
    } else {
      bgMusic.pause();
      musicToggle.dataset.musicAction = "pause";
      musicToggle.dataset.musicStatus = "paused";
      updateMusicButton(false);
    }
  }

  function selectDateType(button) {
    document.querySelectorAll(".date-type-card").forEach((card) => card.classList.remove("is-selected"));
    button.classList.add("is-selected");
    state.dateType = config.dateTypes.find((item) => item.id === button.dataset.dateType);
    window.setTimeout(() => showScreen("options"), reducedMotion ? 20 : 480);
  }

  function selectOption(button) {
    const group = button.dataset.group;
    document.querySelectorAll(`[data-group="${group}"]`).forEach((item) => item.classList.remove("is-selected"));
    button.classList.add("is-selected");
    state[group] = button.dataset.value;
    toFinal.disabled = !(state.date && state.time && state.place);
  }

  function renderSummary() {
    const items = [
      ["约会方式", state.dateType.title],
      ["DATE", state.date],
      ["TIME", state.time],
      ["PLACE", state.place]
    ];
    document.getElementById("chosenSummary").innerHTML = items.map(([label, value]) => `
      <div class="summary-item"><small>${label}</small><strong>${escapeHtml(value)}</strong></div>
    `).join("");
  }

  function handleThink() {
    state.thinkAttempts += 1;
    thinkButton.classList.remove("is-dodging-left", "is-dodging-right");

    if (state.thinkAttempts <= 2 && !reducedMotion) {
      const direction = state.thinkAttempts % 2 ? "is-dodging-left" : "is-dodging-right";
      requestAnimationFrame(() => thinkButton.classList.add(direction));
      gentleResponse.textContent = state.thinkAttempts === 1 ? "再给这份邀请一点点机会嘛 ♡" : "好啦，不逗你了～";
      window.setTimeout(() => thinkButton.classList.remove(direction), 850);
      return;
    }

    gentleResponse.textContent = "没关系，认真考虑也很可爱。";
    thinkButton.disabled = true;
    thinkButton.textContent = "慢慢想也没关系";
  }

  function celebrate() {
    finalIntro.hidden = true;
    successView.hidden = false;
    document.querySelector('[data-screen="final"]').scrollTop = 0;

    document.getElementById("saveCardDate").textContent = `${state.date} · ${state.time}`;
    document.getElementById("saveCardDetails").innerHTML = `${escapeHtml(state.dateType.title)}<br>${escapeHtml(state.place)}`;
    document.getElementById("saveCardSign").textContent = `${config.inviterName} × ${config.recipientName}`;

    if (!reducedMotion) createConfetti();
  }

  function createConfetti() {
    confettiLayer.innerHTML = "";
    const colors = ["#f38faa", "#ffc3d2", "#fff2b8", "#ffffff", "#d8b8ff"];
    for (let index = 0; index < 54; index += 1) {
      const piece = document.createElement("span");
      const isHeart = index % 7 === 0;
      piece.className = `confetti-piece${isHeart ? " is-heart" : ""}`;
      if (isHeart) piece.textContent = "♥";
      const width = 6 + Math.random() * 7;
      piece.style.cssText = [
        `--x:${Math.random() * 100}%`,
        `--w:${width}px`,
        `--h:${5 + Math.random() * 10}px`,
        `--color:${colors[index % colors.length]}`,
        `--radius:${Math.random() > .5 ? "50%" : "2px"}`,
        `--rotate:${Math.random() * 180}deg`,
        `--spin:${360 + Math.random() * 720}deg`,
        `--drift:${-60 + Math.random() * 120}px`,
        `--duration:${1.45 + Math.random() * .55}s`,
        `--delay:${Math.random() * .2}s`
      ].join(";");
      confettiLayer.appendChild(piece);
    }
    window.setTimeout(() => { confettiLayer.innerHTML = ""; }, 2200);
  }

  function restart() {
    state.dateType = null;
    state.date = null;
    state.time = null;
    state.place = null;
    state.thinkAttempts = 0;
    toFinal.disabled = true;
    envelopeStage.classList.remove("is-opening");
    finalIntro.hidden = false;
    successView.hidden = true;
    gentleResponse.textContent = "";
    thinkButton.disabled = false;
    thinkButton.textContent = "让我想一下";
    document.querySelectorAll(".is-selected").forEach((node) => node.classList.remove("is-selected"));
    showScreen("entry");
  }

  async function shareInvitation() {
    const shareData = {
      title: "给你的一封约会邀请",
      text: `${config.recipientName}，${config.inviterName}为你准备了一份小小的约会邀请。`,
      url: window.location.href
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(window.location.href);
        showToast("链接已复制，可以分享给 TA 啦");
      } else {
        showToast("请截图保存，再分享给 TA 吧");
      }
    } catch (error) {
      if (error.name !== "AbortError") showToast("请截图保存，再分享给 TA 吧");
    }
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  function createTapRipple(event) {
    if (reducedMotion || event.target.closest(".music-toggle") || Math.random() > 0.48) return;
    const shell = document.getElementById("app").getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "tap-ripple";
    ripple.textContent = Math.random() > .25 ? "♥" : "✦";
    ripple.style.cssText = `--x:${event.clientX - shell.left}px;--y:${event.clientY - shell.top}px`;
    rippleLayer.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 950);
  }

  applyConfig();
  renderMessage();
  renderOptions();

  document.addEventListener("pointerdown", (event) => {
    if (!event.composedPath().includes(musicToggle)) startMusic();
    createTapRipple(event);
  }, { passive: true });

  musicToggle.addEventListener("click", toggleMusic);
  openInvitation.addEventListener("click", () => {
    if (state.transitioning) return;
    envelopeStage.classList.add("is-opening");
    createEnvelopeBurst();
    window.setTimeout(() => showScreen("message"), reducedMotion ? 30 : 980);
  });

  dateTypeList.addEventListener("click", (event) => {
    const button = event.target.closest(".date-type-card");
    if (button) selectDateType(button);
  });

  optionGroups.addEventListener("click", (event) => {
    const button = event.target.closest(".option-chip");
    if (button) selectOption(button);
  });

  toFinal.addEventListener("click", () => {
    renderSummary();
    showScreen("final");
  });

  thinkButton.addEventListener("click", handleThink);
  yesButton.addEventListener("click", celebrate);
  document.getElementById("restartButton").addEventListener("click", restart);
  document.getElementById("shareButton").addEventListener("click", shareInvitation);
})();
