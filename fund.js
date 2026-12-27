// FIRE fund tracker strip, shown above the dashboard. Data: fund-data.js (written daily by scripts/fund_value.py).
(function () {
  var F = window.FIRE_FUND, el = document.getElementById("fund");
  if (!F || !el) return;
  var C = { card: "#0d0d14", card2: "#111119", border: "#1a1a28", text: "#e4e4ec", mid: "#a6a6ba", green: "#22c55e", red: "#ef4444", gold: "#fbbf24" };
  function money(v) {
    if (v == null) return "–";
    var a = Math.abs(v), s = a >= 1e7 ? (a / 1e7).toFixed(2) + " Cr" : a >= 1e5 ? (a / 1e5).toFixed(1) + "L" : Math.round(a).toLocaleString("en-IN");
    return (v < 0 ? "-₹" : "₹") + s;
  }
  function pct(v) { return v == null ? "–" : (v > 0 ? "+" : "") + v.toFixed(1) + "%"; }
  function col(v) { return v == null ? C.text : v >= 0 ? C.green : C.red; }
  function day(d) { var m = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], p = d.split("-"); return +p[2] + " " + m[+p[1] - 1] + " " + p[0]; }
  function box(label, value, color, note) {
    return '<div style="background:' + C.card2 + ';border-radius:8px;padding:10px 12px;min-width:0">' +
      '<div style="font-size:11px;color:' + C.mid + '">' + label + '</div>' +
      '<div style="font-size:17px;font-weight:700;color:' + (color || C.text) + ';margin-top:2px;font-variant-numeric:tabular-nums">' + value + '</div>' +
      (note ? '<div style="font-size:11px;color:' + C.mid + ';margin-top:2px">' + note + '</div>' : '') + '</div>';
  }
  var PUB = !!window.FIRE_PUBLIC;  // public site: percentages only (Shubham, 28 Dec 2026); data comes from fund-data-public.js
  var DISC = '<div style="font-size:11px;color:' + C.mid + ';margin-top:4px">An AI-run portfolio: Claude is the fund head, as a public experiment. Not investment advice, not a fund open to investors. Paper-money tests are labelled as paper.</div>';
  if (PUB) {
    var started = F.started, ten = Math.min(100, F.toTenX || 0);
    var onP = started && F.pathPct != null && F.sinceStart != null ? F.sinceStart >= F.pathPct : null;
    el.innerHTML =
      '<div style="max-width:1200px;margin:0 auto;padding:12px 16px 0;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;color:' + C.text + '">' +
      '<div style="background:' + C.card + ';border:1px solid ' + C.border + ';border-radius:12px;padding:16px">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;align-items:baseline">' +
        '<div style="font-size:15px;font-weight:700">FIRE · the AI-run portfolio chasing 10x</div>' +
        '<div style="font-size:12px;color:' + C.mid + '">' + (started ? "Started " + day(F.startDate) : "The live record starts " + day(F.startOnOrAfter)) + ' · prices of ' + day(F.asOf) + '</div></div>' + DISC +
      '<div style="font-size:30px;font-weight:800;margin:6px 0 0;font-variant-numeric:tabular-nums;color:' + (started ? col(F.sinceStart) : C.text) + '">' + (started ? pct(F.sinceStart) : "Day 0") + '</div>' +
      '<div style="font-size:12px;color:' + C.mid + '">' + (started ? "since the start" : "Returns show from the first day's close") + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr));gap:8px;margin-top:10px">' +
        box("This month", pct(F.month), col(F.month)) + box("Since start", pct(F.sinceStart), col(F.sinceStart)) +
        box("This year", F.year == null ? "after 12 months" : pct(F.year), col(F.year)) + box("Record high", pct(F.recordPct), col(F.recordPct)) +
        box("50% a year path needs", pct(F.pathPct), onP == null ? C.text : onP ? C.green : C.red, onP == null ? "" : onP ? "On the path" : "Behind the path") +
        box("Nifty since start", pct(F.niftySinceStart), col(F.niftySinceStart)) +
      '</div>' +
      '<div style="margin-top:12px;font-size:12px;color:' + C.mid + ';display:flex;justify-content:space-between"><span>Progress to 10x</span><span>' + (started ? ten.toFixed(1) + '%' : '–') + '</span></div>' +
      '<div style="height:8px;background:' + C.card2 + ';border-radius:4px;margin-top:4px"><div style="height:8px;border-radius:4px;width:' + ten + '%;background:' + C.gold + '"></div></div>' +
      calls() + bot() + '</div></div>';
    return;
  }
  var s = F.start, prog = Math.min(100, F.progress || 0);
  var onPath = s && F.pathNeeded ? F.total >= F.pathNeeded : null;
  var head = s ? "Started " + day(s.date) + " at " + money(s.value_inr) : "Start value not set yet";
  var parts = [["Existing holdings (managers)", F.stocks],["Bank", F.bank], ["USDT", F.usdt != null && F.fx ? F.usdt * F.fx : null], ["Broker cash", F.broker]];
  var html =
    '<div style="max-width:1200px;margin:0 auto;padding:12px 16px 0;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;color:' + C.text + '">' +
    '<div style="background:' + C.card + ';border:1px solid ' + C.border + ';border-radius:12px;padding:16px">' +
    '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;align-items:baseline">' +
      '<div style="font-size:15px;font-weight:700">FIRE · the AI-run portfolio chasing 10x</div>' +
      '<div style="font-size:12px;color:' + C.mid + '">' + head + ' · prices of ' + day(F.asOf) + '</div></div>' +
    '<div style="font-size:11px;color:' + C.mid + ';margin-top:4px">An AI-run portfolio: Claude is the fund head, as a public experiment. Not investment advice, not a fund open to investors. Paper-money tests are labelled as paper.</div>' +
    '<div style="font-size:30px;font-weight:800;margin:6px 0 2px;font-variant-numeric:tabular-nums">' + money(F.total) + '</div>' +
    (F.complete ? '' : '<div style="font-size:12px;color:' + C.gold + ';margin-bottom:8px">Not the full fund yet. Waiting for: ' + F.waiting.join(", ") + '.</div>') +
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr));gap:8px;margin-top:8px">' +
      box("This month", pct(F.month), col(F.month)) +
      box("Since start", pct(F.sinceStart), col(F.sinceStart)) +
      box("This year", F.year == null ? "after 12 months" : pct(F.year), col(F.year)) +
      box("Record high", money(F.record)) +
      box("50% a year path", s ? money(F.pathNeeded) : "–", onPath == null ? C.text : onPath ? C.green : C.red, s ? (onPath ? "On the path" : "Behind the path") : "") +
      box("Nifty since start", pct(F.niftySinceStart), col(F.niftySinceStart)) +
    '</div>' +
    '<div style="margin-top:12px;font-size:12px;color:' + C.mid + ';display:flex;justify-content:space-between"><span>To ₹5 Cr</span><span>' + prog.toFixed(1) + '%</span></div>' +
    '<div style="height:8px;background:' + C.card2 + ';border-radius:4px;margin-top:4px"><div style="height:8px;border-radius:4px;width:' + prog + '%;background:' + C.gold + '"></div></div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:10px;font-size:12px;color:' + C.mid + '">' +
      parts.map(function (p) { return '<span>' + p[0] + ' <b style="color:' + C.text + '">' + money(p[1]) + '</b></span>'; }).join("") +
    '</div>' + calls() + bot() + '</div></div>';
  function bot() {
    var B = window.FIRE_BOT;
    if (!B) return "";
    var r = B.regime, row = function (name, val, start, note) {
      var p = start ? (val / start - 1) * 100 : null;
      return '<div style="display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-top:1px solid ' + C.border + ';font-size:13px">' +
        '<span><b>' + name + '</b> <span style="color:' + C.mid + '">' + esc(note) + '</span></span>' +
        '<span style="white-space:nowrap;font-variant-numeric:tabular-nums">' + (PUB ? '' : esc(val.toLocaleString("en-IN")) + ' ') + '<span style="color:' + col(p) + '">' + pct(p) + '</span></span></div>';
    };
    var s2 = B.S2, s3 = B.S3, s4 = B.S4;
    var crypto = Object.keys(s4.signals || {}).map(function (k) { return k.replace("-USD", "") + (s4.signals[k].on ? " above" : " below") + " its 200-day"; }).join(", ");
    return '<div style="border-top:1px solid ' + C.border + ';margin-top:14px;padding-top:12px">' +
      '<div style="font-size:14px;font-weight:700">Trading bot · paper money only</div>' +
      '<div style="font-size:12px;color:' + C.mid + ';margin:2px 0 8px">Close of ' + day(B.date) + '. Nifty ' + Math.round(r.nifty).toLocaleString("en-IN") +
        ' vs 200-day ' + Math.round(r.ma200).toLocaleString("en-IN") + ': <b style="color:' + (r.on ? C.green : C.red) + '">' + (r.on ? "risk on" : "risk off") + '</b>. ' +
        r.from_high + '% from its high, VIX ' + r.vix + '. Crash ladder: ' + B.ladder.map(function (l) { return l[0] + (l[1] ? " triggered" : " not yet"); }).join(", ") + '.</div>' +
      row("S2 Trend leaders", s2.value, s2.start, Object.keys(s2.positions).length + " stocks, " + s2.pending.length + " orders for next close") +
      row("S3 Crash hedge", s3.value, s3.start, s3.spread ? "Nifty put spread " + s3.spread.long_k + "/" + s3.spread.short_k + ", estimate price" : "no spread") +
      row("S4 Crypto trend ($)", s4.value_usd, s4.start_usd, crypto) +
      (s2.pending.length ? '<div style="font-size:12px;color:' + C.mid + ';margin-top:6px">Next close: ' + s2.pending.map(function (o) { return esc(o.side + " " + o.sym); }).join(", ") + '</div>' : '') +
      arena() + '</div>';
  }
  function arena() {
    var A = window.FIRE_ARENA;
    if (!A) return "";
    // FIRE Testing Lab section: three points, then it opens into its own sections.
    var R = window.FIRE_ROLLING, pts = window.FIRE_LAB_SUMMARY ? window.FIRE_LAB_SUMMARY() : [];
    var book = A.accounts.filter(function (a) { return a.book === "book"; }), chal = A.accounts.filter(function (a) { return a.book === "challenger"; });
    var bt = book.reduce(function (s, a) { return s + a.equity; }, 0), bs = book.length * A.start_each, bp = (bt / bs - 1) * 100;
    var usd = function (v) { return "$" + Number(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    var row = function (cells) { return '<tr>' + cells.map(function (c, i) { return '<td style="padding:5px 4px;border-top:1px solid ' + C.border + (i ? ';text-align:right;white-space:nowrap' : '') + '">' + c + '</td>'; }).join("") + '</tr>'; };
    var tbl = function (head, rows) { return '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:12px;margin-top:6px"><thead><tr>' + head.map(function (h, i) { return '<th style="padding:5px 4px;color:' + C.mid + ';font-weight:500;text-align:' + (i ? 'right' : 'left') + '">' + h + '</th>'; }).join("") + '</tr></thead><tbody>' + rows.join("") + '</tbody></table></div>'; };
    var live = tbl(["Strategy", "Equity", "Return", "Trades"], book.concat(chal).sort(function (x, y) { return y.equity - x.equity; }).map(function (a) {
      return row([esc(a.id + " " + a.name), usd(a.equity), '<span style="color:' + col(a.ret) + '">' + pct(a.ret * 100) + '</span>', a.n_trades]); }));
    var roll = R ? tbl(["Strategy (rolling backtest, real prices)", "30 days", "1 year", "Worst fall", "Leverage avg"], Object.keys(R.accounts).filter(function (k) { return R.accounts[k]["365"]; })
      .sort(function (x, y) { return R.accounts[y]["365"].ret - R.accounts[x]["365"].ret; }).slice(0, 8).map(function (k) {
        var r = R.accounts[k], y = r["365"], m = r["30"];
        return row([esc(k), m ? '<span style="color:' + col(m.ret) + '">' + pct(m.ret * 100) + '</span>' : "–", '<span style="color:' + col(y.ret) + '">' + pct(y.ret * 100) + '</span>', pct(y.mdd * 100), y.avg_lev ? y.avg_lev.toFixed(2) + "x" : "–"]); })) : "";
    return '<div style="border-top:1px solid ' + C.border + ';margin-top:14px;padding-top:12px">' +
      '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline"><span style="font-size:14px;font-weight:700">FIRE Testing Lab · paper money</span>' +
      '<span style="font-variant-numeric:tabular-nums;font-size:13px">Book ' + usd(bt) + ' <span style="color:' + col(bp) + '">' + pct(bp) + '</span></span></div>' +
      '<ul style="margin:6px 0 0;padding-left:18px;font-size:13px;line-height:1.55">' + pts.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join("") + '</ul>' +
      '<details style="margin-top:8px"><summary style="cursor:pointer;color:' + C.green + ';font-size:13px">Open the lab sections</summary>' +
      '<div style="font-size:12px;color:' + C.mid + ';margin-top:8px">Live paper accounts (the $10,000 book and your EMA challengers):</div>' + live +
      (roll ? '<div style="font-size:12px;color:' + C.mid + ';margin-top:10px">Rolling backtests, refreshed every 30 minutes:</div>' + roll : '') +
      '<div style="font-size:12px;margin-top:10px"><a href="testing.html" style="color:' + C.green + '">Full testing lab</a> · <a href="https://go4shubham.github.io/fire-testing-lab/" style="color:' + C.green + '">Live page on GitHub</a></div>' +
      '</details></div>';
  }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function calls() {
    var dz = F.decisions;
    if (!dz || !dz.calls) return "";
    var tone = { EXIT: C.red, HOLD: C.gold, KEEP: "#3b82f6", WAIT: C.gold, SKIP: C.mid, START: C.green, ADD: C.green, TRIM: C.red };
    return '<div style="border-top:1px solid ' + C.border + ';margin-top:14px;padding-top:12px">' +
      '<div style="font-size:14px;font-weight:700">Fund head calls for ' + esc(dz["for"]) + '</div>' +
      '<div style="font-size:12px;color:' + C.mid + ';margin:2px 0 8px">' + esc(dz.note) + ' These replace the older Decisions box below.</div>' +
      dz.calls.map(function (c) {
        return '<div style="display:flex;gap:10px;padding:6px 0;border-top:1px solid ' + C.border + ';font-size:13px;line-height:1.45">' +
          '<span style="min-width:44px;font-weight:700;color:' + (tone[c.a] || C.text) + '">' + esc(c.a) + '</span>' +
          '<span><b>' + esc(c.n) + (c.qty ? ' · ' + c.qty : '') + '</b> <span style="color:' + C.mid + '">' + esc(c.why) + '</span></span></div>';
      }).join("") + '</div>';
  }
  el.innerHTML = html;
})();
