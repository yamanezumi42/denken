/* 単元58「交流のつなぎ（3つ）」（textbook/make_tb.py が作る。手で直さない） */
TB_REG(58, function(H){
var NS = H.NS, Drawer = H.Drawer, n = H.n, clamp01 = H.clamp01, lerp = H.lerp, seriesPair = H.seriesPair, parallelPair = H.parallelPair, vdim = H.vdim, pv = H.pv, IOFF = H.IOFF, iSep = H.iSep, swapText = H.swapText, ZC = H.ZC, zband = H.zband, ztint = H.ztint, zpt = H.zpt, zones = H.zones, vOn = H.vOn, zoneTint = H.zoneTint, zSides = H.zSides, rngOf = H.rngOf, pick = H.pick, shuffled = H.shuffled, nice = H.nice, fmt = H.fmt, UNIT = H.UNIT, qv = H.qv, qf = H.qf, choices = H.choices, num = H.num, distinct = H.distinct, UNIT_CH = H.UNIT_CH, unitQ = H.unitQ, genQ = H.genQ;
// ---- 生成器の図の道具（textbook/gen/runtime.js の写し。名前の頭 tbGen_ だけ節ごと。手で直さない）
// K＝図の表（make_section.py が回路の形から作る）：vars＝動く数・items＝描く物・flows＝電流の通り道・von＝電圧の名前の鍵・bands＝帯の出し方
function tbGen_V(p, L, vars){
  return vars.map(function(v){
    if (v[0] === "m") return L[v[2]] !== undefined ? pv(p, v[1], 0) : 0;
    if (v[0] === "w") return Math.max(0, 1 - Math.abs(pv(p, v[1], 0) * (v[3] - 1) - v[2]));
    if (v[0] === "s") return pv(p, v[1], v[2]);
    if (v[0] === "a") return Math.max(0, 1 - Math.abs(pv(p, v[1], 0) - v[2]));
    return 1;
  });
}
function tbGen_O(V, vis){ var o = 1; (vis || []).forEach(function(a){ o *= a > 0 ? V[a - 1] : 1 - V[-a - 1]; }); return o; }
function tbGen_Lab(d, id, x, y, spec, p, k, o, anchor){
  if (spec === undefined || spec === null) return;
  var opt = anchor ? {anchor: anchor} : {};
  if (Array.isArray(spec)) swapText(d, id, x, y, spec[0], spec[1], pv(p, k + "v"), o, opt);
  else swapText(d, id, x, y, spec, null, 0, o, opt);
}
function tbGen_Cell(d, it, L, p, o){
  var N = it.n || it.k, s = N.indexOf("src") === 0 ? N.slice(3) : N, id = "c" + s, sw;
  if (it.dir === "h") {
    d.wire(id + ":L", [[it.xp, it.yp - 22], [it.xp, it.yp + 22]], {o: o});
    sw = d.wire(id + ":S", [[it.xm, it.ym - 11], [it.xm, it.ym + 11]], {o: o}); sw.style.strokeWidth = 4;
    var sg = it.xp < it.xm ? -1 : 1;
    if (L.pm) { d.text("pp" + s, it.sp ? it.sp[0] : it.xp + sg * 30, it.sp ? it.sp[1] : it.yp - 26, "+", {o: o}); d.text("pm" + s, it.sm ? it.sm[0] : it.xm - sg * 30, it.sm ? it.sm[1] : it.ym - 26, "−", {o: o}); }
    if (it.lab) tbGen_Lab(d, "e" + s, it.lab[0], it.lab[1], L[it.k], p, it.k, o, it.lab[2]);
    else tbGen_Lab(d, "e" + s, (it.xp + it.xm) / 2, it.yp + 42, L[it.k], p, it.k, o);
  } else {
    var sd = it.side || 1;
    d.wire(id + ":L", [[it.xp - 22, it.yp], [it.xp + 22, it.yp]], {o: o});
    sw = d.wire(id + ":S", [[it.xm - 11, it.ym], [it.xm + 11, it.ym]], {o: o}); sw.style.strokeWidth = 4;
    var sv = it.yp < it.ym ? -1 : 1;
    if (L.pm) { d.text("pp" + s, it.sp ? it.sp[0] : it.xp - sd * 36, it.sp ? it.sp[1] : it.yp + sv * 12, "+", {o: o}); d.text("pm" + s, it.sm ? it.sm[0] : it.xm - sd * 36, it.sm ? it.sm[1] : it.ym - sv * 12, "−", {o: o}); }
    if (it.lab) tbGen_Lab(d, "e" + s, it.lab[0], it.lab[1], L[it.k], p, it.k, o, it.lab[2]);
    else tbGen_Lab(d, "e" + s, it.xp + sd * 34, (it.yp + it.ym) / 2, L[it.k], p, it.k, o, sd > 0 ? "start" : "end");
  }
}
function tbGen_Res(d, it, L, p, o, V){
  var e;
  if (it.rot !== undefined) {
    e = d.el(it.n || it.k, "rect", "ink box");
    e.setAttribute("x", n(it.x - 30)); e.setAttribute("y", n(it.y - 12)); e.setAttribute("width", 60); e.setAttribute("height", 24);
    e.setAttribute("transform", "rotate(" + it.rot + " " + n(it.x) + " " + n(it.y) + ")"); d.style(e, {o: o});
  } else e = d.res(it.n || it.k, it.x, it.y, it.dir, {o: o});
  if (it.off) e.classList.toggle("dash", V[it.off - 1] >= 0.5);     // 外す動き：途中で点線に
  else if (it.dash) e.classList.add("dash");
  tbGen_Lab(d, (it.n || it.k) + "t", it.lab[0], it.lab[1], L[it.k], p, it.k, o, it.lab[2]);
}
// 電圧の矢印（低い方から高い方へ。矢じりは高い方）。横の抵抗＝上か下、縦の抵抗＝左か右
function tbGen_Vd(d, it, L, p, o){
  if (L[it.k] === undefined) return;
  var dd = pv(p, it.k + "d", 1), sd = it.side, w, N = it.n || it.k;
  if (it.dir === "h") {
    var ya = it.y + sd * 75;
    w = vdim(d, N + "d", it.x + it.hi * 72.5, it.x - it.hi * 72.5, it.y + sd * 10, it.y + sd * 85, ya, dd, {o: o});
    if (it.lab) tbGen_Lab(d, N + "t", it.lab[0], it.lab[1], L[it.k], p, it.k, o * w, it.lab[2]);
    else tbGen_Lab(d, N + "t", it.x, ya + sd * 25, L[it.k], p, it.k, o * w);
    return;
  }
  var yhi = it.y + it.hi * 72.5, ylo = it.y - it.hi * 72.5, x0 = it.x + sd * 10, x1 = it.x + sd * 85, xa = it.x + sd * 75;
  var e1 = Math.min(1, dd * 2), w2 = Math.max(0, dd * 2 - 1), xx = x0 + (x1 - x0) * e1;
  d.wire(N + "d:e", [[x0, yhi], [xx, yhi]], {o: e1 > 0 ? o : 0});
  d.wire(N + "d:f", [[x0, ylo], [xx, ylo]], {o: e1 > 0 ? o : 0});
  var Y = ylo + (yhi - ylo) * w2, sg = yhi > ylo ? 1 : -1, h = 11, s = "";
  if (w2 > 0.02) s = "M" + n(xa) + " " + n(ylo) + " V" + n(Y) + " M" + n(xa - 6) + " " + n(Y - sg * h) + " L" + n(xa) + " " + n(Y) + " L" + n(xa + 6) + " " + n(Y - sg * h);
  var a = d.el(N + "d:a", "path", "ink vdim"); a.setAttribute("d", s); d.style(a, {o: o});
  if (it.lab) tbGen_Lab(d, N + "t", it.lab[0], it.lab[1], L[it.k], p, it.k, o * w2, it.lab[2]);
  else tbGen_Lab(d, N + "t", xa + sd * 14, it.y, L[it.k], p, it.k, o * w2, sd > 0 ? "start" : "end");
}
function tbGen_I(d, it, L, p, o){
  if (L[it.k] === undefined) return;
  var oo = o * pv(p, it.k + "o", 1);
  d.arrow((it.n || it.k) + "a", it.x0, it.y0, it.x1, it.y1, {o: oo});
  tbGen_Lab(d, (it.n || it.k) + "t", it.lab[0], it.lab[1], L[it.k], p, it.k, oo, it.lab[2]);
}
// 寸法線（合成抵抗など）。両端の補助線が伸びてから、両矢印が中から外へ
function tbGen_Dim(d, it, L, p, o, V){
  if (L[it.k] === undefined) return;
  var v = pv(p, it.k + "d", 1), e1 = Math.min(1, v * 2), w = Math.max(0, v * 2 - 1), x1 = it.x1, x2 = it.x2, c = (x1 + x2) / 2;
  var y1 = it.y1m ? it.y1 + (it.y1m[0] - it.y1) * V[it.y1m[1] - 1] : it.y1, y2 = it.y2m ? it.y2 + (it.y2m[0] - it.y2) * V[it.y2m[1] - 1] : it.y2;
  var oo = e1 > 0 ? o : 0, N = it.n || it.k;
  d.wire(N + "d:e", [[x1, y1], [x1, y1 + (it.yt - y1) * e1]], {o: oo});
  d.wire(N + "d:f", [[x2, y2], [x2, y2 + (it.yt - y2) * e1]], {o: oo});
  var Lx = c - (c - x1) * w, Rx = c + (x2 - c) * w, h = 9, ya = it.ya, s = "";
  if (w > 0.02) s = "M" + n(Lx) + " " + ya + " H" + n(Rx) + " M" + n(Lx + h) + " " + (ya - 5) + " L" + n(Lx) + " " + ya + " L" + n(Lx + h) + " " + (ya + 5) +
      " M" + n(Rx - h) + " " + (ya - 5) + " L" + n(Rx) + " " + ya + " L" + n(Rx - h) + " " + (ya + 5);
  var a = d.el(N + "d:a", "path", "ink"); a.setAttribute("d", s); d.style(a, {o: o});
  tbGen_Lab(d, N + "t", c, it.ly, L[it.k], p, it.k, o * w);
}
// 縦の寸法線（外した抵抗の外側に、a・b から見た合成抵抗 R_ab など）。両端の補助線が伸びてから、両矢印が中から外へ
function tbGen_DimV(d, it, L, p, o){
  if (L[it.k] === undefined) return;
  var v = pv(p, it.k + "d", 1), e1 = Math.min(1, v * 2), w = Math.max(0, v * 2 - 1), y1 = it.y1, y2 = it.y2, c = (y1 + y2) / 2;
  var oo = e1 > 0 ? o : 0, N = it.n || it.k, xx = it.x1 + (it.xt - it.x1) * e1;
  d.wire(N + "d:e", [[it.x1, y1], [xx, y1]], {o: oo});
  d.wire(N + "d:f", [[it.x1, y2], [xx, y2]], {o: oo});
  var T = c - (c - y1) * w, B = c + (y2 - c) * w, h = 9, xa = it.xa, s = "";
  if (w > 0.02) s = "M" + n(xa) + " " + n(T) + " V" + n(B) + " M" + n(xa - 5) + " " + n(T + h) + " L" + n(xa) + " " + n(T) + " L" + n(xa + 5) + " " + n(T + h) +
      " M" + n(xa - 5) + " " + n(B - h) + " L" + n(xa) + " " + n(B) + " L" + n(xa + 5) + " " + n(B - h);
  var a = d.el(N + "d:a", "path", "ink"); a.setAttribute("d", s); d.style(a, {o: o});
  var lb = it.lab || [xa + it.sd * 10, c, it.sd > 0 ? "start" : "end"];
  tbGen_Lab(d, N + "t", lb[0], lb[1], L[it.k], p, it.k, o * w, lb[2]);
}
// 端子（白丸と名前）。名前も図の濃さに合わせる（前は d.term で名前の濃さが 1 のままで、入れ替えの図の名前が重なって出ていた）
function tbGen_Term(d, it, o){
  var N = "tm" + (it.n || it.k), sd = it.side < 0 ? -1 : 1;
  tbGen_Circ(d, N, it.x, it.y, 6, o);
  var lb = it.lab || [it.x + sd * 16, it.y, sd < 0 ? "end" : "start"];
  d.text(N + ":t", lb[0], lb[1], it.k, {o: o, anchor: lb[2] || "middle"});
}
// 電位を見る点（名前 L["p" + 鍵] = {v: 電位}）
function tbGen_Pt(d, it, L, p, o, Z){
  var P = L["p" + it.k], N = it.n || it.k; if (!P) return;
  var oo = o * pv(p, "p" + it.k + "o", 1), vo = oo * pv(p, "p" + it.k + "vo", 1);
  d.dot("d" + N, it.x, it.y, {o: oo});
  if (it.nl) {
    d.text("n" + N, it.nl[0], it.nl[1], it.k, {o: oo, anchor: it.nl[2] || "middle"});
    if (P.v !== undefined && it.vl) tbGen_Lab(d, "p" + N + "t", it.vl[0], it.vl[1], P.v, p, "p" + it.k, vo, it.vl[2]);
  } else if (it.dir === "v") {
    d.text("n" + N, it.x - 18, it.y, it.k, {o: oo, anchor: "end"});
    if (P.v !== undefined) tbGen_Lab(d, "p" + N + "t", it.x + 18, it.y, P.v, p, "p" + it.k, vo, "start");
  } else {
    d.text("n" + N, it.x, it.y + 30, it.k, {o: oo});
    if (P.v !== undefined) tbGen_Lab(d, "p" + N + "t", it.x, it.y - 32, P.v, p, "p" + it.k, vo);
  }
  var z = Z && Z[it.node] ? Z[it.node] : it.z;
  if (z) ztint(d, zpt(N), z);
}
function tbGen_Circ(d, id, x, y, r, o){
  var e = d.el(id, "circle", "ink term"); e.setAttribute("cx", n(x)); e.setAttribute("cy", n(y)); e.setAttribute("r", r); return d.style(e, {o: o});
}
// 電流源（丸の中の矢印）・検流計（丸に G）
function tbGen_JG(d, it, L, p, o){
  var N = it.n || it.k;
  tbGen_Circ(d, N, it.x, it.y, 22, o);
  if (it.t === "j") {
    var sg = it.fwd ? 1 : -1;
    if (it.dir === "h") d.arrow(N + ":a", it.x - sg * 13, it.y, it.x + sg * 13, it.y, {o: o});
    else d.arrow(N + ":a", it.x, it.y - sg * 13, it.x, it.y + sg * 13, {o: o});
  } else d.text(N + ":t", it.x, it.y, it.sym || "G", {o: o, size: 24});   // 丸の中の G は丸に入る大きさ（図の字のままだと丸からはみ出して帯にかかった）。sym＝電流計 A・電圧計 V（kit の Am・Vm。2026-11-12）
  var sd = it.side || 1;
  if (it.lab) tbGen_Lab(d, N + "t", it.lab[0], it.lab[1], L[it.k], p, it.k, o, it.lab[2]);
  else if (it.dir === "h") tbGen_Lab(d, N + "t", it.x, it.y - 40, L[it.k], p, it.k, o);
  else tbGen_Lab(d, N + "t", it.x + sd * 32, it.y, L[it.k], p, it.k, o, sd > 0 ? "start" : "end");
}
// スイッチ（動く数 0＝開・1＝閉。開くと刃が 30 度上がる）
function tbGen_Sw(d, it, L, p, o, V){
  var s = V[it.v - 1], ang = -(1 - s) * Math.PI / 6, dx = it.x1 - it.x0, dy = it.y1 - it.y0, Ln = Math.sqrt(dx * dx + dy * dy), ux = dx / Ln, uy = dy / Ln;
  var ex = it.x0 + (ux * Math.cos(ang) - uy * Math.sin(ang)) * Ln, ey = it.y0 + (ux * Math.sin(ang) + uy * Math.cos(ang)) * Ln;
  var N = it.n || it.k;
  d.wire(N, [[it.x0, it.y0], [ex, ey]], {o: o});
  tbGen_Circ(d, N + ":p0", it.x0, it.y0, 5, o); tbGen_Circ(d, N + ":p1", it.x1, it.y1, 5, o);
  if (it.lab) tbGen_Lab(d, N + "t", it.lab[0], it.lab[1], L[it.k], p, it.k, o, it.lab[2]);
  else if (it.dir === "h") tbGen_Lab(d, N + "t", (it.x0 + it.x1) / 2, it.y0 - 50, L[it.k], p, it.k, o);
  else tbGen_Lab(d, N + "t", it.x0 + 44, (it.y0 + it.y1) / 2, L[it.k], p, it.k, o, "start");
}
// 閉回路の向き（網の中の一周の矢印）。名前があれば真ん中に
function tbGen_Loop(d, it, L, p, o){
  var r = it.r, cw = it.cw, a0 = cw ? 200 : -20, a1 = cw ? a0 + 280 : a0 - 280, R = Math.PI / 180;
  var P0 = [it.cx + r * Math.cos(a0 * R), it.cy + r * Math.sin(a0 * R)], P1 = [it.cx + r * Math.cos(a1 * R), it.cy + r * Math.sin(a1 * R)];
  var N = it.n || it.k, e = d.el(N, "path", "ink"); e.setAttribute("d", "M" + n(P0[0]) + " " + n(P0[1]) + " A" + r + " " + r + " 0 1 " + (cw ? 1 : 0) + " " + n(P1[0]) + " " + n(P1[1]));
  e.style.fill = "none"; d.style(e, {o: o});
  var tx = cw ? -Math.sin(a1 * R) : Math.sin(a1 * R), ty = cw ? Math.cos(a1 * R) : -Math.cos(a1 * R), h = d.el(N + ":h", "path", "ink head");
  h.setAttribute("d", "M" + n(P1[0] + tx * 5) + " " + n(P1[1] + ty * 5) + " L" + n(P1[0] - tx * 9 - ty * 7) + " " + n(P1[1] - ty * 9 + tx * 7) +
    " L" + n(P1[0] - tx * 9 + ty * 7) + " " + n(P1[1] - ty * 9 - tx * 7) + " Z"); d.style(h, {o: o});
  tbGen_Lab(d, N + "t", it.cx, it.cy, L[it.k], p, it.k, o);
}
// 練習で値が変わる図（L._v＝{部品の鍵: 値}）：回路を解き直して、帯の色（電位の高い順）を決め直す
function tbGen_Zones(L, K, V){
  var vv = L._v; if (!vv || !K.net) return null;
  var act = K.net.filter(function(e){ return tbGen_O(V, e[5]) >= 0.5; }), nodes = {}, nn = 0, i, j, k;
  act.forEach(function(e){ [e[2], e[3]].forEach(function(x){ if (!(x in nodes)) nodes[x] = nn++; }); });
  var srcs = act.filter(function(e){ return e[0] === "E"; }), N = nn + srcs.length, A = [], b = [];
  for (i = 0; i < N; i++) { A.push([]); for (j = 0; j < N; j++) A[i].push(i === j && i < nn ? 1e-9 : 0); b.push(0); }
  var val = function(e){ return vv[e[1]] !== undefined ? +vv[e[1]] : e[4]; };
  act.forEach(function(e){
    var a = nodes[e[2]], c = nodes[e[3]];
    if (e[0] === "R" || e[0] === "G" || e[0] === "C") { var g = e[0] === "C" ? 1e6 : 1 / val(e); A[a][a] += g; A[c][c] += g; A[a][c] -= g; A[c][a] -= g; }
    else if (e[0] === "J") { b[a] -= val(e); b[c] += val(e); }
  });
  srcs.forEach(function(e, q){ var a = nodes[e[2]], c = nodes[e[3]], r = nn + q; A[a][r] -= 1; A[r][a] += 1; A[c][r] += 1; A[r][c] -= 1; b[r] = val(e); });
  for (k = 0; k < N; k++) {
    var m = k; for (i = k + 1; i < N; i++) if (Math.abs(A[i][k]) > Math.abs(A[m][k])) m = i;
    var t = A[k]; A[k] = A[m]; A[m] = t; t = b[k]; b[k] = b[m]; b[m] = t;
    if (Math.abs(A[k][k]) < 1e-15) return null;
    for (i = 0; i < N; i++) if (i !== k) { var f = A[i][k] / A[k][k]; if (f) { for (j = k; j < N; j++) A[i][j] -= f * A[k][j]; b[i] -= f * b[k]; } }
  }
  var pot = {}, used = {}, Z = {};
  Object.keys(nodes).forEach(function(x){ pot[x] = Math.round(b[nodes[x]] / A[nodes[x]][nodes[x]] * 1e6) / 1e6; });
  K.items.forEach(function(it){ if (it.t === "z" && it.node in pot && tbGen_O(V, it.vis) > 0) used[pot[it.node]] = 1; });
  var vals = Object.keys(used).map(Number).sort(function(x, y){ return y - x; }), n2 = vals.length;
  var names = n2 <= 1 ? ["lo"] : n2 === 2 ? ["hi", "lo"] : ["hi"].concat(vals.slice(1, -1).map(function(_, q){ return ["mid", "mid2", "mid3"][q % 3]; }), ["lo"]);
  Object.keys(pot).forEach(function(x){ var q = vals.indexOf(pot[x]); if (q >= 0) Z[x] = names[q]; });
  return Z;
}
function tbGen_Draw(d, p, L, K){
  var V = tbGen_V(p, L, K.vars), on = K.bands === "always" ? 1 : K.bands === "volt" ? (vOn(L, K.von) ? 1 : 0) : 0;
  var hasV = function(k){ return L["p" + k] && L["p" + k].v !== undefined; };   // 名前だけの点（{}）は帯の決まりに数えない（2026-11-04）
  var anyPt = K.bands !== "never" && (K.pts || []).some(hasV), Z = tbGen_Zones(L, K, V);
  K.items.forEach(function(it){
    var o = tbGen_O(V, it.vis), oz;
    if (it.t === "z") {
      if (anyPt) {
        var ks = it.pts.filter(hasV); if (!ks.length) return;
        oz = Math.max.apply(null, ks.map(function(k){ return pv(p, "p" + k + "o", 1); }));
      } else { if (!on) return; oz = 1; }
      zband(d, it.id, it.lines, Z && Z[it.node] ? Z[it.node] : it.z, o * oz);
    } else if (it.t === "w") { var e = d.wire(it.id, it.pts, {o: o}); if (it.dash) e.classList.add("dash"); }
    else if (it.t === "d") d.dot(it.id, it.x, it.y, {o: o});
    else if (it.t === "r") tbGen_Res(d, it, L, p, o, V);
    else if (it.t === "e") tbGen_Cell(d, it, L, p, o);
    else if (it.t === "v") tbGen_Vd(d, it, L, p, o);
    else if (it.t === "i") tbGen_I(d, it, L, p, o);
    else if (it.t === "dim") tbGen_Dim(d, it, L, p, o, V);
    else if (it.t === "p") tbGen_Pt(d, it, L, p, o, Z);
    else if (it.t === "j" || it.t === "g") tbGen_JG(d, it, L, p, o);
    else if (it.t === "s") tbGen_Sw(d, it, L, p, o, V);
    else if (it.t === "T") tbGen_Term(d, it, o);
    else if (it.t === "dimv") tbGen_DimV(d, it, L, p, o);
    else if (it.t === "l") tbGen_Loop(d, it, L, p, o);
    else if (it.t === "cap" && !it.f) d.text(it.id, it.x, it.y, it.s, {o: o});   // 並べた図の見出し（図1・図2。kit の side(..., cap=…)。2026-11-12）
    // ↑ 2026-11-14 静電気のつなぎ：コンデンサ（figkit_cap の部品＝t:"cap"・f:"cap"。figs.js の tbFig_Cap が描く）を見出しと取り違えない（!it.f）。
    //   前は回路の中のコンデンサごとに、極板の線と同じ id の字（中身 undefined）を作っていた（凍結の runtime_u31.js には見出しが無いので単元17・18 は前から無事）
  });
}
// 電流の通り道：動く数の組（0.5 以上か）ごとに作った物から、今の組の物
function tbGen_Flow(p, L, K){
  var V = tbGen_V(p, L, K.vars);
  for (var i = 0; i < K.flows.length; i++) {
    var f = K.flows[i];
    if (f.c.every(function(a){ return (a > 0 ? V[a - 1] : 1 - V[-a - 1]) >= 0.5; })) return {o: pv(p, "co"), base: K.base, paths: f.paths};
  }
  return {o: 0, base: K.base, paths: []};
}
// ---- 回路でない図の型の道具（textbook/gen/figs.js。gen/figkit.py の図。名前の頭 tbFig_。tb_secunit.py がその図のある単元に1つだけ入れる）
// 部品（K.items の f）：ln 折れ線（fill＝塗り）・ar 矢印（two＝両矢印）・c 丸（sign・sk＝中の記号）・tx 決まった文字・lb 名前（L[k]）。
// 濃さ＝vis（alt の図の番号）×o（動く数の積）×no（1−動く数）×need（その名前が無いと出さない）。mv＝[[動く数, dx, dy], …] だけずれる。
// sel・var＝名前の値（L[sel]。一覧は "|" でつなぐ）で形を替える（値が無い時は dflt、それも無ければ出さない）。
// gr＝矢印が伸びる（動く数 0→1）・sc＝[動く数, 倍]（矢印の長さ）・mve＝矢印の先だけずれる・col＝線の色（強調の時は強調の色）。
var TBF_FILL = {area: ["rgba(116,192,252,.35)", "rgba(255,146,43,.45)"], pos: ["#ffc9c9", "#ffd8a8"], neg: ["#d0ebff", "#ffd8a8"],
                gray: ["rgba(173,181,189,.35)", "rgba(255,146,43,.45)"], med: ["rgba(178,242,187,.45)", "rgba(255,146,43,.35)"],
                n: ["#ffc9c9", "#ffd8a8"], s: ["#d0ebff", "#ffd8a8"], core: ["rgba(206,212,218,.55)", "rgba(255,146,43,.45)"],
                hi: ["#ffa8a8", "#ffa8a8"], lo: ["#ced4da", "#ced4da"], mid: ["#b197fc", "#b197fc"]};
function tbFig_Op(p, L, it){
  var o = 1;
  (it.o || []).forEach(function(k){ o *= pv(p, k, 1); });
  (it.no || []).forEach(function(k){ o *= 1 - pv(p, k, 0); });
  if (it.need && (L[it.need] === undefined || L[it.need] === null || L[it.need] === "")) o = 0;
  if (it.hide && L[it.hide[0]] !== undefined && L[it.hide[0]] !== null && L[it.hide[0]] !== "") o *= 1 - pv(p, it.hide[1], 1);   // その名前が出ると消える
  return o;
}
function tbFig_Sel(L, it, p){
  if (!it.sel) return it;
  // 名前の値が [前, 後] の時は p[鍵+"v"]（0.5 で替わる）
  var key = [].concat(it.sel).map(function(k){ var v = L[k]; if (Array.isArray(v)) v = v[pv(p || {}, k + "v", 0) >= 0.5 ? 1 : 0];
    return v === undefined || v === null ? "" : String(v); }).join("|"), ov = it.var[key];
  if (!ov && it.dflt !== undefined) ov = it.var[it.dflt];
  if (!ov) return null;
  return Object.assign({}, it, ov);
}
// コンデンサ（figkit_cap.py の C）：練習の vals・lab の _v は静電容量なので、抵抗 1/値 として解く
function tbFig_CapL(L, K){
  if (!L._v) return L;
  var ck = K.items.filter(function(it){ return it.f === "cap"; }).map(function(it){ return it.k; });
  if (!ck.length) return L;
  var v = Object.assign({}, L._v);
  ck.forEach(function(k){ if (v[k] !== undefined) v[k] = 1 / +v[k]; });
  return Object.assign({}, L, {_v: v});
}
function tbFig_Cap(d, it, L, p, o){
  var x = it.x, y = it.y, G = 7, P = 18, h = it.dir === "h", k = it.n || it.k, a, b;
  var A = function(s, t){ return h ? [x + s, y + t] : [x + t, y + s]; };
  if (it.rot !== undefined) { var ca = Math.cos(it.rot * Math.PI / 180), sa = Math.sin(it.rot * Math.PI / 180);   // 斜めの辺（Δ・Y）
    A = function(s, t){ return [x + s * ca - t * sa, y + s * sa + t * ca]; }; }
  d.wire(k + ":l1", [A(-30, 0), A(-G, 0)], {o: o}); d.wire(k + ":l2", [A(G, 0), A(30, 0)], {o: o});
  a = d.wire(k, [A(-G, -P), A(-G, P)], {o: o}); b = d.wire(k + ":b", [A(G, -P), A(G, P)], {o: o});
  a.style.strokeWidth = 5; b.style.strokeWidth = 5;
  tbGen_Lab(d, k + "t", it.lab[0], it.lab[1], L[it.k], p, it.k, o, it.lab[2]);
  var pre = function(s, c){ return Array.isArray(s) ? s.map(function(z){ return z ? c + z : z; }) : s ? c + s : s; }, F = it.F || 27;
  var sf = it.n ? it.n.slice(it.k.length) : "";      // alt・side の2つ目からの図（id の後ろに付ける）
  if (it.q && L[it.q] !== undefined && pv(p, "qd", 1) > 0) {
    var sp = it.fh ? -1 : 1;
    if (h) { tbGen_Lab(d, it.q + "p" + sf, x + sp * (G + 4), y + 18 + 0.55 * F, pre(L[it.q], "+"), p, it.q, o, sp < 0 ? "end" : "start");
             tbGen_Lab(d, it.q + "m" + sf, x - sp * (G + 4), y + 18 + 0.55 * F, pre(L[it.q], "-"), p, it.q, o, sp < 0 ? "start" : "end"); }
    else { tbGen_Lab(d, it.q + "p" + sf, x + 20, y + sp * (G + 0.6 * F), pre(L[it.q], "+"), p, it.q, o, "start");
           tbGen_Lab(d, it.q + "m" + sf, x + 20, y - sp * (G + 0.6 * F), pre(L[it.q], "-"), p, it.q, o, "start"); }
  }
  if (it.w && L[it.w] !== undefined) {
    var nq = it.q && L[it.q] !== undefined ? 1 : 0;
    if (h) tbGen_Lab(d, it.w + "t" + sf, x, y + 18 + (0.55 + 1.15 * nq) * F, L[it.w], p, it.w, o * pv(p, it.w + "d", 1));
    else tbGen_Lab(d, it.w + "t" + sf, x + 20, y + (nq ? 2 : 0) * 0.6 * F, L[it.w], p, it.w, o * pv(p, it.w + "d", 1), "start");
  }
}
// コイル（figkit_tr.py の L）：山が4つの線。opp＝電流と逆向きの短い矢印（流れを妨げる働き）
function tbFig_Ind(d, it, L, p, o){
  var x = it.x, y = it.y, h = it.dir === "h", k = it.n || it.k, pts = [], i, a;
  var A = function(s, t){ return h ? [x + s, y + t] : [x + t, y + s]; };
  pts.push(A(-30, 0));
  for (i = 0; i < 4; i++) for (a = 0; a <= 8; a++) { var th = Math.PI * a / 8; pts.push(A(-30 + i * 15 + 7.5 - 7.5 * Math.cos(th), -9 * Math.sin(th))); }
  pts.push(A(30, 0));
  d.wire(k, pts, {o: o});
  tbGen_Lab(d, k + "t", it.lab[0], it.lab[1], L[it.k], p, it.k, o, it.lab[2]);
  if (it.opp) { var c = it.cd || 1, q0 = A(c * 22, -34), q1 = A(-c * 22, -34); d.arrow(k + ":opp", q0[0], q0[1], q1[0], q1[1], {o: o * pv(p, "oppd", 1)}); }
}
// 切り替えスイッチ（figkit_tr.py の Sw2）：b の接点と a・b の名前
function tbFig_Sw2(d, it, L, p, o){
  var k = it.n || it.k, h = it.dir === "h", bx = h ? it.x1 : it.x1 + 40, by = h ? it.y1 + 40 : it.y1;
  var e = d.el(k + ":cb", "circle", "ink term"); e.setAttribute("cx", n(bx)); e.setAttribute("cy", n(by)); e.setAttribute("r", 5); d.style(e, {o: o});
  // 名前 a・b の場所は生成器（figkit_tr.py の _tr_obstacles）が選ぶ（it.la・it.lb）。2026-11-06 単元26：前の決まった場所は、a が開いた刃の先に重なった
  if (L.a !== undefined) { if (it.la) tbGen_Lab(d, k + ":ta", it.la[0], it.la[1], L.a, p, "a", o, it.la[2]); else d.text(k + ":ta0", it.x1, it.y1 - (h ? 26 : 24), L.a, {o: o}); }
  if (L.b !== undefined) { if (it.lb) tbGen_Lab(d, k + ":tb", it.lb[0], it.lb[1], L.b, p, "b", o, it.lb[2]); else d.text(k + ":tb0", bx + 20, by + (h ? 6 : 0), L.b, {o: o, anchor: "start"}); }
}
function tbFig_Draw(d, p, L, K){
  L = tbFig_TexL(tbFig_CapL(L, K));
  tbGen_Draw(d, p, L, K);
  var V = tbGen_V(p, L, K.vars);
  K.items.forEach(function(it0){
    if (it0.sw2) tbFig_Sw2(d, it0, L, p, tbGen_O(V, it0.vis));
    if (!it0.f) return;
    var o0 = tbGen_O(V, it0.vis);
    if (it0.f === "cap") { tbFig_Cap(d, it0, L, p, o0); return; }
    if (it0.f === "ind") { tbFig_Ind(d, it0, L, p, o0); return; }
    if (it0.f === "ac") { tbFig_AC(d, it0, L, p, o0); return; }
    if (it0.f === "wave") { tbFig_Wave(d, it0, L, p, o0); return; }
    if (it0.f === "phasor") { tbFig_Phasor(d, it0, L, p, o0); return; }
    if (it0.f === "xg") { tbFig_Xg(d, it0, L, p, o0); return; }
    var it = tbFig_Sel(L, it0, p), o = tbGen_O(V, it0.vis) * tbFig_Op(p, L, it0), e;
    if (!it) { it = it0; o = 0; }
    var dx = 0, dy = 0;
    (it.mv || []).forEach(function(m){ var v = pv(p, m[0], 0); dx += v * m[1]; dy += v * m[2]; });
    if (it.f === "ln") {
      var pts = it.pts.map(function(q){ return [q[0] + dx, q[1] + dy]; });
      if (it.close) pts = pts.concat([pts[0]]);
      if (it.tt) { var nn = Math.max(2, Math.ceil(pts.length * pv(p, it.tt, 1))); if (pv(p, it.tt, 1) <= 0.001) o = 0; pts = pts.slice(0, nn); }   // 線が左から引かれる
      e = d.wire(it.id, pts, {o: o});
      e.classList.toggle("dash", !!it.dash);
      e.style.strokeWidth = it.w ? it.w : "";
      var lc = it.col;
      if (it.zc) {          // 帯の色を L._v の値で（zc＝[高い方なら赤の鍵, 比べる鍵]。"" は決まった色）。_v が無ければ出さない
        if (!L._v) e.style.opacity = 0;
        else if (it.zc[0]) lc = +L._v[it.zc[0]] >= +L._v[it.zc[1]] ? "#ffa8a8" : "#b197fc";
      }
      e.style.stroke = lc && !e.classList.contains("on") ? lc : "";
      if (it.fill) { var c = TBF_FILL[it.fill] || [it.fill, it.fill]; e.style.fill = e.classList.contains("on") ? c[1] : c[0]; }
      else e.style.fill = "none";
    } else if (it.f === "ar") {
      var x0 = it.x0 + dx, y0 = it.y0 + dy, x1 = it.x1 + dx, y1 = it.y1 + dy;
      (it.mve || []).forEach(function(m){ var v = pv(p, m[0], 0); x1 += v * m[1]; y1 += v * m[2]; });
      var s = 1;
      if (it.gr) s *= pv(p, it.gr, 1);
      if (it.sc) s *= 1 + (it.sc[1] - 1) * pv(p, it.sc[0], 0);
      if (s < 0.03) o = 0;
      s = Math.max(s, 0.03);
      x1 = x0 + (x1 - x0) * s; y1 = y0 + (y1 - y0) * s;
      if (it.two) {
        var ddx = x1 - x0, ddy = y1 - y0, Ln = Math.sqrt(ddx * ddx + ddy * ddy) || 1, ux = ddx / Ln, uy = ddy / Ln;
        d.arrow(it.id, x0 + ux * 6, y0 + uy * 6, x1, y1, {o: o});
        var h2 = d.el(it.id + ":h2", "path", "ink head");
        h2.setAttribute("d", "M" + n(x0) + " " + n(y0) + " L" + n(x0 + ux * 13 - uy * 7) + " " + n(y0 + uy * 13 + ux * 7) + " L" + n(x0 + ux * 13 + uy * 7) + " " + n(y0 + uy * 13 - ux * 7) + " Z");
        d.style(h2, {o: o});
      } else d.arrow(it.id, x0, y0, x1, y1, {o: o});
      var a = d.els[it.id], h = d.els[it.id + ":h"];
      a.style.strokeWidth = it.w ? it.w : "";
      var col = it.col && !a.classList.contains("on") ? it.col : "";
      a.style.stroke = col; h.style.stroke = col; h.style.fill = col;
    } else if (it.f === "c") {
      var sg = it.sign, fl = it.fill;
      if (it.sk) { var v = L[it.sk]; sg = v === "+" ? "+" : v === "-" || v === "−" ? "−" : v ? String(v) : ""; if (v === "+") fl = "pos"; else if (v === "-" || v === "−") fl = "neg"; }
      e = d.el(it.id, "circle", fl === "k" ? "dot" : "ink term");
      e.setAttribute("cx", n(it.cx + dx)); e.setAttribute("cy", n(it.cy + dy)); e.setAttribute("r", it.r);
      d.style(e, {o: o});
      e.style.fill = fl === "n" ? "none" : TBF_FILL[fl] ? TBF_FILL[fl][e.classList.contains("on") ? 1 : 0] : "";
      if (sg) d.text(it.id + ":t", it.cx + dx, it.cy + dy + 1, sg, {o: o, size: Math.round(it.r * 1.25)});
      else if (d.els[it.id + ":t"]) d.text(it.id + ":t", it.cx + dx, it.cy + dy, "", {o: 0});
    } else if (it.f === "tx") {
      d.text(it.id, it.x + dx, it.y + dy, it.s, {o: o, anchor: it.anc, size: it.size});
    } else if (it.f === "lb") {
      var sp = L[it.k];
      if (it.pre && sp) sp = Array.isArray(sp) ? sp.map(function(z){ return z ? it.pre + z : z; }) : it.pre + sp;   // 名前の前に付ける文字（電荷の + と -）
      tbGen_Lab(d, it.id, it.x + dx, it.y + dy, sp, p, it.k, o, it.anc);
    }
  });
}
// ---- 交流の図（figkit_ac.py）：wave・phasor・xgraph・交流電源。形は L の数の鍵から描く
// 図の名前の TeX の書き方（\dfrac{a}{b}・\sqrt{2} など）を図の文字に直す（図の文字は KaTeX でない）
function tbFig_Tex(s){
  if (typeof s !== "string" || s.indexOf("\\") < 0) return s;
  var t = s, k;
  for (k = 0; k < 4; k++) t = t.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2");
  t = t.replace(/\\sqrt\{([^{}]*)\}/g, "√$1").replace(/\\sqrt/g, "√").replace(/\\(sin|cos|tan)/g, "$1 ").replace(/\\pi/g, "π")
       .replace(/\\omega/g, "ω").replace(/\\theta/g, "θ").replace(/\\varphi|\\phi/g, "φ").replace(/\\cdot/g, "·").replace(/\\times/g, "×")
       .replace(/\\[,;!]/g, " ").replace(/\\left|\\right/g, "").replace(/\\[a-zA-Z]+/g, "");
  return t.replace(/\s+/g, " ").trim();
}
function tbFig_TexL(L){
  var o = {}, k;
  for (k in L) { var v = L[k]; o[k] = Array.isArray(v) ? v.map(tbFig_Tex) : tbFig_Tex(v); }
  return o;
}
function tbFig_Num(v, d){ if (Array.isArray(v)) v = v[0]; var x = typeof v === "number" ? v : parseFloat(v); return isFinite(x) ? x : d; }
function tbFig_Pick(L, p, k){ var v = L[k]; if (!Array.isArray(v)) return v; var i = Math.round(pv(p, k + "v", 0)); return v[Math.max(0, Math.min(v.length - 1, i))]; }
function tbFig_Lb(d, id, x, y, L, p, k, o, anc){
  var v = L[k]; if (v === undefined || v === null || v === "") return;
  if (Array.isArray(v) && v.length === 3) { var i = Math.round(pv(p, k + "v", 0));
    v.forEach(function(s, j){ d.text(id + "t" + j, x, y, s, {o: o * (j === i ? 1 : 0), anchor: anc}); }); return; }
  tbGen_Lab(d, id + "t", x, y, v, p, k, o, anc);
}
function tbFig_Poly(d, id, pts, o, col, w, dash){
  var e = d.wire(id, pts, {o: o}); e.classList.toggle("dash", !!dash); e.style.strokeWidth = w || "";
  e.style.stroke = col && !e.classList.contains("on") ? col : ""; e.style.fill = "none"; return e;
}
function tbFig_Arr(d, id, x0, y0, x1, y1, o, col, w, dash){
  d.arrow(id, x0, y0, x1, y1, {o: o});
  var a = d.els[id], h = d.els[id + ":h"]; a.style.strokeWidth = w || ""; a.classList.toggle("dash", !!dash);
  var c = col && !a.classList.contains("on") ? col : ""; a.style.stroke = c; h.style.stroke = c; h.style.fill = c;
}
var TBF_COL = {black: "", red: "#c92a2a", blue: "#1971c2", gray: "#868e96", "": ""};
// 交流電源（丸の中に正弦波）
function tbFig_AC(d, it, L, p, o){
  var k = it.n || it.k, s = k.indexOf("src") === 0 ? k.slice(3) : k, x = (it.xp + it.xm) / 2, y = (it.yp + it.ym) / 2, r = 18, pts = [], i;
  var e = d.el("c" + s + ":L", "circle", "ink term"); e.setAttribute("cx", n(x)); e.setAttribute("cy", n(y)); e.setAttribute("r", r); d.style(e, {o: o});
  for (i = 0; i <= 20; i++) pts.push([x - 10 + 20 * i / 20, y - 6 * Math.sin(2 * Math.PI * i / 20)]);
  d.wire("c" + s + ":S", pts, {o: o});
  var lx, ly, la;
  if (it.lab) { lx = it.lab[0]; ly = it.lab[1]; la = it.lab[2]; }
  else if (it.dir === "h") { lx = x; ly = y + 46; la = undefined; }
  else { lx = x + (it.side || 1) * 36; ly = y; la = (it.side || 1) > 0 ? "start" : "end"; }
  tbGen_Lab(d, "e" + s, lx, ly, L[it.k], p, it.k, o, la);
  // 2026-11-07 単元27：字の大きい図で、長い名前（v=100√2 sin ωt）が丸にかかった（27-6 の例題）→ 字の箱を測り、丸から離れる向きへずらす
  var b = tbFig_TBox(d, ["e" + s + "0", "e" + s + "1"]);
  if (b) {
    var m = r + 6, c = [x - m, y - m, x + m, y + m], hh = b[3] - b[1], t = [b[0], b[1] + 0.16 * hh, b[2], b[3] - 0.14 * hh];
    if (Math.min(t[2], c[2]) - Math.max(t[0], c[0]) > 0 && Math.min(t[3], c[3]) - Math.max(t[1], c[1]) > 0) {
      var cx = (b[0] + b[2]) / 2 - x, cy = (b[1] + b[3]) / 2 - y, dx = 0, dy = 0;
      if (Math.abs(cy) * (b[2] - b[0]) >= Math.abs(cx) * hh) dy = cy >= 0 ? c[3] - t[1] : c[1] - t[3];
      else dx = cx >= 0 ? c[2] - t[0] : c[0] - t[2];
      tbGen_Lab(d, "e" + s, lx + dx, ly + dy, L[it.k], p, it.k, o, la);
    }
  }
}
// ---- 名前の置き場所（交流の図：波形・ベクトル図。2026-11-07 単元27 のまとめ役）
// 前は名前を決まった場所に描いたので、目盛りの名前どうし・点の名前と波の名前・名前と線が重なり、図の枠の外にも出た（27-1・27-4〜27-6）。
// → 線と点を先に描き、名前を1つずつ候補の場所に置く。字の箱を測り（getBBox）、線・点・先に置いた名前・図の枠（viewBox）にかからない
// 最初の候補へ。どれもかかる時は、かかる数の一番少ない候補。重なりの決まりは check_tb_slides の labov と同じ（字の箱の上 16%・下 14% を削る）。
// 候補 [x, y, ux, uy, g]＝点 (x, y) から向き (ux, uy)（-1・0・1）へ、字の箱の端を g 離す（0 の向きは真ん中をそろえる。g が負の時は字の高さの -g 倍）。
function tbFig_Room(d){
  var vb = d.svg && d.svg.getAttribute("viewBox"), b = vb ? vb.split(/[\s,]+/).map(Number) : null;
  var sw = parseFloat(d.g && d.g.getAttribute("stroke-width")) || 3.2;
  return {segs: [], boxes: [], sw: sw, vb: b && b.length === 4 && b[2] > 0 ? [b[0], b[1], b[0] + b[2], b[1] + b[3]] : null};
}
// 字の箱（id の文字のうち見えている物を合わせた箱。見えている物が無い時は全部。測れない時＝隠れた図は字の数から見積もる）
// 2026-11-07 単元28：[前, 後] の両方を合わせると、まだ出ていない長い後の名前（1/400）の分まで場所をふさぎ、点の名前の置き場所が無くなった（28-1）
function tbFig_TBox(d, ids){
  var b = null, live = ids.filter(function(id){ var e = d.els[id]; return e && d.seen[id] && e.textContent; });
  var vis = live.filter(function(id){ return parseFloat(d.els[id].style.opacity) > 0.02; });
  (vis.length ? vis : live).forEach(function(id){
    var e = d.els[id], r = null;
    try { var q = e.getBBox(); if (q.width > 0 && q.height > 0) r = [q.x, q.y, q.x + q.width, q.y + q.height]; } catch (er) {}
    if (!r) {
      var fs = parseFloat(getComputedStyle(e).fontSize) || 30, w = e.textContent.length * 0.6 * fs, x = +e.getAttribute("x"), y = +e.getAttribute("y"), an = e.getAttribute("text-anchor");
      var x0 = an === "start" ? x : an === "end" ? x - w : x - w / 2; r = [x0, y - 0.6 * fs, x0 + w, y + 0.6 * fs];
    }
    b = b ? [Math.min(b[0], r[0]), Math.min(b[1], r[1]), Math.max(b[2], r[2]), Math.max(b[3], r[3])] : r;
  });
  return b;
}
function tbFig_Trim(b){ var h = b[3] - b[1]; return [b[0], b[1] + 0.16 * h, b[2], b[3] - 0.14 * h]; }
function tbFig_SegHit(g, r){
  var w = g[4], q = [r[0] - w, r[1] - w, r[2] + w, r[3] + w], x0 = g[0], y0 = g[1], dx = g[2] - x0, dy = g[3] - y0, t0 = 0, t1 = 1, i;
  var P = [[-dx, x0 - q[0]], [dx, q[2] - x0], [-dy, y0 - q[1]], [dy, q[3] - y0]];
  for (i = 0; i < 4; i++) {
    var a = P[i][0], v = P[i][1];
    if (Math.abs(a) < 1e-9) { if (v < 0) return false; continue; }
    var t = v / a; if (a < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return t1 - t0 > 1e-6;
}
function tbFig_Hits(R, b){
  var t = tbFig_Trim(b), s = 0, m = [t[0] - 3, t[1] - 3, t[2] + 3, t[3] + 3];
  if (R.vb && (b[0] < R.vb[0] + 2 || b[2] > R.vb[2] - 2 || b[1] < R.vb[1] + 2 || b[3] > R.vb[3] - 2)) s += 100;
  R.boxes.forEach(function(q){ if (Math.min(m[2], q[2]) - Math.max(m[0], q[0]) > 0 && Math.min(m[3], q[3]) - Math.max(m[1], q[1]) > 0) s++; });
  R.segs.forEach(function(g){ if (tbFig_SegHit(g, m)) s++; });
  return s;
}
// 置き場所の障害物：線（折れ線・太さ w）・矢印（矢じりも）・点（半径 r）。濃さ o が 0.05 以下の物は入れない（見えない物）
function tbFig_RLine(R, pts, w, o){ if (!(o > 0.05)) return; var h = (w || R.sw) / 2, i; for (i = 1; i < pts.length; i++) R.segs.push([pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], h]); }
function tbFig_RArr(R, x0, y0, x1, y1, o, w){
  if (!(o > 0.05)) return;
  var dx = x1 - x0, dy = y1 - y0, Ln = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / Ln, uy = dy / Ln;
  var a = [x1 - ux * 13 - uy * 7, y1 - uy * 13 + ux * 7], b = [x1 - ux * 13 + uy * 7, y1 - uy * 13 - ux * 7];
  tbFig_RLine(R, [[x0, y0], [x1, y1]], w, o); tbFig_RLine(R, [a, [x1, y1], b, a], null, o);
}
function tbFig_RDot(R, x, y, r, o){ if (o > 0.05) R.boxes.push([x - r, y - r, x + r, y + r]); }
// draw(x, y)＝真ん中そろえで (x, y) に描く。ids＝描いた文字の id
function tbFig_Place(d, R, ids, draw, cands, o){
  var c0 = cands[0]; draw(c0[0], c0[1]);
  var b = tbFig_TBox(d, ids); if (!b) return;
  var bw = b[2] - b[0], bh = b[3] - b[1], best = null, bs = 1e9, i;
  for (i = 0; i < cands.length; i++) {
    var c = cands[i], g = c[4] < 0 ? -c[4] * bh : c[4];
    var nx = c[2] > 0 ? c[0] + g : c[2] < 0 ? c[0] - g - bw : c[0] - bw / 2;
    var ny = c[3] > 0 ? c[1] + g : c[3] < 0 ? c[1] - g - bh : c[1] - bh / 2;
    var nb = [nx, ny, nx + bw, ny + bh], s = tbFig_Hits(R, nb);
    if (s < bs) { bs = s; best = nb; }
    if (!s) break;
  }
  draw(c0[0] + best[0] - b[0], c0[1] + best[1] - b[1]);
  if (o > 0.05) R.boxes.push(tbFig_Trim(best));
}
// 名前 L[k]（tbFig_Lb の id＝id + "t0"・"t1"・"t2"）
function tbFig_PlaceL(d, R, id, L, p, k, o, cands){
  var v = L[k]; if (v === undefined || v === null || v === "") return;
  tbFig_Place(d, R, [id + "t0", id + "t1", id + "t2"], function(x, y){ tbFig_Lb(d, id, x, y, L, p, k, o, "middle"); }, cands, o);
}
// 点 (x, y) のまわり8方向の候補を、向き (ux, uy) に近い順に。g が配列の時は、近い離れ（g[0]）の8方向 → 次の離れ…の順
function tbFig_Around(x, y, ux, uy, g){
  var D = [[1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1]], Ln = Math.sqrt(ux * ux + uy * uy) || 1;
  var ds = D.map(function(a, i){ return [a, (a[0] * ux + a[1] * uy) / (Ln * Math.sqrt(a[0] * a[0] + a[1] * a[1])) - i * 1e-6]; })
            .sort(function(P, Q){ return Q[1] - P[1]; }), out = [];
  [].concat(g).forEach(function(gg){ ds.forEach(function(q){ out.push([x, y, q[0][0], q[0][1], gg]); }); });
  return out;
}
// 波形
function tbFig_Wave(d, it, L, p, o){
  if (it.df) L = Object.assign({}, it.df, L);
  var S = it.sfx || "", X0 = it.X0, W = it.W, Yc = it.Yc, H = it.H, A = H * 0.8, R = tbFig_Room(d), labs = [];
  var lab = function(pr, f){ labs.push([pr, labs.length, f]); };   // 名前は線を全部描いてから、優先の順（pr の小さい順）に置く
  var per = tbFig_Num(L.per, 1), left = tbFig_Num(L.left, 0), span = per + left;
  // 横の範囲＝時刻 -left〜per を X0〜X0+W に。縦の軸は時刻 0（原点）。2026-11-07 単元27：前は縦の軸を -left に置き、横の軸は X0 から引いたので、
  // left のある図（27-5）で軸が左へずれて図の左が切れ、原点が波の 0 の点とずれた
  var X = function(f){ return X0 + ((f + left) / span) * W; }, x0 = X(0), xe = X0 + W;
  // 目盛りの名前の [前, 後] は、xNv が無い時は p.xv で4つ同時に入れ替える（27-4）
  var pX = Object.assign({}, p);
  ["1", "2", "3", "4"].forEach(function(k){ if (p["x" + k + "v"] === undefined && p.xv !== undefined) pX["x" + k + "v"] = p.xv; });
  // 軸
  tbFig_Arr(d, "wax" + S, X0 - 10, Yc, xe + 40, Yc, o); tbFig_Arr(d, "way" + S, x0, Yc + H, x0, Yc - H - 20, o);
  tbFig_RArr(R, X0 - 10, Yc, xe + 40, Yc, o); tbFig_RArr(R, x0, Yc + H, x0, Yc - H - 20, o);
  // 2026-11-07 単元30：ずらした波（30-5・30-6 の 90° の遅れ・進み）で、軸の先の左上・左下が波でふさがった → 波の高さの外（字の高さの 1.3・2.3 倍の離れ）も候補に
  lab(1, function(){ tbFig_PlaceL(d, R, "wax" + S, L, p, "ax", o, [[xe + 40, Yc, 1, 0, 12], [xe + 40, Yc, -1, 1, 10], [xe + 40, Yc, -1, -1, 10],
                                                                [xe + 40, Yc, -1, -1, -1.3], [xe + 40, Yc, -1, 1, -1.3], [xe + 40, Yc, -1, -1, -2.3], [xe + 40, Yc, -1, 1, -2.3]]); });
  lab(1, function(){ tbFig_PlaceL(d, R, "way" + S, L, p, "ay", o, [[x0, Yc - H - 14, -1, 0, 12], [x0, Yc - H - 20, 0, -1, 6], [x0, Yc - H - 14, 1, 0, 14]]); });
  lab(2, function(){ tbFig_Place(d, R, ["wo" + S], function(x, y){ d.text("wo" + S, x, y, "0", {o: o}); },
                                    [[x0, Yc, -1, 1, 6], [x0, Yc, 1, 1, 6], [x0, Yc, -1, -1, 6], [x0, Yc, 1, -1, 6]], o); });
  var cols = ["", "#c92a2a", "#1971c2"], fold = pv(p, "fold", 0);
  var val = function(k, f, ph){   // 波 k の時刻 f（周期の割合）の高さ（比）
    var a = tbFig_Num(L["w" + k + "a"], 1), sh = tbFig_Pick(L, p, "w" + k + "s") || "sin", v = Math.sin(2 * Math.PI * f + ph * Math.PI / 180);
    if (sh === "abs" || (k === 1 && fold > 0.5)) v = Math.abs(v); else if (sh === "half") v = Math.max(0, v); else if (sh === "sq") v = v >= 0 ? 1 : -1;
    return a * v;
  };
  var w1y = function(f){ return Yc - A * val(1, f, tbFig_Num(L.w1p, 0) * pv(p, "w1m", 1)); };
  // 塗り（w1 と横の軸の間）
  if (L.fill !== undefined && L.fill !== null) {
    var fa = tbFig_Num(L.filla, 0), fb = tbFig_Num(L.fillb, 0.5), fp = [[X(fa), Yc]], q;
    for (q = 0; q <= 40; q++) { var ff = fa + (fb - fa) * q / 40; fp.push([X(ff), w1y(ff)]); }
    fp.push([X(fb), Yc]); fp.push([X(fa), Yc]);
    var ofl = o * pv(p, "filld", 1), fe = tbFig_Poly(d, "wfl" + S, fp, ofl, null, 1); fe.style.fill = fe.classList.contains("on") ? "rgba(255,146,43,.45)" : "rgba(116,192,252,.35)";
    tbFig_RLine(R, fp, 1, ofl);
    var fm = (fa + fb) / 2, fxm = X(fm), fym = w1y(fm);
    lab(6, function(){ tbFig_PlaceL(d, R, "wfl" + S, L, p, "fill", ofl, [[fxm, Yc + (fym - Yc) * 0.4, 0, 0, 0], [fxm, Yc + (fym - Yc) * 0.6, 0, 0, 0],
                                                                         [fxm, Yc + (fym - Yc) * 0.25, 0, 0, 0], [fxm, fym, 0, fym < Yc ? -1 : 1, 10]]); });
  }
  // 高さの線（lv1box＝長方形）
  ["1", "2"].forEach(function(k){
    if (L["lv" + k] === undefined || L["lv" + k] === null) return;
    var at = tbFig_Num(L["lv" + k + "at"], 0.7071), la = tbFig_Num(L["lv" + k + "a"], 0), lb = tbFig_Num(L["lv" + k + "b"], per), y = Yc - A * at, oo = o * pv(p, "lv" + k + "d", 1);
    if (k === "1" && L.lv1box) { var be = tbFig_Poly(d, "wlb1" + S, [[X(la), Yc], [X(la), y], [X(lb), y], [X(lb), Yc]], oo, null, 1);
      be.style.fill = be.classList.contains("on") ? "rgba(255,146,43,.4)" : "rgba(255,192,120,.35)"; tbFig_RLine(R, [[X(la), Yc], [X(la), y], [X(lb), y], [X(lb), Yc]], 1, oo); }
    tbFig_Poly(d, "wlv" + k + S, [[X(la), y], [X(lb), y]], oo, "#e67700", 3, true); tbFig_RLine(R, [[X(la), y], [X(lb), y]], 3, oo);
    lab(6, function(){ tbFig_PlaceL(d, R, "wlv" + k + S, L, p, "lv" + k, oo, [[X(lb), y, 1, 0, 12], [X(lb), y, 1, -1, 4], [X(lb), y, 1, 1, 4],
                                                                          [(X(la) + X(lb)) / 2, y, 0, 1, 8], [(X(la) + X(lb)) / 2, y, 0, -1, 8], [X(la), y, -1, 0, 12]]); });   // 線の右の端に場所が無い時は線の真ん中の下・上（28-2）
  });
  // 波
  ["1", "2", "3"].forEach(function(k, i){
    if (L["w" + k] === undefined || L["w" + k] === null) return;
    var ph = tbFig_Num(L["w" + k + "p"], 0) * pv(p, "w" + k + "m", 1), pts = [], q, N = 120, dd = pv(p, "w" + k + "d", 1);
    for (q = 0; q <= N * dd; q++) { var f = -left + span * q / N; pts.push([X(f), Yc - A * val(+k, f, ph)]); }
    if (pts.length < 2) pts = [[X(-left), Yc], [X(-left), Yc]];
    var ow = o * (dd > 0.01 ? 1 : 0), ol = o * (dd > 0.5 ? 1 : 0);
    tbFig_Poly(d, "ww" + k + S, pts, ow, cols[i], 4); tbFig_RLine(R, pts, 4, ow);
    // 名前の候補：見えている山（谷）の外側のまわり → 波の右の端
    var fe = -left + span * Math.min(1, dd), cands = [], f0 = (0.25 - ph / 360) - Math.ceil((0.25 - ph / 360 + left) * 2) / 2, j;
    for (j = 0; j < 8; j++) {
      var fk = f0 + j * 0.5; if (fk < -left - 1e-9 || fk > fe + 1e-9) continue;
      var yk = Yc - A * val(+k, fk, ph), up = yk <= Yc ? -1 : 1;
      cands.push([X(fk), yk, 1, up, 8], [X(fk), yk, -1, up, 8], [X(fk), yk, 0, up, 12]);
    }
    var pe = pts[pts.length - 1]; cands.push([pe[0], pe[1], 1, 0, 12], [pe[0], pe[1], 1, -1, 8], [pe[0], pe[1], 1, 1, 8]);
    lab(8, function(){ tbFig_PlaceL(d, R, "ww" + k + S, L, p, "w" + k, ol, cands); });
  });
  // 横の軸の目盛り（名前は、波の点線と反対の側が先）
  ["1", "2", "3", "4"].forEach(function(k){
    if (L["x" + k] === undefined || L["x" + k] === null) return;
    var at = tbFig_Num(L["x" + k + "at"], +k * 0.25), x = X(at), y = w1y(at), sd = y > Yc + 1 ? -1 : 1, ox = o * pv(p, "x" + k + "d", 1);   // xNd＝0→1 で出る（28-1）
    tbFig_Poly(d, "wx" + k + S, [[x, Yc], [x, y]], ox, null, 2, true); tbFig_RLine(R, [[x, Yc], [x, y]], 2, ox);
    lab(4, function(){ tbFig_PlaceL(d, R, "wx" + k + S, L, pX, "x" + k, ox, [[x, Yc, 0, sd, 10], [x, Yc, 0, -sd, 10], [x, Yc, -1, sd, 6], [x, Yc, 1, sd, 6],
                                                                      [x, Yc, -1, -sd, 6], [x, Yc, 1, -sd, 6], [x, Yc, 0, sd, -1.3], [x, Yc, 0, -sd, -1.3],
                                                                      [x, Yc - A, 0, -1, 10], [x, Yc + A, 0, 1, 10]]); });   // 波が込み合う時（27-5）は山の上・谷の下
  });
  // 縦の軸の目盛り（名前は縦の軸の左が先。図の枠から出る時は軸の右の、点線の外側）
  [["1", 1], ["2", -1], ["3", null]].forEach(function(a){
    var k = a[0]; if (L["y" + k] === undefined || L["y" + k] === null) return;
    var h = a[1] === null ? tbFig_Num(L.y3at, 0.5) : a[1] * tbFig_Num(L.w1a, 1), y = Yc - A * h, fpk = a[1] === -1 ? 0.75 : 0.25, sd = y > Yc ? 1 : -1;
    tbFig_Poly(d, "wy" + k + S, [[x0, y], [X(fpk), y]], o, null, 2, true); tbFig_RLine(R, [[x0, y], [X(fpk), y]], 2, o);
    lab(3, function(){ tbFig_PlaceL(d, R, "wy" + k + S, L, p, "y" + k, o, [[x0, y, -1, 0, 12], [x0, y, -1, sd, 4], [x0 + 10, y, 1, sd, 6]]); });   // 右は縦の軸の矢じりをよける（28-3）
  });
  // 周期の寸法線
  if (L.per1 !== undefined && L.per1 !== null) {
    var pa = tbFig_Num(L.per1a, 0), pb = tbFig_Num(L.per1b, 1), yp = Yc - A - 50, op = o * pv(p, "per1d", 1);
    d.arrow("wpr" + S, X(pa) + 6, yp, X(pb), yp, {o: op});
    var h2 = d.el("wpr" + S + ":h2", "path", "ink head"), xa = X(pa);   // id＝wpr＋sfx＋":h2"
    h2.setAttribute("d", "M" + n(xa) + " " + yp + " L" + n(xa + 13) + " " + (yp - 7) + " L" + n(xa + 13) + " " + (yp + 7) + " Z"); d.style(h2, {o: op});
    tbFig_RArr(R, X(pb), yp, X(pa), yp, op); tbFig_RArr(R, X(pa), yp, X(pb), yp, op);
    var pm = (X(pa) + X(pb)) / 2;
    lab(5, function(){ tbFig_PlaceL(d, R, "wpr" + S, L, p, "per1", op, [[pm, yp, 0, -1, 8], [pm, yp, 0, 1, 8]]); });
  }
  // 点のまわりの名前の候補（点線の無い側が先）
  var ptc = function(x, y){ var u = y > Yc + 1 ? 1 : -1;
    return [[x, y, 1, u, 8], [x, y, -1, u, 8], [x, y, 0, u, 12], [x, y, 1, 0, 14], [x, y, -1, 0, 14], [x, y, 1, -u, 8], [x, y, -1, -u, 8]]; };
  // 2つ目の点（pt2）
  if (L.pt2 !== undefined && L.pt2 !== null) {
    var qa2 = tbFig_Num(L.pt2at, 0.375), qx = X(qa2), qy = w1y(qa2), oq = o * pv(p, "pt2d", 1);
    d.dot("wpt2" + S, qx, qy, {o: oq}); tbFig_Poly(d, "wpt2l" + S, [[qx, qy], [qx, Yc]], oq, null, 2, true);
    tbFig_RDot(R, qx, qy, 5, oq); tbFig_RLine(R, [[qx, qy], [qx, Yc]], 2, oq);
    lab(7, function(){ tbFig_PlaceL(d, R, "wpt2" + S, L, p, "pt2", oq, ptc(qx, qy)); });
  }
  // 1周期の線を太く（mark）・波のスタートの点（sN）
  if (L.w1 !== undefined && L.w1 !== null) { var mp = [], q2, om = o * pv(p, "mark", 0); for (q2 = 0; q2 <= 60; q2++) mp.push([X(q2 / 60), w1y(q2 / 60)]); tbFig_Poly(d, "ww1a" + S, mp, om, "#e67700", 7); tbFig_RLine(R, mp, 7, om); }
  ["2", "3"].forEach(function(k){
    if (L["s" + k] === undefined || L["s" + k] === null || L["w" + k] === undefined || L["w" + k] === null) return;
    var ph = tbFig_Num(L["w" + k + "p"], 0) * pv(p, "w" + k + "m", 1), f0 = -ph / 360, os = o * (pv(p, "w" + k + "d", 1) > 0.5 ? 1 : 0);
    var e = d.el("ws" + k + S, "circle", "ink term"); e.setAttribute("cx", n(X(f0))); e.setAttribute("cy", n(Yc)); e.setAttribute("r", 7); d.style(e, {o: os});
    tbFig_RDot(R, X(f0), Yc, 9, os);
  });
  // 点（ptm＝ptat から ptat2 へ動く）
  if (L.pt !== undefined && L.pt !== null) {
    var pa1 = tbFig_Num(L.ptat, 0.25), pa2 = pa1 + (tbFig_Num(L.ptat2, pa1) - pa1) * pv(p, "ptm", 0), px = X(pa2), py = w1y(pa2), opt = o * pv(p, "ptd", 1);
    d.dot("wpt" + S, px, py, {o: opt}); tbFig_Poly(d, "wptl" + S, [[px, py], [px, Yc]], opt, null, 2, true);
    tbFig_RDot(R, px, py, 5, opt); tbFig_RLine(R, [[px, py], [px, Yc]], 2, opt);
    lab(7, function(){ tbFig_PlaceL(d, R, "wpt" + S, L, p, "pt", opt, ptc(px, py)); });
  }
  // 名前を置く（優先の順：軸 → 原点 → 縦・横の目盛り → 寸法線 → 高さの線・塗り → 点 → 波）
  labs.sort(function(P, Q){ return P[0] - Q[0] || P[1] - Q[1]; }).forEach(function(q){ q[2](); });
}
// ベクトル図を図の枠に収める（2026-11-07 単元29）：矢印・向きの線が、生成器の phasor の枠（Ox-200〜Ox+S+200・Oy-330〜Oy+330）から出た
// （29-1 の 180° の向きの線・29-2 の左向きの矢印・29-5 x の 60°・120° の矢印）。→ 枠に名前の分 m を残して、矢印の先・向きの線・軸・回る向きの弧が
// 入るよう、長さの倍率 k（1 まで）と始点 O の位置を決める。動きの途中で変わらないよう、最後の形の全部（角度の [前, 後]・a2f の向きの入れ替えの両方）から
function tbFig_PhFit(L, p, ks, lmax, Ox, Oy, SC){
  var R = Math.PI / 180, pts = [[0, 0]], tips = {}, guard = 0, m = 80;
  var angs = function(k){ var v = L["a" + k + "g"], a = (Array.isArray(v) ? v : [v]).map(function(x){ return tbFig_Num(x, 0); });
    if (k === "2" && p.a2f !== undefined) a = a.concat(a.map(function(g){ return g + 180; }));
    if (k === "3" && p.a2f !== undefined) a = a.concat(a.map(function(g){ return -g; }));
    return a; };
  while (Object.keys(tips).length < ks.length && guard++ < 10) ks.forEach(function(k){
    if (tips[k]) return;
    var org = L["a" + k + "o"] || "O", sts;
    if (org === "O" || org === "") sts = [[0, 0]]; else { var ok = String(org).replace(/^a/, ""); if (!tips[ok]) return; sts = tips[ok]; }
    var len = tbFig_Num(L["a" + k + "l"], 1) / lmax * SC, ox = tbFig_Num(L["a" + k + "x"], 0) * SC, oy = tbFig_Num(L["a" + k + "y"], 0) * SC, out = [];
    sts.forEach(function(s){ angs(k).forEach(function(g){
      var q = [s[0] + len * Math.cos(g * R), s[1] - len * Math.sin(g * R)]; out.push(q); pts.push([s[0] + ox, s[1] + oy], [q[0] + ox, q[1] + oy]); }); });
    tips[k] = out;
  });
  if (L.pg1 !== undefined && L.pg1 !== null) { var ab = String(L.pg1ab || "a1,a2").split(",").map(function(s){ return s.trim().replace(/^a/, ""); });
    (tips[ab[0]] || []).forEach(function(a){ (tips[ab[1]] || []).forEach(function(b){ pts.push([a[0] + b[0], a[1] + b[1]]); }); }); }
  if (L.ref) pts.push([SC * 0.95, 0]);
  if (L.dirs) pts.push([230, 0], [-230, 0], [0, -230], [0, 230]);
  if (L.cplx) pts.push([-120, 0], [SC + 60, 0], [0, 260], [0, -290]);
  if (L.rot) pts.push([150, -150], [150, 150]);
  var xs = pts.map(function(q){ return q[0]; }), ys = pts.map(function(q){ return q[1]; });
  var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
  var fx0 = Ox - 200 + m, fx1 = Ox + SC + 200 - m, fy0 = Oy - 330 + m, fy1 = Oy + 330 - m;
  var k = Math.min(1, (fx1 - fx0) / Math.max(1, x1 - x0), (fy1 - fy0) / Math.max(1, y1 - y0)), nx = Ox, ny = Oy;
  if (nx + k * x0 < fx0) nx = fx0 - k * x0; else if (nx + k * x1 > fx1) nx = fx1 - k * x1;
  if (ny + k * y0 < fy0) ny = fy0 - k * y0; else if (ny + k * y1 > fy1) ny = fy1 - k * y1;
  return {k: k, Ox: nx, Oy: ny};
}
// ベクトル図
function tbFig_Phasor(d, it, L, p, o){
  if (it.df) L = Object.assign({}, it.df, L);
  var S = it.sfx || "", Ox = it.Ox, Oy = it.Oy, SC = it.S, R = Math.PI / 180, tips = {}, i;
  // 名前は線を全部描いてから、優先の順に置く（波形と同じ。2026-11-07 単元27：27-6 の名前が点線・矢印に重なった）
  var RM = tbFig_Room(d), labs = [], put = function(pr, f){ labs.push([pr, labs.length, f]); };
  var ks = ["1", "2", "3", "4", "5", "6", "7", "8", "9"].filter(function(k){ return L["a" + k] !== undefined && L["a" + k] !== null; });
  var lmax = Math.max.apply(null, ks.map(function(k){ return tbFig_Num(L["a" + k + "l"], 1); }).concat([0.0001]));
  var flip2 = pv(p, "a2f", 0) > 0.5;
  // 図の枠に収める（tbFig_PhFit）：長さの倍率 KR と始点 O。枠に入る図（単元27 まで）は KR＝1・O もそのまま
  var FT = tbFig_PhFit(L, p, ks, lmax, Ox, Oy, SC), KR = FT.k; Ox = FT.Ox; Oy = FT.Oy; SC = SC * KR;
  if (L.cplx) {
    var ax0 = Ox - 120 * KR, ax1 = Ox + SC + 60 * KR, ay0 = Oy + 260 * KR, ay1 = Oy - 290 * KR;
    tbFig_Arr(d, "pax" + S, ax0, Oy, ax1, Oy, o); tbFig_Arr(d, "pay" + S, Ox, ay0, Ox, ay1, o);
    tbFig_RArr(RM, ax0, Oy, ax1, Oy, o); tbFig_RArr(RM, Ox, ay0, Ox, ay1, o);
    put(1, function(){ tbFig_PlaceL(d, RM, "paxr" + S, L, p, "axr", o, [[ax1, Oy, -1, 1, 10], [ax1, Oy, 1, 0, 12], [ax1, Oy, -1, -1, 10]]); });
    put(1, function(){ tbFig_PlaceL(d, RM, "paxi" + S, L, p, "axi", o, [[Ox, ay1, 1, 0, 14], [Ox, ay1, -1, 0, 14], [Ox, ay1, 1, 1, 8]]); });
  }
  if (L.ref) { tbFig_Poly(d, "pref" + S, [[Ox, Oy], [Ox + SC * 0.95, Oy]], o, "#adb5bd", 2, true); tbFig_RLine(RM, [[Ox, Oy], [Ox + SC * 0.95, Oy]], 2, o); }
  var colOf = function(k){ var c = L["a" + k + "c"]; return c !== undefined ? TBF_COL[c] || c : ({"1": "", "2": "#c92a2a", "3": "#1971c2"})[k] || "#868e96"; };
  // 矢印（始点が別の矢印の先なら、その順に）
  var done = {}, guard = 0;
  while (Object.keys(done).length < ks.length && guard++ < 10) ks.forEach(function(k){
    if (done[k]) return;
    var org = L["a" + k + "o"] || "O", st;
    if (org === "O" || org === "") st = [Ox, Oy]; else { var ok = String(org).replace(/^a/, ""); if (!done[ok]) return; st = tips[ok]; }
    var len = tbFig_Num(L["a" + k + "l"], 1) / lmax * SC * pv(p, "a" + k + "d", 1), g = tbFig_Num(tbFig_Pick(L, p, "a" + k + "g"), 0);
    if (L["a" + k + "r"] === undefined) g = g * pv(p, "a" + k + "r", 1);
    if (k === "2") g += 180 * pv(p, "a2f", 0);
    if (k === "3" && flip2) g = -g;
    var ox = tbFig_Num(L["a" + k + "x"], 0) * SC, oy = tbFig_Num(L["a" + k + "y"], 0) * SC;
    var x0 = st[0] + ox, y0 = st[1] + oy, x1 = x0 + len * Math.cos(g * R), y1 = y0 - len * Math.sin(g * R);
    tips[k] = [st[0] + len * Math.cos(g * R), st[1] - len * Math.sin(g * R)]; done[k] = 1;
    var oo = o * (len > 2 ? 1 : 0);
    tbFig_Arr(d, "pa" + k + S, x0, y0, x1, y1, oo, colOf(k), 4, L["a" + k + "k"] === "dash"); tbFig_RArr(RM, x0, y0, x1, y1, oo, 4);
    var ux = Math.cos(g * R), uy = -Math.sin(g * R);
    var lab = L["a" + k];
    if (L["a" + k + "dot"]) { var dot = function(s){ return typeof s === "string" ? s.replace(/^\{(.)/, "{$1̇") : s; }; lab = Array.isArray(lab) ? lab.map(dot) : dot(lab); }
    var L2 = Object.assign({}, L); L2["a" + k] = lab;
    // 名前の候補：矢印の先のまわり（矢印の向きに近い順）→ 矢印の真ん中の両わき
    var cands = tbFig_Around(x1, y1, ux, uy, 8), xm = (x0 + x1) / 2, ym = (y0 + y1) / 2, nx = Math.round(-uy), ny = Math.round(ux);
    cands.push([xm, ym, nx, ny, 10], [xm, ym, -nx, -ny, 10]);
    cands = cands.concat(tbFig_Around(x1, y1, ux, uy, -0.8));
    // 2026-11-07 単元31：つないだ矢印（V_R の先から V_L）の先のまわりに名前を置くと、次の矢印のわきに出て、どの矢印の名前か分からなかった
    // （31-3 x で V_R の「24」が縦の V_L の横に出た）→ 先から別の矢印が出る矢印・つないだ矢印で先が別の矢印の先と同じ物は、矢印の真ん中の両わきが先
    var mids = [[xm, ym, nx, ny, 10], [xm, ym, -nx, -ny, 10]];
    put(3, function(){
      var busy = ks.some(function(j){
        if (j === k || !tips[j]) return false;
        if (String(L["a" + j + "o"] || "").replace(/^a/, "") === k) return true;
        var mine = String(L["a" + k + "o"] || "O"); if (mine === "O" || mine === "") return false;
        return Math.abs(tips[j][0] - tips[k][0]) < 3 && Math.abs(tips[j][1] - tips[k][1]) < 3;
      });
      tbFig_PlaceL(d, RM, "pa" + k + S, L2, p, "a" + k, oo, busy ? mids.concat(cands) : cands);
    });
  });
  d.dot("po" + S, Ox, Oy, {o: o}); tbFig_RDot(RM, Ox, Oy, 5, o);
  if (L.o1 !== undefined) put(2, function(){ tbFig_PlaceL(d, RM, "po1" + S, L, p, "o1", o, [[Ox, Oy, -1, 1, 8], [Ox, Oy, -1, -1, 8], [Ox, Oy, 1, 1, 8], [Ox, Oy, -1, 0, 12]]); });
  if (L.dg1 !== undefined && L.dg1 !== null && tips["1"] && tips["2"]) { var odg = o * pv(p, "dg1d", 1); tbFig_Poly(d, "pdg1" + S, [tips["1"], tips["2"]], odg, "#e67700", 3, true); tbFig_RLine(RM, [tips["1"], tips["2"]], 3, odg); }
  if (L.dirs) [["d0", 0], ["d90", 90], ["d180", 180], ["dm90", -90]].forEach(function(a){
    var od = o * pv(p, "dirsd", 1), g = a[1] * R, x = Ox + 230 * KR * Math.cos(g), y = Oy - 230 * KR * Math.sin(g);
    tbFig_Poly(d, "p" + a[0] + S, [[Ox, Oy], [x, y]], od, "#adb5bd", 2, true); tbFig_RLine(RM, [[Ox, Oy], [x, y]], 2, od);
    put(4, function(){ tbFig_PlaceL(d, RM, "p" + a[0] + S, L, p, a[0], od, tbFig_Around(x, y, Math.cos(g), -Math.sin(g), 10)); });
  });
  var mid = function(P, Q){ return [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]; }, os = o * pv(p, "sd", 1);
  if (tips["1"] && L.s1 !== undefined) { var m1 = mid([Ox, Oy], tips["1"]); put(6, function(){ tbFig_PlaceL(d, RM, "ps1" + S, L, p, "s1", os, tbFig_Around(m1[0], m1[1], 0, 1, 10)); }); }
  if (tips["1"] && tips["2"] && L.s2 !== undefined) { var e2 = [tips["1"][0] + tips["2"][0] - Ox, tips["1"][1] + tips["2"][1] - Oy], m2 = mid(tips["1"], e2);
    put(6, function(){ tbFig_PlaceL(d, RM, "ps2" + S, L, p, "s2", os, tbFig_Around(m2[0], m2[1], 1, 0, 10)); }); }
  if (tips["3"] && L.s3 !== undefined) { var m3 = mid([Ox, Oy], tips["3"]); put(6, function(){ tbFig_PlaceL(d, RM, "ps3" + S, L, p, "s3", os, tbFig_Around(m3[0], m3[1], -1, -1, 10)); }); }
  // 角の弧
  ["1", "2", "3"].forEach(function(k, j){
    if (L["g" + k] === undefined || L["g" + k] === null) return;
    var f = tbFig_Num(L["g" + k + "f"], 0), t = tbFig_Num(L["g" + k + "t"], 0), rr = (80 + j * 26) * KR, pts = [], q, og = o * pv(p, "g" + k + "d", 1);
    if (k === "1" && flip2) t = -t;
    for (q = 0; q <= 24; q++) { var a = (f + (t - f) * q / 24) * R; pts.push([Ox + rr * Math.cos(a), Oy - rr * Math.sin(a)]); }
    tbFig_Poly(d, "pg" + k + S, pts.slice(0, -2), og, null, 2); tbFig_RLine(RM, pts.slice(0, -2), 2, og);
    tbFig_Arr(d, "pg" + k + "a" + S, pts[22][0], pts[22][1], pts[24][0], pts[24][1], og); tbFig_RArr(RM, pts[22][0], pts[22][1], pts[24][0], pts[24][1], og);
    // 名前の候補：弧の真ん中の外側（弧から離れる順）→ 弧の内側
    var m = (f + t) / 2 * R, cm = Math.cos(m), sm = -Math.sin(m), cands = [];
    [rr, rr + 40, rr + 80].forEach(function(r2){ cands = cands.concat(tbFig_Around(Ox + r2 * cm, Oy + r2 * sm, cm, sm, 8).slice(0, 3)); });
    cands = cands.concat(tbFig_Around(Ox + rr * cm, Oy + rr * sm, -cm, -sm, 8).slice(0, 3));
    // 弧の真ん中の向きに矢印がある時（29-5 x の 60°）は、弧の上の真ん中からずらした所
    [0.3, 0.7, 0.2, 0.8].forEach(function(fr){ var a = (f + (t - f) * fr) * R, ca = Math.cos(a), sa = -Math.sin(a);
      [rr, rr + 40].forEach(function(r2){ cands = cands.concat(tbFig_Around(Ox + r2 * ca, Oy + r2 * sa, ca, sa, 8).slice(0, 3)); }); });
    put(5, function(){ tbFig_PlaceL(d, RM, "pg" + k + S, L, p, "g" + k, og, cands); });
  });
  // 回る向き
  if (L.rot) {
    var orr = o * pv(p, "rotd", 1), r0 = 150 * KR, mk = function(id, a0, a1){ var pts = [], q; for (q = 0; q <= 20; q++) { var a = (a0 + (a1 - a0) * q / 20) * R; pts.push([Ox + r0 * Math.cos(a), Oy - r0 * Math.sin(a)]); }
      tbFig_Poly(d, id + S, pts.slice(0, -2), orr, "#868e96", 2, true); tbFig_Arr(d, id + "h" + S, pts[18][0], pts[18][1], pts[20][0], pts[20][1], orr, "#868e96");
      tbFig_RLine(RM, pts.slice(0, -2), 2, orr); tbFig_RArr(RM, pts[18][0], pts[18][1], pts[20][0], pts[20][1], orr); return pts[10]; };
    var pa = mk("prA", 15, 75), pb = mk("prB", -15, -75), c45 = Math.SQRT1_2;
    put(7, function(){ tbFig_PlaceL(d, RM, "pradv" + S, L, p, "adv", orr, tbFig_Around(pa[0], pa[1], c45, -c45, [8, -0.8, -1.6])); });
    put(7, function(){ tbFig_PlaceL(d, RM, "prlag" + S, L, p, "lag", orr, tbFig_Around(pb[0], pb[1], c45, c45, [8, -0.8, -1.6])); });
  }
  // 平行四辺形
  if (L.pg1 !== undefined && L.pg1 !== null) {
    var ab = String(L.pg1ab || "a1,a2").split(",").map(function(s){ return s.trim().replace(/^a/, ""); }), A1 = tips[ab[0]], A2 = tips[ab[1]];
    if (A1 && A2) { var opg = o * pv(p, "pg1d", 1), sx = A1[0] + A2[0] - Ox, sy = A1[1] + A2[1] - Oy;
      tbFig_Poly(d, "ppg1" + S, [A1, [sx, sy]], opg, null, 2, true); tbFig_Poly(d, "ppg2" + S, [A2, [sx, sy]], opg, null, 2, true);
      tbFig_RLine(RM, [A1, [sx, sy]], 2, opg); tbFig_RLine(RM, [A2, [sx, sy]], 2, opg); }
  }
  // 成分（横の長さの名前は横の点線の下が先・縦の長さの名前は縦の点線の外側が先）
  var comp = function(sf, T, st, oc){
    var sx = T[0] >= st[0] ? 1 : -1, sy = T[1] <= st[1] ? 1 : -1, xm = (st[0] + T[0]) / 2, ym = (st[1] + T[1]) / 2;
    tbFig_Poly(d, "pc" + sf + "a" + S, [T, [T[0], st[1]]], oc, null, 2, true); tbFig_Poly(d, "pc" + sf + "b" + S, [[st[0], st[1] + 4], [T[0], st[1] + 4]], oc, "#e67700", 3, true);
    tbFig_RLine(RM, [T, [T[0], st[1]]], 2, oc); tbFig_RLine(RM, [[st[0], st[1] + 4], [T[0], st[1] + 4]], 3, oc);
    put(8, function(){ tbFig_PlaceL(d, RM, "pc" + sf + "x" + S, L, p, "c" + sf + "x", oc, [[xm, st[1] + 4, 0, sy, 10], [xm, st[1], 0, -sy, 10], [xm, st[1] + 4, 0, sy, -1.3]]); });
    put(8, function(){ tbFig_PlaceL(d, RM, "pc" + sf + "y" + S, L, p, "c" + sf + "y", oc, [[T[0], ym, sx, 0, 12], [T[0], ym, -sx, 0, 12], [T[0], ym, sx, 0, -1.5]]); });
  };
  if (L.c1 !== undefined && L.c1 !== null) {
    var T = tips[String(L.c1of || "a1").replace(/^a/, "")];
    if (T) comp("1", T, [Ox, Oy], o * pv(p, "c1d", 1));
  }
  if (L.c2 !== undefined && L.c2 !== null) {
    var T2 = tips[String(L.c2of || "a2").replace(/^a/, "")], st2 = tips[String(L.a2o || "").replace(/^a/, "")] || [Ox, Oy];
    if (T2) comp("2", T2, st2, o * pv(p, "c2d", 1));
  }
  if (L.tx1 !== undefined && tips["1"]) { var t1 = tips["1"];
    tbFig_Poly(d, "ptx1" + S, [[t1[0], Oy], t1], o, null, 2, true); tbFig_RLine(RM, [[t1[0], Oy], t1], 2, o);
    put(8, function(){ tbFig_PlaceL(d, RM, "ptx1" + S, L, p, "tx1", o, [[t1[0], Oy, 0, t1[1] <= Oy ? 1 : -1, 10], [t1[0], Oy, 1, t1[1] <= Oy ? 1 : -1, 6], [t1[0], Oy, -1, t1[1] <= Oy ? 1 : -1, 6]]); }); }
  if (L.ty1 !== undefined && tips["1"]) { var t1y = tips["1"];
    tbFig_Poly(d, "pty1" + S, [[Ox, t1y[1]], t1y], o, null, 2, true); tbFig_RLine(RM, [[Ox, t1y[1]], t1y], 2, o);
    put(8, function(){ tbFig_PlaceL(d, RM, "pty1" + S, L, p, "ty1", o, [[Ox, t1y[1], t1y[0] >= Ox ? -1 : 1, 0, 12], [Ox, t1y[1], t1y[0] >= Ox ? -1 : 1, -1, 6], [Ox, t1y[1], t1y[0] >= Ox ? -1 : 1, 1, 6]]); }); }
  // 名前を置く（優先の順：軸 → 原点 → 矢印 → 向きの線 → 角 → 長さ → 回る向き → 成分・目盛り）
  labs.sort(function(P, Q){ return P[0] - Q[0] || P[1] - Q[1]; }).forEach(function(q){ q[2](); });
}
// 周波数とリアクタンスのグラフ
// 2026-11-07 単元30：前は名前を決まった場所（点の右上・線の右の端）に描いたので、交わる所の高さの名前が線にかかり（比例の線は右上へ上る）、
// 2つの線が同じ点を通る時は名前どうしも重なった（30-3）→ 波形と同じく、線と点を先に描いて障害物にし、名前は最後に候補の場所へ置く（tbFig_Place）。
function tbFig_Xg(d, it, L, p, o){
  if (it.df) L = Object.assign({}, it.df, L);
  var S = it.sfx || "", X0 = it.X0, W = it.W, Y0 = it.Y0, H = it.H, R = tbFig_Room(d), labs = [];
  var lab = function(pr, f){ labs.push([pr, labs.length, f]); };   // 名前は線を全部描いてから、優先の順（pr の小さい順）に置く
  var xe = X0 + W + 40, ye = Y0 - H - 30;
  tbFig_Arr(d, "xax" + S, X0, Y0, xe, Y0, o); tbFig_Arr(d, "xay" + S, X0, Y0, X0, ye, o);
  tbFig_RArr(R, X0, Y0, xe, Y0, o); tbFig_RArr(R, X0, Y0, X0, ye, o);
  lab(1, function(){ tbFig_PlaceL(d, R, "xax" + S, L, p, "ax", o, [[xe, Y0, -1, 1, 8], [xe, Y0, 1, 0, 12], [xe, Y0, -1, -1, 8]]); });
  lab(1, function(){ tbFig_PlaceL(d, R, "xay" + S, L, p, "ay", o, [[X0, ye + 10, -1, 0, 12], [X0, ye, 0, -1, 6], [X0, ye + 10, 1, 0, 14]]); });
  lab(2, function(){ tbFig_Place(d, R, ["xo" + S], function(x, y){ d.text("xo" + S, x, y, "0", {o: o}); },
                                    [[X0, Y0, -1, 1, 6], [X0, Y0, 0, 1, 8], [X0, Y0, -1, 0, 8]], o); });
  var ats = {"1": tbFig_Num(L.x1at, 0.35), "2": tbFig_Num(L.x2at, 0.7)}, cols = ["", "#c92a2a", "#1971c2"];
  var hy = function(k, f){ var sh = tbFig_Pick(L, p, "c" + k + "s") || "lin", a = tbFig_Num(L["c" + k + "a"], 0.5), x1 = ats["1"];
    if (sh === "inv") return Math.min(1.05, a * x1 / Math.max(f, 0.02)); if (sh === "flat") return a; return a * f / x1; };
  var top = {"1": 0, "2": 0};
  ["1", "2", "3"].forEach(function(k, i){
    if (L["c" + k] === undefined || L["c" + k] === null) return;
    // 反比例の線は、高さが上の端（1.05）に届く所から引く（前は 0.12 からで、上の端で横に平らな所ができた。30-3）
    var pts = [], q, dd = pv(p, "c" + k + "d", 1), sh = tbFig_Pick(L, p, "c" + k + "s") || "lin",
        f0 = sh === "inv" ? Math.max(0.12, tbFig_Num(L["c" + k + "a"], 0.5) * ats["1"] / 1.05) : 0;
    for (q = 0; q <= 60 * dd; q++) { var f = f0 + (1 - f0) * q / 60; pts.push([X0 + f * W, Y0 - Math.min(1.05, hy(k, f)) * H * 0.8]); }
    if (pts.length < 2) pts = [[X0, Y0], [X0, Y0]];
    var oc = o * (dd > 0.01 ? 1 : 0), ol = o * (dd > 0.5 ? 1 : 0);
    tbFig_Poly(d, "xc" + k + S, pts, oc, cols[i], 4); tbFig_RLine(R, pts, 4, oc);
    var e = pts[pts.length - 1];
    lab(5, function(){ tbFig_PlaceL(d, R, "xc" + k + S, L, p, "c" + k, ol, [[e[0], e[1], 1, 0, 12], [e[0], e[1], 1, -1, 6], [e[0], e[1], 1, 1, 6],
                                                                       [e[0], e[1], 0, -1, 10], [e[0], e[1], 0, 1, 10], [e[0], e[1], -1, -1, 8], [e[0], e[1], -1, 1, 8]]); });
    ["1", "2"].forEach(function(j){ top[j] = Math.max(top[j], Math.min(1.05, hy(k, ats[j]))); });
  });
  ["1", "2"].forEach(function(j){
    if (L["x" + j] === undefined || L["x" + j] === null) return;
    var x = X0 + ats[j] * W, ox = o * pv(p, "x" + j + "d", 1);
    tbFig_Poly(d, "xx" + j + S, [[x, Y0], [x, Y0 - top[j] * H * 0.8]], ox, null, 2, true); tbFig_RLine(R, [[x, Y0], [x, Y0 - top[j] * H * 0.8]], 2, ox);
    lab(3, function(){ tbFig_PlaceL(d, R, "xx" + j + S, L, p, "x" + j, ox, [[x, Y0, 0, 1, 10], [x, Y0, -1, 1, 4], [x, Y0, 1, 1, 4], [x, Y0, 0, 1, -1.3]]); });
    ["1", "2", "3"].forEach(function(k){
      if (L["c" + k] === undefined || L["c" + k] === null) return;
      // 黒丸と高さの名前は、その線が引かれてから出す（前は反比例の線を引く前から X_C の名前が出ていた。30-3）
      var y = Y0 - Math.min(1.05, hy(k, ats[j])) * H * 0.8, oh = ox * pv(p, "hd", 1) * (pv(p, "c" + k + "d", 1) > 0.5 ? 1 : 0);
      if (L["h" + k + j] === undefined) return;
      d.dot("xd" + k + j + S, x, y, {o: oh}); tbFig_RDot(R, x, y, 6, oh);
      // 交わる所の高さの名前：線から離れる側が先（比例の線＝右下・左上、反比例・変わらない線＝右上・左下）→ まわり8方向 → 遠い輪
      var sh = tbFig_Pick(L, p, "c" + k + "s") || "lin", ux = 1, uy = sh === "lin" ? 1 : -1;
      lab(6, function(){ tbFig_PlaceL(d, R, "xh" + k + j + S, L, p, "h" + k + j, oh,
                                      [[x, y, ux, uy, 8], [x, y, -ux, -uy, 8]].concat(tbFig_Around(x, y, ux, uy, [8, 22]))); });
    });
  });
  // 名前を置く（優先の順：軸 → 原点 → 横の目盛り → 線の名前 → 交わる所の高さ）
  labs.sort(function(P, Q){ return P[0] - Q[0] || P[1] - Q[1]; }).forEach(function(q){ q[2](); });
}
// ---- 58-1 Z を2回出して引き算 の図（※ textbook/gen/make_section.py が textbook/gen/data/u58_s1.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U58S1K = {
  sr: {"vars":[],"items":[{"t":"w","id":"u58s1srL","pts":[[478,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u58s1srw2","pts":[[478,800],[1045,800]],"vis":[],"dash":0},{"t":"w","id":"u58s1srw3","pts":[[478,360],[478,568]],"vis":[],"dash":0},{"t":"w","id":"u58s1srw4","pts":[[478,592],[478,800]],"vis":[],"dash":0},{"t":"w","id":"u58s1srw5","pts":[[1045,360],[1045,403.33]],"vis":[],"dash":0},{"t":"w","id":"u58s1srw6","pts":[[1045,463.33],[1045,506.67]],"vis":[],"dash":0},{"t":"w","id":"u58s1srw7","pts":[[1045,506.67],[1045,550]],"vis":[],"dash":0},{"t":"w","id":"u58s1srw8","pts":[[1045,610],[1045,653.33]],"vis":[],"dash":0},{"t":"w","id":"u58s1srw9","pts":[[1045,653.33],[1045,696.67]],"vis":[],"dash":0},{"t":"w","id":"u58s1srw10","pts":[[1045,756.67],[1045,800]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":568,"xm":478,"ym":592,"vis":[],"side":-1,"lab":[516.03,580,"start"],"f":"ac"},{"t":"r","k":"r","x":1045,"y":433.33,"dir":"v","vis":[],"lab":[1024.97,433.33,"end"]},{"t":"ind","k":"l","x":1045,"y":580,"dir":"v","vis":[],"lab":[1065.03,580,"start"],"f":"ind","cd":1},{"t":"r","k":"r0","x":1045,"y":726.67,"dir":"v","vis":[],"lab":[1024.97,726.67,"end"]},{"t":"i","k":"i","x0":461,"y0":556.5,"x1":461,"y1":516.5,"lab":[444.97,536.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n3",1,[]],["R","r","n1","n5",1,[]],["R","l","n5","n6",0,[]],["R","r0","n6","n3",1,[]]]}
};
function tbU58s1sr(d, p, L){ tbFig_Draw(d, p, L, U58S1K.sr); }
// ---- 58-2 周波数を変えた後の力率 の図（※ textbook/gen/make_section.py が textbook/gen/data/u58_s2.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U58S2K = {
  rc: {"vars":[],"items":[{"t":"w","id":"u58s2rcL","pts":[[478,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u58s2rcw2","pts":[[478,670],[1045,670]],"vis":[],"dash":0},{"t":"w","id":"u58s2rcw3","pts":[[478,360],[478,503]],"vis":[],"dash":0},{"t":"w","id":"u58s2rcw4","pts":[[478,527],[478,670]],"vis":[],"dash":0},{"t":"w","id":"u58s2rcw5","pts":[[1045,360],[1045,407.5]],"vis":[],"dash":0},{"t":"w","id":"u58s2rcw6","pts":[[1045,467.5],[1045,515]],"vis":[],"dash":0},{"t":"w","id":"u58s2rcw7","pts":[[1045,515],[1045,562.5]],"vis":[],"dash":0},{"t":"w","id":"u58s2rcw8","pts":[[1045,622.5],[1045,670]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":503,"xm":478,"ym":527,"vis":[],"side":-1,"lab":[516.02,515,"start"],"f":"ac"},{"t":"r","k":"r","x":1045,"y":437.5,"dir":"v","vis":[],"lab":[1024.98,437.5,"end"]},{"t":"cap","k":"c","x":1045,"y":592.5,"dir":"v","vis":[],"lab":[1018.98,592.5,"end"],"fh":1,"f":"cap","F":33.6},{"t":"i","k":"i","x0":461,"y0":491.5,"x1":461,"y1":451.5,"lab":[444.98,471.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n3",1,[]],["R","r","n1","n5",1,[]],["R","c","n5","n3",1,[]]]}
};
function tbU58s2rc(d, p, L){ tbFig_Draw(d, p, L, U58S2K.rc); }
// ---- 58-3 並列共振で LC を切れた線に の図（※ textbook/gen/make_section.py が textbook/gen/data/u58_s3.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U58S3K = {
  pr: {"vars":[],"items":[{"t":"w","id":"u58s3prL","pts":[[478,360],[639.67,360]],"vis":[],"dash":0},{"t":"w","id":"u58s3prw2","pts":[[699.67,360],[861.35,360]],"vis":[],"dash":0},{"t":"w","id":"u58s3prw3","pts":[[478,580],[861.35,580]],"vis":[],"dash":0},{"t":"w","id":"u58s3prw4","pts":[[861.35,360],[1068.13,360]],"vis":[],"dash":0},{"t":"w","id":"u58s3prw5","pts":[[861.35,580],[1068.13,580]],"vis":[],"dash":0},{"t":"w","id":"u58s3prw6","pts":[[1068.13,360],[1285.98,360]],"vis":[],"dash":0},{"t":"w","id":"u58s3prw7","pts":[[1068.13,580],[1285.98,580]],"vis":[],"dash":0},{"t":"w","id":"u58s3prw8","pts":[[478,360],[478,458]],"vis":[],"dash":0},{"t":"w","id":"u58s3prw9","pts":[[478,482],[478,580]],"vis":[],"dash":0},{"t":"w","id":"u58s3prw10","pts":[[861.35,360],[861.35,440]],"vis":[],"dash":0},{"t":"w","id":"u58s3prw11","pts":[[861.35,500],[861.35,580]],"vis":[],"dash":0},{"t":"w","id":"u58s3prw12","pts":[[1068.13,360],[1068.13,440]],"vis":[],"dash":0},{"t":"w","id":"u58s3prw13","pts":[[1068.13,500],[1068.13,580]],"vis":[],"dash":0},{"t":"w","id":"u58s3prw14","pts":[[1285.98,360],[1285.98,440]],"vis":[],"dash":0},{"t":"w","id":"u58s3prw15","pts":[[1285.98,500],[1285.98,580]],"vis":[],"dash":0},{"t":"r","k":"r1","x":669.67,"y":360,"dir":"h","vis":[],"lab":[669.67,313.88,null]},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[],"side":-1,"lab":[517.32,470,"start"],"f":"ac"},{"t":"cap","k":"c","x":861.35,"y":470,"dir":"v","vis":[],"lab":[888.67,470,"start"],"fh":1,"f":"cap","F":55.4},{"t":"ind","k":"l","x":1068.13,"y":470,"dir":"v","vis":[],"lab":[1089.45,470,"start"],"f":"ind","cd":1},{"t":"r","k":"r2","x":1285.98,"y":470,"dir":"v","vis":[],"lab":[1307.3,470,"start"]},{"t":"d","id":"u58s3prj6","x":861.35,"y":360,"vis":[]},{"t":"d","id":"u58s3prj9","x":861.35,"y":580,"vis":[]},{"t":"d","id":"u58s3prj10","x":1068.13,"y":360,"vis":[]},{"t":"d","id":"u58s3prj13","x":1068.13,"y":580,"vis":[]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[443.68,426.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["R","r1","n1","n2",1,[]],["E","src","n1","n5",1,[]],["R","c","n2","n5",1,[]],["R","l","n2","n5",0,[]],["R","r2","n2","n5",1,[]]]}
};
function tbU58s3pr(d, p, L){ tbFig_Draw(d, p, L, U58S3K.pr); }
// ---- 58-4 同相の分に足して三平方 の図（※ textbook/gen/make_section.py が textbook/gen/data/u58_s4.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U58S4K = {
  ph: {"vars":[],"items":[{"f":"ln","id":"frm","pts":[[100,100],[900,100],[900,760],[100,760]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"ph","sfx":"","Ox":300,"Oy":430,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU58s4ph(d, p, L){ tbFig_Draw(d, p, L, U58S4K.ph); }
// ---- 58-5 直並列の共振 の図（※ textbook/gen/make_section.py が textbook/gen/data/u58_s5.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U58S5K = {
  lc: {"vars":[],"items":[{"t":"w","id":"u58s5lcL","pts":[[478,360],[589.75,360]],"vis":[],"dash":0},{"t":"w","id":"u58s5lcw2","pts":[[649.75,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u58s5lcw3","pts":[[478,580],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u58s5lcw4","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u58s5lcw5","pts":[[761.5,580],[1045,580]],"vis":[],"dash":0},{"t":"w","id":"u58s5lcw6","pts":[[478,360],[478,458]],"vis":[],"dash":0},{"t":"w","id":"u58s5lcw7","pts":[[478,482],[478,580]],"vis":[],"dash":0},{"t":"w","id":"u58s5lcw8","pts":[[761.5,360],[761.5,440]],"vis":[],"dash":0},{"t":"w","id":"u58s5lcw9","pts":[[761.5,500],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u58s5lcw10","pts":[[1045,360],[1045,440]],"vis":[],"dash":0},{"t":"w","id":"u58s5lcw11","pts":[[1045,500],[1045,580]],"vis":[],"dash":0},{"t":"ind","k":"l1","x":619.75,"y":360,"dir":"h","vis":[],"lab":[619.75,327.06,null],"f":"ind","cd":1},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[],"side":-1,"lab":[515.96,470,"start"],"f":"ac"},{"t":"ind","k":"l2","x":761.5,"y":470,"dir":"v","vis":[],"lab":[781.46,470,"start"],"f":"ind","cd":1},{"t":"cap","k":"c","x":1045,"y":470,"dir":"v","vis":[],"lab":[1025.04,430,"end"],"fh":1,"f":"cap","F":32.7},{"t":"d","id":"u58s5lcj6","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u58s5lcj9","x":761.5,"y":580,"vis":[]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[445.04,426.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["R","l1","n1","n2",0,[]],["E","src","n1","n4",1,[]],["R","l2","n2","n4",0,[]],["R","c","n2","n4",1,[]]]}
};
function tbU58s5lc(d, p, L){ tbFig_Draw(d, p, L, U58S5K.lc); }
// ---- 58-6 単相3線の真ん中の線の電流 の図（※ textbook/gen/make_section.py が textbook/gen/data/u58_s6.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U58S6K = {
  w3: {"vars":[],"items":[{"t":"w","id":"u58s6w3L","pts":[[478,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w2","pts":[[478,930],[761.5,930]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w3","pts":[[761.5,930],[1045,930]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w4","pts":[[478,360],[478,490.5]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w5","pts":[[478,514.5],[478,645]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w6","pts":[[478,645],[478,775.5]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w7","pts":[[478,799.5],[478,930]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w8","pts":[[1045,392.5],[1045,417.5]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w9","pts":[[1045,477.5],[1045,527.5]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w10","pts":[[1045,587.5],[1045,612.5]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w11","pts":[[1045,360],[1045,392.5]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w12","pts":[[1045,612.5],[1045,645]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w13","pts":[[1045,677.5],[1045,702.5]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w14","pts":[[1045,762.5],[1045,812.5]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w15","pts":[[1045,872.5],[1045,897.5]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w16","pts":[[1045,645],[1045,677.5]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w17","pts":[[1045,897.5],[1045,930]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w18","pts":[[478,645],[761.5,645]],"vis":[],"dash":0},{"t":"w","id":"u58s6w3w19","pts":[[761.5,645],[1045,645]],"vis":[],"dash":0},{"t":"ac","k":"s1","dir":"v","xp":478,"yp":490.5,"xm":478,"ym":514.5,"vis":[],"side":-1,"lab":[516.22,502.5,"start"],"f":"ac"},{"t":"ac","k":"s2","dir":"v","xp":478,"yp":775.5,"xm":478,"ym":799.5,"vis":[],"side":-1,"lab":[516.22,787.5,"start"],"f":"ac"},{"t":"r","k":"r1","x":1045,"y":447.5,"dir":"v","vis":[],"lab":[1024.78,447.5,"end"]},{"t":"ind","k":"l1","x":1045,"y":557.5,"dir":"v","vis":[],"lab":[1024.78,557.5,"end"],"f":"ind","cd":1},{"t":"r","k":"r2","x":1045,"y":732.5,"dir":"v","vis":[],"lab":[1024.78,732.5,"end"]},{"t":"cap","k":"c2","x":1045,"y":842.5,"dir":"v","vis":[],"lab":[1018.78,842.5,"end"],"fh":1,"f":"cap","F":37},{"t":"d","id":"u58s6w3j3","x":478,"y":645,"vis":[]},{"t":"d","id":"u58s6w3j16","x":1045,"y":645,"vis":[]},{"t":"i","k":"ic","x0":741.5,"y0":947,"x1":781.5,"y1":947,"lab":[761.5,981.57,null],"vis":[],"ax":"h","iside":"down","io":1},{"t":"i","k":"ia","x0":461,"y0":479,"x1":461,"y1":439,"lab":[444.78,459,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"ib","x0":741.5,"y0":628,"x1":781.5,"y1":628,"lab":[761.5,593.43,null],"vis":[],"ax":"h","iside":"up","io":1}],"flows":[],"base":110,"von":["s1","s2"],"bands":"never","pts":[],"net":[["E","s1","n1","n5",1,[]],["E","s2","n5","n3",1,[]],["R","r1","n1","n7",1,[]],["R","l1","n7","n5",0,[]],["R","r2","n5","n8",1,[]],["R","c2","n8","n3",1,[]]]}
};
function tbU58s6w3(d, p, L){ tbFig_Draw(d, p, L, U58S6K.w3); }
// ---- 58-7 枝の電流から全体の電力 の図（※ textbook/gen/make_section.py が textbook/gen/data/u58_s7.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U58S7K = {
  pw: {"vars":[],"items":[{"t":"w","id":"u58s7pwL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u58s7pww2","pts":[[478,760],[761.5,760]],"vis":[],"dash":0},{"t":"w","id":"u58s7pww3","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u58s7pww4","pts":[[761.5,760],[1045,760]],"vis":[],"dash":0},{"t":"w","id":"u58s7pww5","pts":[[478,360],[478,548]],"vis":[],"dash":0},{"t":"w","id":"u58s7pww6","pts":[[478,572],[478,760]],"vis":[],"dash":0},{"t":"w","id":"u58s7pww7","pts":[[761.5,410],[761.5,455]],"vis":[],"dash":0},{"t":"w","id":"u58s7pww8","pts":[[761.5,515],[761.5,605]],"vis":[],"dash":0},{"t":"w","id":"u58s7pww9","pts":[[761.5,665],[761.5,710]],"vis":[],"dash":0},{"t":"w","id":"u58s7pww10","pts":[[761.5,360],[761.5,410]],"vis":[],"dash":0},{"t":"w","id":"u58s7pww11","pts":[[761.5,710],[761.5,760]],"vis":[],"dash":0},{"t":"w","id":"u58s7pww12","pts":[[1045,430],[1045,475]],"vis":[],"dash":0},{"t":"w","id":"u58s7pww13","pts":[[1045,535],[1045,605]],"vis":[],"dash":0},{"t":"w","id":"u58s7pww14","pts":[[1045,665],[1045,690]],"vis":[],"dash":0},{"t":"w","id":"u58s7pww15","pts":[[1045,360],[1045,430]],"vis":[],"dash":0},{"t":"w","id":"u58s7pww16","pts":[[1045,690],[1045,760]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":548,"xm":478,"ym":572,"vis":[],"side":-1,"lab":[515.99,560,"start"],"f":"ac"},{"t":"r","k":"r1","x":761.5,"y":485,"dir":"v","vis":[],"lab":[781.49,485,"start"]},{"t":"cap","k":"c1","x":761.5,"y":635,"dir":"v","vis":[],"lab":[787.49,635,"start"],"fh":1,"f":"cap","F":33.2},{"t":"v","k":"vc1","x":761.5,"y":635,"dir":"v","side":-1,"hi":-1,"vis":[],"elem":"c1","lab":[676.5,635,"end"]},{"t":"r","k":"r2","x":1045,"y":505,"dir":"v","vis":[],"lab":[1025.01,521,"end"]},{"t":"cap","k":"c2","x":1045,"y":635,"dir":"v","vis":[],"lab":[1025.01,595,"end"],"fh":1,"f":"cap","F":33.2},{"t":"d","id":"u58s7pwj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u58s7pwj11","x":761.5,"y":760,"vis":[]},{"t":"i","k":"i","x0":461,"y0":536.5,"x1":461,"y1":496.5,"lab":[445.01,516.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"i1","x0":744.5,"y0":412.5,"x1":744.5,"y1":452.5,"lab":[728.51,432.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"i2","x0":1062,"y0":432.5,"x1":1062,"y1":472.5,"lab":[1077.99,452.5,"start"],"vis":[],"ax":"v","sd":1,"io":1}],"flows":[],"base":110,"von":["src","vc1"],"bands":"never","pts":[],"net":[["E","src","n1","n4",1,[]],["R","r1","n1","n7",1,[]],["R","c1","n7","n4",1,[]],["R","r2","n1","n8",1,[]],["R","c2","n8","n4",1,[]]]}
};
function tbU58s7pw(d, p, L){ tbFig_Draw(d, p, L, U58S7K.pw); }
// ---- 58-8 ベクトルの和から位相 の図（※ textbook/gen/make_section.py が textbook/gen/data/u58_s8.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U58S8K = {
  pv: {"vars":[],"items":[{"f":"ln","id":"frm","pts":[[100,100],[900,100],[900,760],[100,760]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"ph","sfx":"","Ox":300,"Oy":430,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU58s8pv(d, p, L){ tbFig_Draw(d, p, L, U58S8K.pv); }
var KINDS = {u58s1sr: tbU58s1sr, u58s2rc: tbU58s2rc, u58s3pr: tbU58s3pr, u58s4ph: tbU58s4ph, u58s5lc: tbU58s5lc, u58s6w3: tbU58s6w3, u58s7pw: tbU58s7pw, u58s8pv: tbU58s8pv};
// 電流の点の通り道（＋極から出る向き）。点の間隔＝base / I（I＝その道の電流の比）
var FLOWK = {
  // 58-1 の図は電流が流れないので載せない,
  // 58-2 の図は電流が流れないので載せない,
  // 58-3 の図は電流が流れないので載せない,
  // 58-4 の図は電流が流れないので載せない,
  // 58-5 の図は電流が流れないので載せない,
  // 58-6 の図は電流が流れないので載せない,
  // 58-7 の図は電流が流れないので載せない,
  // 58-8 の図は電流が流れないので載せない
};

// 58-1 Z を2回出して引き算 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u58_s1.py から作った。手で直さない（データを直して作り直す）。）
function tbU58s1_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU58s1_ratio(a){ var g = a.reduce(function(x, y){ return tbU58s1_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU58s1_par(a, b){ return a * b / (a + b); }
function tbU58s1_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU58s1_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU58s1_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU58s1_Qr(r){
  var gcd = tbU58s1_gcd, ratio = tbU58s1_ratio, par = tbU58s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var t = pick(r, [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27]);
    var m = pick(r, [1,2,3,4]);
    var R = ([6, 12, 5, 5, 9, 9, 16, 8, 8, 20, 12, 15, 21, 20, 7, 7, 7, 10, 10, 18, 18, 32, 21, 16, 15, 27, 9, 30][t]);
    var X = ([8, 9, 12, 12, 12, 12, 12, 15, 15, 15, 16, 20, 20, 21, 24, 24, 24, 24, 24, 24, 24, 24, 28, 30, 36, 36, 40, 40][t]);
    var R0 = ([9, 28, 11, 30, 7, 26, 19, 12, 28, 16, 18, 6, 27, 8, 3, 11, 25, 8, 22, 14, 27, 13, 24, 24, 12, 21, 21, 12][t]);
    var Z1 = ([10, 15, 13, 13, 15, 15, 20, 17, 17, 25, 20, 25, 29, 29, 25, 25, 25, 26, 26, 30, 30, 40, 35, 34, 39, 45, 41, 50][t]);
    var Z2 = ([17, 41, 20, 37, 20, 37, 37, 25, 39, 39, 34, 29, 52, 35, 26, 30, 40, 30, 40, 40, 51, 51, 53, 50, 45, 60, 50, 58][t]);
    var V = ([170, 615, 260, 481, 60, 555, 740, 425, 663, 975, 340, 725, 1508, 1015, 650, 150, 200, 390, 520, 120, 510, 2040, 1855, 850, 585, 180, 2050, 1450][t] * m);
    var I1 = ([170, 615, 260, 481, 60, 555, 740, 425, 663, 975, 340, 725, 1508, 1015, 650, 150, 200, 390, 520, 120, 510, 2040, 1855, 850, 585, 180, 2050, 1450][t] * m / [10, 15, 13, 13, 15, 15, 20, 17, 17, 25, 20, 25, 29, 29, 25, 25, 25, 26, 26, 30, 30, 40, 35, 34, 39, 45, 41, 50][t]);
    var I2 = ([170, 615, 260, 481, 60, 555, 740, 425, 663, 975, 340, 725, 1508, 1015, 650, 150, 200, 390, 520, 120, 510, 2040, 1855, 850, 585, 180, 2050, 1450][t] * m / [17, 41, 20, 37, 20, 37, 37, 25, 39, 39, 34, 29, 52, 35, 26, 30, 40, 30, 40, 40, 51, 51, 53, 50, 45, 60, 50, 58][t]);
    if (!(V <= 1000)) continue;
    var ok = (R);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU58s1_three4(ok, [{x: (Z1), why: "1つ目のインピーダンスで止めた（引き算で $X$ を消す）", w: 0, cut: 1}, {x: (Z2), why: "2つ目のインピーダンスで止めた", w: 1, cut: 1}, {x: (X), why: "$X_L$ を出した（求めるのは $R$）", w: 2, cut: 0}, {x: (Z2 - Z1), why: "インピーダンスの差を $R$ とした（2乗して引く）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u58s1r", text: "図のように、抵抗 $R$ とコイルを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につなぐと、$" + fmt(I1) + "\\,\\mathrm{A}$ の電流が流れました。さらに $" + fmt(R0) + "\\,\\Omega$ の抵抗 $R_0$ を直列につなぐと、電流は $" + fmt(I2) + "\\,\\mathrm{A}$ になりました。抵抗 $R$ は何 Ω ですか。", fig: {kind: "u58s1sr", L: tbU58s1_fig({"src":"{V}","r":"{R}","l":"{X}_L","r0":"{R}_0","i":"{I}"}, [["src", "{V}=" + qf(V, "V")], ["r0", "{R}_0=" + qf(R0, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Z_1 = \\dfrac{" + fmt(V) + "}{" + fmt(I1) + "} = " + qv(Z1, "O") + "$、$Z_2 = \\dfrac{" + fmt(V) + "}{" + fmt(I2) + "} = " + qv(Z2, "O") + "$", "$" + fmt(Z2) + "^2 - " + fmt(Z1) + "^2 = (R + " + fmt(R0) + ")^2 - R^2$ より $R = " + qv(ok, "O") + "$"], chk: {form: "u58s1r", p: {t: t, m: m}}};
  }
  throw new Error("u58s1r：条件に合う数字が見つからない");
}
function tbU58s1_Qx(r){
  var gcd = tbU58s1_gcd, ratio = tbU58s1_ratio, par = tbU58s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var t = pick(r, [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27]);
    var m = pick(r, [1,2,3,4]);
    var R = ([6, 12, 5, 5, 9, 9, 16, 8, 8, 20, 12, 15, 21, 20, 7, 7, 7, 10, 10, 18, 18, 32, 21, 16, 15, 27, 9, 30][t]);
    var X = ([8, 9, 12, 12, 12, 12, 12, 15, 15, 15, 16, 20, 20, 21, 24, 24, 24, 24, 24, 24, 24, 24, 28, 30, 36, 36, 40, 40][t]);
    var R0 = ([9, 28, 11, 30, 7, 26, 19, 12, 28, 16, 18, 6, 27, 8, 3, 11, 25, 8, 22, 14, 27, 13, 24, 24, 12, 21, 21, 12][t]);
    var Z1 = ([10, 15, 13, 13, 15, 15, 20, 17, 17, 25, 20, 25, 29, 29, 25, 25, 25, 26, 26, 30, 30, 40, 35, 34, 39, 45, 41, 50][t]);
    var Z2 = ([17, 41, 20, 37, 20, 37, 37, 25, 39, 39, 34, 29, 52, 35, 26, 30, 40, 30, 40, 40, 51, 51, 53, 50, 45, 60, 50, 58][t]);
    var V = ([170, 615, 260, 481, 60, 555, 740, 425, 663, 975, 340, 725, 1508, 1015, 650, 150, 200, 390, 520, 120, 510, 2040, 1855, 850, 585, 180, 2050, 1450][t] * m);
    var I1 = ([170, 615, 260, 481, 60, 555, 740, 425, 663, 975, 340, 725, 1508, 1015, 650, 150, 200, 390, 520, 120, 510, 2040, 1855, 850, 585, 180, 2050, 1450][t] * m / [10, 15, 13, 13, 15, 15, 20, 17, 17, 25, 20, 25, 29, 29, 25, 25, 25, 26, 26, 30, 30, 40, 35, 34, 39, 45, 41, 50][t]);
    var I2 = ([170, 615, 260, 481, 60, 555, 740, 425, 663, 975, 340, 725, 1508, 1015, 650, 150, 200, 390, 520, 120, 510, 2040, 1855, 850, 585, 180, 2050, 1450][t] * m / [17, 41, 20, 37, 20, 37, 37, 25, 39, 39, 34, 29, 52, 35, 26, 30, 40, 30, 40, 40, 51, 51, 53, 50, 45, 60, 50, 58][t]);
    if (!(V <= 1000)) continue;
    var ok = (X);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU58s1_three4(ok, [{x: (R), why: "$R$ で止めた（$X_L = \\sqrt{Z_1^2 - R^2}$）", w: 0, cut: 1}, {x: (Z1), why: "1つ目のインピーダンスで止めた", w: 1, cut: 1}, {x: (Z1 - R), why: "$Z_1$ から $R$ を数字のまま引いた（三平方の定理）", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u58s1x", text: "図のように、抵抗 $R$ とコイルを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につなぐと、$" + fmt(I1) + "\\,\\mathrm{A}$ の電流が流れました。さらに $" + fmt(R0) + "\\,\\Omega$ の抵抗 $R_0$ を直列につなぐと、電流は $" + fmt(I2) + "\\,\\mathrm{A}$ になりました。コイルの誘導性リアクタンス $X_L$ は何 Ω ですか。", fig: {kind: "u58s1sr", L: tbU58s1_fig({"src":"{V}","r":"{R}","l":"{X}_L","r0":"{R}_0","i":"{I}"}, [["src", "{V}=" + qf(V, "V")], ["r0", "{R}_0=" + qf(R0, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Z_1 = " + qv(Z1, "O") + "$、$Z_2 = " + qv(Z2, "O") + "$ を引き算して $R = " + qv(R, "O") + "$", "$X_L = \\sqrt{" + fmt(Z1) + "^2 - " + fmt(R) + "^2} = " + qv(ok, "O") + "$"], chk: {form: "u58s1x", p: {t: t, m: m}}};
  }
  throw new Error("u58s1x：条件に合う数字が見つからない");
}
function tbU58s1_Qi2(r){
  var gcd = tbU58s1_gcd, ratio = tbU58s1_ratio, par = tbU58s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var t = pick(r, [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27]);
    var m = pick(r, [1,2,3,4]);
    var R = ([6, 12, 5, 5, 9, 9, 16, 8, 8, 20, 12, 15, 21, 20, 7, 7, 7, 10, 10, 18, 18, 32, 21, 16, 15, 27, 9, 30][t]);
    var X = ([8, 9, 12, 12, 12, 12, 12, 15, 15, 15, 16, 20, 20, 21, 24, 24, 24, 24, 24, 24, 24, 24, 28, 30, 36, 36, 40, 40][t]);
    var R0 = ([9, 28, 11, 30, 7, 26, 19, 12, 28, 16, 18, 6, 27, 8, 3, 11, 25, 8, 22, 14, 27, 13, 24, 24, 12, 21, 21, 12][t]);
    var Z1 = ([10, 15, 13, 13, 15, 15, 20, 17, 17, 25, 20, 25, 29, 29, 25, 25, 25, 26, 26, 30, 30, 40, 35, 34, 39, 45, 41, 50][t]);
    var Z2 = ([17, 41, 20, 37, 20, 37, 37, 25, 39, 39, 34, 29, 52, 35, 26, 30, 40, 30, 40, 40, 51, 51, 53, 50, 45, 60, 50, 58][t]);
    var V = ([170, 615, 260, 481, 60, 555, 740, 425, 663, 975, 340, 725, 1508, 1015, 650, 150, 200, 390, 520, 120, 510, 2040, 1855, 850, 585, 180, 2050, 1450][t] * m);
    var I1 = ([170, 615, 260, 481, 60, 555, 740, 425, 663, 975, 340, 725, 1508, 1015, 650, 150, 200, 390, 520, 120, 510, 2040, 1855, 850, 585, 180, 2050, 1450][t] * m / [10, 15, 13, 13, 15, 15, 20, 17, 17, 25, 20, 25, 29, 29, 25, 25, 25, 26, 26, 30, 30, 40, 35, 34, 39, 45, 41, 50][t]);
    var I2 = ([170, 615, 260, 481, 60, 555, 740, 425, 663, 975, 340, 725, 1508, 1015, 650, 150, 200, 390, 520, 120, 510, 2040, 1855, 850, 585, 180, 2050, 1450][t] * m / [17, 41, 20, 37, 20, 37, 37, 25, 39, 39, 34, 29, 52, 35, 26, 30, 40, 30, 40, 40, 51, 51, 53, 50, 45, 60, 50, 58][t]);
    if (!(V <= 1000)) continue;
    var ok = (I2);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU58s1_three4(ok, [{x: (V / (Z1 + R0)), why: "$Z_1$ に $R_0$ を数字のまま足した（$R$ に足して三角形を作り直す）", w: 0, cut: 0}, {x: (X), why: "$X_L$ を出して止めた", w: 1, cut: 1}, {x: (Z2), why: "足した後のインピーダンスで止めた（電圧を割る）", w: 2, cut: 1}, {x: (I1), why: "足す前の電流のまま", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u58s1i2", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗 $R$ とコイルを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につなぐと、$" + fmt(I1) + "\\,\\mathrm{A}$ の電流が流れました。さらに $" + fmt(R0) + "\\,\\Omega$ の抵抗 $R_0$ を直列につなぐと、電流は何 A になりますか。", fig: {kind: "u58s1sr", L: tbU58s1_fig({"src":"{V}","r":"{R}","l":"{X}_L","r0":"{R}_0","i":"{I}"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["r0", "{R}_0=" + qf(R0, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Z_1 = \\dfrac{" + fmt(V) + "}{" + fmt(I1) + "} = " + qv(Z1, "O") + "$、$X_L = \\sqrt{" + fmt(Z1) + "^2 - " + fmt(R) + "^2} = " + qv(X, "O") + "$", "$Z_2 = \\sqrt{" + fmt(R + R0) + "^2 + " + fmt(X) + "^2} = " + qv(Z2, "O") + "$　$I = \\dfrac{" + fmt(V) + "}{" + fmt(Z2) + "} = " + qv(ok, "A") + "$"], chk: {form: "u58s1i2", p: {t: t, m: m}}};
  }
  throw new Error("u58s1i2：条件に合う数字が見つからない");
}
// 58-2 周波数を変えた後の力率 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u58_s2.py から作った。手で直さない（データを直して作り直す）。）
function tbU58s2_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU58s2_ratio(a){ var g = a.reduce(function(x, y){ return tbU58s2_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU58s2_par(a, b){ return a * b / (a + b); }
function tbU58s2_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU58s2_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU58s2_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU58s2_Qpf2(r){
  var gcd = tbU58s2_gcd, ratio = tbU58s2_ratio, par = tbU58s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [4,8,12,16,20,24]);
    var pf = pick(r, [0.6,0.8]);
    var n = pick(r, [2,3,0.5]);
    var X1 = (R * (pf == 0.6 ? 4 / 3 : 3 / 4));
    var X2 = (R * (pf == 0.6 ? 4 / 3 : 3 / 4) / n);
    var A = ((R / Math.sqrt(R * R + X2 * X2)).toFixed(2));
    var B = ((R / Math.sqrt(R * R + X1 * X1 * n * n)).toFixed(2));
    var D = ((R / X2).toFixed(2));
    var P0 = (pf.toFixed(2));
    var NW = ((n == 2 ? '2 倍' : n == 3 ? '3 倍' : '半分'));
    if (!(distinct([A, B, D, P0]) && R / X2 < 10)) continue;
    var _c = choices(r, [{t: "$" + String(A) + "$", v: String(A)}, {t: "$" + String(P0) + "$", v: String(P0), why: "周波数で力率は変わらないとした（$X_C$ が変わる）"}, {t: "$" + String(B) + "$", v: String(B), why: "$X_C$ を周波数と同じ向きに変えた（$X_C$ は周波数に反比例）"}, {t: "$" + String(D) + "$", v: String(D), why: "$\\dfrac{R}{X_C}$ とした（力率は $\\dfrac{R}{Z}$）"}]);
    return {form: "u58s2pf2", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗とコンデンサを直列につなぎ、交流電源につなぐと、力率は $" + fmt(pf) + "$ でした。電源の電圧は変えずに、周波数を" + String(NW) + "にすると、力率はいくらになりますか。", fig: {kind: "u58s2rc", L: tbU58s2_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}"}, [["r", "{R}=" + qf(R, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Z = \\dfrac{" + fmt(R) + "}{" + fmt(pf) + "}$、$X_C = " + qv(X1, "O") + "$　周波数が" + String(NW) + "なので $X_C = " + qv(X2, "O") + "$", "$\\cos\\theta = \\dfrac{" + fmt(R) + "}{\\sqrt{" + fmt(R) + "^2 + " + fmt(X2) + "^2}}$　およそ $" + String(A) + "$"], chk: {form: "u58s2pf2", p: {R: R, pf: pf, n: n}}};
  }
  throw new Error("u58s2pf2：条件に合う数字が見つからない");
}
function tbU58s2_Qcur(r){
  var gcd = tbU58s2_gcd, ratio = tbU58s2_ratio, par = tbU58s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [4,8,12,16,20,24]);
    var pf = pick(r, [0.6,0.8]);
    var n = pick(r, [2,3,0.5]);
    var V = pick(r, [50,100,200]);
    var X1 = (R * (pf == 0.6 ? 4 / 3 : 3 / 4));
    var X2 = (R * (pf == 0.6 ? 4 / 3 : 3 / 4) / n);
    var A = ((V / Math.sqrt(R * R + X2 * X2)).toFixed(1));
    var B = ((V * pf / R).toFixed(1));
    var D = ((V / (R + X2)).toFixed(1));
    var E = ((V / Math.sqrt(R * R + X1 * X1 * n * n)).toFixed(1));
    var NW = ((n == 2 ? '2 倍' : n == 3 ? '3 倍' : '半分'));
    if (!(distinct([A, B, D, E]))) continue;
    var _c = choices(r, [{t: "およそ $" + String(A) + "\\,\\mathrm{A}$", v: String(A)}, {t: "およそ $" + String(B) + "\\,\\mathrm{A}$", v: String(B), why: "周波数を変える前の電流（$X_C$ が変わる）"}, {t: "およそ $" + String(D) + "\\,\\mathrm{A}$", v: String(D), why: "$R$ と $X_C$ を数字のまま足した（三平方の定理）"}, {t: "およそ $" + String(E) + "\\,\\mathrm{A}$", v: String(E), why: "$X_C$ を周波数と同じ向きに変えた（反比例）"}]);
    return {form: "u58s2cur", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗とコンデンサを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につなぐと、力率は $" + fmt(pf) + "$ でした。電源の電圧は変えずに、周波数を" + String(NW) + "にすると、電流はおよそ何 A になりますか。", fig: {kind: "u58s2rc", L: tbU58s2_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$X_C = " + qv(X1, "O") + "$　周波数が" + String(NW) + "なので $X_C = " + qv(X2, "O") + "$", "$I = \\dfrac{" + fmt(V) + "}{\\sqrt{" + fmt(R) + "^2 + " + fmt(X2) + "^2}}$　およそ $" + String(A) + "\\,\\mathrm{A}$"], chk: {form: "u58s2cur", p: {V: V, R: R, pf: pf, n: n}}};
  }
  throw new Error("u58s2cur：条件に合う数字が見つからない");
}
function tbU58s2_Qfq(r){
  var gcd = tbU58s2_gcd, ratio = tbU58s2_ratio, par = tbU58s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [4,8,12,16,20,24]);
    var p1 = pick(r, [0,1,2,3]);
    var p2 = pick(r, [0,1,2,3]);
    var f = pick(r, [30,49,50,60,90,100,120,147,150,200]);
    var c1 = ([0.6, 0.8, 0.28, 0.96][p1]);
    var c2 = ([0.6, 0.8, 0.28, 0.96][p2]);
    var t1 = ([4 / 3, 3 / 4, 24 / 7, 7 / 24][p1]);
    var t2 = ([4 / 3, 3 / 4, 24 / 7, 7 / 24][p2]);
    var X1 = (R * [4 / 3, 3 / 4, 24 / 7, 7 / 24][p1]);
    var X2 = (R * [4 / 3, 3 / 4, 24 / 7, 7 / 24][p2]);
    var F2 = (f * [4 / 3, 3 / 4, 24 / 7, 7 / 24][p1] / [4 / 3, 3 / 4, 24 / 7, 7 / 24][p2]);
    if (!(p1 != p2 && nice(F2) && nice(X1) && nice(X2) && nice(f * t2 / t1) && nice(f * c2 / c1) && F2 <= 2000 && F2 >= 10)) continue;
    var ok = (F2);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU58s2_three4(ok, [{x: (f * t2 / t1), why: "$X_C$ を周波数に比例とした（反比例）", w: 0, cut: 0}, {x: (f * c2 / c1), why: "力率の比で周波数を変えた（$X_C$ の比で変える）", w: 1, cut: 0}, {x: (X1), why: "はじめの $X_C$ で止めた", w: 2, cut: 1}, {x: (X2), why: "ねらいの $X_C$ で止めた（周波数に直す）", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u58s2fq", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗とコンデンサを直列につなぎ、周波数 $" + fmt(f) + "\\,\\mathrm{Hz}$ の交流電源につなぐと、力率は $" + fmt(c1) + "$ でした。力率を $" + fmt(c2) + "$ にするには、周波数を何 Hz にすればよいですか。", fig: {kind: "u58s2rc", L: tbU58s2_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}"}, [["r", "{R}=" + qf(R, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$X_C$：はじめ $" + qv(X1, "O") + "$、ねらい $" + qv(X2, "O") + "$（三角形で出す）", "$X_C$ は周波数に反比例なので $f = " + fmt(f) + " \\times \\dfrac{" + fmt(X1) + "}{" + fmt(X2) + "} = " + fmt(ok) + "\\,\\mathrm{Hz}$"], chk: {form: "u58s2fq", p: {R: R, p1: p1, p2: p2, f: f}}};
  }
  throw new Error("u58s2fq：条件に合う数字が見つからない");
}
// 58-3 並列共振で LC を切れた線に の練習（※ textbook/gen/make_section.py が textbook/gen/data/u58_s3.py から作った。手で直さない（データを直して作り直す）。）
function tbU58s3_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU58s3_ratio(a){ var g = a.reduce(function(x, y){ return tbU58s3_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU58s3_par(a, b){ return a * b / (a + b); }
function tbU58s3_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU58s3_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU58s3_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU58s3_Qir(r){
  var gcd = tbU58s3_gcd, ratio = tbU58s3_ratio, par = tbU58s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [20,50,100,200]);
    var R1 = pick(r, [5,10,15,20,25,30,40,50]);
    var R2 = pick(r, [5,10,15,20,25,30,40,50]);
    var w = pick(r, [100,200,250,500,1000,2000]);
    var L = pick(r, [10,20,40,50,100,200,400,500]);
    var C = (1000000000 / (w * w * L));
    var I = (V / (R1 + R2));
    if (!(nice(C) && C >= 1 && C <= 1000 && R1 != R2 && nice(I) && nice(V / R1) && nice(V / R2) && I != R1 + R2)) continue;
    var ok = (I);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU58s3_three4(ok, [{x: (V / R1), why: "$L$ と $C$ を導線と読んだ（並列共振では切れた線）", w: 0, cut: 0}, {x: (V / R2), why: "$R_2$ だけで割った（$R_1$ も直列に残る）", w: 1, cut: 1}, {x: (R1 + R2), why: "合成の抵抗で止めた（電圧を割る）", w: 2, cut: 1}, {x: (V * (R1 + R2) / (R1 * R2)), why: "$R_1$ と $R_2$ を並列にした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u58s3ir", text: "図のように、$" + fmt(R1) + "\\,\\Omega$ の抵抗 $R_1$ の先に、$" + fmt(C) + "\\,\\mu\\mathrm{F}$ のコンデンサ・$" + fmt(L) + "\\,\\mathrm{mH}$ のコイル・$" + fmt(R2) + "\\,\\Omega$ の抵抗 $R_2$ の並列をつなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$、角周波数 $" + fmt(w) + "\\,\\mathrm{rad/s}$ の交流電源につなぎました。電流は何 A ですか。", fig: {kind: "u58s3pr", L: tbU58s3_fig({"src":"{V}","r1":"{R}_1","c":"{C}","l":"{L}","r2":"{R}_2","i":"{I}"}, [["src", "{V}=" + qf(V, "V")], ["r1", "{R}_1=" + qf(R1, "O")], ["r2", "{R}_2=" + qf(R2, "O")], ["c", "{C}=" + fmt(C) + " μF"], ["l", "{L}=" + fmt(L) + " mH"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dfrac{1}{\\sqrt{LC}} = " + fmt(w) + "\\,\\mathrm{rad/s}$ なので並列共振。$L$ と $C$ は切れた線", "$I = \\dfrac{" + fmt(V) + "}{" + fmt(R1) + " + " + fmt(R2) + "} = " + qv(ok, "A") + "$"], chk: {form: "u58s3ir", p: {V: V, R1: R1, R2: R2, L: L, C: C}}};
  }
  throw new Error("u58s3ir：条件に合う数字が見つからない");
}
function tbU58s3_Qwr(r){
  var gcd = tbU58s3_gcd, ratio = tbU58s3_ratio, par = tbU58s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [20,50,100,200]);
    var R1 = pick(r, [5,10,15,20,25,30,40,50]);
    var R2 = pick(r, [5,10,15,20,25,30,40,50]);
    var w = pick(r, [100,200,250,500,1000,2000]);
    var L = pick(r, [10,20,40,50,100,200,400,500]);
    var C = (1000000000 / (w * w * L));
    if (!(nice(C) && C >= 1 && C <= 1000 && nice(1 / w) && w * w <= 10000000 && V / (R1 + R2) != w && nice(V / (R1 + R2)))) continue;
    var ok = (w);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU58s3_three4(ok, [{x: (w * w), why: "$\\sqrt{\\;\\;}$ をとっていない", w: 0, cut: 1}, {x: (1 / w), why: "$\\sqrt{LC}$ で止めた（1 をそれで割る）", w: 1, cut: 1}, {x: (V / (R1 + R2)), why: "共振の時の電流を出した（求めるのは角周波数）", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u58s3wr", text: "図のように、$" + fmt(R1) + "\\,\\Omega$ の抵抗 $R_1$ の先に、$" + fmt(C) + "\\,\\mu\\mathrm{F}$ のコンデンサ・$" + fmt(L) + "\\,\\mathrm{mH}$ のコイル・$" + fmt(R2) + "\\,\\Omega$ の抵抗 $R_2$ の並列をつなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につなぎました。電源の電流が最小になる角周波数は何 rad/s ですか。", fig: {kind: "u58s3pr", L: tbU58s3_fig({"src":"{V}","r1":"{R}_1","c":"{C}","l":"{L}","r2":"{R}_2","i":"{I}"}, [["src", "{V}=" + qf(V, "V")], ["r1", "{R}_1=" + qf(R1, "O")], ["r2", "{R}_2=" + qf(R2, "O")], ["c", "{C}=" + fmt(C) + " μF"], ["l", "{L}=" + fmt(L) + " mH"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["電流が最小＝並列共振", "$\\omega = \\dfrac{1}{\\sqrt{" + fmt(L) + " \\times 10^{-3} \\times " + fmt(C) + " \\times 10^{-6}}} = " + fmt(ok) + "\\,\\mathrm{rad/s}$"], chk: {form: "u58s3wr", p: {V: V, R1: R1, R2: R2, L: L, C: C}}};
  }
  throw new Error("u58s3wr：条件に合う数字が見つからない");
}
function tbU58s3_Qv2(r){
  var gcd = tbU58s3_gcd, ratio = tbU58s3_ratio, par = tbU58s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [20,50,100,200]);
    var R1 = pick(r, [5,10,15,20,25,30,40,50]);
    var R2 = pick(r, [5,10,15,20,25,30,40,50]);
    var w = pick(r, [100,200,250,500,1000,2000]);
    var L = pick(r, [10,20,40,50,100,200,400,500]);
    var C = (1000000000 / (w * w * L));
    var I = (V / (R1 + R2));
    var V2 = (V * R2 / (R1 + R2));
    if (!(nice(C) && C >= 1 && C <= 1000 && R1 != R2 && nice(I) && nice(V2) && V2 != I && V2 != R1 + R2)) continue;
    var ok = (V2);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU58s3_three4(ok, [{x: (V), why: "電源の電圧のまま（$R_1$ でも電圧が下がる）", w: 0, cut: 0}, {x: (I), why: "電流を出して止めた（$R_2$ を掛ける）", w: 1, cut: 1}, {x: (R1 + R2), why: "合成の抵抗で止めた", w: 2, cut: 1}, {x: (V * R1 / (R1 + R2)), why: "$R_1$ の電圧を出した", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u58s3v2", text: "図のように、$" + fmt(R1) + "\\,\\Omega$ の抵抗 $R_1$ の先に、コンデンサ・コイル・$" + fmt(R2) + "\\,\\Omega$ の抵抗 $R_2$ の並列をつなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につなぎました。周波数をコンデンサとコイルが共振する値に合わせた時、$R_2$ の電圧は何 V ですか。", fig: {kind: "u58s3pr", L: tbU58s3_fig({"src":"{V}","r1":"{R}_1","c":"{C}","l":"{L}","r2":"{R}_2","i":"{I}"}, [["src", "{V}=" + qf(V, "V")], ["r1", "{R}_1=" + qf(R1, "O")], ["r2", "{R}_2=" + qf(R2, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["並列共振なので $L$ と $C$ は切れた線　$I = \\dfrac{" + fmt(V) + "}{" + fmt(R1) + " + " + fmt(R2) + "} = " + qv(I, "A") + "$", "$V_2 = " + fmt(I) + " \\times " + fmt(R2) + " = " + qv(ok, "V") + "$"], chk: {form: "u58s3v2", p: {V: V, R1: R1, R2: R2, L: L, C: C}}};
  }
  throw new Error("u58s3v2：条件に合う数字が見つからない");
}
// 58-4 同相の分に足して三平方 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u58_s4.py から作った。手で直さない（データを直して作り直す）。）
function tbU58s4_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU58s4_ratio(a){ var g = a.reduce(function(x, y){ return tbU58s4_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU58s4_par(a, b){ return a * b / (a + b); }
function tbU58s4_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU58s4_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU58s4_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU58s4_Qir(r){
  var gcd = tbU58s4_gcd, ratio = tbU58s4_ratio, par = tbU58s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [60,100,120,180,200,240,400]);
    var I = pick(r, [5,10,20,25,30,40,50,60,80,100]);
    var pf = pick(r, [0.6,0.8]);
    var IR = pick(r, [5,6,7,8,9,10,12,14,15,16,18,20,24,25,30,32,35,36,40,45,48,50,56,60,64,70,75,80]);
    var Ip = (I * pf);
    var Iq = (I * Math.sqrt(1 - pf * pf));
    var T = (Math.sqrt((I * pf + IR) * (I * pf + IR) + I * I * (1 - pf * pf)));
    var R = (V / IR);
    if (!(Math.abs(T - Math.round(T)) < 1e-9 && I != IR && nice(V / IR) && V / IR >= 1 && T - I != IR && nice(T - I))) continue;
    var ok = (IR);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU58s4_three4(ok, [{x: (T - I), why: "電流の大きさを数字のまま引いた（ベクトルで考える）", w: 0, cut: 0}, {x: (IR + Ip), why: "同相の分を引き忘れた", w: 1, cut: 1}, {x: (Ip), why: "負荷の同相の分を出して止めた", w: 2, cut: 1}, {x: (Iq), why: "負荷の遅れ分を出して止めた", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u58s4ir", text: "力率 $" + fmt(pf) + "$（遅れ）の負荷に $" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れています。この負荷と並列に抵抗をつなぐと、電源の電流は $" + fmt(T) + "\\,\\mathrm{A}$ になりました。抵抗の電流 $I_R$ は何 A ですか。", fig: {kind: "u58s4ph", L: tbU58s4_fig({"ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":"{I}\\cos θ","a2l":3,"a2g":0,"a2y":-0.04,"a5":"{I}_R","a5o":"a2","a5l":3,"a5g":0,"a5y":-0.04,"a4":"{I}\\sin θ","a4o":"a2","a4l":4,"a4g":-90,"a3":"{I}","a3dot":true,"a3l":5,"a3g":-53.13,"g1":"θ","g1f":0,"g1t":-53.13}, [["a2l", fmt(Ip)], ["a5l", fmt(IR)], ["a4l", fmt(Iq)], ["a3l", fmt(I)], ["a1l", fmt(T)], ["a3g", fmt(-Math.acos(pf) * 180 / Math.PI)], ["g1t", fmt(-Math.acos(pf) * 180 / Math.PI)], ["a3", "{I}=" + qf(I, "A")], ["a1", "{V}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["同相の分 $" + qv(Ip, "A") + "$、遅れ分 $" + qv(Iq, "A") + "$", "$" + fmt(T) + "^2 = (" + fmt(Ip) + " + I_R)^2 + " + fmt(Iq) + "^2$ より $I_R = " + qv(ok, "A") + "$"], chk: {form: "u58s4ir", p: {I: I, pf: pf, IR: IR}}};
  }
  throw new Error("u58s4ir：条件に合う数字が見つからない");
}
function tbU58s4_Qr(r){
  var gcd = tbU58s4_gcd, ratio = tbU58s4_ratio, par = tbU58s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [60,100,120,180,200,240,400]);
    var I = pick(r, [5,10,20,25,30,40,50,60,80,100]);
    var pf = pick(r, [0.6,0.8]);
    var IR = pick(r, [5,6,7,8,9,10,12,14,15,16,18,20,24,25,30,32,35,36,40,45,48,50,56,60,64,70,75,80]);
    var Ip = (I * pf);
    var Iq = (I * Math.sqrt(1 - pf * pf));
    var T = (Math.sqrt((I * pf + IR) * (I * pf + IR) + I * I * (1 - pf * pf)));
    var R = (V / IR);
    if (!(Math.abs(T - Math.round(T)) < 1e-9 && I != IR && nice(V / IR) && V / IR >= 1 && R != IR && R != Ip && R != Iq)) continue;
    var ok = (R);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU58s4_three4(ok, [{x: (V / T), why: "電源の電流で割った（割るのは $I_R$）", w: 0, cut: 0}, {x: (IR), why: "抵抗の電流で止めた（電圧を割る）", w: 1, cut: 1}, {x: (V / (IR + Ip)), why: "同相の分を引き忘れた（$I_R$ が大きすぎる）", w: 2, cut: 1}, {x: (Ip), why: "負荷の同相の分を出して止めた", w: 3, cut: 1}, {x: (Iq), why: "負荷の遅れ分を出して止めた", w: 4, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u58s4r", text: "実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源に、力率 $" + fmt(pf) + "$（遅れ）の負荷をつなぐと、$" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れました。この負荷と並列に抵抗 $R$ をつなぐと、電源の電流は $" + fmt(T) + "\\,\\mathrm{A}$ になりました。$R$ は何 Ω ですか。", fig: {kind: "u58s4ph", L: tbU58s4_fig({"ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":"{I}\\cos θ","a2l":3,"a2g":0,"a2y":-0.04,"a5":"{I}_R","a5o":"a2","a5l":3,"a5g":0,"a5y":-0.04,"a4":"{I}\\sin θ","a4o":"a2","a4l":4,"a4g":-90,"a3":"{I}","a3dot":true,"a3l":5,"a3g":-53.13,"g1":"θ","g1f":0,"g1t":-53.13}, [["a2l", fmt(Ip)], ["a5l", fmt(IR)], ["a4l", fmt(Iq)], ["a3l", fmt(I)], ["a1l", fmt(T)], ["a3g", fmt(-Math.acos(pf) * 180 / Math.PI)], ["g1t", fmt(-Math.acos(pf) * 180 / Math.PI)], ["a3", "{I}=" + qf(I, "A")], ["a1", "{V}=" + qf(V, "V")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["同相の分 $" + qv(Ip, "A") + "$、遅れ分 $" + qv(Iq, "A") + "$　$" + fmt(T) + "^2 = (" + fmt(Ip) + " + I_R)^2 + " + fmt(Iq) + "^2$ より $I_R = " + qv(IR, "A") + "$", "$R = \\dfrac{" + fmt(V) + "}{" + fmt(IR) + "} = " + qv(ok, "O") + "$"], chk: {form: "u58s4r", p: {V: V, I: I, pf: pf, IR: IR}}};
  }
  throw new Error("u58s4r：条件に合う数字が見つからない");
}
function tbU58s4_Qpf2(r){
  var gcd = tbU58s4_gcd, ratio = tbU58s4_ratio, par = tbU58s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [60,100,120,180,200,240,400]);
    var I = pick(r, [5,10,20,25,30,40,50,60,80,100]);
    var pf = pick(r, [0.6,0.8]);
    var IR = pick(r, [5,6,7,8,9,10,12,14,15,16,18,20,24,25,30,32,35,36,40,45,48,50,56,60,64,70,75,80]);
    var Ip = (I * pf);
    var Iq = (I * Math.sqrt(1 - pf * pf));
    var T = (Math.sqrt((I * pf + IR) * (I * pf + IR) + I * I * (1 - pf * pf)));
    var R = (V / IR);
    var A = (((I * pf + IR) / Math.sqrt((I * pf + IR) * (I * pf + IR) + I * I * (1 - pf * pf))).toFixed(2));
    var B = (pf.toFixed(2));
    var D = ((IR / Math.sqrt((I * pf + IR) * (I * pf + IR) + I * I * (1 - pf * pf))).toFixed(2));
    var E = ((I * pf / Math.sqrt((I * pf + IR) * (I * pf + IR) + I * I * (1 - pf * pf))).toFixed(2));
    if (!(Math.abs(T - Math.round(T)) < 1e-9 && I != IR && nice(V / IR) && V / IR >= 1 && distinct([A, B, D, E]))) continue;
    var _c = choices(r, [{t: "$" + String(A) + "$", v: String(A)}, {t: "$" + String(B) + "$", v: String(B), why: "負荷の力率のまま（抵抗で同相の分が増える）"}, {t: "$" + String(D) + "$", v: String(D), why: "抵抗の電流だけを同相の分とした（同相の分は $I\\cos\\theta + I_R$）"}, {t: "$" + String(E) + "$", v: String(E), why: "負荷の同相の分だけを使った（$I_R$ も足す）"}]);
    return {form: "u58s4pf2", text: "力率 $" + fmt(pf) + "$（遅れ）の負荷に $" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れています。この負荷と並列に抵抗をつなぐと、抵抗に $" + fmt(IR) + "\\,\\mathrm{A}$ 流れ、電源の電流は $" + fmt(T) + "\\,\\mathrm{A}$ になりました。電源から見た力率はおよそいくらですか。", fig: {kind: "u58s4ph", L: tbU58s4_fig({"ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":"{I}\\cos θ","a2l":3,"a2g":0,"a2y":-0.04,"a5":"{I}_R","a5o":"a2","a5l":3,"a5g":0,"a5y":-0.04,"a4":"{I}\\sin θ","a4o":"a2","a4l":4,"a4g":-90,"a3":"{I}","a3dot":true,"a3l":5,"a3g":-53.13,"g1":"θ","g1f":0,"g1t":-53.13}, [["a2l", fmt(Ip)], ["a5l", fmt(IR)], ["a4l", fmt(Iq)], ["a3l", fmt(I)], ["a1l", fmt(T)], ["a3g", fmt(-Math.acos(pf) * 180 / Math.PI)], ["g1t", fmt(-Math.acos(pf) * 180 / Math.PI)], ["a3", "{I}=" + qf(I, "A")], ["a1", "{V}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["同相の分の和 $" + fmt(Ip) + " + " + fmt(IR) + " = " + qv(Ip + IR, "A") + "$", "力率 $= \\dfrac{" + fmt(Ip + IR) + "}{" + fmt(T) + "}$　およそ $" + String(A) + "$"], chk: {form: "u58s4pf2", p: {I: I, pf: pf, IR: IR}}};
  }
  throw new Error("u58s4pf2：条件に合う数字が見つからない");
}
// 58-5 直並列の共振 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u58_s5.py から作った。手で直さない（データを直して作り直す）。）
function tbU58s5_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU58s5_ratio(a){ var g = a.reduce(function(x, y){ return tbU58s5_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU58s5_par(a, b){ return a * b / (a + b); }
function tbU58s5_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU58s5_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU58s5_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU58s5_Qeq(r){
  var gcd = tbU58s5_gcd, ratio = tbU58s5_ratio, par = tbU58s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var u = pick(r, [0,1]);
    var Q0 = (['流れなくなる', '最大になる'][u]);
    var A = (['par', 'ser'][u]);
    var B = (['ser', 'par'][u]);
    var AT = (['\\dfrac{1}{\\sqrt{L_2C}}', '\\sqrt{\\dfrac{L_1 + L_2}{L_1L_2C}}'][u]);
    var BT = (['\\sqrt{\\dfrac{L_1 + L_2}{L_1L_2C}}', '\\dfrac{1}{\\sqrt{L_2C}}'][u]);
    var BW = (['それは電流が最大になる時（リアクタンスの和が 0）', 'それは電流が流れなくなる時（並列の部分の共振）'][u]);
    var _c = choices(r, [{t: "$" + String(AT) + "$", v: String(A)}, {t: "$" + String(BT) + "$", v: String(B), why: String(BW)}, {t: "$\\dfrac{1}{\\sqrt{(L_1 + L_2)C}}$", v: "sum", why: "$L_1$ と $L_2$ を数字のまま足した（$L_2$ は $C$ と並列）"}, {t: "$\\dfrac{1}{\\sqrt{L_1C}}$", v: "one", why: "$L_2$ を使っていない"}]);
    return {form: "u58s5eq", text: "コイル $L_1$ と、「コイル $L_2$ とコンデンサ $C$ の並列」を直列につないで、交流電源につなぎました。電流が" + String(Q0) + "角周波数はどれですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["流れなくなる＝並列の部分の共振、最大＝リアクタンスの和が 0", "$" + String(AT) + "$"], chk: {form: "u58s5eq", p: {u: u}}};
  }
  throw new Error("u58s5eq：条件に合う数字が見つからない");
}
function tbU58s5_Qws(r){
  var gcd = tbU58s5_gcd, ratio = tbU58s5_ratio, par = tbU58s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var t = pick(r, [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25]);
    var L1 = ([1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 5, 5, 8, 8, 8, 8, 8, 16, 16, 16, 20, 20, 40, 40, 40][t]);
    var L2 = ([8, 8, 8, 16, 16, 5, 5, 5, 40, 40, 40, 40, 40, 10, 10, 10, 10, 10, 20, 20, 20, 25, 25, 50, 50, 50][t]);
    var C = ([5, 20, 80, 10, 40, 2, 8, 50, 1, 4, 16, 25, 100, 1, 4, 16, 25, 100, 2, 8, 50, 10, 40, 5, 20, 80][t]);
    var w1 = (Math.sqrt((L1 + L2) / (L1 * L2 * C) * 1000000000));
    var w2 = (Math.sqrt(1000000000 / (L2 * C)));
    var k = (Math.sqrt((L1 + L2) / L1));
    if (!(true && k != w1 && w2 != w1)) continue;
    var ok = (w1);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU58s5_three4(ok, [{x: (w2), why: "並列の部分の共振で止めた（それは電流が流れない時）", w: 0, cut: 1}, {x: (k), why: "比 $\\sqrt{\\dfrac{L_1 + L_2}{L_1}}$ で止めた（$\\omega_2$ に掛ける）", w: 1, cut: 1}, {x: (w1 * w1), why: "$\\sqrt{\\;\\;}$ をとっていない", w: 2, cut: 1}, {x: (Math.sqrt(1000000000 / ((L1 + L2) * C))), why: "$L_1$ と $L_2$ を数字のまま足した（$L_2$ は $C$ と並列）", w: 3, cut: 0}, {x: (Math.sqrt(1000000000 / (L1 * C))), why: "$L_1$ と $C$ だけで共振の式に入れた", w: 4, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u58s5ws", text: "図のように、$" + fmt(L1) + "\\,\\mathrm{mH}$ のコイル $L_1$ と、「$" + fmt(L2) + "\\,\\mathrm{mH}$ のコイル $L_2$ と $" + fmt(C) + "\\,\\mu\\mathrm{F}$ のコンデンサの並列」を直列につなぎました。電流が最大になる角周波数は何 rad/s ですか。", fig: {kind: "u58s5lc", L: tbU58s5_fig({"src":"{V}","l1":"{L}_1","l2":"{L}_2","c":"{C}","i":"{I}"}, [["l1", "{L}_1=" + fmt(L1) + " mH"], ["l2", "{L}_2=" + fmt(L2) + " mH"], ["c", "{C}=" + fmt(C) + " μF"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\omega L_1 + \\dfrac{\\omega L_2}{1 - \\omega^2 L_2C} = 0$ より $\\omega_1 = \\sqrt{\\dfrac{L_1 + L_2}{L_1L_2C}}$", "$\\omega_1 = \\sqrt{\\dfrac{" + fmt(L1 + L2) + " \\times 10^{-3}}{" + fmt(L1) + " \\times 10^{-3} \\times " + fmt(L2) + " \\times 10^{-3} \\times " + fmt(C) + " \\times 10^{-6}}} = " + fmt(ok) + "\\,\\mathrm{rad/s}$"], chk: {form: "u58s5ws", p: {t: t}}};
  }
  throw new Error("u58s5ws：条件に合う数字が見つからない");
}
function tbU58s5_Qrt(r){
  var gcd = tbU58s5_gcd, ratio = tbU58s5_ratio, par = tbU58s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var t = pick(r, [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25]);
    var L1 = ([1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 5, 5, 8, 8, 8, 8, 8, 16, 16, 16, 20, 20, 40, 40, 40][t]);
    var L2 = ([8, 8, 8, 16, 16, 5, 5, 5, 40, 40, 40, 40, 40, 10, 10, 10, 10, 10, 20, 20, 20, 25, 25, 50, 50, 50][t]);
    var C = ([5, 20, 80, 10, 40, 2, 8, 50, 1, 4, 16, 25, 100, 1, 4, 16, 25, 100, 2, 8, 50, 10, 40, 5, 20, 80][t]);
    var w1 = (Math.sqrt((L1 + L2) / (L1 * L2 * C) * 1000000000));
    var w2 = (Math.sqrt(1000000000 / (L2 * C)));
    var k = (Math.sqrt((L1 + L2) / L1));
    if (!(true && k * k != w1 / w2 && nice(L2 / L1) && L2 / L1 != k)) continue;
    var ok = (k);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU58s5_three4(ok, [{x: (k * k), why: "$\\sqrt{\\;\\;}$ をとっていない", w: 0, cut: 1}, {x: (w1), why: "$\\omega_1$ を出して止めた（$\\omega_2$ で割る）", w: 1, cut: 1}, {x: (w2), why: "$\\omega_2$ を出して止めた", w: 2, cut: 1}, {x: (L2 / L1), why: "$\\dfrac{L_2}{L_1}$ とした（$\\dfrac{L_1 + L_2}{L_1}$ の $\\sqrt{\\;\\;}$）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "X", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u58s5rt", text: "図のように、$" + fmt(L1) + "\\,\\mathrm{mH}$ のコイル $L_1$ と、「$" + fmt(L2) + "\\,\\mathrm{mH}$ のコイル $L_2$ と $" + fmt(C) + "\\,\\mu\\mathrm{F}$ のコンデンサの並列」を直列につなぎました。電流が最大になる角周波数 $\\omega_1$ は、電流が流れなくなる角周波数 $\\omega_2$ の何倍ですか。", fig: {kind: "u58s5lc", L: tbU58s5_fig({"src":"{V}","l1":"{L}_1","l2":"{L}_2","c":"{C}","i":"{I}"}, [["l1", "{L}_1=" + fmt(L1) + " mH"], ["l2", "{L}_2=" + fmt(L2) + " mH"], ["c", "{C}=" + fmt(C) + " μF"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\omega_1 = " + fmt(w1) + "\\,\\mathrm{rad/s}$、$\\omega_2 = " + fmt(w2) + "\\,\\mathrm{rad/s}$", "$\\dfrac{\\omega_1}{\\omega_2} = \\sqrt{\\dfrac{L_1 + L_2}{L_1}} = " + qv(ok, "X") + "$"], chk: {form: "u58s5rt", p: {t: t}}};
  }
  throw new Error("u58s5rt：条件に合う数字が見つからない");
}
// 58-6 単相3線の真ん中の線の電流 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u58_s6.py から作った。手で直さない（データを直して作り直す）。）
function tbU58s6_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU58s6_ratio(a){ var g = a.reduce(function(x, y){ return tbU58s6_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU58s6_par(a, b){ return a * b / (a + b); }
function tbU58s6_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU58s6_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU58s6_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU58s6_Qia(r){
  var gcd = tbU58s6_gcd, ratio = tbU58s6_ratio, par = tbU58s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [50,100,120,130,200,260]);
    var p = pick(r, [0,1,2,3,4,5]);
    var q = pick(r, [0,1,2,3,4,5]);
    var R1 = ([3, 4, 6, 8, 5, 12][p]);
    var X1 = ([4, 3, 8, 6, 12, 5][p]);
    var Z1 = ([5, 5, 10, 10, 13, 13][p]);
    var R2 = ([3, 4, 6, 8, 5, 12][q]);
    var X2 = ([4, 3, 8, 6, 12, 5][q]);
    var Z2 = ([5, 5, 10, 10, 13, 13][q]);
    var Ia = (V / Z1);
    var Ic = (V / Z2);
    var Br = (V * R1 / (Z1 * Z1) - V * R2 / (Z2 * Z2));
    var Bi = (-V * X1 / (Z1 * Z1) - V * X2 / (Z2 * Z2));
    var Ib = (Math.sqrt(Br * Br + Bi * Bi));
    if (!(nice(Ia) && nice(Ic) && Ia != Z1 && Ia != Ic && Ic != Z1 && Ic != Z1 * Z1)) continue;
    var ok = (Ia);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU58s6_three4(ok, [{x: (V / (R1 + X1)), why: "$R_1$ と $X_L$ を数字のまま足した（三平方の定理）", w: 0, cut: 0}, {x: (Z1), why: "インピーダンスで止めた（電圧を割る）", w: 1, cut: 1}, {x: (Z1 * Z1), why: "インピーダンスの2乗のまま", w: 2, cut: 1}, {x: (Ic), why: "下の枝の電流を出した（a の線は上の負荷の電流）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u58s6ia", text: "図の単相3線で、$V_1 = V_2 = " + fmt(V) + "\\,\\mathrm{V}$、上の負荷は $\\dot{Z}_1 = " + fmt(R1) + " + j" + fmt(X1) + "\\,\\Omega$、下の負荷は $\\dot{Z}_2 = " + fmt(R2) + " - j" + fmt(X2) + "\\,\\Omega$ です。a の線の電流の大きさは何 A ですか。", fig: {kind: "u58s6w3", L: tbU58s6_fig({"s1":"{V}_1","s2":"{V}_2","r1":"{R}_1","l1":"{X}_L","r2":"{R}_2","c2":"{X}_C","ia":"{I}_a","ib":"{I}_b","ic":"{I}_c"}, [["s1", "{V}_1=" + qf(V, "V")], ["s2", "{V}_2=" + qf(V, "V")], ["r1", "{R}_1=" + qf(R1, "O")], ["l1", "{X}_L=" + qf(X1, "O")], ["r2", "{R}_2=" + qf(R2, "O")], ["c2", "{X}_C=" + qf(X2, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Z_1 = \\sqrt{" + fmt(R1) + "^2 + " + fmt(X1) + "^2} = " + qv(Z1, "O") + "$", "$I_a = \\dfrac{" + fmt(V) + "}{" + fmt(Z1) + "} = " + qv(ok, "A") + "$"], chk: {form: "u58s6ia", p: {V: V, p: p, q: q}}};
  }
  throw new Error("u58s6ia：条件に合う数字が見つからない");
}
function tbU58s6_Qib(r){
  var gcd = tbU58s6_gcd, ratio = tbU58s6_ratio, par = tbU58s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [50,100,120,130,200,260]);
    var p = pick(r, [0,1,2,3,4,5]);
    var q = pick(r, [0,1,2,3,4,5]);
    var R1 = ([3, 4, 6, 8, 5, 12][p]);
    var X1 = ([4, 3, 8, 6, 12, 5][p]);
    var Z1 = ([5, 5, 10, 10, 13, 13][p]);
    var R2 = ([3, 4, 6, 8, 5, 12][q]);
    var X2 = ([4, 3, 8, 6, 12, 5][q]);
    var Z2 = ([5, 5, 10, 10, 13, 13][q]);
    var Ia = (V / Z1);
    var Ic = (V / Z2);
    var Br = (V * R1 / (Z1 * Z1) - V * R2 / (Z2 * Z2));
    var Bi = (-V * X1 / (Z1 * Z1) - V * X2 / (Z2 * Z2));
    var Ib = (Math.sqrt(Br * Br + Bi * Bi));
    var A = (Ib.toFixed(1));
    var B = ((Ia + Ic).toFixed(1));
    var D = (Math.abs(Ia - Ic).toFixed(1));
    var E = (Math.sqrt(Ia * Ia + Ic * Ic).toFixed(1));
    if (!(distinct([A, B, D, E]))) continue;
    var _c = choices(r, [{t: "$" + String(A) + "\\,\\mathrm{A}$", v: String(A)}, {t: "$" + String(B) + "\\,\\mathrm{A}$", v: String(B), why: "大きさを数字のまま足した"}, {t: "$" + String(D) + "\\,\\mathrm{A}$", v: String(D), why: "大きさを数字のまま引いた（複素数で引く）"}, {t: "$" + String(E) + "\\,\\mathrm{A}$", v: String(E), why: "大きさを2乗して足した（直角とは限らない。複素数で引く）"}]);
    return {form: "u58s6ib", text: "図の単相3線で、$V_1 = V_2 = " + fmt(V) + "\\,\\mathrm{V}$（同じ向き・同じ位相）、上の負荷は $\\dot{Z}_1 = " + fmt(R1) + " + j" + fmt(X1) + "\\,\\Omega$、下の負荷は $\\dot{Z}_2 = " + fmt(R2) + " - j" + fmt(X2) + "\\,\\Omega$ です。b の線の電流の大きさはおよそ何 A ですか。", fig: {kind: "u58s6w3", L: tbU58s6_fig({"s1":"{V}_1","s2":"{V}_2","r1":"{R}_1","l1":"{X}_L","r2":"{R}_2","c2":"{X}_C","ia":"{I}_a","ib":"{I}_b","ic":"{I}_c"}, [["s1", "{V}_1=" + qf(V, "V")], ["s2", "{V}_2=" + qf(V, "V")], ["r1", "{R}_1=" + qf(R1, "O")], ["l1", "{X}_L=" + qf(X1, "O")], ["r2", "{R}_2=" + qf(R2, "O")], ["c2", "{X}_C=" + qf(X2, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dot{I}_a = \\dfrac{" + fmt(V) + "}{" + fmt(R1) + " + j" + fmt(X1) + "}$、$\\dot{I}_c = \\dfrac{" + fmt(V) + "}{" + fmt(R2) + " - j" + fmt(X2) + "}$", "$\\dot{I}_b = \\dot{I}_a - \\dot{I}_c$ の大きさ　およそ $" + String(A) + "\\,\\mathrm{A}$"], chk: {form: "u58s6ib", p: {V: V, p: p, q: q}}};
  }
  throw new Error("u58s6ib：条件に合う数字が見つからない");
}
function tbU58s6_Qcmp(r){
  var gcd = tbU58s6_gcd, ratio = tbU58s6_ratio, par = tbU58s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [50,100,120,130,200,260]);
    var p = pick(r, [0,1,2,3,4,5]);
    var q = pick(r, [0,1,2,3,4,5]);
    var R1 = ([3, 4, 6, 8, 5, 12][p]);
    var X1 = ([4, 3, 8, 6, 12, 5][p]);
    var Z1 = ([5, 5, 10, 10, 13, 13][p]);
    var R2 = ([3, 4, 6, 8, 5, 12][q]);
    var X2 = ([4, 3, 8, 6, 12, 5][q]);
    var Z2 = ([5, 5, 10, 10, 13, 13][q]);
    var Ia = (V / Z1);
    var Ic = (V / Z2);
    var Br = (V * R1 / (Z1 * Z1) - V * R2 / (Z2 * Z2));
    var Bi = (-V * X1 / (Z1 * Z1) - V * X2 / (Z2 * Z2));
    var Ib = (Math.sqrt(Br * Br + Bi * Bi));
    var K = (Ia > Ib && Ia > Ic ? 'a' : (Ib > Ia && Ib > Ic ? 'b' : 'c'));
    var K2 = (['a', 'b', 'c'][(['a', 'b', 'c'].indexOf(K) + 1) % 3]);
    var K3 = (['a', 'b', 'c'][(['a', 'b', 'c'].indexOf(K) + 2) % 3]);
    var IbS = (Ib.toFixed(1));
    if (!(Math.abs(Ia - Ib) > 0.01 && Math.abs(Ib - Ic) > 0.01 && Math.abs(Ia - Ic) > 0.01)) continue;
    var _c = choices(r, [{t: String(K) + " の線", v: String(K)}, {t: String(K2) + " の線", v: String(K2), why: "3本の電流をそれぞれ出して比べる（b の線は複素数で引いて出す）"}, {t: String(K3) + " の線", v: String(K3), why: "3本の電流をそれぞれ出して比べる（b の線は複素数で引いて出す）"}, {t: "3本とも同じ", v: "eq", why: "負荷が違うので、電流も違う"}]);
    return {form: "u58s6cmp", text: "図の単相3線で、$V_1 = V_2 = " + fmt(V) + "\\,\\mathrm{V}$（同じ向き・同じ位相）、上の負荷は $\\dot{Z}_1 = " + fmt(R1) + " + j" + fmt(X1) + "\\,\\Omega$、下の負荷は $\\dot{Z}_2 = " + fmt(R2) + " - j" + fmt(X2) + "\\,\\Omega$ です。3本の線のうち、電流の大きさがいちばん大きいのはどれですか。", fig: {kind: "u58s6w3", L: tbU58s6_fig({"s1":"{V}_1","s2":"{V}_2","r1":"{R}_1","l1":"{X}_L","r2":"{R}_2","c2":"{X}_C","ia":"{I}_a","ib":"{I}_b","ic":"{I}_c"}, [["s1", "{V}_1=" + qf(V, "V")], ["s2", "{V}_2=" + qf(V, "V")], ["r1", "{R}_1=" + qf(R1, "O")], ["l1", "{X}_L=" + qf(X1, "O")], ["r2", "{R}_2=" + qf(R2, "O")], ["c2", "{X}_C=" + qf(X2, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_a = " + qv(Ia, "A") + "$、$I_c = " + qv(Ic, "A") + "$、$I_b = |\\dot{I}_a - \\dot{I}_c|$ はおよそ $" + String(IbS) + "\\,\\mathrm{A}$", "いちばん大きいのは " + String(K) + " の線"], chk: {form: "u58s6cmp", p: {V: V, p: p, q: q}}};
  }
  throw new Error("u58s6cmp：条件に合う数字が見つからない");
}
// 58-7 枝の電流から全体の電力 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u58_s7.py から作った。手で直さない（データを直して作り直す）。）
function tbU58s7_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU58s7_ratio(a){ var g = a.reduce(function(x, y){ return tbU58s7_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU58s7_par(a, b){ return a * b / (a + b); }
function tbU58s7_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU58s7_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU58s7_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU58s7_Qe(r){
  var gcd = tbU58s7_gcd, ratio = tbU58s7_ratio, par = tbU58s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var Vc = pick(r, [3,4,5,6,8,9,10,12,15,16,20,24,30,40,45,60]);
    var p = pick(r, [0,1,2,3,4,5,6,7]);
    var q = pick(r, [0,1,2,3,4,5,6,7]);
    var R1 = ([3, 4, 6, 8, 5, 12, 8, 15][p]);
    var X1 = ([4, 3, 8, 6, 12, 5, 15, 8][p]);
    var Z1 = ([5, 5, 10, 10, 13, 13, 17, 17][p]);
    var R2 = ([3, 4, 6, 8, 5, 12, 8, 15][q]);
    var X2 = ([4, 3, 8, 6, 12, 5, 15, 8][q]);
    var Z2 = ([5, 5, 10, 10, 13, 13, 17, 17][q]);
    var I1 = (Vc / X1);
    var E = (Vc / X1 * Z1);
    var I2 = (Vc / X1 * Z1 / Z2);
    var P1 = ((Vc / X1) * (Vc / X1) * R1);
    var P2 = ((Vc / X1 * Z1 / Z2) * (Vc / X1 * Z1 / Z2) * R2);
    if (!(p != q && nice(I1) && nice(E) && nice(I2) && nice(P1) && nice(P2) && E <= 1000 && nice(I1 * (R1 + X1)) && E != Vc && E != I1)) continue;
    var ok = (E);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU58s7_three4(ok, [{x: (I1 * (R1 + X1)), why: "$R_1$ と $X_1$ を数字のまま足した（三平方の定理）", w: 0, cut: 0}, {x: (I1), why: "枝1 の電流で止めた（$Z_1$ を掛ける）", w: 1, cut: 1}, {x: (I1 * R1), why: "抵抗の電圧で止めた（$Z_1$ を掛ける）", w: 2, cut: 1}, {x: (Vc), why: "コンデンサの電圧のまま", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u58s7e", text: "図のように、$" + fmt(R1) + "\\,\\Omega$ の抵抗と $X_1 = " + fmt(X1) + "\\,\\Omega$ のコンデンサの直列、$" + fmt(R2) + "\\,\\Omega$ の抵抗と $X_2 = " + fmt(X2) + "\\,\\Omega$ のコンデンサの直列を並列につなぎ、交流電源につなぎました。$X_1$ のコンデンサの電圧は $" + fmt(Vc) + "\\,\\mathrm{V}$ でした。電源の電圧 $E$ は何 V ですか。", fig: {kind: "u58s7pw", L: tbU58s7_fig({"src":"{E}","r1":"{R}_1","c1":"{X}_1","vc1":"{V}_C","r2":"{R}_2","c2":"{X}_2","i1":"{I}_1","i2":"{I}_2","i":"{I}"}, [["r1", "{R}_1=" + qf(R1, "O")], ["c1", "{X}_1=" + qf(X1, "O")], ["vc1", "{V}_C=" + qf(Vc, "V")], ["r2", "{R}_2=" + qf(R2, "O")], ["c2", "{X}_2=" + qf(X2, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_1 = \\dfrac{" + fmt(Vc) + "}{" + fmt(X1) + "} = " + qv(I1, "A") + "$", "$E = " + fmt(I1) + " \\times \\sqrt{" + fmt(R1) + "^2 + " + fmt(X1) + "^2} = " + qv(ok, "V") + "$"], chk: {form: "u58s7e", p: {Vc: Vc, p: p, q: q}}};
  }
  throw new Error("u58s7e：条件に合う数字が見つからない");
}
function tbU58s7_Qp(r){
  var gcd = tbU58s7_gcd, ratio = tbU58s7_ratio, par = tbU58s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var Vc = pick(r, [3,4,5,6,8,9,10,12,15,16,20,24,30,40,45,60]);
    var p = pick(r, [0,1,2,3,4,5,6,7]);
    var q = pick(r, [0,1,2,3,4,5,6,7]);
    var R1 = ([3, 4, 6, 8, 5, 12, 8, 15][p]);
    var X1 = ([4, 3, 8, 6, 12, 5, 15, 8][p]);
    var Z1 = ([5, 5, 10, 10, 13, 13, 17, 17][p]);
    var R2 = ([3, 4, 6, 8, 5, 12, 8, 15][q]);
    var X2 = ([4, 3, 8, 6, 12, 5, 15, 8][q]);
    var Z2 = ([5, 5, 10, 10, 13, 13, 17, 17][q]);
    var I1 = (Vc / X1);
    var E = (Vc / X1 * Z1);
    var I2 = (Vc / X1 * Z1 / Z2);
    var P1 = ((Vc / X1) * (Vc / X1) * R1);
    var P2 = ((Vc / X1 * Z1 / Z2) * (Vc / X1 * Z1 / Z2) * R2);
    if (!(p != q && nice(I1) && nice(E) && nice(I2) && nice(P1) && nice(P2) && E <= 1000 && P1 + P2 != E * (I1 + I2))) continue;
    var ok = (P1 + P2);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU58s7_three4(ok, [{x: (P1), why: "枝1 の電力だけ（枝2 も足す）", w: 0, cut: 1}, {x: (P2), why: "枝2 の電力だけ", w: 1, cut: 1}, {x: (I1 * I1 * (R1 + R2)), why: "枝2 の電流も $I_1$ と同じとした（電源の電圧から出す）", w: 2, cut: 0}, {x: (E * (I1 + I2)), why: "電源の電圧と電流を掛けて足した（それは皮相電力）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u58s7p", text: "図のように、$" + fmt(R1) + "\\,\\Omega$ の抵抗と $X_1 = " + fmt(X1) + "\\,\\Omega$ のコンデンサの直列、$" + fmt(R2) + "\\,\\Omega$ の抵抗と $X_2 = " + fmt(X2) + "\\,\\Omega$ のコンデンサの直列を並列につなぎ、交流電源につなぎました。$X_1$ のコンデンサの電圧は $" + fmt(Vc) + "\\,\\mathrm{V}$ でした。回路全体の消費電力は何 W ですか。", fig: {kind: "u58s7pw", L: tbU58s7_fig({"src":"{E}","r1":"{R}_1","c1":"{X}_1","vc1":"{V}_C","r2":"{R}_2","c2":"{X}_2","i1":"{I}_1","i2":"{I}_2","i":"{I}"}, [["r1", "{R}_1=" + qf(R1, "O")], ["c1", "{X}_1=" + qf(X1, "O")], ["vc1", "{V}_C=" + qf(Vc, "V")], ["r2", "{R}_2=" + qf(R2, "O")], ["c2", "{X}_2=" + qf(X2, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_1 = " + qv(I1, "A") + "$、$E = " + qv(E, "V") + "$、$I_2 = \\dfrac{" + fmt(E) + "}{" + fmt(Z2) + "} = " + qv(I2, "A") + "$", "$P = " + fmt(I1) + "^2 \\times " + fmt(R1) + " + " + fmt(I2) + "^2 \\times " + fmt(R2) + " = " + qv(ok, "W") + "$"], chk: {form: "u58s7p", p: {Vc: Vc, p: p, q: q}}};
  }
  throw new Error("u58s7p：条件に合う数字が見つからない");
}
function tbU58s7_Qvc(r){
  var gcd = tbU58s7_gcd, ratio = tbU58s7_ratio, par = tbU58s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var Vc = pick(r, [3,4,5,6,8,9,10,12,15,16,20,24,30,40,45,60]);
    var p = pick(r, [0,1,2,3,4,5,6,7]);
    var q = pick(r, [0,1,2,3,4,5,6,7]);
    var R1 = ([3, 4, 6, 8, 5, 12, 8, 15][p]);
    var X1 = ([4, 3, 8, 6, 12, 5, 15, 8][p]);
    var Z1 = ([5, 5, 10, 10, 13, 13, 17, 17][p]);
    var R2 = ([3, 4, 6, 8, 5, 12, 8, 15][q]);
    var X2 = ([4, 3, 8, 6, 12, 5, 15, 8][q]);
    var Z2 = ([5, 5, 10, 10, 13, 13, 17, 17][q]);
    var I1 = (Vc / X1);
    var E = (Vc / X1 * Z1);
    var I2 = (Vc / X1 * Z1 / Z2);
    var P1 = ((Vc / X1) * (Vc / X1) * R1);
    var P2 = ((Vc / X1 * Z1 / Z2) * (Vc / X1 * Z1 / Z2) * R2);
    var P = ((Vc / X1) * (Vc / X1) * R1 + (Vc / X1 * Z1 / Z2) * (Vc / X1 * Z1 / Z2) * R2);
    if (!(p != q && nice(I1) && nice(E) && nice(I2) && nice(P1) && nice(P2) && E <= 1000 && Vc != E && Vc != I1 && Vc != I1 * R1)) continue;
    var ok = (Vc);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU58s7_three4(ok, [{x: (E), why: "電源の電圧で止めた（枝1 の電流から $V_C$ を出す）", w: 0, cut: 1}, {x: (I1), why: "枝1 の電流で止めた（$X_1$ を掛ける）", w: 1, cut: 1}, {x: (I1 * R1), why: "抵抗の電圧を出した（求めるのはコンデンサの電圧）", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u58s7vc", text: "図のように、$" + fmt(R1) + "\\,\\Omega$ の抵抗と $X_1 = " + fmt(X1) + "\\,\\Omega$ のコンデンサの直列、$" + fmt(R2) + "\\,\\Omega$ の抵抗と $X_2 = " + fmt(X2) + "\\,\\Omega$ のコンデンサの直列を並列につなぎ、交流電源につなぐと、回路全体の消費電力は $" + fmt(P) + "\\,\\mathrm{W}$ でした。$X_1$ のコンデンサの電圧 $V_C$ は何 V ですか。", fig: {kind: "u58s7pw", L: tbU58s7_fig({"src":"{E}","r1":"{R}_1","c1":"{X}_1","vc1":"{V}_C","r2":"{R}_2","c2":"{X}_2","i1":"{I}_1","i2":"{I}_2","i":"{I}"}, [["r1", "{R}_1=" + qf(R1, "O")], ["c1", "{X}_1=" + qf(X1, "O")], ["r2", "{R}_2=" + qf(R2, "O")], ["c2", "{X}_2=" + qf(X2, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$P = E^2\\left(\\dfrac{" + fmt(R1) + "}{" + fmt(Z1) + "^2} + \\dfrac{" + fmt(R2) + "}{" + fmt(Z2) + "^2}\\right)$ より $E = " + qv(E, "V") + "$", "$I_1 = \\dfrac{" + fmt(E) + "}{" + fmt(Z1) + "} = " + qv(I1, "A") + "$　$V_C = " + fmt(I1) + " \\times " + fmt(X1) + " = " + qv(ok, "V") + "$"], chk: {form: "u58s7vc", p: {Vc: Vc, p: p, q: q}}};
  }
  throw new Error("u58s7vc：条件に合う数字が見つからない");
}
// 58-8 ベクトルの和から位相 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u58_s8.py から作った。手で直さない（データを直して作り直す）。）
function tbU58s8_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU58s8_ratio(a){ var g = a.reduce(function(x, y){ return tbU58s8_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU58s8_par(a, b){ return a * b / (a + b); }
function tbU58s8_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU58s8_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU58s8_Qlead(r){
  var gcd = tbU58s8_gcd, ratio = tbU58s8_ratio, par = tbU58s8_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [0,1,2]);
    var T1 = (['', '\\sqrt{3}', ''][k]);
    var T2 = (['\\sqrt{3}', '', ''][k]);
    var PH = (['+', '+', '+'][k]);
    var A = (['$2E$、$\\dfrac{\\pi}{3}$進み', '$2E$、$\\dfrac{\\pi}{6}$進み', '$\\sqrt{2}E$、$\\dfrac{\\pi}{4}$進み'][k]);
    var AI = (['2.000,60', '2.000,30', '1.414,45'][k]);
    var W0 = (['$(1 + \\sqrt{3})E$、位相は $e_1$ と同じ', '$(1 + \\sqrt{3})E$、位相は $e_1$ と同じ', '$2E$、位相は $e_1$ と同じ'][k]);
    var WI0 = (['2.732,0', '2.732,0', '2.000,0'][k]);
    var WW0 = (['大きさを数字のまま足した（向きが違うのでベクトルで足す）', '大きさを数字のまま足した（向きが違うのでベクトルで足す）', '大きさを数字のまま足した（向きが違うのでベクトルで足す）'][k]);
    var W1 = (['$2E$、$\\dfrac{\\pi}{3}$遅れ', '$2E$、$\\dfrac{\\pi}{6}$遅れ', '$\\sqrt{2}E$、$\\dfrac{\\pi}{4}$遅れ'][k]);
    var WI1 = (['2.000,-60', '2.000,-30', '1.414,-45'][k]);
    var WW1 = (['進み・遅れを逆にした（上向きが進み・下向きが遅れ）', '進み・遅れを逆にした（上向きが進み・下向きが遅れ）', '進み・遅れを逆にした（上向きが進み・下向きが遅れ）'][k]);
    var W2 = (['$2E$、$\\dfrac{\\pi}{6}$進み', '$2E$、$\\dfrac{\\pi}{3}$進み', '$E$、$\\dfrac{\\pi}{2}$進み'][k]);
    var WI2 = (['2.000,30', '2.000,60', '1.000,90'][k]);
    var WW2 = (['角度を逆の辺の比で読んだ（縦と横を取り違えた）', '角度を逆の辺の比で読んだ（縦と横を取り違えた）', '$e_2$ だけを見た（$e_1$ と合成する）'][k]);
    var L1 = ([1, 1.732, 1][k]);
    var L2 = ([1.732, 1, 1][k]);
    var G2 = ([90, 90, 90][k]);
    var _c = choices(r, [{t: String(A), v: String(AI)}, {t: String(W0), v: String(WI0), why: String(WW0)}, {t: String(W1), v: String(WI1), why: String(WW1)}, {t: String(W2), v: String(WI2), why: String(WW2)}]);
    return {form: "u58s8lead", text: "2つの電圧 $e_1 = " + String(T1) + "E\\sin\\omega t$［V］と $e_2 = " + String(T2) + "E\\sin\\left(\\omega t " + String(PH) + " \\dfrac{\\pi}{2}\\right)$［V］があります。$e_1 + e_2$の最大値と、$e_1$ に比べた位相はどれですか。", fig: {kind: "u58s8pv", L: tbU58s8_fig({"ref":true,"a1":"{e}_1","a1dot":true,"a2":"{e}_2","a2dot":true,"a3":"{e}","a3dot":true,"pg1ab":"a1,a2"}, [["a1", "{e}_1"], ["a1l", fmt(L1)], ["a1g", 0], ["a2", "{e}_2"], ["a2l", fmt(L2)], ["a2g", fmt(G2)], ["a3", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$e_1$ は右向き、$e_2$ は $" + String(PH) + "\\dfrac{\\pi}{2}$ の向き（引き算なら $e_2$ を逆向きに）。平行四辺形の対角線", String(A)], chk: {form: "u58s8lead", p: {k: k}}};
  }
  throw new Error("u58s8lead：条件に合う数字が見つからない");
}
function tbU58s8_Qlag(r){
  var gcd = tbU58s8_gcd, ratio = tbU58s8_ratio, par = tbU58s8_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [0,1,2]);
    var T1 = (['', '\\sqrt{3}', ''][k]);
    var T2 = (['\\sqrt{3}', '', ''][k]);
    var PH = (['-', '-', '-'][k]);
    var A = (['$2E$、$\\dfrac{\\pi}{3}$遅れ', '$2E$、$\\dfrac{\\pi}{6}$遅れ', '$\\sqrt{2}E$、$\\dfrac{\\pi}{4}$遅れ'][k]);
    var AI = (['2.000,-60', '2.000,-30', '1.414,-45'][k]);
    var W0 = (['$(1 + \\sqrt{3})E$、位相は $e_1$ と同じ', '$(1 + \\sqrt{3})E$、位相は $e_1$ と同じ', '$2E$、位相は $e_1$ と同じ'][k]);
    var WI0 = (['2.732,0', '2.732,0', '2.000,0'][k]);
    var WW0 = (['大きさを数字のまま足した（向きが違うのでベクトルで足す）', '大きさを数字のまま足した（向きが違うのでベクトルで足す）', '大きさを数字のまま足した（向きが違うのでベクトルで足す）'][k]);
    var W1 = (['$2E$、$\\dfrac{\\pi}{3}$進み', '$2E$、$\\dfrac{\\pi}{6}$進み', '$\\sqrt{2}E$、$\\dfrac{\\pi}{4}$進み'][k]);
    var WI1 = (['2.000,60', '2.000,30', '1.414,45'][k]);
    var WW1 = (['進み・遅れを逆にした（上向きが進み・下向きが遅れ）', '進み・遅れを逆にした（上向きが進み・下向きが遅れ）', '進み・遅れを逆にした（上向きが進み・下向きが遅れ）'][k]);
    var W2 = (['$2E$、$\\dfrac{\\pi}{6}$遅れ', '$2E$、$\\dfrac{\\pi}{3}$遅れ', '$E$、$\\dfrac{\\pi}{2}$遅れ'][k]);
    var WI2 = (['2.000,-30', '2.000,-60', '1.000,-90'][k]);
    var WW2 = (['角度を逆の辺の比で読んだ（縦と横を取り違えた）', '角度を逆の辺の比で読んだ（縦と横を取り違えた）', '$e_2$ だけを見た（$e_1$ と合成する）'][k]);
    var L1 = ([1, 1.732, 1][k]);
    var L2 = ([1.732, 1, 1][k]);
    var G2 = ([-90, -90, -90][k]);
    var _c = choices(r, [{t: String(A), v: String(AI)}, {t: String(W0), v: String(WI0), why: String(WW0)}, {t: String(W1), v: String(WI1), why: String(WW1)}, {t: String(W2), v: String(WI2), why: String(WW2)}]);
    return {form: "u58s8lag", text: "2つの電圧 $e_1 = " + String(T1) + "E\\sin\\omega t$［V］と $e_2 = " + String(T2) + "E\\sin\\left(\\omega t " + String(PH) + " \\dfrac{\\pi}{2}\\right)$［V］があります。$e_1 + e_2$の最大値と、$e_1$ に比べた位相はどれですか。", fig: {kind: "u58s8pv", L: tbU58s8_fig({"ref":true,"a1":"{e}_1","a1dot":true,"a2":"{e}_2","a2dot":true,"a3":"{e}","a3dot":true,"pg1ab":"a1,a2"}, [["a1", "{e}_1"], ["a1l", fmt(L1)], ["a1g", 0], ["a2", "{e}_2"], ["a2l", fmt(L2)], ["a2g", fmt(G2)], ["a3", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$e_1$ は右向き、$e_2$ は $" + String(PH) + "\\dfrac{\\pi}{2}$ の向き（引き算なら $e_2$ を逆向きに）。平行四辺形の対角線", String(A)], chk: {form: "u58s8lag", p: {k: k}}};
  }
  throw new Error("u58s8lag：条件に合う数字が見つからない");
}
function tbU58s8_Qdif(r){
  var gcd = tbU58s8_gcd, ratio = tbU58s8_ratio, par = tbU58s8_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [0,1,2]);
    var T1 = (['', '\\sqrt{3}', ''][k]);
    var T2 = (['\\sqrt{3}', '', ''][k]);
    var PH = (['+', '+', '+'][k]);
    var A = (['$2E$、$\\dfrac{\\pi}{3}$遅れ', '$2E$、$\\dfrac{\\pi}{6}$遅れ', '$\\sqrt{2}E$、$\\dfrac{\\pi}{4}$遅れ'][k]);
    var AI = (['2.000,-60', '2.000,-30', '1.414,-45'][k]);
    var W0 = (['$(\\sqrt{3} - 1)E$、位相は $e_1$ と同じ', '$(\\sqrt{3} - 1)E$、位相は $e_1$ と同じ', '$0$、位相は $e_1$ と同じ'][k]);
    var WI0 = (['0.732,0', '0.732,0', '0.000,0'][k]);
    var WW0 = (['大きさを数字のまま引いた（向きが違うのでベクトルで引く）', '大きさを数字のまま引いた（向きが違うのでベクトルで引く）', '大きさを数字のまま引いた（向きが違うのでベクトルで引く）'][k]);
    var W1 = (['$2E$、$\\dfrac{\\pi}{3}$進み', '$2E$、$\\dfrac{\\pi}{6}$進み', '$\\sqrt{2}E$、$\\dfrac{\\pi}{4}$進み'][k]);
    var WI1 = (['2.000,60', '2.000,30', '1.414,45'][k]);
    var WW1 = (['進み・遅れを逆にした（上向きが進み・下向きが遅れ）', '進み・遅れを逆にした（上向きが進み・下向きが遅れ）', '進み・遅れを逆にした（上向きが進み・下向きが遅れ）'][k]);
    var W2 = (['$2E$、$\\dfrac{\\pi}{6}$遅れ', '$2E$、$\\dfrac{\\pi}{3}$遅れ', '$E$、$\\dfrac{\\pi}{2}$遅れ'][k]);
    var WI2 = (['2.000,-30', '2.000,-60', '1.000,-90'][k]);
    var WW2 = (['角度を逆の辺の比で読んだ（縦と横を取り違えた）', '角度を逆の辺の比で読んだ（縦と横を取り違えた）', '$e_2$ だけを見た（$e_1$ と合成する）'][k]);
    var L1 = ([1, 1.732, 1][k]);
    var L2 = ([1.732, 1, 1][k]);
    var G2 = ([-90, -90, -90][k]);
    var _c = choices(r, [{t: String(A), v: String(AI)}, {t: String(W0), v: String(WI0), why: String(WW0)}, {t: String(W1), v: String(WI1), why: String(WW1)}, {t: String(W2), v: String(WI2), why: String(WW2)}]);
    return {form: "u58s8dif", text: "2つの電圧 $e_1 = " + String(T1) + "E\\sin\\omega t$［V］と $e_2 = " + String(T2) + "E\\sin\\left(\\omega t " + String(PH) + " \\dfrac{\\pi}{2}\\right)$［V］があります。$e_1 - e_2$の最大値と、$e_1$ に比べた位相はどれですか。", fig: {kind: "u58s8pv", L: tbU58s8_fig({"ref":true,"a1":"{e}_1","a1dot":true,"a2":"{e}_2","a2dot":true,"a3":"{e}","a3dot":true,"pg1ab":"a1,a2"}, [["a1", "{e}_1"], ["a1l", fmt(L1)], ["a1g", 0], ["a2", "{e}_2"], ["a2l", fmt(L2)], ["a2g", fmt(G2)], ["a3", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$e_1$ は右向き、$e_2$ は $" + String(PH) + "\\dfrac{\\pi}{2}$ の向き（引き算なら $e_2$ を逆向きに）。平行四辺形の対角線", String(A)], chk: {form: "u58s8dif", p: {k: k}}};
  }
  throw new Error("u58s8dif：条件に合う数字が見つからない");
}
var GEN = {
  // 58-1 Z を2回出して引き算
  1: function(r, lv){ return pick(r, lv && {b: [tbU58s1_Qr, tbU58s1_Qr, tbU58s1_Qr], c: [tbU58s1_Qx, tbU58s1_Qx], a: [tbU58s1_Qi2, tbU58s1_Qi2]}[lv] || [tbU58s1_Qr, tbU58s1_Qr, tbU58s1_Qr, tbU58s1_Qx, tbU58s1_Qx, tbU58s1_Qi2, tbU58s1_Qi2])(r); },
  // 58-2 周波数を変えた後の力率
  2: function(r, lv){ return pick(r, lv && {b: [tbU58s2_Qpf2, tbU58s2_Qpf2, tbU58s2_Qpf2], c: [tbU58s2_Qcur, tbU58s2_Qcur], a: [tbU58s2_Qfq, tbU58s2_Qfq]}[lv] || [tbU58s2_Qpf2, tbU58s2_Qpf2, tbU58s2_Qpf2, tbU58s2_Qcur, tbU58s2_Qcur, tbU58s2_Qfq, tbU58s2_Qfq])(r); },
  // 58-3 並列共振で LC を切れた線に
  3: function(r, lv){ return pick(r, lv && {b: [tbU58s3_Qir, tbU58s3_Qir, tbU58s3_Qir], c: [tbU58s3_Qwr, tbU58s3_Qwr], a: [tbU58s3_Qv2, tbU58s3_Qv2]}[lv] || [tbU58s3_Qir, tbU58s3_Qir, tbU58s3_Qir, tbU58s3_Qwr, tbU58s3_Qwr, tbU58s3_Qv2, tbU58s3_Qv2])(r); },
  // 58-4 同相の分に足して三平方
  4: function(r, lv){ return pick(r, lv && {b: [tbU58s4_Qir, tbU58s4_Qir, tbU58s4_Qir], c: [tbU58s4_Qr, tbU58s4_Qr], a: [tbU58s4_Qpf2, tbU58s4_Qpf2]}[lv] || [tbU58s4_Qir, tbU58s4_Qir, tbU58s4_Qir, tbU58s4_Qr, tbU58s4_Qr, tbU58s4_Qpf2, tbU58s4_Qpf2])(r); },
  // 58-5 直並列の共振
  5: function(r, lv){ return pick(r, lv && {b: [tbU58s5_Qeq, tbU58s5_Qeq, tbU58s5_Qeq], c: [tbU58s5_Qws, tbU58s5_Qws], a: [tbU58s5_Qrt, tbU58s5_Qrt]}[lv] || [tbU58s5_Qeq, tbU58s5_Qeq, tbU58s5_Qeq, tbU58s5_Qws, tbU58s5_Qws, tbU58s5_Qrt, tbU58s5_Qrt])(r); },
  // 58-6 単相3線の真ん中の線の電流
  6: function(r, lv){ return pick(r, lv && {b: [tbU58s6_Qia, tbU58s6_Qia, tbU58s6_Qia], c: [tbU58s6_Qib, tbU58s6_Qib], a: [tbU58s6_Qcmp, tbU58s6_Qcmp]}[lv] || [tbU58s6_Qia, tbU58s6_Qia, tbU58s6_Qia, tbU58s6_Qib, tbU58s6_Qib, tbU58s6_Qcmp, tbU58s6_Qcmp])(r); },
  // 58-7 枝の電流から全体の電力
  7: function(r, lv){ return pick(r, lv && {b: [tbU58s7_Qe, tbU58s7_Qe, tbU58s7_Qe], c: [tbU58s7_Qp, tbU58s7_Qp], a: [tbU58s7_Qvc, tbU58s7_Qvc]}[lv] || [tbU58s7_Qe, tbU58s7_Qe, tbU58s7_Qe, tbU58s7_Qp, tbU58s7_Qp, tbU58s7_Qvc, tbU58s7_Qvc])(r); },
  // 58-8 ベクトルの和から位相
  8: function(r, lv){ return pick(r, lv && {b: [tbU58s8_Qlead, tbU58s8_Qlead, tbU58s8_Qlead], c: [tbU58s8_Qlag, tbU58s8_Qlag], a: [tbU58s8_Qdif, tbU58s8_Qdif]}[lv] || [tbU58s8_Qlead, tbU58s8_Qlead, tbU58s8_Qlead, tbU58s8_Qlag, tbU58s8_Qlag, tbU58s8_Qdif, tbU58s8_Qdif])(r); }
};

return {kinds: KINDS, flowk: FLOWK, gen: GEN, data: {"slides":[{"id":"t58s1e","scene":"t58s1e","kind":"u58s1sr","lab":{"src":"{V}","r":"{R}","l":"{X}_L","r0":"{R}_0","i":"{I}"},"viewbox":"416 348 708 464","band":{"want":"2回の測定から $R$","ans":"$Z_1^2 = R^2 + X^2$、$Z_2^2 = (R + R_0)^2 + X^2$ を引いて $X^2$ を消す","full":"足す前と後で、それぞれ Z = V/I。Z² = R² + X² の2つの式を引くと X² が消え、R が出る。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"抵抗 $R_0$ を足す前と後の、2回の測定から $R$ を求めます。","at":{"強調":1.0},"after":[],"emph":["R","R0"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"足す前と後で、それぞれ電圧を電流で割ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["src","I"],"eq":[{"cont":false,"items":[["Z_1 = \\dfrac{V}{I_1}","Z_2 = \\dfrac{V}{I_2}"]]}]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"インピーダンスの三角形で、2つの式を書きます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["R","L","R0"],"eq":[{"cont":false,"items":[["Z_1^2 = R^2 + X_L^2","Z_2^2 = (R + R_0)^2 + X_L^2"]]}]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"〖2つの式を引くと、$X_L^2$ が消えます〗。残るのは $R$ だけの式です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["R","L","R0"],"eq":[{"cont":false,"items":[["Z_2^2 - Z_1^2 = (R + R_0)^2 - R^2"]]}],"ans":true,"emphPre":["R","L"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"R0":["r0","r0t0","r0t1"],"zhi":["u58s1srL","u58s1srw3","u58s1srw5"],"zlo":["u58s1srw2","u58s1srw4","u58s1srw10"],"zmid":["u58s1srw6","u58s1srw7"],"zmid2":["u58s1srw8","u58s1srw9"]},"moves":{},"route":[]}},{"id":"t58s1x","scene":"t58s1x","kind":"u58s1sr","lab":{"src":"{V}=390 V","r":"{R}","l":"{X}_L","r0":"{R}_0=4 Ω","i":"{I}"},"viewbox":"416 348 708 464","band":{"want":"抵抗 $R$","known":"$V = 390\\,\\mathrm{V}$、足す前 $30\\,\\mathrm{A}$、$R_0 = 4\\,\\Omega$ を足すと $26\\,\\mathrm{A}$","ans":"$R = 5\\,\\Omega$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"求めるのは、抵抗 $R$ です。","at":{"強調":1.0},"after":[],"emph":["R"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"足す前と後のインピーダンスです。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["src","I"],"eq":[{"cont":false,"items":[["Z_1 = \\dfrac{390}{30} = 13\\,\\Omega","Z_2 = \\dfrac{390}{26} = 15\\,\\Omega"]]}]},{"text":"〖この2つを、インピーダンスの三角形の式に入れます〗。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"2つの式を引きます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":2,"emph":["R"],"eq":[{"cont":false,"items":[["15^2 - 13^2 = (R + 4)^2 - R^2"],["56 = 8R + 16"],["R = 5\\,\\Omega"]]}],"ans":true,"emphPre":["R","R0"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"R0":["r0","r0t0","r0t1"],"zhi":["u58s1srL","u58s1srw3","u58s1srw5"],"zlo":["u58s1srw2","u58s1srw4","u58s1srw10"],"zmid":["u58s1srw6","u58s1srw7"],"zmid2":["u58s1srw8","u58s1srw9"]},"moves":{},"route":[]}},{"id":"t58s2e","scene":"t58s2e","kind":"u58s2rc","lab":{"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}"},"viewbox":"416 348 678 334","band":{"want":"周波数を変えた後の力率","ans":"力率から $X_C$、周波数で $X_C$ を変えて、三角形を作り直す","full":"力率 cosθ = R/Z から Z、三角形で X_C。X_C は周波数に反比例。新しい X_C で Z と力率を出し直す。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"周波数を変えた後の力率を求めます。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"力率は $\\dfrac{R}{Z}$ です。$Z$ を出して、三角形で $X_C$ を出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["R","C"],"eq":[{"cont":false,"items":[["Z = \\dfrac{R}{\\cos\\theta}"],["X_C = \\sqrt{Z^2 - R^2}"]]}]}]},{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"〖$X_C$ は周波数に反比例します〗。周波数が2倍なら、$X_C$ は半分です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["C"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"新しい $X_C$ で、三角形を作り直します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"emph":["R","C"],"eq":[{"cont":false,"items":[["\\cos\\theta = \\dfrac{R}{\\sqrt{R^2 + X_C^2}}"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"zhi":["u58s2rcL","u58s2rcw3","u58s2rcw5"],"zlo":["u58s2rcw2","u58s2rcw4","u58s2rcw8"],"zmid":["u58s2rcw6","u58s2rcw7"]},"moves":{},"route":[]}},{"id":"t58s2x","scene":"t58s2x","kind":"u58s2rc","lab":{"src":"{V}","r":"{R}=6 Ω","c":"{X}_C","i":"{I}"},"viewbox":"416 348 678 334","band":{"want":"周波数を2倍にした時の力率","known":"$R = 6\\,\\Omega$、はじめの力率 $0.6$","ans":"およそ $0.83$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"求めるのは、周波数を2倍にした時の力率です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"はじめの $Z$ と $X_C$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["R","C"],"eq":[{"cont":false,"items":[["Z = \\dfrac{6}{0.6} = 10\\,\\Omega"],["X_C = \\sqrt{10^2 - 6^2} = 8\\,\\Omega"]]}]}]},{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"周波数が2倍なので、〖$X_C$ は半分の $4\\,\\Omega$〗です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["C"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"力率を出し直します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"emph":["R","C"],"eq":[{"cont":false,"items":[["\\cos\\theta = \\dfrac{6}{\\sqrt{6^2 + 4^2}}"],["= \\dfrac{6}{\\sqrt{52}} = 0.832\\cdots"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"zhi":["u58s2rcL","u58s2rcw3","u58s2rcw5"],"zlo":["u58s2rcw2","u58s2rcw4","u58s2rcw8"],"zmid":["u58s2rcw6","u58s2rcw7"]},"moves":{},"route":[]}},{"id":"t58s3e","scene":"t58s3e","kind":"u58s3pr","lab":{"src":"{V}","r1":"{R}_1","c":"{C}","l":"{L}","r2":"{R}_2","i":"{I}"},"viewbox":"405 268 1162 332","band":{"want":"並列共振の時の電流","ans":"L と C の並列は切れた線。$I = \\dfrac{V}{R_1 + R_2}$","full":"並列共振では L と C の電流が打ち消し合い、LC の部分は切れた線と同じ。残りの R1 と R2 の直列で、直流と同じに解く。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"並列共振の時の電流を求めます。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"共振の角周波数です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["L","C"],"eq":[{"cont":false,"items":[["\\omega = \\dfrac{1}{\\sqrt{LC}}"]]}]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"〖並列共振では、$L$ と $C$ の電流が打ち消し合います〗。電源から見ると、$L$ と $C$ の部分は切れた線と同じです。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["L","C"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"残るのは $R_1$ と $R_2$ の直列です。直流と同じに解きます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["R1","R2","src","I"],"eq":[{"cont":false,"items":[["I = \\dfrac{V}{R_1 + R_2}"]]}],"ans":true,"emphPre":["R1","R2","src"]}]}],"groups":{"R1":["r1","r1t0","r1t1"],"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"L":["l","lt0","lt1"],"R2":["r2","r2t0","r2t1"],"zhi":["u58s3prL","u58s3prw8"],"zmid":["u58s3prw2","u58s3prw4","u58s3prw6","u58s3prw10","u58s3prw12","u58s3prw14"],"zlo":["u58s3prw3","u58s3prw5","u58s3prw7","u58s3prw9","u58s3prw11","u58s3prw13","u58s3prw15"]},"moves":{},"route":[]}},{"id":"t58s3x","scene":"t58s3x","kind":"u58s3pr","lab":{"src":"{V}=100 V","r1":"{R}_1=10 Ω","c":"{C}","l":"{L}","r2":"{R}_2=40 Ω","i":"{I}"},"viewbox":"405 268 1162 332","band":{"want":"共振の時の電流 $I$","known":"$V = 100\\,\\mathrm{V},\\;\\; R_1 = 10\\,\\Omega,\\;\\; R_2 = 40\\,\\Omega$","ans":"$I = 2\\,\\mathrm{A}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"求めるのは、周波数を共振に合わせた時の電流です。","at":{"強調":1.0},"after":[],"emph":["I"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"並列共振なので、〖$L$ と $C$ の部分は切れた線〗です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["L","C"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"$R_1$ と $R_2$ の直列です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["R1","R2","I"],"eq":[{"cont":false,"items":[["I = \\dfrac{100}{10 + 40}"],["= 2\\,\\mathrm{A}"]]}],"ans":true}]}],"groups":{"R1":["r1","r1t0","r1t1"],"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"L":["l","lt0","lt1"],"R2":["r2","r2t0","r2t1"],"zhi":["u58s3prL","u58s3prw8"],"zmid":["u58s3prw2","u58s3prw4","u58s3prw6","u58s3prw10","u58s3prw12","u58s3prw14"],"zlo":["u58s3prw3","u58s3prw5","u58s3prw7","u58s3prw9","u58s3prw11","u58s3prw13","u58s3prw15"]},"moves":{},"route":[]}},{"id":"t58s4e","scene":"t58s4e","kind":"u58s4ph","lab":{"ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":"{I}\\cos θ","a2l":3,"a2g":0,"a2y":-0.04,"a5":"{I}_R","a5o":"a2","a5l":3,"a5g":0,"a5y":-0.04,"a4":"{I}\\sin θ","a4o":"a2","a4l":4,"a4g":-90,"a3":"{I}","a3dot":true,"a3l":5,"a3g":-53.13,"g1":"θ","g1f":0,"g1t":-53.13},"viewbox":"86 88 828 684","band":{"want":"電源の電流から並列の抵抗","ans":"$T^2 = (I\\cos\\theta + I_R)^2 + (I\\sin\\theta)^2$ から $I_R$、$R = \\dfrac{V}{I_R}$","full":"負荷の電流を同相の分と遅れ分に分ける。抵抗の電流は同相の分にだけ足す。電源の電流は三平方の定理。そこから I_R を出して R = V/I_R。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"負荷に抵抗を並列につないだ時、電源の電流から抵抗を求めます。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"負荷の電流を、同相の分と遅れ分に分けます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["A2","A4"],"eq":[{"cont":false,"items":[["I\\cos\\theta","I\\sin\\theta"]]}]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"抵抗の電流は電圧と同じ向きです。〖同相の分にだけ足します〗。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["A5","A2"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"電源の電流は三平方の定理です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"emph":["A2","A5","A4"],"eq":[{"cont":false,"items":[["T^2 = (I\\cos\\theta + I_R)^2"],["+ (I\\sin\\theta)^2"]]}]},{"text":"電源の電流 $T$ が分かっていれば、この式から $I_R$ が出ます。","at":{"強調":1.0},"after":[],"emph":["A5"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"抵抗は、電圧を $I_R$ で割ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":4,"emph":["A5"],"eq":[{"cont":false,"items":[["R = \\dfrac{V}{I_R}"]]}],"ans":true}]}],"groups":{"O":["po","po1t0","po1t1"],"Ref":["pref"],"O1":["po1t0","po1t1"],"Dg1":["pdg1"],"A1":["pa1","pa1:h","pa1t0","pa1t1","pa1t2"],"A2":["pa2","pa2:h","pa2t0","pa2t1","pa2t2"],"A3":["pa3","pa3:h","pa3t0","pa3t1","pa3t2"],"A4":["pa4","pa4:h","pa4t0","pa4t1","pa4t2"],"A5":["pa5","pa5:h","pa5t0","pa5t1","pa5t2"],"A6":["pa6","pa6:h","pa6t0","pa6t1","pa6t2"],"A7":["pa7","pa7:h","pa7t0","pa7t1","pa7t2"],"A8":["pa8","pa8:h","pa8t0","pa8t1","pa8t2"],"A9":["pa9","pa9:h","pa9t0","pa9t1","pa9t2"],"G1":["pg1","pg1a","pg1a:h","pg1t0","pg1t1"],"G2":["pg2","pg2a","pg2a:h","pg2t0","pg2t1"],"G3":["pg3","pg3a","pg3a:h","pg3t0","pg3t1"],"Rot":["prA","prAh","prAh:h","prB","prBh","prBh:h","pradvt0","pradvt1","prlagt0","prlagt1"],"Pg1":["ppg1","ppg2"],"C1":["pc1a","pc1b","pc1xt0","pc1xt1","pc1yt0","pc1yt1"],"Ax":["pax","pax:h","pay","pay:h","paxrt0","paxrt1","paxit0","paxit1"],"Tx1":["ptx1","ptx1t0","ptx1t1"],"D0":["pd0","pd0t0","pd0t1"],"D90":["pd90","pd90t0","pd90t1"],"D180":["pd180","pd180t0","pd180t1"],"Dm90":["pdm90","pdm90t0","pdm90t1"],"S1":["ps1t0","ps1t1"],"S2":["ps2t0","ps2t1"],"S3":["ps3t0","ps3t1"],"C2":["pc2a","pc2b","pc2xt0","pc2xt1","pc2yt0","pc2yt1"],"Ty1":["pty1","pty1t0","pty1t1"]},"moves":{},"route":[]}},{"id":"t58s4x","scene":"t58s4x","kind":"u58s4ph","lab":{"ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":["{I}\\cos θ","12"],"a2l":3,"a2g":0,"a2y":-0.04,"a5":["{I}_R","18"],"a5o":"a2","a5l":3,"a5g":0,"a5y":-0.04,"a4":["{I}\\sin θ","16"],"a4o":"a2","a4l":4,"a4g":-90,"a3":"{I}=20 A","a3dot":true,"a3l":5,"a3g":-53.13,"g1":"θ","g1f":0,"g1t":-53.13},"viewbox":"86 88 828 684","band":{"want":"抵抗 $R$","known":"$V = 180\\,\\mathrm{V}$、力率 $0.6$（遅れ）の負荷に $20\\,\\mathrm{A}$、抵抗を並列につなぐと電源の電流 $34\\,\\mathrm{A}$","ans":"$R = 10\\,\\Omega$"},"narr":{"start":{"co":1,"a2v":0,"a4v":0,"a5v":0},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"求めるのは、並列につないだ抵抗 $R$ です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"力率 0.6 なので $\\sin\\theta = 0.8$。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き"],"route":1,"emph":["A2","A4"],"eq":[{"cont":false,"items":[["20 \\times 0.6 = 12\\,\\mathrm{A}","20 \\times 0.8 = 16\\,\\mathrm{A}"]]}],"move":"s"}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"〖同相の分 12 A に $I_R$ を足して〗、三平方の定理です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き"],"route":2,"emph":["A2","A5","A4"],"eq":[{"cont":false,"items":[["34^2 = (12 + I_R)^2 + 16^2"],["12 + I_R = 30"],["I_R = 18\\,\\mathrm{A}"]]}],"move":"r"}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"抵抗です。","at":{"道筋":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"eq":[{"cont":false,"items":[["R = \\dfrac{180}{18}"],["= 10\\,\\Omega"]]}],"ans":true}]}],"groups":{"O":["po","po1t0","po1t1"],"Ref":["pref"],"O1":["po1t0","po1t1"],"Dg1":["pdg1"],"A1":["pa1","pa1:h","pa1t0","pa1t1","pa1t2"],"A2":["pa2","pa2:h","pa2t0","pa2t1","pa2t2"],"A3":["pa3","pa3:h","pa3t0","pa3t1","pa3t2"],"A4":["pa4","pa4:h","pa4t0","pa4t1","pa4t2"],"A5":["pa5","pa5:h","pa5t0","pa5t1","pa5t2"],"A6":["pa6","pa6:h","pa6t0","pa6t1","pa6t2"],"A7":["pa7","pa7:h","pa7t0","pa7t1","pa7t2"],"A8":["pa8","pa8:h","pa8t0","pa8t1","pa8t2"],"A9":["pa9","pa9:h","pa9t0","pa9t1","pa9t2"],"G1":["pg1","pg1a","pg1a:h","pg1t0","pg1t1"],"G2":["pg2","pg2a","pg2a:h","pg2t0","pg2t1"],"G3":["pg3","pg3a","pg3a:h","pg3t0","pg3t1"],"Rot":["prA","prAh","prAh:h","prB","prBh","prBh:h","pradvt0","pradvt1","prlagt0","prlagt1"],"Pg1":["ppg1","ppg2"],"C1":["pc1a","pc1b","pc1xt0","pc1xt1","pc1yt0","pc1yt1"],"Ax":["pax","pax:h","pay","pay:h","paxrt0","paxrt1","paxit0","paxit1"],"Tx1":["ptx1","ptx1t0","ptx1t1"],"D0":["pd0","pd0t0","pd0t1"],"D90":["pd90","pd90t0","pd90t1"],"D180":["pd180","pd180t0","pd180t1"],"Dm90":["pdm90","pdm90t0","pdm90t1"],"S1":["ps1t0","ps1t1"],"S2":["ps2t0","ps2t1"],"S3":["ps3t0","ps3t1"],"C2":["pc2a","pc2b","pc2xt0","pc2xt1","pc2yt0","pc2yt1"],"Ty1":["pty1","pty1t0","pty1t1"]},"moves":{"s":{"to":{"a2v":1,"a4v":1},"dur":0.5},"r":{"to":{"a5v":1},"dur":0.5}},"route":[]}},{"id":"t58s5e","scene":"t58s5e","kind":"u58s5lc","lab":{"src":"{V}","l1":"{L}_1","l2":"{L}_2","c":"{C}","i":"{I}"},"viewbox":"416 295 678 305","band":{"want":"直並列の共振の角周波数","ans":"並列共振 $\\omega_2 = \\dfrac{1}{\\sqrt{L_2C}}$、直列共振 $\\omega_1 = \\sqrt{\\dfrac{L_1 + L_2}{L_1L_2C}}$","full":"L2 と C の並列は ω2 = 1/√(L2C) で切れた線（電流 0）。並列の部分を和分の積で1つのリアクタンスにし、L1 と足して 0 になる ω1 で電流が最大。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"コイル $L_1$ と、「$L_2$ と $C$ の並列」の直列です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"$L_2$ と $C$ の並列は、並列共振で切れた線になります。電流は流れません。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["L2","C"],"eq":[{"cont":false,"items":[["\\omega_2 = \\dfrac{1}{\\sqrt{L_2C}}"]]}]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"並列の部分のリアクタンスは、和分の積です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["L2","C"],"eq":[{"cont":false,"items":[["X = \\dfrac{\\omega L_2}{1 - \\omega^2 L_2C}"]]}]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"〖$L_1$ のリアクタンスと足して 0〗になる時が、直列共振です。電流が最大になります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"emph":["L1","L2","C"],"eq":[{"cont":false,"items":[["\\omega L_1 + \\dfrac{\\omega L_2}{1 - \\omega^2 L_2C} = 0"],["\\omega_1 = \\sqrt{\\dfrac{L_1 + L_2}{L_1L_2C}}"]]}],"ans":true}]}],"groups":{"L1":["l1","l1t0","l1t1"],"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"L2":["l2","l2t0","l2t1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"zhi":["u58s5lcL","u58s5lcw6"],"zmid":["u58s5lcw2","u58s5lcw4","u58s5lcw8","u58s5lcw10"],"zlo":["u58s5lcw3","u58s5lcw5","u58s5lcw7","u58s5lcw9","u58s5lcw11"]},"moves":{},"route":[]}},{"id":"t58s5x","scene":"t58s5x","kind":"u58s5lc","lab":{"src":"{V}","l1":"{L}_1=4 mH","l2":"{L}_2=5 mH","c":"{C}=2 μF","i":"{I}"},"viewbox":"416 295 678 305","band":{"want":"直列共振の角周波数 $\\omega_1$","known":"$L_1 = 4\\,\\mathrm{mH},\\;\\; L_2 = 5\\,\\mathrm{mH},\\;\\; C = 2\\,\\mu\\mathrm{F}$","ans":"$\\omega_1 = 1.5 \\times 10^4\\,\\mathrm{rad/s}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"求めるのは、電流が最大になる角周波数です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"並列の部分を和分の積にして、$L_1$ と足して 0 です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["L1","L2","C"],"eq":[{"cont":false,"items":[["\\omega_1 = \\sqrt{\\dfrac{L_1 + L_2}{L_1L_2C}}"]]}]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"数を入れます。先に、分母の $L_1L_2C$ を計算します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["C","L1","L2"],"eq":[{"cont":false,"items":[["L_1L_2C = 4 \\times 5 \\times 2 \\times 10^{-12}"],["= 4 \\times 10^{-11}"]]}]},{"text":"分子は $L_1 + L_2 = 9 \\times 10^{-3}$ です。","at":{"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"emph":["L1","L2"],"eq":[{"cont":false,"items":[["\\omega_1 = \\sqrt{\\dfrac{9 \\times 10^{-3}}{4 \\times 10^{-11}}}"],["= 1.5 \\times 10^4\\,\\mathrm{rad/s}"]]}],"ans":true}]}],"groups":{"L1":["l1","l1t0","l1t1"],"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"L2":["l2","l2t0","l2t1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"zhi":["u58s5lcL","u58s5lcw6"],"zmid":["u58s5lcw2","u58s5lcw4","u58s5lcw8","u58s5lcw10"],"zlo":["u58s5lcw3","u58s5lcw5","u58s5lcw7","u58s5lcw9","u58s5lcw11"]},"moves":{},"route":[]}},{"id":"t58s6e","scene":"t58s6e","kind":"u58s6w3","lab":{"s1":"{V}_1","s2":"{V}_2","r1":"{R}_1","l1":"{X}_L","r2":"{R}_2","c2":"{X}_C","ia":"{I}_a","ib":"{I}_b","ic":"{I}_c"},"viewbox":"399 348 695 668","band":{"want":"単相3線の真ん中の線の電流","ans":"$\\dot{I}_b = \\dot{I}_a - \\dot{I}_c$（複素数で引く）","full":"上と下の負荷に、それぞれの電圧がかかる。枝ごとに İ = V/Ż。真ん中の線は、b の点で İ_a − İ_c。大きさを数字のまま引かない。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"単相3線は、2つの交流電源を直列にして、a・b・c の3本の線で負荷に配る形です。","at":{"強調":1.0},"after":[],"emph":["s1","s2"]},{"text":"真ん中の線の電流を求めます。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"上の負荷には上の電源の電圧、下の負荷には下の電源の電圧がかかります。枝ごとに複素数で出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["R1","L1","R2","C2"],"eq":[{"cont":false,"items":[["\\dot{I}_a = \\dfrac{V_1}{\\dot{Z}_1}","\\dot{I}_c = \\dfrac{V_2}{\\dot{Z}_2}"]]}]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"〖b の点に入る電流と出る電流は等しい〗ので、真ん中の線は2つの差です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Ib"],"eq":[{"cont":false,"items":[["\\dot{I}_b = \\dot{I}_a - \\dot{I}_c"]]}]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"大きさは、実数の成分と虚数の成分を2乗して足し、$\\sqrt{\\;\\;}$ をとります。数字のまま引きません。","at":{"道筋":1.0,"答え":1.0,"強調":1.0},"after":[],"route":3,"ans":true,"emph":["Ib"]}]}],"groups":{"Ic":["ica","ica:h","ict0","ict1"],"s1":["cs1:L","cs1:S","pps1","pms1","es10","es11"],"Ia":["iaa","iaa:h","iat0","iat1"],"s2":["cs2:L","cs2:S","pps2","pms2","es20","es21"],"R1":["r1","r1t0","r1t1"],"L1":["l1","l1t0","l1t1"],"R2":["r2","r2t0","r2t1"],"C2":["c2","c2t0","c2t1","c2:b","c2:l1","c2:l2"],"Ib":["iba","iba:h","ibt0","ibt1"],"zhi":["u58s6w3L","u58s6w3w4","u58s6w3w8","u58s6w3w11"],"zlo":["u58s6w3w2","u58s6w3w3","u58s6w3w7","u58s6w3w15","u58s6w3w17"],"zmid2":["u58s6w3w5","u58s6w3w6","u58s6w3w10","u58s6w3w12","u58s6w3w13","u58s6w3w16","u58s6w3w18","u58s6w3w19"],"zmid":["u58s6w3w9"],"zmid3":["u58s6w3w14"]},"moves":{},"route":[]}},{"id":"t58s6x","scene":"t58s6x","kind":"u58s6w3","lab":{"s1":"{V}_1=100 V","s2":"{V}_2=100 V","r1":"{R}_1=3 Ω","l1":"{X}_L=4 Ω","r2":"{R}_2=4 Ω","c2":"{X}_C=3 Ω","ia":"{I}_a","ib":"{I}_b","ic":"{I}_c"},"viewbox":"399 348 695 668","band":{"want":"b の線の電流の大きさ","known":"$V_1 = V_2 = 100\\,\\mathrm{V},\\;\\; \\dot{Z}_1 = 3 + j4\\,\\Omega,\\;\\; \\dot{Z}_2 = 4 - j3\\,\\Omega$","ans":"$20\\sqrt{2}\\,\\mathrm{A}$（およそ $28.3\\,\\mathrm{A}$）"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"求めるのは、真ん中の b の線の電流です。","at":{"強調":1.0},"after":[],"emph":["Ib"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"枝ごとの電流です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["R1","L1","R2","C2"],"eq":[{"cont":false,"items":[["\\dot{I}_a = \\dfrac{100}{3 + j4}"],["= 12 - j16\\,\\mathrm{A}","\\dot{I}_c = \\dfrac{100}{4 - j3}"],["= 16 + j12\\,\\mathrm{A}"]]}]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"〖2つを複素数で引きます〗。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Ib"],"eq":[{"cont":false,"items":[["\\dot{I}_b"],["= (12 - j16) - (16 + j12)"],["= -4 - j28\\,\\mathrm{A}"]]}]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"大きさです。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["Ib"],"eq":[{"cont":false,"items":[["I_b = \\sqrt{4^2 + 28^2}"],["= 20\\sqrt{2} = 28.28\\cdots\\,\\mathrm{A}"]]}],"ans":true,"emphPre":["Ib"]}]}],"groups":{"Ic":["ica","ica:h","ict0","ict1"],"s1":["cs1:L","cs1:S","pps1","pms1","es10","es11"],"Ia":["iaa","iaa:h","iat0","iat1"],"s2":["cs2:L","cs2:S","pps2","pms2","es20","es21"],"R1":["r1","r1t0","r1t1"],"L1":["l1","l1t0","l1t1"],"R2":["r2","r2t0","r2t1"],"C2":["c2","c2t0","c2t1","c2:b","c2:l1","c2:l2"],"Ib":["iba","iba:h","ibt0","ibt1"],"zhi":["u58s6w3L","u58s6w3w4","u58s6w3w8","u58s6w3w11"],"zlo":["u58s6w3w2","u58s6w3w3","u58s6w3w7","u58s6w3w15","u58s6w3w17"],"zmid2":["u58s6w3w5","u58s6w3w6","u58s6w3w10","u58s6w3w12","u58s6w3w13","u58s6w3w16","u58s6w3w18","u58s6w3w19"],"zmid":["u58s6w3w9"],"zmid3":["u58s6w3w14"]},"moves":{},"route":[]}},{"id":"t58s7e","scene":"t58s7e","kind":"u58s7pw","lab":{"src":"{E}","r1":"{R}_1","c1":"{X}_1","vc1":"{V}_C","r2":"{R}_2","c2":"{X}_2","i1":"{I}_1","i2":"{I}_2","i":"{I}"},"viewbox":"416 340 704 440","band":{"want":"2つの枝の回路の消費電力","ans":"$I_1 \\to E \\to I_2$、$P = I_1^2R_1 + I_2^2R_2$","full":"X_C と V_C の分かっている枝から I1。E = I1 Z1。もう1つの枝は I2 = E/Z2。消費電力は抵抗だけ。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"2つの枝の回路の消費電力を求めます。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"値が2つ分かっている所から解き始めます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["C1","Vc1","I1"],"eq":[{"cont":false,"items":[["I_1 = \\dfrac{V_C}{X_1}"]]}]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"枝1 のインピーダンスを掛けると、電源の電圧です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["R1","C1","src","I1"],"eq":[{"cont":false,"items":[["E = I_1Z_1"]]}],"emphPre":["R1","C1","src"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"〖同じ電圧が、枝2 にもかかります〗。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":3,"emph":["R2","C2","I2","src"],"eq":[{"cont":false,"items":[["I_2 = \\dfrac{E}{Z_2}"]]}],"emphPre":["R2","C2","I2"]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"消費電力は、抵抗だけで消費します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":4,"emph":["R1","R2","I1","I2"],"eq":[{"cont":false,"items":[["P = I_1^2R_1 + I_2^2R_2"]]}],"ans":true,"emphPre":["R1","R2"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R1":["r1","r1t0","r1t1"],"I1":["i1a","i1a:h","i1t0","i1t1"],"C1":["c1","c1t0","c1t1","c1:b","c1:l1","c1:l2"],"Vc1":["vc1d:e","vc1d:f","vc1d:a","vc1t0","vc1t1"],"R2":["r2","r2t0","r2t1"],"I2":["i2a","i2a:h","i2t0","i2t1"],"C2":["c2","c2t0","c2t1","c2:b","c2:l1","c2:l2"],"zhi":["u58s7pwL","u58s7pww3","u58s7pww5","u58s7pww7","u58s7pww10","u58s7pww12","u58s7pww15"],"zlo":["u58s7pww2","u58s7pww4","u58s7pww6","u58s7pww9","u58s7pww11","u58s7pww14","u58s7pww16"],"zmid":["u58s7pww8","u58s7pww13"]},"moves":{},"route":[]}},{"id":"t58s7x","scene":"t58s7x","kind":"u58s7pw","lab":{"src":"{E}","r1":"{R}_1=8 Ω","c1":"{X}_1=6 Ω","vc1":"{V}_C=12 V","r2":"{R}_2=4 Ω","c2":"{X}_2=3 Ω","i1":"{I}_1","i2":"{I}_2","i":"{I}"},"viewbox":"416 340 704 440","band":{"want":"回路全体の消費電力 $P$","known":"$R_1 = 8\\,\\Omega,\\;\\; X_1 = 6\\,\\Omega,\\;\\; V_C = 12\\,\\mathrm{V},\\;\\; R_2 = 4\\,\\Omega,\\;\\; X_2 = 3\\,\\Omega$","ans":"$P = 96\\,\\mathrm{W}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"求めるのは、回路全体の消費電力です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"","at":{"道筋":0.0,"強調":0.0,"式":0.0},"after":[],"route":1,"emph":["C1","Vc1","I1"],"eq":[{"cont":false,"items":[["I_1 = \\dfrac{12}{6}"],["= 2\\,\\mathrm{A}"]]}]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"","at":{"道筋":0.0,"強調":0.0,"式":0.0},"after":[],"route":2,"emph":["R1","C1","src"],"eq":[{"cont":false,"items":[["E = 2 \\times \\sqrt{8^2 + 6^2}"],["= 20\\,\\mathrm{V}"]]}]},{"text":"〖この $20\\,\\mathrm{V}$ が、枝2 にもかかります〗。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"","at":{"道筋":0.0,"強調":0.0,"式":0.0},"after":[],"route":3,"emph":["R2","C2","I2"],"eq":[{"cont":false,"items":[["I_2 = \\dfrac{20}{\\sqrt{4^2 + 3^2}}"],["= 4\\,\\mathrm{A}"]]}]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"","at":{"道筋":0.0,"強調":0.0,"式":0.0,"答え":0.0},"after":["答え"],"route":4,"emph":["R1","R2"],"eq":[{"cont":false,"items":[["P = 2^2 \\times 8 + 4^2 \\times 4"],["= 32 + 64 = 96\\,\\mathrm{W}"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R1":["r1","r1t0","r1t1"],"I1":["i1a","i1a:h","i1t0","i1t1"],"C1":["c1","c1t0","c1t1","c1:b","c1:l1","c1:l2"],"Vc1":["vc1d:e","vc1d:f","vc1d:a","vc1t0","vc1t1"],"R2":["r2","r2t0","r2t1"],"I2":["i2a","i2a:h","i2t0","i2t1"],"C2":["c2","c2t0","c2t1","c2:b","c2:l1","c2:l2"],"zhi":["u58s7pwL","u58s7pww3","u58s7pww5","u58s7pww7","u58s7pww10","u58s7pww12","u58s7pww15"],"zlo":["u58s7pww2","u58s7pww4","u58s7pww6","u58s7pww9","u58s7pww11","u58s7pww14","u58s7pww16"],"zmid":["u58s7pww8","u58s7pww13"]},"moves":{},"route":[]}},{"id":"t58s8e","scene":"t58s8e","kind":"u58s8pv","lab":{"ref":true,"a1":"{e}_1","a1dot":true,"a2":"{e}_2","a2dot":true,"a3":"{e}","a3dot":true,"pg1ab":"a1,a2","a1l":1,"a1g":0,"a2l":1.732,"a2g":90,"a3l":2,"a3g":60,"g1":"θ","g1f":0,"g1t":60},"viewbox":"86 88 828 684","band":{"want":"2つの正弦波の和の最大値と位相","ans":"ベクトル図の対角線。大きさは三平方、角度は辺の比、上向きなら進み","full":"sin の前の値を長さ、位相を向きにしてベクトル図に描く。平行四辺形の対角線が和。直角なら三平方の定理。上向きなら進み、下向きなら遅れ。"},"narr":{"start":{"co":1,"pg1d":0,"a3d":0,"g1d":0},"steps":[{"cap":null,"eqp":null,"vid":[16],"sents":[{"text":"2つの正弦波の和を求めます。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[16],"sents":[{"text":"$\\sin$ の前の値を長さ、位相を向きにします。$+\\dfrac{\\pi}{2}$ なら上向きです。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["A1","A2"]}]},{"cap":null,"eqp":null,"vid":[16],"sents":[{"text":"平行四辺形の対角線が、和のベクトルです。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":2,"move":"pg","emph":["Pg1","A3"]}]},{"cap":null,"eqp":null,"vid":[16],"sents":[{"text":"直角なので、三平方の定理で大きさを出します。角度は辺の比で読みます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":3,"move":"g","emph":["A3","G1"]}]},{"cap":null,"eqp":null,"vid":[15],"sents":[{"text":"〖上向きなら進み、下向きなら遅れ〗です。引き算は、引く方を逆向きにして足します。","at":{"道筋":1.0,"答え":1.0,"強調":1.0},"after":[],"route":4,"ans":true,"emph":["A3"]}]}],"groups":{"O":["po","po1t0","po1t1"],"Ref":["pref"],"O1":["po1t0","po1t1"],"Dg1":["pdg1"],"A1":["pa1","pa1:h","pa1t0","pa1t1","pa1t2"],"A2":["pa2","pa2:h","pa2t0","pa2t1","pa2t2"],"A3":["pa3","pa3:h","pa3t0","pa3t1","pa3t2"],"A4":["pa4","pa4:h","pa4t0","pa4t1","pa4t2"],"A5":["pa5","pa5:h","pa5t0","pa5t1","pa5t2"],"A6":["pa6","pa6:h","pa6t0","pa6t1","pa6t2"],"A7":["pa7","pa7:h","pa7t0","pa7t1","pa7t2"],"A8":["pa8","pa8:h","pa8t0","pa8t1","pa8t2"],"A9":["pa9","pa9:h","pa9t0","pa9t1","pa9t2"],"G1":["pg1","pg1a","pg1a:h","pg1t0","pg1t1"],"G2":["pg2","pg2a","pg2a:h","pg2t0","pg2t1"],"G3":["pg3","pg3a","pg3a:h","pg3t0","pg3t1"],"Rot":["prA","prAh","prAh:h","prB","prBh","prBh:h","pradvt0","pradvt1","prlagt0","prlagt1"],"Pg1":["ppg1","ppg2"],"C1":["pc1a","pc1b","pc1xt0","pc1xt1","pc1yt0","pc1yt1"],"Ax":["pax","pax:h","pay","pay:h","paxrt0","paxrt1","paxit0","paxit1"],"Tx1":["ptx1","ptx1t0","ptx1t1"],"D0":["pd0","pd0t0","pd0t1"],"D90":["pd90","pd90t0","pd90t1"],"D180":["pd180","pd180t0","pd180t1"],"Dm90":["pdm90","pdm90t0","pdm90t1"],"S1":["ps1t0","ps1t1"],"S2":["ps2t0","ps2t1"],"S3":["ps3t0","ps3t1"],"C2":["pc2a","pc2b","pc2xt0","pc2xt1","pc2yt0","pc2yt1"],"Ty1":["pty1","pty1t0","pty1t1"]},"moves":{"pg":{"to":{"pg1d":1,"a3d":1},"dur":0.8},"g":{"to":{"g1d":1},"dur":0.5}},"route":[]}},{"id":"t58s8x","scene":"t58s8x","kind":"u58s8pv","lab":{"ref":true,"a1":"{e}_1","a1dot":true,"a2":"{e}_2","a2dot":true,"a3":["{e}","2E"],"a3dot":true,"pg1ab":"a1,a2","a1l":1,"a1g":0,"a2l":1.732,"a2g":90,"a3l":2,"a3g":60,"g1":"60°","g1f":0,"g1t":60},"viewbox":"86 88 828 684","band":{"want":"$e_1 + e_2$ の最大値と位相","known":"$e_1 = E\\sin\\omega t,\\;\\; e_2 = \\sqrt{3}E\\sin\\left(\\omega t + \\dfrac{\\pi}{2}\\right)$","ans":"$2E$、$\\dfrac{\\pi}{3}$ 進み"},"narr":{"start":{"co":1,"pg1d":0,"a3d":0,"a3v":0,"g1d":0},"steps":[{"cap":null,"eqp":null,"vid":[16],"sents":[{"text":"求めるのは、$e_1 + e_2$ の最大値と位相です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[16],"sents":[{"text":"$e_1$ は右向きに $E$、$e_2$ は上向きに $\\sqrt{3}E$ です。","at":{"道筋":1.0,"強調":1.0,"動き":1.0},"after":[],"route":1,"emph":["A1","A2"],"move":"pg"}]},{"cap":null,"eqp":null,"vid":[16],"sents":[{"text":"","at":{"道筋":0.0,"式":0.0},"after":[],"route":2,"eq":[{"cont":false,"items":[["\\sqrt{E^2 + (\\sqrt{3}E)^2}"],["= 2E"]]}]},{"text":"1 : $\\sqrt{3}$ : 2 の直角三角形なので、〖角度は $\\dfrac{\\pi}{3}$〗です。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"v","emph":["G1","A3"]}]},{"cap":null,"eqp":null,"vid":[15],"sents":[{"text":"上向きなので進みです。","at":{"道筋":1.0,"答え":1.0,"強調":1.0},"after":[],"route":3,"ans":true,"emph":["A3"]}]}],"groups":{"O":["po","po1t0","po1t1"],"Ref":["pref"],"O1":["po1t0","po1t1"],"Dg1":["pdg1"],"A1":["pa1","pa1:h","pa1t0","pa1t1","pa1t2"],"A2":["pa2","pa2:h","pa2t0","pa2t1","pa2t2"],"A3":["pa3","pa3:h","pa3t0","pa3t1","pa3t2"],"A4":["pa4","pa4:h","pa4t0","pa4t1","pa4t2"],"A5":["pa5","pa5:h","pa5t0","pa5t1","pa5t2"],"A6":["pa6","pa6:h","pa6t0","pa6t1","pa6t2"],"A7":["pa7","pa7:h","pa7t0","pa7t1","pa7t2"],"A8":["pa8","pa8:h","pa8t0","pa8t1","pa8t2"],"A9":["pa9","pa9:h","pa9t0","pa9t1","pa9t2"],"G1":["pg1","pg1a","pg1a:h","pg1t0","pg1t1"],"G2":["pg2","pg2a","pg2a:h","pg2t0","pg2t1"],"G3":["pg3","pg3a","pg3a:h","pg3t0","pg3t1"],"Rot":["prA","prAh","prAh:h","prB","prBh","prBh:h","pradvt0","pradvt1","prlagt0","prlagt1"],"Pg1":["ppg1","ppg2"],"C1":["pc1a","pc1b","pc1xt0","pc1xt1","pc1yt0","pc1yt1"],"Ax":["pax","pax:h","pay","pay:h","paxrt0","paxrt1","paxit0","paxit1"],"Tx1":["ptx1","ptx1t0","ptx1t1"],"D0":["pd0","pd0t0","pd0t1"],"D90":["pd90","pd90t0","pd90t1"],"D180":["pd180","pd180t0","pd180t1"],"Dm90":["pdm90","pdm90t0","pdm90t1"],"S1":["ps1t0","ps1t1"],"S2":["ps2t0","ps2t1"],"S3":["ps3t0","ps3t1"],"C2":["pc2a","pc2b","pc2xt0","pc2xt1","pc2yt0","pc2yt1"],"Ty1":["pty1","pty1t0","pty1t1"]},"moves":{"pg":{"to":{"pg1d":1,"a3d":1},"dur":0.8},"v":{"to":{"a3v":1,"g1d":1},"dur":0.5}},"route":[]}}],"secs":[{"ex":{"text":"図のように、抵抗 $R$ とコイルを直列につなぎ、実効値 $390\\,\\mathrm{V}$ の交流電源につなぐと、$30\\,\\mathrm{A}$ の電流が流れました。さらに $4\\,\\Omega$ の抵抗 $R_0$ を直列につなぐと、電流は $26\\,\\mathrm{A}$ になりました。抵抗 $R$ は何 Ω ですか。","fig":{"kind":"u58s1sr","L":{"src":"{V}=390 V","r":"{R}","l":"{X}_L","r0":"{R}_0=4 Ω","i":"{I}"},"P":{}},"ch":[{"t":"$13\\,\\Omega$","v":13,"why":"1つ目のインピーダンスで止めた（引き算で $X$ を消す）"},{"t":"$4\\,\\Omega$","v":4,"why":"足した抵抗 $R_0$ を答えた"},{"t":"$5\\,\\Omega$","v":5,"why":""},{"t":"$12\\,\\Omega$","v":12,"why":"$X_L$ を出した（求めるのは $R$）"}],"ans":2}},{"ex":{"text":"図のように、$6\\,\\Omega$ の抵抗とコンデンサを直列につなぎ、交流電源につなぐと、力率は $0.6$ でした。電源の電圧は変えずに、周波数を2倍にすると、力率はいくらになりますか。","fig":{"kind":"u58s2rc","L":{"src":"{V}","r":"{R}=6 Ω","c":"{X}_C","i":"{I}"},"P":{}},"ch":[{"t":"$0.6$","v":"0.60","why":"周波数で力率は変わらないとした（$X_C$ が変わる）"},{"t":"$0.35$","v":"0.35","why":"$X_C$ を2倍にした（$X_C$ は周波数に反比例）"},{"t":"$0.83$","v":"0.83","why":""},{"t":"$0.75$","v":"0.75","why":"$\\dfrac{R}{X_C}$ とした（力率は $\\dfrac{R}{Z}$）"}],"ans":2}},{"ex":{"text":"図のように、$10\\,\\Omega$ の抵抗 $R_1$ の先に、コンデンサ・コイル・$40\\,\\Omega$ の抵抗 $R_2$ の並列をつなぎ、実効値 $100\\,\\mathrm{V}$ の交流電源につなぎました。電源の周波数を、コンデンサとコイルが共振する値に合わせた時、電流は何 A ですか。","fig":{"kind":"u58s3pr","L":{"src":"{V}=100 V","r1":"{R}_1=10 Ω","c":"{C}","l":"{L}","r2":"{R}_2=40 Ω","i":"{I}"},"P":{}},"ch":[{"t":"$10\\,\\mathrm{A}$","v":10,"why":"$L$ と $C$ を導線と読んだ（並列共振では切れた線）"},{"t":"$2.5\\,\\mathrm{A}$","v":2.5,"why":"$R_2$ だけで割った（$R_1$ も直列に残る）"},{"t":"$2\\,\\mathrm{A}$","v":2,"why":""},{"t":"$12.5\\,\\mathrm{A}$","v":12.5,"why":"$R_1$ と $R_2$ を並列にした"}],"ans":2}},{"ex":{"text":"実効値 $180\\,\\mathrm{V}$ の交流電源に、力率 $0.6$（遅れ）の負荷をつなぐと、$20\\,\\mathrm{A}$ の電流が流れました。この負荷と並列に抵抗 $R$ をつなぐと、電源の電流は $34\\,\\mathrm{A}$ になりました。$R$ は何 Ω ですか。","fig":{"kind":"u58s4ph","L":{"ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":"{I}\\cos θ","a2l":3,"a2g":0,"a2y":-0.04,"a5":"{I}_R","a5o":"a2","a5l":3,"a5g":0,"a5y":-0.04,"a4":"{I}\\sin θ","a4o":"a2","a4l":4,"a4g":-90,"a3":"{I}=20 A","a3dot":true,"a3l":5,"a3g":-53.13,"g1":"θ","g1f":0,"g1t":-53.13},"P":{}},"ch":[{"t":"$12.9\\,\\Omega$","v":12.9,"why":"電流の大きさを数字のまま引いた（$34 - 20 = 14\\,\\mathrm{A}$）"},{"t":"$5.29\\,\\Omega$","v":5.29,"why":"電源の電流で割った（割るのは $I_R$）"},{"t":"$10\\,\\Omega$","v":10,"why":""},{"t":"$6\\,\\Omega$","v":6,"why":"負荷の同相の分を引き忘れた（$I_R = 30\\,\\mathrm{A}$ とした）"}],"ans":2}},{"ex":{"text":"図のように、$4\\,\\mathrm{mH}$ のコイル $L_1$ と、「$5\\,\\mathrm{mH}$ のコイル $L_2$ と $2\\,\\mu\\mathrm{F}$ のコンデンサの並列」を直列につなぎました。電流が最大になる角周波数は何 rad/s ですか。","fig":{"kind":"u58s5lc","L":{"src":"{V}","l1":"{L}_1=4 mH","l2":"{L}_2=5 mH","c":"{C}=2 μF","i":"{I}"},"P":{}},"ch":[{"t":"$1 \\times 10^4$","v":10000,"why":"並列共振の角周波数（その時は電流が流れない）"},{"t":"$7.45 \\times 10^3$","v":7454,"why":"$L_1 + L_2$ と $C$ の直列共振とした"},{"t":"$1.5 \\times 10^4$","v":15000,"why":""},{"t":"$1.12 \\times 10^4$","v":11180,"why":"$L_1$ と $C$ だけで共振の式に入れた"}],"ans":2}},{"ex":{"text":"図の単相3線で、$V_1 = V_2 = 100\\,\\mathrm{V}$（同じ向き・同じ位相）、上の負荷は $\\dot{Z}_1 = 3 + j4\\,\\Omega$、下の負荷は $\\dot{Z}_2 = 4 - j3\\,\\Omega$ です。b の線の電流の大きさはおよそ何 A ですか。","fig":{"kind":"u58s6w3","L":{"s1":"{V}_1=100 V","s2":"{V}_2=100 V","r1":"{R}_1=3 Ω","l1":"{X}_L=4 Ω","r2":"{R}_2=4 Ω","c2":"{X}_C=3 Ω","ia":"{I}_a","ib":"{I}_b","ic":"{I}_c"},"P":{}},"ch":[{"t":"$40\\,\\mathrm{A}$","v":"40","why":"大きさを数字のまま足した"},{"t":"$0\\,\\mathrm{A}$","v":"0","why":"大きさを数字のまま引いた（複素数で引く）"},{"t":"$28.3\\,\\mathrm{A}$","v":"28.3","why":""},{"t":"$20\\,\\mathrm{A}$","v":"20","why":"片方の枝の電流だけ"}],"ans":2}},{"ex":{"text":"図のように、$8\\,\\Omega$ の抵抗と $X_1 = 6\\,\\Omega$ のコンデンサの直列、$4\\,\\Omega$ の抵抗と $X_2 = 3\\,\\Omega$ のコンデンサの直列を並列につなぎ、交流電源につなぎました。$X_1$ のコンデンサの電圧は $12\\,\\mathrm{V}$ でした。回路全体の消費電力は何 W ですか。","fig":{"kind":"u58s7pw","L":{"src":"{E}","r1":"{R}_1=8 Ω","c1":"{X}_1=6 Ω","vc1":"{V}_C=12 V","r2":"{R}_2=4 Ω","c2":"{X}_2=3 Ω","i1":"{I}_1","i2":"{I}_2","i":"{I}"},"P":{}},"ch":[{"t":"$32\\,\\mathrm{W}$","v":32,"why":"枝1 の電力だけ（枝2 も足す）"},{"t":"$48\\,\\mathrm{W}$","v":48,"why":"枝2 の電流も $2\\,\\mathrm{A}$ とした（電源の電圧から出す）"},{"t":"$96\\,\\mathrm{W}$","v":96,"why":""},{"t":"$120\\,\\mathrm{W}$","v":120,"why":"電源の電圧と電流を掛けて足した（それは皮相電力）"}],"ans":2}},{"ex":{"text":"2つの電圧 $e_1 = E\\sin\\omega t$［V］と $e_2 = \\sqrt{3}E\\sin\\left(\\omega t + \\dfrac{\\pi}{2}\\right)$［V］があります。$e_1 + e_2$ の最大値と、$e_1$ に比べた位相はどれですか。","fig":{"kind":"u58s8pv","L":{"ref":true,"a1":"{e}_1","a1dot":true,"a2":"{e}_2","a2dot":true,"a3":null,"a3dot":true,"pg1ab":"a1,a2","a1l":1,"a1g":0,"a2l":1.732,"a2g":90},"P":{}},"ch":[{"t":"$(1 + \\sqrt{3})E$、位相は $e_1$ と同じ","v":"a","why":"大きさを数字のまま足した（向きが違うのでベクトルで足す）"},{"t":"$2E$、$\\dfrac{\\pi}{6}$ 進み","v":"b","why":"角度を逆の辺の比で読んだ"},{"t":"$2E$、$\\dfrac{\\pi}{3}$ 進み","v":"c","why":""},{"t":"$\\sqrt{3}E$、$\\dfrac{\\pi}{2}$ 進み","v":"d","why":"$e_2$ だけを見た（$e_1$ と合成する）"}],"ans":2}}],"past":[]}};
});
