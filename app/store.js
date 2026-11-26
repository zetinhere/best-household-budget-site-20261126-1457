/* store.js — state for Nest Egg: load/save in localStorage, CRUD, derived sums.
   Falls back to in-memory state when storage is unavailable (private mode,
   or the makefun.gg host, which blocks persistent storage writes). */
(function () {
  "use strict";

  var KEY = "nestegg-v1";
  var memoryOnly = false;
  var state = null;

  function freshState() {
    var d = window.NestEggData;
    return {
      income: d.incomeSources.reduce(function (s, src) { return s + src.amount; }, 0),
      incomeSources: d.incomeSources.map(function (s) { return { who: s.who, job: s.job, amount: s.amount }; }),
      budgets: d.categories.map(function (c) { return { id: c.id, budget: c.budget }; }),
      transactions: d.transactions.map(function (t, i) {
        return { id: "t" + (i + 1), date: t[0], category: t[1], note: t[2], cents: t[3] };
      }),
      bills: d.bills.map(function (b) {
        return { id: b.id, name: b.name, amount: b.amount, dueDay: b.dueDay, paid: b.paid, note: b.note };
      }),
      goals: d.goals.map(function (g) {
        return { id: g.id, name: g.name, target: g.target, saved: g.saved, note: g.note };
      }),
      nextTx: d.transactions.length + 1,
      nextGoal: d.goals.length + 1
    };
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.transactions && parsed.budgets) { state = parsed; return state; }
      }
    } catch (e) { memoryOnly = true; }
    state = freshState();
    save();
    return state;
  }

  function save() {
    if (memoryOnly) return;
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { memoryOnly = true; }
  }

  function reset() {
    state = freshState();
    save();
  }

  function categoryById(id) {
    var found = null;
    window.NestEggData.categories.forEach(function (c) { if (c.id === id) found = c; });
    return found;
  }

  function budgetFor(id) {
    var found = 0;
    state.budgets.forEach(function (b) { if (b.id === id) found = b.budget; });
    return found;
  }

  function setBudget(id, cents) {
    cents = Math.max(0, Math.round(cents) || 0);
    var done = false;
    state.budgets.forEach(function (b) { if (b.id === id) { b.budget = cents; done = true; } });
    if (!done) state.budgets.push({ id: id, budget: cents });
    save();
  }

  function spentByCategory() {
    var sums = {};
    state.transactions.forEach(function (t) {
      sums[t.category] = (sums[t.category] || 0) + t.cents;
    });
    return sums;
  }

  function totalSpent() {
    return state.transactions.reduce(function (s, t) { return s + t.cents; }, 0);
  }

  function totalBudgeted() {
    return state.budgets.reduce(function (s, b) { return s + b.budget; }, 0);
  }

  function addTransaction(date, category, note, cents) {
    var tx = { id: "t" + (state.nextTx++), date: date, category: category,
               note: note || "Untitled expense", cents: cents };
    state.transactions.unshift(tx);
    save();
    return tx;
  }

  function deleteTransaction(id) {
    state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
    save();
  }

  function toggleBill(id) {
    state.bills.forEach(function (b) { if (b.id === id) b.paid = !b.paid; });
    save();
  }

  function addGoal(name, target) {
    var g = { id: "g" + (state.nextGoal++), name: name, target: target, saved: 0,
              note: "Added by the Rivera family." };
    state.goals.push(g);
    save();
    return g;
  }

  function adjustGoal(id, delta) {
    state.goals.forEach(function (g) {
      if (g.id === id) g.saved = Math.max(0, Math.min(g.target, g.saved + delta));
    });
    save();
  }

  function setIncome(cents) {
    state.income = Math.max(0, Math.round(cents) || 0);
    save();
  }

  function applyPreset(kind) {
    // 50/30/20: needs 50%, wants 30%, savings 20% of income.
    var income = state.income;
    var needs = ["housing", "groceries", "transport", "utilities", "health", "debt"];
    var wants = ["dining", "fun", "clothing", "home", "personal"];
    var needPool = Math.round(income * 0.50);
    var wantPool = Math.round(income * 0.30);
    var savePool = income - needPool - wantPool;
    var needEach = Math.floor(needPool / needs.length);
    var wantEach = Math.floor(wantPool / wants.length);
    needs.forEach(function (id, i) {
      setBudget(id, i === 0 ? needPool - needEach * (needs.length - 1) : needEach);
    });
    wants.forEach(function (id, i) {
      setBudget(id, i === 0 ? wantPool - wantEach * (wants.length - 1) : wantEach);
    });
    // Savings is not a category budget; the leftover is the savings target.
    save();
    return { needs: needPool, wants: wantPool, savings: savePool };
  }

  window.NestEggStore = {
    load: load, save: save, reset: reset,
    get state() { return state; },
    categoryById: categoryById, budgetFor: budgetFor, setBudget: setBudget,
    spentByCategory: spentByCategory, totalSpent: totalSpent,
    totalBudgeted: totalBudgeted, addTransaction: addTransaction,
    deleteTransaction: deleteTransaction, toggleBill: toggleBill,
    addGoal: addGoal, adjustGoal: adjustGoal, setIncome: setIncome,
    applyPreset: applyPreset
  };
})();
