// REPAY — topic menu for small screens: the button toggles it, Escape closes it and returns focus to the button.
(function () {
  var btn = document.querySelector(".kas-burger");
  var menu = document.getElementById("kas-menu");
  if (!btn || !menu) return;
  function set(open) {
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", open);
  }
  btn.addEventListener("click", function () {
    set(btn.getAttribute("aria-expanded") !== "true");
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") {
      set(false);
      btn.focus();
    }
  });
  menu.addEventListener("click", function (e) {
    if (e.target.closest("a") && window.matchMedia("(max-width: 979px)").matches) set(false);
  });
})();
