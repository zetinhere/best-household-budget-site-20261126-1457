/* format.js — money and date helpers for Nest Egg. No dependencies. */
(function () {
  "use strict";

  function money(cents) {
    var sign = cents < 0 ? "-" : "";
    var abs = Math.abs(Math.round(cents));
    var dollars = Math.floor(abs / 100);
    var rem = abs % 100;
    var grouped = String(dollars).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return sign + "$" + grouped + "." + (rem < 10 ? "0" : "") + rem;
  }

  function moneyShort(cents) {
    if (Math.abs(cents) >= 100000) {
      var k = cents / 100000;
      return "$" + (Math.round(k * 10) / 10) + "k";
    }
    return money(cents);
  }

  function pct(part, whole) {
    if (!whole) return 0;
    return Math.round((part / whole) * 100);
  }

  function monthDay(iso) {
    // iso "2026-11-14" -> "Nov 14"
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var parts = iso.split("-");
    return months[Number(parts[1]) - 1] + " " + Number(parts[2]);
  }

  function ordinal(day) {
    if (day === 1 || day === 21 || day === 31) return day + "st";
    if (day === 2 || day === 22) return day + "nd";
    if (day === 3 || day === 23) return day + "rd";
    return day + "th";
  }

  function esc(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  window.NestEggFormat = { money: money, moneyShort: moneyShort, pct: pct,
    monthDay: monthDay, ordinal: ordinal, esc: esc };
})();
