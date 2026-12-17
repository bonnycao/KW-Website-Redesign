/* Hero animation, responsive navigation, footer behaviors. */

const menuBtn = document.querySelector(".menu-btn");
const mobileNav = document.querySelector(".mobile-nav");
const menuIcon = menuBtn.querySelector(".menu-icon");
function closeMenu() {
  mobileNav.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Open navigation menu");
  menuIcon.textContent = "menu";
}
menuBtn.addEventListener("click", () => {
  const isOpen = mobileNav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(isOpen));
  menuBtn.setAttribute(
    "aria-label",
    isOpen ? "Close navigation menu" : "Open navigation menu",
  );
  menuIcon.textContent = isOpen ? "close" : "menu";
});
document
  .querySelectorAll(".mobile-nav a")
  .forEach((a) => a.addEventListener("click", closeMenu));
window.addEventListener("resize", () => {
  if (innerWidth > 1210) closeMenu();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});
document.getElementById("year").textContent = new Date().getFullYear();

// Accessible desktop dropdown toggles, outside-click dismissal, and Escape support.
const desktopDropdowns = [
  ...document.querySelectorAll(".desktop-nav .has-dropdown"),
];
function closeDropdowns() {
  desktopDropdowns.forEach((item) => {
    item.classList.remove("open");
    item
      .querySelector(".dropdown-trigger")
      .setAttribute("aria-expanded", "false");
  });
}
desktopDropdowns.forEach((item) => {
  const trigger = item.querySelector(".dropdown-trigger");
  trigger.addEventListener("click", (event) => {
    event.stopPropagation();
    const wasOpen = item.classList.contains("open");
    closeDropdowns();
    if (!wasOpen) {
      item.classList.add("open");
      trigger.setAttribute("aria-expanded", "true");
    }
  });
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".desktop-nav .has-dropdown")) closeDropdowns();
});
document.querySelectorAll(".mobile-trigger").forEach((trigger) =>
  trigger.addEventListener("click", () => {
    const panel = document.getElementById(
      trigger.getAttribute("aria-controls"),
    );
    const open = panel.classList.toggle("open");
    trigger.setAttribute("aria-expanded", String(open));
    trigger.querySelector(".chevron").style.transform = open
      ? "rotate(180deg)"
      : "";
  }),
);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeDropdowns();
    document
      .querySelectorAll(".mobile-submenu.open")
      .forEach((panel) => panel.classList.remove("open"));
    document
      .querySelectorAll(".mobile-trigger")
      .forEach((trigger) => trigger.setAttribute("aria-expanded", "false"));
  }
});

// Shared scroll-to-top button; appears after the visitor scrolls down.
(() => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "kw-back-to-top";
  button.setAttribute("aria-label", "Back to top");
  button.setAttribute("title", "Back to top");
  button.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5m-7 7 7-7 7 7"/></svg>';
  document.body.appendChild(button);
  const update = () => {
    const visible = window.scrollY > 300;
    button.classList.toggle("is-visible", visible);
    button.tabIndex = visible ? 0 : -1;
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
  button.addEventListener("click", () =>
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    }),
  );
})();

// Shared footer settings. Only the homepage prompts on entry.
// No analytics provider is installed. Keep optional scripts off unless explicitly accepted.
(() => {
  const hero = document.querySelector("#home .hero");
  const footer = document.querySelector(".legal-links");
  const policy =
    footer?.querySelector('a[href*="privacy_policy"]')?.getAttribute("href") ||
    "html/privacy_policy.html";
  footer?.insertAdjacentHTML(
    "beforeend",
    '<button class="cookie-settings" type="button" aria-haspopup="dialog" id="preferences">Cookie Settings</button>',
  );
  document.body.insertAdjacentHTML(
    "beforeend",
    `<dialog id=consent aria-labelledby=heading>
<button class=close id=dismiss aria-label="Close cookie settings">×</button>
<h2 id=heading tabindex=-1>Your cookie choices</h2>
<div id=overview>
<p>We use necessary cookies to keep our website working. With your permission, we also use analytics cookies to understand how visitors use the site and improve it.</p>
<p>You can change your choice anytime in Cookie Settings. <a href="${policy}" target="_blank" rel="noopener">Privacy Policy</a></p>
<div class=options><button class=link id=manage>Manage Preferences</button><button id=necessary>Necessary Only</button><button id=accept>Accept All</button></div></div>
<div id=settings hidden><p>Choose which cookies KeelWorks can use on this device.</p>
<label><input type=checkbox disabled checked>Necessary cookies · Always on</label>
<label><input id=analytics type=checkbox>Analytics cookies · Help us improve the website</label>
<div class=options><button id=returnBtn class=link>Back</button><button id=save>Save Preferences</button></div></div>
</dialog>
`,
  );

  const $ = (id) => document.getElementById(id),
    box = $("consent"),
    key = "kw-cookie-choice-v1";
  let saved = null,
    started = false;
  try {
    saved = localStorage.getItem(key);
  } catch {}
  function panel(detail) {
    $("overview").hidden = detail;
    $("settings").hidden = !detail;
    $("heading").textContent = detail
      ? "Cookie settings"
      : "Your cookie choices";
    $("heading").focus();
  }
  function openChoice() {
    $("analytics").checked = saved === "all";
    document.documentElement.classList.add("kw-dialog");
    box.showModal();
    panel(false);
  }
  function closeChoice(value) {
    if (value) {
      saved = value;
      try {
        localStorage.setItem(key, value);
      } catch {}
    }
    box.close();
    document.documentElement.classList.remove("kw-dialog");
    if (started || !hero) return;
    started = true;
    document.documentElement.classList.remove("kw-wait");
    if (
      document.documentElement.classList.contains("kw-seen") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      hero.classList.add("is-revealed");
      return;
    }
    try {
      sessionStorage.setItem("kwLighthouseIntroPlayed", "1");
    } catch {}
    setTimeout(() => hero.classList.add("is-revealed"), 1200);
  }
  $("necessary").onclick = () => closeChoice("necessary");
  $("accept").onclick = () => closeChoice("all");
  $("dismiss").onclick = () => closeChoice();
  box.oncancel = (e) => {
    e.preventDefault();
    closeChoice();
  };
  if ($("preferences")) $("preferences").onclick = openChoice;
  $("manage").onclick = () => panel(true);
  $("returnBtn").onclick = () => panel(false);
  $("save").onclick = () =>
    closeChoice($("analytics").checked ? "all" : "necessary");
  if (hero) {
    if (saved === "necessary" || saved === "all") closeChoice();
    else openChoice();
  }
})();
