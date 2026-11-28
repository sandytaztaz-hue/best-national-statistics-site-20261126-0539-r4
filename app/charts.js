// Hand-drawn canvas charts for Korea in Numbers. No libraries, no
// network: every chart is drawn from the figures in data.js.
(function () {
  'use strict';
  var K = window.KSTATS;

  var INK = '#1c2b39', GRID = '#e2e8ee', AXIS = '#8a97a3';
  var RED = '#c0392b', BLUE = '#1f5fa8', GOLD = '#b8860b', NAVY = '#0a2540';

  function fit(canvas, height) {
    var w = canvas.clientWidth || 800;
    canvas.width = w;
    canvas.height = height;
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, height);
    return { ctx: ctx, w: w, h: height };
  }

  function text(ctx, s, x, y, opts) {
    opts = opts || {};
    ctx.font = (opts.bold ? '700 ' : '') + (opts.size || 11) + 'px system-ui, sans-serif';
    ctx.fillStyle = opts.color || INK;
    ctx.textAlign = opts.align || 'center';
    ctx.textBaseline = opts.base || 'alphabetic';
    ctx.fillText(s, x, y);
  }

  // Nice axis ticks for a numeric range.
  function ticks(min, max, n) {
    var step = (max - min) / n, out = [];
    for (var i = 0; i <= n; i++) out.push(min + step * i);
    return out;
  }

  // Line chart with every point labelled. ymin/ymax are the zoomed axis:
  // callers pass a range that hugs the data so the line fills the card.
  // highlightYear draws a soft band behind that year's point.
  function lineChart(canvas, cfg) {
    var H = cfg.height || 280;
    var f = fit(canvas, H), ctx = f.ctx, W = f.w;
    var padL = 44, padR = 14, padT = 14, padB = 26;
    var pw = W - padL - padR, ph = H - padT - padB;
    var ys = cfg.values, xs = cfg.labels;
    var ymin = cfg.ymin, ymax = cfg.ymax;
    var X = function (i) { return padL + (pw * i) / (ys.length - 1); };
    var Y = function (v) { return padT + ph - ((v - ymin) / (ymax - ymin)) * ph; };

    if (cfg.highlightYear !== undefined && cfg.highlightYear !== null) {
      var hi = -1;
      for (var h = 0; h < xs.length; h++) if (xs[h] === cfg.highlightYear) hi = h;
      if (hi >= 0) {
        ctx.fillStyle = 'rgba(192,57,43,0.08)';
        var bw = pw / (ys.length - 1);
        ctx.fillRect(X(hi) - bw / 2, padT, bw, ph);
      }
    }

    ctx.strokeStyle = GRID; ctx.lineWidth = 1;
    ticks(ymin, ymax, 4).forEach(function (t) {
      var y = Y(t);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      text(ctx, t.toFixed(2), padL - 6, y + 4, { align: 'right', color: AXIS, size: 10 });
    });
    ctx.strokeStyle = AXIS;
    ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(W - padR, padT + ph); ctx.stroke();

    // Data line
    ctx.strokeStyle = cfg.color || RED; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
    ctx.beginPath();
    ys.forEach(function (v, i) { if (i === 0) ctx.moveTo(X(i), Y(v)); else ctx.lineTo(X(i), Y(v)); });
    ctx.stroke();

    // Points + labels. Labels sit above the point; where two neighbours
    // are close in value the later label drops below its point instead.
    // Only points that actually get a label count as stamped figures.
    var lastAbove = null, lastBelow = null, labelled = 0;
    ys.forEach(function (v, i) {
      var x = X(i), y = Y(v);
      ctx.fillStyle = cfg.color || RED;
      ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
      var lab = cfg.label ? cfg.label(i) : v.toFixed(2);
      if (!lab) return;
      labelled += 1;
      var aboveY = y - 8, belowY = y + 16;
      var useAbove = true;
      if (lastAbove !== null && Math.abs(x - lastAbove.x) < 46 && Math.abs(aboveY - lastAbove.y) < 13) useAbove = false;
      if (!useAbove && lastBelow !== null && Math.abs(x - lastBelow.x) < 46 && Math.abs(belowY - lastBelow.y) < 13) useAbove = true;
      if (useAbove) { text(ctx, lab, x, aboveY, { bold: true, size: 11 }); lastAbove = { x: x, y: aboveY }; }
      else { text(ctx, lab, x, belowY, { bold: true, size: 11 }); lastBelow = { x: x, y: belowY }; }
    });

    xs.forEach(function (lab, i) {
      text(ctx, String(lab), X(i), H - 8, { color: AXIS, size: 10 });
    });
    K.figCount += labelled; // one stamped figure per labelled point
    return f;
  }

  // Round the axis top to a tidy number so tick labels read cleanly.
  function niceMax(raw) {
    if (raw <= 2) return raw;
    if (raw <= 20) return Math.ceil(raw * 10) / 10;
    if (raw <= 200) return Math.ceil(raw / 10) * 10;
    return Math.ceil(raw / 100) * 100;
  }
  function defaultTick(t, ymax) {
    if (ymax <= 2) return t.toFixed(2);
    if (ymax <= 20) return t.toFixed(1);
    return String(Math.round(t));
  }

  // Vertical bars, one value label on top of each bar.
  function barChart(canvas, cfg) {
    var H = cfg.height || 260;
    var f = fit(canvas, H), ctx = f.ctx, W = f.w;
    var padL = 46, padR = 10, padT = 22, padB = 26;
    var pw = W - padL - padR, ph = H - padT - padB;
    var ys = cfg.values, xs = cfg.labels;
    var ymax = cfg.ymax !== undefined ? cfg.ymax : niceMax(Math.max.apply(null, ys) * 1.12);
    var ymin = 0;
    var slot = pw / ys.length;
    var bw = Math.min(64, slot * (cfg.barRatio || 0.62));
    var Y = function (v) { return padT + ph - ((v - ymin) / (ymax - ymin)) * ph; };

    ctx.strokeStyle = GRID; ctx.lineWidth = 1;
    ticks(ymin, ymax, 4).forEach(function (t) {
      var y = Y(t);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      text(ctx, cfg.tickFmt ? cfg.tickFmt(t) : defaultTick(t, ymax), padL - 6, y + 4, { align: 'right', color: AXIS, size: 10 });
    });
    ctx.strokeStyle = AXIS;
    ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(W - padR, padT + ph); ctx.stroke();

    ys.forEach(function (v, i) {
      var x = padL + slot * i + (slot - bw) / 2;
      var y = Y(v);
      var hl = cfg.highlightYear !== undefined && xs[i] === cfg.highlightYear;
      ctx.fillStyle = hl ? (cfg.highlightColor || RED) : (cfg.color || BLUE);
      ctx.fillRect(x, y, bw, padT + ph - y);
      text(ctx, cfg.label ? cfg.label(i) : String(v), x + bw / 2, y - 6, { bold: true, size: 11 });
      text(ctx, String(xs[i]), x + bw / 2, H - 8, { color: AXIS, size: 10 });
    });
    K.figCount += ys.length;
    return f;
  }

  // Grouped bars: two series side by side per year, each bar labelled.
  function groupedBarChart(canvas, cfg) {
    var H = cfg.height || 300;
    var f = fit(canvas, H), ctx = f.ctx, W = f.w;
    var padL = 46, padR = 10, padT = 24, padB = 26;
    var pw = W - padL - padR, ph = H - padT - padB;
    var s0 = cfg.series[0], s1 = cfg.series[1];
    var all = s0.values.concat(s1.values);
    var ymax = niceMax(Math.max.apply(null, all) * 1.1);
    var slot = pw / s0.values.length;
    var bw = Math.min(52, slot * 0.32);
    var Y = function (v) { return padT + ph - (v / ymax) * ph; };

    ctx.strokeStyle = GRID; ctx.lineWidth = 1;
    ticks(0, ymax, 4).forEach(function (t) {
      var y = Y(t);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      text(ctx, defaultTick(t, ymax), padL - 6, y + 4, { align: 'right', color: AXIS, size: 10 });
    });
    ctx.strokeStyle = AXIS;
    ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(W - padR, padT + ph); ctx.stroke();

    s0.values.forEach(function (v, i) {
      var gx = padL + slot * i + slot / 2;
      var x0 = gx - bw - 3, x1 = gx + 3;
      var hl = cfg.highlightYear !== undefined && s0.labels[i] === cfg.highlightYear;
      ctx.fillStyle = hl ? RED : s0.color;
      ctx.fillRect(x0, Y(v), bw, padT + ph - Y(v));
      ctx.fillStyle = hl ? RED : s1.color;
      ctx.fillRect(x1, Y(s1.values[i]), bw, padT + ph - Y(s1.values[i]));
      text(ctx, s0.label(i), x0 + bw / 2, Y(v) - 6, { bold: true, size: 11 });
      text(ctx, s1.label(i), x1 + bw / 2, Y(s1.values[i]) - 6, { bold: true, size: 11 });
      text(ctx, String(s0.labels[i]), gx, H - 8, { color: AXIS, size: 10 });
    });

    // Legend
    var lx = padL, ly = 12;
    [[s0.color, s0.name], [s1.color, s1.name]].forEach(function (item) {
      ctx.fillStyle = item[0]; ctx.fillRect(lx, ly - 9, 12, 12);
      text(ctx, item[1], lx + 17, ly + 1, { align: 'left', size: 11 });
      lx += 17 + ctx.measureText(item[1]).width + 26;
    });
    K.figCount += s0.values.length + s1.values.length;
    return f;
  }

  // Horizontal bars: long names on the left, value at the bar end.
  function hBarChart(canvas, cfg) {
    var rows = cfg.values.length;
    var rowH = cfg.rowH || 30;
    var H = cfg.height || (rows * rowH + 40);
    var f = fit(canvas, H), ctx = f.ctx, W = f.w;
    var padL = cfg.labelW || 150, padR = 90, padT = 8, padB = 8;
    var pw = W - padL - padR;
    var max = Math.max.apply(null, cfg.values);

    cfg.values.forEach(function (v, i) {
      var y = padT + i * rowH + rowH / 2;
      var hl = cfg.highlight !== undefined && cfg.labels[i] === cfg.highlight;
      text(ctx, cfg.labels[i], padL - 8, y + 4, { align: 'right', size: 11, bold: !!hl });
      var bw = Math.max(2, (v / max) * pw);
      ctx.fillStyle = hl ? RED : (cfg.color || BLUE);
      ctx.fillRect(padL, y - 9, bw, 18);
      text(ctx, cfg.label(i), padL + bw + 8, y + 4, { align: 'left', bold: true, size: 11 });
    });
    K.figCount += cfg.values.length;
    return f;
  }

  K.charts = { line: lineChart, bars: barChart, grouped: groupedBarChart, hbars: hBarChart };
  K.colors = { RED: RED, BLUE: BLUE, GOLD: GOLD, NAVY: NAVY };
})();
