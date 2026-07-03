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

  var calendar = document.querySelector("[data-daynotes-calendar]");
  var calendarData = document.getElementById("daynotes-calendar-data");
  var calendarMonth = document.querySelector("[data-calendar-month]");
  var previousMonth = document.querySelector("[data-calendar-prev]");
  var nextMonth = document.querySelector("[data-calendar-next]");

  if (calendar && calendarData && calendarMonth && previousMonth && nextMonth) {
    var notes = JSON.parse(calendarData.textContent);
    var notesByDate = notes.reduce(function (map, note) {
      map[note.date] = note;
      return map;
    }, {});
    var initialDate = notes.length ? new Date(notes[notes.length - 1].date + "T00:00:00") : new Date();
    var visibleYear = initialDate.getFullYear();
    var visibleMonth = initialDate.getMonth();
    var monthFormatter = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" });

    function dateKey(year, month, day) {
      return [
        year,
        String(month + 1).padStart(2, "0"),
        String(day).padStart(2, "0")
      ].join("-");
    }

    function renderCalendar() {
      var firstDay = new Date(visibleYear, visibleMonth, 1);
      var daysInMonth = new Date(visibleYear, visibleMonth + 1, 0).getDate();
      var leadingBlanks = firstDay.getDay();
      var fragment = document.createDocumentFragment();

      calendar.textContent = "";
      calendarMonth.textContent = monthFormatter.format(firstDay);

      for (var blank = 0; blank < leadingBlanks; blank += 1) {
        var emptyCell = document.createElement("span");
        emptyCell.className = "calendar-day calendar-day-empty";
        emptyCell.setAttribute("aria-hidden", "true");
        fragment.appendChild(emptyCell);
      }

      for (var day = 1; day <= daysInMonth; day += 1) {
        var key = dateKey(visibleYear, visibleMonth, day);
        var note = notesByDate[key];
        var dayElement = note ? document.createElement("a") : document.createElement("span");

        dayElement.className = note ? "calendar-day has-note" : "calendar-day";
        dayElement.textContent = String(day);

        if (note) {
          dayElement.href = note.url;
          dayElement.setAttribute("aria-label", "Open daynote for " + note.title);
          dayElement.title = note.title;
        }

        fragment.appendChild(dayElement);
      }

      calendar.appendChild(fragment);
    }

    previousMonth.addEventListener("click", function () {
      visibleMonth -= 1;
      if (visibleMonth < 0) {
        visibleMonth = 11;
        visibleYear -= 1;
      }
      renderCalendar();
    });

    nextMonth.addEventListener("click", function () {
      visibleMonth += 1;
      if (visibleMonth > 11) {
        visibleMonth = 0;
        visibleYear += 1;
      }
      renderCalendar();
    });

    renderCalendar();
  }
});
