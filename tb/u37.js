/* 単元37「三相のΔ-Y変換」（textbook/make_tb.py が作る。手で直さない） */
TB_REG(37, function(H){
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
    else if (it.t === "cap") d.text(it.id, it.x, it.y, it.s, {o: o});   // 並べた図の見出し（図1・図2。kit の side(..., cap=…)。2026-11-12）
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
// ---- 37-1 電源の変換 の図（※ textbook/gen/make_section.py が textbook/gen/data/u37_s1.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U37S1K = {
  two: {"vars":[],"items":[{"f":"ln","id":"lna","pts":[[430,260],[690,260]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"tat","k":"ta","bases":[[444,234,"start",[0,-1]]],"need":"ta","vis":[],"t":"F","x":436,"y":214,"anc":"start"},{"f":"c","id":"tra","cx":690,"cy":260,"r":6,"fill":"w","vis":[],"t":"F"},{"f":"ar","id":"iaa","x0":490,"y0":260,"x1":560,"y1":260,"w":4,"need":"ia","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iat","k":"ia","bases":[[525,290,"middle",[0,1]],[490,230,"start",[0,-1]]],"need":"ia","vis":[],"t":"F","x":525,"y":290,"anc":"middle"},{"f":"ln","id":"lnb","pts":[[430,460],[690,460]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"tbt","k":"tb","bases":[[444,434,"start",[0,-1]]],"need":"tb","vis":[],"t":"F","x":444,"y":374,"anc":"start"},{"f":"c","id":"trb","cx":690,"cy":460,"r":6,"fill":"w","vis":[],"t":"F"},{"f":"ar","id":"iab","x0":490,"y0":460,"x1":560,"y1":460,"w":4,"need":"ib","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ibt","k":"ib","bases":[[525,490,"middle",[0,1]],[490,430,"start",[0,-1]]],"need":"ib","vis":[],"t":"F","x":525,"y":490,"anc":"middle"},{"f":"ln","id":"lnc","pts":[[430,660],[690,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"tct","k":"tc","bases":[[444,634,"start",[0,-1]]],"need":"tc","vis":[],"t":"F","x":444,"y":574,"anc":"start"},{"f":"c","id":"trc","cx":690,"cy":660,"r":6,"fill":"w","vis":[],"t":"F"},{"f":"ar","id":"iac","x0":490,"y0":660,"x1":560,"y1":660,"w":4,"need":"ic","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ict","k":"ic","bases":[[525,690,"middle",[0,1]],[490,630,"start",[0,-1]]],"need":"ic","vis":[],"t":"F","x":525,"y":690,"anc":"middle"},{"f":"ln","id":"sya","pts":[[190,460],[430,260]],"w":3,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"syea","cx":286,"cy":380,"r":22,"fill":"w","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"syeas","pts":[[273,380],[274.62,376.94],[276.25,374.34],[277.88,372.61],[279.5,372],[281.12,372.61],[282.75,374.34],[284.38,376.94],[286,380],[287.62,383.06],[289.25,385.66],[290.88,387.39],[292.5,388],[294.12,387.39],[295.75,385.66],[297.38,383.06],[299,380]],"w":2,"noobs":1,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"syva","x0":221.98,"y0":381.28,"x1":298.8,"y1":317.26,"w":2,"need":"ea","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"eat","k":"ea","bases":[[234.79,318.54,"middle",[-25.61,-30.73]],[198.93,369.24,"end",[-45.61,-30.73]]],"vbases":{"Y":[[234.79,318.54,"middle",[-25.61,-30.73]],[198.93,369.24,"end",[-45.61,-30.73]]],"D":[[332.37,313.62,"middle",[0.26,-0.97]]],"V":[[332.37,313.62,"middle",[0.26,-0.97]]]},"need":"ea","sel":"kindS","var":{"Y":{"x":198.93,"y":213.04,"anc":"middle"},"D":{"x":395.75,"y":138.02,"anc":"middle"},"V":{"x":395.75,"y":138.02,"anc":"middle"}},"dflt":"Y","vis":[],"t":"F","x":234.79,"y":318.54,"anc":"middle"},{"f":"ar","id":"isaa","x0":367.6,"y0":312,"x1":410.8,"y1":276,"w":4,"need":"isa","sel":"kindS","var":{"Y":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"isat","k":"isa","bases":[[414.65,319.66,"start",[25.61,30.73]],[368.55,264.34,"end",[-25.61,-30.73]]],"need":"isa","vis":[],"t":"F","x":414.65,"y":319.66,"anc":"start"},{"f":"ln","id":"syb","pts":[[190,460],[430,460]],"w":3,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"syeb","cx":358,"cy":460,"r":22,"fill":"w","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"syebs","pts":[[345,460],[346.62,456.94],[348.25,454.34],[349.88,452.61],[351.5,452],[353.12,452.61],[354.75,454.34],[356.38,456.94],[358,460],[359.62,463.06],[361.25,465.66],[362.88,467.39],[364.5,468],[366.12,467.39],[367.75,465.66],[369.38,463.06],[371,460]],"w":2,"noobs":1,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"syvb","x0":308,"y0":500,"x1":408,"y1":500,"w":2,"need":"eb","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"ebt","k":"eb","bases":[[358,540,"middle",[0,40]],[418,538,"start",[0.3,1]],[298,524,"end",[-20,40]]],"vbases":{"Y":[[358,540,"middle",[0,40]],[418,538,"start",[0.3,1]],[298,524,"end",[-20,40]]],"D":[[332.37,606.38,"middle",[0.26,0.97]]],"V":[[332.37,606.38,"middle",[0.26,0.97]]]},"need":"eb","sel":"kindS","var":{"Y":{"x":490.79,"y":516.16,"anc":"start"},"D":{"x":363.29,"y":722.33,"anc":"middle"},"V":{"x":363.29,"y":722.33,"anc":"middle"}},"dflt":"Y","vis":[],"t":"F","x":358,"y":540,"anc":"middle"},{"f":"ar","id":"isab","x0":386.8,"y0":460,"x1":430,"y1":460,"w":4,"need":"isb","sel":"kindS","var":{"Y":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"isbt","k":"isb","bases":[[410.8,424,"middle",[0,-40]],[410.8,496,"middle",[0,40]]],"need":"isb","vis":[],"t":"F","x":410.8,"y":424,"anc":"middle"},{"f":"ln","id":"syc","pts":[[190,460],[430,660]],"w":3,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"syec","cx":286,"cy":540,"r":22,"fill":"w","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"syecs","pts":[[273,540],[274.62,536.94],[276.25,534.34],[277.88,532.61],[279.5,532],[281.12,532.61],[282.75,534.34],[284.38,536.94],[286,540],[287.62,543.06],[289.25,545.66],[290.88,547.39],[292.5,548],[294.12,547.39],[295.75,545.66],[297.38,543.06],[299,540]],"w":2,"noobs":1,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"syvc","x0":221.98,"y0":538.72,"x1":298.8,"y1":602.74,"w":2,"need":"ec","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"ect","k":"ec","bases":[[234.79,601.46,"middle",[-25.61,30.73]],[198.93,550.76,"end",[-45.61,30.73]]],"vbases":{"Y":[[234.79,601.46,"middle",[-25.61,30.73]],[198.93,550.76,"end",[-45.61,30.73]]],"D":[[192,460,"end",[-1,0]]],"V":[[192,460,"end",[-1,0]]]},"need":"ec","sel":"kindS","var":{"Y":{"x":198.93,"y":550.76,"anc":"end"},"D":{"x":172,"y":460,"anc":"end"},"V":{"x":172,"y":460,"anc":"end"}},"dflt":"Y","vis":[],"t":"F","x":234.79,"y":601.46,"anc":"middle"},{"f":"ar","id":"isac","x0":367.6,"y0":608,"x1":410.8,"y1":644,"w":4,"need":"isc","sel":"kindS","var":{"Y":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"isct","k":"isc","bases":[[414.65,600.34,"end",[25.61,-30.73]],[368.55,655.66,"start",[-25.61,30.73]]],"need":"isc","vis":[],"t":"F","x":414.65,"y":600.34,"anc":"end"},{"f":"c","id":"sn","cx":190,"cy":460,"r":6,"fill":"k","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sda","pts":[[400,460],[240,260]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"sdea","cx":320,"cy":360,"r":22,"fill":"w","sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdeas","pts":[[307,360],[308.62,356.94],[310.25,354.34],[311.88,352.61],[313.5,352],[315.12,352.61],[316.75,354.34],[318.38,356.94],[320,360],[321.62,363.06],[323.25,365.66],[324.88,367.39],[326.5,368],[328.12,367.39],[329.75,365.66],[331.38,363.06],[333,360]],"w":2,"noobs":1,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdb","pts":[[240,660],[400,460]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"sdeb","cx":320,"cy":560,"r":22,"fill":"w","sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdebs","pts":[[307,560],[308.62,556.94],[310.25,554.34],[311.88,552.61],[313.5,552],[315.12,552.61],[316.75,554.34],[318.38,556.94],[320,560],[321.62,563.06],[323.25,565.66],[324.88,567.39],[326.5,568],[328.12,567.39],[329.75,565.66],[331.38,563.06],[333,560]],"w":2,"noobs":1,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdc","pts":[[240,260],[240,660]],"w":3,"no":["ecx"],"sel":"kindS","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"sdec","cx":240,"cy":460,"r":22,"fill":"w","no":["ecx"],"sel":"kindS","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdecs","pts":[[227,460],[228.62,456.94],[230.25,454.34],[231.88,452.61],[233.5,452],[235.12,452.61],[236.75,454.34],[238.38,456.94],[240,460],[241.62,463.06],[243.25,465.66],[244.88,467.39],[246.5,468],[248.12,467.39],[249.75,465.66],[251.38,463.06],[253,460]],"w":2,"noobs":1,"no":["ecx"],"sel":"kindS","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdwa","pts":[[240,260],[430,260]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdwb","pts":[[400,460],[430,460]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdwc","pts":[[240,660],[430,660]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"vab","x0":620,"y0":450,"x1":620,"y1":270,"w":2,"need":"vab","vis":[],"t":"F"},{"f":"lb","id":"vabt","k":"vab","bases":[[604,390,"end",[-1,0]],[604,330,"end",[-1,0]],[636,390,"start",[1,0]],[604,360,"end",[-1,0]]],"need":"vab","vis":[],"t":"F","x":604,"y":390,"anc":"end"},{"f":"ar","id":"vbc","x0":620,"y0":650,"x1":620,"y1":470,"w":2,"need":"vbc","vis":[],"t":"F"},{"f":"lb","id":"vbct","k":"vbc","bases":[[604,590,"end",[-1,0]],[604,530,"end",[-1,0]],[636,590,"start",[1,0]],[604,560,"end",[-1,0]]],"need":"vbc","vis":[],"t":"F","x":604,"y":590,"anc":"end"},{"f":"ar","id":"vca","x0":660,"y0":270,"x1":670,"y1":650,"w":2,"need":"vca","vis":[],"t":"F"},{"f":"lb","id":"vcat","k":"vca","bases":[[686,590,"start",[1,0]],[686,360,"start",[1,0]]],"need":"vca","vis":[],"t":"F","x":686,"y":590,"anc":"start"},{"f":"ln","id":"qlna","pts":[[1150,260],[1410,260]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"qdtat","k":"dta","bases":[[1164,234,"start",[0,-1]]],"need":"dta","vis":[],"t":"F","x":1156,"y":214,"anc":"start"},{"f":"c","id":"qtra","cx":1410,"cy":260,"r":6,"fill":"w","vis":[],"t":"F"},{"f":"ar","id":"qiaa","x0":1210,"y0":260,"x1":1280,"y1":260,"w":4,"need":"dia","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"qdiat","k":"dia","bases":[[1245,290,"middle",[0,1]],[1210,230,"start",[0,-1]]],"need":"dia","vis":[],"t":"F","x":1245,"y":290,"anc":"middle"},{"f":"ln","id":"qlnb","pts":[[1150,460],[1410,460]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"qdtbt","k":"dtb","bases":[[1164,434,"start",[0,-1]]],"need":"dtb","vis":[],"t":"F","x":1164,"y":374,"anc":"start"},{"f":"c","id":"qtrb","cx":1410,"cy":460,"r":6,"fill":"w","vis":[],"t":"F"},{"f":"ar","id":"qiab","x0":1210,"y0":460,"x1":1280,"y1":460,"w":4,"need":"dib","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"qdibt","k":"dib","bases":[[1245,490,"middle",[0,1]],[1210,430,"start",[0,-1]]],"need":"dib","vis":[],"t":"F","x":1245,"y":490,"anc":"middle"},{"f":"ln","id":"qlnc","pts":[[1150,660],[1410,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"qdtct","k":"dtc","bases":[[1164,634,"start",[0,-1]]],"need":"dtc","vis":[],"t":"F","x":1164,"y":574,"anc":"start"},{"f":"c","id":"qtrc","cx":1410,"cy":660,"r":6,"fill":"w","vis":[],"t":"F"},{"f":"ar","id":"qiac","x0":1210,"y0":660,"x1":1280,"y1":660,"w":4,"need":"dic","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"qdict","k":"dic","bases":[[1245,690,"middle",[0,1]],[1210,630,"start",[0,-1]]],"need":"dic","vis":[],"t":"F","x":1245,"y":690,"anc":"middle"},{"f":"ln","id":"qsya","pts":[[910,460],[1150,260]],"w":3,"sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"qsyea","cx":1006,"cy":380,"r":22,"fill":"w","sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qsyeas","pts":[[993,380],[994.62,376.94],[996.25,374.34],[997.88,372.61],[999.5,372],[1001.12,372.61],[1002.75,374.34],[1004.38,376.94],[1006,380],[1007.62,383.06],[1009.25,385.66],[1010.88,387.39],[1012.5,388],[1014.12,387.39],[1015.75,385.66],[1017.38,383.06],[1019,380]],"w":2,"noobs":1,"sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ar","id":"qsyva","x0":941.98,"y0":381.28,"x1":1018.8,"y1":317.26,"w":2,"need":"dea","sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"lb","id":"qdeat","k":"dea","bases":[[954.79,318.54,"middle",[-25.61,-30.73]],[918.93,369.24,"end",[-45.61,-30.73]]],"vbases":{"Y":[[954.79,318.54,"middle",[-25.61,-30.73]],[918.93,369.24,"end",[-45.61,-30.73]]],"D":[[1052.37,313.62,"middle",[0.26,-0.97]]],"V":[[1052.37,313.62,"middle",[0.26,-0.97]]]},"need":"dea","sel":"dkindS","var":{"Y":{"x":897.94,"y":209.71,"anc":"middle"},"D":{"x":1100.29,"y":133.9,"anc":"middle"},"V":{"x":1100.29,"y":133.9,"anc":"middle"}},"dflt":"D","vis":[],"t":"F","x":954.79,"y":318.54,"anc":"middle"},{"f":"ar","id":"qisaa","x0":1087.6,"y0":312,"x1":1130.8,"y1":276,"w":4,"need":"disa","sel":"dkindS","var":{"Y":{}},"dflt":"D","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"qdisat","k":"disa","bases":[[1134.65,319.66,"start",[25.61,30.73]],[1088.55,264.34,"end",[-25.61,-30.73]]],"need":"disa","vis":[],"t":"F","x":1134.65,"y":319.66,"anc":"start"},{"f":"ln","id":"qsyb","pts":[[910,460],[1150,460]],"w":3,"sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"qsyeb","cx":1078,"cy":460,"r":22,"fill":"w","sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qsyebs","pts":[[1065,460],[1066.62,456.94],[1068.25,454.34],[1069.88,452.61],[1071.5,452],[1073.12,452.61],[1074.75,454.34],[1076.38,456.94],[1078,460],[1079.62,463.06],[1081.25,465.66],[1082.88,467.39],[1084.5,468],[1086.12,467.39],[1087.75,465.66],[1089.38,463.06],[1091,460]],"w":2,"noobs":1,"sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ar","id":"qsyvb","x0":1028,"y0":500,"x1":1128,"y1":500,"w":2,"need":"deb","sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"lb","id":"qdebt","k":"deb","bases":[[1078,540,"middle",[0,40]],[1138,538,"start",[0.3,1]],[1018,524,"end",[-20,40]]],"vbases":{"Y":[[1078,540,"middle",[0,40]],[1138,538,"start",[0.3,1]],[1018,524,"end",[-20,40]]],"D":[[1052.37,606.38,"middle",[0.26,0.97]]],"V":[[1052.37,606.38,"middle",[0.26,0.97]]]},"need":"deb","sel":"dkindS","var":{"Y":{"x":923.19,"y":543.68,"anc":"end"},"D":{"x":1083.29,"y":722.33,"anc":"middle"},"V":{"x":1083.29,"y":722.33,"anc":"middle"}},"dflt":"D","vis":[],"t":"F","x":1078,"y":540,"anc":"middle"},{"f":"ar","id":"qisab","x0":1106.8,"y0":460,"x1":1150,"y1":460,"w":4,"need":"disb","sel":"dkindS","var":{"Y":{}},"dflt":"D","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"qdisbt","k":"disb","bases":[[1130.8,424,"middle",[0,-40]],[1130.8,496,"middle",[0,40]]],"need":"disb","vis":[],"t":"F","x":1130.8,"y":424,"anc":"middle"},{"f":"ln","id":"qsyc","pts":[[910,460],[1150,660]],"w":3,"sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"qsyec","cx":1006,"cy":540,"r":22,"fill":"w","sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qsyecs","pts":[[993,540],[994.62,536.94],[996.25,534.34],[997.88,532.61],[999.5,532],[1001.12,532.61],[1002.75,534.34],[1004.38,536.94],[1006,540],[1007.62,543.06],[1009.25,545.66],[1010.88,547.39],[1012.5,548],[1014.12,547.39],[1015.75,545.66],[1017.38,543.06],[1019,540]],"w":2,"noobs":1,"sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ar","id":"qsyvc","x0":941.98,"y0":538.72,"x1":1018.8,"y1":602.74,"w":2,"need":"dec","sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"lb","id":"qdect","k":"dec","bases":[[954.79,601.46,"middle",[-25.61,30.73]],[918.93,550.76,"end",[-45.61,30.73]]],"vbases":{"Y":[[954.79,601.46,"middle",[-25.61,30.73]],[918.93,550.76,"end",[-45.61,30.73]]],"D":[[912,460,"end",[-1,0]]],"V":[[912,460,"end",[-1,0]]]},"need":"dec","sel":"dkindS","var":{"Y":{"x":872.84,"y":637.31,"anc":"middle"},"D":{"x":892,"y":460,"anc":"end"},"V":{"x":892,"y":460,"anc":"end"}},"dflt":"D","vis":[],"t":"F","x":954.79,"y":601.46,"anc":"middle"},{"f":"ar","id":"qisac","x0":1087.6,"y0":608,"x1":1130.8,"y1":644,"w":4,"need":"disc","sel":"dkindS","var":{"Y":{}},"dflt":"D","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"qdisct","k":"disc","bases":[[1134.65,600.34,"end",[25.61,-30.73]],[1088.55,655.66,"start",[-25.61,30.73]]],"need":"disc","vis":[],"t":"F","x":1134.65,"y":600.34,"anc":"end"},{"f":"c","id":"qsn","cx":910,"cy":460,"r":6,"fill":"k","sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qsda","pts":[[1120,460],[960,260]],"w":3,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"qsdea","cx":1040,"cy":360,"r":22,"fill":"w","sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qsdeas","pts":[[1027,360],[1028.62,356.94],[1030.25,354.34],[1031.88,352.61],[1033.5,352],[1035.12,352.61],[1036.75,354.34],[1038.38,356.94],[1040,360],[1041.62,363.06],[1043.25,365.66],[1044.88,367.39],[1046.5,368],[1048.12,367.39],[1049.75,365.66],[1051.38,363.06],[1053,360]],"w":2,"noobs":1,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qsdb","pts":[[960,660],[1120,460]],"w":3,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"qsdeb","cx":1040,"cy":560,"r":22,"fill":"w","sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qsdebs","pts":[[1027,560],[1028.62,556.94],[1030.25,554.34],[1031.88,552.61],[1033.5,552],[1035.12,552.61],[1036.75,554.34],[1038.38,556.94],[1040,560],[1041.62,563.06],[1043.25,565.66],[1044.88,567.39],[1046.5,568],[1048.12,567.39],[1049.75,565.66],[1051.38,563.06],[1053,560]],"w":2,"noobs":1,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qsdc","pts":[[960,260],[960,660]],"w":3,"no":["ecx"],"sel":"dkindS","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"qsdec","cx":960,"cy":460,"r":22,"fill":"w","no":["ecx"],"sel":"dkindS","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qsdecs","pts":[[947,460],[948.62,456.94],[950.25,454.34],[951.88,452.61],[953.5,452],[955.12,452.61],[956.75,454.34],[958.38,456.94],[960,460],[961.62,463.06],[963.25,465.66],[964.88,467.39],[966.5,468],[968.12,467.39],[969.75,465.66],[971.38,463.06],[973,460]],"w":2,"noobs":1,"no":["ecx"],"sel":"dkindS","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qsdwa","pts":[[960,260],[1150,260]],"w":3,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qsdwb","pts":[[1120,460],[1150,460]],"w":3,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qsdwc","pts":[[960,660],[1150,660]],"w":3,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ar","id":"qvab","x0":1340,"y0":450,"x1":1340,"y1":270,"w":2,"need":"dvab","vis":[],"t":"F"},{"f":"lb","id":"qdvabt","k":"dvab","bases":[[1324,390,"end",[-1,0]],[1324,330,"end",[-1,0]],[1356,390,"start",[1,0]],[1324,360,"end",[-1,0]]],"need":"dvab","vis":[],"t":"F","x":1324,"y":390,"anc":"end"},{"f":"ar","id":"qvbc","x0":1340,"y0":650,"x1":1340,"y1":470,"w":2,"need":"dvbc","vis":[],"t":"F"},{"f":"lb","id":"qdvbct","k":"dvbc","bases":[[1324,590,"end",[-1,0]],[1324,530,"end",[-1,0]],[1356,590,"start",[1,0]],[1324,560,"end",[-1,0]]],"need":"dvbc","vis":[],"t":"F","x":1324,"y":590,"anc":"end"},{"f":"ar","id":"qvca","x0":1380,"y0":270,"x1":1390,"y1":650,"w":2,"need":"dvca","vis":[],"t":"F"},{"f":"lb","id":"qdvcat","k":"dvca","bases":[[1406,590,"start",[1,0]],[1406,360,"start",[1,0]]],"need":"dvca","vis":[],"t":"F","x":1406,"y":590,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]},
  pv: {"vars":[],"items":[{"f":"ln","id":"frm","pts":[[100,100],[900,100],[900,760],[100,760]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"ph","sfx":"","Ox":300,"Oy":430,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]},
  esw: {"vars":[["a","t",0],["a","t",1]],"items":[{"f":"ln","id":"lna","pts":[[430,260],[690,260]],"w":3,"vis":[1],"t":"F"},{"f":"lb","id":"tat","k":"ta","bases":[[444,234,"start",[0,-1]]],"need":"ta","vis":[1],"t":"F","x":436,"y":214,"anc":"start"},{"f":"c","id":"tra","cx":690,"cy":260,"r":6,"fill":"w","vis":[1],"t":"F"},{"f":"ar","id":"iaa","x0":490,"y0":260,"x1":560,"y1":260,"w":4,"need":"ia","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"iat","k":"ia","bases":[[525,290,"middle",[0,1]],[490,230,"start",[0,-1]]],"need":"ia","vis":[1],"t":"F","x":525,"y":290,"anc":"middle"},{"f":"ln","id":"lnb","pts":[[430,460],[690,460]],"w":3,"vis":[1],"t":"F"},{"f":"lb","id":"tbt","k":"tb","bases":[[444,434,"start",[0,-1]]],"need":"tb","vis":[1],"t":"F","x":444,"y":374,"anc":"start"},{"f":"c","id":"trb","cx":690,"cy":460,"r":6,"fill":"w","vis":[1],"t":"F"},{"f":"ar","id":"iab","x0":490,"y0":460,"x1":560,"y1":460,"w":4,"need":"ib","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"ibt","k":"ib","bases":[[525,490,"middle",[0,1]],[490,430,"start",[0,-1]]],"need":"ib","vis":[1],"t":"F","x":525,"y":490,"anc":"middle"},{"f":"ln","id":"lnc","pts":[[430,660],[690,660]],"w":3,"vis":[1],"t":"F"},{"f":"lb","id":"tct","k":"tc","bases":[[444,634,"start",[0,-1]]],"need":"tc","vis":[1],"t":"F","x":444,"y":574,"anc":"start"},{"f":"c","id":"trc","cx":690,"cy":660,"r":6,"fill":"w","vis":[1],"t":"F"},{"f":"ar","id":"iac","x0":490,"y0":660,"x1":560,"y1":660,"w":4,"need":"ic","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"ict","k":"ic","bases":[[525,690,"middle",[0,1]],[490,630,"start",[0,-1]]],"need":"ic","vis":[1],"t":"F","x":525,"y":690,"anc":"middle"},{"f":"ln","id":"sya","pts":[[190,460],[430,260]],"w":3,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"c","id":"syea","cx":286,"cy":380,"r":22,"fill":"w","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ln","id":"syeas","pts":[[273,380],[274.62,376.94],[276.25,374.34],[277.88,372.61],[279.5,372],[281.12,372.61],[282.75,374.34],[284.38,376.94],[286,380],[287.62,383.06],[289.25,385.66],[290.88,387.39],[292.5,388],[294.12,387.39],[295.75,385.66],[297.38,383.06],[299,380]],"w":2,"noobs":1,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ar","id":"syva","x0":221.98,"y0":381.28,"x1":298.8,"y1":317.26,"w":2,"need":"ea","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"lb","id":"eat","k":"ea","bases":[[234.79,318.54,"middle",[-25.61,-30.73]],[198.93,369.24,"end",[-45.61,-30.73]]],"vbases":{"Y":[[234.79,318.54,"middle",[-25.61,-30.73]],[198.93,369.24,"end",[-45.61,-30.73]]],"D":[[332.37,313.62,"middle",[0.26,-0.97]]],"V":[[332.37,313.62,"middle",[0.26,-0.97]]]},"need":"ea","sel":"kindS","var":{"Y":{"x":198.93,"y":213.04,"anc":"middle"},"D":{"x":395.75,"y":138.02,"anc":"middle"},"V":{"x":395.75,"y":138.02,"anc":"middle"}},"dflt":"Y","vis":[1],"t":"F","x":234.79,"y":318.54,"anc":"middle"},{"f":"ar","id":"isaa","x0":367.6,"y0":312,"x1":410.8,"y1":276,"w":4,"need":"isa","sel":"kindS","var":{"Y":{}},"dflt":"Y","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"isat","k":"isa","bases":[[414.65,319.66,"start",[25.61,30.73]],[368.55,264.34,"end",[-25.61,-30.73]]],"need":"isa","vis":[1],"t":"F","x":414.65,"y":319.66,"anc":"start"},{"f":"ln","id":"syb","pts":[[190,460],[430,460]],"w":3,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"c","id":"syeb","cx":358,"cy":460,"r":22,"fill":"w","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ln","id":"syebs","pts":[[345,460],[346.62,456.94],[348.25,454.34],[349.88,452.61],[351.5,452],[353.12,452.61],[354.75,454.34],[356.38,456.94],[358,460],[359.62,463.06],[361.25,465.66],[362.88,467.39],[364.5,468],[366.12,467.39],[367.75,465.66],[369.38,463.06],[371,460]],"w":2,"noobs":1,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ar","id":"syvb","x0":308,"y0":500,"x1":408,"y1":500,"w":2,"need":"eb","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"lb","id":"ebt","k":"eb","bases":[[358,540,"middle",[0,40]],[418,538,"start",[0.3,1]],[298,524,"end",[-20,40]]],"vbases":{"Y":[[358,540,"middle",[0,40]],[418,538,"start",[0.3,1]],[298,524,"end",[-20,40]]],"D":[[332.37,606.38,"middle",[0.26,0.97]]],"V":[[332.37,606.38,"middle",[0.26,0.97]]]},"need":"eb","sel":"kindS","var":{"Y":{"x":490.79,"y":516.16,"anc":"start"},"D":{"x":363.29,"y":722.33,"anc":"middle"},"V":{"x":363.29,"y":722.33,"anc":"middle"}},"dflt":"Y","vis":[1],"t":"F","x":358,"y":540,"anc":"middle"},{"f":"ar","id":"isab","x0":386.8,"y0":460,"x1":430,"y1":460,"w":4,"need":"isb","sel":"kindS","var":{"Y":{}},"dflt":"Y","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"isbt","k":"isb","bases":[[410.8,424,"middle",[0,-40]],[410.8,496,"middle",[0,40]]],"need":"isb","vis":[1],"t":"F","x":410.8,"y":424,"anc":"middle"},{"f":"ln","id":"syc","pts":[[190,460],[430,660]],"w":3,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"c","id":"syec","cx":286,"cy":540,"r":22,"fill":"w","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ln","id":"syecs","pts":[[273,540],[274.62,536.94],[276.25,534.34],[277.88,532.61],[279.5,532],[281.12,532.61],[282.75,534.34],[284.38,536.94],[286,540],[287.62,543.06],[289.25,545.66],[290.88,547.39],[292.5,548],[294.12,547.39],[295.75,545.66],[297.38,543.06],[299,540]],"w":2,"noobs":1,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ar","id":"syvc","x0":221.98,"y0":538.72,"x1":298.8,"y1":602.74,"w":2,"need":"ec","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"lb","id":"ect","k":"ec","bases":[[234.79,601.46,"middle",[-25.61,30.73]],[198.93,550.76,"end",[-45.61,30.73]]],"vbases":{"Y":[[234.79,601.46,"middle",[-25.61,30.73]],[198.93,550.76,"end",[-45.61,30.73]]],"D":[[192,460,"end",[-1,0]]],"V":[[192,460,"end",[-1,0]]]},"need":"ec","sel":"kindS","var":{"Y":{"x":198.93,"y":550.76,"anc":"end"},"D":{"x":172,"y":460,"anc":"end"},"V":{"x":172,"y":460,"anc":"end"}},"dflt":"Y","vis":[1],"t":"F","x":234.79,"y":601.46,"anc":"middle"},{"f":"ar","id":"isac","x0":367.6,"y0":608,"x1":410.8,"y1":644,"w":4,"need":"isc","sel":"kindS","var":{"Y":{}},"dflt":"Y","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"isct","k":"isc","bases":[[414.65,600.34,"end",[25.61,-30.73]],[368.55,655.66,"start",[-25.61,30.73]]],"need":"isc","vis":[1],"t":"F","x":414.65,"y":600.34,"anc":"end"},{"f":"c","id":"sn","cx":190,"cy":460,"r":6,"fill":"k","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ln","id":"sda","pts":[[400,460],[240,260]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"c","id":"sdea","cx":320,"cy":360,"r":22,"fill":"w","sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ln","id":"sdeas","pts":[[307,360],[308.62,356.94],[310.25,354.34],[311.88,352.61],[313.5,352],[315.12,352.61],[316.75,354.34],[318.38,356.94],[320,360],[321.62,363.06],[323.25,365.66],[324.88,367.39],[326.5,368],[328.12,367.39],[329.75,365.66],[331.38,363.06],[333,360]],"w":2,"noobs":1,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ln","id":"sdb","pts":[[240,660],[400,460]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"c","id":"sdeb","cx":320,"cy":560,"r":22,"fill":"w","sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ln","id":"sdebs","pts":[[307,560],[308.62,556.94],[310.25,554.34],[311.88,552.61],[313.5,552],[315.12,552.61],[316.75,554.34],[318.38,556.94],[320,560],[321.62,563.06],[323.25,565.66],[324.88,567.39],[326.5,568],[328.12,567.39],[329.75,565.66],[331.38,563.06],[333,560]],"w":2,"noobs":1,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ln","id":"sdc","pts":[[240,260],[240,660]],"w":3,"no":["ecx"],"sel":"kindS","var":{"D":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"c","id":"sdec","cx":240,"cy":460,"r":22,"fill":"w","no":["ecx"],"sel":"kindS","var":{"D":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ln","id":"sdecs","pts":[[227,460],[228.62,456.94],[230.25,454.34],[231.88,452.61],[233.5,452],[235.12,452.61],[236.75,454.34],[238.38,456.94],[240,460],[241.62,463.06],[243.25,465.66],[244.88,467.39],[246.5,468],[248.12,467.39],[249.75,465.66],[251.38,463.06],[253,460]],"w":2,"noobs":1,"no":["ecx"],"sel":"kindS","var":{"D":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ln","id":"sdwa","pts":[[240,260],[430,260]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ln","id":"sdwb","pts":[[400,460],[430,460]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ln","id":"sdwc","pts":[[240,660],[430,660]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[1],"t":"F"},{"f":"ar","id":"vab","x0":620,"y0":450,"x1":620,"y1":270,"w":2,"need":"vab","vis":[1],"t":"F"},{"f":"lb","id":"vabt","k":"vab","bases":[[604,390,"end",[-1,0]],[604,330,"end",[-1,0]],[636,390,"start",[1,0]],[604,360,"end",[-1,0]]],"need":"vab","vis":[1],"t":"F","x":604,"y":390,"anc":"end"},{"f":"ar","id":"vbc","x0":620,"y0":650,"x1":620,"y1":470,"w":2,"need":"vbc","vis":[1],"t":"F"},{"f":"lb","id":"vbct","k":"vbc","bases":[[604,590,"end",[-1,0]],[604,530,"end",[-1,0]],[636,590,"start",[1,0]],[604,560,"end",[-1,0]]],"need":"vbc","vis":[1],"t":"F","x":604,"y":590,"anc":"end"},{"f":"ar","id":"vca","x0":660,"y0":270,"x1":670,"y1":650,"w":2,"need":"vca","vis":[1],"t":"F"},{"f":"lb","id":"vcat","k":"vca","bases":[[686,590,"start",[1,0]],[686,360,"start",[1,0]]],"need":"vca","vis":[1],"t":"F","x":686,"y":590,"anc":"start"},{"f":"ln","id":"qlna","pts":[[1150,260],[1410,260]],"w":3,"vis":[1],"t":"F"},{"f":"lb","id":"qdtat","k":"dta","bases":[[1164,234,"start",[0,-1]]],"need":"dta","vis":[1],"t":"F","x":1156,"y":214,"anc":"start"},{"f":"c","id":"qtra","cx":1410,"cy":260,"r":6,"fill":"w","vis":[1],"t":"F"},{"f":"ar","id":"qiaa","x0":1210,"y0":260,"x1":1280,"y1":260,"w":4,"need":"dia","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"qdiat","k":"dia","bases":[[1245,290,"middle",[0,1]],[1210,230,"start",[0,-1]]],"need":"dia","vis":[1],"t":"F","x":1245,"y":290,"anc":"middle"},{"f":"ln","id":"qlnb","pts":[[1150,460],[1410,460]],"w":3,"vis":[1],"t":"F"},{"f":"lb","id":"qdtbt","k":"dtb","bases":[[1164,434,"start",[0,-1]]],"need":"dtb","vis":[1],"t":"F","x":1164,"y":374,"anc":"start"},{"f":"c","id":"qtrb","cx":1410,"cy":460,"r":6,"fill":"w","vis":[1],"t":"F"},{"f":"ar","id":"qiab","x0":1210,"y0":460,"x1":1280,"y1":460,"w":4,"need":"dib","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"qdibt","k":"dib","bases":[[1245,490,"middle",[0,1]],[1210,430,"start",[0,-1]]],"need":"dib","vis":[1],"t":"F","x":1245,"y":490,"anc":"middle"},{"f":"ln","id":"qlnc","pts":[[1150,660],[1410,660]],"w":3,"vis":[1],"t":"F"},{"f":"lb","id":"qdtct","k":"dtc","bases":[[1164,634,"start",[0,-1]]],"need":"dtc","vis":[1],"t":"F","x":1164,"y":574,"anc":"start"},{"f":"c","id":"qtrc","cx":1410,"cy":660,"r":6,"fill":"w","vis":[1],"t":"F"},{"f":"ar","id":"qiac","x0":1210,"y0":660,"x1":1280,"y1":660,"w":4,"need":"dic","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"qdict","k":"dic","bases":[[1245,690,"middle",[0,1]],[1210,630,"start",[0,-1]]],"need":"dic","vis":[1],"t":"F","x":1245,"y":690,"anc":"middle"},{"f":"ln","id":"qsya","pts":[[910,460],[1150,260]],"w":3,"sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"c","id":"qsyea","cx":1006,"cy":380,"r":22,"fill":"w","sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"qsyeas","pts":[[993,380],[994.62,376.94],[996.25,374.34],[997.88,372.61],[999.5,372],[1001.12,372.61],[1002.75,374.34],[1004.38,376.94],[1006,380],[1007.62,383.06],[1009.25,385.66],[1010.88,387.39],[1012.5,388],[1014.12,387.39],[1015.75,385.66],[1017.38,383.06],[1019,380]],"w":2,"noobs":1,"sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ar","id":"qsyva","x0":941.98,"y0":381.28,"x1":1018.8,"y1":317.26,"w":2,"need":"dea","sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"lb","id":"qdeat","k":"dea","bases":[[954.79,318.54,"middle",[-25.61,-30.73]],[918.93,369.24,"end",[-45.61,-30.73]]],"vbases":{"Y":[[954.79,318.54,"middle",[-25.61,-30.73]],[918.93,369.24,"end",[-45.61,-30.73]]],"D":[[1052.37,313.62,"middle",[0.26,-0.97]]],"V":[[1052.37,313.62,"middle",[0.26,-0.97]]]},"need":"dea","sel":"dkindS","var":{"Y":{"x":897.94,"y":209.71,"anc":"middle"},"D":{"x":1100.29,"y":133.9,"anc":"middle"},"V":{"x":1100.29,"y":133.9,"anc":"middle"}},"dflt":"D","vis":[1],"t":"F","x":954.79,"y":318.54,"anc":"middle"},{"f":"ar","id":"qisaa","x0":1087.6,"y0":312,"x1":1130.8,"y1":276,"w":4,"need":"disa","sel":"dkindS","var":{"Y":{}},"dflt":"D","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"qdisat","k":"disa","bases":[[1134.65,319.66,"start",[25.61,30.73]],[1088.55,264.34,"end",[-25.61,-30.73]]],"need":"disa","vis":[1],"t":"F","x":1134.65,"y":319.66,"anc":"start"},{"f":"ln","id":"qsyb","pts":[[910,460],[1150,460]],"w":3,"sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"c","id":"qsyeb","cx":1078,"cy":460,"r":22,"fill":"w","sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"qsyebs","pts":[[1065,460],[1066.62,456.94],[1068.25,454.34],[1069.88,452.61],[1071.5,452],[1073.12,452.61],[1074.75,454.34],[1076.38,456.94],[1078,460],[1079.62,463.06],[1081.25,465.66],[1082.88,467.39],[1084.5,468],[1086.12,467.39],[1087.75,465.66],[1089.38,463.06],[1091,460]],"w":2,"noobs":1,"sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ar","id":"qsyvb","x0":1028,"y0":500,"x1":1128,"y1":500,"w":2,"need":"deb","sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"lb","id":"qdebt","k":"deb","bases":[[1078,540,"middle",[0,40]],[1138,538,"start",[0.3,1]],[1018,524,"end",[-20,40]]],"vbases":{"Y":[[1078,540,"middle",[0,40]],[1138,538,"start",[0.3,1]],[1018,524,"end",[-20,40]]],"D":[[1052.37,606.38,"middle",[0.26,0.97]]],"V":[[1052.37,606.38,"middle",[0.26,0.97]]]},"need":"deb","sel":"dkindS","var":{"Y":{"x":923.19,"y":543.68,"anc":"end"},"D":{"x":1083.29,"y":722.33,"anc":"middle"},"V":{"x":1083.29,"y":722.33,"anc":"middle"}},"dflt":"D","vis":[1],"t":"F","x":1078,"y":540,"anc":"middle"},{"f":"ar","id":"qisab","x0":1106.8,"y0":460,"x1":1150,"y1":460,"w":4,"need":"disb","sel":"dkindS","var":{"Y":{}},"dflt":"D","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"qdisbt","k":"disb","bases":[[1130.8,424,"middle",[0,-40]],[1130.8,496,"middle",[0,40]]],"need":"disb","vis":[1],"t":"F","x":1130.8,"y":424,"anc":"middle"},{"f":"ln","id":"qsyc","pts":[[910,460],[1150,660]],"w":3,"sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"c","id":"qsyec","cx":1006,"cy":540,"r":22,"fill":"w","sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"qsyecs","pts":[[993,540],[994.62,536.94],[996.25,534.34],[997.88,532.61],[999.5,532],[1001.12,532.61],[1002.75,534.34],[1004.38,536.94],[1006,540],[1007.62,543.06],[1009.25,545.66],[1010.88,547.39],[1012.5,548],[1014.12,547.39],[1015.75,545.66],[1017.38,543.06],[1019,540]],"w":2,"noobs":1,"sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ar","id":"qsyvc","x0":941.98,"y0":538.72,"x1":1018.8,"y1":602.74,"w":2,"need":"dec","sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"lb","id":"qdect","k":"dec","bases":[[954.79,601.46,"middle",[-25.61,30.73]],[918.93,550.76,"end",[-45.61,30.73]]],"vbases":{"Y":[[954.79,601.46,"middle",[-25.61,30.73]],[918.93,550.76,"end",[-45.61,30.73]]],"D":[[912,460,"end",[-1,0]]],"V":[[912,460,"end",[-1,0]]]},"need":"dec","sel":"dkindS","var":{"Y":{"x":872.84,"y":637.31,"anc":"middle"},"D":{"x":892,"y":460,"anc":"end"},"V":{"x":892,"y":460,"anc":"end"}},"dflt":"D","vis":[1],"t":"F","x":954.79,"y":601.46,"anc":"middle"},{"f":"ar","id":"qisac","x0":1087.6,"y0":608,"x1":1130.8,"y1":644,"w":4,"need":"disc","sel":"dkindS","var":{"Y":{}},"dflt":"D","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"qdisct","k":"disc","bases":[[1134.65,600.34,"end",[25.61,-30.73]],[1088.55,655.66,"start",[-25.61,30.73]]],"need":"disc","vis":[1],"t":"F","x":1134.65,"y":600.34,"anc":"end"},{"f":"c","id":"qsn","cx":910,"cy":460,"r":6,"fill":"k","sel":"dkindS","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"qsda","pts":[[1120,460],[960,260]],"w":3,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"c","id":"qsdea","cx":1040,"cy":360,"r":22,"fill":"w","sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"qsdeas","pts":[[1027,360],[1028.62,356.94],[1030.25,354.34],[1031.88,352.61],[1033.5,352],[1035.12,352.61],[1036.75,354.34],[1038.38,356.94],[1040,360],[1041.62,363.06],[1043.25,365.66],[1044.88,367.39],[1046.5,368],[1048.12,367.39],[1049.75,365.66],[1051.38,363.06],[1053,360]],"w":2,"noobs":1,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"qsdb","pts":[[960,660],[1120,460]],"w":3,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"c","id":"qsdeb","cx":1040,"cy":560,"r":22,"fill":"w","sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"qsdebs","pts":[[1027,560],[1028.62,556.94],[1030.25,554.34],[1031.88,552.61],[1033.5,552],[1035.12,552.61],[1036.75,554.34],[1038.38,556.94],[1040,560],[1041.62,563.06],[1043.25,565.66],[1044.88,567.39],[1046.5,568],[1048.12,567.39],[1049.75,565.66],[1051.38,563.06],[1053,560]],"w":2,"noobs":1,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"qsdc","pts":[[960,260],[960,660]],"w":3,"no":["ecx"],"sel":"dkindS","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"c","id":"qsdec","cx":960,"cy":460,"r":22,"fill":"w","no":["ecx"],"sel":"dkindS","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"qsdecs","pts":[[947,460],[948.62,456.94],[950.25,454.34],[951.88,452.61],[953.5,452],[955.12,452.61],[956.75,454.34],[958.38,456.94],[960,460],[961.62,463.06],[963.25,465.66],[964.88,467.39],[966.5,468],[968.12,467.39],[969.75,465.66],[971.38,463.06],[973,460]],"w":2,"noobs":1,"no":["ecx"],"sel":"dkindS","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"qsdwa","pts":[[960,260],[1150,260]],"w":3,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"qsdwb","pts":[[1120,460],[1150,460]],"w":3,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"qsdwc","pts":[[960,660],[1150,660]],"w":3,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ar","id":"qvab","x0":1340,"y0":450,"x1":1340,"y1":270,"w":2,"need":"dvab","vis":[1],"t":"F"},{"f":"lb","id":"qdvabt","k":"dvab","bases":[[1324,390,"end",[-1,0]],[1324,330,"end",[-1,0]],[1356,390,"start",[1,0]],[1324,360,"end",[-1,0]]],"need":"dvab","vis":[1],"t":"F","x":1324,"y":390,"anc":"end"},{"f":"ar","id":"qvbc","x0":1340,"y0":650,"x1":1340,"y1":470,"w":2,"need":"dvbc","vis":[1],"t":"F"},{"f":"lb","id":"qdvbct","k":"dvbc","bases":[[1324,590,"end",[-1,0]],[1324,530,"end",[-1,0]],[1356,590,"start",[1,0]],[1324,560,"end",[-1,0]]],"need":"dvbc","vis":[1],"t":"F","x":1324,"y":590,"anc":"end"},{"f":"ar","id":"qvca","x0":1380,"y0":270,"x1":1390,"y1":650,"w":2,"need":"dvca","vis":[1],"t":"F"},{"f":"lb","id":"qdvcat","k":"dvca","bases":[[1406,590,"start",[1,0]],[1406,360,"start",[1,0]]],"need":"dvca","vis":[1],"t":"F","x":1406,"y":590,"anc":"start"},{"f":"ln","id":"frmx1","pts":[[100,100],[900,100],[900,760],[100,760]],"close":1,"noobs":1,"need":"__none__","vis":[2],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":300,"Oy":430,"S":400,"vis":[2],"df":{}}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU37s1two(d, p, L){ tbFig_Draw(d, p, L, U37S1K.two); }
function tbU37s1pv(d, p, L){ tbFig_Draw(d, p, L, U37S1K.pv); }
function tbU37s1esw(d, p, L){ tbFig_Draw(d, p, L, U37S1K.esw); }
// ---- 37-2 負荷の変換 の図（※ textbook/gen/make_section.py が textbook/gen/data/u37_s2.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U37S2K = {
  both: {"vars":[],"items":[{"t":"w","id":"u37s2bothL","pts":[[761,460],[761,385]],"vis":[],"dash":0},{"t":"w","id":"u37s2bothw2","pts":[[761,325],[761,250]],"vis":[],"dash":0},{"t":"w","id":"u37s2bothw3","pts":[[761,460],[671.63,514.4]],"vis":[],"dash":0},{"t":"w","id":"u37s2bothw4","pts":[[620.37,545.6],[531,600]],"vis":[],"dash":0},{"t":"w","id":"u37s2bothw5","pts":[[761,460],[850.37,514.4]],"vis":[],"dash":0},{"t":"w","id":"u37s2bothw6","pts":[[901.63,545.6],[991,600]],"vis":[],"dash":0},{"t":"w","id":"u37s2bothx1L","pts":[[539.5,1109],[739.5,1109]],"vis":[],"dash":0},{"t":"w","id":"u37s2bothx1w2","pts":[[799.5,1109],[999.5,1109]],"vis":[],"dash":0},{"t":"w","id":"u37s2bothx1w3","pts":[[999.5,1109],[900.98,959.07]],"vis":[],"dash":0},{"t":"w","id":"u37s2bothx1w4","pts":[[868.02,908.93],[769.5,759]],"vis":[],"dash":0},{"t":"w","id":"u37s2bothx1w5","pts":[[769.5,759],[670.98,908.93]],"vis":[],"dash":0},{"t":"w","id":"u37s2bothx1w6","pts":[[638.02,959.07],[539.5,1109]],"vis":[],"dash":0},{"t":"r","k":"ya","x":761,"y":355,"dir":"h","rot":-90,"vis":[],"lab":[809,355,"start"],"nrm":[1,0]},{"t":"r","k":"yc","x":646,"y":530,"dir":"h","rot":148.67,"vis":[],"lab":[686.55,590.48,"start"],"nrm":[0.52,0.85]},{"t":"r","k":"yb","x":876,"y":530,"dir":"h","rot":31.33,"vis":[],"lab":[853.12,466.03,"start"],"nrm":[-0.52,0.85]},{"t":"d","id":"u37s2botho","x":761,"y":460,"vis":[]},{"t":"T","k":"a","x":761,"y":250,"dir":"h","vis":[],"side":1,"vx":1,"lab":[777,250,"start"]},{"t":"T","k":"c","x":531,"y":600,"dir":"h","vis":[],"side":-1,"vx":1,"lab":[515,600,"end"]},{"t":"T","k":"b","x":991,"y":600,"dir":"h","vis":[],"side":1,"vx":1,"lab":[1007,600,"start"]},{"t":"r","k":"dbc","x":769.5,"y":1109,"dir":"h","rot":0,"vis":[],"lab":[769.5,1155.8,null],"nrm":[0,1],"n":"dbcx1"},{"t":"r","k":"dab","x":884.5,"y":934,"dir":"h","rot":-123.31,"vis":[],"lab":[924.61,911.59,"start"],"nrm":[0.84,-0.55],"n":"dabx1"},{"t":"r","k":"dca","x":654.5,"y":934,"dir":"h","rot":123.31,"vis":[],"lab":[614.39,911.59,"end"],"nrm":[-0.84,-0.55],"n":"dcax1"},{"t":"T","k":"a","x":769.5,"y":759,"dir":"h","vis":[],"side":1,"vx":1,"lab":[805.5,751,"start"],"n":"ax1"},{"t":"T","k":"c","x":539.5,"y":1109,"dir":"h","vis":[],"side":-1,"vx":1,"lab":[523.5,1109,"end"],"n":"cx1"},{"t":"T","k":"b","x":999.5,"y":1109,"dir":"h","vis":[],"side":1,"vx":1,"lab":[1015.5,1109,"start"],"n":"bx1"}],"flows":[{"c":[],"paths":[]},{"c":[],"paths":[]}],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU37s2both(d, p, L){ tbGen_Draw(d, p, L, U37S2K.both); }
// ---- 37-3 静電容量の時 の図（※ textbook/gen/make_section.py が textbook/gen/data/u37_s3.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U37S3K = {
  cc: {"vars":[],"items":[{"t":"w","id":"u37s3ccL","pts":[[761,460],[761,385]],"vis":[],"dash":0},{"t":"w","id":"u37s3ccw2","pts":[[761,325],[761,250]],"vis":[],"dash":0},{"t":"w","id":"u37s3ccw3","pts":[[761,460],[671.63,514.4]],"vis":[],"dash":0},{"t":"w","id":"u37s3ccw4","pts":[[620.37,545.6],[531,600]],"vis":[],"dash":0},{"t":"w","id":"u37s3ccw5","pts":[[761,460],[850.37,514.4]],"vis":[],"dash":0},{"t":"w","id":"u37s3ccw6","pts":[[901.63,545.6],[991,600]],"vis":[],"dash":0},{"t":"w","id":"u37s3ccx1L","pts":[[561.5,1109],[761.5,1109]],"vis":[],"dash":0},{"t":"w","id":"u37s3ccx1w2","pts":[[821.5,1109],[1021.5,1109]],"vis":[],"dash":0},{"t":"w","id":"u37s3ccx1w3","pts":[[1021.5,1109],[922.98,959.07]],"vis":[],"dash":0},{"t":"w","id":"u37s3ccx1w4","pts":[[890.02,908.93],[791.5,759]],"vis":[],"dash":0},{"t":"w","id":"u37s3ccx1w5","pts":[[791.5,759],[692.98,908.93]],"vis":[],"dash":0},{"t":"w","id":"u37s3ccx1w6","pts":[[660.02,959.07],[561.5,1109]],"vis":[],"dash":0},{"t":"cap","k":"ya","x":761,"y":355,"dir":"h","rot":-90,"vis":[],"lab":[809,355,"start"],"nrm":[1,0],"fh":1,"f":"cap","F":55.4},{"t":"cap","k":"yc","x":646,"y":530,"dir":"h","rot":148.67,"vis":[],"lab":[684.62,556.53,"start"],"nrm":[0.52,0.85],"fh":1,"f":"cap","F":55.4},{"t":"cap","k":"yb","x":876,"y":530,"dir":"h","rot":31.33,"vis":[],"lab":[882.09,590.77,"end"],"nrm":[-0.52,0.85],"fh":1,"f":"cap","F":55.4},{"t":"d","id":"u37s3cco","x":761,"y":460,"vis":[]},{"t":"T","k":"a","x":761,"y":250,"dir":"h","vis":[],"side":1,"vx":1,"lab":[777,250,"start"]},{"t":"T","k":"c","x":531,"y":600,"dir":"h","vis":[],"side":-1,"vx":1,"lab":[515,600,"end"]},{"t":"T","k":"b","x":991,"y":600,"dir":"h","vis":[],"side":1,"vx":1,"lab":[1007,600,"start"]},{"t":"cap","k":"dbc","x":791.5,"y":1109,"dir":"h","rot":0,"vis":[],"lab":[791.5,1161.8,null],"nrm":[0,1],"fh":1,"f":"cap","F":55.4,"n":"dbcx1"},{"t":"cap","k":"dab","x":906.5,"y":934,"dir":"h","rot":-123.31,"vis":[],"lab":[897.14,1003.21,"end"],"nrm":[0.84,-0.55],"fh":1,"f":"cap","F":55.4,"n":"dabx1"},{"t":"cap","k":"dca","x":676.5,"y":934,"dir":"h","rot":123.31,"vis":[],"lab":[636.39,911.59,"end"],"nrm":[-0.84,-0.55],"fh":1,"f":"cap","F":55.4,"n":"dcax1"},{"t":"T","k":"a","x":791.5,"y":759,"dir":"h","vis":[],"side":1,"vx":1,"lab":[827.5,751,"start"],"n":"ax1"},{"t":"T","k":"c","x":561.5,"y":1109,"dir":"h","vis":[],"side":-1,"vx":1,"lab":[545.5,1109,"end"],"n":"cx1"},{"t":"T","k":"b","x":1021.5,"y":1109,"dir":"h","vis":[],"side":1,"vx":1,"lab":[1037.5,1109,"start"],"n":"bx1"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU37s3cc(d, p, L){ tbFig_Draw(d, p, L, U37S3K.cc); }
// ---- 37-4 入れ子の負荷 の図（※ textbook/gen/make_section.py が textbook/gen/data/u37_s4.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U37S4K = {
  nest: {"vars":[],"items":[{"f":"ln","id":"lna","pts":[[430,260],[1000,260]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"tat","k":"ta","bases":[[444,234,"start",[0,-1]]],"need":"ta","vis":[],"t":"F","x":444,"y":228,"anc":"start"},{"f":"c","id":"tma","cx":430,"cy":260,"r":6,"fill":"w","vis":[],"t":"F"},{"f":"ar","id":"iaa","x0":490,"y0":260,"x1":560,"y1":260,"w":4,"need":"ia","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iat","k":"ia","bases":[[525,290,"middle",[0,1]],[490,230,"start",[0,-1]]],"need":"ia","vis":[],"t":"F","x":525,"y":290,"anc":"middle"},{"f":"ln","id":"zla","pts":[[664,246],[716,246],[716,274],[664,274]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"zlat","k":"zla","bases":[[690,226,"middle",[0,-1]],[690,294,"middle",[0,1]]],"need":"zla","vis":[],"t":"F","x":690,"y":214,"anc":"middle"},{"f":"ln","id":"lnb","pts":[[430,460],[1000,460]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"tbt","k":"tb","bases":[[444,434,"start",[0,-1]]],"need":"tb","vis":[],"t":"F","x":444,"y":428,"anc":"start"},{"f":"c","id":"tmb","cx":430,"cy":460,"r":6,"fill":"w","vis":[],"t":"F"},{"f":"ar","id":"iab","x0":490,"y0":460,"x1":560,"y1":460,"w":4,"need":"ib","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ibt","k":"ib","bases":[[525,490,"middle",[0,1]],[490,430,"start",[0,-1]]],"need":"ib","vis":[],"t":"F","x":525,"y":490,"anc":"middle"},{"f":"ln","id":"zlb","pts":[[664,446],[716,446],[716,474],[664,474]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"zlbt","k":"zlb","bases":[[690,426,"middle",[0,-1]],[690,494,"middle",[0,1]]],"need":"zlb","vis":[],"t":"F","x":690,"y":414,"anc":"middle"},{"f":"ln","id":"lnc","pts":[[430,660],[1000,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"tct","k":"tc","bases":[[444,634,"start",[0,-1]]],"need":"tc","vis":[],"t":"F","x":444,"y":628,"anc":"start"},{"f":"c","id":"tmc","cx":430,"cy":660,"r":6,"fill":"w","vis":[],"t":"F"},{"f":"ar","id":"iac","x0":490,"y0":660,"x1":560,"y1":660,"w":4,"need":"ic","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ict","k":"ic","bases":[[525,690,"middle",[0,1]],[490,630,"start",[0,-1]]],"need":"ic","vis":[],"t":"F","x":525,"y":690,"anc":"middle"},{"f":"ln","id":"zlc","pts":[[664,646],[716,646],[716,674],[664,674]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"zlct","k":"zlc","bases":[[690,626,"middle",[0,-1]],[690,694,"middle",[0,1]]],"need":"zlc","vis":[],"t":"F","x":690,"y":614,"anc":"middle"},{"f":"ln","id":"lya","pts":[[1000,260],[1200,460]],"w":3,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"lyba","cx":1100,"cy":360,"r":1,"fill":"n","sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"lyza","pts":[[1091.51,331.72],[1128.28,368.49],[1108.49,388.28],[1071.72,351.51]],"w":3,"close":1,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"lb","id":"zat","k":"za","bases":[[1120,316,"start",[0.6,-0.8]],[1070,316,"end",[-0.6,-0.8]]],"vbases":{"Y":[[1120,316,"start",[0.6,-0.8]],[1070,316,"end",[-0.6,-0.8]]],"D":[[1050,320,"end",[-0.7,-0.7]],[1110,226,"middle",[0,-1]]]},"need":"za","sel":"kindL","var":{"Y":{"x":998,"y":220,"anc":"end"},"D":{"x":1110,"y":226,"anc":"middle"}},"dflt":"D","vis":[],"t":"F","x":1120,"y":316,"anc":"start"},{"f":"ln","id":"lyb","pts":[[1000,460],[1200,460]],"w":3,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"lybb","cx":1100,"cy":460,"r":1,"fill":"n","sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"lyzb","pts":[[1074,446],[1126,446],[1126,474],[1074,474]],"w":3,"close":1,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"lb","id":"zbt","k":"zb","bases":[[1100,416,"middle",[0,-1]],[1100,504,"middle",[0,1]]],"vbases":{"Y":[[1100,416,"middle",[0,-1]],[1100,504,"middle",[0,1]]],"D":[[1050,600,"end",[-0.7,0.7]],[1110,694,"middle",[0,1]]]},"need":"zb","sel":"kindL","var":{"Y":{"x":1092,"y":290,"anc":"middle"},"D":{"x":1031.62,"y":581.62,"anc":"end"}},"dflt":"D","vis":[],"t":"F","x":1100,"y":416,"anc":"middle"},{"f":"ln","id":"lyc","pts":[[1000,660],[1200,460]],"w":3,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"lybc","cx":1100,"cy":560,"r":1,"fill":"n","sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"lyzc","pts":[[1071.72,568.49],[1108.49,531.72],[1128.28,551.51],[1091.51,588.28]],"w":3,"close":1,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"lb","id":"zct","k":"zc","bases":[[1120,604,"start",[0.6,0.8]],[1070,604,"end",[-0.6,0.8]]],"vbases":{"Y":[[1120,604,"start",[0.6,0.8]],[1070,604,"end",[-0.6,0.8]]],"D":[[1224,460,"start",[1,0]]]},"need":"zc","sel":"kindL","var":{"Y":{"x":1188,"y":568,"anc":"start"},"D":{"x":1224,"y":460,"anc":"start"}},"dflt":"D","vis":[],"t":"F","x":1120,"y":604,"anc":"start"},{"f":"c","id":"ln2","cx":1200,"cy":460,"r":6,"fill":"k","sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"lda","pts":[[1180,260],[1000,460]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"ldza","pts":[[1117.8,350.04],[1083.01,388.69],[1062.2,369.96],[1096.99,331.31]],"w":3,"close":1,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ar","id":"ipha","x0":1071.86,"y0":418.47,"x1":1042.43,"y1":451.17,"w":4,"need":"iab","sel":"kindL","var":{"D":{}},"dflt":"D","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iabt","k":"iab","bases":[[1066.91,467.39,"middle",[0.29,0.96]],[1034.16,358.19,"middle",[-0.29,-0.96]]],"need":"iab","vis":[],"t":"F","x":1066.91,"y":467.39,"anc":"middle"},{"f":"ln","id":"ldb","pts":[[1000,460],[1180,660]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"ldzb","pts":[[1083.01,531.31],[1117.8,569.96],[1096.99,588.69],[1062.2,550.04]],"w":3,"close":1,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ar","id":"iphb","x0":1125.38,"y0":561,"x1":1154.81,"y1":593.7,"w":4,"need":"ibc","sel":"kindL","var":{"D":{}},"dflt":"D","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ibct","k":"ibc","bases":[[1149.87,544.78,"middle",[0.29,-0.96]],[1117.11,653.98,"middle",[-0.29,0.96]]],"need":"ibc","vis":[],"t":"F","x":1149.87,"y":544.78,"anc":"middle"},{"f":"ln","id":"ldc","pts":[[1180,660],[1180,260]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"ldzc","pts":[[1166,486],[1166,434],[1194,434],[1194,486]],"w":3,"close":1,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ar","id":"iphc","x0":1150,"y0":420,"x1":1150,"y1":376,"w":4,"need":"ica","sel":"kindL","var":{"D":{}},"dflt":"D","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"icat","k":"ica","bases":[[1116,398,"middle",[-1,0]],[1230,398,"middle",[1,0]]],"need":"ica","vis":[],"t":"F","x":1116,"y":398,"anc":"middle"},{"f":"ln","id":"ldwa","pts":[[1000,260],[1180,260]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"ldwc","pts":[[1000,660],[1180,660]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ar","id":"vab","x0":880,"y0":450,"x1":880,"y1":270,"w":2,"need":"vab","vis":[],"t":"F"},{"f":"lb","id":"vabt","k":"vab","bases":[[864,390,"end",[-1,0]],[864,330,"end",[-1,0]],[896,390,"start",[1,0]],[864,360,"end",[-1,0]]],"need":"vab","vis":[],"t":"F","x":864,"y":390,"anc":"end"},{"f":"ar","id":"vbc","x0":880,"y0":650,"x1":880,"y1":470,"w":2,"need":"vbc","vis":[],"t":"F"},{"f":"lb","id":"vbct","k":"vbc","bases":[[864,590,"end",[-1,0]],[864,530,"end",[-1,0]],[896,590,"start",[1,0]],[864,560,"end",[-1,0]]],"need":"vbc","vis":[],"t":"F","x":864,"y":590,"anc":"end"},{"f":"ar","id":"vca","x0":930,"y0":270,"x1":930,"y1":650,"w":2,"need":"vca","vis":[],"t":"F"},{"f":"lb","id":"vcat","k":"vca","bases":[[946,590,"start",[1,0]],[946,360,"start",[1,0]]],"need":"vca","vis":[],"t":"F","x":946,"y":590,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]},
  nesty: {"vars":[],"items":[{"f":"ln","id":"lna","pts":[[430,260],[1000,260]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"ntat","k":"nta","bases":[[444,234,"start",[0,-1]]],"need":"nta","vis":[],"t":"F","x":444,"y":228,"anc":"start"},{"f":"c","id":"tma","cx":430,"cy":260,"r":6,"fill":"w","vis":[],"t":"F"},{"f":"ar","id":"iaa","x0":490,"y0":260,"x1":560,"y1":260,"w":4,"need":"nia","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"niat","k":"nia","bases":[[525,290,"middle",[0,1]],[490,230,"start",[0,-1]]],"need":"nia","vis":[],"t":"F","x":525,"y":290,"anc":"middle"},{"f":"ln","id":"zla","pts":[[664,246],[716,246],[716,274],[664,274]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"nzlat","k":"nzla","bases":[[690,226,"middle",[0,-1]],[690,294,"middle",[0,1]]],"need":"nzla","vis":[],"t":"F","x":690,"y":214,"anc":"middle"},{"f":"ln","id":"lnb","pts":[[430,460],[1000,460]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"ntbt","k":"ntb","bases":[[444,434,"start",[0,-1]]],"need":"ntb","vis":[],"t":"F","x":444,"y":428,"anc":"start"},{"f":"c","id":"tmb","cx":430,"cy":460,"r":6,"fill":"w","vis":[],"t":"F"},{"f":"ar","id":"iab","x0":490,"y0":460,"x1":560,"y1":460,"w":4,"need":"nib","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"nibt","k":"nib","bases":[[525,490,"middle",[0,1]],[490,430,"start",[0,-1]]],"need":"nib","vis":[],"t":"F","x":525,"y":490,"anc":"middle"},{"f":"ln","id":"zlb","pts":[[664,446],[716,446],[716,474],[664,474]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"nzlbt","k":"nzlb","bases":[[690,426,"middle",[0,-1]],[690,494,"middle",[0,1]]],"need":"nzlb","vis":[],"t":"F","x":690,"y":414,"anc":"middle"},{"f":"ln","id":"lnc","pts":[[430,660],[1000,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"ntct","k":"ntc","bases":[[444,634,"start",[0,-1]]],"need":"ntc","vis":[],"t":"F","x":444,"y":628,"anc":"start"},{"f":"c","id":"tmc","cx":430,"cy":660,"r":6,"fill":"w","vis":[],"t":"F"},{"f":"ar","id":"iac","x0":490,"y0":660,"x1":560,"y1":660,"w":4,"need":"nic","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"nict","k":"nic","bases":[[525,690,"middle",[0,1]],[490,630,"start",[0,-1]]],"need":"nic","vis":[],"t":"F","x":525,"y":690,"anc":"middle"},{"f":"ln","id":"zlc","pts":[[664,646],[716,646],[716,674],[664,674]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"nzlct","k":"nzlc","bases":[[690,626,"middle",[0,-1]],[690,694,"middle",[0,1]]],"need":"nzlc","vis":[],"t":"F","x":690,"y":614,"anc":"middle"},{"f":"ln","id":"lya","pts":[[1000,260],[1200,460]],"w":3,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"lyba","cx":1100,"cy":360,"r":1,"fill":"n","sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"lyza","pts":[[1091.51,331.72],[1128.28,368.49],[1108.49,388.28],[1071.72,351.51]],"w":3,"close":1,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"nzat","k":"nza","bases":[[1120,316,"start",[0.6,-0.8]],[1070,316,"end",[-0.6,-0.8]]],"vbases":{"Y":[[1120,316,"start",[0.6,-0.8]],[1070,316,"end",[-0.6,-0.8]]],"D":[[1050,320,"end",[-0.7,-0.7]],[1110,226,"middle",[0,-1]]]},"need":"nza","sel":"nkindL","var":{"Y":{"x":998,"y":220,"anc":"end"},"D":{"x":1110,"y":226,"anc":"middle"}},"dflt":"Y","vis":[],"t":"F","x":1120,"y":316,"anc":"start"},{"f":"ln","id":"lyb","pts":[[1000,460],[1200,460]],"w":3,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"lybb","cx":1100,"cy":460,"r":1,"fill":"n","sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"lyzb","pts":[[1074,446],[1126,446],[1126,474],[1074,474]],"w":3,"close":1,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"nzbt","k":"nzb","bases":[[1100,416,"middle",[0,-1]],[1100,504,"middle",[0,1]]],"vbases":{"Y":[[1100,416,"middle",[0,-1]],[1100,504,"middle",[0,1]]],"D":[[1050,600,"end",[-0.7,0.7]],[1110,694,"middle",[0,1]]]},"need":"nzb","sel":"nkindL","var":{"Y":{"x":1100,"y":696,"anc":"middle"},"D":{"x":1110,"y":754,"anc":"middle"}},"dflt":"Y","vis":[],"t":"F","x":1100,"y":416,"anc":"middle"},{"f":"ln","id":"lyc","pts":[[1000,660],[1200,460]],"w":3,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"lybc","cx":1100,"cy":560,"r":1,"fill":"n","sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"lyzc","pts":[[1071.72,568.49],[1108.49,531.72],[1128.28,551.51],[1091.51,588.28]],"w":3,"close":1,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"nzct","k":"nzc","bases":[[1120,604,"start",[0.6,0.8]],[1070,604,"end",[-0.6,0.8]]],"vbases":{"Y":[[1120,604,"start",[0.6,0.8]],[1070,604,"end",[-0.6,0.8]]],"D":[[1224,460,"start",[1,0]]]},"need":"nzc","sel":"nkindL","var":{"Y":{"x":998,"y":700,"anc":"end"},"D":{"x":1224,"y":460,"anc":"start"}},"dflt":"Y","vis":[],"t":"F","x":1120,"y":604,"anc":"start"},{"f":"c","id":"ln2","cx":1200,"cy":460,"r":6,"fill":"k","sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"lda","pts":[[1180,260],[1000,460]],"w":3,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"ldza","pts":[[1117.8,350.04],[1083.01,388.69],[1062.2,369.96],[1096.99,331.31]],"w":3,"close":1,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"ipha","x0":1071.86,"y0":418.47,"x1":1042.43,"y1":451.17,"w":4,"need":"niab","sel":"nkindL","var":{"D":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"niabt","k":"niab","bases":[[1066.91,467.39,"middle",[0.29,0.96]],[1034.16,358.19,"middle",[-0.29,-0.96]]],"need":"niab","vis":[],"t":"F","x":1066.91,"y":467.39,"anc":"middle"},{"f":"ln","id":"ldb","pts":[[1000,460],[1180,660]],"w":3,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"ldzb","pts":[[1083.01,531.31],[1117.8,569.96],[1096.99,588.69],[1062.2,550.04]],"w":3,"close":1,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"iphb","x0":1125.38,"y0":561,"x1":1154.81,"y1":593.7,"w":4,"need":"nibc","sel":"nkindL","var":{"D":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"nibct","k":"nibc","bases":[[1149.87,544.78,"middle",[0.29,-0.96]],[1117.11,653.98,"middle",[-0.29,0.96]]],"need":"nibc","vis":[],"t":"F","x":1149.87,"y":544.78,"anc":"middle"},{"f":"ln","id":"ldc","pts":[[1180,660],[1180,260]],"w":3,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"ldzc","pts":[[1166,486],[1166,434],[1194,434],[1194,486]],"w":3,"close":1,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"iphc","x0":1150,"y0":420,"x1":1150,"y1":376,"w":4,"need":"nica","sel":"nkindL","var":{"D":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"nicat","k":"nica","bases":[[1116,398,"middle",[-1,0]],[1230,398,"middle",[1,0]]],"need":"nica","vis":[],"t":"F","x":1116,"y":398,"anc":"middle"},{"f":"ln","id":"ldwa","pts":[[1000,260],[1180,260]],"w":3,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"ldwc","pts":[[1000,660],[1180,660]],"w":3,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"vab","x0":880,"y0":450,"x1":880,"y1":270,"w":2,"need":"nvab","vis":[],"t":"F"},{"f":"lb","id":"nvabt","k":"nvab","bases":[[864,390,"end",[-1,0]],[864,330,"end",[-1,0]],[896,390,"start",[1,0]],[864,360,"end",[-1,0]]],"need":"nvab","vis":[],"t":"F","x":864,"y":390,"anc":"end"},{"f":"ar","id":"vbc","x0":880,"y0":650,"x1":880,"y1":470,"w":2,"need":"nvbc","vis":[],"t":"F"},{"f":"lb","id":"nvbct","k":"nvbc","bases":[[864,590,"end",[-1,0]],[864,530,"end",[-1,0]],[896,590,"start",[1,0]],[864,560,"end",[-1,0]]],"need":"nvbc","vis":[],"t":"F","x":864,"y":590,"anc":"end"},{"f":"ar","id":"vca","x0":930,"y0":270,"x1":930,"y1":650,"w":2,"need":"nvca","vis":[],"t":"F"},{"f":"lb","id":"nvcat","k":"nvca","bases":[[946,590,"start",[1,0]],[946,360,"start",[1,0]]],"need":"nvca","vis":[],"t":"F","x":946,"y":590,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]},
  dy: {"vars":[],"items":[{"t":"w","id":"u37s4dyL","pts":[[531,600],[731,600]],"vis":[],"dash":0},{"t":"w","id":"u37s4dyw2","pts":[[791,600],[991,600]],"vis":[],"dash":0},{"t":"w","id":"u37s4dyw3","pts":[[991,600],[892.48,450.07]],"vis":[],"dash":0},{"t":"w","id":"u37s4dyw4","pts":[[859.52,399.93],[761,250]],"vis":[],"dash":0},{"t":"w","id":"u37s4dyw5","pts":[[761,250],[662.48,399.93]],"vis":[],"dash":0},{"t":"w","id":"u37s4dyw6","pts":[[629.52,450.07],[531,600]],"vis":[],"dash":0},{"t":"w","id":"u37s4dyw7","pts":[[761,483.33],[761,396.67]],"vis":[],"dash":0},{"t":"w","id":"u37s4dyw8","pts":[[761,336.67],[761,250]],"vis":[],"dash":0},{"t":"w","id":"u37s4dyw9","pts":[[761,483.33],[672.75,528.1]],"vis":[],"dash":0},{"t":"w","id":"u37s4dyw10","pts":[[619.25,555.24],[531,600]],"vis":[],"dash":0},{"t":"w","id":"u37s4dyw11","pts":[[761,483.33],[849.25,528.1]],"vis":[],"dash":0},{"t":"w","id":"u37s4dyw12","pts":[[902.75,555.24],[991,600]],"vis":[],"dash":0},{"t":"r","k":"dbc","x":761,"y":600,"dir":"h","rot":0,"vis":[],"lab":[761,640.8,null],"nrm":[0,1]},{"t":"r","k":"dab","x":876,"y":425,"dir":"h","rot":-123.31,"vis":[],"lab":[916.11,402.59,"start"],"nrm":[0.84,-0.55]},{"t":"r","k":"dca","x":646,"y":425,"dir":"h","rot":123.31,"vis":[],"lab":[605.89,402.59,"end"],"nrm":[-0.84,-0.55]},{"t":"r","k":"ya","x":761,"y":366.67,"dir":"h","rot":-90,"vis":[],"lab":[839,326.67,"start"],"nrm":[1,0]},{"t":"r","k":"yc","x":646,"y":541.67,"dir":"h","rot":153.1,"vis":[],"lab":[681.98,570.81,"start"],"nrm":[-0.45,-0.89]},{"t":"r","k":"yb","x":876,"y":541.67,"dir":"h","rot":26.9,"vis":[],"lab":[940.81,477.8,"start"],"nrm":[0.45,-0.89]},{"t":"d","id":"u37s4dyo","x":761,"y":483.33,"vis":[]},{"t":"d","id":"u37s4dyv761250","x":761,"y":250,"vis":[]},{"t":"d","id":"u37s4dyv531600","x":531,"y":600,"vis":[]},{"t":"d","id":"u37s4dyv991600","x":991,"y":600,"vis":[]},{"t":"T","k":"a","x":761,"y":250,"dir":"h","vis":[],"side":1,"vx":1,"lab":[789,250,"start"]},{"t":"T","k":"c","x":531,"y":600,"dir":"h","vis":[],"side":-1,"vx":1,"lab":[515,600,"end"]},{"t":"T","k":"b","x":991,"y":600,"dir":"h","vis":[],"side":1,"vx":1,"lab":[1007,600,"start"]}],"flows":[{"c":[],"paths":[]}],"base":110,"von":[],"bands":"never","pts":[],"net":[]},
  dm: {"vars":[],"items":[{"t":"w","id":"u37s4dmL","pts":[[531,600],[731,600]],"vis":[],"dash":0},{"t":"w","id":"u37s4dmw2","pts":[[791,600],[991,600]],"vis":[],"dash":0},{"t":"w","id":"u37s4dmw3","pts":[[991,600],[892.48,450.07]],"vis":[],"dash":0},{"t":"w","id":"u37s4dmw4","pts":[[859.52,399.93],[761,250]],"vis":[],"dash":0},{"t":"w","id":"u37s4dmw5","pts":[[761,250],[662.48,399.93]],"vis":[],"dash":0},{"t":"w","id":"u37s4dmw6","pts":[[629.52,450.07],[531,600]],"vis":[],"dash":0},{"t":"r","k":"qbc","x":761,"y":600,"dir":"h","rot":0,"vis":[],"lab":[761,640.8,null],"nrm":[0,1]},{"t":"r","k":"qab","x":876,"y":425,"dir":"h","rot":-123.31,"vis":[],"lab":[916.11,402.59,"start"],"nrm":[0.84,-0.55]},{"t":"r","k":"qca","x":646,"y":425,"dir":"h","rot":123.31,"vis":[],"lab":[605.89,402.59,"end"],"nrm":[-0.84,-0.55]},{"t":"T","k":"a","x":761,"y":250,"dir":"h","vis":[],"side":1,"vx":1,"lab":[789,250,"start"]},{"t":"T","k":"c","x":531,"y":600,"dir":"h","vis":[],"side":-1,"vx":1,"lab":[515,600,"end"]},{"t":"T","k":"b","x":991,"y":600,"dir":"h","vis":[],"side":1,"vx":1,"lab":[1007,600,"start"]}],"flows":[{"c":[],"paths":[]}],"base":110,"von":[],"bands":"never","pts":[],"net":[]},
  esw: {"vars":[["a","t",0],["a","t",1],["a","t",2],["a","t",3]],"items":[{"t":"w","id":"u37s4eswx2L","pts":[[531,600],[731,600]],"vis":[3],"dash":0},{"t":"w","id":"u37s4eswx2w2","pts":[[791,600],[991,600]],"vis":[3],"dash":0},{"t":"w","id":"u37s4eswx2w3","pts":[[991,600],[892.48,450.07]],"vis":[3],"dash":0},{"t":"w","id":"u37s4eswx2w4","pts":[[859.52,399.93],[761,250]],"vis":[3],"dash":0},{"t":"w","id":"u37s4eswx2w5","pts":[[761,250],[662.48,399.93]],"vis":[3],"dash":0},{"t":"w","id":"u37s4eswx2w6","pts":[[629.52,450.07],[531,600]],"vis":[3],"dash":0},{"t":"w","id":"u37s4eswx2w7","pts":[[761,483.33],[761,396.67]],"vis":[3],"dash":0},{"t":"w","id":"u37s4eswx2w8","pts":[[761,336.67],[761,250]],"vis":[3],"dash":0},{"t":"w","id":"u37s4eswx2w9","pts":[[761,483.33],[672.75,528.1]],"vis":[3],"dash":0},{"t":"w","id":"u37s4eswx2w10","pts":[[619.25,555.24],[531,600]],"vis":[3],"dash":0},{"t":"w","id":"u37s4eswx2w11","pts":[[761,483.33],[849.25,528.1]],"vis":[3],"dash":0},{"t":"w","id":"u37s4eswx2w12","pts":[[902.75,555.24],[991,600]],"vis":[3],"dash":0},{"t":"w","id":"u37s4eswx3L","pts":[[531,600],[731,600]],"vis":[4],"dash":0},{"t":"w","id":"u37s4eswx3w2","pts":[[791,600],[991,600]],"vis":[4],"dash":0},{"t":"w","id":"u37s4eswx3w3","pts":[[991,600],[892.48,450.07]],"vis":[4],"dash":0},{"t":"w","id":"u37s4eswx3w4","pts":[[859.52,399.93],[761,250]],"vis":[4],"dash":0},{"t":"w","id":"u37s4eswx3w5","pts":[[761,250],[662.48,399.93]],"vis":[4],"dash":0},{"t":"w","id":"u37s4eswx3w6","pts":[[629.52,450.07],[531,600]],"vis":[4],"dash":0},{"f":"ln","id":"lna","pts":[[430,260],[1000,260]],"w":3,"vis":[1],"t":"F"},{"f":"lb","id":"tat","k":"ta","bases":[[444,234,"start",[0,-1]]],"need":"ta","vis":[1],"t":"F","x":444,"y":228,"anc":"start"},{"f":"c","id":"tma","cx":430,"cy":260,"r":6,"fill":"w","vis":[1],"t":"F"},{"f":"ar","id":"iaa","x0":490,"y0":260,"x1":560,"y1":260,"w":4,"need":"ia","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"iat","k":"ia","bases":[[525,290,"middle",[0,1]],[490,230,"start",[0,-1]]],"need":"ia","vis":[1],"t":"F","x":525,"y":290,"anc":"middle"},{"f":"ln","id":"zla","pts":[[664,246],[716,246],[716,274],[664,274]],"w":3,"close":1,"vis":[1],"t":"F"},{"f":"lb","id":"zlat","k":"zla","bases":[[690,226,"middle",[0,-1]],[690,294,"middle",[0,1]]],"need":"zla","vis":[1],"t":"F","x":690,"y":214,"anc":"middle"},{"f":"ln","id":"lnb","pts":[[430,460],[1000,460]],"w":3,"vis":[1],"t":"F"},{"f":"lb","id":"tbt","k":"tb","bases":[[444,434,"start",[0,-1]]],"need":"tb","vis":[1],"t":"F","x":444,"y":428,"anc":"start"},{"f":"c","id":"tmb","cx":430,"cy":460,"r":6,"fill":"w","vis":[1],"t":"F"},{"f":"ar","id":"iab","x0":490,"y0":460,"x1":560,"y1":460,"w":4,"need":"ib","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"ibt","k":"ib","bases":[[525,490,"middle",[0,1]],[490,430,"start",[0,-1]]],"need":"ib","vis":[1],"t":"F","x":525,"y":490,"anc":"middle"},{"f":"ln","id":"zlb","pts":[[664,446],[716,446],[716,474],[664,474]],"w":3,"close":1,"vis":[1],"t":"F"},{"f":"lb","id":"zlbt","k":"zlb","bases":[[690,426,"middle",[0,-1]],[690,494,"middle",[0,1]]],"need":"zlb","vis":[1],"t":"F","x":690,"y":414,"anc":"middle"},{"f":"ln","id":"lnc","pts":[[430,660],[1000,660]],"w":3,"vis":[1],"t":"F"},{"f":"lb","id":"tct","k":"tc","bases":[[444,634,"start",[0,-1]]],"need":"tc","vis":[1],"t":"F","x":444,"y":628,"anc":"start"},{"f":"c","id":"tmc","cx":430,"cy":660,"r":6,"fill":"w","vis":[1],"t":"F"},{"f":"ar","id":"iac","x0":490,"y0":660,"x1":560,"y1":660,"w":4,"need":"ic","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"ict","k":"ic","bases":[[525,690,"middle",[0,1]],[490,630,"start",[0,-1]]],"need":"ic","vis":[1],"t":"F","x":525,"y":690,"anc":"middle"},{"f":"ln","id":"zlc","pts":[[664,646],[716,646],[716,674],[664,674]],"w":3,"close":1,"vis":[1],"t":"F"},{"f":"lb","id":"zlct","k":"zlc","bases":[[690,626,"middle",[0,-1]],[690,694,"middle",[0,1]]],"need":"zlc","vis":[1],"t":"F","x":690,"y":614,"anc":"middle"},{"f":"ln","id":"lya","pts":[[1000,260],[1200,460]],"w":3,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"c","id":"lyba","cx":1100,"cy":360,"r":1,"fill":"n","sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"lyza","pts":[[1091.51,331.72],[1128.28,368.49],[1108.49,388.28],[1071.72,351.51]],"w":3,"close":1,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"lb","id":"zat","k":"za","bases":[[1120,316,"start",[0.6,-0.8]],[1070,316,"end",[-0.6,-0.8]]],"vbases":{"Y":[[1120,316,"start",[0.6,-0.8]],[1070,316,"end",[-0.6,-0.8]]],"D":[[1050,320,"end",[-0.7,-0.7]],[1110,226,"middle",[0,-1]]]},"need":"za","sel":"kindL","var":{"Y":{"x":998,"y":220,"anc":"end"},"D":{"x":1110,"y":226,"anc":"middle"}},"dflt":"D","vis":[1],"t":"F","x":1120,"y":316,"anc":"start"},{"f":"ln","id":"lyb","pts":[[1000,460],[1200,460]],"w":3,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"c","id":"lybb","cx":1100,"cy":460,"r":1,"fill":"n","sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"lyzb","pts":[[1074,446],[1126,446],[1126,474],[1074,474]],"w":3,"close":1,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"lb","id":"zbt","k":"zb","bases":[[1100,416,"middle",[0,-1]],[1100,504,"middle",[0,1]]],"vbases":{"Y":[[1100,416,"middle",[0,-1]],[1100,504,"middle",[0,1]]],"D":[[1050,600,"end",[-0.7,0.7]],[1110,694,"middle",[0,1]]]},"need":"zb","sel":"kindL","var":{"Y":{"x":1024,"y":356,"anc":"middle"},"D":{"x":1031.62,"y":581.62,"anc":"end"}},"dflt":"D","vis":[1],"t":"F","x":1100,"y":416,"anc":"middle"},{"f":"ln","id":"lyc","pts":[[1000,660],[1200,460]],"w":3,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"c","id":"lybc","cx":1100,"cy":560,"r":1,"fill":"n","sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"lyzc","pts":[[1071.72,568.49],[1108.49,531.72],[1128.28,551.51],[1091.51,588.28]],"w":3,"close":1,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"lb","id":"zct","k":"zc","bases":[[1120,604,"start",[0.6,0.8]],[1070,604,"end",[-0.6,0.8]]],"vbases":{"Y":[[1120,604,"start",[0.6,0.8]],[1070,604,"end",[-0.6,0.8]]],"D":[[1224,460,"start",[1,0]]]},"need":"zc","sel":"kindL","var":{"Y":{"x":1188,"y":568,"anc":"start"},"D":{"x":1224,"y":460,"anc":"start"}},"dflt":"D","vis":[1],"t":"F","x":1120,"y":604,"anc":"start"},{"f":"c","id":"ln2","cx":1200,"cy":460,"r":6,"fill":"k","sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"lda","pts":[[1180,260],[1000,460]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"ldza","pts":[[1117.8,350.04],[1083.01,388.69],[1062.2,369.96],[1096.99,331.31]],"w":3,"close":1,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ar","id":"ipha","x0":1071.86,"y0":418.47,"x1":1042.43,"y1":451.17,"w":4,"need":"iab","sel":"kindL","var":{"D":{}},"dflt":"D","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"iabt","k":"iab","bases":[[1066.91,467.39,"middle",[0.29,0.96]],[1034.16,358.19,"middle",[-0.29,-0.96]]],"need":"iab","vis":[1],"t":"F","x":1066.91,"y":467.39,"anc":"middle"},{"f":"ln","id":"ldb","pts":[[1000,460],[1180,660]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"ldzb","pts":[[1083.01,531.31],[1117.8,569.96],[1096.99,588.69],[1062.2,550.04]],"w":3,"close":1,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ar","id":"iphb","x0":1125.38,"y0":561,"x1":1154.81,"y1":593.7,"w":4,"need":"ibc","sel":"kindL","var":{"D":{}},"dflt":"D","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"ibct","k":"ibc","bases":[[1149.87,544.78,"middle",[0.29,-0.96]],[1117.11,653.98,"middle",[-0.29,0.96]]],"need":"ibc","vis":[1],"t":"F","x":1149.87,"y":544.78,"anc":"middle"},{"f":"ln","id":"ldc","pts":[[1180,660],[1180,260]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"ldzc","pts":[[1166,486],[1166,434],[1194,434],[1194,486]],"w":3,"close":1,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ar","id":"iphc","x0":1150,"y0":420,"x1":1150,"y1":376,"w":4,"need":"ica","sel":"kindL","var":{"D":{}},"dflt":"D","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"icat","k":"ica","bases":[[1116,398,"middle",[-1,0]],[1230,398,"middle",[1,0]]],"need":"ica","vis":[1],"t":"F","x":1116,"y":398,"anc":"middle"},{"f":"ln","id":"ldwa","pts":[[1000,260],[1180,260]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"ldwc","pts":[[1000,660],[1180,660]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ar","id":"vab","x0":880,"y0":450,"x1":880,"y1":270,"w":2,"need":"vab","vis":[1],"t":"F"},{"f":"lb","id":"vabt","k":"vab","bases":[[864,390,"end",[-1,0]],[864,330,"end",[-1,0]],[896,390,"start",[1,0]],[864,360,"end",[-1,0]]],"need":"vab","vis":[1],"t":"F","x":864,"y":390,"anc":"end"},{"f":"ar","id":"vbc","x0":880,"y0":650,"x1":880,"y1":470,"w":2,"need":"vbc","vis":[1],"t":"F"},{"f":"lb","id":"vbct","k":"vbc","bases":[[864,590,"end",[-1,0]],[864,530,"end",[-1,0]],[896,590,"start",[1,0]],[864,560,"end",[-1,0]]],"need":"vbc","vis":[1],"t":"F","x":864,"y":590,"anc":"end"},{"f":"ar","id":"vca","x0":930,"y0":270,"x1":930,"y1":650,"w":2,"need":"vca","vis":[1],"t":"F"},{"f":"lb","id":"vcat","k":"vca","bases":[[946,590,"start",[1,0]],[946,360,"start",[1,0]]],"need":"vca","vis":[1],"t":"F","x":946,"y":590,"anc":"start"},{"f":"ln","id":"lnax1","pts":[[430,260],[1000,260]],"w":3,"vis":[2],"t":"F"},{"f":"lb","id":"ntatx1","k":"nta","bases":[[444,234,"start",[0,-1]]],"need":"nta","vis":[2],"t":"F","x":444,"y":228,"anc":"start","n":"ntax1"},{"f":"c","id":"tmax1","cx":430,"cy":260,"r":6,"fill":"w","vis":[2],"t":"F"},{"f":"ar","id":"iaax1","x0":490,"y0":260,"x1":560,"y1":260,"w":4,"need":"nia","col":"#1971c2","vis":[2],"t":"F"},{"f":"lb","id":"niatx1","k":"nia","bases":[[525,290,"middle",[0,1]],[490,230,"start",[0,-1]]],"need":"nia","vis":[2],"t":"F","x":525,"y":290,"anc":"middle","n":"niax1"},{"f":"ln","id":"zlax1","pts":[[664,246],[716,246],[716,274],[664,274]],"w":3,"close":1,"vis":[2],"t":"F"},{"f":"lb","id":"nzlatx1","k":"nzla","bases":[[690,226,"middle",[0,-1]],[690,294,"middle",[0,1]]],"need":"nzla","vis":[2],"t":"F","x":690,"y":214,"anc":"middle","n":"nzlax1"},{"f":"ln","id":"lnbx1","pts":[[430,460],[1000,460]],"w":3,"vis":[2],"t":"F"},{"f":"lb","id":"ntbtx1","k":"ntb","bases":[[444,434,"start",[0,-1]]],"need":"ntb","vis":[2],"t":"F","x":444,"y":428,"anc":"start","n":"ntbx1"},{"f":"c","id":"tmbx1","cx":430,"cy":460,"r":6,"fill":"w","vis":[2],"t":"F"},{"f":"ar","id":"iabx1","x0":490,"y0":460,"x1":560,"y1":460,"w":4,"need":"nib","col":"#1971c2","vis":[2],"t":"F"},{"f":"lb","id":"nibtx1","k":"nib","bases":[[525,490,"middle",[0,1]],[490,430,"start",[0,-1]]],"need":"nib","vis":[2],"t":"F","x":525,"y":490,"anc":"middle","n":"nibx1"},{"f":"ln","id":"zlbx1","pts":[[664,446],[716,446],[716,474],[664,474]],"w":3,"close":1,"vis":[2],"t":"F"},{"f":"lb","id":"nzlbtx1","k":"nzlb","bases":[[690,426,"middle",[0,-1]],[690,494,"middle",[0,1]]],"need":"nzlb","vis":[2],"t":"F","x":690,"y":414,"anc":"middle","n":"nzlbx1"},{"f":"ln","id":"lncx1","pts":[[430,660],[1000,660]],"w":3,"vis":[2],"t":"F"},{"f":"lb","id":"ntctx1","k":"ntc","bases":[[444,634,"start",[0,-1]]],"need":"ntc","vis":[2],"t":"F","x":444,"y":628,"anc":"start","n":"ntcx1"},{"f":"c","id":"tmcx1","cx":430,"cy":660,"r":6,"fill":"w","vis":[2],"t":"F"},{"f":"ar","id":"iacx1","x0":490,"y0":660,"x1":560,"y1":660,"w":4,"need":"nic","col":"#1971c2","vis":[2],"t":"F"},{"f":"lb","id":"nictx1","k":"nic","bases":[[525,690,"middle",[0,1]],[490,630,"start",[0,-1]]],"need":"nic","vis":[2],"t":"F","x":525,"y":690,"anc":"middle","n":"nicx1"},{"f":"ln","id":"zlcx1","pts":[[664,646],[716,646],[716,674],[664,674]],"w":3,"close":1,"vis":[2],"t":"F"},{"f":"lb","id":"nzlctx1","k":"nzlc","bases":[[690,626,"middle",[0,-1]],[690,694,"middle",[0,1]]],"need":"nzlc","vis":[2],"t":"F","x":690,"y":614,"anc":"middle","n":"nzlcx1"},{"f":"ln","id":"lyax1","pts":[[1000,260],[1200,460]],"w":3,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"c","id":"lybax1","cx":1100,"cy":360,"r":1,"fill":"n","sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"lyzax1","pts":[[1091.51,331.72],[1128.28,368.49],[1108.49,388.28],[1071.72,351.51]],"w":3,"close":1,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"lb","id":"nzatx1","k":"nza","bases":[[1120,316,"start",[0.6,-0.8]],[1070,316,"end",[-0.6,-0.8]]],"vbases":{"Y":[[1120,316,"start",[0.6,-0.8]],[1070,316,"end",[-0.6,-0.8]]],"D":[[1050,320,"end",[-0.7,-0.7]],[1110,226,"middle",[0,-1]]]},"need":"nza","sel":"nkindL","var":{"Y":{"x":998,"y":220,"anc":"end"},"D":{"x":1110,"y":226,"anc":"middle"}},"dflt":"Y","vis":[2],"t":"F","x":1120,"y":316,"anc":"start","n":"nzax1"},{"f":"ln","id":"lybx1","pts":[[1000,460],[1200,460]],"w":3,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"c","id":"lybbx1","cx":1100,"cy":460,"r":1,"fill":"n","sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"lyzbx1","pts":[[1074,446],[1126,446],[1126,474],[1074,474]],"w":3,"close":1,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"lb","id":"nzbtx1","k":"nzb","bases":[[1100,416,"middle",[0,-1]],[1100,504,"middle",[0,1]]],"vbases":{"Y":[[1100,416,"middle",[0,-1]],[1100,504,"middle",[0,1]]],"D":[[1050,600,"end",[-0.7,0.7]],[1110,694,"middle",[0,1]]]},"need":"nzb","sel":"nkindL","var":{"Y":{"x":1100,"y":696,"anc":"middle"},"D":{"x":1110,"y":754,"anc":"middle"}},"dflt":"Y","vis":[2],"t":"F","x":1100,"y":416,"anc":"middle","n":"nzbx1"},{"f":"ln","id":"lycx1","pts":[[1000,660],[1200,460]],"w":3,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"c","id":"lybcx1","cx":1100,"cy":560,"r":1,"fill":"n","sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"lyzcx1","pts":[[1071.72,568.49],[1108.49,531.72],[1128.28,551.51],[1091.51,588.28]],"w":3,"close":1,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"lb","id":"nzctx1","k":"nzc","bases":[[1120,604,"start",[0.6,0.8]],[1070,604,"end",[-0.6,0.8]]],"vbases":{"Y":[[1120,604,"start",[0.6,0.8]],[1070,604,"end",[-0.6,0.8]]],"D":[[1224,460,"start",[1,0]]]},"need":"nzc","sel":"nkindL","var":{"Y":{"x":998,"y":700,"anc":"end"},"D":{"x":1224,"y":460,"anc":"start"}},"dflt":"Y","vis":[2],"t":"F","x":1120,"y":604,"anc":"start","n":"nzcx1"},{"f":"c","id":"ln2x1","cx":1200,"cy":460,"r":6,"fill":"k","sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"ldax1","pts":[[1180,260],[1000,460]],"w":3,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"ldzax1","pts":[[1117.8,350.04],[1083.01,388.69],[1062.2,369.96],[1096.99,331.31]],"w":3,"close":1,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ar","id":"iphax1","x0":1071.86,"y0":418.47,"x1":1042.43,"y1":451.17,"w":4,"need":"niab","sel":"nkindL","var":{"D":{}},"dflt":"Y","col":"#1971c2","vis":[2],"t":"F"},{"f":"lb","id":"niabtx1","k":"niab","bases":[[1066.91,467.39,"middle",[0.29,0.96]],[1034.16,358.19,"middle",[-0.29,-0.96]]],"need":"niab","vis":[2],"t":"F","x":1066.91,"y":467.39,"anc":"middle","n":"niabx1"},{"f":"ln","id":"ldbx1","pts":[[1000,460],[1180,660]],"w":3,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"ldzbx1","pts":[[1083.01,531.31],[1117.8,569.96],[1096.99,588.69],[1062.2,550.04]],"w":3,"close":1,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ar","id":"iphbx1","x0":1125.38,"y0":561,"x1":1154.81,"y1":593.7,"w":4,"need":"nibc","sel":"nkindL","var":{"D":{}},"dflt":"Y","col":"#1971c2","vis":[2],"t":"F"},{"f":"lb","id":"nibctx1","k":"nibc","bases":[[1149.87,544.78,"middle",[0.29,-0.96]],[1117.11,653.98,"middle",[-0.29,0.96]]],"need":"nibc","vis":[2],"t":"F","x":1149.87,"y":544.78,"anc":"middle","n":"nibcx1"},{"f":"ln","id":"ldcx1","pts":[[1180,660],[1180,260]],"w":3,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"ldzcx1","pts":[[1166,486],[1166,434],[1194,434],[1194,486]],"w":3,"close":1,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ar","id":"iphcx1","x0":1150,"y0":420,"x1":1150,"y1":376,"w":4,"need":"nica","sel":"nkindL","var":{"D":{}},"dflt":"Y","col":"#1971c2","vis":[2],"t":"F"},{"f":"lb","id":"nicatx1","k":"nica","bases":[[1116,398,"middle",[-1,0]],[1230,398,"middle",[1,0]]],"need":"nica","vis":[2],"t":"F","x":1116,"y":398,"anc":"middle","n":"nicax1"},{"f":"ln","id":"ldwax1","pts":[[1000,260],[1180,260]],"w":3,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"ldwcx1","pts":[[1000,660],[1180,660]],"w":3,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ar","id":"vabx1","x0":880,"y0":450,"x1":880,"y1":270,"w":2,"need":"nvab","vis":[2],"t":"F"},{"f":"lb","id":"nvabtx1","k":"nvab","bases":[[864,390,"end",[-1,0]],[864,330,"end",[-1,0]],[896,390,"start",[1,0]],[864,360,"end",[-1,0]]],"need":"nvab","vis":[2],"t":"F","x":864,"y":390,"anc":"end","n":"nvabx1"},{"f":"ar","id":"vbcx1","x0":880,"y0":650,"x1":880,"y1":470,"w":2,"need":"nvbc","vis":[2],"t":"F"},{"f":"lb","id":"nvbctx1","k":"nvbc","bases":[[864,590,"end",[-1,0]],[864,530,"end",[-1,0]],[896,590,"start",[1,0]],[864,560,"end",[-1,0]]],"need":"nvbc","vis":[2],"t":"F","x":864,"y":590,"anc":"end","n":"nvbcx1"},{"f":"ar","id":"vcax1","x0":930,"y0":270,"x1":930,"y1":650,"w":2,"need":"nvca","vis":[2],"t":"F"},{"f":"lb","id":"nvcatx1","k":"nvca","bases":[[946,590,"start",[1,0]],[946,360,"start",[1,0]]],"need":"nvca","vis":[2],"t":"F","x":946,"y":590,"anc":"start","n":"nvcax1"},{"t":"r","k":"dbc","x":761,"y":600,"dir":"h","rot":0,"vis":[3],"lab":[761,640.8,null],"nrm":[0,1],"n":"dbcx2"},{"t":"r","k":"dab","x":876,"y":425,"dir":"h","rot":-123.31,"vis":[3],"lab":[916.11,402.59,"start"],"nrm":[0.84,-0.55],"n":"dabx2"},{"t":"r","k":"dca","x":646,"y":425,"dir":"h","rot":123.31,"vis":[3],"lab":[605.89,402.59,"end"],"nrm":[-0.84,-0.55],"n":"dcax2"},{"t":"r","k":"ya","x":761,"y":366.67,"dir":"h","rot":-90,"vis":[3],"lab":[839,310.67,"start"],"nrm":[1,0],"n":"yax2"},{"t":"r","k":"yc","x":646,"y":541.67,"dir":"h","rot":153.1,"vis":[3],"lab":[703.39,559.96,"start"],"nrm":[-0.45,-0.89],"n":"ycx2"},{"t":"r","k":"yb","x":876,"y":541.67,"dir":"h","rot":26.9,"vis":[3],"lab":[953.29,484.14,"start"],"nrm":[0.45,-0.89],"n":"ybx2"},{"t":"d","id":"u37s4eswx2o","x":761,"y":483.33,"vis":[3]},{"t":"d","id":"u37s4eswx2v761250","x":761,"y":250,"vis":[3]},{"t":"d","id":"u37s4eswx2v531600","x":531,"y":600,"vis":[3]},{"t":"d","id":"u37s4eswx2v991600","x":991,"y":600,"vis":[3]},{"t":"T","k":"a","x":761,"y":250,"dir":"h","vis":[3],"side":1,"vx":1,"lab":[797,250,"start"],"n":"ax2"},{"t":"T","k":"c","x":531,"y":600,"dir":"h","vis":[3],"side":-1,"vx":1,"lab":[515,600,"end"],"n":"cx2"},{"t":"T","k":"b","x":991,"y":600,"dir":"h","vis":[3],"side":1,"vx":1,"lab":[1007,600,"start"],"n":"bx2"},{"t":"r","k":"qbc","x":761,"y":600,"dir":"h","rot":0,"vis":[4],"lab":[761,640.8,null],"nrm":[0,1],"n":"qbcx3"},{"t":"r","k":"qab","x":876,"y":425,"dir":"h","rot":-123.31,"vis":[4],"lab":[916.11,402.59,"start"],"nrm":[0.84,-0.55],"n":"qabx3"},{"t":"r","k":"qca","x":646,"y":425,"dir":"h","rot":123.31,"vis":[4],"lab":[605.89,402.59,"end"],"nrm":[-0.84,-0.55],"n":"qcax3"},{"t":"T","k":"a","x":761,"y":250,"dir":"h","vis":[4],"side":1,"vx":1,"lab":[797,250,"start"],"n":"ax3"},{"t":"T","k":"c","x":531,"y":600,"dir":"h","vis":[4],"side":-1,"vx":1,"lab":[515,600,"end"],"n":"cx3"},{"t":"T","k":"b","x":991,"y":600,"dir":"h","vis":[4],"side":1,"vx":1,"lab":[1007,600,"start"],"n":"bx3"}],"flows":[{"c":[3],"paths":[]},{"c":[4],"paths":[]}],"base":110,"von":[],"bands":"never","pts":[],"net":[]},
  xsw: {"vars":[["a","t",0],["a","t",1]],"items":[{"f":"ln","id":"lna","pts":[[430,260],[1000,260]],"w":3,"vis":[1],"t":"F"},{"f":"lb","id":"tat","k":"ta","bases":[[444,234,"start",[0,-1]]],"need":"ta","vis":[1],"t":"F","x":444,"y":228,"anc":"start"},{"f":"c","id":"tma","cx":430,"cy":260,"r":6,"fill":"w","vis":[1],"t":"F"},{"f":"ar","id":"iaa","x0":490,"y0":260,"x1":560,"y1":260,"w":4,"need":"ia","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"iat","k":"ia","bases":[[525,290,"middle",[0,1]],[490,230,"start",[0,-1]]],"need":"ia","vis":[1],"t":"F","x":525,"y":290,"anc":"middle"},{"f":"ln","id":"zla","pts":[[664,246],[716,246],[716,274],[664,274]],"w":3,"close":1,"vis":[1],"t":"F"},{"f":"lb","id":"zlat","k":"zla","bases":[[690,226,"middle",[0,-1]],[690,294,"middle",[0,1]]],"need":"zla","vis":[1],"t":"F","x":690,"y":214,"anc":"middle"},{"f":"ln","id":"lnb","pts":[[430,460],[1000,460]],"w":3,"vis":[1],"t":"F"},{"f":"lb","id":"tbt","k":"tb","bases":[[444,434,"start",[0,-1]]],"need":"tb","vis":[1],"t":"F","x":444,"y":428,"anc":"start"},{"f":"c","id":"tmb","cx":430,"cy":460,"r":6,"fill":"w","vis":[1],"t":"F"},{"f":"ar","id":"iab","x0":490,"y0":460,"x1":560,"y1":460,"w":4,"need":"ib","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"ibt","k":"ib","bases":[[525,490,"middle",[0,1]],[490,430,"start",[0,-1]]],"need":"ib","vis":[1],"t":"F","x":525,"y":490,"anc":"middle"},{"f":"ln","id":"zlb","pts":[[664,446],[716,446],[716,474],[664,474]],"w":3,"close":1,"vis":[1],"t":"F"},{"f":"lb","id":"zlbt","k":"zlb","bases":[[690,426,"middle",[0,-1]],[690,494,"middle",[0,1]]],"need":"zlb","vis":[1],"t":"F","x":690,"y":414,"anc":"middle"},{"f":"ln","id":"lnc","pts":[[430,660],[1000,660]],"w":3,"vis":[1],"t":"F"},{"f":"lb","id":"tct","k":"tc","bases":[[444,634,"start",[0,-1]]],"need":"tc","vis":[1],"t":"F","x":444,"y":628,"anc":"start"},{"f":"c","id":"tmc","cx":430,"cy":660,"r":6,"fill":"w","vis":[1],"t":"F"},{"f":"ar","id":"iac","x0":490,"y0":660,"x1":560,"y1":660,"w":4,"need":"ic","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"ict","k":"ic","bases":[[525,690,"middle",[0,1]],[490,630,"start",[0,-1]]],"need":"ic","vis":[1],"t":"F","x":525,"y":690,"anc":"middle"},{"f":"ln","id":"zlc","pts":[[664,646],[716,646],[716,674],[664,674]],"w":3,"close":1,"vis":[1],"t":"F"},{"f":"lb","id":"zlct","k":"zlc","bases":[[690,626,"middle",[0,-1]],[690,694,"middle",[0,1]]],"need":"zlc","vis":[1],"t":"F","x":690,"y":614,"anc":"middle"},{"f":"ln","id":"lya","pts":[[1000,260],[1200,460]],"w":3,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"c","id":"lyba","cx":1100,"cy":360,"r":1,"fill":"n","sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"lyza","pts":[[1091.51,331.72],[1128.28,368.49],[1108.49,388.28],[1071.72,351.51]],"w":3,"close":1,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"lb","id":"zat","k":"za","bases":[[1120,316,"start",[0.6,-0.8]],[1070,316,"end",[-0.6,-0.8]]],"vbases":{"Y":[[1120,316,"start",[0.6,-0.8]],[1070,316,"end",[-0.6,-0.8]]],"D":[[1050,320,"end",[-0.7,-0.7]],[1110,226,"middle",[0,-1]]]},"need":"za","sel":"kindL","var":{"Y":{"x":998,"y":220,"anc":"end"},"D":{"x":1110,"y":226,"anc":"middle"}},"dflt":"D","vis":[1],"t":"F","x":1120,"y":316,"anc":"start"},{"f":"ln","id":"lyb","pts":[[1000,460],[1200,460]],"w":3,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"c","id":"lybb","cx":1100,"cy":460,"r":1,"fill":"n","sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"lyzb","pts":[[1074,446],[1126,446],[1126,474],[1074,474]],"w":3,"close":1,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"lb","id":"zbt","k":"zb","bases":[[1100,416,"middle",[0,-1]],[1100,504,"middle",[0,1]]],"vbases":{"Y":[[1100,416,"middle",[0,-1]],[1100,504,"middle",[0,1]]],"D":[[1050,600,"end",[-0.7,0.7]],[1110,694,"middle",[0,1]]]},"need":"zb","sel":"kindL","var":{"Y":{"x":1024,"y":356,"anc":"middle"},"D":{"x":1031.62,"y":581.62,"anc":"end"}},"dflt":"D","vis":[1],"t":"F","x":1100,"y":416,"anc":"middle"},{"f":"ln","id":"lyc","pts":[[1000,660],[1200,460]],"w":3,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"c","id":"lybc","cx":1100,"cy":560,"r":1,"fill":"n","sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"lyzc","pts":[[1071.72,568.49],[1108.49,531.72],[1128.28,551.51],[1091.51,588.28]],"w":3,"close":1,"sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"lb","id":"zct","k":"zc","bases":[[1120,604,"start",[0.6,0.8]],[1070,604,"end",[-0.6,0.8]]],"vbases":{"Y":[[1120,604,"start",[0.6,0.8]],[1070,604,"end",[-0.6,0.8]]],"D":[[1224,460,"start",[1,0]]]},"need":"zc","sel":"kindL","var":{"Y":{"x":1188,"y":568,"anc":"start"},"D":{"x":1224,"y":460,"anc":"start"}},"dflt":"D","vis":[1],"t":"F","x":1120,"y":604,"anc":"start"},{"f":"c","id":"ln2","cx":1200,"cy":460,"r":6,"fill":"k","sel":"kindL","var":{"Y":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"lda","pts":[[1180,260],[1000,460]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"ldza","pts":[[1117.8,350.04],[1083.01,388.69],[1062.2,369.96],[1096.99,331.31]],"w":3,"close":1,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ar","id":"ipha","x0":1071.86,"y0":418.47,"x1":1042.43,"y1":451.17,"w":4,"need":"iab","sel":"kindL","var":{"D":{}},"dflt":"D","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"iabt","k":"iab","bases":[[1066.91,467.39,"middle",[0.29,0.96]],[1034.16,358.19,"middle",[-0.29,-0.96]]],"need":"iab","vis":[1],"t":"F","x":1066.91,"y":467.39,"anc":"middle"},{"f":"ln","id":"ldb","pts":[[1000,460],[1180,660]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"ldzb","pts":[[1083.01,531.31],[1117.8,569.96],[1096.99,588.69],[1062.2,550.04]],"w":3,"close":1,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ar","id":"iphb","x0":1125.38,"y0":561,"x1":1154.81,"y1":593.7,"w":4,"need":"ibc","sel":"kindL","var":{"D":{}},"dflt":"D","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"ibct","k":"ibc","bases":[[1149.87,544.78,"middle",[0.29,-0.96]],[1117.11,653.98,"middle",[-0.29,0.96]]],"need":"ibc","vis":[1],"t":"F","x":1149.87,"y":544.78,"anc":"middle"},{"f":"ln","id":"ldc","pts":[[1180,660],[1180,260]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"ldzc","pts":[[1166,486],[1166,434],[1194,434],[1194,486]],"w":3,"close":1,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ar","id":"iphc","x0":1150,"y0":420,"x1":1150,"y1":376,"w":4,"need":"ica","sel":"kindL","var":{"D":{}},"dflt":"D","col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"icat","k":"ica","bases":[[1116,398,"middle",[-1,0]],[1230,398,"middle",[1,0]]],"need":"ica","vis":[1],"t":"F","x":1116,"y":398,"anc":"middle"},{"f":"ln","id":"ldwa","pts":[[1000,260],[1180,260]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ln","id":"ldwc","pts":[[1000,660],[1180,660]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"D","vis":[1],"t":"F"},{"f":"ar","id":"vab","x0":880,"y0":450,"x1":880,"y1":270,"w":2,"need":"vab","vis":[1],"t":"F"},{"f":"lb","id":"vabt","k":"vab","bases":[[864,390,"end",[-1,0]],[864,330,"end",[-1,0]],[896,390,"start",[1,0]],[864,360,"end",[-1,0]]],"need":"vab","vis":[1],"t":"F","x":864,"y":390,"anc":"end"},{"f":"ar","id":"vbc","x0":880,"y0":650,"x1":880,"y1":470,"w":2,"need":"vbc","vis":[1],"t":"F"},{"f":"lb","id":"vbct","k":"vbc","bases":[[864,590,"end",[-1,0]],[864,530,"end",[-1,0]],[896,590,"start",[1,0]],[864,560,"end",[-1,0]]],"need":"vbc","vis":[1],"t":"F","x":864,"y":590,"anc":"end"},{"f":"ar","id":"vca","x0":930,"y0":270,"x1":930,"y1":650,"w":2,"need":"vca","vis":[1],"t":"F"},{"f":"lb","id":"vcat","k":"vca","bases":[[946,590,"start",[1,0]],[946,360,"start",[1,0]]],"need":"vca","vis":[1],"t":"F","x":946,"y":590,"anc":"start"},{"f":"ln","id":"lnax1","pts":[[430,260],[1000,260]],"w":3,"vis":[2],"t":"F"},{"f":"lb","id":"ntatx1","k":"nta","bases":[[444,234,"start",[0,-1]]],"need":"nta","vis":[2],"t":"F","x":444,"y":228,"anc":"start","n":"ntax1"},{"f":"c","id":"tmax1","cx":430,"cy":260,"r":6,"fill":"w","vis":[2],"t":"F"},{"f":"ar","id":"iaax1","x0":490,"y0":260,"x1":560,"y1":260,"w":4,"need":"nia","col":"#1971c2","vis":[2],"t":"F"},{"f":"lb","id":"niatx1","k":"nia","bases":[[525,290,"middle",[0,1]],[490,230,"start",[0,-1]]],"need":"nia","vis":[2],"t":"F","x":525,"y":290,"anc":"middle","n":"niax1"},{"f":"ln","id":"zlax1","pts":[[664,246],[716,246],[716,274],[664,274]],"w":3,"close":1,"vis":[2],"t":"F"},{"f":"lb","id":"nzlatx1","k":"nzla","bases":[[690,226,"middle",[0,-1]],[690,294,"middle",[0,1]]],"need":"nzla","vis":[2],"t":"F","x":690,"y":214,"anc":"middle","n":"nzlax1"},{"f":"ln","id":"lnbx1","pts":[[430,460],[1000,460]],"w":3,"vis":[2],"t":"F"},{"f":"lb","id":"ntbtx1","k":"ntb","bases":[[444,434,"start",[0,-1]]],"need":"ntb","vis":[2],"t":"F","x":444,"y":428,"anc":"start","n":"ntbx1"},{"f":"c","id":"tmbx1","cx":430,"cy":460,"r":6,"fill":"w","vis":[2],"t":"F"},{"f":"ar","id":"iabx1","x0":490,"y0":460,"x1":560,"y1":460,"w":4,"need":"nib","col":"#1971c2","vis":[2],"t":"F"},{"f":"lb","id":"nibtx1","k":"nib","bases":[[525,490,"middle",[0,1]],[490,430,"start",[0,-1]]],"need":"nib","vis":[2],"t":"F","x":525,"y":490,"anc":"middle","n":"nibx1"},{"f":"ln","id":"zlbx1","pts":[[664,446],[716,446],[716,474],[664,474]],"w":3,"close":1,"vis":[2],"t":"F"},{"f":"lb","id":"nzlbtx1","k":"nzlb","bases":[[690,426,"middle",[0,-1]],[690,494,"middle",[0,1]]],"need":"nzlb","vis":[2],"t":"F","x":690,"y":414,"anc":"middle","n":"nzlbx1"},{"f":"ln","id":"lncx1","pts":[[430,660],[1000,660]],"w":3,"vis":[2],"t":"F"},{"f":"lb","id":"ntctx1","k":"ntc","bases":[[444,634,"start",[0,-1]]],"need":"ntc","vis":[2],"t":"F","x":444,"y":628,"anc":"start","n":"ntcx1"},{"f":"c","id":"tmcx1","cx":430,"cy":660,"r":6,"fill":"w","vis":[2],"t":"F"},{"f":"ar","id":"iacx1","x0":490,"y0":660,"x1":560,"y1":660,"w":4,"need":"nic","col":"#1971c2","vis":[2],"t":"F"},{"f":"lb","id":"nictx1","k":"nic","bases":[[525,690,"middle",[0,1]],[490,630,"start",[0,-1]]],"need":"nic","vis":[2],"t":"F","x":525,"y":690,"anc":"middle","n":"nicx1"},{"f":"ln","id":"zlcx1","pts":[[664,646],[716,646],[716,674],[664,674]],"w":3,"close":1,"vis":[2],"t":"F"},{"f":"lb","id":"nzlctx1","k":"nzlc","bases":[[690,626,"middle",[0,-1]],[690,694,"middle",[0,1]]],"need":"nzlc","vis":[2],"t":"F","x":690,"y":614,"anc":"middle","n":"nzlcx1"},{"f":"ln","id":"lyax1","pts":[[1000,260],[1200,460]],"w":3,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"c","id":"lybax1","cx":1100,"cy":360,"r":1,"fill":"n","sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"lyzax1","pts":[[1091.51,331.72],[1128.28,368.49],[1108.49,388.28],[1071.72,351.51]],"w":3,"close":1,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"lb","id":"nzatx1","k":"nza","bases":[[1120,316,"start",[0.6,-0.8]],[1070,316,"end",[-0.6,-0.8]]],"vbases":{"Y":[[1120,316,"start",[0.6,-0.8]],[1070,316,"end",[-0.6,-0.8]]],"D":[[1050,320,"end",[-0.7,-0.7]],[1110,226,"middle",[0,-1]]]},"need":"nza","sel":"nkindL","var":{"Y":{"x":998,"y":220,"anc":"end"},"D":{"x":1110,"y":226,"anc":"middle"}},"dflt":"Y","vis":[2],"t":"F","x":1120,"y":316,"anc":"start","n":"nzax1"},{"f":"ln","id":"lybx1","pts":[[1000,460],[1200,460]],"w":3,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"c","id":"lybbx1","cx":1100,"cy":460,"r":1,"fill":"n","sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"lyzbx1","pts":[[1074,446],[1126,446],[1126,474],[1074,474]],"w":3,"close":1,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"lb","id":"nzbtx1","k":"nzb","bases":[[1100,416,"middle",[0,-1]],[1100,504,"middle",[0,1]]],"vbases":{"Y":[[1100,416,"middle",[0,-1]],[1100,504,"middle",[0,1]]],"D":[[1050,600,"end",[-0.7,0.7]],[1110,694,"middle",[0,1]]]},"need":"nzb","sel":"nkindL","var":{"Y":{"x":1100,"y":696,"anc":"middle"},"D":{"x":1110,"y":754,"anc":"middle"}},"dflt":"Y","vis":[2],"t":"F","x":1100,"y":416,"anc":"middle","n":"nzbx1"},{"f":"ln","id":"lycx1","pts":[[1000,660],[1200,460]],"w":3,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"c","id":"lybcx1","cx":1100,"cy":560,"r":1,"fill":"n","sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"lyzcx1","pts":[[1071.72,568.49],[1108.49,531.72],[1128.28,551.51],[1091.51,588.28]],"w":3,"close":1,"sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"lb","id":"nzctx1","k":"nzc","bases":[[1120,604,"start",[0.6,0.8]],[1070,604,"end",[-0.6,0.8]]],"vbases":{"Y":[[1120,604,"start",[0.6,0.8]],[1070,604,"end",[-0.6,0.8]]],"D":[[1224,460,"start",[1,0]]]},"need":"nzc","sel":"nkindL","var":{"Y":{"x":998,"y":700,"anc":"end"},"D":{"x":1224,"y":460,"anc":"start"}},"dflt":"Y","vis":[2],"t":"F","x":1120,"y":604,"anc":"start","n":"nzcx1"},{"f":"c","id":"ln2x1","cx":1200,"cy":460,"r":6,"fill":"k","sel":"nkindL","var":{"Y":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"ldax1","pts":[[1180,260],[1000,460]],"w":3,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"ldzax1","pts":[[1117.8,350.04],[1083.01,388.69],[1062.2,369.96],[1096.99,331.31]],"w":3,"close":1,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ar","id":"iphax1","x0":1071.86,"y0":418.47,"x1":1042.43,"y1":451.17,"w":4,"need":"niab","sel":"nkindL","var":{"D":{}},"dflt":"Y","col":"#1971c2","vis":[2],"t":"F"},{"f":"lb","id":"niabtx1","k":"niab","bases":[[1066.91,467.39,"middle",[0.29,0.96]],[1034.16,358.19,"middle",[-0.29,-0.96]]],"need":"niab","vis":[2],"t":"F","x":1066.91,"y":467.39,"anc":"middle","n":"niabx1"},{"f":"ln","id":"ldbx1","pts":[[1000,460],[1180,660]],"w":3,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"ldzbx1","pts":[[1083.01,531.31],[1117.8,569.96],[1096.99,588.69],[1062.2,550.04]],"w":3,"close":1,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ar","id":"iphbx1","x0":1125.38,"y0":561,"x1":1154.81,"y1":593.7,"w":4,"need":"nibc","sel":"nkindL","var":{"D":{}},"dflt":"Y","col":"#1971c2","vis":[2],"t":"F"},{"f":"lb","id":"nibctx1","k":"nibc","bases":[[1149.87,544.78,"middle",[0.29,-0.96]],[1117.11,653.98,"middle",[-0.29,0.96]]],"need":"nibc","vis":[2],"t":"F","x":1149.87,"y":544.78,"anc":"middle","n":"nibcx1"},{"f":"ln","id":"ldcx1","pts":[[1180,660],[1180,260]],"w":3,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"ldzcx1","pts":[[1166,486],[1166,434],[1194,434],[1194,486]],"w":3,"close":1,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ar","id":"iphcx1","x0":1150,"y0":420,"x1":1150,"y1":376,"w":4,"need":"nica","sel":"nkindL","var":{"D":{}},"dflt":"Y","col":"#1971c2","vis":[2],"t":"F"},{"f":"lb","id":"nicatx1","k":"nica","bases":[[1116,398,"middle",[-1,0]],[1230,398,"middle",[1,0]]],"need":"nica","vis":[2],"t":"F","x":1116,"y":398,"anc":"middle","n":"nicax1"},{"f":"ln","id":"ldwax1","pts":[[1000,260],[1180,260]],"w":3,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ln","id":"ldwcx1","pts":[[1000,660],[1180,660]],"w":3,"sel":"nkindL","var":{"D":{}},"dflt":"Y","vis":[2],"t":"F"},{"f":"ar","id":"vabx1","x0":880,"y0":450,"x1":880,"y1":270,"w":2,"need":"nvab","vis":[2],"t":"F"},{"f":"lb","id":"nvabtx1","k":"nvab","bases":[[864,390,"end",[-1,0]],[864,330,"end",[-1,0]],[896,390,"start",[1,0]],[864,360,"end",[-1,0]]],"need":"nvab","vis":[2],"t":"F","x":864,"y":390,"anc":"end","n":"nvabx1"},{"f":"ar","id":"vbcx1","x0":880,"y0":650,"x1":880,"y1":470,"w":2,"need":"nvbc","vis":[2],"t":"F"},{"f":"lb","id":"nvbctx1","k":"nvbc","bases":[[864,590,"end",[-1,0]],[864,530,"end",[-1,0]],[896,590,"start",[1,0]],[864,560,"end",[-1,0]]],"need":"nvbc","vis":[2],"t":"F","x":864,"y":590,"anc":"end","n":"nvbcx1"},{"f":"ar","id":"vcax1","x0":930,"y0":270,"x1":930,"y1":650,"w":2,"need":"nvca","vis":[2],"t":"F"},{"f":"lb","id":"nvcatx1","k":"nvca","bases":[[946,590,"start",[1,0]],[946,360,"start",[1,0]]],"need":"nvca","vis":[2],"t":"F","x":946,"y":590,"anc":"start","n":"nvcax1"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU37s4nest(d, p, L){ tbFig_Draw(d, p, L, U37S4K.nest); }
function tbU37s4nesty(d, p, L){ tbFig_Draw(d, p, L, U37S4K.nesty); }
function tbU37s4dy(d, p, L){ tbGen_Draw(d, p, L, U37S4K.dy); }
function tbU37s4dm(d, p, L){ tbGen_Draw(d, p, L, U37S4K.dm); }
function tbU37s4esw(d, p, L){ tbFig_Draw(d, p, L, U37S4K.esw); }
function tbU37s4xsw(d, p, L){ tbFig_Draw(d, p, L, U37S4K.xsw); }
var KINDS = {u37s1two: tbU37s1two, u37s1pv: tbU37s1pv, u37s1esw: tbU37s1esw, u37s2both: tbU37s2both, u37s3cc: tbU37s3cc, u37s4nest: tbU37s4nest, u37s4nesty: tbU37s4nesty, u37s4dy: tbU37s4dy, u37s4dm: tbU37s4dm, u37s4esw: tbU37s4esw, u37s4xsw: tbU37s4xsw};
// 電流の点の通り道（＋極から出る向き）。点の間隔＝base / I（I＝その道の電流の比）
var FLOWK = {
  // 37-1 の図は電流が流れないので載せない,
  // 37-2 の図は電流が流れないので載せない,
  // 37-3 の図は電流が流れないので載せない,
  // 37-4 の図は電流が流れないので載せない
};

// 37-1 電源の変換 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u37_s1.py から作った。手で直さない（データを直して作り直す）。）
function tbU37s1_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU37s1_ratio(a){ var g = a.reduce(function(x, y){ return tbU37s1_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU37s1_par(a, b){ return a * b / (a + b); }
function tbU37s1_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU37s1_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU37s1_Qyd(r){
  var gcd = tbU37s1_gcd, ratio = tbU37s1_ratio, par = tbU37s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var E = pick(r, [100,110,120,150,200,220,240,300,400]);
    var _c = choices(r, [{t: "$" + fmt(E) + "\\sqrt{3}\\,\\mathrm{V}$", v: fmt(E * Math.sqrt(3))}, {t: "$\\dfrac{" + fmt(E) + "}{\\sqrt{3}}\\,\\mathrm{V}$", v: fmt(E / Math.sqrt(3)), why: "割った。Y から Δ は $\\sqrt{3}$ 倍"}, {t: "$" + fmt(3 * E) + "\\,\\mathrm{V}$", v: fmt(3 * E), why: "3 倍ではなく $\\sqrt{3}$ 倍"}, {t: "$" + fmt(E) + "\\,\\mathrm{V}$", v: fmt(E), why: "Δ の電源は Y の線間電圧と同じ所の電圧。大きさが変わる"}]);
    return {form: "u37s1yd", text: "Y結線の対称三相交流の電源で、1つの電源の電圧は $" + qv(E, "V") + "$ である。これを Δ結線の電源にした時、1つの電源の電圧はどれか。", fig: {kind: "u37s1two", L: tbU37s1_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","vab":null,"dea":"{E}_Δa","deb":"{E}_Δb","dec":"{E}_Δc","dta":"a","dtb":"b","dtc":"c"}, [["ea", "{E}_a=" + qf(E, "V")], ["dea", "{E}_Δa=?"], ["deb", "{E}_Δb"], ["dec", "{E}_Δc"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["Δ の電源は、Y の線間電圧と同じ所の電圧", "$E_{Δa} = \\sqrt{3} \\times " + fmt(E) + " = " + fmt(E) + "\\sqrt{3}\\,\\mathrm{V}$"], chk: {form: "u37s1yd", p: {E: E}}};
  }
  throw new Error("u37s1yd：条件に合う数字が見つからない");
}
function tbU37s1_Qdy(r){
  var gcd = tbU37s1_gcd, ratio = tbU37s1_ratio, par = tbU37s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [150,210,240,300,330,360,420,600]);
    var _c = choices(r, [{t: "$" + fmt(V / 3) + "\\sqrt{3}\\,\\mathrm{V}$", v: fmt(V / Math.sqrt(3))}, {t: "$" + fmt(V) + "\\sqrt{3}\\,\\mathrm{V}$", v: fmt(V * Math.sqrt(3)), why: "$\\sqrt{3}$ をかけた。Δ から Y は $\\sqrt{3}$ で割る"}, {t: "$" + fmt(V / 3) + "\\,\\mathrm{V}$", v: fmt(V / 3), why: "3 で割った。$\\sqrt{3}$ で割る"}, {t: "$" + fmt(V) + "\\,\\mathrm{V}$", v: fmt(V), why: "そのまま。Y にすると大きさが変わる"}]);
    return {form: "u37s1dy", text: "Δ結線の対称三相交流の電源で、1つの電源の電圧は $" + qv(V, "V") + "$ である。これを Y結線の電源にした時、1つの電源の電圧はどれか。", fig: {kind: "u37s1two", L: tbU37s1_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","vab":null,"dea":"{E}_Δa","deb":"{E}_Δb","dec":"{E}_Δc","dta":"a","dtb":"b","dtc":"c"}, [["dea", "{E}_Δa=" + qf(V, "V")], ["deb", "{E}_Δb"], ["dec", "{E}_Δc"], ["ea", "{E}_a=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["Δ から Y は $\\dfrac{1}{\\sqrt{3}}$ 倍", "$E_a = \\dfrac{" + fmt(V) + "}{\\sqrt{3}} = \\dfrac{" + fmt(V) + "\\sqrt{3}}{3} = " + fmt(V / 3) + "\\sqrt{3}\\,\\mathrm{V}$"], chk: {form: "u37s1dy", p: {V: V}}};
  }
  throw new Error("u37s1dy：条件に合う数字が見つからない");
}
function tbU37s1_Qph(r){
  var gcd = tbU37s1_gcd, ratio = tbU37s1_ratio, par = tbU37s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [0,1,2]);
    var x = (['a', 'b', 'c'][k]);
    var _c = choices(r, [{t: "$30^\\circ$ 進み", v: "30"}, {t: "$30^\\circ$ 遅れ", v: "-30", why: "進みと遅れが逆。$E_" + String(x) + "$ と逆向きの矢印の平行四辺形をかいて見る"}, {t: "$60^\\circ$ 進み", v: "60", why: "$60^\\circ$ は $E_" + String(x) + "$ と逆向きの矢印の間の角。対角線はその半分"}, {t: "同じ位相", v: "0", why: "Δ の電源は Y の線間電圧と同じ所の電圧。位相もずれる"}]);
    return {form: "u37s1ph", text: "Y結線の対称三相交流の電源を Δ結線の電源にした。Δ の電源 $E_{Δ" + String(x) + "}$ の位相は、Y の電源 $E_" + String(x) + "$ と比べてどれか。", fig: {kind: "u37s1two", L: tbU37s1_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","vab":null,"dea":"{E}_Δa","deb":"{E}_Δb","dec":"{E}_Δc","dta":"a","dtb":"b","dtc":"c"}, [["dea", "{E}_Δa"], ["deb", "{E}_Δb"], ["dec", "{E}_Δc"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$E_{Δ" + String(x) + "}$ は Y の線間電圧と同じ所の電圧。平行四辺形の対角線", "大きさは $\\sqrt{3}$ 倍、位相は $30^\\circ$ 進み"], chk: {form: "u37s1ph", p: {k: k}}};
  }
  throw new Error("u37s1ph：条件に合う数字が見つからない");
}
// 37-2 負荷の変換 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u37_s2.py から作った。手で直さない（データを直して作り直す）。）
function tbU37s2_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU37s2_ratio(a){ var g = a.reduce(function(x, y){ return tbU37s2_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU37s2_par(a, b){ return a * b / (a + b); }
function tbU37s2_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU37s2_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU37s2_Qyd(r){
  var gcd = tbU37s2_gcd, ratio = tbU37s2_ratio, par = tbU37s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [3,6,9,12,15,18,24,30]);
    var X = pick(r, [3,6,9,12,15,18,24,30]);
    if (!(R != X)) continue;
    var _c = choices(r, [{t: "$" + fmt(3 * R) + " + j" + fmt(3 * X) + "\\,\\Omega$", v: fmt(3 * R) + "," + fmt(3 * X)}, {t: "$" + fmt(R / 3) + " + j" + fmt(X / 3) + "\\,\\Omega$", v: fmt(R / 3) + "," + fmt(X / 3), why: "3で割った。Y から Δ は3倍"}, {t: "$" + fmt(3 * R) + " + j" + fmt(X) + "\\,\\Omega$", v: fmt(3 * R) + "," + fmt(X), why: "抵抗の分だけ3倍した。リアクタンスの分も3倍"}, {t: "$" + fmt(R) + " + j" + fmt(X) + "\\,\\Omega$", v: fmt(R) + "," + fmt(X), why: "そのまま。Δ にするとインピーダンスが変わる"}]);
    return {form: "u37s2yd", text: "Y結線の平衡負荷の1つのインピーダンスは $" + fmt(R) + " + j" + fmt(X) + "\\,\\Omega$ である。これを Δ結線にした時、1つのインピーダンスはどれか。", fig: {kind: "u37s2both", L: tbU37s2_fig({"ya":"{Z}_Y","yb":"{Z}_Y","yc":"{Z}_Y","dab":"{Z}_Δ","dbc":"{Z}_Δ","dca":"{Z}_Δ"}, [["ya", fmt(R) + "+j" + fmt(X) + " Ω"], ["yb", fmt(R) + "+j" + fmt(X) + " Ω"], ["yc", fmt(R) + "+j" + fmt(X) + " Ω"], ["dab", "{Z}_Δ=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["Y から Δ はインピーダンスが3倍", "$3(" + fmt(R) + " + j" + fmt(X) + ") = " + fmt(3 * R) + " + j" + fmt(3 * X) + "\\,\\Omega$"], chk: {form: "u37s2yd", p: {R: R, X: X}}};
  }
  throw new Error("u37s2yd：条件に合う数字が見つからない");
}
function tbU37s2_Qdy(r){
  var gcd = tbU37s2_gcd, ratio = tbU37s2_ratio, par = tbU37s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [3,6,9,12,15,18,24,30]);
    var X = pick(r, [3,6,9,12,15,18,24,30]);
    if (!(R != X)) continue;
    var _c = choices(r, [{t: "$" + fmt(R / 3) + " + j" + fmt(X / 3) + "\\,\\Omega$", v: fmt(R / 3) + "," + fmt(X / 3)}, {t: "$" + fmt(3 * R) + " + j" + fmt(3 * X) + "\\,\\Omega$", v: fmt(3 * R) + "," + fmt(3 * X), why: "3倍した。Δ から Y は $\\dfrac{1}{3}$ 倍"}, {t: "$" + fmt(R / 3) + " + j" + fmt(X) + "\\,\\Omega$", v: fmt(R / 3) + "," + fmt(X), why: "抵抗の分だけ割った。リアクタンスの分も3で割る"}, {t: "$" + fmt(R) + " + j" + fmt(X) + "\\,\\Omega$", v: fmt(R) + "," + fmt(X), why: "そのまま。Y にするとインピーダンスが変わる"}]);
    return {form: "u37s2dy", text: "Δ結線の平衡負荷の1つのインピーダンスは $" + fmt(R) + " + j" + fmt(X) + "\\,\\Omega$ である。これを Y結線にした時、1つのインピーダンスはどれか。", fig: {kind: "u37s2both", L: tbU37s2_fig({"ya":"{Z}_Y","yb":"{Z}_Y","yc":"{Z}_Y","dab":"{Z}_Δ","dbc":"{Z}_Δ","dca":"{Z}_Δ"}, [["dab", fmt(R) + "+j" + fmt(X) + " Ω"], ["dbc", fmt(R) + "+j" + fmt(X) + " Ω"], ["dca", fmt(R) + "+j" + fmt(X) + " Ω"], ["ya", "{Z}_Y=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["Δ から Y はインピーダンスが $\\dfrac{1}{3}$ 倍", "$\\dfrac{" + fmt(R) + " + j" + fmt(X) + "}{3} = " + fmt(R / 3) + " + j" + fmt(X / 3) + "\\,\\Omega$"], chk: {form: "u37s2dy", p: {R: R, X: X}}};
  }
  throw new Error("u37s2dy：条件に合う数字が見つからない");
}
function tbU37s2_Qz(r){
  var gcd = tbU37s2_gcd, ratio = tbU37s2_ratio, par = tbU37s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var t = pick(r, [0,1,2,3,4,5,6,7]);
    var k = pick(r, [1,2,3]);
    var R = (3 * k * [3, 4, 6, 8, 5, 12, 8, 15][t]);
    var X = (3 * k * [4, 3, 8, 6, 12, 5, 15, 8][t]);
    var Z = (3 * k * [5, 5, 10, 10, 13, 13, 17, 17][t]);
    var ok = (Z / 3);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU37s2_three(ok, [{x: (3 * Z), why: "3倍した。Δ から Y は $\\dfrac{1}{3}$ 倍"}, {x: (Z), why: "Δ のインピーダンスの大きさのまま"}, {x: ((R + X) / 3), why: "数字のまま足した。大きさは $\\sqrt{R^2 + X^2}$"}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    return {form: "u37s2z", text: "Δ結線の平衡負荷の1つのインピーダンスは $" + fmt(R) + " + j" + fmt(X) + "\\,\\Omega$ である。これを Y結線にした時、1つのインピーダンスの大きさは何 Ω か。", fig: {kind: "u37s2both", L: tbU37s2_fig({"ya":"{Z}_Y","yb":"{Z}_Y","yc":"{Z}_Y","dab":"{Z}_Δ","dbc":"{Z}_Δ","dca":"{Z}_Δ"}, [["dab", fmt(R) + "+j" + fmt(X) + " Ω"], ["dbc", fmt(R) + "+j" + fmt(X) + " Ω"], ["dca", fmt(R) + "+j" + fmt(X) + " Ω"], ["ya", "{Z}_Y=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["Y にすると $\\dfrac{" + fmt(R) + " + j" + fmt(X) + "}{3} = " + fmt(R / 3) + " + j" + fmt(X / 3) + "\\,\\Omega$", "大きさは $\\sqrt{" + fmt(R / 3) + "^2 + " + fmt(X / 3) + "^2} = " + qv(ok, "O") + "$"], chk: {form: "u37s2z", p: {t: t, k: k}}};
  }
  throw new Error("u37s2z：条件に合う数字が見つからない");
}
// 37-3 静電容量の時 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u37_s3.py から作った。手で直さない（データを直して作り直す）。）
function tbU37s3_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU37s3_ratio(a){ var g = a.reduce(function(x, y){ return tbU37s3_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU37s3_par(a, b){ return a * b / (a + b); }
function tbU37s3_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU37s3_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU37s3_Qyd(r){
  var gcd = tbU37s3_gcd, ratio = tbU37s3_ratio, par = tbU37s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var c = pick(r, [3,6,9,12,15,30,45,60,90]);
    var _c = choices(r, [{t: "$" + fmt(c / 3) + "\\,\\mu\\mathrm{F}$", v: fmt(c / 3)}, {t: "$" + fmt(3 * c) + "\\,\\mu\\mathrm{F}$", v: fmt(3 * c), why: "容量を3倍した。3倍になるのはインピーダンス。容量では逆"}, {t: "$" + fmt(c) + "\\,\\mu\\mathrm{F}$", v: fmt(c), why: "そのまま。Δ にするとインピーダンスが変わる"}, {t: "$" + fmt(c) + "\\sqrt{3}\\,\\mu\\mathrm{F}$", v: fmt(c * Math.sqrt(3)), why: "$\\sqrt{3}$ 倍になるのは電源の電圧。負荷は Ω で3倍"}]);
    return {form: "u37s3yd", text: "Y結線の平衡負荷で、1つの負荷は静電容量 $" + fmt(c) + "\\,\\mu\\mathrm{F}$ のコンデンサである。これを Δ結線にした時、1つの静電容量はどれか。", fig: {kind: "u37s3cc", L: tbU37s3_fig({"ya":"{C}_Y","yb":"{C}_Y","yc":"{C}_Y","dab":"{C}_Δ","dbc":"{C}_Δ","dca":"{C}_Δ"}, [["ya", fmt(c) + " μF"], ["yb", fmt(c) + " μF"], ["yc", fmt(c) + " μF"], ["dab", "{C}_Δ=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["Ω に直すと $\\dfrac{1}{\\omega C}$。Δ ではその3倍 $\\dfrac{3}{\\omega C} = \\dfrac{1}{\\omega \\cdot \\dfrac{C}{3}}$", "容量に戻すと $\\dfrac{" + fmt(c) + "}{3} = " + fmt(c / 3) + "\\,\\mu\\mathrm{F}$"], chk: {form: "u37s3yd", p: {c: c}}};
  }
  throw new Error("u37s3yd：条件に合う数字が見つからない");
}
function tbU37s3_Qdy(r){
  var gcd = tbU37s3_gcd, ratio = tbU37s3_ratio, par = tbU37s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var c = pick(r, [3,6,9,12,15,30,45,60,90]);
    var _c = choices(r, [{t: "$" + fmt(3 * c) + "\\,\\mu\\mathrm{F}$", v: fmt(3 * c)}, {t: "$" + fmt(c / 3) + "\\,\\mu\\mathrm{F}$", v: fmt(c / 3), why: "容量を $\\dfrac{1}{3}$ 倍した。$\\dfrac{1}{3}$ 倍になるのはインピーダンス。容量では逆"}, {t: "$" + fmt(c) + "\\,\\mu\\mathrm{F}$", v: fmt(c), why: "そのまま。Y にするとインピーダンスが変わる"}, {t: "$\\dfrac{" + fmt(c) + "}{\\sqrt{3}}\\,\\mu\\mathrm{F}$", v: fmt(c / Math.sqrt(3)), why: "$\\sqrt{3}$ で割るのは電源の電圧。負荷は Ω で $\\dfrac{1}{3}$ 倍"}]);
    return {form: "u37s3dy", text: "Δ結線の平衡負荷で、1つの負荷は静電容量 $" + fmt(c) + "\\,\\mu\\mathrm{F}$ のコンデンサである。これを Y結線にした時、1つの静電容量はどれか。", fig: {kind: "u37s3cc", L: tbU37s3_fig({"ya":"{C}_Y","yb":"{C}_Y","yc":"{C}_Y","dab":"{C}_Δ","dbc":"{C}_Δ","dca":"{C}_Δ"}, [["dab", fmt(c) + " μF"], ["dbc", fmt(c) + " μF"], ["dca", fmt(c) + " μF"], ["ya", "{C}_Y=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["Ω に直すと $\\dfrac{1}{\\omega C}$。Y ではその $\\dfrac{1}{3}$ 倍 $\\dfrac{1}{\\omega \\cdot 3C}$", "容量に戻すと $3 \\times " + fmt(c) + " = " + fmt(3 * c) + "\\,\\mu\\mathrm{F}$"], chk: {form: "u37s3dy", p: {c: c}}};
  }
  throw new Error("u37s3dy：条件に合う数字が見つからない");
}
function tbU37s3_Qx(r){
  var gcd = tbU37s3_gcd, ratio = tbU37s3_ratio, par = tbU37s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var c = pick(r, [10,20,25,40,50,100]);
    var X = (1000 / c);
    var ok = (3000 / c);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU37s3_three(ok, [{x: (1000 / c), why: "Y の時のリアクタンスのまま。Δ では3倍"}, {x: (1000 / (3 * c)), why: "容量を3倍してから Ω に直した。Ω に直してから3倍"}, {x: (1000 * c), why: "$\\mu$ を $10^{-6}$ に直していない"}, {x: (3 * c), why: "容量を3倍しただけ。Ω に直す"}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    return {form: "u37s3x", text: "Y結線の平衡負荷で、1つの負荷は静電容量 $" + fmt(c) + "\\,\\mu\\mathrm{F}$ のコンデンサである。角周波数は $\\omega = 1000\\,\\mathrm{rad/s}$ である。これを Δ結線にした時、1つの容量性リアクタンスは何 Ω か。", fig: {kind: "u37s3cc", L: tbU37s3_fig({"ya":"{C}_Y","yb":"{C}_Y","yc":"{C}_Y","dab":"{C}_Δ","dbc":"{C}_Δ","dca":"{C}_Δ"}, [["ya", fmt(c) + " μF"], ["yb", fmt(c) + " μF"], ["yc", fmt(c) + " μF"], ["dab", "{X}_C=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["Y の1つ：$X_C = \\dfrac{1}{1000 \\times " + fmt(c) + " \\times 10^{-6}} = " + fmt(X) + "\\,\\Omega$", "Δ はその3倍：$3 \\times " + fmt(X) + " = " + qv(ok, "O") + "$"], chk: {form: "u37s3x", p: {c: c}}};
  }
  throw new Error("u37s3x：条件に合う数字が見つからない");
}
// 37-4 入れ子の負荷 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u37_s4.py から作った。手で直さない（データを直して作り直す）。）
function tbU37s4_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU37s4_ratio(a){ var g = a.reduce(function(x, y){ return tbU37s4_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU37s4_par(a, b){ return a * b / (a + b); }
function tbU37s4_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU37s4_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU37s4_Qser(r){
  var gcd = tbU37s4_gcd, ratio = tbU37s4_ratio, par = tbU37s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R1 = pick(r, [2,3,4,5,6,8,10,12,15,16,18,20,24,30,36,40,45,48,60]);
    var m = pick(r, [1,2,3,4,5,6,8,10,12,15,20]);
    var R2 = (3 * m);
    if (!(R1 <= 40 && R2 <= 60)) continue;
    var ok = (R1 + m);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU37s4_three(ok, [{x: (R1 + R2), why: "内側の Δ を Y にしていない。$\\dfrac{1}{3}$ 倍してから足す"}, {x: (R1 + 3 * R2), why: "Δ から Y を3倍にした"}, {x: (m), why: "外側の $R_1$ を足していない。直列なので足す"}, {x: (R1 * m / (R1 + m)), why: "並列にした。外側の線と内側の Y は直列"}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    return {form: "u37s4ser", text: "図の負荷は、それぞれの線に $R_1 = " + fmt(R1) + "\\,\\Omega$ の抵抗が直列に入り、その先が抵抗 $R_2 = " + fmt(R2) + "\\,\\Omega$ の Δ結線になっている。全体を Y結線にした時、1相の抵抗は何 Ω か。", fig: {kind: "u37s4nest", L: tbU37s4_fig({"ta":"a","tb":"b","tc":"c","zla":"{Z}_1","zlb":"{Z}_1","zlc":"{Z}_1","za":"{Z}_2","zb":"{Z}_2","zc":"{Z}_2","nta":"a","ntb":"b","ntc":"c","nzla":"{Z}_1","nzlb":"{Z}_1","nzlc":"{Z}_1","nza":"{Z}_2/3","nzb":"{Z}_2/3","nzc":"{Z}_2/3"}, [["zla", "{R}_1=" + qf(R1, "O")], ["zlb", "{R}_1"], ["zlc", "{R}_1"], ["za", "{R}_2=" + qf(R2, "O")], ["zb", "{R}_2"], ["zc", "{R}_2"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["内側の Δ を Y に：$\\dfrac{" + fmt(R2) + "}{3} = " + fmt(m) + "\\,\\Omega$", "外側と直列：$" + fmt(R1) + " + " + fmt(m) + " = " + qv(ok, "O") + "$"], chk: {form: "u37s4ser", p: {R1: R1, m: m}}};
  }
  throw new Error("u37s4ser：条件に合う数字が見つからない");
}
function tbU37s4_Qpar(r){
  var gcd = tbU37s4_gcd, ratio = tbU37s4_ratio, par = tbU37s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [2,3,4,5,6,8,10,12,15,16,18,20,24,25,30,35,36,40,45,48,50,60,70,75,80,90,100]);
    var y = pick(r, [2,3,4,5,6,8,10,12,15,16,18,20,24,25,30]);
    var y3 = (3 * y);
    if (!(R != y3 && R <= 90)) continue;
    var ok = (R * y3 / (R + y3));
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU37s4_three(ok, [{x: (R + y3), why: "並列でなく直列に足した"}, {x: (y3), why: "中の Y を Δ にしただけで、外の Δ との並列にしていない"}, {x: (R * y / (R + y)), why: "中の Y を3倍せずに、そのまま並列にした"}, {x: (R), why: "外の Δ の抵抗のまま"}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    return {form: "u37s4par", text: "Δ結線の負荷（1つの抵抗 $" + fmt(R) + "\\,\\Omega$）の中に、同じ端子につながる Y結線の負荷（1つの抵抗 $" + fmt(y) + "\\,\\Omega$）がある。全体を1つの Δ結線にまとめた時、1つの抵抗は何 Ω か。", fig: {kind: "u37s4dy", L: tbU37s4_fig({"ta":"a","tb":"b","tc":"c","zla":"{Z}_1","zlb":"{Z}_1","zlc":"{Z}_1","za":"{Z}_2","zb":"{Z}_2","zc":"{Z}_2","nta":"a","ntb":"b","ntc":"c","nzla":"{Z}_1","nzlb":"{Z}_1","nzlc":"{Z}_1","nza":"{Z}_2/3","nzb":"{Z}_2/3","nzc":"{Z}_2/3"}, [["dab", fmt(R) + " Ω"], ["dbc", fmt(R) + " Ω"], ["dca", fmt(R) + " Ω"], ["ya", fmt(y) + " Ω"], ["yb", fmt(y) + " Ω"], ["yc", fmt(y) + " Ω"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["中の Y を Δ に：$3 \\times " + fmt(y) + " = " + fmt(y3) + "\\,\\Omega$", "外の Δ と並列：$\\dfrac{" + fmt(R) + " \\times " + fmt(y3) + "}{" + fmt(R) + " + " + fmt(y3) + "} = " + qv(ok, "O") + "$"], chk: {form: "u37s4par", p: {R: R, y: y}}};
  }
  throw new Error("u37s4par：条件に合う数字が見つからない");
}
function tbU37s4_Qzc(r){
  var gcd = tbU37s4_gcd, ratio = tbU37s4_ratio, par = tbU37s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [1,2,3,4,5,6]);
    var b = pick(r, [1,2,3,4,5,6]);
    var c = pick(r, [1,2,3,4,5,6]);
    var d = pick(r, [1,2,3,4,5,6]);
    if (!(c != d && a != c)) continue;
    var _c = choices(r, [{t: "$" + fmt(a + c) + " + j" + fmt(b + d) + "\\,\\Omega$", v: fmt(a + c) + "," + fmt(b + d)}, {t: "$" + fmt(a + 3 * c) + " + j" + fmt(b + 3 * d) + "\\,\\Omega$", v: fmt(a + 3 * c) + "," + fmt(b + 3 * d), why: "内側の Δ を Y にしていない。$\\dfrac{1}{3}$ 倍してから足す"}, {t: "$" + fmt(a + 9 * c) + " + j" + fmt(b + 9 * d) + "\\,\\Omega$", v: fmt(a + 9 * c) + "," + fmt(b + 9 * d), why: "Δ から Y を3倍にした"}, {t: "$" + fmt(c) + " + j" + fmt(d) + "\\,\\Omega$", v: fmt(c) + "," + fmt(d), why: "外側の線のインピーダンスを足していない"}]);
    return {form: "u37s4zc", text: "図の負荷は、それぞれの線に $" + fmt(a) + " + j" + fmt(b) + "\\,\\Omega$ のインピーダンスが直列に入り、その先が Δ結線（1つのインピーダンス $" + fmt(3 * c) + " + j" + fmt(3 * d) + "\\,\\Omega$）になっている。全体を Y結線にした時、1相のインピーダンスはどれか。", fig: {kind: "u37s4nest", L: tbU37s4_fig({"ta":"a","tb":"b","tc":"c","zla":"{Z}_1","zlb":"{Z}_1","zlc":"{Z}_1","za":"{Z}_2","zb":"{Z}_2","zc":"{Z}_2","nta":"a","ntb":"b","ntc":"c","nzla":"{Z}_1","nzlb":"{Z}_1","nzlc":"{Z}_1","nza":"{Z}_2/3","nzb":"{Z}_2/3","nzc":"{Z}_2/3"}, [["zla", fmt(a) + "+j" + fmt(b) + " Ω"], ["zlb", fmt(a) + "+j" + fmt(b) + " Ω"], ["zlc", fmt(a) + "+j" + fmt(b) + " Ω"], ["za", fmt(3 * c) + "+j" + fmt(3 * d) + " Ω"], ["zb", "{Z}"], ["zc", "{Z}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["内側の Δ を Y に：$\\dfrac{" + fmt(3 * c) + " + j" + fmt(3 * d) + "}{3} = " + fmt(c) + " + j" + fmt(d) + "\\,\\Omega$", "外側と直列：$(" + fmt(a) + " + j" + fmt(b) + ") + (" + fmt(c) + " + j" + fmt(d) + ") = " + fmt(a + c) + " + j" + fmt(b + d) + "\\,\\Omega$"], chk: {form: "u37s4zc", p: {a: a, b: b, c: c, d: d}}};
  }
  throw new Error("u37s4zc：条件に合う数字が見つからない");
}
var GEN = {
  // 37-1 電源の変換
  1: function(r, lv){ return pick(r, lv && {b: [tbU37s1_Qyd, tbU37s1_Qyd, tbU37s1_Qyd], c: [tbU37s1_Qdy, tbU37s1_Qdy, tbU37s1_Qdy], a: [tbU37s1_Qph, tbU37s1_Qph]}[lv] || [tbU37s1_Qyd, tbU37s1_Qyd, tbU37s1_Qyd, tbU37s1_Qdy, tbU37s1_Qdy, tbU37s1_Qdy, tbU37s1_Qph, tbU37s1_Qph])(r); },
  // 37-2 負荷の変換
  2: function(r, lv){ return pick(r, lv && {b: [tbU37s2_Qyd, tbU37s2_Qyd, tbU37s2_Qyd], c: [tbU37s2_Qdy, tbU37s2_Qdy, tbU37s2_Qdy], a: [tbU37s2_Qz, tbU37s2_Qz]}[lv] || [tbU37s2_Qyd, tbU37s2_Qyd, tbU37s2_Qyd, tbU37s2_Qdy, tbU37s2_Qdy, tbU37s2_Qdy, tbU37s2_Qz, tbU37s2_Qz])(r); },
  // 37-3 静電容量の時
  3: function(r, lv){ return pick(r, lv && {b: [tbU37s3_Qyd, tbU37s3_Qyd, tbU37s3_Qyd], c: [tbU37s3_Qdy, tbU37s3_Qdy, tbU37s3_Qdy], a: [tbU37s3_Qx, tbU37s3_Qx]}[lv] || [tbU37s3_Qyd, tbU37s3_Qyd, tbU37s3_Qyd, tbU37s3_Qdy, tbU37s3_Qdy, tbU37s3_Qdy, tbU37s3_Qx, tbU37s3_Qx])(r); },
  // 37-4 入れ子の負荷
  4: function(r, lv){ return pick(r, lv && {b: [tbU37s4_Qser, tbU37s4_Qser, tbU37s4_Qser], c: [tbU37s4_Qpar, tbU37s4_Qpar, tbU37s4_Qpar], a: [tbU37s4_Qzc, tbU37s4_Qzc]}[lv] || [tbU37s4_Qser, tbU37s4_Qser, tbU37s4_Qser, tbU37s4_Qpar, tbU37s4_Qpar, tbU37s4_Qpar, tbU37s4_Qzc, tbU37s4_Qzc])(r); }
};

return {kinds: KINDS, flowk: FLOWK, gen: GEN, data: {"slides":[{"id":"t37s1e","scene":"t37s1e","kind":"u37s1esw","lab":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","vab":"{V}_ab","dea":"{E}_Δa","deb":"{E}_Δb","dec":"{E}_Δc","dta":"a","dtb":"b","dtc":"c","a1":"{E}_a","a1l":1,"a1g":0,"a1c":"black","a2":"{E}_b","a2l":1,"a2g":-120,"a2c":"black","a4":"-{E}_b","a4l":1,"a4g":60,"a4k":"dash","a4c":"grey","a5":"{E}_Δa","a5l":1.732,"a5g":30,"a5c":"blue","pg1ab":"a1,a4","g2":"","g2f":0,"g2t":30},"viewbox":"-36 79 1469 697","band":{"want":"電源を Y から Δ、Δ から Y にした時の電圧","ans":"Y→Δ は $\\sqrt{3}$ 倍で $30^\\circ$ 進む。Δ→Y は $\\dfrac{1}{\\sqrt{3}}$ 倍","full":"Δ の電源 E_Δa は、Y の線間電圧 V_ab と同じ2本の線の間の電圧。だから Y→Δ は大きさ √3 倍で、位相が 30° 進む。Δ→Y は大きさ 1/√3 倍。"},"narr":{"start":{"co":1,"t":0,"a1d":0,"a2d":0,"a4d":0,"a5d":0,"pg1d":0,"g2d":0},"steps":[{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"左の Y の電源を、右の Δ の電源にします。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Src","DSrc"]},{"text":"Δ の電源 $E_{Δa}$ は、a と b の線の間にあります。Y の線間電圧 $V_{ab}$ と同じ所の電圧です。","at":{"強調":1.0,"式":1.0},"after":["強調"],"emph":["Dea","Vab","Ea","Eb","Deb","Dec"],"eq":[{"cont":false,"items":[["E_{Δa} = V_{ab} = E_a - E_b"]]}],"emphPre":["Dea","Vab","Deb","Dec"]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"ベクトル図で見ます。$E_a$ と $-E_b$ の平行四辺形の対角線です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":2,"move":"pv","emph":["A1","A4","A5","Pg1","A2"]},{"text":"$E_{Δa}$ は $E_a$ の $\\sqrt{3}$ 倍で、位相は $30^\\circ$ 進みます。","at":{"動き":1.0,"強調":1.0,"式":1.0},"after":[],"move":"g","emph":["A5","G2","A1","Dea","Deb","Dec"],"eq":[{"cont":false,"items":[["E_{Δa} = \\sqrt{3}E_a"]]}]},{"text":"b 相、c 相も同じです。大きさが $\\sqrt{3}$ 倍、位相が $30^\\circ$ 進みます。","at":{"強調":1.0},"after":[],"emph":["A5"]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"逆に、Δ の電源を Y にすると、大きさは $\\dfrac{1}{\\sqrt{3}}$ 倍です。","at":{"道筋":1.0,"答え":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":3,"ans":true,"emph":["A1","A5","Dea","Deb","Dec"],"eq":[{"cont":false,"items":[["E_a = \\dfrac{E_{Δa}}{\\sqrt{3}}"]]}],"emphPre":["A1","A5"]}]}],"groups":{"La":["lna","tat0","tat1","tra","sdwa"],"Ia":["iaa","iaa:h","iat0","iat1"],"Lb":["lnb","tbt0","tbt1","trb","sdwb"],"Ib":["iab","iab:h","ibt0","ibt1"],"Lc":["lnc","tct0","tct1","trc","sdwc"],"Ic":["iac","iac:h","ict0","ict1"],"Src":["sya","syea","syeas","syva","syva:h","eat0","eat1","syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","syc","syec","syecs","syvc","syvc:h","ect0","ect1","sn","sda","sdea","sdeas","sdb","sdeb","sdebs","sdc","sdec","sdecs"],"Ea":["sya","syea","syeas","syva","syva:h","eat0","eat1","sda","sdea","sdeas"],"Isa":["isaa","isaa:h","isat0","isat1"],"Eb":["syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","sdb","sdeb","sdebs"],"Isb":["isab","isab:h","isbt0","isbt1"],"Ec":["syc","syec","syecs","syvc","syvc:h","ect0","ect1","sdc","sdec","sdecs"],"Isc":["isac","isac:h","isct0","isct1"],"Vab":["vab","vab:h","vabt0","vabt1"],"Vbc":["vbc","vbc:h","vbct0","vbct1"],"Vca":["vca","vca:h","vcat0","vcat1"],"Ph":["sya","syea","lna","lya","lyza","sda","sdea","sdwa"],"Dla":["qlna","qdtat0","qdtat1","qtra","qsdwa"],"Dia":["qiaa","qiaa:h","qdiat0","qdiat1"],"Dlb":["qlnb","qdtbt0","qdtbt1","qtrb","qsdwb"],"Dib":["qiab","qiab:h","qdibt0","qdibt1"],"Dlc":["qlnc","qdtct0","qdtct1","qtrc","qsdwc"],"Dic":["qiac","qiac:h","qdict0","qdict1"],"DSrc":["qsya","qsyea","qsyeas","qsyva","qsyva:h","qdeat0","qdeat1","qsyb","qsyeb","qsyebs","qsyvb","qsyvb:h","qdebt0","qdebt1","qsyc","qsyec","qsyecs","qsyvc","qsyvc:h","qdect0","qdect1","qsn","qsda","qsdea","qsdeas","qsdb","qsdeb","qsdebs","qsdc","qsdec","qsdecs"],"Dea":["qsya","qsyea","qsyeas","qsyva","qsyva:h","qdeat0","qdeat1","qsda","qsdea","qsdeas"],"Disa":["qisaa","qisaa:h","qdisat0","qdisat1"],"Deb":["qsyb","qsyeb","qsyebs","qsyvb","qsyvb:h","qdebt0","qdebt1","qsdb","qsdeb","qsdebs"],"Disb":["qisab","qisab:h","qdisbt0","qdisbt1"],"Dec":["qsyc","qsyec","qsyecs","qsyvc","qsyvc:h","qdect0","qdect1","qsdc","qsdec","qsdecs"],"Disc":["qisac","qisac:h","qdisct0","qdisct1"],"Dvab":["qvab","qvab:h","qdvabt0","qdvabt1"],"Dvbc":["qvbc","qvbc:h","qdvbct0","qdvbct1"],"Dvca":["qvca","qvca:h","qdvcat0","qdvcat1"],"DPh":["qsya","qsyea","qlna","qlya","qlyza","qsda","qsdea","qsdwa"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"pv":{"to":{"t":1,"a1d":1,"a2d":1,"a4d":1,"pg1d":1,"a5d":1},"dur":0.8},"g":{"to":{"g2d":1},"dur":0.5}},"route":[]}},{"id":"t37s1x","scene":"t37s1x","kind":"u37s1two","lab":{"ea":["{E}_a=?","{E}_a=100√3 V"],"eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","vab":null,"dea":"{E}_Δa=300 V","deb":"{E}_Δb","dec":"{E}_Δc","dta":"a","dtb":"b","dtc":"c"},"viewbox":"-36 79 1469 697","band":{"want":"Y にした時の電源の電圧","known":"Δ の電源 $E_{Δa} = 300\\,\\mathrm{V}$","ans":"$E_a = 100\\sqrt{3}\\,\\mathrm{V}$"},"narr":{"start":{"co":1,"eav":0},"steps":[{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"求めるのは、Δ の電源を Y にした時の電圧 $E_a$ です。","at":{"強調":1.0},"after":[],"emph":["Ea"]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"Δ から Y にすると、大きさは $\\dfrac{1}{\\sqrt{3}}$ 倍です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Dea","Ea"]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"$\\sqrt{3}$ で割ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":2,"emph":["Ea"],"eq":[{"cont":false,"items":[["E_a = \\dfrac{300}{\\sqrt{3}} = \\dfrac{300\\sqrt{3}}{3}"],["= 100\\sqrt{3}\\,\\mathrm{V}"]]}],"move":"e","ans":true,"emphPre":["Ea"]}]}],"groups":{"La":["lna","tat0","tat1","tra","sdwa"],"Ia":["iaa","iaa:h","iat0","iat1"],"Lb":["lnb","tbt0","tbt1","trb","sdwb"],"Ib":["iab","iab:h","ibt0","ibt1"],"Lc":["lnc","tct0","tct1","trc","sdwc"],"Ic":["iac","iac:h","ict0","ict1"],"Src":["sya","syea","syeas","syva","syva:h","eat0","eat1","syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","syc","syec","syecs","syvc","syvc:h","ect0","ect1","sn","sda","sdea","sdeas","sdb","sdeb","sdebs","sdc","sdec","sdecs"],"Ea":["sya","syea","syeas","syva","syva:h","eat0","eat1","sda","sdea","sdeas"],"Isa":["isaa","isaa:h","isat0","isat1"],"Eb":["syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","sdb","sdeb","sdebs"],"Isb":["isab","isab:h","isbt0","isbt1"],"Ec":["syc","syec","syecs","syvc","syvc:h","ect0","ect1","sdc","sdec","sdecs"],"Isc":["isac","isac:h","isct0","isct1"],"Vab":["vab","vab:h","vabt0","vabt1"],"Vbc":["vbc","vbc:h","vbct0","vbct1"],"Vca":["vca","vca:h","vcat0","vcat1"],"Ph":["sya","syea","lna","lya","lyza","sda","sdea","sdwa"],"Dla":["qlna","qdtat0","qdtat1","qtra","qsdwa"],"Dia":["qiaa","qiaa:h","qdiat0","qdiat1"],"Dlb":["qlnb","qdtbt0","qdtbt1","qtrb","qsdwb"],"Dib":["qiab","qiab:h","qdibt0","qdibt1"],"Dlc":["qlnc","qdtct0","qdtct1","qtrc","qsdwc"],"Dic":["qiac","qiac:h","qdict0","qdict1"],"DSrc":["qsya","qsyea","qsyeas","qsyva","qsyva:h","qdeat0","qdeat1","qsyb","qsyeb","qsyebs","qsyvb","qsyvb:h","qdebt0","qdebt1","qsyc","qsyec","qsyecs","qsyvc","qsyvc:h","qdect0","qdect1","qsn","qsda","qsdea","qsdeas","qsdb","qsdeb","qsdebs","qsdc","qsdec","qsdecs"],"Dea":["qsya","qsyea","qsyeas","qsyva","qsyva:h","qdeat0","qdeat1","qsda","qsdea","qsdeas"],"Disa":["qisaa","qisaa:h","qdisat0","qdisat1"],"Deb":["qsyb","qsyeb","qsyebs","qsyvb","qsyvb:h","qdebt0","qdebt1","qsdb","qsdeb","qsdebs"],"Disb":["qisab","qisab:h","qdisbt0","qdisbt1"],"Dec":["qsyc","qsyec","qsyecs","qsyvc","qsyvc:h","qdect0","qdect1","qsdc","qsdec","qsdecs"],"Disc":["qisac","qisac:h","qdisct0","qdisct1"],"Dvab":["qvab","qvab:h","qdvabt0","qdvabt1"],"Dvbc":["qvbc","qvbc:h","qdvbct0","qdvbct1"],"Dvca":["qvca","qvca:h","qdvcat0","qdvcat1"],"DPh":["qsya","qsyea","qlna","qlya","qlyza","qsda","qsdea","qsdwa"]},"moves":{"e":{"to":{"eav":1},"dur":0.5}},"route":[]}},{"id":"t37s2e","scene":"t37s2e","kind":"u37s2both","lab":{"ya":["{Z}_Y","2+j5 Ω"],"yb":["{Z}_Y","2+j5 Ω"],"yc":["{Z}_Y","2+j5 Ω"],"dab":["{Z}_Δ","6+j15 Ω"],"dbc":["{Z}_Δ","6+j15 Ω"],"dca":["{Z}_Δ","6+j15 Ω"]},"viewbox":"336 204 866 997","band":{"want":"負荷を Y から Δ、Δ から Y にした時のインピーダンス","ans":"Y→Δ は3倍、Δ→Y は $\\dfrac{1}{3}$ 倍","full":"負荷の Y を Δ にするとインピーダンスは3倍、Δ を Y にすると 1/3 倍。j の付くインピーダンスでも、抵抗の分とリアクタンスの分をどちらも3倍する。"},"narr":{"start":{"co":1,"yav":0,"ybv":0,"ycv":0,"dabv":0,"dbcv":0,"dcav":0},"steps":[{"cap":null,"eqp":null,"vid":[8,24],"sents":[{"text":"負荷の Y を Δ にすると、インピーダンスは3倍です。直流の抵抗の時と同じです。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["YA","YB","YC","DAB","DBC","DCA"],"eq":[{"cont":false,"items":[["Z_Δ = 3Z_Y"]]}]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"逆に、Δ を Y にすると $\\dfrac{1}{3}$ 倍です。Δ の方が大きくなります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["DAB","DBC","DCA","YA","YC","YB"],"eq":[{"cont":false,"items":[["Z_Y = \\dfrac{Z_Δ}{3}"]]}],"emphPre":["DAB","DBC","DCA"]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"抵抗とコイルの直列のように、j の付くインピーダンスでも同じです。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":3,"move":"val","emph":["YA","DAB"]},{"text":"抵抗の分もリアクタンスの分も、どちらも3倍します。","at":{"答え":1.0,"強調":1.0,"式":1.0},"after":[],"ans":true,"emph":["DAB","DBC","DCA"],"eq":[{"cont":false,"items":[["3(2 + j5) = 6 + j15\\,\\Omega"]]}]}]}],"groups":{"YA":["ya","yat0","yat1"],"YC":["yc","yct0","yct1"],"YB":["yb","ybt0","ybt1"],"Ta":["tma","tma:t","tmax1","tmax1:t"],"Tc":["tmc","tmc:t","tmcx1","tmcx1:t"],"Tb":["tmb","tmb:t","tmbx1","tmbx1:t"],"DBC":["dbcx1","dbcx1t0","dbcx1t1"],"DAB":["dabx1","dabx1t0","dabx1t1"],"DCA":["dcax1","dcax1t0","dcax1t1"]},"moves":{"val":{"to":{"yav":1,"ybv":1,"ycv":1,"dabv":1,"dbcv":1,"dcav":1},"dur":0.6}},"route":[]}},{"id":"t37s2x","scene":"t37s2x","kind":"u37s2both","lab":{"ya":["{Z}_Y=?","6+j4 Ω"],"yb":"{Z}_Y","yc":"{Z}_Y","dab":"18+j12 Ω","dbc":"18+j12 Ω","dca":"18+j12 Ω"},"viewbox":"336 204 866 997","band":{"want":"Y にした時の1つのインピーダンス","known":"Δ の1つのインピーダンス $18 + j12\\,\\Omega$","ans":"$6 + j4\\,\\Omega$"},"narr":{"start":{"co":1,"yav":0},"steps":[{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"求めるのは、Y にした時の1つのインピーダンスです。","at":{"強調":1.0},"after":[],"emph":["YA"]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"Δ から Y にすると、$\\dfrac{1}{3}$ 倍です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["DAB","DBC","DCA"]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"抵抗の分もリアクタンスの分も、3で割ります。","at":{"道筋":1.0,"式":1.0,"動き":1.0,"答え":1.0,"強調":1.0},"after":["動き","答え","強調"],"route":2,"eq":[{"cont":false,"items":[["\\dfrac{18 + j12}{3} = 6 + j4\\,\\Omega"]]}],"move":"y","ans":true,"emph":["YA"]}]}],"groups":{"YA":["ya","yat0","yat1"],"YC":["yc","yct0","yct1"],"YB":["yb","ybt0","ybt1"],"Ta":["tma","tma:t","tmax1","tmax1:t"],"Tc":["tmc","tmc:t","tmcx1","tmcx1:t"],"Tb":["tmb","tmb:t","tmbx1","tmbx1:t"],"DBC":["dbcx1","dbcx1t0","dbcx1t1"],"DAB":["dabx1","dabx1t0","dabx1t1"],"DCA":["dcax1","dcax1t0","dcax1t1"]},"moves":{"y":{"to":{"yav":1},"dur":0.5}},"route":[]}},{"id":"t37s3e","scene":"t37s3e","kind":"u37s3cc","lab":{"ya":"{C}","yb":"{C}","yc":"{C}","dab":["{C}_Δ=?","{C}/3"],"dbc":["{C}_Δ=?","{C}/3"],"dca":["{C}_Δ=?","{C}/3"]},"viewbox":"441 204 646 1003","band":{"want":"静電容量で与えられた負荷の Δ-Y 変換","ans":"Ω に直してから変換する。容量では Y→Δ が $\\dfrac{1}{3}$ 倍、Δ→Y が3倍","full":"3倍になるのはインピーダンス。静電容量で与えられた時は、Ω（1/(ωC)）に直してから3倍し、容量に戻す。容量では逆に、Y→Δ は 1/3 倍、Δ→Y は3倍になる。"},"narr":{"start":{"co":1,"dabv":0,"dbcv":0,"dcav":0},"steps":[{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"負荷がコンデンサで、静電容量 $C$ で与えられた時は気をつけます。Y を Δ にして $3C$ とすると間違えます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["YA","YB","YC","DBC","DAB","DCA"]},{"text":"3倍になるのはインピーダンスです。先に Ω に直します。","at":{"強調":1.0,"式":1.0},"after":["強調"],"emph":["YA","YC","YB","DBC","DAB","DCA"],"eq":[{"cont":false,"items":[["X_C = \\dfrac{1}{\\omega C}"]]}],"emphPre":["YA"]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"Ω に直してから3倍します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["DAB","DBC","DCA","YA","YC","YB"],"eq":[{"cont":false,"items":[["3X_C = \\dfrac{3}{\\omega C}"]]}],"emphPre":["DAB","DBC","DCA"]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"容量に戻すと、分母の $\\omega$ の後ろが $\\dfrac{C}{3}$ です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"move":"val","emph":["DAB","DBC","DCA","YA","YC","YB"],"eq":[{"cont":false,"items":[["\\dfrac{3}{\\omega C} = \\dfrac{1}{\\omega \\cdot \\dfrac{C}{3}}"]]}]},{"text":"容量では逆に、Y から Δ は $\\dfrac{1}{3}$ 倍、Δ から Y は3倍です。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["YA","DAB"]}]}],"groups":{"YA":["ya","yat0","yat1","ya:b","ya:l1","ya:l2"],"YC":["yc","yct0","yct1","yc:b","yc:l1","yc:l2"],"YB":["yb","ybt0","ybt1","yb:b","yb:l1","yb:l2"],"Ta":["tma","tma:t","tmax1","tmax1:t"],"Tc":["tmc","tmc:t","tmcx1","tmcx1:t"],"Tb":["tmb","tmb:t","tmbx1","tmbx1:t"],"DBC":["dbcx1","dbcx1t0","dbcx1t1","dbcx1:b","dbcx1:l1","dbcx1:l2"],"DAB":["dabx1","dabx1t0","dabx1t1","dabx1:b","dabx1:l1","dabx1:l2"],"DCA":["dcax1","dcax1t0","dcax1t1","dcax1:b","dcax1:l1","dcax1:l2"]},"moves":{"val":{"to":{"dabv":1,"dbcv":1,"dcav":1},"dur":0.6}},"route":[]}},{"id":"t37s3x","scene":"t37s3x","kind":"u37s3cc","lab":{"ya":["{C}_Y=?","30 μF"],"yb":"{C}_Y","yc":"{C}_Y","dab":"10 μF","dbc":"10 μF","dca":"10 μF"},"viewbox":"441 204 646 1003","band":{"want":"Y にした時の静電容量","known":"Δ の1つの静電容量 $10\\,\\mu\\mathrm{F}$","ans":"$30\\,\\mu\\mathrm{F}$"},"narr":{"start":{"co":1,"yav":0},"steps":[{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"求めるのは、Y にした時の1つの静電容量です。","at":{"強調":1.0},"after":[],"emph":["YA"]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"Δ から Y にすると、インピーダンスは $\\dfrac{1}{3}$ 倍です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["DAB","DBC","DCA"],"eq":[{"cont":false,"items":[["\\dfrac{1}{3} \\times \\dfrac{1}{\\omega C} = \\dfrac{1}{\\omega \\cdot 3C}"]]}]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"容量に戻すと $3C$ です。","at":{"道筋":1.0,"式":1.0,"動き":1.0,"答え":1.0,"強調":1.0},"after":["動き","答え","強調"],"route":2,"eq":[{"cont":false,"items":[["3 \\times 10 = 30\\,\\mu\\mathrm{F}"]]}],"move":"y","ans":true,"emph":["YA"]}]}],"groups":{"YA":["ya","yat0","yat1","ya:b","ya:l1","ya:l2"],"YC":["yc","yct0","yct1","yc:b","yc:l1","yc:l2"],"YB":["yb","ybt0","ybt1","yb:b","yb:l1","yb:l2"],"Ta":["tma","tma:t","tmax1","tmax1:t"],"Tc":["tmc","tmc:t","tmcx1","tmcx1:t"],"Tb":["tmb","tmb:t","tmbx1","tmbx1:t"],"DBC":["dbcx1","dbcx1t0","dbcx1t1","dbcx1:b","dbcx1:l1","dbcx1:l2"],"DAB":["dabx1","dabx1t0","dabx1t1","dabx1:b","dabx1:l1","dabx1:l2"],"DCA":["dcax1","dcax1t0","dcax1t1","dcax1:b","dcax1:l1","dcax1:l2"]},"moves":{"y":{"to":{"yav":1},"dur":0.5}},"route":[]}},{"id":"t37s4e","scene":"t37s4e","kind":"u37s4esw","lab":{"ta":"a","tb":"b","tc":"c","zla":"{Z}_1","zlb":"{Z}_1","zlc":"{Z}_1","za":"{Z}_2","zb":"{Z}_2","zc":"{Z}_2","nta":"a","ntb":"b","ntc":"c","nzla":"{Z}_1","nzlb":"{Z}_1","nzlc":"{Z}_1","nza":"{Z}_2/3","nzb":"{Z}_2/3","nzc":"{Z}_2/3","dab":"{Z}_2","dbc":"{Z}_2","dca":"{Z}_2","ya":"{Z}_1","yb":"{Z}_1","yc":"{Z}_1","qab":"{Z}_Δ","qbc":"{Z}_Δ","qca":"{Z}_Δ"},"viewbox":"407 175 931 618","band":{"want":"入れ子になった負荷のまとめ方","ans":"内側から変換する。外側と直列か並列になる","full":"入れ子の負荷は内側から変換する。外側の線に Z1、内側が Δ（Z2）なら、内側を Y（Z2/3）にして Z1 と直列。Δ（Z2）の中に Y（Z1）があれば、中の Y を Δ（3Z1）にして外の Δ と並列。"},"narr":{"start":{"co":1,"t":0},"steps":[{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"外側の線に $Z_1$ が直列に入り、内側が Δ の負荷です。外側は、このままでは変換できません。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Zla","Zlb","Zlc","Za","Zb","Zc"]},{"text":"内側の Δ を Y にします。$\\dfrac{1}{3}$ 倍です。","at":{"動き":1.0,"強調":1.0,"式":1.0},"after":[],"move":"y","emph":["Nza","Nzb","Nzc"],"eq":[{"cont":false,"items":[["Z_2 \\to \\dfrac{Z_2}{3}"]]}]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"1つの相は、$Z_1$ と $\\dfrac{Z_2}{3}$ の直列です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Nzla","Nza","Nzlb","Nzlc","Nzb","Nzc"],"eq":[{"cont":false,"items":[["Z_1 + \\dfrac{Z_2}{3}"]]}]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"Δ の中に Y がある時は、中の Y を Δ にします。3倍です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"move":"dy","emph":["YA","YB","YC"],"eq":[{"cont":false,"items":[["Z_1 \\to 3Z_1"]]}]},{"text":"変換した Δ は、外の Δ と同じ2つの端子の間に入るので、並列です。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["DAB","DBC","DCA","YA","YB","YC"],"eq":[{"cont":false,"items":[["\\dfrac{3Z_1 \\times Z_2}{3Z_1 + Z_2}"]]}]},{"text":"1つの Δ にまとまります。","at":{"動き":1.0,"答え":1.0,"強調":1.0},"after":[],"move":"dm","ans":true,"emph":["QAB","QBC","QCA"]}]}],"groups":{"La":["lna","tat0","tat1","tma","ldwa"],"Ia":["iaa","iaa:h","iat0","iat1"],"Zla":["zla","zlat0","zlat1"],"Lb":["lnb","tbt0","tbt1","tmb"],"Ib":["iab","iab:h","ibt0","ibt1"],"Zlb":["zlb","zlbt0","zlbt1"],"Lc":["lnc","tct0","tct1","tmc","ldwc"],"Ic":["iac","iac:h","ict0","ict1"],"Zlc":["zlc","zlct0","zlct1"],"Load":["lya","lyza","zat0","zat1","lyb","lyzb","zbt0","zbt1","lyc","lyzc","zct0","zct1","ln2","lda","ldza","ldb","ldzb","ldc","ldzc"],"Za":["lya","lyza","zat0","zat1","lda","ldza"],"Zb":["lyb","lyzb","zbt0","zbt1","ldb","ldzb"],"Zc":["lyc","lyzc","zct0","zct1","ldc","ldzc"],"Iab":["ipha","ipha:h","iabt0","iabt1"],"Ibc":["iphb","iphb:h","ibct0","ibct1"],"Ica":["iphc","iphc:h","icat0","icat1"],"Vab":["vab","vab:h","vabt0","vabt1"],"Vbc":["vbc","vbc:h","vbct0","vbct1"],"Vca":["vca","vca:h","vcat0","vcat1"],"Ph":["sya","syea","lna","lya","lyza","lda","ldza","ldwa"],"Nla":["lnax1","ntatx10","ntatx11","tmax1","ldwax1"],"Nia":["iaax1","iaax1:h","niatx10","niatx11"],"Nzla":["zlax1","nzlatx10","nzlatx11"],"Nlb":["lnbx1","ntbtx10","ntbtx11","tmbx1"],"Nib":["iabx1","iabx1:h","nibtx10","nibtx11"],"Nzlb":["zlbx1","nzlbtx10","nzlbtx11"],"Nlc":["lncx1","ntctx10","ntctx11","tmcx1","ldwcx1"],"Nic":["iacx1","iacx1:h","nictx10","nictx11"],"Nzlc":["zlcx1","nzlctx10","nzlctx11"],"NLoad":["lyax1","lyzax1","nzatx10","nzatx11","lybx1","lyzbx1","nzbtx10","nzbtx11","lycx1","lyzcx1","nzctx10","nzctx11","ln2x1","ldax1","ldzax1","ldbx1","ldzbx1","ldcx1","ldzcx1"],"Nza":["lyax1","lyzax1","nzatx10","nzatx11","ldax1","ldzax1"],"Nzb":["lybx1","lyzbx1","nzbtx10","nzbtx11","ldbx1","ldzbx1"],"Nzc":["lycx1","lyzcx1","nzctx10","nzctx11","ldcx1","ldzcx1"],"Niab":["iphax1","iphax1:h","niabtx10","niabtx11"],"Nibc":["iphbx1","iphbx1:h","nibctx10","nibctx11"],"Nica":["iphcx1","iphcx1:h","nicatx10","nicatx11"],"Nvab":["vabx1","vabx1:h","nvabtx10","nvabtx11"],"Nvbc":["vbcx1","vbcx1:h","nvbctx10","nvbctx11"],"Nvca":["vcax1","vcax1:h","nvcatx10","nvcatx11"],"NPh":["syax1","syeax1","lnax1","lyax1","lyzax1","ldax1","ldzax1","ldwax1"],"DBC":["dbcx2","dbcx2t0","dbcx2t1"],"DAB":["dabx2","dabx2t0","dabx2t1"],"DCA":["dcax2","dcax2t0","dcax2t1"],"YA":["yax2","yax2t0","yax2t1"],"YC":["ycx2","ycx2t0","ycx2t1"],"YB":["ybx2","ybx2t0","ybx2t1"],"Ta":["tmax2","tmax2:t","tmax3","tmax3:t"],"Tc":["tmcx2","tmcx2:t","tmcx3","tmcx3:t"],"Tb":["tmbx2","tmbx2:t","tmbx3","tmbx3:t"],"QBC":["qbcx3","qbcx3t0","qbcx3t1"],"QAB":["qabx3","qabx3t0","qabx3t1"],"QCA":["qcax3","qcax3t0","qcax3t1"]},"moves":{"y":{"to":{"t":1},"dur":0.6},"dy":{"to":{"t":2},"dur":0.6},"dm":{"to":{"t":3},"dur":0.6}},"route":[]}},{"id":"t37s4x","scene":"t37s4x","kind":"u37s4xsw","lab":{"ta":"a","tb":"b","tc":"c","zla":"2 Ω","zlb":"2 Ω","zlc":"2 Ω","za":"6+j12 Ω","zb":"{Z}","zc":"{Z}","nta":"a","ntb":"b","ntc":"c","nzla":"2 Ω","nzlb":"2 Ω","nzlc":"2 Ω","nza":"2+j4 Ω","nzb":"{Z}","nzc":"{Z}"},"viewbox":"407 175 931 618","band":{"want":"Y にした時の1相のインピーダンス","known":"外側の線 $2\\,\\Omega$、内側の Δ $6 + j12\\,\\Omega$","ans":"$4 + j4\\,\\Omega$"},"narr":{"start":{"co":1,"t":0},"steps":[{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"求めるのは、全体を Y にした時の1相のインピーダンスです。","at":{"強調":1.0},"after":[],"emph":["Zla","Za"]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"内側の Δ を Y にします。$\\dfrac{1}{3}$ 倍です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"move":"y","emph":["Nza","Nzb","Nzc"],"eq":[{"cont":false,"items":[["\\dfrac{6 + j12}{3} = 2 + j4\\,\\Omega"]]}]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"外側の $2\\,\\Omega$ と直列に足します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["Nzla","Nza"],"eq":[{"cont":false,"items":[["2 + (2 + j4) = 4 + j4\\,\\Omega"]]}],"ans":true}]}],"groups":{"La":["lna","tat0","tat1","tma","ldwa"],"Ia":["iaa","iaa:h","iat0","iat1"],"Zla":["zla","zlat0","zlat1"],"Lb":["lnb","tbt0","tbt1","tmb"],"Ib":["iab","iab:h","ibt0","ibt1"],"Zlb":["zlb","zlbt0","zlbt1"],"Lc":["lnc","tct0","tct1","tmc","ldwc"],"Ic":["iac","iac:h","ict0","ict1"],"Zlc":["zlc","zlct0","zlct1"],"Load":["lya","lyza","zat0","zat1","lyb","lyzb","zbt0","zbt1","lyc","lyzc","zct0","zct1","ln2","lda","ldza","ldb","ldzb","ldc","ldzc"],"Za":["lya","lyza","zat0","zat1","lda","ldza"],"Zb":["lyb","lyzb","zbt0","zbt1","ldb","ldzb"],"Zc":["lyc","lyzc","zct0","zct1","ldc","ldzc"],"Iab":["ipha","ipha:h","iabt0","iabt1"],"Ibc":["iphb","iphb:h","ibct0","ibct1"],"Ica":["iphc","iphc:h","icat0","icat1"],"Vab":["vab","vab:h","vabt0","vabt1"],"Vbc":["vbc","vbc:h","vbct0","vbct1"],"Vca":["vca","vca:h","vcat0","vcat1"],"Ph":["sya","syea","lna","lya","lyza","lda","ldza","ldwa"],"Nla":["lnax1","ntatx10","ntatx11","tmax1","ldwax1"],"Nia":["iaax1","iaax1:h","niatx10","niatx11"],"Nzla":["zlax1","nzlatx10","nzlatx11"],"Nlb":["lnbx1","ntbtx10","ntbtx11","tmbx1"],"Nib":["iabx1","iabx1:h","nibtx10","nibtx11"],"Nzlb":["zlbx1","nzlbtx10","nzlbtx11"],"Nlc":["lncx1","ntctx10","ntctx11","tmcx1","ldwcx1"],"Nic":["iacx1","iacx1:h","nictx10","nictx11"],"Nzlc":["zlcx1","nzlctx10","nzlctx11"],"NLoad":["lyax1","lyzax1","nzatx10","nzatx11","lybx1","lyzbx1","nzbtx10","nzbtx11","lycx1","lyzcx1","nzctx10","nzctx11","ln2x1","ldax1","ldzax1","ldbx1","ldzbx1","ldcx1","ldzcx1"],"Nza":["lyax1","lyzax1","nzatx10","nzatx11","ldax1","ldzax1"],"Nzb":["lybx1","lyzbx1","nzbtx10","nzbtx11","ldbx1","ldzbx1"],"Nzc":["lycx1","lyzcx1","nzctx10","nzctx11","ldcx1","ldzcx1"],"Niab":["iphax1","iphax1:h","niabtx10","niabtx11"],"Nibc":["iphbx1","iphbx1:h","nibctx10","nibctx11"],"Nica":["iphcx1","iphcx1:h","nicatx10","nicatx11"],"Nvab":["vabx1","vabx1:h","nvabtx10","nvabtx11"],"Nvbc":["vbcx1","vbcx1:h","nvbctx10","nvbctx11"],"Nvca":["vcax1","vcax1:h","nvcatx10","nvcatx11"],"NPh":["syax1","syeax1","lnax1","lyax1","lyzax1","ldax1","ldzax1","ldwax1"]},"moves":{"y":{"to":{"t":1},"dur":0.6}},"route":[]}}],"secs":[{"ex":{"text":"Δ結線の対称三相交流の電源で、1つの電源の電圧は $300\\,\\mathrm{V}$ である。これを Y結線の電源にした時、1つの電源の電圧はどれか。","fig":{"kind":"u37s1two","L":{"ea":"{E}_a=?","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","vab":null,"dea":"{E}_Δa=300 V","deb":"{E}_Δb","dec":"{E}_Δc","dta":"a","dtb":"b","dtc":"c"},"P":{}},"ch":[{"t":"$300\\sqrt{3}\\,\\mathrm{V}$","v":519.615,"why":"$\\sqrt{3}$ をかけた。Δ から Y は $\\sqrt{3}$ で割る"},{"t":"$100\\,\\mathrm{V}$","v":100,"why":"3 で割った。$\\sqrt{3}$ で割る"},{"t":"$300\\,\\mathrm{V}$","v":300,"why":"そのまま。Y にすると大きさが変わる"},{"t":"$100\\sqrt{3}\\,\\mathrm{V}$","v":173.205,"why":""}],"ans":3}},{"ex":{"text":"Δ結線の平衡負荷の1つのインピーダンスは $18 + j12\\,\\Omega$ である。これを Y結線にした時、1つのインピーダンスはどれか。","fig":{"kind":"u37s2both","L":{"ya":"{Z}_Y=?","yb":"{Z}_Y","yc":"{Z}_Y","dab":"18+j12 Ω","dbc":"18+j12 Ω","dca":"18+j12 Ω"},"P":{}},"ch":[{"t":"$54 + j36\\,\\Omega$","v":"54,36","why":"3倍した。Δ から Y は $\\dfrac{1}{3}$ 倍"},{"t":"$6 + j4\\,\\Omega$","v":"6,4","why":""},{"t":"$6 + j12\\,\\Omega$","v":"6,12","why":"抵抗の分だけ割った。リアクタンスの分も3で割る"},{"t":"$18 + j12\\,\\Omega$","v":"18,12","why":"そのまま。Y にするとインピーダンスが変わる"}],"ans":1}},{"ex":{"text":"Δ結線の平衡負荷で、1つの負荷は静電容量 $10\\,\\mu\\mathrm{F}$ のコンデンサである。これを Y結線にした時、1つの静電容量はどれか。","fig":{"kind":"u37s3cc","L":{"ya":"{C}_Y=?","yb":"{C}_Y","yc":"{C}_Y","dab":"10 μF","dbc":"10 μF","dca":"10 μF"},"P":{}},"ch":[{"t":"$\\dfrac{10}{3}\\,\\mu\\mathrm{F}$","v":3.333,"why":"容量を $\\dfrac{1}{3}$ 倍した。$\\dfrac{1}{3}$ 倍になるのはインピーダンス。容量では逆"},{"t":"$30\\,\\mu\\mathrm{F}$","v":30,"why":""},{"t":"$10\\,\\mu\\mathrm{F}$","v":10,"why":"そのまま。Y にするとインピーダンスが変わる"},{"t":"$10\\sqrt{3}\\,\\mu\\mathrm{F}$","v":17.321,"why":"$\\sqrt{3}$ 倍になるのは電源の電圧。負荷は Ω で3倍か $\\dfrac{1}{3}$ 倍"}],"ans":1}},{"ex":{"text":"図の負荷は、それぞれの線に $2\\,\\Omega$ の抵抗が直列に入り、その先が Δ結線（1つのインピーダンス $6 + j12\\,\\Omega$）になっている。全体を Y結線にした時、1相のインピーダンスはどれか。","fig":{"kind":"u37s4nest","L":{"ta":"a","tb":"b","tc":"c","zla":"2 Ω","zlb":"2 Ω","zlc":"2 Ω","za":"6+j12 Ω","zb":"{Z}","zc":"{Z}","nta":"a","ntb":"b","ntc":"c","nzla":"{Z}_1","nzlb":"{Z}_1","nzlc":"{Z}_1","nza":"{Z}_2/3","nzb":"{Z}_2/3","nzc":"{Z}_2/3"},"P":{}},"ch":[{"t":"$8 + j12\\,\\Omega$","v":"8,12","why":"内側の Δ を Y にしていない。$\\dfrac{1}{3}$ 倍してから足す"},{"t":"$4 + j4\\,\\Omega$","v":"4,4","why":""},{"t":"$20 + j36\\,\\Omega$","v":"20,36","why":"Δ から Y を3倍にした。Δ から Y は $\\dfrac{1}{3}$ 倍"},{"t":"$2 + j4\\,\\Omega$","v":"2,4","why":"外側の $2\\,\\Omega$ を足していない。直列なので足す"}],"ans":1}}],"past":[]}};
});
