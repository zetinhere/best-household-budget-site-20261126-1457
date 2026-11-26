/* data.js — the Rivera family's example household data (November 2026).
   All amounts are in cents. Deterministic, so every render looks the same. */
(function () {
  "use strict";

  var CATEGORIES = [
    { id: "housing",    name: "Housing",         color: "#14524f", budget: 165000 },
    { id: "groceries",  name: "Groceries",       color: "#2e7d4f", budget: 72000 },
    { id: "transport",  name: "Transport",       color: "#4a7fb5", budget: 42000 },
    { id: "utilities",  name: "Utilities",       color: "#7a6bb5", budget: 31000 },
    { id: "dining",     name: "Dining out",      color: "#d97b29", budget: 26000 },
    { id: "fun",        name: "Fun & kids",      color: "#e8a33d", budget: 30000 },
    { id: "health",     name: "Health",          color: "#c05a7e", budget: 22000 },
    { id: "clothing",   name: "Clothing",        color: "#8a6d4b", budget: 15000 },
    { id: "debt",       name: "Debt payoff",     color: "#a93226", budget: 35000 },
    { id: "home",       name: "Home & garden",   color: "#6b8e23", budget: 18000 },
    { id: "personal",   name: "Personal & misc", color: "#5f6f6c", budget: 22000 }
  ];

  var INCOME_SOURCES = [
    { who: "Maya Rivera",   job: "Elementary school teacher", amount: 340000 },
    { who: "Jordan Rivera", job: "Electrician",               amount: 245000 }
  ];

  // [date, category, note, cents] — November 2026, newest first in the file.
  var TRANSACTIONS = [
    ["2026-11-26", "personal",   "Dog treats & chew toy",        2500],
    ["2026-11-25", "groceries",  "Green Mart — Thanksgiving extras", 4620],
    ["2026-11-25", "fun",        "Streaming movie rental",        2900],
    ["2026-11-24", "home",       "Picture frames for hallway",    3340],
    ["2026-11-24", "dining",     "Sunday brunch with the kids",   2560],
    ["2026-11-23", "transport",  "Rideshare to the airport",      5700],
    ["2026-11-23", "health",     "First-aid kit refill",          1900],
    ["2026-11-22", "groceries",  "Green Mart weekly shop",       11230],
    ["2026-11-22", "fun",        "Zoo tickets — family day",      6800],
    ["2026-11-21", "dining",     "Burger night, takeout",         4230],
    ["2026-11-21", "clothing",   "Socks & tees for the kids",     4300],
    ["2026-11-20", "utilities",  "Mobile top-up — Jordan",        2100],
    ["2026-11-19", "health",     "Vitamins & allergy meds",       2870],
    ["2026-11-19", "personal",   "School fundraiser donation",    3000],
    ["2026-11-19", "transport",  "Downtown parking",              1850],
    ["2026-11-18", "groceries",  "Green Mart midweek top-up",     8740],
    ["2026-11-18", "utilities",  "Water bill",                    6400],
    ["2026-11-17", "fun",        "Board game for family night",   3200],
    ["2026-11-16", "dining",     "Coffee & pastries, Saturday",   1890],
    ["2026-11-15", "transport",  "Gas — Shell on 5th",            5210],
    ["2026-11-15", "home",       "Garden soil & seed packets",    2850],
    ["2026-11-14", "groceries",  "Green Mart weekly shop",       12150],
    ["2026-11-13", "dining",     "Sushi Friday",                  6120],
    ["2026-11-12", "health",     "Dentist copay — Maya",          9500],
    ["2026-11-12", "personal",   "Birthday gift for Grandma",     6800],
    ["2026-11-12", "utilities",  "Internet bill",                 7900],
    ["2026-11-11", "fun",        "Kids' art class — November",    8500],
    ["2026-11-10", "transport",  "Monthly bus passes x2",        12000],
    ["2026-11-10", "clothing",   "Kids' winter jackets",          8900],
    ["2026-11-09", "dining",     "Taco Tuesday takeout",          2740],
    ["2026-11-08", "groceries",  "Green Mart weekly shop",        9640],
    ["2026-11-08", "home",       "Light bulbs & air filters",     3410],
    ["2026-11-07", "fun",        "Movie night — popcorn & tickets", 5400],
    ["2026-11-06", "health",     "Pharmacy — prescriptions",      4230],
    ["2026-11-06", "transport",  "Gas — Shell on 5th",            4490],
    ["2026-11-05", "utilities",  "Electric bill",                13200],
    ["2026-11-05", "personal",   "Haircut — Jordan",              3500],
    ["2026-11-04", "dining",     "Pizza night",                   3860],
    ["2026-11-03", "groceries",  "Green Mart weekly shop",       14820],
    ["2026-11-02", "transport",  "Gas — Shell on 5th",            4820],
    ["2026-11-01", "housing",    "Rent — November",              165000],
    ["2026-11-01", "debt",       "Extra credit-card payment",     35000]
  ];

  var BILLS = [
    { id: "rent",     name: "Rent",              amount: 165000, dueDay: 1,  paid: true,  note: "Landlord — auto-pay" },
    { id: "electric", name: "Electric bill",     amount: 13200,  dueDay: 12, paid: true,  note: "City Power" },
    { id: "internet", name: "Internet",          amount: 7900,   dueDay: 15, paid: true,  note: "Fiber 300 Mbps" },
    { id: "water",    name: "Water bill",        amount: 6400,   dueDay: 18, paid: true,  note: "City Water" },
    { id: "mobile",   name: "Mobile plan x2",    amount: 11800,  dueDay: 21, paid: true,  note: "Two lines, unlimited" },
    { id: "piano",    name: "Piano lessons",     amount: 9000,   dueDay: 24, paid: false, note: "Kids — Mrs. Alvarez" },
    { id: "gym",      name: "Gym membership",    amount: 4500,   dueDay: 27, paid: false, note: "Family plan" },
    { id: "stream",   name: "Streaming bundle",  amount: 3800,   dueDay: 28, paid: false, note: "Movies + music" },
    { id: "carins",   name: "Car insurance",     amount: 14200,  dueDay: 30, paid: false, note: "Full coverage, monthly" }
  ];

  var GOALS = [
    { id: "emergency", name: "Emergency fund",       target: 500000,  saved: 345000, note: "3 months of essentials — the safety net first." },
    { id: "vacation",  name: "Family vacation",      target: 240000,  saved: 118000, note: "Beach cabin in July — flights booked, cabin next." },
    { id: "fridge",    name: "New fridge",           target: 110000,  saved: 64000,  note: "The old one hums like a lawnmower." },
    { id: "college",   name: "Kids' college fund",   target: 1200000, saved: 230000, note: "Slow and steady — $25 a week adds up." }
  ];

  // Jun–Nov 2026: income steady, spending wobbles with real life.
  var TREND = [
    { month: "Jun", income: 585000, spent: 412000 },
    { month: "Jul", income: 585000, spent: 438000 },
    { month: "Aug", income: 585000, spent: 405500 },
    { month: "Sep", income: 585000, spent: 429000 },
    { month: "Oct", income: 585000, spent: 441000 },
    { month: "Nov", income: 585000, spent: 430170 }
  ];

  window.NestEggData = {
    household: "The Rivera Family",
    monthLabel: "November 2026",
    todayDay: 26,
    categories: CATEGORIES,
    incomeSources: INCOME_SOURCES,
    transactions: TRANSACTIONS,
    bills: BILLS,
    goals: GOALS,
    trend: TREND
  };
})();
