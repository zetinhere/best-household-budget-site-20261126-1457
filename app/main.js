/* main.js — bootstrap and hash router for Nest Egg.
   Routes: #/ dashboard, #/planner, #/expenses, #/goals, #/bills, #/insights.
   Expenses accepts ?cat=<id> to pre-filter the table. */
(function () {
  "use strict";

  var ROUTES = {
    "": "dashboard",
    "planner": "planner",
    "expenses": "expenses",
    "goals": "goals",
    "bills": "bills",
    "insights": "insights"
  };

  function parseHash() {
    var raw = location.hash.replace(/^#\/?/, "");
    var parts = raw.split("?");
    var name = parts[0] || "";
    var query = {};
    if (parts[1]) {
      parts[1].split("&").forEach(function (pair) {
        var kv = pair.split("=");
        if (kv[0]) query[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || "");
      });
    }
    return { name: name, query: query };
  }

  function render() {
    var parsed = parseHash();
    var route = ROUTES[parsed.name];
    if (!route) { location.hash = "#/"; return; }
    var view = document.getElementById("view");
    if (!view) return;
    var views = window.NestEggViews;
    if (route === "expenses") views.expenses(view, parsed.query.cat || "");
    else views[route](view);
    document.querySelectorAll(".mainnav a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-route") === parsed.name);
    });
    window.scrollTo(0, 0);
  }

  function boot() {
    window.NestEggStore.load();
    window.addEventListener("hashchange", render);
    var reset = document.getElementById("resetDemo");
    if (reset) {
      reset.addEventListener("click", function () {
        window.NestEggStore.reset();
        render();
      });
    }
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
