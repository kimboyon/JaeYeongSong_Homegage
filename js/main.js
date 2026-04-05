(function () {
  "use strict";

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }

  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  /* ----- Mobile nav ----- */
  var toggle = qs("#nav-toggle");
  var mobileNav = qs("#mobile-menu");
  var closeEls = qsa("[data-close-drawer]", mobileNav);

  function setDrawerOpen(open) {
    if (!mobileNav || !toggle) return;
    mobileNav.classList.toggle("is-open", open);
    mobileNav.setAttribute("aria-hidden", open ? "false" : "true");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      setDrawerOpen(!mobileNav.classList.contains("is-open"));
    });
    closeEls.forEach(function (el) {
      el.addEventListener("click", function () {
        setDrawerOpen(false);
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileNav.classList.contains("is-open")) {
        setDrawerOpen(false);
        toggle.focus();
      }
    });
  }

  /* ----- Tabs (one group per section) ----- */
  function initTabGroup(section) {
    var tablist = qs('[role="tablist"]', section);
    if (!tablist) return;
    var tabs = qsa('[role="tab"]', tablist);
    var panels = qsa('[role="tabpanel"]', section);

    tabs.forEach(function (t) {
      t.tabIndex = t.getAttribute("aria-selected") === "true" ? 0 : -1;
    });

    function selectTab(tab) {
      var id = tab.getAttribute("aria-controls");
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", selected ? "true" : "false");
        t.tabIndex = selected ? 0 : -1;
      });
      panels.forEach(function (p) {
        var active = p.id === id;
        p.classList.toggle("is-active", active);
        if (active) {
          p.removeAttribute("hidden");
        } else {
          p.setAttribute("hidden", "");
        }
      });
    }

    tablist.addEventListener("click", function (e) {
      var tab = e.target.closest('[role="tab"]');
      if (!tab || !tablist.contains(tab)) return;
      selectTab(tab);
      tab.focus();
    });

    tablist.addEventListener("keydown", function (e) {
      var tab = e.target.closest('[role="tab"]');
      if (!tab || !tablist.contains(tab)) return;
      var idx = tabs.indexOf(tab);
      var next = idx;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        next = (idx + 1) % tabs.length;
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        next = (idx - 1 + tabs.length) % tabs.length;
      } else if (e.key === "Home") {
        e.preventDefault();
        next = 0;
      } else if (e.key === "End") {
        e.preventDefault();
        next = tabs.length - 1;
      } else {
        return;
      }
      selectTab(tabs[next]);
      tabs[next].focus();
    });
  }

  qsa("#pledges, #regions").forEach(initTabGroup);

  /* ----- Poster modal ----- */
  var modal = qs("#poster-modal");
  var modalTitle = qs("#modal-title");
  var modalDesc = qs("#modal-desc");
  var modalPosterLabel = qs("#modal-poster-label");
  var lastFocus = null;

  function getFocusable(dialog) {
    return qsa(
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
      dialog
    ).filter(function (el) {
      return el.getClientRects().length > 0;
    });
  }

  function openModal(title, desc) {
    if (!modal) return;
    lastFocus = document.activeElement;
    modalTitle.textContent = title;
    modalDesc.textContent = desc;
    modalPosterLabel.textContent = title;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    var dialog = qs(".modal__dialog", modal);
    var closeBtn = qs("[data-modal-close]", modal);
    if (closeBtn) closeBtn.focus();

    function onKeydown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key !== "Tab" || !dialog) return;
      var focusables = getFocusable(dialog);
      if (focusables.length === 0) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    modal._keydownHandler = onKeydown;
    document.addEventListener("keydown", onKeydown);
  }

  function closeModal() {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (modal._keydownHandler) {
      document.removeEventListener("keydown", modal._keydownHandler);
      modal._keydownHandler = null;
    }
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  qsa("[data-modal-open]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openModal(btn.getAttribute("data-title") || "", btn.getAttribute("data-desc") || "");
    });
  });

  if (modal) {
    qsa("[data-modal-close]", modal).forEach(function (el) {
      el.addEventListener("click", closeModal);
    });
  }

  /* ----- Countdown ----- */
  var cdSection = qs("[data-countdown-target]");
  if (cdSection) {
    var targetStr = cdSection.getAttribute("data-countdown-target");
    var target = targetStr ? new Date(targetStr).getTime() : NaN;
    var elDays = qs("#cd-days");
    var elHours = qs("#cd-hours");
    var elMins = qs("#cd-mins");
    var elSecs = qs("#cd-secs");

    function pad(n) {
      return n < 10 ? "0" + n : String(n);
    }

    function tick() {
      if (!elDays || !Number.isFinite(target)) return;
      var now = Date.now();
      var diff = Math.max(0, target - now);
      var s = Math.floor(diff / 1000);
      var days = Math.floor(s / 86400);
      s -= days * 86400;
      var hours = Math.floor(s / 3600);
      s -= hours * 3600;
      var mins = Math.floor(s / 60);
      var secs = s - mins * 60;
      elDays.textContent = String(days);
      elHours.textContent = pad(hours);
      elMins.textContent = pad(mins);
      elSecs.textContent = pad(secs);
    }

    tick();
    setInterval(tick, 1000);
  }

  /* ----- Support form (demo) ----- */
  var form = qs("#support-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      form.classList.add("is-sent");
    });
  }

  /* ----- Copy link + toast ----- */
  var toast = qs("#toast");
  var copyBtn = qs("#copy-link");

  var defaultToastText = "링크가 복사되었습니다!";

  function showToast(customText) {
    if (!toast) return;
    toast.textContent = customText != null ? customText : defaultToastText;
    toast.classList.add("is-visible");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      toast.classList.remove("is-visible");
      toast.textContent = defaultToastText;
    }, 2200);
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var url = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          showToast();
        }).catch(function () {
          fallbackCopy(url);
        });
      } else {
        fallbackCopy(url);
      }
    });
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast();
    } catch (err) {
      /* ignore */
    }
    document.body.removeChild(ta);
  }

  /* ----- 더보기 (데모: 토스트) ----- */
  var pressMore = qs("#press-more");
  var blogMore = qs("#blog-more");
  function stubMore(msg) {
    return function () {
      showToast(msg);
    };
  }
  if (pressMore) {
    pressMore.addEventListener(
      "click",
      stubMore("보도 목록은 API 연동 또는 별도 페이지로 확장할 수 있습니다.")
    );
  }
  if (blogMore) {
    blogMore.addEventListener(
      "click",
      stubMore("블로그는 RSS·위젯 연동으로 최신글을 불러올 수 있습니다.")
    );
  }
})();
