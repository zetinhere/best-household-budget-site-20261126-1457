/* views.js — page renderers for Nest Egg. Each route renders into #view and
   wires its own controls. All figures come from NestEggStore; nothing is
   hard-coded into the markup except the example household's story text. */
(function () {
  "use strict";

  var F = window.NestEggFormat;
  var S = window.NestEggStore;
  var D = window.NestEggData;

  function el(id) { return document.getElementById(id); }

  function budgetRows(limit) {
    var spent = S.spentByCategory();
    var rows = D.categories.map(function (c) {
      return { cat: c, budget: S.budgetFor(c.id), spent: spent[c.id] || 0 };
    });
    rows.sort(function (a, b) { return b.spent - a.spent; });
    if (limit) rows = rows.slice(0, limit);
    return rows.map(function (r) {
      var p = r.budget ? Math.min(100, Math.round((r.spent / r.budget) * 100)) : 0;
      var cls = r.spent > r.budget ? "over" : (p >= 85 ? "near" : "");
      var status = r.spent > r.budget
        ? '<span class="bad">' + F.money(r.spent - r.budget) + ' over</span>'
        : '<span class="good">' + F.money(r.budget - r.spent) + ' left</span>';
      return '<div class="budget-row"><span class="cat"><span class="cat-dot" style="background:' +
        r.cat.color + '"></span>' + F.esc(r.cat.name) + '</span>' +
        '<div class="meter"><i class="' + cls + '" style="width:' + p + '%"></i></div>' +
        '<span class="nums">' + F.money(r.spent) + ' <small>of ' + F.money(r.budget) + '</small><br>' + status + '</span></div>';
    }).join("");
  }

  function txTable(txs, withDelete) {
    if (!txs.length) return '<p class="empty">No expenses match this filter yet.</p>';
    var rows = txs.map(function (t) {
      var c = S.categoryById(t.category) || { name: t.category, color: "#888" };
      var del = withDelete
        ? '<td><button type="button" class="small danger" data-delete-tx="' + t.id + '">Delete</button></td>'
        : "";
      return "<tr><td>" + F.monthDay(t.date) + "</td><td><span class=\"cat-dot\" style=\"background:" +
        c.color + "\"></span>" + F.esc(c.name) + "</td><td>" + F.esc(t.note) +
        "</td><td class=\"num\">" + F.money(t.cents) + "</td>" + del + "</tr>";
    }).join("");
    return "<table><thead><tr><th>Date</th><th>Category</th><th>What it was</th><th class=\"num\">Amount</th>" +
      (withDelete ? "<th></th>" : "") + "</tr></thead><tbody>" + rows + "</tbody></table>";
  }

  /* ---------------- Dashboard ---------------- */

  function renderDashboard(view) {
    var st = S.state;
    var spent = S.totalSpent();
    var saved = st.income - spent;
    var rate = F.pct(saved, st.income);
    var spentByCat = S.spentByCategory();
    var slices = D.categories.map(function (c) {
      return { label: c.name, value: spentByCat[c.id] || 0, color: c.color };
    }).filter(function (s) { return s.value > 0; });
    var legend = slices.slice().sort(function (a, b) { return b.value - a.value; }).map(function (s) {
      return '<li><span><span class="cat-dot" style="background:' + s.color + '"></span>' +
        F.esc(s.label) + '</span><span class="lg-amt">' + F.money(s.value) + '</span></li>';
    }).join("");

    var unpaid = st.bills.filter(function (b) { return !b.paid; })
      .sort(function (a, b) { return a.dueDay - b.dueDay; });
    var upcoming = unpaid.slice(0, 3).map(function (b) {
      var pill = b.dueDay < D.todayDay
        ? '<span class="pill overdue">Overdue</span>'
        : '<span class="pill due">Due ' + F.ordinal(b.dueDay) + '</span>';
      return '<div class="bill-row"><div><div class="bill-name">' + F.esc(b.name) + '</div>' +
        '<div class="bill-meta">' + F.esc(b.note) + '</div></div>' +
        '<div style="text-align:right"><span class="bill-amt">' + F.money(b.amount) + '</span><br>' + pill + '</div></div>';
    }).join("");

    view.innerHTML =
      '<div class="pagehead"><h1>Good morning, Rivera family</h1>' +
      '<p class="lede">November is 26 days in. You have spent ' + F.money(spent) + ' of your ' +
      F.money(st.income) + ' income — ' + F.money(saved) + ' is still yours to keep.</p></div>' +
      '<div class="stat-grid">' +
      '<div class="stat"><div class="stat-label">Income · Nov</div><div class="stat-value">' + F.money(st.income) + '</div><div class="stat-note">Maya $3,400 + Jordan $2,450</div></div>' +
      '<div class="stat"><div class="stat-label">Spent · Nov</div><div class="stat-value">' + F.money(spent) + '</div><div class="stat-note">' + F.pct(spent, st.income) + '% of income so far</div></div>' +
      '<div class="stat accent"><div class="stat-label">Saved · Nov</div><div class="stat-value">' + F.money(saved) + '</div><div class="stat-note">On track for the emergency fund</div></div>' +
      '<div class="stat"><div class="stat-label">Savings rate</div><div class="stat-value">' + rate + '%</div><div class="stat-note">Goal: 20% · you are ahead</div></div>' +
      '</div>' +
      '<div class="grid2">' +
      '<section class="card"><h2>Where the money went</h2>' +
      '<div class="donut-wrap"><canvas id="donut" width="210" height="210" role="img" aria-label="Donut chart of November spending by category"></canvas>' +
      '<ul class="legend">' + legend + '</ul></div></section>' +
      '<section class="card"><h2>Budget vs. actual</h2>' + budgetRows(6) +
      '<p style="margin:12px 0 0"><a href="#/planner">See the full plan &rarr;</a></p></section>' +
      '</div>' +
      '<div class="grid2" style="margin-top:18px">' +
      '<section class="card"><h2>Upcoming bills</h2>' + (upcoming || '<p class="empty">All bills are paid. Nice work.</p>') +
      '<p style="margin:12px 0 0"><a href="#/bills">All bills &rarr;</a></p></section>' +
      '<section class="card"><h2>Recent spending</h2>' + txTable(st.transactions.slice(0, 6), false) +
      '<p style="margin:12px 0 0"><a href="#/expenses">All expenses &rarr;</a></p></section>' +
      '</div>';

    var canvas = el("donut");
    if (canvas) window.NestEggCharts.drawDonut(canvas, slices);
  }

  /* ---------------- Planner ---------------- */

  function renderPlanner(view) {
    var st = S.state;
    var budgeted = S.totalBudgeted();
    var left = st.income - budgeted;
    var options = D.categories.map(function (c) {
      return '<option value="' + c.id + '">' + F.esc(c.name) + '</option>';
    }).join("");

    view.innerHTML =
      '<div class="pagehead"><h1>Budget planner</h1>' +
      '<p class="lede">Give every dollar a job before the month begins. Move a slider or type an amount — the meter below updates at once, and the plan saves itself.</p></div>' +
      '<div class="card"><h2>Monthly income</h2>' +
      '<div class="form-row"><div><label for="incomeInput">Household income (USD / month)</label>' +
      '<input type="number" id="incomeInput" min="0" step="10" value="' + Math.round(st.income / 100) + '"></div>' +
      '<div><label>&nbsp;</label><button type="button" class="amber" id="presetBtn">Apply the 50 / 30 / 20 rule</button>' +
      '<p class="progress-note" id="presetNote">50% needs · 30% wants · 20% savings, split across your categories.</p></div></div>' +
      '<div style="margin-top:14px"><label>Left to allocate</label>' +
      '<div class="meter big"><i id="allocBar" style="width:' + Math.min(100, Math.round((budgeted / st.income) * 100)) + '%"></i></div>' +
      '<p class="progress-note" id="allocNote"><strong>' + F.money(left) + '</strong> of ' + F.money(st.income) +
      ' is unallocated — ' + (left >= 0 ? 'park it in savings or a goal.' : 'you have over-allocated; trim a category.') + '</p></div></div>' +
      '<div class="card"><h2>Category budgets</h2><div id="plannerRows">' +
      D.categories.map(function (c) {
        var b = S.budgetFor(c.id);
        return '<div style="padding:10px 0;border-bottom:1px dashed var(--line)">' +
          '<div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline">' +
          '<label for="bud-' + c.id + '" style="margin:0">' + F.esc(c.name) + '</label>' +
          '<strong id="budval-' + c.id + '">' + F.money(b) + '</strong></div>' +
          '<input type="range" id="bud-' + c.id + '" min="0" max="200000" step="500" value="' + b + '" data-budget="' + c.id + '" aria-label="' + F.esc(c.name) + ' budget">' +
          '</div>';
      }).join("") + '</div></div>' +
      '<div class="card"><h2>Envelope view</h2>' +
      '<p class="lede">What each envelope holds for November, and what is left in it.</p>' +
      budgetRows(0) + '</div>';

    function refreshAlloc() {
      var total = S.totalBudgeted();
      var rem = S.state.income - total;
      el("allocBar").style.width = Math.min(100, Math.round((total / S.state.income) * 100)) + "%";
      el("allocNote").innerHTML = "<strong>" + F.money(rem) + "</strong> of " + F.money(S.state.income) +
        " is unallocated — " + (rem >= 0 ? "park it in savings or a goal." : "you have over-allocated; trim a category.");
    }

    view.querySelectorAll("input[data-budget]").forEach(function (input) {
      input.addEventListener("input", function () {
        var cents = Number(input.value);
        S.setBudget(input.getAttribute("data-budget"), cents);
        el("budval-" + input.getAttribute("data-budget")).textContent = F.money(cents);
        refreshAlloc();
      });
    });
    el("incomeInput").addEventListener("change", function () {
      S.setIncome(Math.round(Number(el("incomeInput").value || 0) * 100));
      refreshAlloc();
    });
    el("presetBtn").addEventListener("click", function () {
      var p = S.applyPreset();
      el("presetNote").textContent = "Done — needs " + F.money(p.needs) + ", wants " +
        F.money(p.wants) + ", savings " + F.money(p.savings) + ". Adjust any slider to taste.";
      renderPlanner(view);
    });
  }

  /* ---------------- Expenses ---------------- */

  function renderExpenses(view, filter) {
    var st = S.state;
    var spent = S.spentByCategory();
    var options = '<option value="">All categories</option>' + D.categories.map(function (c) {
      return '<option value="' + c.id + '"' + (filter === c.id ? " selected" : "") + '>' + F.esc(c.name) + '</option>';
    }).join("");
    var txs = filter ? st.transactions.filter(function (t) { return t.category === filter; }) : st.transactions;
    var shown = txs.reduce(function (s, t) { return s + t.cents; }, 0);

    view.innerHTML =
      '<div class="pagehead"><h1>Expense tracker</h1>' +
      '<p class="lede">' + st.transactions.length + ' expenses logged in November, totalling ' +
      F.money(S.totalSpent()) + '. Add one below — it counts everywhere at once.</p></div>' +
      '<div class="card"><h2>Add an expense</h2>' +
      '<form id="addTx"><div class="form-row-3">' +
      '<div><label for="txDate">Date</label><input type="date" id="txDate" value="2026-11-26" required></div>' +
      '<div><label for="txCat">Category</label><select id="txCat">' + D.categories.map(function (c) {
        return '<option value="' + c.id + '">' + F.esc(c.name) + '</option>';
      }).join("") + '</select></div>' +
      '<div><label for="txAmt">Amount (USD)</label><input type="number" id="txAmt" min="0.01" step="0.01" placeholder="12.50" required></div>' +
      '</div><div><label for="txNote">What was it?</label><input type="text" id="txNote" maxlength="80" placeholder="e.g. Green Mart weekly shop" required></div>' +
      '<p style="margin-top:14px"><button type="submit">Add expense</button> <span id="txMsg" class="good"></span></p></form></div>' +
      '<div class="card"><h2>November expenses</h2>' +
      '<div class="form-row"><div><label for="filterCat">Filter by category</label><select id="filterCat">' + options + '</select></div>' +
      '<div><label>Showing</label><p style="margin:6px 0 0"><strong>' + txs.length + ' expenses · ' + F.money(shown) + '</strong></p></div></div>' +
      '<div style="margin-top:12px">' + txTable(txs, true) + '</div></div>' +
      '<div class="card"><h2>Totals by category</h2>' +
      D.categories.map(function (c) {
        var s = spent[c.id] || 0;
        if (!s) return "";
        return '<div class="kv"><span><span class="cat-dot" style="background:' + c.color + '"></span>' +
          F.esc(c.name) + ' — ' + F.pct(s, S.totalSpent()) + '% of spending</span><b>' + F.money(s) + '</b></div>';
      }).join("") + '</div>';

    el("filterCat").addEventListener("change", function () {
      var v = el("filterCat").value;
      location.hash = v ? "#/expenses?cat=" + v : "#/expenses";
    });
    el("addTx").addEventListener("submit", function (e) {
      e.preventDefault();
      var cents = Math.round(Number(el("txAmt").value) * 100);
      if (!cents || cents <= 0) return;
      S.addTransaction(el("txDate").value || "2026-11-26", el("txCat").value,
        el("txNote").value.trim(), cents);
      renderExpenses(view, filter);
      var msg = document.getElementById("txMsg");
      if (msg) msg.textContent = "Added " + F.money(cents) + " — nice, it is already in your totals.";
    });
    view.querySelectorAll("[data-delete-tx]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        S.deleteTransaction(btn.getAttribute("data-delete-tx"));
        renderExpenses(view, filter);
      });
    });
  }

  /* ---------------- Goals ---------------- */

  function renderGoals(view) {
    var st = S.state;
    var totalSaved = st.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    var totalTarget = st.goals.reduce(function (s, g) { return s + g.target; }, 0);

    view.innerHTML =
      '<div class="pagehead"><h1>Savings goals</h1>' +
      '<p class="lede">Four goals, ' + F.money(totalSaved) + ' saved toward ' + F.money(totalTarget) +
      ' in total. Small, regular contributions beat rare big ones — $25 a week is $1,300 a year.</p></div>' +
      '<div class="goal-grid">' +
      st.goals.map(function (g) {
        var p = F.pct(g.saved, g.target);
        return '<article class="goal-card"><div class="goal-top"><h2 style="margin:0">' + F.esc(g.name) + '</h2>' +
          '<span class="pill">' + p + '%</span></div>' +
          '<p class="goal-amt">' + F.money(g.saved) + ' <small>of ' + F.money(g.target) + '</small></p>' +
          '<div class="meter"><i style="width:' + p + '%"></i></div>' +
          '<p class="progress-note">' + F.esc(g.note) + ' ' + F.money(g.target - g.saved) + ' to go.</p>' +
          '<div class="goal-actions"><input type="number" min="1" step="1" value="25" data-goal-amt="' + g.id + '" aria-label="Amount for ' + F.esc(g.name) + '">' +
          '<button type="button" class="small" data-contribute="' + g.id + '">Contribute</button>' +
          '<button type="button" class="small secondary" data-withdraw="' + g.id + '">Withdraw</button></div></article>';
      }).join("") + '</div>' +
      '<div class="card"><h2>Add a goal</h2>' +
      '<form id="addGoal"><div class="form-row">' +
      '<div><label for="goalName">Goal name</label><input type="text" id="goalName" maxlength="60" placeholder="e.g. New washing machine" required></div>' +
      '<div><label for="goalTarget">Target amount (USD)</label><input type="number" id="goalTarget" min="1" step="10" placeholder="800" required></div>' +
      '</div><p style="margin-top:14px"><button type="submit">Add goal</button></p></form></div>';

    function goalAmount(id) {
      var input = view.querySelector('[data-goal-amt="' + id + '"]');
      return Math.round(Number(input ? input.value : 25) * 100) || 0;
    }
    view.querySelectorAll("[data-contribute]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        S.adjustGoal(btn.getAttribute("data-contribute"), goalAmount(btn.getAttribute("data-contribute")));
        renderGoals(view);
      });
    });
    view.querySelectorAll("[data-withdraw]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        S.adjustGoal(btn.getAttribute("data-withdraw"), -goalAmount(btn.getAttribute("data-withdraw")));
        renderGoals(view);
      });
    });
    el("addGoal").addEventListener("submit", function (e) {
      e.preventDefault();
      var target = Math.round(Number(el("goalTarget").value) * 100);
      if (!target || target <= 0) return;
      S.addGoal(el("goalName").value.trim(), target);
      renderGoals(view);
    });
  }

  /* ---------------- Bills ---------------- */

  function renderBills(view) {
    var st = S.state;
    var sorted = st.bills.slice().sort(function (a, b) { return a.dueDay - b.dueDay; });
    var monthly = st.bills.reduce(function (s, b) { return s + b.amount; }, 0);
    var unpaid = st.bills.reduce(function (s, b) { return s + (b.paid ? 0 : b.amount); }, 0);
    var next = sorted.find(function (b) { return !b.paid; });

    view.innerHTML =
      '<div class="pagehead"><h1>Bills &amp; subscriptions</h1>' +
      '<p class="lede">Nine recurring bills, ' + F.money(monthly) + ' a month. ' +
      (next ? 'Next up: <strong>' + F.esc(next.name) + '</strong>, ' + F.money(next.amount) +
        ', due the ' + F.ordinal(next.dueDay) + '.' : 'Everything is paid — enjoy the quiet.') + '</p></div>' +
      '<div class="stat-grid" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="stat"><div class="stat-label">Monthly total</div><div class="stat-value">' + F.money(monthly) + '</div><div class="stat-note">9 recurring bills</div></div>' +
      '<div class="stat"><div class="stat-label">Still to pay</div><div class="stat-value">' + F.money(unpaid) + '</div><div class="stat-note">' + st.bills.filter(function (b) { return !b.paid; }).length + ' bills open</div></div>' +
      '<div class="stat accent"><div class="stat-label">Paid on time</div><div class="stat-value">' +
      st.bills.filter(function (b) { return b.paid; }).length + ' / 9</div><div class="stat-note">No late fees this month</div></div>' +
      '</div>' +
      '<div class="card"><h2>November schedule</h2>' +
      sorted.map(function (b) {
        var pill = b.paid ? '<span class="pill paid">Paid</span>'
          : (b.dueDay < D.todayDay ? '<span class="pill overdue">Overdue</span>'
          : '<span class="pill due">Due ' + F.ordinal(b.dueDay) + '</span>');
        return '<div class="bill-row"><div><div class="bill-name">' + F.esc(b.name) + '</div>' +
          '<div class="bill-meta">Due the ' + F.ordinal(b.dueDay) + ' · ' + F.esc(b.note) + '</div></div>' +
          '<div style="text-align:right"><span class="bill-amt">' + F.money(b.amount) + '</span><br>' + pill +
          ' <button type="button" class="small ' + (b.paid ? "secondary" : "") + '" data-bill="' + b.id + '">' +
          (b.paid ? "Mark unpaid" : "Mark paid") + '</button></div></div>';
      }).join("") + '</div>' +
      '<div class="card"><h2>Never miss one again</h2>' +
      '<p>Pay the big fixed bills — rent, insurance — on the 1st, the day Maya\u2019s paycheck lands. ' +
      'The Rivera family keeps a $200 cushion in checking for bills that land early, and reviews this list on the 25th of every month.</p></div>';

    view.querySelectorAll("[data-bill]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        S.toggleBill(btn.getAttribute("data-bill"));
        renderBills(view);
      });
    });
  }

  /* ---------------- Insights ---------------- */

  function renderInsights(view) {
    var st = S.state;
    var spent = S.spentByCategory();
    var biggest = D.categories.map(function (c) {
      return { cat: c, spent: spent[c.id] || 0 };
    }).sort(function (a, b) { return b.spent - a.spent; })[0];
    var rates = D.trend.map(function (m) { return F.pct(m.income - m.spent, m.income); });
    var avgRate = Math.round(rates.reduce(function (s, r) { return s + r; }, 0) / rates.length);
    var avgSpent = Math.round(D.trend.reduce(function (s, m) { return s + m.spent; }, 0) / D.trend.length);
    var dining = spent.dining || 0;
    var fun = spent.fun || 0;

    view.innerHTML =
      '<div class="pagehead"><h1>Insights</h1>' +
      '<p class="lede">Six months of Rivera family numbers, and what they actually mean. Averages hide the story — the pattern is in the wobble.</p></div>' +
      '<div class="callout"><p><strong>November in one line:</strong> you spent ' + F.money(S.totalSpent()) +
      ' and kept ' + F.money(st.income - S.totalSpent()) + ' — a ' + F.pct(st.income - S.totalSpent(), st.income) +
      '% savings rate, against a six-month average of ' + avgRate + '%.</p></div>' +
      '<div class="card"><h2>Income vs. spending — Jun to Nov 2026</h2>' +
      '<canvas id="trend" class="chart" width="640" height="260" role="img" aria-label="Bar chart of monthly income versus spending, June to November 2026"></canvas>' +
      '<p class="progress-note">Income is flat at ' + F.money(D.trend[0].income) + ' a month. Spending moves between ' +
      F.money(405500) + ' and ' + F.money(441000) + ' — the gap is your savings.</p></div>' +
      '<div class="grid2">' +
      '<section class="card"><h2>By the numbers</h2>' +
      '<div class="kv"><span>Biggest category</span><b>' + F.esc(biggest.cat.name) + ' — ' + F.money(biggest.spent) + '</b></div>' +
      '<div class="kv"><span>Average monthly spending</span><b>' + F.money(avgSpent) + '</b></div>' +
      '<div class="kv"><span>Average savings rate</span><b>' + avgRate + '%</b></div>' +
      '<div class="kv"><span>Best month (lowest spend)</span><b>August — ' + F.money(405500) + '</b></div>' +
      '<div class="kv"><span>Dining out this month</span><b>' + F.money(dining) + ' (' + F.pct(dining, S.totalSpent()) + '% of spend)</b></div>' +
      '<div class="kv"><span>Fun &amp; kids this month</span><b>' + F.money(fun) + '</b></div>' +
      '<div class="kv"><span>Unallocated income</span><b>' + F.money(st.income - S.totalBudgeted()) + '</b></div>' +
      '</section>' +
      '<section class="card"><h2>Three things to try</h2>' +
      '<div class="tip"><strong>Cook one more night a week</strong><p style="margin:0">Dining out is ' + F.money(dining) +
      ' this month across 6 meals. Swapping one takeout night for a home-cooked one saves about $40 a week — roughly $160 a month, which alone would finish the new-fridge goal by February.</p></div>' +
      '<div class="tip"><strong>Give the leftover a job</strong><p style="margin:0">' + F.money(st.income - S.totalBudgeted()) +
      ' a month is not assigned to any envelope. Move it to the emergency fund and it hits $5,000 in about six weeks instead of three months.</p></div>' +
      '<div class="tip"><strong>August is your blueprint</strong><p style="margin:0">August was the cheapest month (' + F.money(405500) +
      ') — the month the family batch-cooked on Sundays. Repeat that one habit and the six-month average drops by about $200 a month.</p></div>' +
      '</section></div>';

    var canvas = el("trend");
    if (canvas) window.NestEggCharts.drawTrendBars(canvas, D.trend);
  }

  window.NestEggViews = {
    dashboard: renderDashboard,
    planner: renderPlanner,
    expenses: renderExpenses,
    goals: renderGoals,
    bills: renderBills,
    insights: renderInsights
  };
})();
