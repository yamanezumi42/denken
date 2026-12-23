/* 単元61「三相のつなぎ（3つ）」（textbook/make_tb.py が作る。手で直さない） */
TB_REG(61, function(H){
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
// ---- 61-1 YをΔにつなぎ替えて電力 の図（※ textbook/gen/make_section.py が textbook/gen/data/u61_s1.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U61S1K = {
  two: {"vars":[],"items":[{"f":"ln","id":"lna","pts":[[430,260],[840,260]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"tat","k":"ta","bases":[[444,234,"start",[0,-1]]],"need":"ta","vis":[],"t":"F","x":444,"y":174,"anc":"start"},{"f":"ar","id":"iaa","x0":490,"y0":260,"x1":560,"y1":260,"w":4,"need":"ia","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iat","k":"ia","bases":[[525,290,"middle",[0,1]],[490,230,"start",[0,-1]]],"need":"ia","vis":[],"t":"F","x":525,"y":290,"anc":"middle"},{"f":"ln","id":"lnb","pts":[[430,460],[840,460]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"tbt","k":"tb","bases":[[444,434,"start",[0,-1]]],"need":"tb","vis":[],"t":"F","x":444,"y":374,"anc":"start"},{"f":"ar","id":"iab","x0":490,"y0":460,"x1":560,"y1":460,"w":4,"need":"ib","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ibt","k":"ib","bases":[[525,490,"middle",[0,1]],[490,430,"start",[0,-1]]],"need":"ib","vis":[],"t":"F","x":525,"y":490,"anc":"middle"},{"f":"ln","id":"lnc","pts":[[430,660],[840,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"tct","k":"tc","bases":[[444,634,"start",[0,-1]]],"need":"tc","vis":[],"t":"F","x":444,"y":574,"anc":"start"},{"f":"ar","id":"iac","x0":490,"y0":660,"x1":560,"y1":660,"w":4,"need":"ic","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ict","k":"ic","bases":[[525,690,"middle",[0,1]],[490,630,"start",[0,-1]]],"need":"ic","vis":[],"t":"F","x":525,"y":690,"anc":"middle"},{"f":"ln","id":"sya","pts":[[190,460],[430,260]],"w":3,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"syea","cx":286,"cy":380,"r":22,"fill":"w","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"syeas","pts":[[273,380],[274.62,376.94],[276.25,374.34],[277.88,372.61],[279.5,372],[281.12,372.61],[282.75,374.34],[284.38,376.94],[286,380],[287.62,383.06],[289.25,385.66],[290.88,387.39],[292.5,388],[294.12,387.39],[295.75,385.66],[297.38,383.06],[299,380]],"w":2,"noobs":1,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"syva","x0":221.98,"y0":381.28,"x1":298.8,"y1":317.26,"w":2,"need":"ea","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"eat","k":"ea","bases":[[234.79,318.54,"middle",[-25.61,-30.73]],[198.93,369.24,"end",[-45.61,-30.73]]],"vbases":{"Y":[[234.79,318.54,"middle",[-25.61,-30.73]],[198.93,369.24,"end",[-45.61,-30.73]]],"D":[[332.37,313.62,"middle",[0.26,-0.97]]],"V":[[332.37,313.62,"middle",[0.26,-0.97]]]},"need":"ea","sel":"kindS","var":{"Y":{"x":198.93,"y":369.24,"anc":"end"},"D":{"x":364.83,"y":191.88,"anc":"middle"},"V":{"x":364.83,"y":191.88,"anc":"middle"}},"dflt":"Y","vis":[],"t":"F","x":234.79,"y":318.54,"anc":"middle"},{"f":"ar","id":"isaa","x0":367.6,"y0":312,"x1":410.8,"y1":276,"w":4,"need":"isa","sel":"kindS","var":{"Y":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"isat","k":"isa","bases":[[414.65,319.66,"start",[25.61,30.73]],[368.55,264.34,"end",[-25.61,-30.73]]],"need":"isa","vis":[],"t":"F","x":414.65,"y":319.66,"anc":"start"},{"f":"ln","id":"syb","pts":[[190,460],[430,460]],"w":3,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"syeb","cx":358,"cy":460,"r":22,"fill":"w","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"syebs","pts":[[345,460],[346.62,456.94],[348.25,454.34],[349.88,452.61],[351.5,452],[353.12,452.61],[354.75,454.34],[356.38,456.94],[358,460],[359.62,463.06],[361.25,465.66],[362.88,467.39],[364.5,468],[366.12,467.39],[367.75,465.66],[369.38,463.06],[371,460]],"w":2,"noobs":1,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"syvb","x0":308,"y0":500,"x1":408,"y1":500,"w":2,"need":"eb","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"ebt","k":"eb","bases":[[358,540,"middle",[0,40]],[418,538,"start",[0.3,1]],[298,524,"end",[-20,40]]],"vbases":{"Y":[[358,540,"middle",[0,40]],[418,538,"start",[0.3,1]],[298,524,"end",[-20,40]]],"D":[[332.37,606.38,"middle",[0.26,0.97]]],"V":[[332.37,606.38,"middle",[0.26,0.97]]]},"need":"eb","sel":"kindS","var":{"Y":{"x":499.42,"y":544.9,"anc":"start"},"D":{"x":364.83,"y":728.12,"anc":"middle"},"V":{"x":364.83,"y":728.12,"anc":"middle"}},"dflt":"Y","vis":[],"t":"F","x":358,"y":540,"anc":"middle"},{"f":"ar","id":"isab","x0":386.8,"y0":460,"x1":430,"y1":460,"w":4,"need":"isb","sel":"kindS","var":{"Y":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"isbt","k":"isb","bases":[[410.8,424,"middle",[0,-40]],[410.8,496,"middle",[0,40]]],"need":"isb","vis":[],"t":"F","x":410.8,"y":424,"anc":"middle"},{"f":"ln","id":"syc","pts":[[190,460],[430,660]],"w":3,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"syec","cx":286,"cy":540,"r":22,"fill":"w","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"syecs","pts":[[273,540],[274.62,536.94],[276.25,534.34],[277.88,532.61],[279.5,532],[281.12,532.61],[282.75,534.34],[284.38,536.94],[286,540],[287.62,543.06],[289.25,545.66],[290.88,547.39],[292.5,548],[294.12,547.39],[295.75,545.66],[297.38,543.06],[299,540]],"w":2,"noobs":1,"sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"syvc","x0":221.98,"y0":538.72,"x1":298.8,"y1":602.74,"w":2,"need":"ec","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"ect","k":"ec","bases":[[234.79,601.46,"middle",[-25.61,30.73]],[198.93,550.76,"end",[-45.61,30.73]]],"vbases":{"Y":[[234.79,601.46,"middle",[-25.61,30.73]],[198.93,550.76,"end",[-45.61,30.73]]],"D":[[192,460,"end",[-1,0]]],"V":[[192,460,"end",[-1,0]]]},"need":"ec","sel":"kindS","var":{"Y":{"x":198.93,"y":550.76,"anc":"end"},"D":{"x":72,"y":460,"anc":"end"},"V":{"x":72,"y":460,"anc":"end"}},"dflt":"Y","vis":[],"t":"F","x":234.79,"y":601.46,"anc":"middle"},{"f":"ar","id":"isac","x0":367.6,"y0":608,"x1":410.8,"y1":644,"w":4,"need":"isc","sel":"kindS","var":{"Y":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"isct","k":"isc","bases":[[414.65,600.34,"end",[25.61,-30.73]],[368.55,655.66,"start",[-25.61,30.73]]],"need":"isc","vis":[],"t":"F","x":414.65,"y":600.34,"anc":"end"},{"f":"c","id":"sn","cx":190,"cy":460,"r":6,"fill":"k","sel":"kindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sda","pts":[[400,460],[240,260]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"sdea","cx":320,"cy":360,"r":22,"fill":"w","sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdeas","pts":[[307,360],[308.62,356.94],[310.25,354.34],[311.88,352.61],[313.5,352],[315.12,352.61],[316.75,354.34],[318.38,356.94],[320,360],[321.62,363.06],[323.25,365.66],[324.88,367.39],[326.5,368],[328.12,367.39],[329.75,365.66],[331.38,363.06],[333,360]],"w":2,"noobs":1,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdb","pts":[[240,660],[400,460]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"sdeb","cx":320,"cy":560,"r":22,"fill":"w","sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdebs","pts":[[307,560],[308.62,556.94],[310.25,554.34],[311.88,552.61],[313.5,552],[315.12,552.61],[316.75,554.34],[318.38,556.94],[320,560],[321.62,563.06],[323.25,565.66],[324.88,567.39],[326.5,568],[328.12,567.39],[329.75,565.66],[331.38,563.06],[333,560]],"w":2,"noobs":1,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdc","pts":[[240,260],[240,660]],"w":3,"no":["ecx"],"sel":"kindS","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"sdec","cx":240,"cy":460,"r":22,"fill":"w","no":["ecx"],"sel":"kindS","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdecs","pts":[[227,460],[228.62,456.94],[230.25,454.34],[231.88,452.61],[233.5,452],[235.12,452.61],[236.75,454.34],[238.38,456.94],[240,460],[241.62,463.06],[243.25,465.66],[244.88,467.39],[246.5,468],[248.12,467.39],[249.75,465.66],[251.38,463.06],[253,460]],"w":2,"noobs":1,"no":["ecx"],"sel":"kindS","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdwa","pts":[[240,260],[430,260]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdwb","pts":[[400,460],[430,460]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"sdwc","pts":[[240,660],[430,660]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"lya","pts":[[840,260],[1040,460]],"w":3,"sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"lyba","cx":940,"cy":360,"r":1,"fill":"n","sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"lyza","pts":[[931.51,331.72],[968.28,368.49],[948.49,388.28],[911.72,351.51]],"w":3,"close":1,"sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"zat","k":"za","bases":[[960,316,"start",[0.6,-0.8]],[910,316,"end",[-0.6,-0.8]]],"vbases":{"Y":[[960,316,"start",[0.6,-0.8]],[910,316,"end",[-0.6,-0.8]]],"D":[[890,320,"end",[-0.7,-0.7]],[950,226,"middle",[0,-1]]]},"need":"za","sel":"kindL","var":{"Y":{"x":1043.6,"y":191.2,"anc":"start"},"D":{"x":950,"y":76,"anc":"middle"}},"dflt":"Y","vis":[],"t":"F","x":960,"y":316,"anc":"start"},{"f":"ln","id":"lyb","pts":[[840,460],[1040,460]],"w":3,"sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"lybb","cx":940,"cy":460,"r":1,"fill":"n","sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"lyzb","pts":[[914,446],[966,446],[966,474],[914,474]],"w":3,"close":1,"sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"zbt","k":"zb","bases":[[940,416,"middle",[0,-1]],[940,504,"middle",[0,1]]],"vbases":{"Y":[[940,416,"middle",[0,-1]],[940,504,"middle",[0,1]]],"D":[[890,600,"end",[-0.7,0.7]],[950,694,"middle",[0,1]]]},"need":"zb","sel":"kindL","var":{"Y":{"x":940,"y":192,"anc":"middle"},"D":{"x":950,"y":738,"anc":"middle"}},"dflt":"Y","vis":[],"t":"F","x":940,"y":416,"anc":"middle"},{"f":"ln","id":"lyc","pts":[[840,660],[1040,460]],"w":3,"sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"lybc","cx":940,"cy":560,"r":1,"fill":"n","sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"lyzc","pts":[[911.72,568.49],[948.49,531.72],[968.28,551.51],[931.51,588.28]],"w":3,"close":1,"sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"zct","k":"zc","bases":[[960,604,"start",[0.6,0.8]],[910,604,"end",[-0.6,0.8]]],"vbases":{"Y":[[960,604,"start",[0.6,0.8]],[910,604,"end",[-0.6,0.8]]],"D":[[1064,460,"start",[1,0]]]},"need":"zc","sel":"kindL","var":{"Y":{"x":1032.8,"y":574.4,"anc":"start"},"D":{"x":1064,"y":460,"anc":"start"}},"dflt":"Y","vis":[],"t":"F","x":960,"y":604,"anc":"start"},{"f":"c","id":"ln2","cx":1040,"cy":460,"r":6,"fill":"k","sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"lda","pts":[[1020,260],[840,460]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"ldza","pts":[[957.8,350.04],[923.01,388.69],[902.2,369.96],[936.99,331.31]],"w":3,"close":1,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"ipha","x0":911.86,"y0":418.47,"x1":882.43,"y1":451.17,"w":4,"need":"iab","sel":"kindL","var":{"D":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iabt","k":"iab","bases":[[906.91,467.39,"middle",[0.29,0.96]],[874.16,358.19,"middle",[-0.29,-0.96]]],"need":"iab","vis":[],"t":"F","x":906.91,"y":467.39,"anc":"middle"},{"f":"ln","id":"ldb","pts":[[840,460],[1020,660]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"ldzb","pts":[[923.01,531.31],[957.8,569.96],[936.99,588.69],[902.2,550.04]],"w":3,"close":1,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"iphb","x0":965.38,"y0":561,"x1":994.81,"y1":593.7,"w":4,"need":"ibc","sel":"kindL","var":{"D":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ibct","k":"ibc","bases":[[989.87,544.78,"middle",[0.29,-0.96]],[957.11,653.98,"middle",[-0.29,0.96]]],"need":"ibc","vis":[],"t":"F","x":989.87,"y":544.78,"anc":"middle"},{"f":"ln","id":"ldc","pts":[[1020,660],[1020,260]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"ldzc","pts":[[1006,486],[1006,434],[1034,434],[1034,486]],"w":3,"close":1,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"iphc","x0":990,"y0":420,"x1":990,"y1":376,"w":4,"need":"ica","sel":"kindL","var":{"D":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"icat","k":"ica","bases":[[956,398,"middle",[-1,0]],[1070,398,"middle",[1,0]]],"need":"ica","vis":[],"t":"F","x":956,"y":398,"anc":"middle"},{"f":"ln","id":"ldwa","pts":[[840,260],[1020,260]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"ldwc","pts":[[840,660],[1020,660]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"vab","x0":720,"y0":450,"x1":720,"y1":270,"w":2,"need":"vab","vis":[],"t":"F"},{"f":"lb","id":"vabt","k":"vab","bases":[[704,390,"end",[-1,0]],[704,330,"end",[-1,0]],[736,390,"start",[1,0]],[704,360,"end",[-1,0]]],"need":"vab","vis":[],"t":"F","x":704,"y":390,"anc":"end"},{"f":"ar","id":"vbc","x0":720,"y0":650,"x1":720,"y1":470,"w":2,"need":"vbc","vis":[],"t":"F"},{"f":"lb","id":"vbct","k":"vbc","bases":[[704,590,"end",[-1,0]],[704,530,"end",[-1,0]],[736,590,"start",[1,0]],[704,560,"end",[-1,0]]],"need":"vbc","vis":[],"t":"F","x":704,"y":590,"anc":"end"},{"f":"ar","id":"vca","x0":770,"y0":270,"x1":770,"y1":650,"w":2,"need":"vca","vis":[],"t":"F"},{"f":"lb","id":"vcat","k":"vca","bases":[[786,590,"start",[1,0]],[786,360,"start",[1,0]]],"need":"vca","vis":[],"t":"F","x":786,"y":590,"anc":"start"},{"f":"ln","id":"qlna","pts":[[1430,260],[1840,260]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"qdtat","k":"dta","bases":[[1444,234,"start",[0,-1]]],"need":"dta","vis":[],"t":"F","x":1444,"y":174,"anc":"start"},{"f":"ar","id":"qiaa","x0":1490,"y0":260,"x1":1560,"y1":260,"w":4,"need":"dia","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"qdiat","k":"dia","bases":[[1525,290,"middle",[0,1]],[1490,230,"start",[0,-1]]],"need":"dia","vis":[],"t":"F","x":1525,"y":290,"anc":"middle"},{"f":"ln","id":"qlnb","pts":[[1430,460],[1840,460]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"qdtbt","k":"dtb","bases":[[1444,434,"start",[0,-1]]],"need":"dtb","vis":[],"t":"F","x":1444,"y":374,"anc":"start"},{"f":"ar","id":"qiab","x0":1490,"y0":460,"x1":1560,"y1":460,"w":4,"need":"dib","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"qdibt","k":"dib","bases":[[1525,490,"middle",[0,1]],[1490,430,"start",[0,-1]]],"need":"dib","vis":[],"t":"F","x":1525,"y":490,"anc":"middle"},{"f":"ln","id":"qlnc","pts":[[1430,660],[1840,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"qdtct","k":"dtc","bases":[[1444,634,"start",[0,-1]]],"need":"dtc","vis":[],"t":"F","x":1444,"y":574,"anc":"start"},{"f":"ar","id":"qiac","x0":1490,"y0":660,"x1":1560,"y1":660,"w":4,"need":"dic","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"qdict","k":"dic","bases":[[1525,690,"middle",[0,1]],[1490,630,"start",[0,-1]]],"need":"dic","vis":[],"t":"F","x":1525,"y":690,"anc":"middle"},{"f":"ln","id":"qsya","pts":[[1190,460],[1430,260]],"w":3,"sel":"dkindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"qsyea","cx":1286,"cy":380,"r":22,"fill":"w","sel":"dkindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"qsyeas","pts":[[1273,380],[1274.62,376.94],[1276.25,374.34],[1277.88,372.61],[1279.5,372],[1281.12,372.61],[1282.75,374.34],[1284.38,376.94],[1286,380],[1287.62,383.06],[1289.25,385.66],[1290.88,387.39],[1292.5,388],[1294.12,387.39],[1295.75,385.66],[1297.38,383.06],[1299,380]],"w":2,"noobs":1,"sel":"dkindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"qsyva","x0":1221.98,"y0":381.28,"x1":1298.8,"y1":317.26,"w":2,"need":"dea","sel":"dkindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"qdeat","k":"dea","bases":[[1234.79,318.54,"middle",[-25.61,-30.73]],[1198.93,369.24,"end",[-45.61,-30.73]]],"vbases":{"Y":[[1234.79,318.54,"middle",[-25.61,-30.73]],[1198.93,369.24,"end",[-45.61,-30.73]]],"D":[[1332.37,313.62,"middle",[0.26,-0.97]]],"V":[[1332.37,313.62,"middle",[0.26,-0.97]]]},"need":"dea","sel":"dkindS","var":{"Y":{"x":1203.51,"y":340.98,"anc":"end"},"D":{"x":1316.65,"y":77.6,"anc":"middle"},"V":{"x":1316.65,"y":77.6,"anc":"middle"}},"dflt":"Y","vis":[],"t":"F","x":1234.79,"y":318.54,"anc":"middle"},{"f":"ar","id":"qisaa","x0":1367.6,"y0":312,"x1":1410.8,"y1":276,"w":4,"need":"disa","sel":"dkindS","var":{"Y":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"qdisat","k":"disa","bases":[[1414.65,319.66,"start",[25.61,30.73]],[1368.55,264.34,"end",[-25.61,-30.73]]],"need":"disa","vis":[],"t":"F","x":1414.65,"y":319.66,"anc":"start"},{"f":"ln","id":"qsyb","pts":[[1190,460],[1430,460]],"w":3,"sel":"dkindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"qsyeb","cx":1358,"cy":460,"r":22,"fill":"w","sel":"dkindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"qsyebs","pts":[[1345,460],[1346.62,456.94],[1348.25,454.34],[1349.88,452.61],[1351.5,452],[1353.12,452.61],[1354.75,454.34],[1356.38,456.94],[1358,460],[1359.62,463.06],[1361.25,465.66],[1362.88,467.39],[1364.5,468],[1366.12,467.39],[1367.75,465.66],[1369.38,463.06],[1371,460]],"w":2,"noobs":1,"sel":"dkindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"qsyvb","x0":1308,"y0":500,"x1":1408,"y1":500,"w":2,"need":"deb","sel":"dkindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"qdebt","k":"deb","bases":[[1358,540,"middle",[0,40]],[1418,538,"start",[0.3,1]],[1298,524,"end",[-20,40]]],"vbases":{"Y":[[1358,540,"middle",[0,40]],[1418,538,"start",[0.3,1]],[1298,524,"end",[-20,40]]],"D":[[1332.37,606.38,"middle",[0.26,0.97]]],"V":[[1332.37,606.38,"middle",[0.26,0.97]]]},"need":"deb","sel":"dkindS","var":{"Y":{"x":1499.42,"y":544.9,"anc":"start"},"D":{"x":1364.83,"y":728.12,"anc":"middle"},"V":{"x":1364.83,"y":728.12,"anc":"middle"}},"dflt":"Y","vis":[],"t":"F","x":1358,"y":540,"anc":"middle"},{"f":"ar","id":"qisab","x0":1386.8,"y0":460,"x1":1430,"y1":460,"w":4,"need":"disb","sel":"dkindS","var":{"Y":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"qdisbt","k":"disb","bases":[[1410.8,424,"middle",[0,-40]],[1410.8,496,"middle",[0,40]]],"need":"disb","vis":[],"t":"F","x":1410.8,"y":424,"anc":"middle"},{"f":"ln","id":"qsyc","pts":[[1190,460],[1430,660]],"w":3,"sel":"dkindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"qsyec","cx":1286,"cy":540,"r":22,"fill":"w","sel":"dkindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"qsyecs","pts":[[1273,540],[1274.62,536.94],[1276.25,534.34],[1277.88,532.61],[1279.5,532],[1281.12,532.61],[1282.75,534.34],[1284.38,536.94],[1286,540],[1287.62,543.06],[1289.25,545.66],[1290.88,547.39],[1292.5,548],[1294.12,547.39],[1295.75,545.66],[1297.38,543.06],[1299,540]],"w":2,"noobs":1,"sel":"dkindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"qsyvc","x0":1221.98,"y0":538.72,"x1":1298.8,"y1":602.74,"w":2,"need":"dec","sel":"dkindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"qdect","k":"dec","bases":[[1234.79,601.46,"middle",[-25.61,30.73]],[1198.93,550.76,"end",[-45.61,30.73]]],"vbases":{"Y":[[1234.79,601.46,"middle",[-25.61,30.73]],[1198.93,550.76,"end",[-45.61,30.73]]],"D":[[1192,460,"end",[-1,0]]],"V":[[1192,460,"end",[-1,0]]]},"need":"dec","sel":"dkindS","var":{"Y":{"x":1168.72,"y":640.12,"anc":"middle"},"D":{"x":1192,"y":460,"anc":"end"},"V":{"x":1192,"y":460,"anc":"end"}},"dflt":"Y","vis":[],"t":"F","x":1234.79,"y":601.46,"anc":"middle"},{"f":"ar","id":"qisac","x0":1367.6,"y0":608,"x1":1410.8,"y1":644,"w":4,"need":"disc","sel":"dkindS","var":{"Y":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"qdisct","k":"disc","bases":[[1414.65,600.34,"end",[25.61,-30.73]],[1368.55,655.66,"start",[-25.61,30.73]]],"need":"disc","vis":[],"t":"F","x":1414.65,"y":600.34,"anc":"end"},{"f":"c","id":"qsn","cx":1190,"cy":460,"r":6,"fill":"k","sel":"dkindS","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"qsda","pts":[[1400,460],[1240,260]],"w":3,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"qsdea","cx":1320,"cy":360,"r":22,"fill":"w","sel":"dkindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"qsdeas","pts":[[1307,360],[1308.62,356.94],[1310.25,354.34],[1311.88,352.61],[1313.5,352],[1315.12,352.61],[1316.75,354.34],[1318.38,356.94],[1320,360],[1321.62,363.06],[1323.25,365.66],[1324.88,367.39],[1326.5,368],[1328.12,367.39],[1329.75,365.66],[1331.38,363.06],[1333,360]],"w":2,"noobs":1,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"qsdb","pts":[[1240,660],[1400,460]],"w":3,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"qsdeb","cx":1320,"cy":560,"r":22,"fill":"w","sel":"dkindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"qsdebs","pts":[[1307,560],[1308.62,556.94],[1310.25,554.34],[1311.88,552.61],[1313.5,552],[1315.12,552.61],[1316.75,554.34],[1318.38,556.94],[1320,560],[1321.62,563.06],[1323.25,565.66],[1324.88,567.39],[1326.5,568],[1328.12,567.39],[1329.75,565.66],[1331.38,563.06],[1333,560]],"w":2,"noobs":1,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"qsdc","pts":[[1240,260],[1240,660]],"w":3,"no":["ecx"],"sel":"dkindS","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"qsdec","cx":1240,"cy":460,"r":22,"fill":"w","no":["ecx"],"sel":"dkindS","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"qsdecs","pts":[[1227,460],[1228.62,456.94],[1230.25,454.34],[1231.88,452.61],[1233.5,452],[1235.12,452.61],[1236.75,454.34],[1238.38,456.94],[1240,460],[1241.62,463.06],[1243.25,465.66],[1244.88,467.39],[1246.5,468],[1248.12,467.39],[1249.75,465.66],[1251.38,463.06],[1253,460]],"w":2,"noobs":1,"no":["ecx"],"sel":"dkindS","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"qsdwa","pts":[[1240,260],[1430,260]],"w":3,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"qsdwb","pts":[[1400,460],[1430,460]],"w":3,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"qsdwc","pts":[[1240,660],[1430,660]],"w":3,"sel":"dkindS","var":{"D":{},"V":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"qlya","pts":[[1840,260],[2040,460]],"w":3,"sel":"dkindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"qlyba","cx":1940,"cy":360,"r":1,"fill":"n","sel":"dkindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qlyza","pts":[[1931.51,331.72],[1968.28,368.49],[1948.49,388.28],[1911.72,351.51]],"w":3,"close":1,"sel":"dkindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"lb","id":"qdzat","k":"dza","bases":[[1960,316,"start",[0.6,-0.8]],[1910,316,"end",[-0.6,-0.8]]],"vbases":{"Y":[[1960,316,"start",[0.6,-0.8]],[1910,316,"end",[-0.6,-0.8]]],"D":[[1890,320,"end",[-0.7,-0.7]],[1950,226,"middle",[0,-1]]]},"need":"dza","sel":"dkindL","var":{"Y":{"x":1908.4,"y":187.2,"anc":"end"},"D":{"x":1950,"y":76,"anc":"middle"}},"dflt":"D","vis":[],"t":"F","x":1960,"y":316,"anc":"start"},{"f":"ln","id":"qlyb","pts":[[1840,460],[2040,460]],"w":3,"sel":"dkindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"qlybb","cx":1940,"cy":460,"r":1,"fill":"n","sel":"dkindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qlyzb","pts":[[1914,446],[1966,446],[1966,474],[1914,474]],"w":3,"close":1,"sel":"dkindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"lb","id":"qdzbt","k":"dzb","bases":[[1940,416,"middle",[0,-1]],[1940,504,"middle",[0,1]]],"vbases":{"Y":[[1940,416,"middle",[0,-1]],[1940,504,"middle",[0,1]]],"D":[[1890,600,"end",[-0.7,0.7]],[1950,694,"middle",[0,1]]]},"need":"dzb","sel":"dkindL","var":{"Y":{"x":1948,"y":192,"anc":"middle"},"D":{"x":1950,"y":738,"anc":"middle"}},"dflt":"D","vis":[],"t":"F","x":1940,"y":416,"anc":"middle"},{"f":"ln","id":"qlyc","pts":[[1840,660],[2040,460]],"w":3,"sel":"dkindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"qlybc","cx":1940,"cy":560,"r":1,"fill":"n","sel":"dkindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qlyzc","pts":[[1911.72,568.49],[1948.49,531.72],[1968.28,551.51],[1931.51,588.28]],"w":3,"close":1,"sel":"dkindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"lb","id":"qdzct","k":"dzc","bases":[[1960,604,"start",[0.6,0.8]],[1910,604,"end",[-0.6,0.8]]],"vbases":{"Y":[[1960,604,"start",[0.6,0.8]],[1910,604,"end",[-0.6,0.8]]],"D":[[2064,460,"start",[1,0]]]},"need":"dzc","sel":"dkindL","var":{"Y":{"x":2032.8,"y":574.4,"anc":"start"},"D":{"x":2064,"y":460,"anc":"start"}},"dflt":"D","vis":[],"t":"F","x":1960,"y":604,"anc":"start"},{"f":"c","id":"qln2","cx":2040,"cy":460,"r":6,"fill":"k","sel":"dkindL","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qlda","pts":[[2020,260],[1840,460]],"w":3,"sel":"dkindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qldza","pts":[[1957.8,350.04],[1923.01,388.69],[1902.2,369.96],[1936.99,331.31]],"w":3,"close":1,"sel":"dkindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ar","id":"qipha","x0":1911.86,"y0":418.47,"x1":1882.43,"y1":451.17,"w":4,"need":"diab","sel":"dkindL","var":{"D":{}},"dflt":"D","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"qdiabt","k":"diab","bases":[[1906.91,467.39,"middle",[0.29,0.96]],[1874.16,358.19,"middle",[-0.29,-0.96]]],"need":"diab","vis":[],"t":"F","x":1906.91,"y":467.39,"anc":"middle"},{"f":"ln","id":"qldb","pts":[[1840,460],[2020,660]],"w":3,"sel":"dkindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qldzb","pts":[[1923.01,531.31],[1957.8,569.96],[1936.99,588.69],[1902.2,550.04]],"w":3,"close":1,"sel":"dkindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ar","id":"qiphb","x0":1965.38,"y0":561,"x1":1994.81,"y1":593.7,"w":4,"need":"dibc","sel":"dkindL","var":{"D":{}},"dflt":"D","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"qdibct","k":"dibc","bases":[[1989.87,544.78,"middle",[0.29,-0.96]],[1957.11,653.98,"middle",[-0.29,0.96]]],"need":"dibc","vis":[],"t":"F","x":1989.87,"y":544.78,"anc":"middle"},{"f":"ln","id":"qldc","pts":[[2020,660],[2020,260]],"w":3,"sel":"dkindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qldzc","pts":[[2006,486],[2006,434],[2034,434],[2034,486]],"w":3,"close":1,"sel":"dkindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ar","id":"qiphc","x0":1990,"y0":420,"x1":1990,"y1":376,"w":4,"need":"dica","sel":"dkindL","var":{"D":{}},"dflt":"D","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"qdicat","k":"dica","bases":[[1956,398,"middle",[-1,0]],[2070,398,"middle",[1,0]]],"need":"dica","vis":[],"t":"F","x":1956,"y":398,"anc":"middle"},{"f":"ln","id":"qldwa","pts":[[1840,260],[2020,260]],"w":3,"sel":"dkindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"qldwc","pts":[[1840,660],[2020,660]],"w":3,"sel":"dkindL","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ar","id":"qvab","x0":1720,"y0":450,"x1":1720,"y1":270,"w":2,"need":"dvab","vis":[],"t":"F"},{"f":"lb","id":"qdvabt","k":"dvab","bases":[[1704,390,"end",[-1,0]],[1704,330,"end",[-1,0]],[1736,390,"start",[1,0]],[1704,360,"end",[-1,0]]],"need":"dvab","vis":[],"t":"F","x":1704,"y":390,"anc":"end"},{"f":"ar","id":"qvbc","x0":1720,"y0":650,"x1":1720,"y1":470,"w":2,"need":"dvbc","vis":[],"t":"F"},{"f":"lb","id":"qdvbct","k":"dvbc","bases":[[1704,590,"end",[-1,0]],[1704,530,"end",[-1,0]],[1736,590,"start",[1,0]],[1704,560,"end",[-1,0]]],"need":"dvbc","vis":[],"t":"F","x":1704,"y":590,"anc":"end"},{"f":"ar","id":"qvca","x0":1770,"y0":270,"x1":1770,"y1":650,"w":2,"need":"dvca","vis":[],"t":"F"},{"f":"lb","id":"qdvcat","k":"dvca","bases":[[1786,590,"start",[1,0]],[1786,360,"start",[1,0]]],"need":"dvca","vis":[],"t":"F","x":1786,"y":590,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU61s1two(d, p, L){ tbFig_Draw(d, p, L, U61S1K.two); }
// ---- 61-2 YとΔの電流を等しく の図（※ textbook/gen/make_section.py が textbook/gen/data/u61_s2.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U61S2K = {
  rd: {"vars":[],"items":[{"f":"ln","id":"sya","pts":[[190,460],[430,260]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"syea","cx":286,"cy":380,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"syeas","pts":[[273,380],[274.62,376.94],[276.25,374.34],[277.88,372.61],[279.5,372],[281.12,372.61],[282.75,374.34],[284.38,376.94],[286,380],[287.62,383.06],[289.25,385.66],[290.88,387.39],[292.5,388],[294.12,387.39],[295.75,385.66],[297.38,383.06],[299,380]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"syva","x0":221.98,"y0":381.28,"x1":298.8,"y1":317.26,"w":2,"need":"ea","vis":[],"t":"F"},{"f":"lb","id":"eat","k":"ea","bases":[[234.79,318.54,"middle",[-25.61,-30.73]],[198.93,369.24,"end",[-45.61,-30.73]]],"need":"ea","vis":[],"t":"F","x":221.98,"y":303.18,"anc":"middle"},{"f":"ln","id":"syb","pts":[[190,460],[430,460]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"syeb","cx":358,"cy":460,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"syebs","pts":[[345,460],[346.62,456.94],[348.25,454.34],[349.88,452.61],[351.5,452],[353.12,452.61],[354.75,454.34],[356.38,456.94],[358,460],[359.62,463.06],[361.25,465.66],[362.88,467.39],[364.5,468],[366.12,467.39],[367.75,465.66],[369.38,463.06],[371,460]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"syvb","x0":308,"y0":500,"x1":408,"y1":500,"w":2,"need":"eb","vis":[],"t":"F"},{"f":"lb","id":"ebt","k":"eb","bases":[[358,540,"middle",[0,40]],[418,538,"start",[0.3,1]],[298,524,"end",[-20,40]]],"need":"eb","vis":[],"t":"F","x":366,"y":540,"anc":"middle"},{"f":"ln","id":"syc","pts":[[190,460],[430,660]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"syec","cx":286,"cy":540,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"syecs","pts":[[273,540],[274.62,536.94],[276.25,534.34],[277.88,532.61],[279.5,532],[281.12,532.61],[282.75,534.34],[284.38,536.94],[286,540],[287.62,543.06],[289.25,545.66],[290.88,547.39],[292.5,548],[294.12,547.39],[295.75,545.66],[297.38,543.06],[299,540]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"syvc","x0":221.98,"y0":538.72,"x1":298.8,"y1":602.74,"w":2,"need":"ec","vis":[],"t":"F"},{"f":"lb","id":"ect","k":"ec","bases":[[234.79,601.46,"middle",[-25.61,30.73]],[198.93,550.76,"end",[-45.61,30.73]]],"need":"ec","vis":[],"t":"F","x":221.98,"y":616.82,"anc":"middle"},{"f":"c","id":"sn","cx":190,"cy":460,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"tat","k":"ta","bases":[[444,234,"start",[0,-1]]],"need":"ta","vis":[],"t":"F","x":444,"y":222,"anc":"start"},{"f":"lb","id":"tbt","k":"tb","bases":[[444,434,"start",[0,-1]]],"need":"tb","vis":[],"t":"F","x":444,"y":422,"anc":"start"},{"f":"lb","id":"tct","k":"tc","bases":[[444,634,"start",[0,-1]]],"need":"tc","vis":[],"t":"F","x":444,"y":622,"anc":"start"},{"f":"ar","id":"iaa","x0":490,"y0":260,"x1":560,"y1":260,"w":4,"need":"ia","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iat","k":"ia","bases":[[525,290,"middle",[0,1]],[525,230,"middle",[0,-1]]],"need":"ia","vis":[],"t":"F","x":525,"y":302,"anc":"middle"},{"f":"ar","id":"iab","x0":490,"y0":460,"x1":560,"y1":460,"w":4,"need":"ib","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ibt","k":"ib","bases":[[525,490,"middle",[0,1]],[525,430,"middle",[0,-1]]],"need":"ib","vis":[],"t":"F","x":525,"y":490,"anc":"middle"},{"f":"ar","id":"iac","x0":490,"y0":660,"x1":560,"y1":660,"w":4,"need":"ic","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ict","k":"ic","bases":[[525,690,"middle",[0,1]],[525,630,"middle",[0,-1]]],"need":"ic","vis":[],"t":"F","x":525,"y":690,"anc":"middle"},{"f":"ln","id":"xrab","pts":[[654,334],[654,386],[626,386],[626,334]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"w0rab","pts":[[640,260],[640,334]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"w1rab","pts":[[640,386],[640,460]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"rabt","k":"rab","bases":[[680,360,"start",[1,0]],[600,360,"end",[-1,0]],[680,320,"start",[1,-0.5]],[680,400,"start",[1,0.5]]],"need":"rab","vis":[],"t":"F","x":600,"y":360,"anc":"end"},{"f":"ln","id":"xrbc","pts":[[794,534],[794,586],[766,586],[766,534]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"w0rbc","pts":[[780,460],[780,534]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"w1rbc","pts":[[780,586],[780,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"rbct","k":"rbc","bases":[[820,560,"start",[1,0]],[740,560,"end",[-1,0]],[820,520,"start",[1,-0.5]],[820,600,"start",[1,0.5]]],"need":"rbc","vis":[],"t":"F","x":820,"y":560,"anc":"start"},{"f":"ln","id":"xrca","pts":[[934,334],[934,386],[906,386],[906,334]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"w0rca","pts":[[920,260],[920,334]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"w1rca","pts":[[920,386],[920,448],[924.59,448.91],[928.49,451.51],[931.09,455.41],[932,460],[931.09,464.59],[928.49,468.49],[924.59,471.09],[920,472],[920,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"rcat","k":"rca","bases":[[960,360,"start",[1,0]],[880,360,"end",[-1,0]],[960,320,"start",[1,-0.5]],[960,400,"start",[1,0.5]]],"need":"rca","vis":[],"t":"F","x":960,"y":360,"anc":"start"},{"f":"ln","id":"xza","pts":[[1034,246],[1086,246],[1086,274],[1034,274]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"zat","k":"za","bases":[[1060,220,"middle",[0,-1]],[1060,310,"middle",[0,1]]],"need":"za","vis":[],"t":"F","x":1060,"y":208,"anc":"middle"},{"f":"ln","id":"yea","pts":[[1150,260],[1190,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"xzb","pts":[[1034,446],[1086,446],[1086,474],[1034,474]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"zbt","k":"zb","bases":[[1060,420,"middle",[0,-1]],[1060,510,"middle",[0,1]]],"need":"zb","vis":[],"t":"F","x":1060,"y":420,"anc":"middle"},{"f":"ln","id":"yeb","pts":[[1150,460],[1190,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"xzc","pts":[[1034,646],[1086,646],[1086,674],[1034,674]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"zct","k":"zc","bases":[[1060,620,"middle",[0,-1]],[1060,710,"middle",[0,1]]],"need":"zc","vis":[],"t":"F","x":1060,"y":620,"anc":"middle"},{"f":"ln","id":"yec","pts":[[1150,660],[1190,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"neu","pts":[[1190,260],[1190,660]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"ndot","cx":1190,"cy":460,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"nnt","k":"nn","bases":[[1210,460,"start",[1,0]]],"need":"nn","vis":[],"t":"F","x":1210,"y":460,"anc":"start"},{"f":"ln","id":"lna0","pts":[[430,260],[1029,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lna1","pts":[[1091,260],[1150,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnb0","pts":[[430,460],[1029,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnb1","pts":[[1091,460],[1150,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnc0","pts":[[430,660],[1029,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnc1","pts":[[1091,660],[1150,660]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"dt0","cx":640,"cy":260,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt1","cx":640,"cy":460,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt2","cx":780,"cy":460,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt3","cx":780,"cy":660,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt4","cx":920,"cy":260,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt5","cx":920,"cy":660,"r":6,"fill":"k","vis":[],"t":"F"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU61s2rd(d, p, L){ tbFig_Draw(d, p, L, U61S2K.rd); }
// ---- 61-3 単相でRを出して三相の電力 の図（※ textbook/gen/make_section.py が textbook/gen/data/u61_s3.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U61S3K = {
  t2: {"vars":[],"items":[{"f":"lb","id":"tat","k":"ta","bases":[[244,260,"end",[-1,0]]],"need":"ta","vis":[],"t":"F","x":244,"y":260,"anc":"end"},{"f":"c","id":"tma","cx":260,"cy":260,"r":6,"fill":"w","vis":[],"t":"F"},{"f":"lb","id":"tbt","k":"tb","bases":[[244,460,"end",[-1,0]]],"need":"tb","vis":[],"t":"F","x":244,"y":460,"anc":"end"},{"f":"c","id":"tmb","cx":260,"cy":460,"r":6,"fill":"w","vis":[],"t":"F"},{"f":"lb","id":"tct","k":"tc","bases":[[244,660,"end",[-1,0]]],"need":"tc","vis":[],"t":"F","x":244,"y":660,"anc":"end"},{"f":"c","id":"tmc","cx":260,"cy":660,"r":6,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"xla","pts":[[324,246],[376,246],[376,274],[324,274]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"lat","k":"la","bases":[[350,220,"middle",[0,-1]],[350,310,"middle",[0,1]]],"need":"la","vis":[],"t":"F","x":350,"y":220,"anc":"middle"},{"f":"ln","id":"xlb","pts":[[324,446],[376,446],[376,474],[324,474]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"lbt","k":"lb","bases":[[350,420,"middle",[0,-1]],[350,510,"middle",[0,1]]],"need":"lb","vis":[],"t":"F","x":350,"y":420,"anc":"middle"},{"f":"ln","id":"xlc","pts":[[324,646],[376,646],[376,674],[324,674]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"lct","k":"lc","bases":[[350,620,"middle",[0,-1]],[350,710,"middle",[0,1]]],"need":"lc","vis":[],"t":"F","x":350,"y":620,"anc":"middle"},{"f":"ln","id":"xrab","pts":[[564,334],[564,386],[536,386],[536,334]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"w0rab","pts":[[550,260],[550,334]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"w1rab","pts":[[550,386],[550,460]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"rabt","k":"rab","bases":[[590,360,"start",[1,0]],[510,360,"end",[-1,0]],[590,320,"start",[1,-0.5]],[590,400,"start",[1,0.5]]],"need":"rab","vis":[],"t":"F","x":590,"y":360,"anc":"start"},{"f":"ln","id":"xrbc","pts":[[704,534],[704,586],[676,586],[676,534]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"w0rbc","pts":[[690,460],[690,534]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"w1rbc","pts":[[690,586],[690,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"rbct","k":"rbc","bases":[[730,560,"start",[1,0]],[650,560,"end",[-1,0]],[730,520,"start",[1,-0.5]],[730,600,"start",[1,0.5]]],"need":"rbc","vis":[],"t":"F","x":730,"y":560,"anc":"start"},{"f":"ln","id":"xrca","pts":[[844,334],[844,386],[816,386],[816,334]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"w0rca","pts":[[830,260],[830,334]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"w1rca","pts":[[830,386],[830,448],[834.59,448.91],[838.49,451.51],[841.09,455.41],[842,460],[841.09,464.59],[838.49,468.49],[834.59,471.09],[830,472],[830,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"rcat","k":"rca","bases":[[870,360,"start",[1,0]],[790,360,"end",[-1,0]],[870,320,"start",[1,-0.5]],[870,400,"start",[1,0.5]]],"need":"rca","vis":[],"t":"F","x":790,"y":360,"anc":"end"},{"f":"ln","id":"lna0","pts":[[260,260],[319,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lna1","pts":[[381,260],[830,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnb0","pts":[[260,460],[319,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnb1","pts":[[381,460],[690,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnc0","pts":[[260,660],[319,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnc1","pts":[[381,660],[830,660]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"dt0","cx":550,"cy":260,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt1","cx":550,"cy":460,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt2","cx":690,"cy":660,"r":6,"fill":"k","vis":[],"t":"F"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU61s3t2(d, p, L){ tbFig_Draw(d, p, L, U61S3K.t2); }
// ---- 61-4 Δ電源の複素数で線電流 の図（※ textbook/gen/make_section.py が textbook/gen/data/u61_s4.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U61S4K = {
  dy: {"vars":[],"items":[{"f":"ln","id":"lna","pts":[[430,260],[840,260]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"tat","k":"ta","bases":[[444,234,"start",[0,-1]]],"need":"ta","vis":[],"t":"F","x":444,"y":222,"anc":"start"},{"f":"ar","id":"iaa","x0":490,"y0":260,"x1":560,"y1":260,"w":4,"need":"ia","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iat","k":"ia","bases":[[525,290,"middle",[0,1]],[490,230,"start",[0,-1]]],"need":"ia","vis":[],"t":"F","x":490,"y":218,"anc":"start"},{"f":"ln","id":"lnb","pts":[[430,460],[840,460]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"tbt","k":"tb","bases":[[444,434,"start",[0,-1]]],"need":"tb","vis":[],"t":"F","x":444,"y":422,"anc":"start"},{"f":"ar","id":"iab","x0":490,"y0":460,"x1":560,"y1":460,"w":4,"need":"ib","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ibt","k":"ib","bases":[[525,490,"middle",[0,1]],[490,430,"start",[0,-1]]],"need":"ib","vis":[],"t":"F","x":525,"y":490,"anc":"middle"},{"f":"ln","id":"lnc","pts":[[430,660],[840,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"tct","k":"tc","bases":[[444,634,"start",[0,-1]]],"need":"tc","vis":[],"t":"F","x":444,"y":622,"anc":"start"},{"f":"ar","id":"iac","x0":490,"y0":660,"x1":560,"y1":660,"w":4,"need":"ic","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ict","k":"ic","bases":[[525,690,"middle",[0,1]],[490,630,"start",[0,-1]]],"need":"ic","vis":[],"t":"F","x":525,"y":690,"anc":"middle"},{"f":"ln","id":"sya","pts":[[190,460],[430,260]],"w":3,"sel":"kindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"syea","cx":286,"cy":380,"r":22,"fill":"w","sel":"kindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"syeas","pts":[[273,380],[274.62,376.94],[276.25,374.34],[277.88,372.61],[279.5,372],[281.12,372.61],[282.75,374.34],[284.38,376.94],[286,380],[287.62,383.06],[289.25,385.66],[290.88,387.39],[292.5,388],[294.12,387.39],[295.75,385.66],[297.38,383.06],[299,380]],"w":2,"noobs":1,"sel":"kindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ar","id":"syva","x0":221.98,"y0":381.28,"x1":298.8,"y1":317.26,"w":2,"need":"ea","sel":"kindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"lb","id":"eat","k":"ea","bases":[[234.79,318.54,"middle",[-25.61,-30.73]],[198.93,369.24,"end",[-45.61,-30.73]]],"vbases":{"Y":[[234.79,318.54,"middle",[-25.61,-30.73]],[198.93,369.24,"end",[-45.61,-30.73]]],"D":[[332.37,313.62,"middle",[0.26,-0.97]]],"V":[[332.37,313.62,"middle",[0.26,-0.97]]]},"need":"ea","sel":"kindS","var":{"Y":{"x":254.76,"y":223.8,"anc":"middle"},"D":{"x":378.75,"y":139.7,"anc":"middle"},"V":{"x":378.75,"y":139.7,"anc":"middle"}},"dflt":"D","vis":[],"t":"F","x":234.79,"y":318.54,"anc":"middle"},{"f":"ar","id":"isaa","x0":367.6,"y0":312,"x1":410.8,"y1":276,"w":4,"need":"isa","sel":"kindS","var":{"Y":{}},"dflt":"D","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"isat","k":"isa","bases":[[414.65,319.66,"start",[25.61,30.73]],[368.55,264.34,"end",[-25.61,-30.73]]],"need":"isa","vis":[],"t":"F","x":414.65,"y":319.66,"anc":"start"},{"f":"ln","id":"syb","pts":[[190,460],[430,460]],"w":3,"sel":"kindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"syeb","cx":358,"cy":460,"r":22,"fill":"w","sel":"kindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"syebs","pts":[[345,460],[346.62,456.94],[348.25,454.34],[349.88,452.61],[351.5,452],[353.12,452.61],[354.75,454.34],[356.38,456.94],[358,460],[359.62,463.06],[361.25,465.66],[362.88,467.39],[364.5,468],[366.12,467.39],[367.75,465.66],[369.38,463.06],[371,460]],"w":2,"noobs":1,"sel":"kindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ar","id":"syvb","x0":308,"y0":500,"x1":408,"y1":500,"w":2,"need":"eb","sel":"kindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"lb","id":"ebt","k":"eb","bases":[[358,540,"middle",[0,40]],[418,538,"start",[0.3,1]],[298,524,"end",[-20,40]]],"vbases":{"Y":[[358,540,"middle",[0,40]],[418,538,"start",[0.3,1]],[298,524,"end",[-20,40]]],"D":[[332.37,606.38,"middle",[0.26,0.97]]],"V":[[332.37,606.38,"middle",[0.26,0.97]]]},"need":"eb","sel":"kindS","var":{"Y":{"x":418,"y":538,"anc":"start"},"D":{"x":363.29,"y":722.33,"anc":"middle"},"V":{"x":363.29,"y":722.33,"anc":"middle"}},"dflt":"D","vis":[],"t":"F","x":358,"y":540,"anc":"middle"},{"f":"ar","id":"isab","x0":386.8,"y0":460,"x1":430,"y1":460,"w":4,"need":"isb","sel":"kindS","var":{"Y":{}},"dflt":"D","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"isbt","k":"isb","bases":[[410.8,424,"middle",[0,-40]],[410.8,496,"middle",[0,40]]],"need":"isb","vis":[],"t":"F","x":410.8,"y":424,"anc":"middle"},{"f":"ln","id":"syc","pts":[[190,460],[430,660]],"w":3,"sel":"kindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"syec","cx":286,"cy":540,"r":22,"fill":"w","sel":"kindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"syecs","pts":[[273,540],[274.62,536.94],[276.25,534.34],[277.88,532.61],[279.5,532],[281.12,532.61],[282.75,534.34],[284.38,536.94],[286,540],[287.62,543.06],[289.25,545.66],[290.88,547.39],[292.5,548],[294.12,547.39],[295.75,545.66],[297.38,543.06],[299,540]],"w":2,"noobs":1,"sel":"kindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ar","id":"syvc","x0":221.98,"y0":538.72,"x1":298.8,"y1":602.74,"w":2,"need":"ec","sel":"kindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"lb","id":"ect","k":"ec","bases":[[234.79,601.46,"middle",[-25.61,30.73]],[198.93,550.76,"end",[-45.61,30.73]]],"vbases":{"Y":[[234.79,601.46,"middle",[-25.61,30.73]],[198.93,550.76,"end",[-45.61,30.73]]],"D":[[192,460,"end",[-1,0]]],"V":[[192,460,"end",[-1,0]]]},"need":"ec","sel":"kindS","var":{"Y":{"x":202.01,"y":600.18,"anc":"middle"},"D":{"x":172,"y":460,"anc":"end"},"V":{"x":172,"y":460,"anc":"end"}},"dflt":"D","vis":[],"t":"F","x":234.79,"y":601.46,"anc":"middle"},{"f":"ar","id":"isac","x0":367.6,"y0":608,"x1":410.8,"y1":644,"w":4,"need":"isc","sel":"kindS","var":{"Y":{}},"dflt":"D","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"isct","k":"isc","bases":[[414.65,600.34,"end",[25.61,-30.73]],[368.55,655.66,"start",[-25.61,30.73]]],"need":"isc","vis":[],"t":"F","x":414.65,"y":600.34,"anc":"end"},{"f":"c","id":"sn","cx":190,"cy":460,"r":6,"fill":"k","sel":"kindS","var":{"Y":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"sda","pts":[[400,460],[240,260]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"sdea","cx":320,"cy":360,"r":22,"fill":"w","sel":"kindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"sdeas","pts":[[307,360],[308.62,356.94],[310.25,354.34],[311.88,352.61],[313.5,352],[315.12,352.61],[316.75,354.34],[318.38,356.94],[320,360],[321.62,363.06],[323.25,365.66],[324.88,367.39],[326.5,368],[328.12,367.39],[329.75,365.66],[331.38,363.06],[333,360]],"w":2,"noobs":1,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"sdb","pts":[[240,660],[400,460]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"sdeb","cx":320,"cy":560,"r":22,"fill":"w","sel":"kindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"sdebs","pts":[[307,560],[308.62,556.94],[310.25,554.34],[311.88,552.61],[313.5,552],[315.12,552.61],[316.75,554.34],[318.38,556.94],[320,560],[321.62,563.06],[323.25,565.66],[324.88,567.39],[326.5,568],[328.12,567.39],[329.75,565.66],[331.38,563.06],[333,560]],"w":2,"noobs":1,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"sdc","pts":[[240,260],[240,660]],"w":3,"no":["ecx"],"sel":"kindS","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"c","id":"sdec","cx":240,"cy":460,"r":22,"fill":"w","no":["ecx"],"sel":"kindS","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"sdecs","pts":[[227,460],[228.62,456.94],[230.25,454.34],[231.88,452.61],[233.5,452],[235.12,452.61],[236.75,454.34],[238.38,456.94],[240,460],[241.62,463.06],[243.25,465.66],[244.88,467.39],[246.5,468],[248.12,467.39],[249.75,465.66],[251.38,463.06],[253,460]],"w":2,"noobs":1,"no":["ecx"],"sel":"kindS","var":{"D":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"sdwa","pts":[[240,260],[430,260]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"sdwb","pts":[[400,460],[430,460]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"sdwc","pts":[[240,660],[430,660]],"w":3,"sel":"kindS","var":{"D":{},"V":{}},"dflt":"D","vis":[],"t":"F"},{"f":"ln","id":"lya","pts":[[840,260],[1040,460]],"w":3,"sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"lyba","cx":940,"cy":360,"r":1,"fill":"n","sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"lyza","pts":[[931.51,331.72],[968.28,368.49],[948.49,388.28],[911.72,351.51]],"w":3,"close":1,"sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"zat","k":"za","bases":[[960,316,"start",[0.6,-0.8]],[910,316,"end",[-0.6,-0.8]]],"vbases":{"Y":[[960,316,"start",[0.6,-0.8]],[910,316,"end",[-0.6,-0.8]]],"D":[[890,320,"end",[-0.7,-0.7]],[950,226,"middle",[0,-1]]]},"need":"za","sel":"kindL","var":{"Y":{"x":794.8,"y":162.4,"anc":"end"},"D":{"x":950,"y":160,"anc":"middle"}},"dflt":"Y","vis":[],"t":"F","x":960,"y":316,"anc":"start"},{"f":"ln","id":"lyb","pts":[[840,460],[1040,460]],"w":3,"sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"lybb","cx":940,"cy":460,"r":1,"fill":"n","sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"lyzb","pts":[[914,446],[966,446],[966,474],[914,474]],"w":3,"close":1,"sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"zbt","k":"zb","bases":[[940,416,"middle",[0,-1]],[940,504,"middle",[0,1]]],"vbases":{"Y":[[940,416,"middle",[0,-1]],[940,504,"middle",[0,1]]],"D":[[890,600,"end",[-0.7,0.7]],[950,694,"middle",[0,1]]]},"need":"zb","sel":"kindL","var":{"Y":{"x":864,"y":372,"anc":"middle"},"D":{"x":871.62,"y":581.62,"anc":"end"}},"dflt":"Y","vis":[],"t":"F","x":940,"y":416,"anc":"middle"},{"f":"ln","id":"lyc","pts":[[840,660],[1040,460]],"w":3,"sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"c","id":"lybc","cx":940,"cy":560,"r":1,"fill":"n","sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"lyzc","pts":[[911.72,568.49],[948.49,531.72],[968.28,551.51],[931.51,588.28]],"w":3,"close":1,"sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"lb","id":"zct","k":"zc","bases":[[960,604,"start",[0.6,0.8]],[910,604,"end",[-0.6,0.8]]],"vbases":{"Y":[[960,604,"start",[0.6,0.8]],[910,604,"end",[-0.6,0.8]]],"D":[[1064,460,"start",[1,0]]]},"need":"zc","sel":"kindL","var":{"Y":{"x":1028,"y":568,"anc":"start"},"D":{"x":1064,"y":460,"anc":"start"}},"dflt":"Y","vis":[],"t":"F","x":960,"y":604,"anc":"start"},{"f":"c","id":"ln2","cx":1040,"cy":460,"r":6,"fill":"k","sel":"kindL","var":{"Y":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"lda","pts":[[1020,260],[840,460]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"ldza","pts":[[957.8,350.04],[923.01,388.69],[902.2,369.96],[936.99,331.31]],"w":3,"close":1,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"ipha","x0":911.86,"y0":418.47,"x1":882.43,"y1":451.17,"w":4,"need":"iab","sel":"kindL","var":{"D":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iabt","k":"iab","bases":[[906.91,467.39,"middle",[0.29,0.96]],[874.16,358.19,"middle",[-0.29,-0.96]]],"need":"iab","vis":[],"t":"F","x":906.91,"y":467.39,"anc":"middle"},{"f":"ln","id":"ldb","pts":[[840,460],[1020,660]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"ldzb","pts":[[923.01,531.31],[957.8,569.96],[936.99,588.69],[902.2,550.04]],"w":3,"close":1,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"iphb","x0":965.38,"y0":561,"x1":994.81,"y1":593.7,"w":4,"need":"ibc","sel":"kindL","var":{"D":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ibct","k":"ibc","bases":[[989.87,544.78,"middle",[0.29,-0.96]],[957.11,653.98,"middle",[-0.29,0.96]]],"need":"ibc","vis":[],"t":"F","x":989.87,"y":544.78,"anc":"middle"},{"f":"ln","id":"ldc","pts":[[1020,660],[1020,260]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"ldzc","pts":[[1006,486],[1006,434],[1034,434],[1034,486]],"w":3,"close":1,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"iphc","x0":990,"y0":420,"x1":990,"y1":376,"w":4,"need":"ica","sel":"kindL","var":{"D":{}},"dflt":"Y","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"icat","k":"ica","bases":[[956,398,"middle",[-1,0]],[1070,398,"middle",[1,0]]],"need":"ica","vis":[],"t":"F","x":956,"y":398,"anc":"middle"},{"f":"ln","id":"ldwa","pts":[[840,260],[1020,260]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ln","id":"ldwc","pts":[[840,660],[1020,660]],"w":3,"sel":"kindL","var":{"D":{}},"dflt":"Y","vis":[],"t":"F"},{"f":"ar","id":"vab","x0":720,"y0":450,"x1":720,"y1":270,"w":2,"need":"vab","vis":[],"t":"F"},{"f":"lb","id":"vabt","k":"vab","bases":[[704,390,"end",[-1,0]],[704,330,"end",[-1,0]],[736,390,"start",[1,0]],[704,360,"end",[-1,0]]],"need":"vab","vis":[],"t":"F","x":704,"y":390,"anc":"end"},{"f":"ar","id":"vbc","x0":720,"y0":650,"x1":720,"y1":470,"w":2,"need":"vbc","vis":[],"t":"F"},{"f":"lb","id":"vbct","k":"vbc","bases":[[704,590,"end",[-1,0]],[704,530,"end",[-1,0]],[736,590,"start",[1,0]],[704,560,"end",[-1,0]]],"need":"vbc","vis":[],"t":"F","x":704,"y":590,"anc":"end"},{"f":"ar","id":"vca","x0":770,"y0":270,"x1":770,"y1":650,"w":2,"need":"vca","vis":[],"t":"F"},{"f":"lb","id":"vcat","k":"vca","bases":[[786,590,"start",[1,0]],[786,360,"start",[1,0]]],"need":"vca","vis":[],"t":"F","x":786,"y":590,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU61s4dy(d, p, L){ tbFig_Draw(d, p, L, U61S4K.dy); }
// ---- 61-5 3つの電源のベクトルの和 の図（※ textbook/gen/make_section.py が textbook/gen/data/u61_s5.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U61S5K = {
  ab: {"vars":[],"items":[{"f":"ln","id":"sw0","pts":[[300,200],[300,278]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"seea","cx":300,"cy":300,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"seeas","pts":[[287,300],[288.62,296.94],[290.25,294.34],[291.88,292.61],[293.5,292],[295.12,292.61],[296.75,294.34],[298.38,296.94],[300,300],[301.62,303.06],[303.25,305.66],[304.88,307.39],[306.5,308],[308.12,307.39],[309.75,305.66],[311.38,303.06],[313,300]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"saea","x0":244,"y0":346,"x1":244,"y1":254,"w":2,"vis":[],"t":"F"},{"f":"lb","id":"eat","k":"ea","bases":[[222,300,"end",[-1,0]],[340,300,"start",[1,0]]],"need":"ea","vis":[],"t":"F","x":340,"y":300,"anc":"start"},{"f":"ln","id":"sw1","pts":[[300,322],[300,478]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"seeb","cx":300,"cy":500,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"seebs","pts":[[287,500],[288.62,496.94],[290.25,494.34],[291.88,492.61],[293.5,492],[295.12,492.61],[296.75,494.34],[298.38,496.94],[300,500],[301.62,503.06],[303.25,505.66],[304.88,507.39],[306.5,508],[308.12,507.39],[309.75,505.66],[311.38,503.06],[313,500]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"saeb","x0":244,"y0":454,"x1":244,"y1":546,"w":2,"vis":[],"t":"F"},{"f":"lb","id":"ebt","k":"eb","bases":[[222,500,"end",[-1,0]],[340,500,"start",[1,0]]],"need":"eb","vis":[],"t":"F","x":340,"y":500,"anc":"start"},{"f":"ln","id":"swe","pts":[[300,522],[300,600]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"top","pts":[[300,200],[700,200]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"bot","pts":[[300,600],[700,600]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"xr","pts":[[714,374],[714,426],[686,426],[686,374]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"rw0","pts":[[700,200],[700,374]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"rw1","pts":[[700,426],[700,600]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"rt","k":"r","bases":[[740,400,"start",[1,0]],[660,400,"end",[-1,0]]],"need":"r","vis":[],"t":"F","x":660,"y":400,"anc":"end"},{"f":"ar","id":"ai","x0":440,"y0":200,"x1":540,"y1":200,"w":4,"need":"i","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[490,170,"middle",[0,-1]],[490,234,"middle",[0,1]]],"need":"i","vis":[],"t":"F","x":490,"y":170,"anc":"middle"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]},
  abc: {"vars":[],"items":[{"f":"ln","id":"sw0","pts":[[300,200],[300,278]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"seea","cx":300,"cy":300,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"seeas","pts":[[287,300],[288.62,296.94],[290.25,294.34],[291.88,292.61],[293.5,292],[295.12,292.61],[296.75,294.34],[298.38,296.94],[300,300],[301.62,303.06],[303.25,305.66],[304.88,307.39],[306.5,308],[308.12,307.39],[309.75,305.66],[311.38,303.06],[313,300]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"saea","x0":244,"y0":346,"x1":244,"y1":254,"w":2,"vis":[],"t":"F"},{"f":"lb","id":"eat","k":"ea","bases":[[222,300,"end",[-1,0]],[340,300,"start",[1,0]]],"need":"ea","vis":[],"t":"F","x":340,"y":300,"anc":"start"},{"f":"ln","id":"sw1","pts":[[300,322],[300,478]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"seeb","cx":300,"cy":500,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"seebs","pts":[[287,500],[288.62,496.94],[290.25,494.34],[291.88,492.61],[293.5,492],[295.12,492.61],[296.75,494.34],[298.38,496.94],[300,500],[301.62,503.06],[303.25,505.66],[304.88,507.39],[306.5,508],[308.12,507.39],[309.75,505.66],[311.38,503.06],[313,500]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"saeb","x0":244,"y0":546,"x1":244,"y1":454,"w":2,"vis":[],"t":"F"},{"f":"lb","id":"ebt","k":"eb","bases":[[222,500,"end",[-1,0]],[340,500,"start",[1,0]]],"need":"eb","vis":[],"t":"F","x":340,"y":500,"anc":"start"},{"f":"ln","id":"sw2","pts":[[300,522],[300,678]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"seec","cx":300,"cy":700,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"seecs","pts":[[287,700],[288.62,696.94],[290.25,694.34],[291.88,692.61],[293.5,692],[295.12,692.61],[296.75,694.34],[298.38,696.94],[300,700],[301.62,703.06],[303.25,705.66],[304.88,707.39],[306.5,708],[308.12,707.39],[309.75,705.66],[311.38,703.06],[313,700]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"saec","x0":244,"y0":654,"x1":244,"y1":746,"w":2,"vis":[],"t":"F"},{"f":"lb","id":"ect","k":"ec","bases":[[222,700,"end",[-1,0]],[340,700,"start",[1,0]]],"need":"ec","vis":[],"t":"F","x":340,"y":700,"anc":"start"},{"f":"ln","id":"swe","pts":[[300,722],[300,800]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"top","pts":[[300,200],[700,200]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"bot","pts":[[300,800],[700,800]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"xr","pts":[[714,474],[714,526],[686,526],[686,474]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"rw0","pts":[[700,200],[700,474]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"rw1","pts":[[700,526],[700,800]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"rt","k":"r","bases":[[740,500,"start",[1,0]],[660,500,"end",[-1,0]]],"need":"r","vis":[],"t":"F","x":660,"y":444,"anc":"end"},{"f":"ar","id":"ai","x0":440,"y0":200,"x1":540,"y1":200,"w":4,"need":"i","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[490,170,"middle",[0,-1]],[490,234,"middle",[0,1]]],"need":"i","vis":[],"t":"F","x":490,"y":164,"anc":"middle"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU61s5ab(d, p, L){ tbFig_Draw(d, p, L, U61S5K.ab); }
function tbU61s5abc(d, p, L){ tbFig_Draw(d, p, L, U61S5K.abc); }
// ---- 61-6 V結線の式から三相の電力 の図（※ textbook/gen/make_section.py が textbook/gen/data/u61_s6.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U61S6K = {
  v: {"vars":[],"items":[{"f":"ln","id":"sda","pts":[[400,460],[240,260]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"sdea","cx":320,"cy":360,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"sdeas","pts":[[307,360],[308.62,356.94],[310.25,354.34],[311.88,352.61],[313.5,352],[315.12,352.61],[316.75,354.34],[318.38,356.94],[320,360],[321.62,363.06],[323.25,365.66],[324.88,367.39],[326.5,368],[328.12,367.39],[329.75,365.66],[331.38,363.06],[333,360]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"lb","id":"eat","k":"ea","bases":[[332.37,313.62,"middle",[0.26,-0.97]]],"need":"ea","vis":[],"t":"F","x":417.4,"y":212.1,"anc":"middle"},{"f":"ln","id":"sdb","pts":[[240,660],[400,460]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"sdeb","cx":320,"cy":560,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"sdebs","pts":[[307,560],[308.62,556.94],[310.25,554.34],[311.88,552.61],[313.5,552],[315.12,552.61],[316.75,554.34],[318.38,556.94],[320,560],[321.62,563.06],[323.25,565.66],[324.88,567.39],[326.5,568],[328.12,567.39],[329.75,565.66],[331.38,563.06],[333,560]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"lb","id":"ebt","k":"eb","bases":[[332.37,606.38,"middle",[0.26,0.97]]],"need":"eb","vis":[],"t":"F","x":332.37,"y":606.38,"anc":"middle"},{"f":"ln","id":"sdwa","pts":[[240,260],[430,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"sdwb","pts":[[400,460],[430,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"sdwc","pts":[[240,660],[430,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"tat","k":"ta","bases":[[444,234,"start",[0,-1]]],"need":"ta","vis":[],"t":"F","x":444,"y":174,"anc":"start"},{"f":"lb","id":"tbt","k":"tb","bases":[[444,434,"start",[0,-1]]],"need":"tb","vis":[],"t":"F","x":444,"y":434,"anc":"start"},{"f":"lb","id":"tct","k":"tc","bases":[[444,634,"start",[0,-1]]],"need":"tc","vis":[],"t":"F","x":444,"y":634,"anc":"start"},{"f":"ar","id":"iaa","x0":490,"y0":260,"x1":560,"y1":260,"w":4,"need":"ia","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iat","k":"ia","bases":[[525,290,"middle",[0,1]],[525,230,"middle",[0,-1]]],"need":"ia","vis":[],"t":"F","x":525,"y":290,"anc":"middle"},{"f":"ar","id":"iab","x0":490,"y0":460,"x1":560,"y1":460,"w":4,"need":"ib","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ibt","k":"ib","bases":[[525,490,"middle",[0,1]],[525,430,"middle",[0,-1]]],"need":"ib","vis":[],"t":"F","x":525,"y":490,"anc":"middle"},{"f":"ar","id":"iac","x0":490,"y0":660,"x1":560,"y1":660,"w":4,"need":"ic","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ict","k":"ic","bases":[[525,690,"middle",[0,1]],[525,630,"middle",[0,-1]]],"need":"ic","vis":[],"t":"F","x":525,"y":690,"anc":"middle"},{"f":"ln","id":"xra","pts":[[634,246],[686,246],[686,274],[634,274]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"rat","k":"ra","bases":[[660,220,"middle",[0,-1]],[660,310,"middle",[0,1]]],"need":"ra","vis":[],"t":"F","x":660,"y":220,"anc":"middle"},{"f":"ln","id":"xla","pts":[[740,260],[740.57,256.84],[742.2,254.17],[744.63,252.38],[747.5,251.75],[750.37,252.38],[752.8,254.17],[754.43,256.84],[755,260],[755,260],[755.57,256.84],[757.2,254.17],[759.63,252.38],[762.5,251.75],[765.37,252.38],[767.8,254.17],[769.43,256.84],[770,260],[770,260],[770.57,256.84],[772.2,254.17],[774.63,252.38],[777.5,251.75],[780.37,252.38],[782.8,254.17],[784.43,256.84],[785,260],[785,260],[785.57,256.84],[787.2,254.17],[789.63,252.38],[792.5,251.75],[795.37,252.38],[797.8,254.17],[799.43,256.84],[800,260]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"lat","k":"la","bases":[[770,220,"middle",[0,-1]],[770,310,"middle",[0,1]]],"need":"la","vis":[],"t":"F","x":770,"y":220,"anc":"middle"},{"f":"ln","id":"yea","pts":[[860,260],[900,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"xrb","pts":[[634,446],[686,446],[686,474],[634,474]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"rbt","k":"rb","bases":[[660,420,"middle",[0,-1]],[660,510,"middle",[0,1]]],"need":"rb","vis":[],"t":"F","x":660,"y":420,"anc":"middle"},{"f":"ln","id":"xlb","pts":[[740,460],[740.57,456.84],[742.2,454.17],[744.63,452.38],[747.5,451.75],[750.37,452.38],[752.8,454.17],[754.43,456.84],[755,460],[755,460],[755.57,456.84],[757.2,454.17],[759.63,452.38],[762.5,451.75],[765.37,452.38],[767.8,454.17],[769.43,456.84],[770,460],[770,460],[770.57,456.84],[772.2,454.17],[774.63,452.38],[777.5,451.75],[780.37,452.38],[782.8,454.17],[784.43,456.84],[785,460],[785,460],[785.57,456.84],[787.2,454.17],[789.63,452.38],[792.5,451.75],[795.37,452.38],[797.8,454.17],[799.43,456.84],[800,460]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"lbt","k":"lb","bases":[[770,420,"middle",[0,-1]],[770,510,"middle",[0,1]]],"need":"lb","vis":[],"t":"F","x":770,"y":420,"anc":"middle"},{"f":"ln","id":"yeb","pts":[[860,460],[900,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"xrc","pts":[[634,646],[686,646],[686,674],[634,674]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"rct","k":"rc","bases":[[660,620,"middle",[0,-1]],[660,710,"middle",[0,1]]],"need":"rc","vis":[],"t":"F","x":660,"y":620,"anc":"middle"},{"f":"ln","id":"xlc","pts":[[740,660],[740.57,656.84],[742.2,654.17],[744.63,652.38],[747.5,651.75],[750.37,652.38],[752.8,654.17],[754.43,656.84],[755,660],[755,660],[755.57,656.84],[757.2,654.17],[759.63,652.38],[762.5,651.75],[765.37,652.38],[767.8,654.17],[769.43,656.84],[770,660],[770,660],[770.57,656.84],[772.2,654.17],[774.63,652.38],[777.5,651.75],[780.37,652.38],[782.8,654.17],[784.43,656.84],[785,660],[785,660],[785.57,656.84],[787.2,654.17],[789.63,652.38],[792.5,651.75],[795.37,652.38],[797.8,654.17],[799.43,656.84],[800,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"lct","k":"lc","bases":[[770,620,"middle",[0,-1]],[770,710,"middle",[0,1]]],"need":"lc","vis":[],"t":"F","x":770,"y":620,"anc":"middle"},{"f":"ln","id":"yec","pts":[[860,660],[900,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"neu","pts":[[900,260],[900,660]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"ndot","cx":900,"cy":460,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"nnt","k":"nn","bases":[[920,460,"start",[1,0]]],"need":"nn","vis":[],"t":"F","x":920,"y":460,"anc":"start"},{"f":"ln","id":"lna0","pts":[[430,260],[629,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lna1","pts":[[691,260],[739,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lna2","pts":[[801,260],[860,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnb0","pts":[[430,460],[629,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnb1","pts":[[691,460],[739,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnb2","pts":[[801,460],[860,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnc0","pts":[[430,660],[629,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnc1","pts":[[691,660],[739,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnc2","pts":[[801,660],[860,660]],"w":3,"vis":[],"t":"F"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU61s6v(d, p, L){ tbFig_Draw(d, p, L, U61S6K.v); }
// ---- 61-7 力率1を文字式で の図（※ textbook/gen/make_section.py が textbook/gen/data/u61_s7.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U61S7K = {
  cd: {"vars":[],"items":[{"f":"ln","id":"sya","pts":[[190,460],[430,260]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"syea","cx":286,"cy":380,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"syeas","pts":[[273,380],[274.62,376.94],[276.25,374.34],[277.88,372.61],[279.5,372],[281.12,372.61],[282.75,374.34],[284.38,376.94],[286,380],[287.62,383.06],[289.25,385.66],[290.88,387.39],[292.5,388],[294.12,387.39],[295.75,385.66],[297.38,383.06],[299,380]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"syva","x0":221.98,"y0":381.28,"x1":298.8,"y1":317.26,"w":2,"need":"ea","vis":[],"t":"F"},{"f":"lb","id":"eat","k":"ea","bases":[[234.79,318.54,"middle",[-25.61,-30.73]],[198.93,369.24,"end",[-45.61,-30.73]]],"need":"ea","vis":[],"t":"F","x":215.58,"y":295.5,"anc":"middle"},{"f":"ln","id":"syb","pts":[[190,460],[430,460]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"syeb","cx":358,"cy":460,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"syebs","pts":[[345,460],[346.62,456.94],[348.25,454.34],[349.88,452.61],[351.5,452],[353.12,452.61],[354.75,454.34],[356.38,456.94],[358,460],[359.62,463.06],[361.25,465.66],[362.88,467.39],[364.5,468],[366.12,467.39],[367.75,465.66],[369.38,463.06],[371,460]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"syvb","x0":308,"y0":500,"x1":408,"y1":500,"w":2,"need":"eb","vis":[],"t":"F"},{"f":"lb","id":"ebt","k":"eb","bases":[[358,540,"middle",[0,40]],[418,538,"start",[0.3,1]],[298,524,"end",[-20,40]]],"need":"eb","vis":[],"t":"F","x":384,"y":546,"anc":"middle"},{"f":"ln","id":"syc","pts":[[190,460],[430,660]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"syec","cx":286,"cy":540,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"syecs","pts":[[273,540],[274.62,536.94],[276.25,534.34],[277.88,532.61],[279.5,532],[281.12,532.61],[282.75,534.34],[284.38,536.94],[286,540],[287.62,543.06],[289.25,545.66],[290.88,547.39],[292.5,548],[294.12,547.39],[295.75,545.66],[297.38,543.06],[299,540]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"syvc","x0":221.98,"y0":538.72,"x1":298.8,"y1":602.74,"w":2,"need":"ec","vis":[],"t":"F"},{"f":"lb","id":"ect","k":"ec","bases":[[234.79,601.46,"middle",[-25.61,30.73]],[198.93,550.76,"end",[-45.61,30.73]]],"need":"ec","vis":[],"t":"F","x":215.58,"y":624.5,"anc":"middle"},{"f":"c","id":"sn","cx":190,"cy":460,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"tat","k":"ta","bases":[[444,234,"start",[0,-1]]],"need":"ta","vis":[],"t":"F","x":444,"y":214,"anc":"start"},{"f":"lb","id":"tbt","k":"tb","bases":[[444,434,"start",[0,-1]]],"need":"tb","vis":[],"t":"F","x":444,"y":414,"anc":"start"},{"f":"lb","id":"tct","k":"tc","bases":[[444,634,"start",[0,-1]]],"need":"tc","vis":[],"t":"F","x":444,"y":614,"anc":"start"},{"f":"ar","id":"iaa","x0":490,"y0":260,"x1":560,"y1":260,"w":4,"need":"ia","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iat","k":"ia","bases":[[525,290,"middle",[0,1]],[525,230,"middle",[0,-1]]],"need":"ia","vis":[],"t":"F","x":525,"y":310,"anc":"middle"},{"f":"ar","id":"iab","x0":490,"y0":460,"x1":560,"y1":460,"w":4,"need":"ib","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ibt","k":"ib","bases":[[525,490,"middle",[0,1]],[525,430,"middle",[0,-1]]],"need":"ib","vis":[],"t":"F","x":525,"y":490,"anc":"middle"},{"f":"ar","id":"iac","x0":490,"y0":660,"x1":560,"y1":660,"w":4,"need":"ic","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ict","k":"ic","bases":[[525,690,"middle",[0,1]],[525,630,"middle",[0,-1]]],"need":"ic","vis":[],"t":"F","x":525,"y":690,"anc":"middle"},{"f":"ln","id":"swl","pts":[[630,200],[630,720]],"dash":1,"w":3,"vis":[],"t":"F"},{"f":"lb","id":"swt","k":"sw","bases":[[630,180,"middle",[0,-1]],[650,190,"start",[1,-1]]],"need":"sw","vis":[],"t":"F","x":650,"y":190,"anc":"start"},{"f":"ln","id":"xcab","pts":[[688,353],[732,353]],"w":4,"vis":[],"t":"F"},{"f":"ln","id":"xcabq","pts":[[688,367],[732,367]],"w":4,"vis":[],"t":"F"},{"f":"ln","id":"w0cab","pts":[[710,260],[710,353]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"w1cab","pts":[[710,367],[710,460]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"cabt","k":"cab","bases":[[744,360,"start",[1,0]],[676,360,"end",[-1,0]],[744,320,"start",[1,-0.5]],[744,400,"start",[1,0.5]]],"need":"cab","vis":[],"t":"F","x":781.57,"y":216.25,"anc":"start"},{"f":"ln","id":"xcbc","pts":[[828,553],[872,553]],"w":4,"vis":[],"t":"F"},{"f":"ln","id":"xcbcq","pts":[[828,567],[872,567]],"w":4,"vis":[],"t":"F"},{"f":"ln","id":"w0cbc","pts":[[850,460],[850,553]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"w1cbc","pts":[[850,567],[850,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"cbct","k":"cbc","bases":[[884,560,"start",[1,0]],[816,560,"end",[-1,0]],[884,520,"start",[1,-0.5]],[884,600,"start",[1,0.5]]],"need":"cbc","vis":[],"t":"F","x":884,"y":560,"anc":"start"},{"f":"ln","id":"xcca","pts":[[968,353],[1012,353]],"w":4,"vis":[],"t":"F"},{"f":"ln","id":"xccaq","pts":[[968,367],[1012,367]],"w":4,"vis":[],"t":"F"},{"f":"ln","id":"w0cca","pts":[[990,260],[990,353]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"w1cca","pts":[[990,367],[990,448],[994.59,448.91],[998.49,451.51],[1001.09,455.41],[1002,460],[1001.09,464.59],[998.49,468.49],[994.59,471.09],[990,472],[990,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"ccat","k":"cca","bases":[[1024,360,"start",[1,0]],[956,360,"end",[-1,0]],[1024,320,"start",[1,-0.5]],[1024,400,"start",[1,0.5]]],"need":"cca","vis":[],"t":"F","x":1024,"y":360,"anc":"start"},{"f":"ln","id":"xra","pts":[[1104,246],[1156,246],[1156,274],[1104,274]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"rat","k":"ra","bases":[[1130,220,"middle",[0,-1]],[1130,310,"middle",[0,1]]],"need":"ra","vis":[],"t":"F","x":1130,"y":316,"anc":"middle"},{"f":"ln","id":"xla","pts":[[1210,260],[1210.57,256.84],[1212.2,254.17],[1214.63,252.38],[1217.5,251.75],[1220.37,252.38],[1222.8,254.17],[1224.43,256.84],[1225,260],[1225,260],[1225.57,256.84],[1227.2,254.17],[1229.63,252.38],[1232.5,251.75],[1235.37,252.38],[1237.8,254.17],[1239.43,256.84],[1240,260],[1240,260],[1240.57,256.84],[1242.2,254.17],[1244.63,252.38],[1247.5,251.75],[1250.37,252.38],[1252.8,254.17],[1254.43,256.84],[1255,260],[1255,260],[1255.57,256.84],[1257.2,254.17],[1259.63,252.38],[1262.5,251.75],[1265.37,252.38],[1267.8,254.17],[1269.43,256.84],[1270,260]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"lat","k":"la","bases":[[1240,220,"middle",[0,-1]],[1240,310,"middle",[0,1]]],"need":"la","vis":[],"t":"F","x":1240,"y":208,"anc":"middle"},{"f":"ln","id":"yea","pts":[[1330,260],[1370,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"xrb","pts":[[1104,446],[1156,446],[1156,474],[1104,474]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"rbt","k":"rb","bases":[[1130,420,"middle",[0,-1]],[1130,510,"middle",[0,1]]],"need":"rb","vis":[],"t":"F","x":1130,"y":420,"anc":"middle"},{"f":"ln","id":"xlb","pts":[[1210,460],[1210.57,456.84],[1212.2,454.17],[1214.63,452.38],[1217.5,451.75],[1220.37,452.38],[1222.8,454.17],[1224.43,456.84],[1225,460],[1225,460],[1225.57,456.84],[1227.2,454.17],[1229.63,452.38],[1232.5,451.75],[1235.37,452.38],[1237.8,454.17],[1239.43,456.84],[1240,460],[1240,460],[1240.57,456.84],[1242.2,454.17],[1244.63,452.38],[1247.5,451.75],[1250.37,452.38],[1252.8,454.17],[1254.43,456.84],[1255,460],[1255,460],[1255.57,456.84],[1257.2,454.17],[1259.63,452.38],[1262.5,451.75],[1265.37,452.38],[1267.8,454.17],[1269.43,456.84],[1270,460]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"lbt","k":"lb","bases":[[1240,420,"middle",[0,-1]],[1240,510,"middle",[0,1]]],"need":"lb","vis":[],"t":"F","x":1240,"y":420,"anc":"middle"},{"f":"ln","id":"yeb","pts":[[1330,460],[1370,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"xrc","pts":[[1104,646],[1156,646],[1156,674],[1104,674]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"rct","k":"rc","bases":[[1130,620,"middle",[0,-1]],[1130,710,"middle",[0,1]]],"need":"rc","vis":[],"t":"F","x":1130,"y":620,"anc":"middle"},{"f":"ln","id":"xlc","pts":[[1210,660],[1210.57,656.84],[1212.2,654.17],[1214.63,652.38],[1217.5,651.75],[1220.37,652.38],[1222.8,654.17],[1224.43,656.84],[1225,660],[1225,660],[1225.57,656.84],[1227.2,654.17],[1229.63,652.38],[1232.5,651.75],[1235.37,652.38],[1237.8,654.17],[1239.43,656.84],[1240,660],[1240,660],[1240.57,656.84],[1242.2,654.17],[1244.63,652.38],[1247.5,651.75],[1250.37,652.38],[1252.8,654.17],[1254.43,656.84],[1255,660],[1255,660],[1255.57,656.84],[1257.2,654.17],[1259.63,652.38],[1262.5,651.75],[1265.37,652.38],[1267.8,654.17],[1269.43,656.84],[1270,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"lct","k":"lc","bases":[[1240,620,"middle",[0,-1]],[1240,710,"middle",[0,1]]],"need":"lc","vis":[],"t":"F","x":1240,"y":620,"anc":"middle"},{"f":"ln","id":"yec","pts":[[1330,660],[1370,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"neu","pts":[[1370,260],[1370,660]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"ndot","cx":1370,"cy":460,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"nnt","k":"nn","bases":[[1390,460,"start",[1,0]]],"need":"nn","vis":[],"t":"F","x":1390,"y":460,"anc":"start"},{"f":"ln","id":"lna0","pts":[[430,260],[1099,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lna1","pts":[[1161,260],[1209,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lna2","pts":[[1271,260],[1330,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnb0","pts":[[430,460],[1099,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnb1","pts":[[1161,460],[1209,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnb2","pts":[[1271,460],[1330,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnc0","pts":[[430,660],[1099,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnc1","pts":[[1161,660],[1209,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnc2","pts":[[1271,660],[1330,660]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"dt0","cx":710,"cy":260,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt1","cx":710,"cy":460,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt2","cx":850,"cy":460,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt3","cx":850,"cy":660,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt4","cx":990,"cy":260,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt5","cx":990,"cy":660,"r":6,"fill":"k","vis":[],"t":"F"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU61s7cd(d, p, L){ tbFig_Draw(d, p, L, U61S7K.cd); }
// ---- 61-8 つり合っていないΔをYに の図（※ textbook/gen/make_section.py が textbook/gen/data/u61_s8.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U61S8K = {
  t2: {"vars":[],"items":[{"f":"ln","id":"sya","pts":[[190,460],[430,260]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"syea","cx":286,"cy":380,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"syeas","pts":[[273,380],[274.62,376.94],[276.25,374.34],[277.88,372.61],[279.5,372],[281.12,372.61],[282.75,374.34],[284.38,376.94],[286,380],[287.62,383.06],[289.25,385.66],[290.88,387.39],[292.5,388],[294.12,387.39],[295.75,385.66],[297.38,383.06],[299,380]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"syva","x0":221.98,"y0":381.28,"x1":298.8,"y1":317.26,"w":2,"need":"ea","vis":[],"t":"F"},{"f":"lb","id":"eat","k":"ea","bases":[[234.79,318.54,"middle",[-25.61,-30.73]],[198.93,369.24,"end",[-45.61,-30.73]]],"need":"ea","vis":[],"t":"F","x":221.98,"y":303.18,"anc":"middle"},{"f":"ln","id":"syb","pts":[[190,460],[430,460]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"syeb","cx":358,"cy":460,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"syebs","pts":[[345,460],[346.62,456.94],[348.25,454.34],[349.88,452.61],[351.5,452],[353.12,452.61],[354.75,454.34],[356.38,456.94],[358,460],[359.62,463.06],[361.25,465.66],[362.88,467.39],[364.5,468],[366.12,467.39],[367.75,465.66],[369.38,463.06],[371,460]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"syvb","x0":308,"y0":500,"x1":408,"y1":500,"w":2,"need":"eb","vis":[],"t":"F"},{"f":"lb","id":"ebt","k":"eb","bases":[[358,540,"middle",[0,40]],[418,538,"start",[0.3,1]],[298,524,"end",[-20,40]]],"need":"eb","vis":[],"t":"F","x":374,"y":540,"anc":"middle"},{"f":"ln","id":"syc","pts":[[190,460],[430,660]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"syec","cx":286,"cy":540,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"syecs","pts":[[273,540],[274.62,536.94],[276.25,534.34],[277.88,532.61],[279.5,532],[281.12,532.61],[282.75,534.34],[284.38,536.94],[286,540],[287.62,543.06],[289.25,545.66],[290.88,547.39],[292.5,548],[294.12,547.39],[295.75,545.66],[297.38,543.06],[299,540]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"syvc","x0":221.98,"y0":538.72,"x1":298.8,"y1":602.74,"w":2,"need":"ec","vis":[],"t":"F"},{"f":"lb","id":"ect","k":"ec","bases":[[234.79,601.46,"middle",[-25.61,30.73]],[198.93,550.76,"end",[-45.61,30.73]]],"need":"ec","vis":[],"t":"F","x":221.98,"y":616.82,"anc":"middle"},{"f":"c","id":"sn","cx":190,"cy":460,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"tat","k":"ta","bases":[[444,234,"start",[0,-1]]],"need":"ta","vis":[],"t":"F","x":444,"y":222,"anc":"start"},{"f":"lb","id":"tbt","k":"tb","bases":[[444,434,"start",[0,-1]]],"need":"tb","vis":[],"t":"F","x":444,"y":422,"anc":"start"},{"f":"lb","id":"tct","k":"tc","bases":[[444,634,"start",[0,-1]]],"need":"tc","vis":[],"t":"F","x":444,"y":622,"anc":"start"},{"f":"ar","id":"iaa","x0":490,"y0":260,"x1":560,"y1":260,"w":4,"need":"ia","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iat","k":"ia","bases":[[525,290,"middle",[0,1]],[525,230,"middle",[0,-1]]],"need":"ia","vis":[],"t":"F","x":525,"y":302,"anc":"middle"},{"f":"ar","id":"iab","x0":490,"y0":460,"x1":560,"y1":460,"w":4,"need":"ib","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ibt","k":"ib","bases":[[525,490,"middle",[0,1]],[525,430,"middle",[0,-1]]],"need":"ib","vis":[],"t":"F","x":525,"y":490,"anc":"middle"},{"f":"ar","id":"iac","x0":490,"y0":660,"x1":560,"y1":660,"w":4,"need":"ic","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ict","k":"ic","bases":[[525,690,"middle",[0,1]],[525,630,"middle",[0,-1]]],"need":"ic","vis":[],"t":"F","x":525,"y":690,"anc":"middle"},{"f":"ln","id":"xxa","pts":[[620,260],[620.57,256.84],[622.2,254.17],[624.63,252.38],[627.5,251.75],[630.37,252.38],[632.8,254.17],[634.43,256.84],[635,260],[635,260],[635.57,256.84],[637.2,254.17],[639.63,252.38],[642.5,251.75],[645.37,252.38],[647.8,254.17],[649.43,256.84],[650,260],[650,260],[650.57,256.84],[652.2,254.17],[654.63,252.38],[657.5,251.75],[660.37,252.38],[662.8,254.17],[664.43,256.84],[665,260],[665,260],[665.57,256.84],[667.2,254.17],[669.63,252.38],[672.5,251.75],[675.37,252.38],[677.8,254.17],[679.43,256.84],[680,260]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"xat","k":"xa","bases":[[650,220,"middle",[0,-1]],[650,310,"middle",[0,1]]],"need":"xa","vis":[],"t":"F","x":650,"y":214,"anc":"middle"},{"f":"ln","id":"xra","pts":[[734,246],[786,246],[786,274],[734,274]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"rat","k":"ra","bases":[[760,220,"middle",[0,-1]],[760,310,"middle",[0,1]]],"need":"ra","vis":[],"t":"F","x":760,"y":310,"anc":"middle"},{"f":"ln","id":"xxb","pts":[[620,460],[620.57,456.84],[622.2,454.17],[624.63,452.38],[627.5,451.75],[630.37,452.38],[632.8,454.17],[634.43,456.84],[635,460],[635,460],[635.57,456.84],[637.2,454.17],[639.63,452.38],[642.5,451.75],[645.37,452.38],[647.8,454.17],[649.43,456.84],[650,460],[650,460],[650.57,456.84],[652.2,454.17],[654.63,452.38],[657.5,451.75],[660.37,452.38],[662.8,454.17],[664.43,456.84],[665,460],[665,460],[665.57,456.84],[667.2,454.17],[669.63,452.38],[672.5,451.75],[675.37,452.38],[677.8,454.17],[679.43,456.84],[680,460]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"xbt","k":"xb","bases":[[650,420,"middle",[0,-1]],[650,510,"middle",[0,1]]],"need":"xb","vis":[],"t":"F","x":650,"y":414,"anc":"middle"},{"f":"ln","id":"xxc","pts":[[620,660],[620.57,656.84],[622.2,654.17],[624.63,652.38],[627.5,651.75],[630.37,652.38],[632.8,654.17],[634.43,656.84],[635,660],[635,660],[635.57,656.84],[637.2,654.17],[639.63,652.38],[642.5,651.75],[645.37,652.38],[647.8,654.17],[649.43,656.84],[650,660],[650,660],[650.57,656.84],[652.2,654.17],[654.63,652.38],[657.5,651.75],[660.37,652.38],[662.8,654.17],[664.43,656.84],[665,660],[665,660],[665.57,656.84],[667.2,654.17],[669.63,652.38],[672.5,651.75],[675.37,652.38],[677.8,654.17],[679.43,656.84],[680,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"xct","k":"xc","bases":[[650,620,"middle",[0,-1]],[650,710,"middle",[0,1]]],"need":"xc","vis":[],"t":"F","x":650,"y":614,"anc":"middle"},{"f":"ln","id":"xrab","pts":[[974,334],[974,386],[946,386],[946,334]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"w0rab","pts":[[960,260],[960,334]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"w1rab","pts":[[960,386],[960,460]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"rabt","k":"rab","bases":[[1000,360,"start",[1,0]],[920,360,"end",[-1,0]],[1000,320,"start",[1,-0.5]],[1000,400,"start",[1,0.5]]],"need":"rab","vis":[],"t":"F","x":1000,"y":360,"anc":"start"},{"f":"ln","id":"xrbc","pts":[[1114,534],[1114,586],[1086,586],[1086,534]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"w0rbc","pts":[[1100,460],[1100,534]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"w1rbc","pts":[[1100,586],[1100,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"rbct","k":"rbc","bases":[[1140,560,"start",[1,0]],[1060,560,"end",[-1,0]],[1140,520,"start",[1,-0.5]],[1140,600,"start",[1,0.5]]],"need":"rbc","vis":[],"t":"F","x":1060,"y":560,"anc":"end"},{"f":"ln","id":"xrca","pts":[[1254,334],[1254,386],[1226,386],[1226,334]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"w0rca","pts":[[1240,260],[1240,334]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"w1rca","pts":[[1240,386],[1240,448],[1244.59,448.91],[1248.49,451.51],[1251.09,455.41],[1252,460],[1251.09,464.59],[1248.49,468.49],[1244.59,471.09],[1240,472],[1240,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"rcat","k":"rca","bases":[[1280,360,"start",[1,0]],[1200,360,"end",[-1,0]],[1280,320,"start",[1,-0.5]],[1280,400,"start",[1,0.5]]],"need":"rca","vis":[],"t":"F","x":1200,"y":304,"anc":"end"},{"f":"ln","id":"lna0","pts":[[430,260],[619,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lna1","pts":[[681,260],[729,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lna2","pts":[[791,260],[1240,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnb0","pts":[[430,460],[619,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnb1","pts":[[681,460],[1100,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnc0","pts":[[430,660],[619,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnc1","pts":[[681,660],[1240,660]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"dt0","cx":960,"cy":260,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt1","cx":960,"cy":460,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt2","cx":1100,"cy":660,"r":6,"fill":"k","vis":[],"t":"F"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU61s8t2(d, p, L){ tbFig_Draw(d, p, L, U61S8K.t2); }
// ---- 61-9 断線で単相になる の図（※ textbook/gen/make_section.py が textbook/gen/data/u61_s9.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U61S9K = {
  x: {"vars":[],"items":[{"f":"ln","id":"sya","pts":[[190,460],[430,260]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"syea","cx":286,"cy":380,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"syeas","pts":[[273,380],[274.62,376.94],[276.25,374.34],[277.88,372.61],[279.5,372],[281.12,372.61],[282.75,374.34],[284.38,376.94],[286,380],[287.62,383.06],[289.25,385.66],[290.88,387.39],[292.5,388],[294.12,387.39],[295.75,385.66],[297.38,383.06],[299,380]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"syva","x0":221.98,"y0":381.28,"x1":298.8,"y1":317.26,"w":2,"need":"ea","vis":[],"t":"F"},{"f":"lb","id":"eat","k":"ea","bases":[[234.79,318.54,"middle",[-25.61,-30.73]],[198.93,369.24,"end",[-45.61,-30.73]]],"need":"ea","vis":[],"t":"F","x":227.1,"y":309.32,"anc":"middle"},{"f":"ln","id":"syb","pts":[[190,460],[430,460]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"syeb","cx":358,"cy":460,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"syebs","pts":[[345,460],[346.62,456.94],[348.25,454.34],[349.88,452.61],[351.5,452],[353.12,452.61],[354.75,454.34],[356.38,456.94],[358,460],[359.62,463.06],[361.25,465.66],[362.88,467.39],[364.5,468],[366.12,467.39],[367.75,465.66],[369.38,463.06],[371,460]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"syvb","x0":308,"y0":500,"x1":408,"y1":500,"w":2,"need":"eb","vis":[],"t":"F"},{"f":"lb","id":"ebt","k":"eb","bases":[[358,540,"middle",[0,40]],[418,538,"start",[0.3,1]],[298,524,"end",[-20,40]]],"need":"eb","vis":[],"t":"F","x":358,"y":540,"anc":"middle"},{"f":"ln","id":"syc","pts":[[190,460],[430,660]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"syec","cx":286,"cy":540,"r":22,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"syecs","pts":[[273,540],[274.62,536.94],[276.25,534.34],[277.88,532.61],[279.5,532],[281.12,532.61],[282.75,534.34],[284.38,536.94],[286,540],[287.62,543.06],[289.25,545.66],[290.88,547.39],[292.5,548],[294.12,547.39],[295.75,545.66],[297.38,543.06],[299,540]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"ar","id":"syvc","x0":221.98,"y0":538.72,"x1":298.8,"y1":602.74,"w":2,"need":"ec","vis":[],"t":"F"},{"f":"lb","id":"ect","k":"ec","bases":[[234.79,601.46,"middle",[-25.61,30.73]],[198.93,550.76,"end",[-45.61,30.73]]],"need":"ec","vis":[],"t":"F","x":227.1,"y":610.68,"anc":"middle"},{"f":"c","id":"sn","cx":190,"cy":460,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"tat","k":"ta","bases":[[444,234,"start",[0,-1]]],"need":"ta","vis":[],"t":"F","x":444,"y":228,"anc":"start"},{"f":"lb","id":"tbt","k":"tb","bases":[[444,434,"start",[0,-1]]],"need":"tb","vis":[],"t":"F","x":444,"y":428,"anc":"start"},{"f":"lb","id":"tct","k":"tc","bases":[[444,634,"start",[0,-1]]],"need":"tc","vis":[],"t":"F","x":444,"y":628,"anc":"start"},{"f":"ln","id":"xla","pts":[[494,246],[546,246],[546,274],[494,274]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"lat","k":"la","bases":[[520,220,"middle",[0,-1]],[520,310,"middle",[0,1]]],"need":"la","vis":[],"t":"F","x":520,"y":214,"anc":"middle"},{"f":"ln","id":"xlb","pts":[[494,446],[546,446],[546,474],[494,474]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"lbt","k":"lb","bases":[[520,420,"middle",[0,-1]],[520,510,"middle",[0,1]]],"need":"lb","vis":[],"t":"F","x":520,"y":414,"anc":"middle"},{"f":"ln","id":"xlc","pts":[[494,646],[546,646],[546,674],[494,674]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"lct","k":"lc","bases":[[520,620,"middle",[0,-1]],[520,710,"middle",[0,1]]],"need":"lc","vis":[],"t":"F","x":520,"y":614,"anc":"middle"},{"f":"ln","id":"xx1","pts":[[704,444],[736,476]],"w":4,"col":"#e03131","vis":[],"t":"F"},{"f":"ln","id":"xx2","pts":[[704,476],[736,444]],"w":4,"col":"#e03131","vis":[],"t":"F"},{"f":"ln","id":"xrab","pts":[[814,334],[814,386],[786,386],[786,334]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"w0rab","pts":[[800,260],[800,334]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"w1rab","pts":[[800,386],[800,460]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"rabt","k":"rab","bases":[[840,360,"start",[1,0]],[760,360,"end",[-1,0]],[840,320,"start",[1,-0.5]],[840,400,"start",[1,0.5]]],"need":"rab","vis":[],"t":"F","x":840,"y":360,"anc":"start"},{"f":"ln","id":"xrbc","pts":[[954,534],[954,586],[926,586],[926,534]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"w0rbc","pts":[[940,460],[940,534]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"w1rbc","pts":[[940,586],[940,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"rbct","k":"rbc","bases":[[980,560,"start",[1,0]],[900,560,"end",[-1,0]],[980,520,"start",[1,-0.5]],[980,600,"start",[1,0.5]]],"need":"rbc","vis":[],"t":"F","x":980,"y":560,"anc":"start"},{"f":"ln","id":"xrca","pts":[[1094,334],[1094,386],[1066,386],[1066,334]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"w0rca","pts":[[1080,260],[1080,334]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"w1rca","pts":[[1080,386],[1080,448],[1084.59,448.91],[1088.49,451.51],[1091.09,455.41],[1092,460],[1091.09,464.59],[1088.49,468.49],[1084.59,471.09],[1080,472],[1080,660]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"rcat","k":"rca","bases":[[1120,360,"start",[1,0]],[1040,360,"end",[-1,0]],[1120,320,"start",[1,-0.5]],[1120,400,"start",[1,0.5]]],"need":"rca","vis":[],"t":"F","x":1040,"y":360,"anc":"end"},{"f":"ln","id":"lna0","pts":[[430,260],[489,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lna1","pts":[[551,260],[1080,260]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnb0","pts":[[430,460],[489,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnb1","pts":[[551,460],[717,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnb2","pts":[[723,460],[940,460]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnc0","pts":[[430,660],[489,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lnc1","pts":[[551,660],[1080,660]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"dt0","cx":800,"cy":260,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt1","cx":800,"cy":460,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"c","id":"dt2","cx":940,"cy":660,"r":6,"fill":"k","vis":[],"t":"F"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU61s9x(d, p, L){ tbFig_Draw(d, p, L, U61S9K.x); }
var KINDS = {u61s1two: tbU61s1two, u61s2rd: tbU61s2rd, u61s3t2: tbU61s3t2, u61s4dy: tbU61s4dy, u61s5ab: tbU61s5ab, u61s5abc: tbU61s5abc, u61s6v: tbU61s6v, u61s7cd: tbU61s7cd, u61s8t2: tbU61s8t2, u61s9x: tbU61s9x};
// 電流の点の通り道（＋極から出る向き）。点の間隔＝base / I（I＝その道の電流の比）
var FLOWK = {
  // 61-1 の図は電流が流れないので載せない,
  // 61-2 の図は電流が流れないので載せない,
  // 61-3 の図は電流が流れないので載せない,
  // 61-4 の図は電流が流れないので載せない,
  // 61-5 の図は電流が流れないので載せない,
  // 61-6 の図は電流が流れないので載せない,
  // 61-7 の図は電流が流れないので載せない,
  // 61-8 の図は電流が流れないので載せない,
  // 61-9 の図は電流が流れないので載せない
};

// 61-1 YをΔにつなぎ替えて電力 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u61_s1.py から作った。手で直さない（データを直して作り直す）。）
function tbU61s1_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU61s1_ratio(a){ var g = a.reduce(function(x, y){ return tbU61s1_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU61s1_par(a, b){ return a * b / (a + b); }
function tbU61s1_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU61s1_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU61s1_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU61s1_Qpd(r){
  var gcd = tbU61s1_gcd, ratio = tbU61s1_ratio, par = tbU61s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var P10 = pick(r, [6,9,12,15,24,30,45,60]);
    var P = (P10 / 10);
    var ok = (3 * P);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU61s1_three4(ok, [{x: (P), why: "電圧が変わらないとした（Δ の1辺には線間電圧）", w: 0, cut: 1}, {x: (P / 3), why: "3倍を逆にした（3で割った）", w: 1, cut: 0}, {x: (9 * P), why: "電圧と電流を両方3倍にした（どちらも $\\sqrt{3}$ 倍）", w: 2, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u61s1pd", text: "ある負荷を、対称三相交流の電源に Y結線でつなぐと、三相の電力は $" + fmt(P) + "\\,\\mathrm{kW}$ でした。同じ負荷を Δ結線につなぎ替えると、三相の電力は何 kW ですか。", fig: {kind: "u61s1two", L: tbU61s1_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","za":"{Z}","zb":"{Z}","zc":"{Z}","ta":"a","tb":"b","tc":"c","dea":"{E}_a","deb":"{E}_b","dec":"{E}_c","dza":"{Z}","dzb":"{Z}","dzc":"{Z}","dta":"a","dtb":"b","dtc":"c"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["Δ の1辺の電圧は Y の1相の $\\sqrt{3}$ 倍。電流も $\\sqrt{3}$ 倍", "Δ の電力 $= 3 \\times " + fmt(P) + " = " + fmt(ok) + "\\,\\mathrm{kW}$"], chk: {form: "u61s1pd", p: {P10: P10}}};
  }
  throw new Error("u61s1pd：条件に合う数字が見つからない");
}
function tbU61s1_Qp(r){
  var gcd = tbU61s1_gcd, ratio = tbU61s1_ratio, par = tbU61s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var VV = pick(r, [100,200,300,400]);
    var t = pick(r, [0,1,2,3,4,5,6,7]);
    var k = pick(r, [1,2]);
    var R = (k * [3, 4, 6, 8, 5, 12, 8, 15][t]);
    var X = (k * [4, 3, 8, 6, 12, 5, 15, 8][t]);
    var Z = (k * [5, 5, 10, 10, 13, 13, 17, 17][t]);
    var OKV = (3 * VV * VV * R / (Z * Z) / 1000);
    if (!((3 * VV * VV * R / (Z * Z) / 1000 >= 0.5 && 3 * VV * VV * R / (Z * Z) / 1000 <= 200) && distinct([(3 * VV * VV * R / (Z * Z) / 1000), (VV * VV * R / (Z * Z) / 1000), (VV * VV * R / (3 * Z * Z) / 1000), (Math.sqrt(3) * VV * VV * R / (Z * Z) / 1000)]) && (3 * VV * VV * R / (Z * Z) / 1000) > 0 && (VV * VV * R / (Z * Z) / 1000) > 0 && (VV * VV * R / (3 * Z * Z) / 1000) > 0 && (Math.sqrt(3) * VV * VV * R / (Z * Z) / 1000) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(3 * VV * VV * R / (Z * Z) / 1000, "1") + "$", v: fmt(3 * VV * VV * R / (Z * Z) / 1000)}, {t: "$" + qv(VV * VV * R / (Z * Z) / 1000, "1") + "$", v: fmt(VV * VV * R / (Z * Z) / 1000), why: "Y のままの電力（Δ の1辺には線間電圧）"}, {t: "$" + qv(VV * VV * R / (3 * Z * Z) / 1000, "1") + "$", v: fmt(VV * VV * R / (3 * Z * Z) / 1000), why: "Δ の1辺に相電圧をかけた"}, {t: "$" + qv(Math.sqrt(3) * VV * VV * R / (Z * Z) / 1000, "1") + "$", v: fmt(Math.sqrt(3) * VV * VV * R / (Z * Z) / 1000), why: "$\\sqrt{3}$ 倍で止めた（電力は電圧の2乗）"}]);
    return {form: "u61s1p", text: "1相が $" + fmt(R) + " + j" + fmt(X) + "\\,\\Omega$ の負荷を、線間電圧 $" + qv(VV, "V") + "$ の対称三相交流の電源に Δ結線でつなぎます。三相の電力は何 kW ですか。", fig: {kind: "u61s1two", L: tbU61s1_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","za":"{Z}","zb":"{Z}","zc":"{Z}","ta":"a","tb":"b","tc":"c","dea":"{E}_a","deb":"{E}_b","dec":"{E}_c","dza":"{Z}","dzb":"{Z}","dzc":"{Z}","dta":"a","dtb":"b","dtc":"c"}, [["dza", fmt(R) + "+j" + fmt(X) + " Ω"], ["za", fmt(R) + "+j" + fmt(X) + " Ω"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["1辺に $" + qv(VV, "V") + "$、電流 $\\dfrac{" + fmt(VV) + "}{" + fmt(Z) + "} = " + qv(VV / Z, "A") + "$", "$P = 3 \\times " + fmt(VV / Z) + "^2 \\times " + fmt(R) + " = " + fmt(OKV) + "\\,\\mathrm{kW}$"], chk: {form: "u61s1p", p: {VV: VV, t: t, k: k}}};
  }
  throw new Error("u61s1p：条件に合う数字が見つからない");
}
function tbU61s1_Qep(r){
  var gcd = tbU61s1_gcd, ratio = tbU61s1_ratio, par = tbU61s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var E = pick(r, [100,200,300,400]);
    var t = pick(r, [0,1,2,3,4,5,6,7]);
    var k = pick(r, [2,3,4]);
    var R = (k * [3, 4, 6, 8, 5, 12, 8, 15][t]);
    var X = (k * [4, 3, 8, 6, 12, 5, 15, 8][t]);
    var Z = (k * [5, 5, 10, 10, 13, 13, 17, 17][t]);
    var OKV = (9 * E * E * R / (Z * Z) / 1000);
    if (!((9 * E * E * R / (Z * Z) / 1000 >= 0.5 && 9 * E * E * R / (Z * Z) / 1000 <= 300) && distinct([(9 * E * E * R / (Z * Z) / 1000), (3 * E * E * R / (Z * Z) / 1000), (27 * E * E * R / (Z * Z) / 1000), (9 * E * E * X / (Z * Z) / 1000)]) && (9 * E * E * R / (Z * Z) / 1000) > 0 && (3 * E * E * R / (Z * Z) / 1000) > 0 && (27 * E * E * R / (Z * Z) / 1000) > 0 && (9 * E * E * X / (Z * Z) / 1000) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(9 * E * E * R / (Z * Z) / 1000, "1") + "$", v: fmt(9 * E * E * R / (Z * Z) / 1000)}, {t: "$" + qv(3 * E * E * R / (Z * Z) / 1000, "1") + "$", v: fmt(3 * E * E * R / (Z * Z) / 1000), why: "Δ の1辺に電源の相電圧をかけた（1辺には線間電圧）"}, {t: "$" + qv(27 * E * E * R / (Z * Z) / 1000, "1") + "$", v: fmt(27 * E * E * R / (Z * Z) / 1000), why: "3倍を重ねた"}, {t: "$" + qv(9 * E * E * X / (Z * Z) / 1000, "1") + "$", v: fmt(9 * E * E * X / (Z * Z) / 1000), why: "$I^2X$ にした（無効電力）"}]);
    return {form: "u61s1ep", text: "相電圧 $" + qv(E, "V") + "$ の Y結線の対称三相交流の電源に、1辺が $" + fmt(R) + " + j" + fmt(X) + "\\,\\Omega$ の Δ結線の負荷をつなぎます。三相の電力は何 kW ですか。", fig: {kind: "u61s1two", L: tbU61s1_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","za":"{Z}","zb":"{Z}","zc":"{Z}","ta":"a","tb":"b","tc":"c","dea":"{E}_a","deb":"{E}_b","dec":"{E}_c","dza":"{Z}","dzb":"{Z}","dzc":"{Z}","dta":"a","dtb":"b","dtc":"c"}, [["dza", fmt(R) + "+j" + fmt(X) + " Ω"], ["za", null], ["zb", null], ["zc", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["線間電圧は $\\sqrt{3} \\times " + fmt(E) + "$。Δ の1辺にかかる", "$P = 3 \\times \\dfrac{3 \\times " + fmt(E) + "^2}{" + fmt(Z) + "^2} \\times " + fmt(R) + " = " + fmt(OKV) + "\\,\\mathrm{kW}$"], chk: {form: "u61s1ep", p: {E: E, t: t, k: k}}};
  }
  throw new Error("u61s1ep：条件に合う数字が見つからない");
}
function tbU61s1_Qinv(r){
  var gcd = tbU61s1_gcd, ratio = tbU61s1_ratio, par = tbU61s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var VV = pick(r, [100,200,300,400]);
    var t = pick(r, [0,1,2,3,4,5,6,7]);
    var k = pick(r, [1,2]);
    var R = (k * [3, 4, 6, 8, 5, 12, 8, 15][t]);
    var X = (k * [4, 3, 8, 6, 12, 5, 15, 8][t]);
    var Z = (k * [5, 5, 10, 10, 13, 13, 17, 17][t]);
    var P = (3 * VV * VV * R / (Z * Z) / 1000);
    var OKV = (VV);
    if (!((nice(P) && P >= 0.5 && P <= 200) && distinct([(VV), (VV / Math.sqrt(3)), (VV * Math.sqrt(3)), (VV * VV / Z)]) && (VV) > 0 && (VV / Math.sqrt(3)) > 0 && (VV * Math.sqrt(3)) > 0 && (VV * VV / Z) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(VV, "V") + "$", v: fmt(VV)}, {t: "$" + qv(VV / Math.sqrt(3), "V") + "$", v: fmt(VV / Math.sqrt(3)), why: "Y の1相の電圧を答えた（Δ の1辺は線間電圧）"}, {t: "$" + qv(VV * Math.sqrt(3), "V") + "$", v: fmt(VV * Math.sqrt(3)), why: "3 で割り忘れた（三相は1辺の3つ分）"}, {t: "$" + qv(VV * VV / Z, "V") + "$", v: fmt(VV * VV / Z), why: "2乗を戻さなかった（$\\sqrt{\\;}$ を取る）"}]);
    return {form: "u61s1inv", text: "1辺が $" + fmt(R) + " + j" + fmt(X) + "\\,\\Omega$ の Δ結線の負荷を対称三相交流の電源につなぐと、三相の電力は $" + fmt(P) + "\\,\\mathrm{kW}$ でした。電源の線間電圧は何 V ですか。", fig: {kind: "u61s1two", L: tbU61s1_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","za":"{Z}","zb":"{Z}","zc":"{Z}","ta":"a","tb":"b","tc":"c","dea":"{E}_a","deb":"{E}_b","dec":"{E}_c","dza":"{Z}","dzb":"{Z}","dzc":"{Z}","dta":"a","dtb":"b","dtc":"c"}, [["dza", fmt(R) + "+j" + fmt(X) + " Ω"], ["za", null], ["zb", null], ["zc", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["1辺の電力 $\\dfrac{" + fmt(P * 1000) + "}{3} = I^2 \\times " + fmt(R) + "$、$I = " + qv(VV / Z, "A") + "$", "1辺の電圧＝線間電圧 $= " + fmt(VV / Z) + " \\times " + fmt(Z) + " = " + qv(OKV, "V") + "$"], chk: {form: "u61s1inv", p: {VV: VV, t: t, k: k}}};
  }
  throw new Error("u61s1inv：条件に合う数字が見つからない");
}
// 61-2 YとΔの電流を等しく の練習（※ textbook/gen/make_section.py が textbook/gen/data/u61_s2.py から作った。手で直さない（データを直して作り直す）。）
function tbU61s2_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU61s2_ratio(a){ var g = a.reduce(function(x, y){ return tbU61s2_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU61s2_par(a, b){ return a * b / (a + b); }
function tbU61s2_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU61s2_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU61s2_Qr(r){
  var gcd = tbU61s2_gcd, ratio = tbU61s2_ratio, par = tbU61s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var VV = pick(r, [100,200,300,400]);
    var t = pick(r, [0,1,2,3,4,5,6,7]);
    var k = pick(r, [1,2]);
    var R = (k * [3, 4, 6, 8, 5, 12, 8, 15][t]);
    var X = (k * [4, 3, 8, 6, 12, 5, 15, 8][t]);
    var Z = (k * [5, 5, 10, 10, 13, 13, 17, 17][t]);
    var OKV = (Math.sqrt(3) * Z);
    if (!(distinct([(Math.sqrt(3) * Z), (Z), (Z / Math.sqrt(3)), (3 * Z)]) && (Math.sqrt(3) * Z) > 0 && (Z) > 0 && (Z / Math.sqrt(3)) > 0 && (3 * Z) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(Math.sqrt(3) * Z, "O") + "$", v: fmt(Math.sqrt(3) * Z)}, {t: "$" + qv(Z, "O") + "$", v: fmt(Z), why: "Y の $|Z|$ と同じにした（Δ の1辺には線間電圧）"}, {t: "$" + qv(Z / Math.sqrt(3), "O") + "$", v: fmt(Z / Math.sqrt(3)), why: "$\\sqrt{3}$ を逆にした（割った）"}, {t: "$" + qv(3 * Z, "O") + "$", v: fmt(3 * Z), why: "Δ→Y の3倍を使った"}]);
    return {form: "u61s2r", text: "線間電圧 $" + qv(VV, "V") + "$ の対称三相交流の電源に、1相 $" + fmt(R) + " + j" + fmt(X) + "\\,\\Omega$ の Y結線の負荷と、1辺 $r$ の Δ結線の抵抗を並べてつなぎます。$" + fmt(R) + " + j" + fmt(X) + "\\,\\Omega$ に流れる電流と $r$ に流れる電流が等しい時、$r$ は何 Ω ですか。", fig: {kind: "u61s2rd", L: tbU61s2_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","za":"{Z}","rab":"{r}"}, [["za", fmt(R) + "+j" + fmt(X) + " Ω"], ["rab", "{r}=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_1 = \\dfrac{" + fmt(VV) + "}{\\sqrt{3} \\times " + fmt(Z) + "}$、$I_2 = \\dfrac{" + fmt(VV) + "}{r}$", "等しくして $r = \\sqrt{3} \\times " + fmt(Z) + " = " + qv(OKV, "O") + "$"], chk: {form: "u61s2r", p: {VV: VV, t: t, k: k}}};
  }
  throw new Error("u61s2r：条件に合う数字が見つからない");
}
function tbU61s2_Qpt(r){
  var gcd = tbU61s2_gcd, ratio = tbU61s2_ratio, par = tbU61s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var VV = pick(r, [100,200,300,400]);
    var t = pick(r, [0,1,2,3,4,5,6,7]);
    var k = pick(r, [1,2]);
    var R = (k * [3, 4, 6, 8, 5, 12, 8, 15][t]);
    var X = (k * [4, 3, 8, 6, 12, 5, 15, 8][t]);
    var Z = (k * [5, 5, 10, 10, 13, 13, 17, 17][t]);
    var I2 = (VV * VV / (3 * Z * Z));
    var OKV = (3 * I2 * (R + Math.sqrt(3) * Z) / 1000);
    if (!((3 * I2 * (R + Math.sqrt(3) * Z) / 1000 >= 0.5 && 3 * I2 * (R + Math.sqrt(3) * Z) / 1000 <= 200) && distinct([(3 * I2 * (R + Math.sqrt(3) * Z) / 1000), (3 * I2 * R / 1000), (3 * I2 * Math.sqrt(3) * Z / 1000), (3 * I2 * (R + Z) / 1000)]) && (3 * I2 * (R + Math.sqrt(3) * Z) / 1000) > 0 && (3 * I2 * R / 1000) > 0 && (3 * I2 * Math.sqrt(3) * Z / 1000) > 0 && (3 * I2 * (R + Z) / 1000) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(3 * I2 * (R + Math.sqrt(3) * Z) / 1000, "1") + "$", v: fmt(3 * I2 * (R + Math.sqrt(3) * Z) / 1000)}, {t: "$" + qv(3 * I2 * R / 1000, "1") + "$", v: fmt(3 * I2 * R / 1000), why: "Δ の抵抗の電力を足し忘れた"}, {t: "$" + qv(3 * I2 * Math.sqrt(3) * Z / 1000, "1") + "$", v: fmt(3 * I2 * Math.sqrt(3) * Z / 1000), why: "Y の負荷の電力を足し忘れた"}, {t: "$" + qv(3 * I2 * (R + Z) / 1000, "1") + "$", v: fmt(3 * I2 * (R + Z) / 1000), why: "$r$ を Y の $|Z|$ と同じにした"}]);
    return {form: "u61s2pt", text: "線間電圧 $" + qv(VV, "V") + "$ の対称三相交流の電源に、1相 $" + fmt(R) + " + j" + fmt(X) + "\\,\\Omega$ の Y結線の負荷と、1辺 $r$ の Δ結線の抵抗を並べてつなぎます。2つの電流が等しくなる $r$ の時、全体の電力は何 kW ですか。", fig: {kind: "u61s2rd", L: tbU61s2_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","za":"{Z}","rab":"{r}"}, [["za", fmt(R) + "+j" + fmt(X) + " Ω"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I^2 = \\dfrac{" + fmt(VV) + "^2}{3 \\times " + fmt(Z) + "^2}$、$r = \\sqrt{3} \\times " + fmt(Z) + "$", "$P = 3I^2 \\times " + fmt(R) + " + 3I^2r = " + fmt(OKV) + "\\,\\mathrm{kW}$"], chk: {form: "u61s2pt", p: {VV: VV, t: t, k: k}}};
  }
  throw new Error("u61s2pt：条件に合う数字が見つからない");
}
function tbU61s2_Qinv(r){
  var gcd = tbU61s2_gcd, ratio = tbU61s2_ratio, par = tbU61s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var t = pick(r, [0,1,2,3,4,5,6,7]);
    var k = pick(r, [1,2,3]);
    var R = (k * [3, 4, 6, 8, 5, 12, 8, 15][t]);
    var X = (k * [4, 3, 8, 6, 12, 5, 15, 8][t]);
    var Z = (k * [5, 5, 10, 10, 13, 13, 17, 17][t]);
    var OKV = (X);
    if (!(distinct([(X), (Z), (Math.sqrt(3 * Z * Z - R * R)), (Z - R)]) && (X) > 0 && (Z) > 0 && (Math.sqrt(3 * Z * Z - R * R)) > 0 && (Z - R) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(X, "O") + "$", v: fmt(X)}, {t: "$" + qv(Z, "O") + "$", v: fmt(Z), why: "$|Z|$ で止めた（$X = \\sqrt{|Z|^2 - R^2}$）"}, {t: "$" + qv(Math.sqrt(3 * Z * Z - R * R), "O") + "$", v: fmt(Math.sqrt(3 * Z * Z - R * R)), why: "$r$ を $\\sqrt{3}$ で割り忘れた"}, {t: "$" + qv(Z - R, "O") + "$", v: fmt(Z - R), why: "2乗せずに引いた"}]);
    return {form: "u61s2inv", text: "対称三相交流の電源に、1相が抵抗 $" + fmt(R) + "\\,\\Omega$ と誘導性リアクタンス $X$ の Y結線の負荷と、1辺 $" + fmt(Z) + "\\sqrt{3}\\,\\Omega$ の Δ結線の抵抗を並べてつなぐと、2つの電流が等しくなりました。$X$ は何 Ω ですか。", fig: {kind: "u61s2rd", L: tbU61s2_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","za":"{Z}","rab":"{r}"}, [["za", fmt(R) + "+jX Ω"], ["rab", fmt(Z) + "√3 Ω"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$r = \\sqrt{3}|Z|$ から $|Z| = " + fmt(Z) + "\\,\\Omega$", "$X = \\sqrt{" + fmt(Z) + "^2 - " + fmt(R) + "^2} = " + qv(OKV, "O") + "$"], chk: {form: "u61s2inv", p: {t: t, k: k}}};
  }
  throw new Error("u61s2inv：条件に合う数字が見つからない");
}
// 61-3 単相でRを出して三相の電力 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u61_s3.py から作った。手で直さない（データを直して作り直す）。）
function tbU61s3_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU61s3_ratio(a){ var g = a.reduce(function(x, y){ return tbU61s3_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU61s3_par(a, b){ return a * b / (a + b); }
function tbU61s3_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU61s3_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU61s3_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU61s3_Qr(r){
  var gcd = tbU61s3_gcd, ratio = tbU61s3_ratio, par = tbU61s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [100,120,150,200,240]);
    var P = pick(r, [100,200,240,300,400,480,600,800,1000]);
    if (!(nice(3 * V * V / (5 * P)) && 3 * V * V / (5 * P) >= 3 && 3 * V * V / (5 * P) <= 300)) continue;
    var ok = (3 * V * V / (5 * P));
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU61s3_three4(ok, [{x: (V * V / (2 * P)), why: "a−c 間を $\\dfrac{R}{2} + R + \\dfrac{R}{2}$ とした（Δ の2辺の並列を落とした）", w: 0, cut: 1}, {x: (3 * V * V / (2 * P)), why: "線の $\\dfrac{R}{2}$ を落とした", w: 1, cut: 1}, {x: (V * V / P), why: "a−c 間の合成を $R$ と読んだ", w: 2, cut: 0}, {x: (5 * V * V / (3 * P)), why: "$\\dfrac{5}{3}$ を逆にした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u61s3r", text: "図の回路（線に $\\dfrac{R}{2}$、Δ に $R$）の端子 a・c に $" + qv(V, "V") + "$ の単相の交流の電源をつなぐと、電力は $" + qv(P, "W") + "$ でした。$R$ は何 Ω ですか。", fig: {kind: "u61s3t2", L: tbU61s3_fig({"ta":"a","tb":"b","tc":"c","la":"{R}/2","lb":"{R}/2","lc":"{R}/2","rab":"{R}","rbc":"{R}","rca":"{R}"}, [["rab", "{R}=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["a−c 間 $= \\dfrac{R}{2} + \\dfrac{2R}{3} + \\dfrac{R}{2} = \\dfrac{5R}{3}$", "$R = \\dfrac{3 \\times " + fmt(V) + "^2}{5 \\times " + fmt(P) + "} = " + qv(ok, "O") + "$"], chk: {form: "u61s3r", p: {V: V, P: P}}};
  }
  throw new Error("u61s3r：条件に合う数字が見つからない");
}
function tbU61s3_Qp3(r){
  var gcd = tbU61s3_gcd, ratio = tbU61s3_ratio, par = tbU61s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [100,200,300,400]);
    var R0 = pick(r, [10,12,15,18,20,24,30,40]);
    var OKV = (6 * V * V / (5 * R0) / 1000);
    if (!((6 * V * V / (5 * R0) / 1000 >= 0.3 && 6 * V * V / (5 * R0) / 1000 <= 50) && distinct([(6 * V * V / (5 * R0) / 1000), (V * V / (1.5 * R0) / 1000), (3 * V * V / R0 / 1000), (V * V / (3.5 * R0) / 1000)]) && (6 * V * V / (5 * R0) / 1000) > 0 && (V * V / (1.5 * R0) / 1000) > 0 && (3 * V * V / R0 / 1000) > 0 && (V * V / (3.5 * R0) / 1000) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(6 * V * V / (5 * R0) / 1000, "1") + "$", v: fmt(6 * V * V / (5 * R0) / 1000)}, {t: "$" + qv(V * V / (1.5 * R0) / 1000, "1") + "$", v: fmt(V * V / (1.5 * R0) / 1000), why: "Δ を Y に直さず、1相を $\\dfrac{R}{2} + R$ にした"}, {t: "$" + qv(3 * V * V / R0 / 1000, "1") + "$", v: fmt(3 * V * V / R0 / 1000), why: "線の $\\dfrac{R}{2}$ を落とした"}, {t: "$" + qv(V * V / (3.5 * R0) / 1000, "1") + "$", v: fmt(V * V / (3.5 * R0) / 1000), why: "Δ→Y を3倍にした（$\\dfrac{1}{3}$ と逆）"}]);
    return {form: "u61s3p3", text: "図の回路（線に $\\dfrac{R}{2}$、Δ に $R = " + fmt(R0) + "\\,\\Omega$）の端子 a・b・c に、線間電圧 $" + qv(V, "V") + "$ の対称三相交流の電源をつなぎます。全体の電力は何 kW ですか。", fig: {kind: "u61s3t2", L: tbU61s3_fig({"ta":"a","tb":"b","tc":"c","la":"{R}/2","lb":"{R}/2","lc":"{R}/2","rab":"{R}","rbc":"{R}","rca":"{R}"}, [["rab", "{R}=" + fmt(R0) + " Ω"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["Δ を Y に直して1相 $\\dfrac{" + fmt(R0) + "}{2} + \\dfrac{" + fmt(R0) + "}{3} = " + qv(5 * R0 / 6, "O") + "$", "$P = 3 \\times \\dfrac{(" + fmt(V) + "/\\sqrt{3})^2}{" + fmt(5 * R0 / 6) + "} = " + fmt(OKV) + "\\,\\mathrm{kW}$"], chk: {form: "u61s3p3", p: {V: V, R0: R0}}};
  }
  throw new Error("u61s3p3：条件に合う数字が見つからない");
}
function tbU61s3_Qinv(r){
  var gcd = tbU61s3_gcd, ratio = tbU61s3_ratio, par = tbU61s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [100,200,300,400]);
    var R0 = pick(r, [10,12,15,18,20,24,30,40]);
    var V1 = pick(r, [100,120,200]);
    var P3 = (6 * V * V / (5 * R0) / 1000);
    var OKV = (3 * V1 * V1 / (5 * R0));
    if (!((nice(P3) && P3 >= 0.3 && P3 <= 50) && distinct([(3 * V1 * V1 / (5 * R0)), (V1 * V1 / (2 * R0)), (V1 * V1 / R0), (3 * V1 * V1 / (2 * R0))]) && (3 * V1 * V1 / (5 * R0)) > 0 && (V1 * V1 / (2 * R0)) > 0 && (V1 * V1 / R0) > 0 && (3 * V1 * V1 / (2 * R0)) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(3 * V1 * V1 / (5 * R0), "W") + "$", v: fmt(3 * V1 * V1 / (5 * R0))}, {t: "$" + qv(V1 * V1 / (2 * R0), "W") + "$", v: fmt(V1 * V1 / (2 * R0)), why: "a−c 間を $2R$ とした（Δ の2辺の並列を落とした）"}, {t: "$" + qv(V1 * V1 / R0, "W") + "$", v: fmt(V1 * V1 / R0), why: "a−c 間の合成を $R$ と読んだ"}, {t: "$" + qv(3 * V1 * V1 / (2 * R0), "W") + "$", v: fmt(3 * V1 * V1 / (2 * R0)), why: "線の $\\dfrac{R}{2}$ を落とした"}]);
    return {form: "u61s3inv", text: "図の回路（線に $\\dfrac{R}{2}$、Δ に $R$）に、線間電圧 $" + qv(V, "V") + "$ の対称三相交流の電源をつなぐと、全体の電力は $" + fmt(P3) + "\\,\\mathrm{kW}$ でした。同じ回路の端子 a・c に $" + qv(V1, "V") + "$ の単相の交流の電源をつなぐと、電力は何 W ですか。", fig: {kind: "u61s3t2", L: tbU61s3_fig({"ta":"a","tb":"b","tc":"c","la":"{R}/2","lb":"{R}/2","lc":"{R}/2","rab":"{R}","rbc":"{R}","rca":"{R}"}, [["rab", "{R}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["三相：1相 $\\dfrac{5R}{6}$、$" + fmt(P3 * 1000) + " = \\dfrac{" + fmt(V) + "^2}{5R/6}$ から $R = " + qv(R0, "O") + "$", "単相：a−c 間 $\\dfrac{5R}{3}$、$P = \\dfrac{" + fmt(V1) + "^2}{" + fmt(5 * R0 / 3) + "} = " + qv(OKV, "W") + "$"], chk: {form: "u61s3inv", p: {V: V, R0: R0, V1: V1}}};
  }
  throw new Error("u61s3inv：条件に合う数字が見つからない");
}
// 61-4 Δ電源の複素数で線電流 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u61_s4.py から作った。手で直さない（データを直して作り直す）。）
function tbU61s4_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU61s4_ratio(a){ var g = a.reduce(function(x, y){ return tbU61s4_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU61s4_par(a, b){ return a * b / (a + b); }
function tbU61s4_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU61s4_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU61s4_Qmag(r){
  var gcd = tbU61s4_gcd, ratio = tbU61s4_ratio, par = tbU61s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var E = pick(r, [100,200,300,400]);
    var Zm = pick(r, [4,6,10,20]);
    var th = pick(r, [30,60]);
    var ZT = ((th == 30 ? '' + (Zm / 2) + '\\sqrt{3} + j' + (Zm / 2) : '' + (Zm / 2) + ' + j' + (Zm / 2) + '\\sqrt{3}'));
    var OKV = (E / (Math.sqrt(3) * Zm));
    if (!(distinct([(E / (Math.sqrt(3) * Zm)), (E / Zm), (Math.sqrt(3) * E / Zm), (E / (3 * Zm))]) && (E / (Math.sqrt(3) * Zm)) > 0 && (E / Zm) > 0 && (Math.sqrt(3) * E / Zm) > 0 && (E / (3 * Zm)) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(E / (Math.sqrt(3) * Zm), "A") + "$", v: fmt(E / (Math.sqrt(3) * Zm))}, {t: "$" + qv(E / Zm, "A") + "$", v: fmt(E / Zm), why: "Y に直す時の $\\dfrac{1}{\\sqrt{3}}$ を落とした"}, {t: "$" + qv(Math.sqrt(3) * E / Zm, "A") + "$", v: fmt(Math.sqrt(3) * E / Zm), why: "$\\sqrt{3}$ で割らずにかけた"}, {t: "$" + qv(E / (3 * Zm), "A") + "$", v: fmt(E / (3 * Zm)), why: "$\\sqrt{3}$ でなく3で割った"}]);
    return {form: "u61s4mag", text: "Δ結線の対称三相交流の電源（1つの電源の電圧 $" + qv(E, "V") + "$）に、1相 $" + String(ZT) + "\\,\\Omega$ の Y結線の負荷をつなぎます。線電流の大きさは何 A ですか。", fig: {kind: "u61s4dy", L: tbU61s4_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","za":"{Z}","zb":"{Z}","zc":"{Z}","ta":"a","tb":"b","tc":"c","ia":"{I}_1"}, [["ea", "{E}_a=" + qf(E, "V")], ["ia", "{I}_1=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["Y に直して $\\dfrac{" + fmt(E) + "}{\\sqrt{3}}$、$|Z| = " + qv(Zm, "O") + "$", "$I_1 = \\dfrac{" + fmt(E) + "}{\\sqrt{3} \\times " + fmt(Zm) + "} = " + qv(OKV, "A") + "$"], chk: {form: "u61s4mag", p: {E: E, Zm: Zm, th: th}}};
  }
  throw new Error("u61s4mag：条件に合う数字が見つからない");
}
function tbU61s4_Qil(r){
  var gcd = tbU61s4_gcd, ratio = tbU61s4_ratio, par = tbU61s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var E = pick(r, [100,200,300,400]);
    var Zm = pick(r, [4,6,10,20]);
    var th = pick(r, [30,60]);
    var ZT = ((th == 30 ? '' + (Zm / 2) + '\\sqrt{3} + j' + (Zm / 2) : '' + (Zm / 2) + ' + j' + (Zm / 2) + '\\sqrt{3}'));
    var M = (E / (Math.sqrt(3) * Zm));
    var _c = choices(r, [{t: "$" + qv(M, "A") + " \\angle " + fmt(-30 - th) + "^\\circ$", v: fmt(M) + "@" + fmt(-30 - th)}, {t: "$" + qv(M, "A") + " \\angle " + fmt(-th) + "^\\circ$", v: fmt(M) + "@" + fmt(-th), why: "Y に直した時の $30^\\circ$ 遅れを落とした"}, {t: "$" + qv(E / Zm, "A") + " \\angle " + fmt(-30 - th) + "^\\circ$", v: fmt(E / Zm) + "@" + fmt(-30 - th), why: "$\\sqrt{3}$ で割り忘れた"}, {t: "$" + qv(M, "A") + " \\angle " + fmt(-30 + th) + "^\\circ$", v: fmt(M) + "@" + fmt(-30 + th), why: "$Z$ の角を足した（割り算は角を引く）"}]);
    return {form: "u61s4il", text: "Δ結線の対称三相交流の電源（$E_a = " + fmt(E) + " \\angle 0^\\circ\\,\\mathrm{V}$、相順 a・b・c）に、1相 $" + String(ZT) + "\\,\\Omega$ の Y結線の負荷をつなぎます。線電流 $I_1$ はいくらですか。", fig: {kind: "u61s4dy", L: tbU61s4_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","za":"{Z}","zb":"{Z}","zc":"{Z}","ta":"a","tb":"b","tc":"c","ia":"{I}_1"}, [["ea", "{E}_a=" + qf(E, "V")], ["ia", "{I}_1=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["Y に直して $\\dfrac{" + fmt(E) + "}{\\sqrt{3}} \\angle -30^\\circ$、$Z = " + fmt(Zm) + " \\angle " + fmt(th) + "^\\circ$", "$I_1 = " + qv(M, "A") + " \\angle " + fmt(-30 - th) + "^\\circ$"], chk: {form: "u61s4il", p: {E: E, Zm: Zm, th: th}}};
  }
  throw new Error("u61s4il：条件に合う数字が見つからない");
}
function tbU61s4_Qiab(r){
  var gcd = tbU61s4_gcd, ratio = tbU61s4_ratio, par = tbU61s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var E = pick(r, [100,200,300,400]);
    var Zm = pick(r, [4,6,10,20]);
    var th = pick(r, [30,60]);
    var ZT = ((th == 30 ? '' + (Zm / 2) + '\\sqrt{3} + j' + (Zm / 2) : '' + (Zm / 2) + ' + j' + (Zm / 2) + '\\sqrt{3}'));
    var M = (E / (Math.sqrt(3) * Zm));
    var _c = choices(r, [{t: "$" + qv(E / (3 * Zm), "A") + " \\angle " + fmt(-th) + "^\\circ$", v: fmt(E / (3 * Zm)) + "@" + fmt(-th)}, {t: "$" + qv(M, "A") + " \\angle " + fmt(-30 - th) + "^\\circ$", v: fmt(M) + "@" + fmt(-30 - th), why: "線電流のまま（Δ の中の電流は $\\dfrac{1}{\\sqrt{3}}$）"}, {t: "$" + qv(E / (3 * Zm), "A") + " \\angle " + fmt(-60 - th) + "^\\circ$", v: fmt(E / (3 * Zm)) + "@" + fmt(-60 - th), why: "$30^\\circ$ 進みを逆にした（遅らせた）"}, {t: "$" + qv(M, "A") + " \\angle " + fmt(-th) + "^\\circ$", v: fmt(M) + "@" + fmt(-th), why: "角だけ直して、$\\sqrt{3}$ で割り忘れた"}]);
    return {form: "u61s4iab", text: "Δ結線の対称三相交流の電源（$E_a = " + fmt(E) + " \\angle 0^\\circ\\,\\mathrm{V}$、相順 a・b・c）に、1相 $" + String(ZT) + "\\,\\Omega$ の Y結線の負荷をつなぎます。Δ の電源の a−b の中を流れる電流 $I_{ab}$ はいくらですか。", fig: {kind: "u61s4dy", L: tbU61s4_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","za":"{Z}","zb":"{Z}","zc":"{Z}","ta":"a","tb":"b","tc":"c","ia":"{I}_1"}, [["ea", "{E}_a=" + qf(E, "V")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["線電流 $I_1 = " + qv(M, "A") + " \\angle " + fmt(-30 - th) + "^\\circ$", "Δ の中は $\\dfrac{1}{\\sqrt{3}}$ で $30^\\circ$ 進む　$I_{ab} = " + qv(E / (3 * Zm), "A") + " \\angle " + fmt(-th) + "^\\circ$"], chk: {form: "u61s4iab", p: {E: E, Zm: Zm, th: th}}};
  }
  throw new Error("u61s4iab：条件に合う数字が見つからない");
}
// 61-5 3つの電源のベクトルの和 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u61_s5.py から作った。手で直さない（データを直して作り直す）。）
function tbU61s5_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU61s5_ratio(a){ var g = a.reduce(function(x, y){ return tbU61s5_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU61s5_par(a, b){ return a * b / (a + b); }
function tbU61s5_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU61s5_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU61s5_Qi(r){
  var gcd = tbU61s5_gcd, ratio = tbU61s5_ratio, par = tbU61s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var E = pick(r, [100,200,300]);
    var R0 = pick(r, [5,10,20,25,50]);
    var OKV = (Math.sqrt(3) * E / R0);
    if (!(distinct([(Math.sqrt(3) * E / R0), (2 * E / R0), (E / R0), (E / (Math.sqrt(3) * R0))]) && (Math.sqrt(3) * E / R0) > 0 && (2 * E / R0) > 0 && (E / R0) > 0 && (E / (Math.sqrt(3) * R0)) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(Math.sqrt(3) * E / R0, "A") + "$", v: fmt(Math.sqrt(3) * E / R0)}, {t: "$" + qv(2 * E / R0, "A") + "$", v: fmt(2 * E / R0), why: "大きさをそのまま足した"}, {t: "$" + qv(E / R0, "A") + "$", v: fmt(E / R0), why: "$E_a + E_b$ にした（矢印の向きを落とした）"}, {t: "$" + qv(E / (Math.sqrt(3) * R0), "A") + "$", v: fmt(E / (Math.sqrt(3) * R0)), why: "$\\sqrt{3}$ で割った"}]);
    return {form: "u61s5i", text: "大きさ $" + qv(E, "V") + "$ で、$E_a$・$E_b$ の順に $120^\\circ$ ずつ遅れる2つの電源を、図のように抵抗 $" + fmt(R0) + "\\,\\Omega$ につなぎます。抵抗の電流は何 A ですか。", fig: {kind: "u61s5ab", L: tbU61s5_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","r":"{R}","i":"{I}"}, [["ea", "{E}_a=" + qf(E, "V")], ["eb", "{E}_b=" + qf(E, "V")], ["r", "{R}=" + fmt(R0) + " Ω"], ["i", "{I}=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["抵抗には $E_a - E_b$、大きさ $\\sqrt{3} \\times " + fmt(E) + "$", "$I = \\dfrac{\\sqrt{3} \\times " + fmt(E) + "}{" + fmt(R0) + "} = " + qv(OKV, "A") + "$"], chk: {form: "u61s5i", p: {E: E, R0: R0}}};
  }
  throw new Error("u61s5i：条件に合う数字が見つからない");
}
function tbU61s5_Qp(r){
  var gcd = tbU61s5_gcd, ratio = tbU61s5_ratio, par = tbU61s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var E = pick(r, [100,200,300]);
    var R0 = pick(r, [10,20,25,50,100]);
    var OKV = (4 * E * E / R0);
    if (!(distinct([(4 * E * E / R0), (9 * E * E / R0), (3 * E * E / R0), (E * E / R0)]) && (4 * E * E / R0) > 0 && (9 * E * E / R0) > 0 && (3 * E * E / R0) > 0 && (E * E / R0) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(4 * E * E / R0, "W") + "$", v: fmt(4 * E * E / R0)}, {t: "$" + qv(9 * E * E / R0, "W") + "$", v: fmt(9 * E * E / R0), why: "大きさをそのまま足した（$3E$）"}, {t: "$" + qv(3 * E * E / R0, "W") + "$", v: fmt(3 * E * E / R0), why: "$E_a - E_b$ と取り違えた（$\\sqrt{3}E$）"}, {t: "$" + qv(E * E / R0, "W") + "$", v: fmt(E * E / R0), why: "$E_a + E_b$ だけにした（$-E_c$ を落とした）"}]);
    return {form: "u61s5p", text: "大きさ $" + qv(E, "V") + "$ で、$E_a$・$E_b$・$E_c$ の順に $120^\\circ$ ずつ遅れる3つの電源を、図のように抵抗 $" + fmt(R0) + "\\,\\Omega$ につなぎます。抵抗の電力は何 W ですか。", fig: {kind: "u61s5abc", L: tbU61s5_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","r":"{R}","i":"{I}"}, [["ea", "{E}_a=" + qf(E, "V")], ["eb", "{E}_b"], ["ec", "{E}_c"], ["r", "{R}=" + fmt(R0) + " Ω"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["抵抗には $E_a + E_b - E_c$。3つの和は 0 なので $E_a + E_b = -E_c$、和は $-2E_c$", "$P = \\dfrac{(2 \\times " + fmt(E) + ")^2}{" + fmt(R0) + "} = " + qv(OKV, "W") + "$"], chk: {form: "u61s5p", p: {E: E, R0: R0}}};
  }
  throw new Error("u61s5p：条件に合う数字が見つからない");
}
function tbU61s5_Qinv(r){
  var gcd = tbU61s5_gcd, ratio = tbU61s5_ratio, par = tbU61s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I = pick(r, [5,10,15,20,30]);
    var R0 = pick(r, [5,10,20]);
    var OKV = (I * R0 / Math.sqrt(3));
    if (!(distinct([(I * R0 / Math.sqrt(3)), (I * R0), (I * R0 / 2), (Math.sqrt(3) * I * R0)]) && (I * R0 / Math.sqrt(3)) > 0 && (I * R0) > 0 && (I * R0 / 2) > 0 && (Math.sqrt(3) * I * R0) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(I * R0 / Math.sqrt(3), "V") + "$", v: fmt(I * R0 / Math.sqrt(3))}, {t: "$" + qv(I * R0, "V") + "$", v: fmt(I * R0), why: "$\\sqrt{3}$ で割り忘れた"}, {t: "$" + qv(I * R0 / 2, "V") + "$", v: fmt(I * R0 / 2), why: "大きさをそのまま足した（$2E$）"}, {t: "$" + qv(Math.sqrt(3) * I * R0, "V") + "$", v: fmt(Math.sqrt(3) * I * R0), why: "$\\sqrt{3}$ をかけた"}]);
    return {form: "u61s5inv", text: "大きさが同じで、$E_a$・$E_b$ の順に $120^\\circ$ ずつ遅れる2つの電源を、図のように抵抗 $" + fmt(R0) + "\\,\\Omega$ につなぐと、電流は $" + qv(I, "A") + "$ でした。1つの電源の電圧の大きさは何 V ですか。", fig: {kind: "u61s5ab", L: tbU61s5_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","r":"{R}","i":"{I}"}, [["r", "{R}=" + fmt(R0) + " Ω"], ["i", "{I}=" + qf(I, "A")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["抵抗の電圧 $" + fmt(I) + " \\times " + fmt(R0) + " = " + qv(I * R0, "V") + "$ が $\\sqrt{3}E$", "$E = \\dfrac{" + fmt(I * R0) + "}{\\sqrt{3}} = " + qv(OKV, "V") + "$"], chk: {form: "u61s5inv", p: {I: I, R0: R0}}};
  }
  throw new Error("u61s5inv：条件に合う数字が見つからない");
}
// 61-6 V結線の式から三相の電力 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u61_s6.py から作った。手で直さない（データを直して作り直す）。）
function tbU61s6_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU61s6_ratio(a){ var g = a.reduce(function(x, y){ return tbU61s6_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU61s6_par(a, b){ return a * b / (a + b); }
function tbU61s6_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU61s6_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU61s6_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU61s6_Qp(r){
  var gcd = tbU61s6_gcd, ratio = tbU61s6_ratio, par = tbU61s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var c = pick(r, [100,200,300]);
    var t = pick(r, [0,1,2,3,4,5,6,7]);
    var k = pick(r, [1,2,5]);
    var R = (k * [3, 4, 6, 8, 5, 12, 8, 15][t]);
    var X = (k * [4, 3, 8, 6, 12, 5, 15, 8][t]);
    var Z = (k * [5, 5, 10, 10, 13, 13, 17, 17][t]);
    if (!(nice(3 * c * c * R / (Z * Z) / 1000) && 3 * c * c * R / (Z * Z) / 1000 >= 0.3 && 3 * c * c * R / (Z * Z) / 1000 <= 100)) continue;
    var ok = (3 * c * c * R / (Z * Z) / 1000);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU61s6_three4(ok, [{x: (2 * c * c * R / (Z * Z) / 1000), why: "V 結線だから2倍にした（線間電圧は対称三相）", w: 0, cut: 0}, {x: (9 * c * c * R / (Z * Z) / 1000), why: "線間電圧を $\\sqrt{3}$ で割らずに1相にかけた", w: 1, cut: 1}, {x: (6 * c * c * R / (Z * Z) / 1000), why: "最大値を実効値にしないで使った", w: 2, cut: 1}, {x: (c * c * R / (Z * Z) / 1000), why: "1相の電力で止めた", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u61s6p", text: "V結線の電源の線間電圧が $e_a = " + fmt(c) + "\\sqrt{6}\\sin(100\\pi t)\\,\\mathrm{V}$ です。1相が抵抗 $" + fmt(R) + "\\,\\Omega$ とリアクタンス $" + fmt(X) + "\\,\\Omega$ の Y結線の平衡負荷をつなぎます。三相の電力は何 kW ですか。", fig: {kind: "u61s6v", L: tbU61s6_fig({"ea":"{e}_a","eb":"{e}_b","ta":"a","tb":"b","tc":"c","ia":"{I}","ra":"{R}","la":"{X}"}, [["ea", "{e}_a=" + fmt(c) + "√6 sin(100πt) V"], ["ra", fmt(R) + " Ω"], ["la", fmt(X) + " Ω"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["線間電圧 $\\dfrac{" + fmt(c) + "\\sqrt{6}}{\\sqrt{2}} = " + fmt(c) + "\\sqrt{3}$、相電圧 $" + qv(c, "V") + "$、$|Z| = " + qv(Z, "O") + "$", "$P = 3 \\times \\left(\\dfrac{" + fmt(c) + "}{" + fmt(Z) + "}\\right)^2 \\times " + fmt(R) + " = " + fmt(ok) + "\\,\\mathrm{kW}$"], chk: {form: "u61s6p", p: {c: c, t: t, k: k}}};
  }
  throw new Error("u61s6p：条件に合う数字が見つからない");
}
function tbU61s6_Qpl(r){
  var gcd = tbU61s6_gcd, ratio = tbU61s6_ratio, par = tbU61s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var c = pick(r, [100,200]);
    var R0 = pick(r, [3,4,5,6,8,10]);
    var Lm = pick(r, [10,16,20,30]);
    var XL = (2 * Math.PI * 50 * Lm / 1000);
    var OKV = (3 * c * c * R0 / (R0 * R0 + XL * XL) / 1000);
    if (!(distinct([(3 * c * c * R0 / (R0 * R0 + XL * XL) / 1000), (3 * c * c * R0 / (R0 * R0 + (50 * Lm / 1000) ** 2) / 1000), (2 * c * c * R0 / (R0 * R0 + XL * XL) / 1000), (9 * c * c * R0 / (R0 * R0 + XL * XL) / 1000)]) && (3 * c * c * R0 / (R0 * R0 + XL * XL) / 1000) > 0 && (3 * c * c * R0 / (R0 * R0 + (50 * Lm / 1000) ** 2) / 1000) > 0 && (2 * c * c * R0 / (R0 * R0 + XL * XL) / 1000) > 0 && (9 * c * c * R0 / (R0 * R0 + XL * XL) / 1000) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(3 * c * c * R0 / (R0 * R0 + XL * XL) / 1000, "1") + "$", v: fmt(3 * c * c * R0 / (R0 * R0 + XL * XL) / 1000)}, {t: "$" + qv(3 * c * c * R0 / (R0 * R0 + (50 * Lm / 1000) ** 2) / 1000, "1") + "$", v: fmt(3 * c * c * R0 / (R0 * R0 + (50 * Lm / 1000) ** 2) / 1000), why: "$\\omega = 2\\pi f$ の $2\\pi$ を落とした"}, {t: "$" + qv(2 * c * c * R0 / (R0 * R0 + XL * XL) / 1000, "1") + "$", v: fmt(2 * c * c * R0 / (R0 * R0 + XL * XL) / 1000), why: "V 結線だから2倍にした（線間電圧は対称三相）"}, {t: "$" + qv(9 * c * c * R0 / (R0 * R0 + XL * XL) / 1000, "1") + "$", v: fmt(9 * c * c * R0 / (R0 * R0 + XL * XL) / 1000), why: "線間電圧を $\\sqrt{3}$ で割らずに1相にかけた"}]);
    return {form: "u61s6pl", text: "V結線の電源の線間電圧が $e_a = " + fmt(c) + "\\sqrt{6}\\sin(100\\pi t)\\,\\mathrm{V}$ です。1相が抵抗 $" + fmt(R0) + "\\,\\Omega$ とインダクタンス $" + fmt(Lm) + "\\,\\mathrm{mH}$ の Y結線の平衡負荷をつなぎます。三相の電力は何 kW ですか。", fig: {kind: "u61s6v", L: tbU61s6_fig({"ea":"{e}_a","eb":"{e}_b","ta":"a","tb":"b","tc":"c","ia":"{I}","ra":"{R}","la":"{X}"}, [["ea", "{e}_a=" + fmt(c) + "√6 sin(100πt) V"], ["ra", fmt(R0) + " Ω"], ["la", fmt(Lm) + " mH"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["相電圧 $" + qv(c, "V") + "$、$\\omega L = 100\\pi \\times " + fmt(Lm / 1000) + " = " + qv(XL, "O") + "$", "$P = 3 \\times \\dfrac{" + fmt(c) + "^2 \\times " + fmt(R0) + "}{" + fmt(R0) + "^2 + " + fmt(XL) + "^2} = " + fmt(OKV) + "\\,\\mathrm{kW}$"], chk: {form: "u61s6pl", p: {c: c, R0: R0, Lm: Lm}}};
  }
  throw new Error("u61s6pl：条件に合う数字が見つからない");
}
function tbU61s6_Qinv(r){
  var gcd = tbU61s6_gcd, ratio = tbU61s6_ratio, par = tbU61s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I = pick(r, [2,4,5,10,20]);
    var t = pick(r, [0,1,2,3,4,5,6,7]);
    var k = pick(r, [1,2]);
    var R = (k * [3, 4, 6, 8, 5, 12, 8, 15][t]);
    var X = (k * [4, 3, 8, 6, 12, 5, 15, 8][t]);
    var Z = (k * [5, 5, 10, 10, 13, 13, 17, 17][t]);
    var c = (I * Z);
    var OKV = (R);
    if (!((c <= 400 && c >= 20) && distinct([(R), (Z), (Math.sqrt(3 * Z * Z - X * X)), (Math.sqrt(2 * Z * Z - X * X))]) && (R) > 0 && (Z) > 0 && (Math.sqrt(3 * Z * Z - X * X)) > 0 && (Math.sqrt(2 * Z * Z - X * X)) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(R, "O") + "$", v: fmt(R)}, {t: "$" + qv(Z, "O") + "$", v: fmt(Z), why: "$|Z|$ で止めた（$R = \\sqrt{|Z|^2 - X^2}$）"}, {t: "$" + qv(Math.sqrt(3 * Z * Z - X * X), "O") + "$", v: fmt(Math.sqrt(3 * Z * Z - X * X)), why: "線間電圧を $\\sqrt{3}$ で割らずに使った"}, {t: "$" + qv(Math.sqrt(2 * Z * Z - X * X), "O") + "$", v: fmt(Math.sqrt(2 * Z * Z - X * X)), why: "最大値を実効値にしないで使った"}]);
    return {form: "u61s6inv", text: "V結線の電源の線間電圧が $e_a = " + fmt(c) + "\\sqrt{6}\\sin(100\\pi t)\\,\\mathrm{V}$ です。1相が抵抗 $R$ とリアクタンス $" + fmt(X) + "\\,\\Omega$ の Y結線の平衡負荷をつなぐと、線電流は $" + qv(I, "A") + "$ でした。$R$ は何 Ω ですか。", fig: {kind: "u61s6v", L: tbU61s6_fig({"ea":"{e}_a","eb":"{e}_b","ta":"a","tb":"b","tc":"c","ia":"{I}","ra":"{R}","la":"{X}"}, [["ea", "{e}_a=" + fmt(c) + "√6 sin(100πt) V"], ["ra", "{R}=?"], ["la", fmt(X) + " Ω"], ["ia", "{I}=" + qf(I, "A")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["相電圧 $" + qv(c, "V") + "$、$|Z| = \\dfrac{" + fmt(c) + "}{" + fmt(I) + "} = " + qv(Z, "O") + "$", "$R = \\sqrt{" + fmt(Z) + "^2 - " + fmt(X) + "^2} = " + qv(OKV, "O") + "$"], chk: {form: "u61s6inv", p: {I: I, t: t, k: k}}};
  }
  throw new Error("u61s6inv：条件に合う数字が見つからない");
}
// 61-7 力率1を文字式で の練習（※ textbook/gen/make_section.py が textbook/gen/data/u61_s7.py から作った。手で直さない（データを直して作り直す）。）
function tbU61s7_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU61s7_ratio(a){ var g = a.reduce(function(x, y){ return tbU61s7_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU61s7_par(a, b){ return a * b / (a + b); }
function tbU61s7_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU61s7_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU61s7_Qf(r){
  var gcd = tbU61s7_gcd, ratio = tbU61s7_ratio, par = tbU61s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var y = pick(r, [0,1]);
    var HOW = (['Δ結線', 'Y結線'][y]);
    var OK = (['d', 'y'][y]);
    var W2 = (['y', 'd'][y]);
    var R2 = (['Y の $3C$ にしたまま（Δ は3で割る）', 'Δ の時の式（Y のコンデンサは3で割らない）'][y]);
    var FO = (['\\dfrac{L}{3(R^2 + \\omega^2L^2)}', '\\dfrac{L}{R^2 + \\omega^2L^2}'][y]);
    var FW = (['\\dfrac{L}{R^2 + \\omega^2L^2}', '\\dfrac{L}{3(R^2 + \\omega^2L^2)}'][y]);
    var FM = (['\\dfrac{\\omega L}{3(R^2 + \\omega^2L^2)}', '\\dfrac{\\omega L}{R^2 + \\omega^2L^2}'][y]);
    var WM = (['w', 'w1'][y]);
    var _c = choices(r, [{t: "$C = " + String(FO) + "$", v: String(OK)}, {t: "$C = " + String(FW) + "$", v: String(W2), why: String(R2)}, {t: "$C = " + String(FM) + "$", v: String(WM), why: "$\\omega C$ と $C$ を取り違えた"}, {t: "$C = \\dfrac{L}{\\sqrt{3}(R^2 + \\omega^2L^2)}$", v: "s", why: "電圧の $\\sqrt{3}$ と取り違えた"}]);
    return {form: "u61s7f", text: "1相が抵抗 $R$ とインダクタンス $L$ の直列の Y結線の負荷に、" + String(HOW) + "のコンデンサ $C$ をつないで力率を1にします（角周波数 $\\omega$）。$C$ を表す式はどれですか。", fig: {kind: "u61s7cd", L: tbU61s7_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","sw":"S","cab":"{C}","ra":"{R}","la":"{L}"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["Δ のコンデンサは Y に直すと $3C$。Y のままなら $C$", "遅れの分 $\\dfrac{\\omega L}{R^2 + \\omega^2L^2}$ と、Y に直したコンデンサの電流を等しく　$C = " + String(FO) + "$"], chk: {form: "u61s7f", p: {y: y}}};
  }
  throw new Error("u61s7f：条件に合う数字が見つからない");
}
function tbU61s7_Qlag(r){
  var gcd = tbU61s7_gcd, ratio = tbU61s7_ratio, par = tbU61s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var g = pick(r, [0,1]);
    var GA = ([30, 60][g]);
    var OKP = ([1, 0.866][g]);
    var W1 = ([0.866, 0.5][g]);
    var W2 = ([0.5, 0][g]);
    var W3 = ([0, 1][g]);
    var R3 = (['力率の角を $90^\circ$ とした', '$30^\circ$ を引くのを2回した'][g]);
    var _c = choices(r, [{t: "$" + fmt(OKP) + "$", v: fmt(OKP)}, {t: "$" + fmt(W1) + "$", v: fmt(W1), why: "線間電圧と相電圧の $30^\\circ$ を落とした（線間電圧は $30^\\circ$ 進む）"}, {t: "$" + fmt(W2) + "$", v: fmt(W2), why: "$30^\\circ$ を足す向きを逆にした"}, {t: "$" + fmt(W3) + "$", v: fmt(W3), why: String(R3)}]);
    return {form: "u61s7lag", text: "Y結線の平衡負荷（Δ のコンデンサつき）で、線電流 $i_a$ は線間電圧 $e_{ab}$ より $" + fmt(GA) + "^\\circ$ 遅れていました。負荷の力率はいくらですか（相順 a・b・c）。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["線間電圧 $e_{ab}$ は相電圧 $e_a$ より $30^\\circ$ 進む", "$i_a$ は相電圧より $" + fmt(GA - 30) + "^\\circ$ 遅れ　力率 $= \\cos " + fmt(GA - 30) + "^\\circ = " + fmt(OKP) + "$"], chk: {form: "u61s7lag", p: {g: g}}};
  }
  throw new Error("u61s7lag：条件に合う数字が見つからない");
}
function tbU61s7_Quf(r){
  var gcd = tbU61s7_gcd, ratio = tbU61s7_ratio, par = tbU61s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R0 = pick(r, [3,4,6,8]);
    var X0 = pick(r, [3,4,6,8]);
    var WW = (2 * Math.PI * 50);
    var L = (X0 / (2 * Math.PI * 50));
    var OKV = (X0 / (3 * (R0 * R0 + X0 * X0) * WW) * 1e6);
    if (!((R0 != X0) && distinct([(X0 / (3 * (R0 * R0 + X0 * X0) * WW) * 1e6), (X0 / ((R0 * R0 + X0 * X0) * WW) * 1e6), (X0 / (Math.sqrt(3) * (R0 * R0 + X0 * X0) * WW) * 1e6), (X0 / (3 * (R0 * R0 + X0 * X0) * 50) * 1e6)]) && (X0 / (3 * (R0 * R0 + X0 * X0) * WW) * 1e6) > 0 && (X0 / ((R0 * R0 + X0 * X0) * WW) * 1e6) > 0 && (X0 / (Math.sqrt(3) * (R0 * R0 + X0 * X0) * WW) * 1e6) > 0 && (X0 / (3 * (R0 * R0 + X0 * X0) * 50) * 1e6) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(X0 / (3 * (R0 * R0 + X0 * X0) * WW) * 1e6, "uF") + "$", v: fmt(X0 / (3 * (R0 * R0 + X0 * X0) * WW) * 1e6)}, {t: "$" + qv(X0 / ((R0 * R0 + X0 * X0) * WW) * 1e6, "uF") + "$", v: fmt(X0 / ((R0 * R0 + X0 * X0) * WW) * 1e6), why: "Y の $3C$ にしたまま（Δ は3で割る）"}, {t: "$" + qv(X0 / (Math.sqrt(3) * (R0 * R0 + X0 * X0) * WW) * 1e6, "uF") + "$", v: fmt(X0 / (Math.sqrt(3) * (R0 * R0 + X0 * X0) * WW) * 1e6), why: "電圧の $\\sqrt{3}$ と取り違えた"}, {t: "$" + qv(X0 / (3 * (R0 * R0 + X0 * X0) * 50) * 1e6, "uF") + "$", v: fmt(X0 / (3 * (R0 * R0 + X0 * X0) * 50) * 1e6), why: "$\\omega = 2\\pi f$ の $2\\pi$ を落とした"}]);
    return {form: "u61s7uf", text: "1相が抵抗 $" + fmt(R0) + "\\,\\Omega$ と誘導性リアクタンス $" + fmt(X0) + "\\,\\Omega$ の直列の Y結線の負荷（$50\\,\\mathrm{Hz}$）に、Δ結線のコンデンサ $C$ をつないで力率を1にします。$C$ は何 μF ですか。", fig: {kind: "u61s7cd", L: tbU61s7_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","sw":"S","cab":"{C}","ra":"{R}","la":"{L}"}, [["ra", fmt(R0) + " Ω"], ["la", fmt(X0) + " Ω"], ["cab", "{C}=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["遅れの分 $\\dfrac{" + fmt(X0) + "}{" + fmt(R0) + "^2 + " + fmt(X0) + "^2} = " + fmt(X0 / (R0 * R0 + X0 * X0)) + "$（$E$ あたり）", "$\\omega \\cdot 3C$ と等しく　$C = \\dfrac{" + fmt(X0 / (R0 * R0 + X0 * X0)) + "}{3 \\times 100\\pi} = " + qv(OKV, "uF") + "$"], chk: {form: "u61s7uf", p: {R0: R0, X0: X0}}};
  }
  throw new Error("u61s7uf：条件に合う数字が見つからない");
}
// 61-8 つり合っていないΔをYに の練習（※ textbook/gen/make_section.py が textbook/gen/data/u61_s8.py から作った。手で直さない（データを直して作り直す）。）
function tbU61s8_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU61s8_ratio(a){ var g = a.reduce(function(x, y){ return tbU61s8_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU61s8_par(a, b){ return a * b / (a + b); }
function tbU61s8_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU61s8_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU61s8_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU61s8_Qr(r){
  var gcd = tbU61s8_gcd, ratio = tbU61s8_ratio, par = tbU61s8_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var s = pick(r, [10,20,30,40,50,60,80,100]);
    var m = pick(r, [2,3,4,5]);
    if (!(nice(s / (2 + m)) && nice((m - 1) * s / (2 + m)))) continue;
    var ok = ((m - 1) * s / (2 + m));
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU61s8_three4(ok, [{x: (s / (2 + m)), why: "Y の a の値で止めた（差を足す）", w: 0, cut: 1}, {x: ((m - 1) * s), why: "Δ の辺の差にした（Y に直してから比べる）", w: 1, cut: 0}, {x: ((m + 1) * s / (2 + m)), why: "差でなく和にした", w: 2, cut: 1}, {x: (m * s / (2 + m)), why: "Y の b の値で止めた", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u61s8r", text: "図の回路で、Δ の3辺は a−b が $" + fmt(s) + "\\,\\Omega$、b−c が $" + fmt(m * s) + "\\,\\Omega$、c−a が $" + fmt(s) + "\\,\\Omega$ です。3本の線には同じ $X$ があり、a の線にだけ $R$ を足します。3つの線電流の大きさが等しい時、$R$ は何 Ω ですか。", fig: {kind: "u61s8t2", L: tbU61s8_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","xa":"{X}","xb":"{X}","xc":"{X}","ra":"{R}","rab":"{r}_ab","rbc":"{r}_bc","rca":"{r}_ca"}, [["rab", fmt(s) + " Ω"], ["rbc", fmt(m * s) + " Ω"], ["rca", fmt(s) + " Ω"], ["ra", "{R}=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["3辺の和 $" + fmt((2 + m) * s) + "$。$R_a = \\dfrac{" + fmt(s) + " \\times " + fmt(s) + "}{" + fmt((2 + m) * s) + "} = " + qv(s / (2 + m), "O") + "$、$R_b = " + qv(m * s / (2 + m), "O") + "$", "$R = " + fmt(m * s / (2 + m)) + " - " + fmt(s / (2 + m)) + " = " + qv(ok, "O") + "$"], chk: {form: "u61s8r", p: {s: s, m: m}}};
  }
  throw new Error("u61s8r：条件に合う数字が見つからない");
}
function tbU61s8_Qy(r){
  var gcd = tbU61s8_gcd, ratio = tbU61s8_ratio, par = tbU61s8_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var s = pick(r, [10,20,30,40,50,60]);
    var m = pick(r, [2,3,4,5]);
    var OKV = (m * s / (2 + m));
    if (!(distinct([(m * s / (2 + m)), (s / (2 + m)), (m * s / 3), (m * s / (1 + m))]) && (m * s / (2 + m)) > 0 && (s / (2 + m)) > 0 && (m * s / 3) > 0 && (m * s / (1 + m)) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(m * s / (2 + m), "O") + "$", v: fmt(m * s / (2 + m))}, {t: "$" + qv(s / (2 + m), "O") + "$", v: fmt(s / (2 + m)), why: "a の式と取り違えた（b につながるのは a−b と b−c）"}, {t: "$" + qv(m * s / 3, "O") + "$", v: fmt(m * s / 3), why: "つり合っている時の $\\dfrac{1}{3}$ を使った"}, {t: "$" + qv(m * s / (1 + m), "O") + "$", v: fmt(m * s / (1 + m)), why: "分母を3辺の和でなく2辺の和にした"}]);
    return {form: "u61s8y", text: "Δ の3辺が a−b $" + fmt(s) + "\\,\\Omega$、b−c $" + fmt(m * s) + "\\,\\Omega$、c−a $" + fmt(s) + "\\,\\Omega$ の負荷を Y に直します。b の点の抵抗 $R_b$ は何 Ω ですか。", fig: {kind: "u61s8t2", L: tbU61s8_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","xa":"{X}","xb":"{X}","xc":"{X}","ra":"{R}","rab":"{r}_ab","rbc":"{r}_bc","rca":"{r}_ca"}, [["rab", fmt(s) + " Ω"], ["rbc", fmt(m * s) + " Ω"], ["rca", fmt(s) + " Ω"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["b につながる2辺は a−b と b−c、3辺の和 $" + fmt((2 + m) * s) + "$", "$R_b = \\dfrac{" + fmt(s) + " \\times " + fmt(m * s) + "}{" + fmt((2 + m) * s) + "} = " + qv(OKV, "O") + "$"], chk: {form: "u61s8y", p: {s: s, m: m}}};
  }
  throw new Error("u61s8y：条件に合う数字が見つからない");
}
function tbU61s8_Qpf(r){
  var gcd = tbU61s8_gcd, ratio = tbU61s8_ratio, par = tbU61s8_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var t = pick(r, [0,1,2,3,4,5,6,7]);
    var k = pick(r, [1,2,3]);
    var m = pick(r, [2,3,4,5]);
    var RT = (k * [3, 4, 6, 8, 5, 12, 8, 15][t]);
    var X = (k * [4, 3, 8, 6, 12, 5, 15, 8][t]);
    var Z = (k * [5, 5, 10, 10, 13, 13, 17, 17][t]);
    var s = (k * [3, 4, 6, 8, 5, 12, 8, 15][t] * (2 + m) / m);
    var RA = (k * [3, 4, 6, 8, 5, 12, 8, 15][t] / m);
    var OKV = (RT / Z);
    if (!((nice(s) && s <= 200) && distinct([(RT / Z), (X / Z), (RA / Math.sqrt(RA * RA + X * X)), (RT / (RT + X))]) && (RT / Z) > 0 && (X / Z) > 0 && (RA / Math.sqrt(RA * RA + X * X)) > 0 && (RT / (RT + X)) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(RT / Z, "1") + "$", v: fmt(RT / Z)}, {t: "$" + qv(X / Z, "1") + "$", v: fmt(X / Z), why: "$\\sin\\theta$ で止めた"}, {t: "$" + qv(RA / Math.sqrt(RA * RA + X * X), "1") + "$", v: fmt(RA / Math.sqrt(RA * RA + X * X)), why: "$R$ を足す前の a の相で出した"}, {t: "$" + qv(RT / (RT + X), "1") + "$", v: fmt(RT / (RT + X)), why: "2乗せずに足した"}]);
    return {form: "u61s8pf", text: "図の回路で、Δ の3辺は a−b $" + fmt(s) + "\\,\\Omega$、b−c $" + fmt(m * s) + "\\,\\Omega$、c−a $" + fmt(s) + "\\,\\Omega$、3本の線の $X$ は $" + fmt(X) + "\\,\\Omega$ です。a の線に $R$ を足して3つの線電流の大きさを等しくした時、負荷の力率はいくらですか。", fig: {kind: "u61s8t2", L: tbU61s8_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","xa":"{X}","xb":"{X}","xc":"{X}","ra":"{R}","rab":"{r}_ab","rbc":"{r}_bc","rca":"{r}_ca"}, [["rab", fmt(s) + " Ω"], ["rbc", fmt(m * s) + " Ω"], ["rca", fmt(s) + " Ω"], ["xa", fmt(X) + " Ω"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["そろえた1相は $R_b = " + qv(RT, "O") + "$ と $X = " + qv(X, "O") + "$、$|Z| = " + qv(Z, "O") + "$", "力率 $= \\dfrac{" + fmt(RT) + "}{" + fmt(Z) + "} = " + fmt(OKV) + "$"], chk: {form: "u61s8pf", p: {t: t, k: k, m: m}}};
  }
  throw new Error("u61s8pf：条件に合う数字が見つからない");
}
// 61-9 断線で単相になる の練習（※ textbook/gen/make_section.py が textbook/gen/data/u61_s9.py から作った。手で直さない（データを直して作り直す）。）
function tbU61s9_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU61s9_ratio(a){ var g = a.reduce(function(x, y){ return tbU61s9_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU61s9_par(a, b){ return a * b / (a + b); }
function tbU61s9_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU61s9_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU61s9_Qrt(r){
  var gcd = tbU61s9_gcd, ratio = tbU61s9_ratio, par = tbU61s9_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var q = pick(r, [0,1,2]);
    var WH = (['Δ の a−b の辺の電流', 'Δ の c−a の辺の電流', 'a の線の電流'][q]);
    var OK = ([0.5, 1, 0.866][q]);
    var W1 = ([1, 0.5, 0.5][q]);
    var W2 = ([0.577, 0.866, 1][q]);
    var W3 = ([1.155, 1.155, 1.155][q]);
    var R1 = (['変わらないとした（切れた線には電流が流れない）', 'a−b の辺と取り違えた（c−a の辺は全体の 2/3）', 'Δ の辺の電流の比にした'][q]);
    var R2 = (['$\\sqrt{3}$ で割っただけにした', '線の電流の比にした', '変わらないとした（a−c 間は 8r/3 の単相）'][q]);
    var R3 = (['電流の分かれ方を逆にした', '$\\sqrt{3}$ をかけすぎた', '比を逆さにした'][q]);
    var _c = choices(r, [{t: "$" + fmt(OK) + "$ 倍", v: fmt(OK)}, {t: "$" + fmt(W1) + "$ 倍", v: fmt(W1), why: String(R1)}, {t: "$" + fmt(W2) + "$ 倍", v: fmt(W2), why: String(R2)}, {t: "$" + fmt(W3) + "$ 倍", v: fmt(W3), why: String(R3)}]);
    return {form: "u61s9rt", text: "図の回路（線に $r$、Δ に $r$）で、b の線が × の所で切れました。" + String(WH) + "は、断線の前の何倍ですか。", fig: {kind: "u61s9x", L: tbU61s9_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","la":"{r}","lb":"{r}","lc":"{r}","rab":"{r}","rbc":"{r}","rca":"{r}"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["断線の後：a−c 間 $\\dfrac{8r}{3}$、全体 $\\dfrac{3V}{8r}$。a−b の辺 $\\dfrac{1}{3}$・c−a の辺 $\\dfrac{2}{3}$", "断線の前：Y の1相 $\\dfrac{4r}{3}$。比べて $" + fmt(OK) + "$ 倍"], chk: {form: "u61s9rt", p: {q: q}}};
  }
  throw new Error("u61s9rt：条件に合う数字が見つからない");
}
function tbU61s9_Qvx(r){
  var gcd = tbU61s9_gcd, ratio = tbU61s9_ratio, par = tbU61s9_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [100,200,400,6600]);
    var OKV = (Math.sqrt(3) / 2 * V);
    if (!(distinct([(Math.sqrt(3) / 2 * V), (V), (V / Math.sqrt(3)), (V / 2)]) && (Math.sqrt(3) / 2 * V) > 0 && (V) > 0 && (V / Math.sqrt(3)) > 0 && (V / 2) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(Math.sqrt(3) / 2 * V, "V") + "$", v: fmt(Math.sqrt(3) / 2 * V)}, {t: "$" + qv(V, "V") + "$", v: fmt(V), why: "線間電圧そのままにした"}, {t: "$" + qv(V / Math.sqrt(3), "V") + "$", v: fmt(V / Math.sqrt(3)), why: "相電圧にした"}, {t: "$" + qv(V / 2, "V") + "$", v: fmt(V / 2), why: "大きさで半分にした（ベクトルで b と、a・c の真ん中の差を見る）"}]);
    return {form: "u61s9vx", text: "図の回路（線に $r$、Δ に $r$）に線間電圧 $" + qv(V, "V") + "$ の対称三相交流の電源をつなぎ、b の線が × の所で切れました。× の所の2点の間の電圧は何 V ですか。", fig: {kind: "u61s9x", L: tbU61s9_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","la":"{r}","lb":"{r}","lc":"{r}","rab":"{r}","rbc":"{r}","rca":"{r}"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["負荷の b の点は a・c の真ん中（a−b と b−c は同じ $r$）", "電源の b との差は、線間電圧の $\\dfrac{\\sqrt{3}}{2}$ 倍　$" + qv(OKV, "V") + "$"], chk: {form: "u61s9vx", p: {V: V}}};
  }
  throw new Error("u61s9vx：条件に合う数字が見つからない");
}
function tbU61s9_Qib(r){
  var gcd = tbU61s9_gcd, ratio = tbU61s9_ratio, par = tbU61s9_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [100,200,400]);
    var r0 = pick(r, [1,2,4,5,10]);
    var OKV = (V / (8 * r0));
    if (!(distinct([(V / (8 * r0)), (V / (4 * r0)), (V / (2 * r0)), (3 * V / (8 * r0))]) && (V / (8 * r0)) > 0 && (V / (4 * r0)) > 0 && (V / (2 * r0)) > 0 && (3 * V / (8 * r0)) > 0)) continue;
    var _c = choices(r, [{t: "$" + qv(V / (8 * r0), "A") + "$", v: fmt(V / (8 * r0))}, {t: "$" + qv(V / (4 * r0), "A") + "$", v: fmt(V / (4 * r0)), why: "断線の前の値のまま"}, {t: "$" + qv(V / (2 * r0), "A") + "$", v: fmt(V / (2 * r0)), why: "線の $r$ を落とした"}, {t: "$" + qv(3 * V / (8 * r0), "A") + "$", v: fmt(3 * V / (8 * r0)), why: "全体の電流で止めた（a−b の辺は $\\dfrac{1}{3}$）"}]);
    return {form: "u61s9ib", text: "図の回路（線に $r = " + fmt(r0) + "\\,\\Omega$、Δ に $r$）に線間電圧 $" + qv(V, "V") + "$ の対称三相交流の電源をつなぎ、b の線が × の所で切れました。Δ の a−b の辺の電流は何 A ですか。", fig: {kind: "u61s9x", L: tbU61s9_fig({"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","la":"{r}","lb":"{r}","lc":"{r}","rab":"{r}","rbc":"{r}","rca":"{r}"}, [["la", fmt(r0) + " Ω"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["a−c 間 $\\dfrac{8 \\times " + fmt(r0) + "}{3}$、全体 $\\dfrac{3 \\times " + fmt(V) + "}{8 \\times " + fmt(r0) + "} = " + qv(3 * V / (8 * r0), "A") + "$", "a−b の辺は $\\dfrac{1}{3}$　$" + qv(OKV, "A") + "$"], chk: {form: "u61s9ib", p: {V: V, r0: r0}}};
  }
  throw new Error("u61s9ib：条件に合う数字が見つからない");
}
var GEN = {
  // 61-1 YをΔにつなぎ替えて電力
  1: function(r, lv){ return pick(r, lv && {b: [tbU61s1_Qpd, tbU61s1_Qpd, tbU61s1_Qpd, tbU61s1_Qp, tbU61s1_Qp, tbU61s1_Qp], c: [tbU61s1_Qep, tbU61s1_Qep], a: [tbU61s1_Qinv, tbU61s1_Qinv]}[lv] || [tbU61s1_Qpd, tbU61s1_Qpd, tbU61s1_Qpd, tbU61s1_Qp, tbU61s1_Qp, tbU61s1_Qp, tbU61s1_Qep, tbU61s1_Qep, tbU61s1_Qinv, tbU61s1_Qinv])(r); },
  // 61-2 YとΔの電流を等しく
  2: function(r, lv){ return pick(r, lv && {b: [tbU61s2_Qr, tbU61s2_Qr, tbU61s2_Qr], c: [tbU61s2_Qpt, tbU61s2_Qpt], a: [tbU61s2_Qinv, tbU61s2_Qinv]}[lv] || [tbU61s2_Qr, tbU61s2_Qr, tbU61s2_Qr, tbU61s2_Qpt, tbU61s2_Qpt, tbU61s2_Qinv, tbU61s2_Qinv])(r); },
  // 61-3 単相でRを出して三相の電力
  3: function(r, lv){ return pick(r, lv && {b: [tbU61s3_Qr, tbU61s3_Qr, tbU61s3_Qr], c: [tbU61s3_Qp3, tbU61s3_Qp3], a: [tbU61s3_Qinv, tbU61s3_Qinv]}[lv] || [tbU61s3_Qr, tbU61s3_Qr, tbU61s3_Qr, tbU61s3_Qp3, tbU61s3_Qp3, tbU61s3_Qinv, tbU61s3_Qinv])(r); },
  // 61-4 Δ電源の複素数で線電流
  4: function(r, lv){ return pick(r, lv && {b: [tbU61s4_Qmag, tbU61s4_Qmag, tbU61s4_Qmag], c: [tbU61s4_Qil, tbU61s4_Qil], a: [tbU61s4_Qiab, tbU61s4_Qiab]}[lv] || [tbU61s4_Qmag, tbU61s4_Qmag, tbU61s4_Qmag, tbU61s4_Qil, tbU61s4_Qil, tbU61s4_Qiab, tbU61s4_Qiab])(r); },
  // 61-5 3つの電源のベクトルの和
  5: function(r, lv){ return pick(r, lv && {b: [tbU61s5_Qi, tbU61s5_Qi, tbU61s5_Qi], c: [tbU61s5_Qp, tbU61s5_Qp], a: [tbU61s5_Qinv, tbU61s5_Qinv]}[lv] || [tbU61s5_Qi, tbU61s5_Qi, tbU61s5_Qi, tbU61s5_Qp, tbU61s5_Qp, tbU61s5_Qinv, tbU61s5_Qinv])(r); },
  // 61-6 V結線の式から三相の電力
  6: function(r, lv){ return pick(r, lv && {b: [tbU61s6_Qp, tbU61s6_Qp, tbU61s6_Qp], c: [tbU61s6_Qpl, tbU61s6_Qpl], a: [tbU61s6_Qinv, tbU61s6_Qinv]}[lv] || [tbU61s6_Qp, tbU61s6_Qp, tbU61s6_Qp, tbU61s6_Qpl, tbU61s6_Qpl, tbU61s6_Qinv, tbU61s6_Qinv])(r); },
  // 61-7 力率1を文字式で
  7: function(r, lv){ return pick(r, lv && {b: [tbU61s7_Qf, tbU61s7_Qf, tbU61s7_Qf], c: [tbU61s7_Qlag, tbU61s7_Qlag], a: [tbU61s7_Quf, tbU61s7_Quf]}[lv] || [tbU61s7_Qf, tbU61s7_Qf, tbU61s7_Qf, tbU61s7_Qlag, tbU61s7_Qlag, tbU61s7_Quf, tbU61s7_Quf])(r); },
  // 61-8 つり合っていないΔをYに
  8: function(r, lv){ return pick(r, lv && {b: [tbU61s8_Qr, tbU61s8_Qr, tbU61s8_Qr], c: [tbU61s8_Qy, tbU61s8_Qy], a: [tbU61s8_Qpf, tbU61s8_Qpf]}[lv] || [tbU61s8_Qr, tbU61s8_Qr, tbU61s8_Qr, tbU61s8_Qy, tbU61s8_Qy, tbU61s8_Qpf, tbU61s8_Qpf])(r); },
  // 61-9 断線で単相になる
  9: function(r, lv){ return pick(r, lv && {b: [tbU61s9_Qrt, tbU61s9_Qrt, tbU61s9_Qrt], c: [tbU61s9_Qvx, tbU61s9_Qvx], a: [tbU61s9_Qib, tbU61s9_Qib]}[lv] || [tbU61s9_Qrt, tbU61s9_Qrt, tbU61s9_Qrt, tbU61s9_Qvx, tbU61s9_Qvx, tbU61s9_Qib, tbU61s9_Qib])(r); }
};

return {kinds: KINDS, flowk: FLOWK, gen: GEN, data: {"slides":[{"id":"t61s1e","scene":"t61s1e","kind":"u61s1two","lab":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","za":"{Z}","zb":"{Z}","zc":"{Z}","ta":"a","tb":"b","tc":"c","dea":"{E}_a","deb":"{E}_b","dec":"{E}_c","dza":"{Z}","dzb":"{Z}","dzc":"{Z}","dta":"a","dtb":"b","dtc":"c"},"viewbox":"-58 0 2213 813","band":{"want":"Y を Δ につなぎ替えた時の電力","ans":"1相の電圧が √3 倍 → 電流も √3 倍 → 電力は3倍","full":"Y の1相には相電圧 V/√3、Δ の1辺には線間電圧 V がかかる。電圧が √3 倍なので電流も √3 倍、I²R は3倍。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[23],"sents":[{"text":"Y の1相には相電圧、〖Δ の1辺には線間電圧〗がかかります。$\\sqrt{3}$ 倍です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Za","Dza"],"eq":[{"cont":false,"items":[["V = \\sqrt{3}E"]]}]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"同じ負荷なので、1相の電流も $\\sqrt{3}$ 倍です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["Dza"]}]},{"cap":null,"eqp":null,"vid":[25],"sents":[{"text":"電力は $I^2R$ なので、$(\\sqrt{3})^2 = 3$ 倍です。","at":{"道筋":1.0,"強調":1.0,"答え":1.0},"after":[],"route":3,"emph":["DLoad"],"ans":true}]}],"groups":{"La":["lna","tat0","tat1","sdwa","ldwa"],"Ia":["iaa","iaa:h","iat0","iat1"],"Lb":["lnb","tbt0","tbt1","sdwb"],"Ib":["iab","iab:h","ibt0","ibt1"],"Lc":["lnc","tct0","tct1","sdwc","ldwc"],"Ic":["iac","iac:h","ict0","ict1"],"Src":["sya","syea","syeas","syva","syva:h","eat0","eat1","syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","syc","syec","syecs","syvc","syvc:h","ect0","ect1","sn","sda","sdea","sdeas","sdb","sdeb","sdebs","sdc","sdec","sdecs"],"Ea":["sya","syea","syeas","syva","syva:h","eat0","eat1","sda","sdea","sdeas"],"Isa":["isaa","isaa:h","isat0","isat1"],"Eb":["syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","sdb","sdeb","sdebs"],"Isb":["isab","isab:h","isbt0","isbt1"],"Ec":["syc","syec","syecs","syvc","syvc:h","ect0","ect1","sdc","sdec","sdecs"],"Isc":["isac","isac:h","isct0","isct1"],"Load":["lya","lyza","zat0","zat1","lyb","lyzb","zbt0","zbt1","lyc","lyzc","zct0","zct1","ln2","lda","ldza","ldb","ldzb","ldc","ldzc"],"Za":["lya","lyza","zat0","zat1","lda","ldza"],"Zb":["lyb","lyzb","zbt0","zbt1","ldb","ldzb"],"Zc":["lyc","lyzc","zct0","zct1","ldc","ldzc"],"Iab":["ipha","ipha:h","iabt0","iabt1"],"Ibc":["iphb","iphb:h","ibct0","ibct1"],"Ica":["iphc","iphc:h","icat0","icat1"],"Vab":["vab","vab:h","vabt0","vabt1"],"Vbc":["vbc","vbc:h","vbct0","vbct1"],"Vca":["vca","vca:h","vcat0","vcat1"],"Ph":["sya","syea","lna","lya","lyza","sda","sdea","sdwa","lda","ldza","ldwa"],"Dla":["qlna","qdtat0","qdtat1","qsdwa","qldwa"],"Dia":["qiaa","qiaa:h","qdiat0","qdiat1"],"Dlb":["qlnb","qdtbt0","qdtbt1","qsdwb"],"Dib":["qiab","qiab:h","qdibt0","qdibt1"],"Dlc":["qlnc","qdtct0","qdtct1","qsdwc","qldwc"],"Dic":["qiac","qiac:h","qdict0","qdict1"],"DSrc":["qsya","qsyea","qsyeas","qsyva","qsyva:h","qdeat0","qdeat1","qsyb","qsyeb","qsyebs","qsyvb","qsyvb:h","qdebt0","qdebt1","qsyc","qsyec","qsyecs","qsyvc","qsyvc:h","qdect0","qdect1","qsn","qsda","qsdea","qsdeas","qsdb","qsdeb","qsdebs","qsdc","qsdec","qsdecs"],"Dea":["qsya","qsyea","qsyeas","qsyva","qsyva:h","qdeat0","qdeat1","qsda","qsdea","qsdeas"],"Disa":["qisaa","qisaa:h","qdisat0","qdisat1"],"Deb":["qsyb","qsyeb","qsyebs","qsyvb","qsyvb:h","qdebt0","qdebt1","qsdb","qsdeb","qsdebs"],"Disb":["qisab","qisab:h","qdisbt0","qdisbt1"],"Dec":["qsyc","qsyec","qsyecs","qsyvc","qsyvc:h","qdect0","qdect1","qsdc","qsdec","qsdecs"],"Disc":["qisac","qisac:h","qdisct0","qdisct1"],"DLoad":["qlya","qlyza","qdzat0","qdzat1","qlyb","qlyzb","qdzbt0","qdzbt1","qlyc","qlyzc","qdzct0","qdzct1","qln2","qlda","qldza","qldb","qldzb","qldc","qldzc"],"Dza":["qlya","qlyza","qdzat0","qdzat1","qlda","qldza"],"Dzb":["qlyb","qlyzb","qdzbt0","qdzbt1","qldb","qldzb"],"Dzc":["qlyc","qlyzc","qdzct0","qdzct1","qldc","qldzc"],"Diab":["qipha","qipha:h","qdiabt0","qdiabt1"],"Dibc":["qiphb","qiphb:h","qdibct0","qdibct1"],"Dica":["qiphc","qiphc:h","qdicat0","qdicat1"],"Dvab":["qvab","qvab:h","qdvabt0","qdvabt1"],"Dvbc":["qvbc","qvbc:h","qdvbct0","qdvbct1"],"Dvca":["qvca","qvca:h","qdvcat0","qdvcat1"],"DPh":["qsya","qsyea","qlna","qlya","qlyza","qsda","qsdea","qsdwa","qlda","qldza","qldwa"]},"moves":{},"route":[]}},{"id":"t61s1x","scene":"t61s1x","kind":"u61s1two","lab":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","za":"6+j8 Ω","zb":"{Z}","zc":"{Z}","ta":"a","tb":"b","tc":"c","dea":"{E}_a","deb":"{E}_b","dec":"{E}_c","dza":"6+j8 Ω","dzb":"{Z}","dzc":"{Z}","dta":"a","dtb":"b","dtc":"c"},"viewbox":"-58 0 2213 813","band":{"want":"Δ につなぎ替えた電力","known":"線間電圧 $200\\,\\mathrm{V}$、1相 $6 + j8\\,\\Omega$、Y で $2.4\\,\\mathrm{kW}$","ans":"$7.2\\,\\mathrm{kW}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[23],"sents":[{"text":"求めるのは、Δ につなぎ替えた時の三相の電力です。","at":{"強調":1.0},"after":[],"emph":["DLoad"]}]},{"cap":null,"eqp":null,"vid":[23],"sents":[{"text":"Δ の1辺には $200\\,\\mathrm{V}$ が、そのままかかります。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Dza"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"1辺の電流は $\\dfrac{200}{10} = 20\\,\\mathrm{A}$ です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["Dza"]}]},{"cap":null,"eqp":null,"vid":[25],"sents":[{"text":"Y の $2.4\\,\\mathrm{kW}$ の3倍です。","at":{"道筋":0.0,"式":0.0,"答え":1.0,"強調":1.0},"after":["答え","強調"],"route":3,"eq":[{"cont":false,"items":[["P = 3 \\times 20^2 \\times 6 = 7200\\,\\mathrm{W}"]]}],"ans":true,"emph":["DLoad"]}]}],"groups":{"La":["lna","tat0","tat1","sdwa","ldwa"],"Ia":["iaa","iaa:h","iat0","iat1"],"Lb":["lnb","tbt0","tbt1","sdwb"],"Ib":["iab","iab:h","ibt0","ibt1"],"Lc":["lnc","tct0","tct1","sdwc","ldwc"],"Ic":["iac","iac:h","ict0","ict1"],"Src":["sya","syea","syeas","syva","syva:h","eat0","eat1","syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","syc","syec","syecs","syvc","syvc:h","ect0","ect1","sn","sda","sdea","sdeas","sdb","sdeb","sdebs","sdc","sdec","sdecs"],"Ea":["sya","syea","syeas","syva","syva:h","eat0","eat1","sda","sdea","sdeas"],"Isa":["isaa","isaa:h","isat0","isat1"],"Eb":["syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","sdb","sdeb","sdebs"],"Isb":["isab","isab:h","isbt0","isbt1"],"Ec":["syc","syec","syecs","syvc","syvc:h","ect0","ect1","sdc","sdec","sdecs"],"Isc":["isac","isac:h","isct0","isct1"],"Load":["lya","lyza","zat0","zat1","lyb","lyzb","zbt0","zbt1","lyc","lyzc","zct0","zct1","ln2","lda","ldza","ldb","ldzb","ldc","ldzc"],"Za":["lya","lyza","zat0","zat1","lda","ldza"],"Zb":["lyb","lyzb","zbt0","zbt1","ldb","ldzb"],"Zc":["lyc","lyzc","zct0","zct1","ldc","ldzc"],"Iab":["ipha","ipha:h","iabt0","iabt1"],"Ibc":["iphb","iphb:h","ibct0","ibct1"],"Ica":["iphc","iphc:h","icat0","icat1"],"Vab":["vab","vab:h","vabt0","vabt1"],"Vbc":["vbc","vbc:h","vbct0","vbct1"],"Vca":["vca","vca:h","vcat0","vcat1"],"Ph":["sya","syea","lna","lya","lyza","sda","sdea","sdwa","lda","ldza","ldwa"],"Dla":["qlna","qdtat0","qdtat1","qsdwa","qldwa"],"Dia":["qiaa","qiaa:h","qdiat0","qdiat1"],"Dlb":["qlnb","qdtbt0","qdtbt1","qsdwb"],"Dib":["qiab","qiab:h","qdibt0","qdibt1"],"Dlc":["qlnc","qdtct0","qdtct1","qsdwc","qldwc"],"Dic":["qiac","qiac:h","qdict0","qdict1"],"DSrc":["qsya","qsyea","qsyeas","qsyva","qsyva:h","qdeat0","qdeat1","qsyb","qsyeb","qsyebs","qsyvb","qsyvb:h","qdebt0","qdebt1","qsyc","qsyec","qsyecs","qsyvc","qsyvc:h","qdect0","qdect1","qsn","qsda","qsdea","qsdeas","qsdb","qsdeb","qsdebs","qsdc","qsdec","qsdecs"],"Dea":["qsya","qsyea","qsyeas","qsyva","qsyva:h","qdeat0","qdeat1","qsda","qsdea","qsdeas"],"Disa":["qisaa","qisaa:h","qdisat0","qdisat1"],"Deb":["qsyb","qsyeb","qsyebs","qsyvb","qsyvb:h","qdebt0","qdebt1","qsdb","qsdeb","qsdebs"],"Disb":["qisab","qisab:h","qdisbt0","qdisbt1"],"Dec":["qsyc","qsyec","qsyecs","qsyvc","qsyvc:h","qdect0","qdect1","qsdc","qsdec","qsdecs"],"Disc":["qisac","qisac:h","qdisct0","qdisct1"],"DLoad":["qlya","qlyza","qdzat0","qdzat1","qlyb","qlyzb","qdzbt0","qdzbt1","qlyc","qlyzc","qdzct0","qdzct1","qln2","qlda","qldza","qldb","qldzb","qldc","qldzc"],"Dza":["qlya","qlyza","qdzat0","qdzat1","qlda","qldza"],"Dzb":["qlyb","qlyzb","qdzbt0","qdzbt1","qldb","qldzb"],"Dzc":["qlyc","qlyzc","qdzct0","qdzct1","qldc","qldzc"],"Diab":["qipha","qipha:h","qdiabt0","qdiabt1"],"Dibc":["qiphb","qiphb:h","qdibct0","qdibct1"],"Dica":["qiphc","qiphc:h","qdicat0","qdicat1"],"Dvab":["qvab","qvab:h","qdvabt0","qdvabt1"],"Dvbc":["qvbc","qvbc:h","qdvbct0","qdvbct1"],"Dvca":["qvca","qvca:h","qdvcat0","qdvcat1"],"DPh":["qsya","qsyea","qlna","qlya","qlyza","qsda","qsdea","qsdwa","qlda","qldza","qldwa"]},"moves":{},"route":[]}},{"id":"t61s2e","scene":"t61s2e","kind":"u61s2rd","lab":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","za":"{Z}","rab":"{r}"},"viewbox":"167 166 1046 520","band":{"want":"2つの負荷の電流が等しい時の r","ans":"$\\dfrac{V}{\\sqrt{3}|Z|} = \\dfrac{V}{r}$ から $r = \\sqrt{3}|Z|$","full":"Y の1相には相電圧、Δ の1辺には線間電圧がかかる。2つの電流を式にして等しくすると r = √3|Z|。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[23],"sents":[{"text":"Y の1相には相電圧がかかります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Za"],"eq":[{"cont":false,"items":[["I_1 = \\dfrac{V}{\\sqrt{3}\\lvert Z \\rvert}"]]}]}]},{"cap":null,"eqp":null,"vid":[23],"sents":[{"text":"〖Δ の1辺には線間電圧〗がかかります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Rab"],"eq":[{"cont":false,"items":[["I_2 = \\dfrac{V}{r}"]]}]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"2つを等しくします。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"emph":["Rab","Za"],"eq":[{"cont":false,"items":[["r = \\sqrt{3}\\lvert Z \\rvert"]]}],"ans":true}]}],"groups":{"Src":["sya","syea","syeas","syva","syva:h","eat0","eat1","syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","syc","syec","syecs","syvc","syvc:h","ect0","ect1","sn"],"Ea":["sya","syea","syeas","syva","syva:h","eat0","eat1"],"Eb":["syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1"],"Ec":["syc","syec","syecs","syvc","syvc:h","ect0","ect1"],"La":["tat0","tat1","lna0","lna1"],"Lb":["tbt0","tbt1","lnb0","lnb1"],"Lc":["tct0","tct1","lnc0","lnc1"],"Ia":["iaa","iaa:h","iat0","iat1"],"Ib":["iab","iab:h","ibt0","ibt1"],"Ic":["iac","iac:h","ict0","ict1"],"Load":["xrab","w0rab","w1rab","rabt0","rabt1","xrbc","w0rbc","w1rbc","rbct0","rbct1","xrca","w0rca","w1rca","rcat0","rcat1","xza","zat0","zat1","yea","xzb","zbt0","zbt1","yeb","xzc","zct0","zct1","yec","neu","ndot","nnt0","nnt1"],"Rab":["xrab","rabt0","rabt1"],"Rbc":["xrbc","rbct0","rbct1"],"Rca":["xrca","rcat0","rcat1"],"Za":["xza","zat0","zat1"],"Zb":["xzb","zbt0","zbt1"],"Zc":["xzc","zct0","zct1"],"Ph":["sya","syea"]},"moves":{},"route":[]}},{"id":"t61s2x","scene":"t61s2x","kind":"u61s2rd","lab":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","za":"3+j4 Ω","rab":["{r}=?","{r}=8.66 Ω"]},"viewbox":"167 166 1046 520","band":{"want":"Δ の抵抗 $r$","known":"線間電圧 $200\\,\\mathrm{V}$、Y の1相 $3 + j4\\,\\Omega$","ans":"$r = 8.66\\,\\Omega$"},"narr":{"start":{"co":1,"rabv":0},"steps":[{"cap":null,"eqp":null,"vid":[23],"sents":[{"text":"求めるのは、Δ の抵抗 $r$ です。","at":{"強調":1.0},"after":[],"emph":["Rab"]}]},{"cap":null,"eqp":null,"vid":[23],"sents":[{"text":"","at":{"道筋":0.0,"強調":0.0,"式":0.0},"after":[],"route":1,"emph":["Za"],"eq":[{"cont":false,"items":[["I_1 = \\dfrac{200}{\\sqrt{3} \\times 5} = 23.1\\,\\mathrm{A}"]]}]}]},{"cap":null,"eqp":null,"vid":[23],"sents":[{"text":"Δ の1辺には $200\\,\\mathrm{V}$ がかかります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Rab"],"eq":[{"cont":false,"items":[["I_2 = \\dfrac{200}{r}"]]}]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"等しくします。","at":{"道筋":1.0,"式":1.0,"動き":1.0,"答え":1.0,"強調":1.0},"after":["動き","答え","強調"],"route":3,"eq":[{"cont":false,"items":[["r = \\dfrac{200}{23.1} = 8.66\\,\\Omega"]]}],"move":"r","ans":true,"emph":["Rab"]}]}],"groups":{"Src":["sya","syea","syeas","syva","syva:h","eat0","eat1","syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","syc","syec","syecs","syvc","syvc:h","ect0","ect1","sn"],"Ea":["sya","syea","syeas","syva","syva:h","eat0","eat1"],"Eb":["syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1"],"Ec":["syc","syec","syecs","syvc","syvc:h","ect0","ect1"],"La":["tat0","tat1","lna0","lna1"],"Lb":["tbt0","tbt1","lnb0","lnb1"],"Lc":["tct0","tct1","lnc0","lnc1"],"Ia":["iaa","iaa:h","iat0","iat1"],"Ib":["iab","iab:h","ibt0","ibt1"],"Ic":["iac","iac:h","ict0","ict1"],"Load":["xrab","w0rab","w1rab","rabt0","rabt1","xrbc","w0rbc","w1rbc","rbct0","rbct1","xrca","w0rca","w1rca","rcat0","rcat1","xza","zat0","zat1","yea","xzb","zbt0","zbt1","yeb","xzc","zct0","zct1","yec","neu","ndot","nnt0","nnt1"],"Rab":["xrab","rabt0","rabt1"],"Rbc":["xrbc","rbct0","rbct1"],"Rca":["xrca","rcat0","rcat1"],"Za":["xza","zat0","zat1"],"Zb":["xzb","zbt0","zbt1"],"Zc":["xzc","zct0","zct1"],"Ph":["sya","syea"]},"moves":{"r":{"to":{"rabv":1},"dur":0.4}},"route":[]}},{"id":"t61s3e","scene":"t61s3e","kind":"u61s3t2","lab":{"ta":"a","tb":"b","tc":"c","la":"{R}/2","lb":"{R}/2","lc":"{R}/2","rab":"{R}","rbc":"{R}","rca":"{R}"},"viewbox":"210 189 648 502","band":{"want":"端子 a・c に単相をつないだ時の R と、三相の電力","ans":"a−c 間は $\\dfrac{5R}{3}$。三相は Y に直して1相 $\\dfrac{5R}{6}$","full":"a−c 間＝R/2 ＋（R と 2R の並列）＋ R/2 = 5R/3。三相は Δ を Y に直して1相 R/2 + R/3 = 5R/6、相電圧で3倍。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"a−c の辺 $R$ と、a−b・b−c の2辺 $2R$ が並列です。〖線の $\\dfrac{R}{2}$ も2つ〗足します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Rca","Rab","Rbc","La","Lc","Lb"],"eq":[{"cont":false,"items":[["\\dfrac{R}{2} + \\dfrac{R \\times 2R}{R + 2R} + \\dfrac{R}{2} = \\dfrac{5R}{3}"]]}]}]},{"cap":null,"eqp":null,"vid":[4],"sents":[{"text":"単相の電力の式から $R$ を出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["La","Lb","Lc","Rab","Rbc","Rca"],"eq":[{"cont":false,"items":[["P = \\dfrac{V^2}{5R/3}"]]}]}]},{"cap":null,"eqp":null,"vid":[24,25],"sents":[{"text":"三相は Δ を Y に直します。1相は $\\dfrac{R}{2} + \\dfrac{R}{3}$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"emph":["Load","La","Lb","Lc"],"eq":[{"cont":false,"items":[["\\dfrac{R}{2} + \\dfrac{R}{3} = \\dfrac{5R}{6}"]]}],"ans":true}]}],"groups":{"La":["tat0","tat1","tma","xla","lat0","lat1","lna0","lna1"],"Lb":["tbt0","tbt1","tmb","xlb","lbt0","lbt1","lnb0","lnb1"],"Lc":["tct0","tct1","tmc","xlc","lct0","lct1","lnc0","lnc1"],"Load":["xrab","w0rab","w1rab","rabt0","rabt1","xrbc","w0rbc","w1rbc","rbct0","rbct1","xrca","w0rca","w1rca","rcat0","rcat1"],"Rab":["xrab","rabt0","rabt1"],"Rbc":["xrbc","rbct0","rbct1"],"Rca":["xrca","rcat0","rcat1"],"Ph":[]},"moves":{},"route":[]}},{"id":"t61s3x","scene":"t61s3x","kind":"u61s3t2","lab":{"ta":"a","tb":"b","tc":"c","la":"{R}/2","lb":"{R}/2","lc":"{R}/2","rab":["{R}=?","{R}=18 Ω"],"rbc":"{R}","rca":"{R}"},"viewbox":"210 189 648 502","band":{"want":"抵抗 $R$","known":"端子 a・c に $120\\,\\mathrm{V}$、電力 $480\\,\\mathrm{W}$","ans":"$R = 18\\,\\Omega$"},"narr":{"start":{"co":1,"rabv":0},"steps":[{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"求めるのは、抵抗 $R$ です。","at":{"強調":1.0},"after":[],"emph":["Rab","La","Lb","Lc","Rbc","Rca"]}]},{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"a−c 間は $\\dfrac{5R}{3}$ です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Rca","Rab","Rbc","La","Lc","Lb"]}]},{"cap":null,"eqp":null,"vid":[4],"sents":[{"text":"","at":{"道筋":0.0,"強調":0.0,"式":0.0,"動き":0.0,"答え":0.0},"after":["動き","答え","強調"],"route":2,"emph":["Rab","La","Lb","Lc","Rbc","Rca"],"eq":[{"cont":false,"items":[["480 = \\dfrac{120^2}{5R/3}"],["R = \\dfrac{3 \\times 120^2}{5 \\times 480} = 18\\,\\Omega"]]}],"move":"r","ans":true,"emphPre":["La","Lb","Lc","Rab","Rbc","Rca"]}]}],"groups":{"La":["tat0","tat1","tma","xla","lat0","lat1","lna0","lna1"],"Lb":["tbt0","tbt1","tmb","xlb","lbt0","lbt1","lnb0","lnb1"],"Lc":["tct0","tct1","tmc","xlc","lct0","lct1","lnc0","lnc1"],"Load":["xrab","w0rab","w1rab","rabt0","rabt1","xrbc","w0rbc","w1rbc","rbct0","rbct1","xrca","w0rca","w1rca","rcat0","rcat1"],"Rab":["xrab","rabt0","rabt1"],"Rbc":["xrbc","rbct0","rbct1"],"Rca":["xrca","rcat0","rcat1"],"Ph":[]},"moves":{"r":{"to":{"rabv":1},"dur":0.4}},"route":[]}},{"id":"t61s4e","scene":"t61s4e","kind":"u61s4dy","lab":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","za":"{Z}","zb":"{Z}","zc":"{Z}","ta":"a","tb":"b","tc":"c","ia":"{I}_1"},"viewbox":"70 97 1042 667","band":{"want":"Δ の電源の線電流（大きさと角）","ans":"Y に直して $\\dfrac{E}{\\sqrt{3}} \\angle -30^\\circ$ を $Z$ で割る","full":"Δ の電源を Y に直すと ÷√3・30° 遅れ。それを Z で割ると、大きさは |Z| で割り、角は Z の角を引く。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"Δ の電源を Y に直すと、〖大きさは $\\dfrac{1}{\\sqrt{3}}$、角は $30^\\circ$ 遅れ〗ます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Ea"],"eq":[{"cont":false,"items":[["\\dfrac{E}{\\sqrt{3}} \\angle -30^\\circ"]]}]}]},{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"$Z$ で割ると、大きさは $|Z|$ で割り、角は $Z$ の角を引きます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Za","Ia","Zb","Zc"],"eq":[{"cont":false,"items":[["I_1 = \\dfrac{E}{\\sqrt{3}\\lvert Z \\rvert} \\angle (-30^\\circ - \\theta)"]]}]}]},{"cap":null,"eqp":null,"vid":[23],"sents":[{"text":"Δ の電源の中の電流は、線電流の $\\dfrac{1}{\\sqrt{3}}$ で $30^\\circ$ 進みます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["Src","Ia"],"eq":[{"cont":false,"items":[["I_{ab} = \\dfrac{I_1}{\\sqrt{3}} \\angle (+30^\\circ)"]]}],"ans":true,"emphPre":["Src"]}]}],"groups":{"La":["lna","tat0","tat1","sdwa","ldwa"],"Ia":["iaa","iaa:h","iat0","iat1"],"Lb":["lnb","tbt0","tbt1","sdwb"],"Ib":["iab","iab:h","ibt0","ibt1"],"Lc":["lnc","tct0","tct1","sdwc","ldwc"],"Ic":["iac","iac:h","ict0","ict1"],"Src":["sya","syea","syeas","syva","syva:h","eat0","eat1","syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","syc","syec","syecs","syvc","syvc:h","ect0","ect1","sn","sda","sdea","sdeas","sdb","sdeb","sdebs","sdc","sdec","sdecs"],"Ea":["sya","syea","syeas","syva","syva:h","eat0","eat1","sda","sdea","sdeas"],"Isa":["isaa","isaa:h","isat0","isat1"],"Eb":["syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","sdb","sdeb","sdebs"],"Isb":["isab","isab:h","isbt0","isbt1"],"Ec":["syc","syec","syecs","syvc","syvc:h","ect0","ect1","sdc","sdec","sdecs"],"Isc":["isac","isac:h","isct0","isct1"],"Load":["lya","lyza","zat0","zat1","lyb","lyzb","zbt0","zbt1","lyc","lyzc","zct0","zct1","ln2","lda","ldza","ldb","ldzb","ldc","ldzc"],"Za":["lya","lyza","zat0","zat1","lda","ldza"],"Zb":["lyb","lyzb","zbt0","zbt1","ldb","ldzb"],"Zc":["lyc","lyzc","zct0","zct1","ldc","ldzc"],"Iab":["ipha","ipha:h","iabt0","iabt1"],"Ibc":["iphb","iphb:h","ibct0","ibct1"],"Ica":["iphc","iphc:h","icat0","icat1"],"Vab":["vab","vab:h","vabt0","vabt1"],"Vbc":["vbc","vbc:h","vbct0","vbct1"],"Vca":["vca","vca:h","vcat0","vcat1"],"Ph":["sya","syea","lna","lya","lyza","sda","sdea","sdwa","lda","ldza","ldwa"]},"moves":{},"route":[]}},{"id":"t61s4x","scene":"t61s4x","kind":"u61s4dy","lab":{"ea":"{E}_a=100∠0° V","eb":"{E}_b","ec":"{E}_c","za":"5√3+j5 Ω","zb":"{Z}","zc":"{Z}","ta":"a","tb":"b","tc":"c","ia":["{I}_1=?","{I}_1=5.77∠−60° A"]},"viewbox":"70 97 1042 667","band":{"want":"線電流 $I_1$","known":"$E_a = 100 \\angle 0^\\circ\\,\\mathrm{V}$（Δ）、$Z = 5\\sqrt{3} + j5\\,\\Omega$","ans":"$I_1 = 5.77 \\angle -60^\\circ\\,\\mathrm{A}$"},"narr":{"start":{"co":1,"iav":0},"steps":[{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"求めるのは、線電流 $I_1$ です。","at":{"強調":1.0},"after":[],"emph":["Ia"]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"","at":{"道筋":0.0,"強調":0.0,"式":0.0},"after":[],"route":1,"emph":["Ea"],"eq":[{"cont":false,"items":[["\\dfrac{100}{\\sqrt{3}} \\angle -30^\\circ = 57.7 \\angle -30^\\circ\\,\\mathrm{V}"]]}]}]},{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"$Z = 10 \\angle 30^\\circ$ です。大きさは割り、角は引きます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":2,"emph":["Ia","Zb","Zc"],"eq":[{"cont":false,"items":[["I_1 = \\dfrac{57.7}{10} \\angle (-30^\\circ - 30^\\circ)"],["= 5.77 \\angle -60^\\circ\\,\\mathrm{A}"]]}],"move":"i","ans":true,"emphPre":["Za","Zb","Zc","Ia"]}]}],"groups":{"La":["lna","tat0","tat1","sdwa","ldwa"],"Ia":["iaa","iaa:h","iat0","iat1"],"Lb":["lnb","tbt0","tbt1","sdwb"],"Ib":["iab","iab:h","ibt0","ibt1"],"Lc":["lnc","tct0","tct1","sdwc","ldwc"],"Ic":["iac","iac:h","ict0","ict1"],"Src":["sya","syea","syeas","syva","syva:h","eat0","eat1","syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","syc","syec","syecs","syvc","syvc:h","ect0","ect1","sn","sda","sdea","sdeas","sdb","sdeb","sdebs","sdc","sdec","sdecs"],"Ea":["sya","syea","syeas","syva","syva:h","eat0","eat1","sda","sdea","sdeas"],"Isa":["isaa","isaa:h","isat0","isat1"],"Eb":["syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","sdb","sdeb","sdebs"],"Isb":["isab","isab:h","isbt0","isbt1"],"Ec":["syc","syec","syecs","syvc","syvc:h","ect0","ect1","sdc","sdec","sdecs"],"Isc":["isac","isac:h","isct0","isct1"],"Load":["lya","lyza","zat0","zat1","lyb","lyzb","zbt0","zbt1","lyc","lyzc","zct0","zct1","ln2","lda","ldza","ldb","ldzb","ldc","ldzc"],"Za":["lya","lyza","zat0","zat1","lda","ldza"],"Zb":["lyb","lyzb","zbt0","zbt1","ldb","ldzb"],"Zc":["lyc","lyzc","zct0","zct1","ldc","ldzc"],"Iab":["ipha","ipha:h","iabt0","iabt1"],"Ibc":["iphb","iphb:h","ibct0","ibct1"],"Ica":["iphc","iphc:h","icat0","icat1"],"Vab":["vab","vab:h","vabt0","vabt1"],"Vbc":["vbc","vbc:h","vbct0","vbct1"],"Vca":["vca","vca:h","vcat0","vcat1"],"Ph":["sya","syea","lna","lya","lyza","sda","sdea","sdwa","lda","ldza","ldwa"]},"moves":{"i":{"to":{"iav":1},"dur":0.4}},"route":[]}},{"id":"t61s5e","scene":"t61s5e","kind":"u61s5ab","lab":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","r":"{R}","i":"{I}"},"viewbox":"230 141 498 471","band":{"want":"2つの電源をつないだ抵抗の電流","ans":"$E_a - E_b$ の大きさは $\\sqrt{3}E$。$I = \\dfrac{\\sqrt{3}E}{R}$","full":"矢印の向きで足し引きしたベクトルの和が抵抗にかかる。E_a − E_b は線間電圧と同じで √3E。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[23],"sents":[{"text":"$E_a$ は上向き、$E_b$ は下向きです。抵抗にかかるのは $E_a - E_b$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Ea","Eb"],"eq":[{"cont":false,"items":[["V = E_a - E_b"]]}]}]},{"cap":null,"eqp":null,"vid":[23,26],"sents":[{"text":"〖大きさをそのまま足し引きしません〗。ベクトルの引き算で $\\sqrt{3}E$ です（線間電圧と同じ）。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Ea","Eb"],"eq":[{"cont":false,"items":[["\\lvert E_a - E_b \\rvert = \\sqrt{3}E"]]}]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"","at":{"道筋":0.0,"強調":0.0,"式":0.0,"答え":0.0},"after":["答え"],"route":3,"emph":["R","I"],"eq":[{"cont":false,"items":[["I = \\dfrac{\\sqrt{3}E}{R}"]]}],"ans":true}]}],"groups":{"Ea":["seea","seeas","saea","saea:h","eat0","eat1"],"Eb":["seeb","seebs","saeb","saeb:h","ebt0","ebt1"],"R":["xr","rt0","rt1"],"I":["ai","ai:h","it0","it1"]},"moves":{},"route":[]}},{"id":"t61s5x","scene":"t61s5x","kind":"u61s5ab","lab":{"ea":"{E}_a=100 V","eb":"{E}_b=100 V","ec":"{E}_c","r":"{R}=10 Ω","i":["{I}=?","{I}=17.3 A"]},"viewbox":"230 141 498 471","band":{"want":"抵抗の電流 $I$","known":"大きさ $100\\,\\mathrm{V}$ で $120^\\circ$ ずつ遅れる、$R = 10\\,\\Omega$","ans":"$I = 17.3\\,\\mathrm{A}$"},"narr":{"start":{"co":1,"iv":0},"steps":[{"cap":null,"eqp":null,"vid":[23],"sents":[{"text":"求めるのは、抵抗の電流です。","at":{"強調":1.0},"after":[],"emph":["I"]}]},{"cap":null,"eqp":null,"vid":[23],"sents":[{"text":"抵抗には $E_a - E_b$ がかかります。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Ea","Eb"]}]},{"cap":null,"eqp":null,"vid":[23],"sents":[{"text":"","at":{"道筋":0.0,"強調":0.0,"式":0.0},"after":[],"route":2,"emph":["Ea","Eb"],"eq":[{"cont":false,"items":[["\\lvert E_a - E_b \\rvert = 100\\sqrt{3} = 173\\,\\mathrm{V}"]]}]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"","at":{"道筋":0.0,"式":0.0,"動き":0.0,"答え":0.0,"強調":0.0},"after":["動き","答え","強調"],"route":3,"eq":[{"cont":false,"items":[["I = \\dfrac{173}{10} = 17.3\\,\\mathrm{A}"]]}],"move":"i","ans":true,"emph":["I"]}]}],"groups":{"Ea":["seea","seeas","saea","saea:h","eat0","eat1"],"Eb":["seeb","seebs","saeb","saeb:h","ebt0","ebt1"],"R":["xr","rt0","rt1"],"I":["ai","ai:h","it0","it1"]},"moves":{"i":{"to":{"iv":1},"dur":0.4}},"route":[]}},{"id":"t61s6e","scene":"t61s6e","kind":"u61s6v","lab":{"ea":"{e}_a","eb":"{e}_b","ta":"a","tb":"b","tc":"c","ia":"{I}","ra":"{R}","la":"{X}"},"viewbox":"207 141 716 545","band":{"want":"V 結線の電源の三相の電力","ans":"最大値 → 実効値（÷√2）→ 相電圧（÷√3）→ 電流 → $3I^2R$","full":"V 結線でも線間電圧は対称三相。式の最大値を √2 で割り、√3 で割って相電圧。|Z| で割って電流、I²R を3倍。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[26],"sents":[{"text":"式の最大値を $\\sqrt{2}$ で割ると、線間電圧の実効値です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Src"],"eq":[{"cont":false,"items":[["V = \\dfrac{V_m}{\\sqrt{2}}"]]}]}]},{"cap":null,"eqp":null,"vid":[23],"sents":[{"text":"〖V 結線でも線間電圧は対称三相〗です。$\\sqrt{3}$ で割って Y の負荷の相電圧です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Load"],"eq":[{"cont":false,"items":[["E = \\dfrac{V}{\\sqrt{3}}"]]}]}]},{"cap":null,"eqp":null,"vid":[25],"sents":[{"text":"$|Z|$ で割って電流、$I^2R$ を3倍します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"emph":["Ra","La","Ia"],"eq":[{"cont":false,"items":[["P = 3I^2R"]]}],"ans":true}]}],"groups":{"Src":["sda","sdea","sdeas","eat0","eat1","sdb","sdeb","sdebs","ebt0","ebt1"],"Ea":["sda","sdea","sdeas","eat0","eat1"],"Eb":["sdb","sdeb","sdebs","ebt0","ebt1"],"La":["sdwa","tat0","tat1","xla","lat0","lat1","lna0","lna1","lna2"],"Lb":["sdwb","tbt0","tbt1","xlb","lbt0","lbt1","lnb0","lnb1","lnb2"],"Lc":["sdwc","tct0","tct1","xlc","lct0","lct1","lnc0","lnc1","lnc2"],"Ia":["iaa","iaa:h","iat0","iat1"],"Ib":["iab","iab:h","ibt0","ibt1"],"Ic":["iac","iac:h","ict0","ict1"],"Load":["xra","rat0","rat1","xla","lat0","lat1","yea","xrb","rbt0","rbt1","xlb","lbt0","lbt1","yeb","xrc","rct0","rct1","xlc","lct0","lct1","yec","neu","ndot","nnt0","nnt1"],"Ra":["xra","rat0","rat1"],"Rb":["xrb","rbt0","rbt1"],"Rc":["xrc","rct0","rct1"],"Ph":["sda","sdea"]},"moves":{},"route":[]}},{"id":"t61s6x","scene":"t61s6x","kind":"u61s6v","lab":{"ea":"{e}_a=100√6 sin(100πt) V","eb":"{e}_b","ta":"a","tb":"b","tc":"c","ia":"{I}","ra":"8 Ω","la":"6 Ω"},"viewbox":"207 141 716 545","band":{"want":"三相の電力 $P$","known":"$e_a = 100\\sqrt{6}\\sin(100\\pi t)\\,\\mathrm{V}$、1相 $8\\,\\Omega$ と $6\\,\\Omega$","ans":"$P = 2.4\\,\\mathrm{kW}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[26],"sents":[{"text":"求めるのは、三相の電力です。","at":{"強調":1.0},"after":[],"emph":["Load"]}]},{"cap":null,"eqp":null,"vid":[26],"sents":[{"text":"","at":{"道筋":0.0,"強調":0.0,"式":0.0},"after":[],"route":1,"emph":["Src"],"eq":[{"cont":false,"items":[["V = \\dfrac{100\\sqrt{6}}{\\sqrt{2}} = 100\\sqrt{3}\\,\\mathrm{V}"]]}]}]},{"cap":null,"eqp":null,"vid":[23],"sents":[{"text":"","at":{"道筋":0.0,"式":0.0},"after":[],"route":2,"eq":[{"cont":false,"items":[["E = \\dfrac{100\\sqrt{3}}{\\sqrt{3}} = 100\\,\\mathrm{V}"]]}]}]},{"cap":null,"eqp":null,"vid":[25],"sents":[{"text":"$|Z| = 10\\,\\Omega$、電流は $10\\,\\mathrm{A}$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"emph":["Ra","La","Ia"],"eq":[{"cont":false,"items":[["P = 3 \\times 10^2 \\times 8 = 2400\\,\\mathrm{W}"]]}],"ans":true}]}],"groups":{"Src":["sda","sdea","sdeas","eat0","eat1","sdb","sdeb","sdebs","ebt0","ebt1"],"Ea":["sda","sdea","sdeas","eat0","eat1"],"Eb":["sdb","sdeb","sdebs","ebt0","ebt1"],"La":["sdwa","tat0","tat1","xla","lat0","lat1","lna0","lna1","lna2"],"Lb":["sdwb","tbt0","tbt1","xlb","lbt0","lbt1","lnb0","lnb1","lnb2"],"Lc":["sdwc","tct0","tct1","xlc","lct0","lct1","lnc0","lnc1","lnc2"],"Ia":["iaa","iaa:h","iat0","iat1"],"Ib":["iab","iab:h","ibt0","ibt1"],"Ic":["iac","iac:h","ict0","ict1"],"Load":["xra","rat0","rat1","xla","lat0","lat1","yea","xrb","rbt0","rbt1","xlb","lbt0","lbt1","yeb","xrc","rct0","rct1","xlc","lct0","lct1","yec","neu","ndot","nnt0","nnt1"],"Ra":["xra","rat0","rat1"],"Rb":["xrb","rbt0","rbt1"],"Rc":["xrc","rct0","rct1"],"Ph":["sda","sdea"]},"moves":{},"route":[]}},{"id":"t61s7e","scene":"t61s7e","kind":"u61s7cd","lab":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","sw":"S","cab":"{C}","ra":"{R}","la":"{L}"},"viewbox":"167 142 1226 590","band":{"want":"力率を1にする Δ のコンデンサ C の式","ans":"$C = \\dfrac{L}{3(R^2 + \\omega^2L^2)}$","full":"Δ の C は Y に直すと 3C。1相で、負荷の電流の遅れの分とコンデンサの電流を等しくすると力率1。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"〖Δ のコンデンサ $C$ は、Y に直すと $3C$〗です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Cab"],"eq":[{"cont":false,"items":[["3C"]]}]}]},{"cap":null,"eqp":null,"vid":[19,20],"sents":[{"text":"負荷の1相の電流のうち、遅れの分は $\\dfrac{\\omega L}{R^2 + \\omega^2L^2}E$ です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["Ra","La"]}]},{"cap":null,"eqp":null,"vid":[20,21],"sents":[{"text":"コンデンサの電流 $\\omega \\cdot 3C \\cdot E$ と等しくします。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["Cab","La","Ra"],"eq":[{"cont":false,"items":[["C = \\dfrac{L}{3(R^2 + \\omega^2L^2)}"]]}],"ans":true,"emphPre":["Cab"]}]}],"groups":{"Src":["sya","syea","syeas","syva","syva:h","eat0","eat1","syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","syc","syec","syecs","syvc","syvc:h","ect0","ect1","sn"],"Ea":["sya","syea","syeas","syva","syva:h","eat0","eat1"],"Eb":["syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1"],"Ec":["syc","syec","syecs","syvc","syvc:h","ect0","ect1"],"La":["tat0","tat1","xla","lat0","lat1","lna0","lna1","lna2"],"Lb":["tbt0","tbt1","xlb","lbt0","lbt1","lnb0","lnb1","lnb2"],"Lc":["tct0","tct1","xlc","lct0","lct1","lnc0","lnc1","lnc2"],"Ia":["iaa","iaa:h","iat0","iat1"],"Ib":["iab","iab:h","ibt0","ibt1"],"Ic":["iac","iac:h","ict0","ict1"],"Sw":["swl","swt0","swt1"],"Load":["xcab","xcabq","w0cab","w1cab","cabt0","cabt1","xcbc","xcbcq","w0cbc","w1cbc","cbct0","cbct1","xcca","xccaq","w0cca","w1cca","ccat0","ccat1","xra","rat0","rat1","xla","lat0","lat1","yea","xrb","rbt0","rbt1","xlb","lbt0","lbt1","yeb","xrc","rct0","rct1","xlc","lct0","lct1","yec","neu","ndot","nnt0","nnt1"],"Cab":["xcab","xcabq","cabt0","cabt1"],"Cbc":["xcbc","xcbcq","cbct0","cbct1"],"Cca":["xcca","xccaq","ccat0","ccat1"],"Ra":["xra","rat0","rat1"],"Rb":["xrb","rbt0","rbt1"],"Rc":["xrc","rct0","rct1"],"Ph":["sya","syea"]},"moves":{},"route":[]}},{"id":"t61s7x","scene":"t61s7x","kind":"u61s7cd","lab":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","sw":"S","cab":["{C}=?","{C}=170 μF"],"ra":"3 Ω","la":"4 Ω"},"viewbox":"167 142 1226 590","band":{"want":"コンデンサ1つの静電容量 $C$","known":"1相 $R = 3\\,\\Omega$・$\\omega L = 4\\,\\Omega$、$50\\,\\mathrm{Hz}$","ans":"$C = 170\\,\\mu\\mathrm{F}$"},"narr":{"start":{"co":1,"cabv":0},"steps":[{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"求めるのは、Δ のコンデンサ1つの $C$ です。","at":{"強調":1.0},"after":[],"emph":["Cab"]}]},{"cap":null,"eqp":null,"vid":[24],"sents":[{"text":"Y に直すと $3C$ です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Cab"]}]},{"cap":null,"eqp":null,"vid":[19,20],"sents":[{"text":"遅れの分は $\\dfrac{4}{3^2 + 4^2} = 0.16$（$E$ あたり）です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["Ra","La"]}]},{"cap":null,"eqp":null,"vid":[20,21],"sents":[{"text":"$\\omega \\cdot 3C = 0.16$、$\\omega = 100\\pi$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":3,"emph":["Cab"],"eq":[{"cont":false,"items":[["C = \\dfrac{0.16}{3 \\times 100\\pi} = 170\\,\\mu\\mathrm{F}"]]}],"move":"c","ans":true,"emphPre":["Cab"]}]}],"groups":{"Src":["sya","syea","syeas","syva","syva:h","eat0","eat1","syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","syc","syec","syecs","syvc","syvc:h","ect0","ect1","sn"],"Ea":["sya","syea","syeas","syva","syva:h","eat0","eat1"],"Eb":["syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1"],"Ec":["syc","syec","syecs","syvc","syvc:h","ect0","ect1"],"La":["tat0","tat1","xla","lat0","lat1","lna0","lna1","lna2"],"Lb":["tbt0","tbt1","xlb","lbt0","lbt1","lnb0","lnb1","lnb2"],"Lc":["tct0","tct1","xlc","lct0","lct1","lnc0","lnc1","lnc2"],"Ia":["iaa","iaa:h","iat0","iat1"],"Ib":["iab","iab:h","ibt0","ibt1"],"Ic":["iac","iac:h","ict0","ict1"],"Sw":["swl","swt0","swt1"],"Load":["xcab","xcabq","w0cab","w1cab","cabt0","cabt1","xcbc","xcbcq","w0cbc","w1cbc","cbct0","cbct1","xcca","xccaq","w0cca","w1cca","ccat0","ccat1","xra","rat0","rat1","xla","lat0","lat1","yea","xrb","rbt0","rbt1","xlb","lbt0","lbt1","yeb","xrc","rct0","rct1","xlc","lct0","lct1","yec","neu","ndot","nnt0","nnt1"],"Cab":["xcab","xcabq","cabt0","cabt1"],"Cbc":["xcbc","xcbcq","cbct0","cbct1"],"Cca":["xcca","xccaq","ccat0","ccat1"],"Ra":["xra","rat0","rat1"],"Rb":["xrb","rbt0","rbt1"],"Rc":["xrc","rct0","rct1"],"Ph":["sya","syea"]},"moves":{"c":{"to":{"cabv":1},"dur":0.4}},"route":[]}},{"id":"t61s8e","scene":"t61s8e","kind":"u61s8t2","lab":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","xa":"{X}","xb":"{X}","xc":"{X}","ra":"{R}","rab":"{r}_ab","rbc":"{r}_bc","rca":"{r}_ca"},"viewbox":"167 170 1101 511","band":{"want":"線電流を等しくする a の線の R","ans":"Δ を Y に直し、a と b の差を R にする","full":"Y の1つ＝その点につながる2辺の積 ÷ 3辺の和。b−c だけ大きいと a が小さい。差の分を a の線に足す。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[8],"sents":[{"text":"〖Y の1つは、その点につながる2辺の積を3辺の和で割ります〗。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Rab","Rca"],"eq":[{"cont":false,"items":[["R_a = \\dfrac{r_{ab}r_{ca}}{r_{ab} + r_{bc} + r_{ca}}"]]}]}]},{"cap":null,"eqp":null,"vid":[8],"sents":[{"text":"b も同じです。b−c の辺が大きいと、$R_b$ と $R_c$ が大きくなります。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["Rab","Rbc"],"eq":[{"cont":false,"items":[["R_b = \\dfrac{r_{ab}r_{bc}}{r_{ab} + r_{bc} + r_{ca}}"]]}]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"線の $X$ は同じなので、a の線に差の分の $R$ を足すと、1相の $Z$ がそろって線電流が等しくなります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["Ra","Xa","Xb","Xc"],"eq":[{"cont":false,"items":[["R = R_b - R_a"]]}],"ans":true}]}],"groups":{"Src":["sya","syea","syeas","syva","syva:h","eat0","eat1","syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","syc","syec","syecs","syvc","syvc:h","ect0","ect1","sn"],"Ea":["sya","syea","syeas","syva","syva:h","eat0","eat1"],"Eb":["syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1"],"Ec":["syc","syec","syecs","syvc","syvc:h","ect0","ect1"],"La":["tat0","tat1","xxa","xat0","xat1","xra","rat0","rat1","lna0","lna1","lna2"],"Lb":["tbt0","tbt1","xxb","xbt0","xbt1","lnb0","lnb1"],"Lc":["tct0","tct1","xxc","xct0","xct1","lnc0","lnc1"],"Ia":["iaa","iaa:h","iat0","iat1"],"Ib":["iab","iab:h","ibt0","ibt1"],"Ic":["iac","iac:h","ict0","ict1"],"Xa":["xxa","xat0","xat1"],"Ra":["xra","rat0","rat1"],"Xb":["xxb","xbt0","xbt1"],"Xc":["xxc","xct0","xct1"],"Load":["xrab","w0rab","w1rab","rabt0","rabt1","xrbc","w0rbc","w1rbc","rbct0","rbct1","xrca","w0rca","w1rca","rcat0","rcat1"],"Rab":["xrab","rabt0","rabt1"],"Rbc":["xrbc","rbct0","rbct1"],"Rca":["xrca","rcat0","rcat1"],"Ph":["sya","syea"]},"moves":{},"route":[]}},{"id":"t61s8x","scene":"t61s8x","kind":"u61s8t2","lab":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","xa":"{X}","xb":"{X}","xc":"{X}","ra":["{R}=?","{R}=12 Ω"],"rab":"30 Ω","rbc":"90 Ω","rca":"30 Ω"},"viewbox":"167 170 1101 511","band":{"want":"a の線の $R$","known":"Δ の辺 $30\\,\\Omega$・$90\\,\\Omega$（b−c）・$30\\,\\Omega$","ans":"$R = 12\\,\\Omega$"},"narr":{"start":{"co":1,"rav":0},"steps":[{"cap":null,"eqp":null,"vid":[8],"sents":[{"text":"求めるのは、a の線の $R$ です。","at":{"強調":1.0},"after":[],"emph":["Ra"]}]},{"cap":null,"eqp":null,"vid":[8],"sents":[{"text":"3辺の和は $150\\,\\Omega$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Load"],"eq":[{"cont":false,"items":[["R_a = \\dfrac{30 \\times 30}{150} = 6\\,\\Omega"],["R_b = R_c = \\dfrac{30 \\times 90}{150} = 18\\,\\Omega"]]}]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"","at":{"道筋":0.0,"式":0.0,"動き":0.0,"答え":0.0,"強調":0.0},"after":["動き","答え","強調"],"route":2,"eq":[{"cont":false,"items":[["R = 18 - 6 = 12\\,\\Omega"]]}],"move":"r","ans":true,"emph":["Ra"]}]}],"groups":{"Src":["sya","syea","syeas","syva","syva:h","eat0","eat1","syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","syc","syec","syecs","syvc","syvc:h","ect0","ect1","sn"],"Ea":["sya","syea","syeas","syva","syva:h","eat0","eat1"],"Eb":["syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1"],"Ec":["syc","syec","syecs","syvc","syvc:h","ect0","ect1"],"La":["tat0","tat1","xxa","xat0","xat1","xra","rat0","rat1","lna0","lna1","lna2"],"Lb":["tbt0","tbt1","xxb","xbt0","xbt1","lnb0","lnb1"],"Lc":["tct0","tct1","xxc","xct0","xct1","lnc0","lnc1"],"Ia":["iaa","iaa:h","iat0","iat1"],"Ib":["iab","iab:h","ibt0","ibt1"],"Ic":["iac","iac:h","ict0","ict1"],"Xa":["xxa","xat0","xat1"],"Ra":["xra","rat0","rat1"],"Xb":["xxb","xbt0","xbt1"],"Xc":["xxc","xct0","xct1"],"Load":["xrab","w0rab","w1rab","rabt0","rabt1","xrbc","w0rbc","w1rbc","rbct0","rbct1","xrca","w0rca","w1rca","rcat0","rcat1"],"Rab":["xrab","rabt0","rabt1"],"Rbc":["xrbc","rbct0","rbct1"],"Rca":["xrca","rcat0","rcat1"],"Ph":["sya","syea"]},"moves":{"r":{"to":{"rav":1},"dur":0.4}},"route":[]}},{"id":"t61s9e","scene":"t61s9e","kind":"u61s9x","lab":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","la":"{r}","lb":"{r}","lc":"{r}","rab":"{r}","rbc":"{r}","rca":"{r}"},"viewbox":"167 175 941 511","band":{"want":"b の線が切れた時の、Δ の a−b の辺の電流","ans":"a−c 間 $\\dfrac{8r}{3}$ の単相。a−b の辺は全体の $\\dfrac{1}{3}$。断線の前の 0.5 倍","full":"切れた線には電流が流れない。a→c の1つの回路（合成 8r/3）。a−b の辺には全体の 1/3。断線の前（1相 4r/3）と比べると 0.5 倍。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"〖切れた線には電流が流れません〗。a から c への1つの回路です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["La","Lc","Load"],"eq":[{"cont":false,"items":[["r + \\dfrac{r \\times 2r}{r + 2r} + r = \\dfrac{8r}{3}"]]}]}]},{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"Δ では、c−a の辺 $r$ と、a−b・b−c の2辺 $2r$ が並列です。a−b の辺には全体の $\\dfrac{1}{3}$ が流れます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Rab","Rbc","Rca"],"eq":[{"cont":false,"items":[["I_{ab} = \\dfrac{V}{8r/3} \\times \\dfrac{1}{3} = \\dfrac{V}{8r}"]]}]}]},{"cap":null,"eqp":null,"vid":[24,23],"sents":[{"text":"断線の前は Y に直して1相 $\\dfrac{4r}{3}$、Δ の辺の電流は $\\dfrac{V}{4r}$ です。","at":{"道筋":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"eq":[{"cont":false,"items":[["\\dfrac{V/8r}{V/4r} = 0.5"]]}],"ans":true}]}],"groups":{"Src":["sya","syea","syeas","syva","syva:h","eat0","eat1","syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","syc","syec","syecs","syvc","syvc:h","ect0","ect1","sn"],"Ea":["sya","syea","syeas","syva","syva:h","eat0","eat1"],"Eb":["syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1"],"Ec":["syc","syec","syecs","syvc","syvc:h","ect0","ect1"],"La":["tat0","tat1","xla","lat0","lat1","lna0","lna1"],"Lb":["tbt0","tbt1","xlb","lbt0","lbt1","lnb0","lnb1","lnb2"],"Lc":["tct0","tct1","xlc","lct0","lct1","lnc0","lnc1"],"Cut":["xx1","xx2"],"Load":["xrab","w0rab","w1rab","rabt0","rabt1","xrbc","w0rbc","w1rbc","rbct0","rbct1","xrca","w0rca","w1rca","rcat0","rcat1"],"Rab":["xrab","rabt0","rabt1"],"Rbc":["xrbc","rbct0","rbct1"],"Rca":["xrca","rcat0","rcat1"],"Ph":["sya","syea"]},"moves":{},"route":[]}},{"id":"t61s9x","scene":"t61s9x","kind":"u61s9x","lab":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","la":"2 Ω","lb":"2 Ω","lc":"2 Ω","rab":"2 Ω","rbc":"2 Ω","rca":"2 Ω"},"viewbox":"167 175 941 511","band":{"want":"断線の後の a−b の辺の電流","known":"線間電圧 $200\\,\\mathrm{V}$、$r = 2\\,\\Omega$、b の線が断線","ans":"$12.5\\,\\mathrm{A}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"求めるのは、断線の後の a−b の辺の電流です。","at":{"強調":1.0},"after":[],"emph":["Rab"]}]},{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"a−c 間は $\\dfrac{8 \\times 2}{3} = \\dfrac{16}{3}\\,\\Omega$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["La","Lc","Load"],"eq":[{"cont":false,"items":[["I = \\dfrac{200}{16/3} = 37.5\\,\\mathrm{A}"]]}]}]},{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"a−b の辺には $\\dfrac{1}{3}$ が流れます。","at":{"道筋":1.0,"式":1.0,"答え":1.0,"強調":1.0},"after":["答え","強調"],"route":2,"eq":[{"cont":false,"items":[["I_{ab} = \\dfrac{37.5}{3} = 12.5\\,\\mathrm{A}"]]}],"ans":true,"emph":["Rab"]}]}],"groups":{"Src":["sya","syea","syeas","syva","syva:h","eat0","eat1","syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1","syc","syec","syecs","syvc","syvc:h","ect0","ect1","sn"],"Ea":["sya","syea","syeas","syva","syva:h","eat0","eat1"],"Eb":["syb","syeb","syebs","syvb","syvb:h","ebt0","ebt1"],"Ec":["syc","syec","syecs","syvc","syvc:h","ect0","ect1"],"La":["tat0","tat1","xla","lat0","lat1","lna0","lna1"],"Lb":["tbt0","tbt1","xlb","lbt0","lbt1","lnb0","lnb1","lnb2"],"Lc":["tct0","tct1","xlc","lct0","lct1","lnc0","lnc1"],"Cut":["xx1","xx2"],"Load":["xrab","w0rab","w1rab","rabt0","rabt1","xrbc","w0rbc","w1rbc","rbct0","rbct1","xrca","w0rca","w1rca","rcat0","rcat1"],"Rab":["xrab","rabt0","rabt1"],"Rbc":["xrbc","rbct0","rbct1"],"Rca":["xrca","rcat0","rcat1"],"Ph":["sya","syea"]},"moves":{},"route":[]}}],"secs":[{"ex":{"text":"1相が $6 + j8\\,\\Omega$ の負荷を、線間電圧 $200\\,\\mathrm{V}$ の対称三相交流の電源に Y結線でつなぐと、三相の電力は $2.4\\,\\mathrm{kW}$ でした。同じ負荷を Δ結線につなぎ替えると、三相の電力は何 kW ですか。","fig":{"kind":"u61s1two","L":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","za":"6+j8 Ω","zb":"{Z}","zc":"{Z}","ta":"a","tb":"b","tc":"c","dea":"{E}_a","deb":"{E}_b","dec":"{E}_c","dza":"6+j8 Ω","dzb":"{Z}","dzc":"{Z}","dta":"a","dtb":"b","dtc":"c"},"P":{}},"ch":[{"t":"$2.4\\,\\mathrm{kW}$","v":2.4,"why":"電圧が変わらないとした（Δ の1辺には線間電圧）"},{"t":"$0.8\\,\\mathrm{kW}$","v":0.8,"why":"3倍を逆にした（3で割った）"},{"t":"$7.2\\,\\mathrm{kW}$","v":7.2,"why":""},{"t":"$4.16\\,\\mathrm{kW}$","v":4.157,"why":"$\\sqrt{3}$ 倍で止めた（電力は電圧の2乗）"}],"ans":2}},{"ex":{"text":"線間電圧 $200\\,\\mathrm{V}$ の対称三相交流の電源に、1相 $3 + j4\\,\\Omega$ の Y結線の負荷と、1辺 $r$ の Δ結線の抵抗を並べてつなぎます。$3 + j4\\,\\Omega$ に流れる電流と $r$ に流れる電流が等しい時、$r$ は何 Ω ですか。","fig":{"kind":"u61s2rd","L":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","za":"3+j4 Ω","rab":"{r}=?"},"P":{}},"ch":[{"t":"$5\\,\\Omega$","v":5,"why":"Y の $|Z|$ と同じにした（Δ の1辺には線間電圧）"},{"t":"$2.89\\,\\Omega$","v":2.887,"why":"$\\sqrt{3}$ を逆にした（割った）"},{"t":"$8.66\\,\\Omega$","v":8.66,"why":""},{"t":"$15\\,\\Omega$","v":15,"why":"Δ→Y の3倍を使った"}],"ans":2}},{"ex":{"text":"図の回路（線に $\\dfrac{R}{2}$、Δ に $R$）の端子 a・c に $120\\,\\mathrm{V}$ の単相の交流の電源をつなぐと、電力は $480\\,\\mathrm{W}$ でした。$R$ は何 Ω ですか。","fig":{"kind":"u61s3t2","L":{"ta":"a","tb":"b","tc":"c","la":"{R}/2","lb":"{R}/2","lc":"{R}/2","rab":"{R}=?","rbc":"{R}","rca":"{R}"},"P":{}},"ch":[{"t":"$15\\,\\Omega$","v":15,"why":"a−c 間を $\\dfrac{R}{2} + R + \\dfrac{R}{2}$ とした（Δ の2辺の並列を落とした）"},{"t":"$45\\,\\Omega$","v":45,"why":"線の $\\dfrac{R}{2}$ を落とした"},{"t":"$30\\,\\Omega$","v":30,"why":"a−c 間の合成を $R$ と読んだ"},{"t":"$18\\,\\Omega$","v":18,"why":""}],"ans":3}},{"ex":{"text":"Δ結線の対称三相交流の電源（$E_a = 100 \\angle 0^\\circ\\,\\mathrm{V}$、相順 a・b・c）に、1相 $5\\sqrt{3} + j5\\,\\Omega$ の Y結線の負荷をつなぎます。線電流 $I_1$ はいくらですか。","fig":{"kind":"u61s4dy","L":{"ea":"{E}_a=100∠0° V","eb":"{E}_b","ec":"{E}_c","za":"5√3+j5 Ω","zb":"{Z}","zc":"{Z}","ta":"a","tb":"b","tc":"c","ia":"{I}_1=?"},"P":{}},"ch":[{"t":"$5.77 \\angle -30^\\circ\\,\\mathrm{A}$","v":"a","why":"Y に直した時の $30^\\circ$ 遅れを落とした"},{"t":"$10 \\angle -60^\\circ\\,\\mathrm{A}$","v":"b","why":"$\\sqrt{3}$ で割り忘れた"},{"t":"$5.77 \\angle -60^\\circ\\,\\mathrm{A}$","v":"ok","why":""},{"t":"$5.77 \\angle 0^\\circ\\,\\mathrm{A}$","v":"c","why":"$Z$ の角を足した（割り算は角を引く）"}],"ans":2}},{"ex":{"text":"大きさ $100\\,\\mathrm{V}$ で、$E_a$・$E_b$ の順に $120^\\circ$ ずつ遅れる2つの電源を、図のように抵抗 $10\\,\\Omega$ につなぎます。抵抗の電流は何 A ですか。","fig":{"kind":"u61s5ab","L":{"ea":"{E}_a=100 V","eb":"{E}_b=100 V","ec":"{E}_c","r":"{R}=10 Ω","i":"{I}=?"},"P":{}},"ch":[{"t":"$20\\,\\mathrm{A}$","v":20,"why":"大きさをそのまま足した"},{"t":"$10\\,\\mathrm{A}$","v":10,"why":"$E_a + E_b$ にした（矢印の向きを落とした）"},{"t":"$17.3\\,\\mathrm{A}$","v":17.32,"why":""},{"t":"$5.77\\,\\mathrm{A}$","v":5.774,"why":"$\\sqrt{3}$ で割った"}],"ans":2}},{"ex":{"text":"V結線の電源の線間電圧が $e_a = 100\\sqrt{6}\\sin(100\\pi t)\\,\\mathrm{V}$ です。1相が抵抗 $8\\,\\Omega$ とリアクタンス $6\\,\\Omega$ の Y結線の平衡負荷をつなぎます。三相の電力は何 kW ですか。","fig":{"kind":"u61s6v","L":{"ea":"{e}_a=100√6 sin(100πt) V","eb":"{e}_b","ta":"a","tb":"b","tc":"c","ia":"{I}","ra":"8 Ω","la":"6 Ω"},"P":{}},"ch":[{"t":"$1.6\\,\\mathrm{kW}$","v":1.6,"why":"V 結線だから2倍にした（線間電圧は対称三相）"},{"t":"$7.2\\,\\mathrm{kW}$","v":7.2,"why":"線間電圧を $\\sqrt{3}$ で割らずに1相にかけた"},{"t":"$4.8\\,\\mathrm{kW}$","v":4.8,"why":"最大値を実効値にしないで使った"},{"t":"$2.4\\,\\mathrm{kW}$","v":2.4,"why":""}],"ans":3}},{"ex":{"text":"1相が抵抗 $R$ とインダクタンス $L$ の直列の Y結線の負荷に、Δ結線のコンデンサ $C$ をつないで力率を1にします（角周波数 $\\omega$）。$C$ を表す式はどれですか。","fig":{"kind":"u61s7cd","L":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","sw":"S","cab":"{C}","ra":"{R}","la":"{L}"},"P":{}},"ch":[{"t":"$C = \\dfrac{L}{R^2 + \\omega^2L^2}$","v":"y","why":"Y の $3C$ にしたまま（Δ は3で割る）"},{"t":"$C = \\dfrac{\\omega L}{3(R^2 + \\omega^2L^2)}$","v":"w","why":"$\\omega C$ と $C$ を取り違えた"},{"t":"$C = \\dfrac{L}{3(R^2 + \\omega^2L^2)}$","v":"d","why":""},{"t":"$C = \\dfrac{L}{\\sqrt{3}(R^2 + \\omega^2L^2)}$","v":"s","why":"電圧の $\\sqrt{3}$ と取り違えた"}],"ans":2}},{"ex":{"text":"図の回路で、Δ の3辺は a−b が $30\\,\\Omega$、b−c が $90\\,\\Omega$、c−a が $30\\,\\Omega$ です。3本の線には同じ $X$ があり、a の線にだけ $R$ を足します。3つの線電流の大きさが等しい時、$R$ は何 Ω ですか。","fig":{"kind":"u61s8t2","L":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","ia":"{I}","xa":"{X}","xb":"{X}","xc":"{X}","ra":"{R}=?","rab":"30 Ω","rbc":"90 Ω","rca":"30 Ω"},"P":{}},"ch":[{"t":"$6\\,\\Omega$","v":6,"why":"Y の a の値で止めた（差を足す）"},{"t":"$60\\,\\Omega$","v":60,"why":"Δ の辺の差にした（Y に直してから比べる）"},{"t":"$12\\,\\Omega$","v":12,"why":""},{"t":"$24\\,\\Omega$","v":24,"why":"差でなく和にした"}],"ans":2}},{"ex":{"text":"図の回路（線に $r$、Δ に $r$）で、b の線が × の所で切れました。Δ の a−b の辺の電流は、断線の前の何倍ですか。","fig":{"kind":"u61s9x","L":{"ea":"{E}_a","eb":"{E}_b","ec":"{E}_c","ta":"a","tb":"b","tc":"c","la":"{r}","lb":"{r}","lc":"{r}","rab":"{r}","rbc":"{r}","rca":"{r}"},"P":{}},"ch":[{"t":"$1$ 倍","v":1,"why":"変わらないとした（切れた線には電流が流れない）"},{"t":"$0.58$ 倍","v":0.577,"why":"$\\sqrt{3}$ で割っただけにした"},{"t":"$0.5$ 倍","v":0.5,"why":""},{"t":"$1.15$ 倍","v":1.155,"why":"電流の分かれ方を逆にした"}],"ans":2}}],"past":[]}};
});
