document.addEventListener("DOMContentLoaded", function () {
  var root = document.documentElement;
  var themeToggle = document.querySelector(".theme-toggle");
  var menuToggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  var storageKey = "bc-theme";

  function applyTheme(theme) {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;

    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
      themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      themeToggle.setAttribute("title", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      themeToggle.dataset.theme = theme;
    }
  }

  function systemTheme() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  applyTheme(root.dataset.theme || systemTheme());

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var nextTheme = root.dataset.theme === "dark" ? "light" : "dark";

      try {
        localStorage.setItem(storageKey, nextTheme);
      } catch (error) {
        /* Ignore storage failures and still update the in-memory theme. */
      }

      applyTheme(nextTheme);
    });
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
      var isOpen = document.body.classList.toggle("nav-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.textContent = isOpen ? "Close" : "Menu";
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        document.body.classList.remove("nav-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "Menu";
      });
    });
  }

  var mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  var handleSystemThemeChange = function (event) {
    var storedTheme = null;

    try {
      storedTheme = localStorage.getItem(storageKey);
    } catch (error) {
      storedTheme = null;
    }

    if (storedTheme !== "light" && storedTheme !== "dark") {
      applyTheme(event.matches ? "dark" : "light");
    }
  };

  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", handleSystemThemeChange);
  } else if (typeof mediaQuery.addListener === "function") {
    mediaQuery.addListener(handleSystemThemeChange);
  }
});
