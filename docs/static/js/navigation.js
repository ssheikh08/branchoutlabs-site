/* The links stay visible on small screens if scripts are unavailable. */
(function () {
  "use strict";
  const nav = document.querySelector(".site-header .nav");
  const menu = nav.querySelector(".nav-toggle");
  const signIn = nav.querySelector(".sign-in");
  const summary = signIn.querySelector("summary");
  const narrow = window.matchMedia("(max-width: 920px)");

  function closeMenu() {
    menu.setAttribute("aria-expanded", "false");
  }
  function closeAll() {
    closeMenu();
    signIn.open = false;
  }

  menu.addEventListener("click", function () {
    signIn.open = false;
    menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
  });
  summary.addEventListener("click", closeMenu);
  document.addEventListener("click", function (event) {
    if (!nav.contains(event.target) || event.target.closest("a")) closeAll();
  });
  document.addEventListener("focusin", function (event) {
    if (!nav.contains(event.target)) closeAll();
    else if (!signIn.contains(event.target)) signIn.open = false;
    else closeMenu();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (signIn.open) summary.focus();
    else if (menu.getAttribute("aria-expanded") === "true") menu.focus();
    closeAll();
  });
  narrow.addEventListener("change", closeAll);
  menu.hidden = false;
})();
