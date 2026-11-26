/* charts.js — small canvas charts for Nest Egg: donut + grouped bars.
   No libraries; draws with the 2D canvas context and scales for retina. */
(function () {
  "use strict";

  function setupCanvas(canvas, width, height) {
    var dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function drawDonut(canvas, slices) {
    // slices: [{label, value, color}] — values in cents; zero slices skipped.
    var size = 210;
    var ctx = setupCanvas(canvas, size, size);
    var total = slices.reduce(function (s, x) { return s + x.value; }, 0);
    var cx = size / 2, cy = size / 2, r = 88, inner = 56;
    if (!total) {
      ctx.fillStyle = "#e6ddcb";
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#14524f";
      ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fill();
      return;
    }
    var start = -Math.PI / 2;
    slices.forEach(function (s) {
      if (s.value <= 0) return;
      var sweep = (s.value / total) * Math.PI * 2;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + sweep);
      ctx.closePath();
      ctx.fill();
      start += sweep;
    });
    ctx.fillStyle = "#fffdf7";
    ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1e2a28";
    ctx.font = "800 21px -apple-system, 'Segoe UI', Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(window.NestEggFormat.moneyShort(total), cx, cy - 2);
    ctx.fillStyle = "#5f6f6c";
    ctx.font = "600 12px -apple-system, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("spent in Nov", cx, cy + 16);
  }

  function drawTrendBars(canvas, months) {
    // months: [{month, income, spent}] in cents.
    var width = 640, height = 260;
    var ctx = setupCanvas(canvas, width, height);
    var padL = 52, padB = 28, padT = 14;
    var plotW = width - padL - 14, plotH = height - padT - padB;
    var max = 0;
    months.forEach(function (m) { max = Math.max(max, m.income, m.spent); });
    max = Math.ceil(max / 100000) * 100000;
    var F = window.NestEggFormat;

    ctx.font = "12px -apple-system, 'Segoe UI', Roboto, sans-serif";
    ctx.fillStyle = "#5f6f6c";
    ctx.textAlign = "right";
    for (var g = 0; g <= 4; g++) {
      var y = padT + plotH - (plotH * g) / 4;
      var val = (max * g) / 4;
      ctx.strokeStyle = "#e6ddcb";
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(width - 14, y); ctx.stroke();
      ctx.fillText(F.moneyShort(val), padL - 8, y + 4);
    }
    var slot = plotW / months.length;
    var barW = Math.min(26, (slot - 18) / 2);
    months.forEach(function (m, i) {
      var x0 = padL + i * slot + (slot - barW * 2 - 6) / 2;
      var hInc = (m.income / max) * plotH;
      var hSp = (m.spent / max) * plotH;
      ctx.fillStyle = "#14524f";
      ctx.fillRect(x0, padT + plotH - hInc, barW, hInc);
      ctx.fillStyle = "#e8a33d";
      ctx.fillRect(x0 + barW + 6, padT + plotH - hSp, barW, hSp);
      ctx.fillStyle = "#1e2a28";
      ctx.textAlign = "center";
      ctx.fillText(m.month, padL + i * slot + slot / 2, height - 8);
    });
    // Legend
    ctx.textAlign = "left";
    ctx.fillStyle = "#14524f";
    ctx.fillRect(padL, 0, 12, 12);
    ctx.fillStyle = "#1e2a28";
    ctx.fillText("Income", padL + 17, 10);
    ctx.fillStyle = "#e8a33d";
    ctx.fillRect(padL + 76, 0, 12, 12);
    ctx.fillStyle = "#1e2a28";
    ctx.fillText("Spent", padL + 93, 10);
  }

  window.NestEggCharts = { drawDonut: drawDonut, drawTrendBars: drawTrendBars };
})();
