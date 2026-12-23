/* 単元67「計測のつなぎ（3つ）」（textbook/make_tb.py が作る。手で直さない） */
TB_REG(67, function(H){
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
// ---- 67-1 多重範囲の電流計 の図（※ textbook/gen/make_section.py が textbook/gen/data/u67_s1.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U67S1K = {
  mr: {"vars":[],"items":[{"t":"w","id":"u67s1mrL","pts":[[600,360],[850,360]],"vis":[],"dash":0},{"t":"w","id":"u67s1mrw2","pts":[[600,760],[850,760]],"vis":[],"dash":0},{"t":"w","id":"u67s1mrw3","pts":[[600,360],[600,451.33]],"vis":[],"dash":0},{"t":"w","id":"u67s1mrw4","pts":[[600,495.33],[600,611.67]],"vis":[],"dash":0},{"t":"w","id":"u67s1mrw5","pts":[[600,671.67],[600,760]],"vis":[],"dash":0},{"t":"w","id":"u67s1mrw6","pts":[[850,360],[850,430]],"vis":[],"dash":0},{"t":"w","id":"u67s1mrw7","pts":[[850,490],[850,560]],"vis":[],"dash":0},{"t":"w","id":"u67s1mrw8","pts":[[850,560],[850,630]],"vis":[],"dash":0},{"t":"w","id":"u67s1mrw9","pts":[[850,690],[850,760]],"vis":[],"dash":0},{"t":"w","id":"u67s1mrw10","pts":[[850,360],[925,360]],"vis":[],"dash":0},{"t":"w","id":"u67s1mrw11","pts":[[925,360],[1000,360]],"vis":[],"dash":0},{"t":"w","id":"u67s1mrw12","pts":[[850,560],[925,560]],"vis":[],"dash":0},{"t":"w","id":"u67s1mrw13","pts":[[925,560],[1000,560]],"vis":[],"dash":0},{"t":"w","id":"u67s1mrw14","pts":[[850,760],[925,760]],"vis":[],"dash":0},{"t":"w","id":"u67s1mrw15","pts":[[925,760],[1000,760]],"vis":[],"dash":0},{"t":"g","k":"a","x":600,"y":473.33,"dir":"v","vis":[],"side":-1,"sym":"A","lab":[574,473.33,"end"]},{"t":"r","k":"r","x":600,"y":641.67,"dir":"v","vis":[],"lab":[619.62,641.67,"start"]},{"t":"r","k":"r1","x":850,"y":460,"dir":"v","vis":[],"lab":[869.62,460,"start"]},{"t":"r","k":"r2","x":850,"y":660,"dir":"v","vis":[],"lab":[869.62,660,"start"]},{"t":"T","k":"p","x":925,"y":360,"dir":"h","vis":[],"side":1,"lab":[925,334.34,null]},{"t":"T","k":"m","x":925,"y":560,"dir":"h","vis":[],"side":1,"lab":[925,534.34,null]},{"t":"T","k":"n","x":925,"y":760,"dir":"h","vis":[],"side":1,"lab":[925,734.34,null]},{"t":"d","id":"u67s1mrj6","x":850,"y":360,"vis":[]},{"t":"d","id":"u67s1mrj9","x":850,"y":560,"vis":[]},{"t":"d","id":"u67s1mrj12","x":850,"y":760,"vis":[]}],"flows":[{"c":[],"paths":[]}],"base":110,"von":[],"bands":"never","pts":[],"net":[["C","a","P","n1",0,[]],["R","r","n1","N",1,[]],["R","r1","P","M",1,[]],["R","r2","M","N",1,[]]]}
};
function tbU67s1mr(d, p, L){ tbGen_Draw(d, p, L, U67S1K.mr); }
// ---- 67-2 内部抵抗で変わる読み の図（※ textbook/gen/make_section.py が textbook/gen/data/u67_s2.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U67S2K = {
  cs: {"vars":[],"items":[{"t":"w","id":"u67s2csL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u67s2csw2","pts":[[478,660],[761.5,660]],"vis":[],"dash":0},{"t":"w","id":"u67s2csw3","pts":[[761.5,360],[1074.55,360]],"vis":[],"dash":0},{"t":"w","id":"u67s2csw4","pts":[[761.5,660],[1074.55,660]],"vis":[],"dash":0},{"t":"w","id":"u67s2csw5","pts":[[478,360],[478,488]],"vis":[],"dash":0},{"t":"w","id":"u67s2csw6","pts":[[478,532],[478,660]],"vis":[],"dash":0},{"t":"w","id":"u67s2csw7","pts":[[761.5,360],[761.5,480]],"vis":[],"dash":0},{"t":"w","id":"u67s2csw8","pts":[[761.5,540],[761.5,660]],"vis":[],"dash":0},{"t":"w","id":"u67s2csw9","pts":[[1074.55,360],[1074.55,413]],"vis":[],"dash":0},{"t":"w","id":"u67s2csw10","pts":[[1074.55,457],[1074.55,510]],"vis":[],"dash":0},{"t":"w","id":"u67s2csw11","pts":[[1074.55,510],[1074.55,555]],"vis":[],"dash":0},{"t":"w","id":"u67s2csw12","pts":[[1074.55,615],[1074.55,660]],"vis":[],"dash":0},{"t":"j","k":"j","x":478,"y":510,"dir":"v","fwd":0,"vis":[],"side":-1,"lab":[504,510,"start"]},{"t":"r","k":"r","x":761.5,"y":510,"dir":"v","vis":[],"lab":[781.46,510,"start"]},{"t":"g","k":"v","x":1074.55,"y":435,"dir":"v","vis":[],"side":1,"sym":"V","lab":[1100.55,435,"start"]},{"t":"r","k":"rv","x":1074.55,"y":585,"dir":"v","vis":[],"lab":[1054.59,585,"end"]},{"t":"d","id":"u67s2csj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u67s2csj7","x":761.5,"y":660,"vis":[]}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[478,488],[478,360],[761.5,360],[761.5,660],[478,660],[478,532]]}]}],"base":110,"von":[],"bands":"never","pts":[],"net":[["J","j","n4","n1",1,[]],["R","r","n1","n4",1,[]],["R","rv","n7","n4",1,[]]]}
};
function tbU67s2cs(d, p, L){ tbGen_Draw(d, p, L, U67S2K.cs); }
// ---- 67-3 2台の計器を両方とも最大目盛に の図（※ textbook/gen/make_section.py が textbook/gen/data/u67_s3.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U67S3K = {
  vs: {"vars":[],"items":[{"t":"w","id":"u67s3vsL","pts":[[478,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u67s3vsw2","pts":[[478,910],[1045,910]],"vis":[],"dash":0},{"t":"w","id":"u67s3vsw3","pts":[[478,360],[478,623]],"vis":[],"dash":0},{"t":"w","id":"u67s3vsw4","pts":[[478,647],[478,910]],"vis":[],"dash":0},{"t":"w","id":"u67s3vsw5","pts":[[1045,360],[1045,406.75]],"vis":[],"dash":0},{"t":"w","id":"u67s3vsw6","pts":[[1045,450.75],[1045,497.5]],"vis":[],"dash":0},{"t":"w","id":"u67s3vsw7","pts":[[1045,497.5],[1045,536.25]],"vis":[],"dash":0},{"t":"w","id":"u67s3vsw8","pts":[[1045,596.25],[1045,635]],"vis":[],"dash":0},{"t":"w","id":"u67s3vsw9","pts":[[1045,635],[1045,681.75]],"vis":[],"dash":0},{"t":"w","id":"u67s3vsw10","pts":[[1045,725.75],[1045,772.5]],"vis":[],"dash":0},{"t":"w","id":"u67s3vsw11","pts":[[1045,772.5],[1045,811.25]],"vis":[],"dash":0},{"t":"w","id":"u67s3vsw12","pts":[[1045,871.25],[1045,910]],"vis":[],"dash":0},{"t":"e","k":"src","dir":"v","xp":478,"yp":623,"xm":478,"ym":647,"vis":[],"side":-1,"lab":[515.91,635,"start"]},{"t":"g","k":"v1","x":1045,"y":428.75,"dir":"v","vis":[],"side":1,"sym":"V","lab":[1071,428.75,"start"]},{"t":"r","k":"q1","x":1045,"y":566.25,"dir":"v","vis":[],"lab":[1025.09,566.25,"end"]},{"t":"g","k":"v2","x":1045,"y":703.75,"dir":"v","vis":[],"side":1,"sym":"V","lab":[1071,703.75,"start"]},{"t":"r","k":"q2","x":1045,"y":841.25,"dir":"v","vis":[],"lab":[1025.09,841.25,"end"]}],"flows":[{"c":[],"paths":[]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n3",1,[]],["R","q1","n5","n6",1,[]],["R","q2","n7","n3",1,[]]]},
  pa: {"vars":[],"items":[{"t":"w","id":"u67s3paL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u67s3paRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u67s3paw1","pts":[[510.33,280],[510.33,440]],"vis":[],"dash":0},{"t":"w","id":"u67s3paw2","pts":[[850.33,280],[850.33,440]],"vis":[],"dash":0},{"t":"w","id":"u67s3paw3","pts":[[510.33,280],[575,280]],"vis":[],"dash":0},{"t":"w","id":"u67s3paw4","pts":[[619,280],[718.67,280]],"vis":[],"dash":0},{"t":"w","id":"u67s3paw5","pts":[[778.67,280],[850.33,280]],"vis":[],"dash":0},{"t":"w","id":"u67s3paw6","pts":[[510.33,440],[575,440]],"vis":[],"dash":0},{"t":"w","id":"u67s3paw7","pts":[[619,440],[718.67,440]],"vis":[],"dash":0},{"t":"w","id":"u67s3paw8","pts":[[778.67,440],[850.33,440]],"vis":[],"dash":0},{"t":"w","id":"u67s3paw9","pts":[[478,360],[510.33,360]],"vis":[],"dash":0},{"t":"w","id":"u67s3paw10","pts":[[850.33,360],[917.67,360]],"vis":[],"dash":0},{"t":"w","id":"u67s3paw11","pts":[[977.67,360],[1045,360]],"vis":[],"dash":0},{"t":"e","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[762,604.04,null]},{"t":"g","k":"a1","x":597,"y":280,"dir":"h","vis":[],"side":1,"sym":"A","lab":[597,235.96,null]},{"t":"r","k":"r1","x":748.67,"y":280,"dir":"h","vis":[],"lab":[748.67,250.34,null]},{"t":"g","k":"a2","x":597,"y":440,"dir":"h","vis":[],"side":1,"sym":"A","lab":[597,395.96,null]},{"t":"r","k":"r2","x":748.67,"y":440,"dir":"h","vis":[],"lab":[748.67,410.34,null]},{"t":"d","id":"u67s3paj115","x":510.33,"y":360,"vis":[]},{"t":"d","id":"u67s3paj216","x":850.33,"y":360,"vis":[]},{"t":"r","k":"rl","x":947.67,"y":360,"dir":"h","vis":[],"lab":[947.67,330.34,null]}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[752,560],[478,560],[478,360],[510.33,360]]},{"I":0.5,"pts":[[510.33,360],[510.33,280],[575,280]]},{"I":0.5,"pts":[[510.33,360],[510.33,440],[575,440]]},{"I":0.5,"pts":[[619,280],[850.33,280],[850.33,360]]},{"I":0.5,"pts":[[619,440],[850.33,440],[850.33,360]]},{"I":1,"pts":[[850.33,360],[1045,360],[1045,560],[772,560]]}]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","P","N",1,[]],["C","a1","P","n2",0,[]],["R","r1","n2","n1",1,[]],["C","a2","P","n3",0,[]],["R","r2","n3","n1",1,[]],["R","rl","n1","N",1,[]]]}
};
function tbU67s3vs(d, p, L){ tbGen_Draw(d, p, L, U67S3K.vs); }
function tbU67s3pa(d, p, L){ tbGen_Draw(d, p, L, U67S3K.pa); }
// ---- 67-4 平衡したブリッジの電源の電流 の図（※ textbook/gen/make_section.py が textbook/gen/data/u67_s4.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U67S4K = {
  br: {"vars":[],"items":[{"t":"w","id":"u67s4brL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw2","pts":[[478,800],[761.5,800]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw3","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw4","pts":[[761.5,800],[1045,800]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw5","pts":[[478,485],[478,518]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw6","pts":[[478,542],[478,603]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw7","pts":[[478,647],[478,675]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw8","pts":[[478,360],[478,485]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw9","pts":[[478,675],[478,800]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw10","pts":[[761.5,360],[761.5,440]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw11","pts":[[761.5,500],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw12","pts":[[761.5,580],[761.5,605]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw13","pts":[[761.5,665],[761.5,715]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw14","pts":[[761.5,775],[761.5,800]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw15","pts":[[1045,360],[1045,440]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw16","pts":[[1045,500],[1045,580]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw17","pts":[[1045,580],[1045,605]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw18","pts":[[1045,665],[1045,715]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw19","pts":[[1045,775],[1045,800]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw20","pts":[[761.5,580],[881.25,580]],"vis":[],"dash":0},{"t":"w","id":"u67s4brw21","pts":[[925.25,580],[1045,580]],"vis":[],"dash":0},{"t":"e","k":"src","dir":"v","xp":478,"yp":518,"xm":478,"ym":542,"vis":[],"side":-1,"lab":[516.37,530,"start"]},{"t":"g","k":"a","x":478,"y":625,"dir":"v","vis":[],"side":-1,"sym":"A","lab":[452,625,"end"]},{"t":"r","k":"r1","x":761.5,"y":470,"dir":"v","vis":[],"lab":[781.87,470,"start"]},{"t":"r","k":"r4","x":761.5,"y":635,"dir":"v","vis":[],"lab":[781.87,635,"start"]},{"t":"r","k":"rac","x":761.5,"y":745,"dir":"v","vis":[],"lab":[781.87,745,"start"]},{"t":"r","k":"r2","x":1045,"y":470,"dir":"v","vis":[],"lab":[1024.63,414,"end"]},{"t":"r","k":"rx","x":1045,"y":635,"dir":"v","vis":[],"lab":[1024.63,691,"end"]},{"t":"r","k":"rbc","x":1045,"y":745,"dir":"v","vis":[],"lab":[1065.37,745,"start"]},{"t":"g","k":"g","x":903.25,"y":580,"dir":"h","vis":[],"side":1,"lab":[903.25,529.49,null]},{"t":"d","id":"u67s4brj8","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u67s4brj11","x":761.5,"y":580,"vis":[]},{"t":"d","id":"u67s4brj16","x":761.5,"y":800,"vis":[]},{"t":"d","id":"u67s4brj22","x":1045,"y":580,"vis":[]}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[761.5,800],[478,800],[478,647]]},{"I":0.5,"pts":[[761.5,360],[1045,360],[1045,800],[761.5,800]]},{"I":1,"pts":[[478,518],[478,360],[761.5,360]]},{"I":1,"pts":[[478,603],[478,542]]},{"I":0.5,"pts":[[761.5,360],[761.5,800]]}]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n7",1,[]],["C","a","n7","n4",0,[]],["R","r1","n1","n8",1,[]],["R","r4","n8","n9",1,[]],["R","rac","n9","n4",1,[]],["R","r2","n1","n10",1,[]],["R","rx","n10","n11",1,[]],["R","rbc","n11","n4",1,[]],["G","g","n8","n10",1,[]]]},
  b4: {"vars":[],"items":[{"t":"w","id":"u67s4b4L","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w2","pts":[[478,670],[761.5,670]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w3","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w4","pts":[[761.5,670],[1045,670]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w5","pts":[[478,420],[478,453]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w6","pts":[[478,477],[478,538]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w7","pts":[[478,582],[478,610]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w8","pts":[[478,360],[478,420]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w9","pts":[[478,610],[478,670]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w10","pts":[[761.5,360],[761.5,407.5]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w11","pts":[[761.5,467.5],[761.5,515]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w12","pts":[[761.5,515],[761.5,562.5]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w13","pts":[[761.5,622.5],[761.5,670]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w14","pts":[[1045,360],[1045,407.5]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w15","pts":[[1045,467.5],[1045,515]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w16","pts":[[1045,515],[1045,562.5]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w17","pts":[[1045,622.5],[1045,670]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w18","pts":[[761.5,515],[881.25,515]],"vis":[],"dash":0},{"t":"w","id":"u67s4b4w19","pts":[[925.25,515],[1045,515]],"vis":[],"dash":0},{"t":"e","k":"src","dir":"v","xp":478,"yp":453,"xm":478,"ym":477,"vis":[],"side":-1,"lab":[515.62,465,"start"]},{"t":"g","k":"a","x":478,"y":560,"dir":"v","vis":[],"side":-1,"sym":"A","lab":[452,560,"end"]},{"t":"r","k":"r1","x":761.5,"y":437.5,"dir":"v","vis":[],"lab":[781.12,437.5,"start"]},{"t":"r","k":"r3","x":761.5,"y":592.5,"dir":"v","vis":[],"lab":[781.12,592.5,"start"]},{"t":"r","k":"r2","x":1045,"y":437.5,"dir":"v","vis":[],"lab":[1025.38,397.5,"end"]},{"t":"r","k":"r4","x":1045,"y":592.5,"dir":"v","vis":[],"lab":[1025.38,632.5,"end"]},{"t":"g","k":"g","x":903.25,"y":515,"dir":"h","vis":[],"side":1,"lab":[903.25,470.96,null]},{"t":"d","id":"u67s4b4j8","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u67s4b4j11","x":761.5,"y":515,"vis":[]},{"t":"d","id":"u67s4b4j14","x":761.5,"y":670,"vis":[]},{"t":"d","id":"u67s4b4j20","x":1045,"y":515,"vis":[]}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[761.5,670],[478,670],[478,582]]},{"I":0.5,"pts":[[761.5,360],[1045,360],[1045,670],[761.5,670]]},{"I":1,"pts":[[478,453],[478,360],[761.5,360]]},{"I":1,"pts":[[478,538],[478,477]]},{"I":0.5,"pts":[[761.5,360],[761.5,670]]}]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n7",1,[]],["C","a","n7","n4",0,[]],["R","r1","n1","n8",1,[]],["R","r3","n8","n4",1,[]],["R","r2","n1","n9",1,[]],["R","r4","n9","n4",1,[]],["G","g","n8","n9",1,[]]]}
};
function tbU67s4br(d, p, L){ tbGen_Draw(d, p, L, U67S4K.br); }
function tbU67s4b4(d, p, L){ tbGen_Draw(d, p, L, U67S4K.b4); }
// ---- 67-5 計器の損失から誤差率 の図（※ textbook/gen/make_section.py が textbook/gen/data/u67_s5.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U67S5K = {
  f1: {"vars":[],"items":[{"t":"w","id":"u67s5f1L","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u67s5f1w2","pts":[[478,560],[761.5,560]],"vis":[],"dash":0},{"t":"w","id":"u67s5f1w3","pts":[[761.5,360],[807.33,360]],"vis":[],"dash":0},{"t":"w","id":"u67s5f1w4","pts":[[851.33,360],[932.17,360]],"vis":[],"dash":0},{"t":"w","id":"u67s5f1w5","pts":[[992.17,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u67s5f1w6","pts":[[761.5,560],[1045,560]],"vis":[],"dash":0},{"t":"w","id":"u67s5f1w7","pts":[[478,360],[478,448]],"vis":[],"dash":0},{"t":"w","id":"u67s5f1w8","pts":[[478,472],[478,560]],"vis":[],"dash":0},{"t":"w","id":"u67s5f1w9","pts":[[761.5,360],[761.5,438]],"vis":[],"dash":0},{"t":"w","id":"u67s5f1w10","pts":[[761.5,482],[761.5,560]],"vis":[],"dash":0},{"t":"w","id":"u67s5f1w11","pts":[[1045,360],[1045,430]],"vis":[],"dash":0},{"t":"w","id":"u67s5f1w12","pts":[[1045,490],[1045,560]],"vis":[],"dash":0},{"t":"g","k":"a","x":829.33,"y":360,"dir":"h","vis":[],"side":1,"sym":"A","lab":[829.33,313.74,null]},{"t":"r","k":"ra","x":962.17,"y":360,"dir":"h","vis":[],"lab":[962.17,327.87,null]},{"t":"e","k":"src","dir":"v","xp":478,"yp":448,"xm":478,"ym":472,"vis":[],"side":-1,"lab":[515.88,460,"start"]},{"t":"g","k":"v","x":761.5,"y":460,"dir":"v","vis":[],"side":1,"sym":"V","lab":[787.5,460,"start"]},{"t":"r","k":"rl","x":1045,"y":460,"dir":"v","vis":[],"lab":[1025.12,460,"end"]},{"t":"d","id":"u67s5f1j4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u67s5f1j7","x":761.5,"y":560,"vis":[]}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[851.33,360],[1045,360],[1045,560],[478,560],[478,472]]},{"I":1,"pts":[[478,448],[478,360],[807.33,360]]}]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["C","a","n1","n7",0,[]],["R","ra","n7","n3",1,[]],["E","src","n1","n4",1,[]],["R","rl","n3","n4",1,[]]]},
  f2: {"vars":[],"items":[{"t":"w","id":"u67s5f2L","pts":[[478,360],[597.75,360]],"vis":[],"dash":0},{"t":"w","id":"u67s5f2w2","pts":[[641.75,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u67s5f2w3","pts":[[478,660],[761.5,660]],"vis":[],"dash":0},{"t":"w","id":"u67s5f2w4","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u67s5f2w5","pts":[[761.5,660],[1045,660]],"vis":[],"dash":0},{"t":"w","id":"u67s5f2w6","pts":[[478,360],[478,498]],"vis":[],"dash":0},{"t":"w","id":"u67s5f2w7","pts":[[478,522],[478,660]],"vis":[],"dash":0},{"t":"w","id":"u67s5f2w8","pts":[[761.5,360],[761.5,413]],"vis":[],"dash":0},{"t":"w","id":"u67s5f2w9","pts":[[761.5,457],[761.5,510]],"vis":[],"dash":0},{"t":"w","id":"u67s5f2w10","pts":[[761.5,510],[761.5,555]],"vis":[],"dash":0},{"t":"w","id":"u67s5f2w11","pts":[[761.5,615],[761.5,660]],"vis":[],"dash":0},{"t":"w","id":"u67s5f2w12","pts":[[1045,360],[1045,480]],"vis":[],"dash":0},{"t":"w","id":"u67s5f2w13","pts":[[1045,540],[1045,660]],"vis":[],"dash":0},{"t":"g","k":"a","x":619.75,"y":360,"dir":"h","vis":[],"side":1,"sym":"A","lab":[619.75,315.96,null]},{"t":"e","k":"src","dir":"v","xp":478,"yp":498,"xm":478,"ym":522,"vis":[],"side":-1,"lab":[515.62,510,"start"]},{"t":"g","k":"v","x":761.5,"y":435,"dir":"v","vis":[],"side":1,"sym":"V","lab":[787.5,435,"start"]},{"t":"r","k":"rv","x":761.5,"y":585,"dir":"v","vis":[],"lab":[781.12,585,"start"]},{"t":"r","k":"rl","x":1045,"y":510,"dir":"v","vis":[],"lab":[1025.38,510,"end"]},{"t":"d","id":"u67s5f2j6","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u67s5f2j12","x":761.5,"y":660,"vis":[]}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[641.75,360],[1045,360],[1045,660],[478,660],[478,522]]},{"I":1,"pts":[[478,498],[478,360],[597.75,360]]}]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["C","a","n1","n2",0,[]],["E","src","n1","n4",1,[]],["R","rv","n7","n4",1,[]],["R","rl","n2","n4",1,[]]]}
};
function tbU67s5f1(d, p, L){ tbGen_Draw(d, p, L, U67S5K.f1); }
function tbU67s5f2(d, p, L){ tbGen_Draw(d, p, L, U67S5K.f2); }
// ---- 67-6 電圧計をつなぐと変わる電圧 の図（※ textbook/gen/make_section.py が textbook/gen/data/u67_s6.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U67S6K = {
  dv: {"vars":[],"items":[{"t":"w","id":"u67s6dvL","pts":[[478,360],[589.75,360]],"vis":[],"dash":0},{"t":"w","id":"u67s6dvw2","pts":[[649.75,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u67s6dvw3","pts":[[478,660],[761.5,660]],"vis":[],"dash":0},{"t":"w","id":"u67s6dvw4","pts":[[761.5,360],[1106.83,360]],"vis":[],"dash":0},{"t":"w","id":"u67s6dvw5","pts":[[761.5,660],[1106.83,660]],"vis":[],"dash":0},{"t":"w","id":"u67s6dvw6","pts":[[478,360],[478,498]],"vis":[],"dash":0},{"t":"w","id":"u67s6dvw7","pts":[[478,522],[478,660]],"vis":[],"dash":0},{"t":"w","id":"u67s6dvw8","pts":[[761.5,360],[761.5,480]],"vis":[],"dash":0},{"t":"w","id":"u67s6dvw9","pts":[[761.5,540],[761.5,660]],"vis":[],"dash":0},{"t":"w","id":"u67s6dvw10","pts":[[1106.83,360],[1106.83,413]],"vis":[],"dash":0},{"t":"w","id":"u67s6dvw11","pts":[[1106.83,457],[1106.83,510]],"vis":[],"dash":0},{"t":"w","id":"u67s6dvw12","pts":[[1106.83,510],[1106.83,555]],"vis":[],"dash":0},{"t":"w","id":"u67s6dvw13","pts":[[1106.83,615],[1106.83,660]],"vis":[],"dash":0},{"t":"r","k":"r1","x":619.75,"y":360,"dir":"h","vis":[],"lab":[619.75,326.15,null]},{"t":"e","k":"src","dir":"v","xp":478,"yp":498,"xm":478,"ym":522,"vis":[],"side":-1,"lab":[516.05,510,"start"]},{"t":"r","k":"r2","x":761.5,"y":510,"dir":"v","vis":[],"lab":[781.55,510,"start"]},{"t":"g","k":"v","x":1106.83,"y":435,"dir":"v","vis":[],"side":1,"sym":"V","lab":[1132.83,435,"start"]},{"t":"r","k":"rv","x":1106.83,"y":585,"dir":"v","vis":[],"lab":[1086.78,585,"end"]},{"t":"d","id":"u67s6dvj6","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u67s6dvj9","x":761.5,"y":660,"vis":[]}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[478,498],[478,360],[761.5,360],[761.5,660],[478,660],[478,522]]}]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["R","r1","n1","n2",1,[]],["E","src","n1","n4",1,[]],["R","r2","n2","n4",1,[]],["R","rv","n7","n4",1,[]]]}
};
function tbU67s6dv(d, p, L){ tbGen_Draw(d, p, L, U67S6K.dv); }
// ---- 67-7 ブリッジの誤差率の和 の図（※ textbook/gen/make_section.py が textbook/gen/data/u67_s7.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U67S7K = {
  br: {"vars":[],"items":[{"t":"w","id":"u67s7brL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u67s7brw2","pts":[[478,670],[761.5,670]],"vis":[],"dash":0},{"t":"w","id":"u67s7brw3","pts":[[761.5,360],[1100.77,360]],"vis":[],"dash":0},{"t":"w","id":"u67s7brw4","pts":[[761.5,670],[1100.77,670]],"vis":[],"dash":0},{"t":"w","id":"u67s7brw5","pts":[[478,360],[478,503]],"vis":[],"dash":0},{"t":"w","id":"u67s7brw6","pts":[[478,527],[478,670]],"vis":[],"dash":0},{"t":"w","id":"u67s7brw7","pts":[[761.5,360],[761.5,407.5]],"vis":[],"dash":0},{"t":"w","id":"u67s7brw8","pts":[[761.5,467.5],[761.5,515]],"vis":[],"dash":0},{"t":"w","id":"u67s7brw9","pts":[[761.5,515],[761.5,562.5]],"vis":[],"dash":0},{"t":"w","id":"u67s7brw10","pts":[[761.5,622.5],[761.5,670]],"vis":[],"dash":0},{"t":"w","id":"u67s7brw11","pts":[[1100.77,360],[1100.77,407.5]],"vis":[],"dash":0},{"t":"w","id":"u67s7brw12","pts":[[1100.77,467.5],[1100.77,515]],"vis":[],"dash":0},{"t":"w","id":"u67s7brw13","pts":[[1100.77,515],[1100.77,562.5]],"vis":[],"dash":0},{"t":"w","id":"u67s7brw14","pts":[[1100.77,622.5],[1100.77,670]],"vis":[],"dash":0},{"t":"w","id":"u67s7brw15","pts":[[761.5,515],[909.14,515]],"vis":[],"dash":0},{"t":"w","id":"u67s7brw16","pts":[[953.14,515],[1100.77,515]],"vis":[],"dash":0},{"t":"e","k":"src","dir":"v","xp":478,"yp":503,"xm":478,"ym":527,"vis":[],"side":-1,"lab":[516.73,515,"start"]},{"t":"r","k":"r1","x":761.5,"y":437.5,"dir":"v","vis":[],"lab":[782.23,411.5,"start"]},{"t":"r","k":"r3","x":761.5,"y":592.5,"dir":"v","vis":[],"lab":[782.23,592.5,"start"]},{"t":"r","k":"r2","x":1100.77,"y":437.5,"dir":"v","vis":[],"lab":[1121.51,437.5,"start"]},{"t":"r","k":"rx","x":1100.77,"y":592.5,"dir":"v","vis":[],"lab":[1121.51,592.5,"start"]},{"t":"g","k":"g","x":931.14,"y":515,"dir":"h","vis":[],"side":1,"lab":[931.14,461.33,null]},{"t":"d","id":"u67s7brj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u67s7brj7","x":761.5,"y":515,"vis":[]},{"t":"d","id":"u67s7brj10","x":761.5,"y":670,"vis":[]},{"t":"d","id":"u67s7brj16","x":1100.77,"y":515,"vis":[]}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[761.5,670],[478,670],[478,527]]},{"I":0.5,"pts":[[761.5,360],[1100.77,360],[1100.77,670],[761.5,670]]},{"I":1,"pts":[[478,503],[478,360],[761.5,360]]},{"I":0.5,"pts":[[761.5,360],[761.5,670]]}]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n4",1,[]],["R","r1","n1","n7",1,[]],["R","r3","n7","n4",1,[]],["R","r2","n1","n8",1,[]],["R","rx","n8","n4",1,[]],["G","g","n7","n8",1,[]]]}
};
function tbU67s7br(d, p, L){ tbGen_Draw(d, p, L, U67S7K.br); }
var KINDS = {u67s1mr: tbU67s1mr, u67s2cs: tbU67s2cs, u67s3vs: tbU67s3vs, u67s3pa: tbU67s3pa, u67s4br: tbU67s4br, u67s4b4: tbU67s4b4, u67s5f1: tbU67s5f1, u67s5f2: tbU67s5f2, u67s6dv: tbU67s6dv, u67s7br: tbU67s7br};
// 電流の点の通り道（＋極から出る向き）。点の間隔＝base / I（I＝その道の電流の比）
var FLOWK = {
  // 67-1 の図は電流が流れないので載せない,
  u67s2cs: function(p, L){ return tbGen_Flow(p, L, U67S2K.cs); },
  u67s3pa: function(p, L){ return tbGen_Flow(p, L, U67S3K.pa); },
  u67s4br: function(p, L){ return tbGen_Flow(p, L, U67S4K.br); },
  u67s4b4: function(p, L){ return tbGen_Flow(p, L, U67S4K.b4); },
  u67s5f1: function(p, L){ return tbGen_Flow(p, L, U67S5K.f1); },
  u67s5f2: function(p, L){ return tbGen_Flow(p, L, U67S5K.f2); },
  u67s6dv: function(p, L){ return tbGen_Flow(p, L, U67S6K.dv); },
  u67s7br: function(p, L){ return tbGen_Flow(p, L, U67S7K.br); }
};

// 67-1 多重範囲の電流計 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u67_s1.py から作った。手で直さない（データを直して作り直す）。）
function tbU67s1_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU67s1_ratio(a){ var g = a.reduce(function(x, y){ return tbU67s1_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU67s1_par(a, b){ return a * b / (a + b); }
function tbU67s1_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU67s1_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU67s1_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU67s1_Qsum(r){
  var gcd = tbU67s1_gcd, ratio = tbU67s1_ratio, par = tbU67s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var ra = pick(r, [1,2,4,5,8,9,10,18,20]);
    var ia = pick(r, [1,2,5,10]);
    var m1 = pick(r, [2,4,5,10]);
    var I1 = (ia * m1);
    var Sv = (ra / (m1 - 1));
    if (!(nice(Sv) && Sv >= 0.05)) continue;
    var ok = (Sv);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s1_three4(ok, [{x: (ra / m1), why: "倍率で割った（分流器に流すのは $m - 1$ 倍）", w: 0, cut: 0}, {x: (ra), why: "計器の電流で割った（分流器の電流で割る）", w: 1, cut: 1}, {x: (ra * ia / 1000), why: "計器の電圧（V）で止めた", w: 2, cut: 1}, {x: (ra * (m1 - 1)), why: "倍率器の形にした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s1sum", text: "図のように、内部抵抗 $" + fmt(ra) + "\\,\\Omega$・最大目盛 $" + fmt(ia) + "\\,\\mathrm{mA}$ の電流計に $R_1$・$R_2$ をつなぎ、小さい範囲の端子で $" + fmt(I1) + "\\,\\mathrm{mA}$ まで測れるようにします。$R_1 + R_2$ は何 Ω ですか。", fig: {kind: "u67s1mr", L: tbU67s1_fig({"a":"","r":"{r}","r1":"{R}_1","r2":"{R}_2","p":"小さい範囲","m":"大きい範囲","n":"共通"}, [["r", "{r}=" + fmt(ra) + " Ω"], ["p", fmt(I1) + " mA"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["小さい範囲の端子では、分流器は $R_1 + R_2$ で $" + fmt(I1 - ia) + "\\,\\mathrm{mA}$ が流れる", "$" + fmt(ia) + " \\times " + fmt(ra) + " = " + fmt(I1 - ia) + " (R_1 + R_2)$　$R_1 + R_2 = " + qv(ok, "O") + "$"], chk: {form: "u67s1sum", p: {ra: ra, ia: ia, m1: m1}}};
  }
  throw new Error("u67s1sum：条件に合う数字が見つからない");
}
function tbU67s1_Qr2(r){
  var gcd = tbU67s1_gcd, ratio = tbU67s1_ratio, par = tbU67s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var ra = pick(r, [1,2,4,5,8,9,10,18,20]);
    var ia = pick(r, [1,2,5,10]);
    var m1 = pick(r, [2,4,5,10]);
    var m2 = pick(r, [2,4,5,10]);
    var I1 = (ia * m1);
    var I2 = (ia * m1 * m2);
    var Sv = (ra / (m1 - 1));
    var R2 = (ia * (ra + ra / (m1 - 1)) / (ia * m1 * m2));
    if (!(nice(Sv) && nice(R2) && R2 >= 0.01 && I2 <= 5000)) continue;
    var ok = (R2);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s1_three4(ok, [{x: (Sv), why: "小さい範囲の分流器（$R_1 + R_2$）で止めた", w: 0, cut: 1}, {x: (Sv - R2), why: "$R_1$ と取り違えた", w: 1, cut: 0}, {x: (ia * ra / I2), why: "大きい範囲の端子で、計器の側を $r$ だけにした（$R_1$ も計器の側）", w: 2, cut: 1}, {x: (ia * (ra + Sv) / (I2 - ia)), why: "$R_2$ に流れる電流を $I_2 - I_a$ にした（計器の側と分けた後の式の形を取り違えた）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s1r2", text: "図のように、内部抵抗 $" + fmt(ra) + "\\,\\Omega$・最大目盛 $" + fmt(ia) + "\\,\\mathrm{mA}$ の電流計に $R_1$・$R_2$ をつなぎ、$" + fmt(I1) + "\\,\\mathrm{mA}$ と $" + fmt(I2) + "\\,\\mathrm{mA}$ の端子を作ります。$R_2$ は何 Ω ですか。", fig: {kind: "u67s1mr", L: tbU67s1_fig({"a":"","r":"{r}","r1":"{R}_1","r2":"{R}_2","p":"小さい範囲","m":"大きい範囲","n":"共通"}, [["r", "{r}=" + fmt(ra) + " Ω"], ["p", fmt(I1) + " mA"], ["m", fmt(I2) + " mA"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["小さい範囲　$R_1 + R_2 = \\dfrac{" + fmt(ia) + " \\times " + fmt(ra) + "}{" + fmt(I1 - ia) + "} = " + qv(Sv, "O") + "$", "大きい範囲　$" + fmt(ia) + " (" + fmt(ra) + " + " + fmt(Sv) + " - R_2) = " + fmt(I2 - ia) + " R_2$　$R_2 = " + qv(ok, "O") + "$"], chk: {form: "u67s1r2", p: {ra: ra, ia: ia, m1: m1, m2: m2}}};
  }
  throw new Error("u67s1r2：条件に合う数字が見つからない");
}
function tbU67s1_Qr1(r){
  var gcd = tbU67s1_gcd, ratio = tbU67s1_ratio, par = tbU67s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var ra = pick(r, [1,2,4,5,8,9,10,18,20]);
    var ia = pick(r, [1,2,5,10]);
    var m1 = pick(r, [2,4,5,10]);
    var m2 = pick(r, [2,4,5,10]);
    var I1 = (ia * m1);
    var I2 = (ia * m1 * m2);
    var Sv = (ra / (m1 - 1));
    var R2 = (ia * (ra + ra / (m1 - 1)) / (ia * m1 * m2));
    var R1 = (Sv - R2);
    if (!(nice(Sv) && nice(R2) && nice(R1) && R2 >= 0.01 && I2 <= 5000)) continue;
    var ok = (R1);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s1_three4(ok, [{x: (R2), why: "$R_2$ と取り違えた", w: 0, cut: 0}, {x: (Sv), why: "$R_1 + R_2$ で止めた（$R_2$ を引いていない）", w: 1, cut: 1}, {x: (Sv - ia * ra / I2), why: "$R_2$ を出す時、計器の側を $r$ だけにした", w: 2, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s1r1", text: "図のように、内部抵抗 $" + fmt(ra) + "\\,\\Omega$・最大目盛 $" + fmt(ia) + "\\,\\mathrm{mA}$ の電流計に $R_1$・$R_2$ をつなぎ、$" + fmt(I1) + "\\,\\mathrm{mA}$ と $" + fmt(I2) + "\\,\\mathrm{mA}$ の端子を作ります。$R_1$ は何 Ω ですか。", fig: {kind: "u67s1mr", L: tbU67s1_fig({"a":"","r":"{r}","r1":"{R}_1","r2":"{R}_2","p":"小さい範囲","m":"大きい範囲","n":"共通"}, [["r", "{r}=" + fmt(ra) + " Ω"], ["p", fmt(I1) + " mA"], ["m", fmt(I2) + " mA"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$R_1 + R_2 = " + qv(Sv, "O") + "$、大きい範囲の式から $R_2 = " + qv(R2, "O") + "$", "$R_1 = " + fmt(Sv) + " - " + fmt(R2) + " = " + qv(ok, "O") + "$"], chk: {form: "u67s1r1", p: {ra: ra, ia: ia, m1: m1, m2: m2}}};
  }
  throw new Error("u67s1r1：条件に合う数字が見つからない");
}
// 67-2 内部抵抗で変わる読み の練習（※ textbook/gen/make_section.py が textbook/gen/data/u67_s2.py から作った。手で直さない（データを直して作り直す）。）
function tbU67s2_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU67s2_ratio(a){ var g = a.reduce(function(x, y){ return tbU67s2_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU67s2_par(a, b){ return a * b / (a + b); }
function tbU67s2_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU67s2_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU67s2_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU67s2_Qrd(r){
  var gcd = tbU67s2_gcd, ratio = tbU67s2_ratio, par = tbU67s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R0 = pick(r, [1,2,3,4,5,6,10]);
    var rv = pick(r, [2,3,4,5,6,9,10,12,15,20,30]);
    var I = pick(r, [10,20,30,40,50,60,100]);
    var V = (I * R0 * rv / (R0 + rv));
    if (!(nice(V) && V <= 1000)) continue;
    var ok = (V);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s2_three4(ok, [{x: (I * R0), why: "電圧計に流れる電流を考えていない（$R$ だけにした）", w: 0, cut: 1}, {x: (I * rv), why: "電圧計の内部抵抗だけにした", w: 1, cut: 0}, {x: (I * (R0 + rv)), why: "直列として足した（並列）", w: 2, cut: 0}, {x: (I * R0 * rv), why: "並列の合成で、和で割っていない", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s2rd", text: "図のように、$" + fmt(I) + "\\,\\mathrm{mA}$ の電流源で $" + qv(R0, "kO") + "$ の抵抗に電流を流し、内部抵抗 $" + qv(rv, "kO") + "$ の電圧計で両端を測ります。電圧計の指示は何 V ですか。", fig: {kind: "u67s2cs", L: tbU67s2_fig({"j":"{I}","r":"{R}","v":"","rv":"{r}_v"}, [["j", "{I}=" + fmt(I) + " mA"], ["r", "{R}=" + fmt(R0) + " kΩ"], ["rv", "{r}_v=" + fmt(rv) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$R$ と電圧計は並列　$\\dfrac{" + fmt(R0) + " \\times " + fmt(rv) + "}{" + fmt(R0) + " + " + fmt(rv) + "}\\,\\mathrm{k\\Omega}$", "$V = " + fmt(I) + " \\times \\dfrac{" + fmt(R0 * rv) + "}{" + fmt(R0 + rv) + "} = " + qv(ok, "V") + "$"], chk: {form: "u67s2rd", p: {R0: R0, rv: rv, I: I}}};
  }
  throw new Error("u67s2rd：条件に合う数字が見つからない");
}
function tbU67s2_Qcur(r){
  var gcd = tbU67s2_gcd, ratio = tbU67s2_ratio, par = tbU67s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R0 = pick(r, [1,2,3,4,5,6,10]);
    var rv = pick(r, [2,3,4,5,6,9,10,12,15,20,30]);
    var V = pick(r, [10,20,30,40,60,80,90,100,120]);
    var I = (V / R0 + V / rv);
    if (!(nice(I) && I <= 500)) continue;
    var ok = (I);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s2_three4(ok, [{x: (V / R0), why: "$R$ の電流だけにした（電圧計の電流を足していない）", w: 0, cut: 1}, {x: (V / rv), why: "電圧計の電流だけにした", w: 1, cut: 1}, {x: (V / (R0 + rv)), why: "直列として足した抵抗で割った", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "mA", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s2cur", text: "図のように、電流源で $" + qv(R0, "kO") + "$ の抵抗に電流を流し、内部抵抗 $" + qv(rv, "kO") + "$ の電圧計で両端を測ると、$" + qv(V, "V") + "$ を示しました。電流源の電流は何 mA ですか。", fig: {kind: "u67s2cs", L: tbU67s2_fig({"j":"{I}","r":"{R}","v":"","rv":"{r}_v"}, [["r", "{R}=" + fmt(R0) + " kΩ"], ["rv", "{r}_v=" + fmt(rv) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$R$ の電流 $\\dfrac{" + fmt(V) + "}{" + fmt(R0) + "} = " + qv(V / R0, "mA") + "$、電圧計の電流 $\\dfrac{" + fmt(V) + "}{" + fmt(rv) + "} = " + qv(V / rv, "mA") + "$", "足す　$" + qv(ok, "mA") + "$"], chk: {form: "u67s2cur", p: {R0: R0, rv: rv, V: V}}};
  }
  throw new Error("u67s2cur：条件に合う数字が見つからない");
}
function tbU67s2_Qtwo(r){
  var gcd = tbU67s2_gcd, ratio = tbU67s2_ratio, par = tbU67s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R0 = pick(r, [1,2,3,4,5,6,10]);
    var r1 = pick(r, [2,3,4,5,6,9,10,12,15,20,30]);
    var r2 = pick(r, [2,3,4,5,6,9,10,12,15,20,30]);
    var I = pick(r, [10,20,30,40,50,60,100]);
    var V1 = (I * R0 * r1 / (R0 + r1));
    var V2 = (I * R0 * r2 / (R0 + r2));
    if (!(r1 > r2 && nice(V1) && nice(V2) && V1 <= 1000)) continue;
    var ok = (R0);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s2_three4(ok, [{x: (V1 / V2), why: "読みの比をそのまま答えた（電圧計の電流を考えていない）", w: 0, cut: 1}, {x: (V2 / r2 - V1 / r1), why: "電圧計の電流の差（mA）で止めた", w: 1, cut: 1}, {x: ((V1 - V2) / (V2 / r2 + V1 / r1)), why: "電圧計の電流の差でなく和で割った", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "kO", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s2two", text: "図のように、電流源で抵抗 $R$ に電流を流し、両端の電圧を測ります。内部抵抗 $" + qv(r1, "kO") + "$ の端子では $" + qv(V1, "V") + "$、内部抵抗 $" + qv(r2, "kO") + "$ の端子では $" + qv(V2, "V") + "$ を示しました。$R$ は何 kΩ ですか。", fig: {kind: "u67s2cs", L: tbU67s2_fig({"j":"{I}","r":"{R}","v":"","rv":"{r}_v"}, [["rv", "{r}_v=" + fmt(r1) + " kΩ / " + fmt(r2) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I = \\dfrac{" + fmt(V1) + "}{R} + \\dfrac{" + fmt(V1) + "}{" + fmt(r1) + "} = \\dfrac{" + fmt(V2) + "}{R} + \\dfrac{" + fmt(V2) + "}{" + fmt(r2) + "}$", "$\\dfrac{" + fmt(V1 - V2) + "}{R} = " + fmt(V2 / r2 - V1 / r1) + "$　$R = " + qv(ok, "kO") + "$"], chk: {form: "u67s2two", p: {R0: R0, r1: r1, r2: r2, I: I}}};
  }
  throw new Error("u67s2two：条件に合う数字が見つからない");
}
// 67-3 2台の計器を両方とも最大目盛に の練習（※ textbook/gen/make_section.py が textbook/gen/data/u67_s3.py から作った。手で直さない（データを直して作り直す）。）
function tbU67s3_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU67s3_ratio(a){ var g = a.reduce(function(x, y){ return tbU67s3_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU67s3_par(a, b){ return a * b / (a + b); }
function tbU67s3_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU67s3_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU67s3_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU67s3_Qwhich(r){
  var gcd = tbU67s3_gcd, ratio = tbU67s3_ratio, par = tbU67s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V1 = pick(r, [10,20,30,50,100,150,200,300]);
    var V2 = pick(r, [10,20,30,50,100,150,200,300]);
    var q1 = pick(r, [5,10,20,25,30,40,50,100]);
    var q2 = pick(r, [5,10,20,25,30,40,50,100]);
    var I1 = (V1 / q1);
    var I2 = (V2 / q2);
    var k = (V1 / q1 < V2 / q2 ? 1 : 2);
    var o = (V1 / q1 < V2 / q2 ? 2 : 1);
    if (!(nice(I1) && nice(I2) && I1 != I2)) continue;
    var _c = choices(r, [{t: "$V_{" + fmt(k) + "}$ に並列", v: "p" + fmt(k)}, {t: "$V_{" + fmt(o) + "}$ に並列", v: "p" + fmt(o), why: "最大目盛の電流の大きい方につないだ（逃がすのは小さい方）"}, {t: "$V_{" + fmt(k) + "}$ に直列", v: "s" + fmt(k), why: "直列では、2台の電流は同じままで差ができない"}, {t: "$V_{" + fmt(o) + "}$ に直列", v: "s" + fmt(o), why: "直列では、2台の電流は同じままで差ができない"}]);
    return {form: "u67s3which", text: "図のように、最大目盛 $" + qv(V1, "V") + "$・内部抵抗 $" + qv(q1, "kO") + "$ の電圧計 $V_1$ と、最大目盛 $" + qv(V2, "V") + "$・内部抵抗 $" + qv(q2, "kO") + "$ の電圧計 $V_2$ を直列にします。両方を最大目盛まで振らせるには、抵抗をどうつなぎますか。", fig: {kind: "u67s3vs", L: tbU67s3_fig({"src":"{E}","v1":"","v2":"","q1":"{r}_1","q2":"{r}_2"}, [["q1", "{r}_1=" + fmt(q1) + " kΩ"], ["q2", "{r}_2=" + fmt(q2) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["最大目盛の電流　$V_1$：$" + qv(I1, "mA") + "$、$V_2$：$" + qv(I2, "mA") + "$", "小さい方の $V_{" + fmt(k) + "}$ に並列につなぎ、差の電流を逃がす"], chk: {form: "u67s3which", p: {V1: V1, V2: V2, q1: q1, q2: q2}}};
  }
  throw new Error("u67s3which：条件に合う数字が見つからない");
}
function tbU67s3_Qval(r){
  var gcd = tbU67s3_gcd, ratio = tbU67s3_ratio, par = tbU67s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V1 = pick(r, [10,20,30,50,100,150,200,300]);
    var V2 = pick(r, [10,20,30,50,100,150,200,300]);
    var q1 = pick(r, [5,10,20,25,30,40,50,100]);
    var q2 = pick(r, [5,10,20,25,30,40,50,100]);
    var I1 = (V1 / q1);
    var I2 = (V2 / q2);
    var Rp = (I1 < I2 ? V1 / (I2 - I1) : V2 / (I1 - I2));
    if (!(nice(I1) && nice(I2) && I1 != I2 && nice(Rp))) continue;
    var ok = (Rp);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s3_three4(ok, [{x: (I1 < I2 ? V1 / I2 : V2 / I1), why: "抵抗の電流を、差でなく大きい方の電流にした", w: 0, cut: 1}, {x: (I1 < I2 ? V1 / I1 : V2 / I2), why: "抵抗の電流を、その計器の電流にした（それは内部抵抗）", w: 1, cut: 1}, {x: (I1 < I2 ? V2 / (I2 - I1) : V1 / (I1 - I2)), why: "もう片方の計器の電圧で割った", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "kO", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s3val", text: "図のように、最大目盛 $" + qv(V1, "V") + "$・内部抵抗 $" + qv(q1, "kO") + "$ の電圧計 $V_1$ と、最大目盛 $" + qv(V2, "V") + "$・内部抵抗 $" + qv(q2, "kO") + "$ の電圧計 $V_2$ を直列にします。両方を最大目盛まで振らせるために、片方に並列につなぐ抵抗は何 kΩ ですか。", fig: {kind: "u67s3vs", L: tbU67s3_fig({"src":"{E}","v1":"","v2":"","q1":"{r}_1","q2":"{r}_2"}, [["q1", "{r}_1=" + fmt(q1) + " kΩ"], ["q2", "{r}_2=" + fmt(q2) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["最大目盛の電流　$V_1$：$" + qv(I1, "mA") + "$、$V_2$：$" + qv(I2, "mA") + "$　小さい方に並列", "その計器の最大目盛の電圧 ÷ 電流の差　$" + qv(ok, "kO") + "$"], chk: {form: "u67s3val", p: {V1: V1, V2: V2, q1: q1, q2: q2}}};
  }
  throw new Error("u67s3val：条件に合う数字が見つからない");
}
function tbU67s3_Qamm(r){
  var gcd = tbU67s3_gcd, ratio = tbU67s3_ratio, par = tbU67s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I1 = pick(r, [1,2,3,4,5,10]);
    var I2 = pick(r, [1,2,3,4,5,10]);
    var r1 = pick(r, [2,4,5,8,10,20,25,50]);
    var r2 = pick(r, [2,4,5,8,10,20,25,50]);
    var U1 = (I1 * r1);
    var U2 = (I2 * r2);
    var Rs = (I1 * r1 < I2 * r2 ? (I2 * r2 - I1 * r1) / I1 : (I1 * r1 - I2 * r2) / I2);
    if (!(I1 * r1 != I2 * r2 && nice(Rs) && Rs >= 1)) continue;
    var ok = (Rs);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s3_three4(ok, [{x: (I1 * r1 < I2 * r2 ? (I2 * r2 - I1 * r1) / I2 : (I1 * r1 - I2 * r2) / I1), why: "差の電圧を、もう片方の計器の電流で割った", w: 0, cut: 0}, {x: (I1 * r1 < I2 * r2 ? I2 * r2 - I1 * r1 : I1 * r1 - I2 * r2), why: "差の電圧（mV）で止めた", w: 1, cut: 1}, {x: (I1 * r1 < I2 * r2 ? I2 * r2 / I1 : I1 * r1 / I2), why: "差でなく、大きい方の電圧で割った", w: 2, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s3amm", text: "図のように、最大目盛 $" + qv(I1, "A") + "$・内部抵抗 $" + fmt(r1) + "\\,\\mathrm{m\\Omega}$ の電流計 $A_1$ と、最大目盛 $" + qv(I2, "A") + "$・内部抵抗 $" + fmt(r2) + "\\,\\mathrm{m\\Omega}$ の電流計 $A_2$ を並列にします。両方を最大目盛まで振らせるために、最大目盛の電圧の小さい方に直列につなぐ抵抗は何 mΩ ですか。", fig: {kind: "u67s3pa", L: tbU67s3_fig({"src":"{E}","v1":"","v2":"","q1":"{r}_1","q2":"{r}_2"}, [["a1", ""], ["a2", ""], ["src", "{E}"], ["rl", "負荷"], ["r1", "{r}_1=" + fmt(r1) + " mΩ"], ["r2", "{r}_2=" + fmt(r2) + " mΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["最大目盛の電圧　$A_1$：$" + fmt(U1) + "\\,\\mathrm{mV}$、$A_2$：$" + fmt(U2) + "\\,\\mathrm{mV}$　小さい方に直列", "差の電圧 ÷ その計器の最大目盛の電流　$" + fmt(ok) + "\\,\\mathrm{m\\Omega}$"], chk: {form: "u67s3amm", p: {I1: I1, I2: I2, r1: r1, r2: r2}}};
  }
  throw new Error("u67s3amm：条件に合う数字が見つからない");
}
// 67-4 平衡したブリッジの電源の電流 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u67_s4.py から作った。手で直さない（データを直して作り直す）。）
function tbU67s4_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU67s4_ratio(a){ var g = a.reduce(function(x, y){ return tbU67s4_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU67s4_par(a, b){ return a * b / (a + b); }
function tbU67s4_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU67s4_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU67s4_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU67s4_Qcur(r){
  var gcd = tbU67s4_gcd, ratio = tbU67s4_ratio, par = tbU67s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R1 = pick(r, [1,2,3,4,5,6,8,10]);
    var R2 = pick(r, [1,2,3,4,5,6,8,10]);
    var R3 = pick(r, [1,2,3,4,5,6,8,10]);
    var E = pick(r, [6,9,10,12,15,20,24,30,60]);
    var R4 = (R2 * R3 / R1);
    var Ra = (R1 + R3);
    var Rb = (R2 * R3 / R1 + R2);
    var I = (E * (R1 + R3 + R2 + R2 * R3 / R1) / ((R1 + R3) * (R2 + R2 * R3 / R1)));
    if (!(nice(R4) && R4 >= 1 && nice(I) && R1 != R2)) continue;
    var ok = (I);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s4_three4(ok, [{x: (E / Ra), why: "左の列だけで割った（2つの列の並列）", w: 0, cut: 1}, {x: (E / Rb), why: "右の列だけで割った（2つの列の並列）", w: 1, cut: 1}, {x: (E / (Ra + Rb)), why: "4つを直列として足した", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "mA", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s4cur", text: "図のブリッジで、$R_1 = " + qv(R1, "kO") + "$、$R_2 = " + qv(R2, "kO") + "$、$R_3 = " + qv(R3, "kO") + "$、$R_4 = " + qv(R4, "kO") + "$ で、検流計は 0 を示しています。電源は $" + qv(E, "V") + "$ です。電源の側の電流計の指示は何 mA ですか。", fig: {kind: "u67s4b4", L: tbU67s4_fig({"src":"{E}","a":"","g":"","r1":"{R}_1","r2":"{R}_2","r3":"{R}_3","r4":"{R}_4"}, [["src", "{E}=" + fmt(E) + " V"], ["r1", "{R}_1=" + fmt(R1) + " kΩ"], ["r2", "{R}_2=" + fmt(R2) + " kΩ"], ["r3", "{R}_3=" + fmt(R3) + " kΩ"], ["r4", "{R}_4=" + fmt(R4) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["平衡なので真ん中を外す　左の列 $" + qv(Ra, "kO") + "$、右の列 $" + qv(Rb, "kO") + "$", "$\\dfrac{" + fmt(E) + "}{" + fmt(Ra) + "} + \\dfrac{" + fmt(E) + "}{" + fmt(Rb) + "} = " + qv(ok, "mA") + "$"], chk: {form: "u67s4cur", p: {R1: R1, R2: R2, R3: R3, E: E}}};
  }
  throw new Error("u67s4cur：条件に合う数字が見つからない");
}
function tbU67s4_Qsl(r){
  var gcd = tbU67s4_gcd, ratio = tbU67s4_ratio, par = tbU67s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R1 = pick(r, [1,2,3,4,5,6,8,10]);
    var R2 = pick(r, [1,2,3,4,5,6,8,10]);
    var R4 = pick(r, [1,2,3,4,5,6,8,10]);
    var ac = pick(r, [1,2,3,4,5,6,8,10]);
    var bc = pick(r, [1,2,3,4,5,6,8,10]);
    var E = pick(r, [6,9,10,12,15,20,24,30,60]);
    var Rx = (R2 * (R4 + ac) / R1 - bc);
    var Ra = (R1 + R4 + ac);
    var Rb = (R2 * (R4 + ac) / R1 + R2);
    var I = (E / (R1 + R4 + ac) + E / (R2 * (R4 + ac) / R1 + R2));
    if (!(nice(Rx) && Rx >= 1 && nice(I) && nice(E / Ra) && nice(E / Rb))) continue;
    var ok = (I);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s4_three4(ok, [{x: (E / Ra), why: "左の列だけで割った", w: 0, cut: 1}, {x: (E / Rb), why: "右の列だけで割った", w: 1, cut: 1}, {x: (E / (R1 + R4) + E / (R2 + R2 * (R4 + ac) / R1 - bc)), why: "すべり抵抗器の分を列に足していない", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "mA", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s4sl", text: "すべり抵抗器のあるブリッジで、$R_1 = " + qv(R1, "kO") + "$、$R_2 = " + qv(R2, "kO") + "$、$R_4 = " + qv(R4, "kO") + "$、$R_x = " + qv(Rx, "kO") + "$、$R_{ac} = " + qv(ac, "kO") + "$、$R_{bc} = " + qv(bc, "kO") + "$ で平衡しています。電源は $" + qv(E, "V") + "$ です。電源の側の電流計の指示は何 mA ですか。", fig: {kind: "u67s4br", L: tbU67s4_fig({"src":"{E}","a":"","g":"","r1":"{R}_1","r2":"{R}_2","r3":"{R}_3","r4":"{R}_4"}, [["src", "{E}=" + fmt(E) + " V"], ["rac", "{R}_ac"], ["rbc", "{R}_bc"], ["rx", "{R}_x"], ["r1", "{R}_1=" + fmt(R1) + " kΩ"], ["r2", "{R}_2=" + fmt(R2) + " kΩ"], ["r4", "{R}_4=" + fmt(R4) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["左の列 $" + fmt(R1) + " + " + fmt(R4) + " + " + fmt(ac) + " = " + qv(Ra, "kO") + "$、右の列 $" + fmt(R2) + " + " + fmt(Rx) + " + " + fmt(bc) + " = " + qv(Rb, "kO") + "$", "$\\dfrac{" + fmt(E) + "}{" + fmt(Ra) + "} + \\dfrac{" + fmt(E) + "}{" + fmt(Rb) + "} = " + qv(ok, "mA") + "$"], chk: {form: "u67s4sl", p: {R1: R1, R2: R2, R4: R4, ac: ac, bc: bc, E: E}}};
  }
  throw new Error("u67s4sl：条件に合う数字が見つからない");
}
function tbU67s4_Qinv(r){
  var gcd = tbU67s4_gcd, ratio = tbU67s4_ratio, par = tbU67s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R1 = pick(r, [1,2,3,4,5,6,8,10]);
    var R2 = pick(r, [1,2,3,4,5,6,8,10]);
    var R3 = pick(r, [1,2,3,4,5,6,8,10]);
    var I = pick(r, [1,2,3,4,5,6,10]);
    var R4 = (R2 * R3 / R1);
    var Ra = (R1 + R3);
    var Rb = (R2 * R3 / R1 + R2);
    var E = (I * (R1 + R3) * (R2 + R2 * R3 / R1) / (R1 + R3 + R2 + R2 * R3 / R1));
    if (!(nice(R4) && R4 >= 1 && nice(E) && R1 != R2)) continue;
    var ok = (E);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s4_three4(ok, [{x: (I * Ra), why: "左の列だけを掛けた（2つの列の並列）", w: 0, cut: 1}, {x: (I * Rb), why: "右の列だけを掛けた（2つの列の並列）", w: 1, cut: 1}, {x: (I * (Ra + Rb)), why: "4つを直列として足した", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s4inv", text: "図のブリッジで、$R_1 = " + qv(R1, "kO") + "$、$R_2 = " + qv(R2, "kO") + "$、$R_3 = " + qv(R3, "kO") + "$、$R_4 = " + qv(R4, "kO") + "$ で、検流計は 0 を示しています。電源の側の電流計は $" + fmt(I) + "\\,\\mathrm{mA}$ を示しました。電源の電圧は何 V ですか。", fig: {kind: "u67s4b4", L: tbU67s4_fig({"src":"{E}","a":"","g":"","r1":"{R}_1","r2":"{R}_2","r3":"{R}_3","r4":"{R}_4"}, [["r1", "{R}_1=" + fmt(R1) + " kΩ"], ["r2", "{R}_2=" + fmt(R2) + " kΩ"], ["r3", "{R}_3=" + fmt(R3) + " kΩ"], ["r4", "{R}_4=" + fmt(R4) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["平衡なので真ん中を外す　$" + qv(Ra, "kO") + "$ と $" + qv(Rb, "kO") + "$ の並列", "$E = " + fmt(I) + " \\times \\dfrac{" + fmt(Ra) + " \\times " + fmt(Rb) + "}{" + fmt(Ra) + " + " + fmt(Rb) + "} = " + qv(ok, "V") + "$"], chk: {form: "u67s4inv", p: {R1: R1, R2: R2, R3: R3, I: I}}};
  }
  throw new Error("u67s4inv：条件に合う数字が見つからない");
}
// 67-5 計器の損失から誤差率 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u67_s5.py から作った。手で直さない（データを直して作り直す）。）
function tbU67s5_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU67s5_ratio(a){ var g = a.reduce(function(x, y){ return tbU67s5_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU67s5_par(a, b){ return a * b / (a + b); }
function tbU67s5_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU67s5_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU67s5_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU67s5_Qf1(r){
  var gcd = tbU67s5_gcd, ratio = tbU67s5_ratio, par = tbU67s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var ra = pick(r, [0.1,0.2,0.5,1,2,4,5]);
    var R0 = pick(r, [10,20,40,50,100,200,400,500]);
    var p = (ra / R0 * 100);
    if (!(nice(p) && p >= 0.05 && p <= 10)) continue;
    var ok = (p);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s5_three4(ok, [{x: (ra / R0), why: "100 を掛けていない", w: 0, cut: 1}, {x: (ra / (R0 + ra) * 100), why: "測った値で割った（割るのは真の値）", w: 1, cut: 0}, {x: (R0 / ra), why: "割る順が逆", w: 2, cut: 0}, {x: (ra), why: "誤差（内部抵抗）で止めた", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s5f1", text: "図1 のように電圧計を電源の側につないで、負荷 $R = " + fmt(R0) + "\\,\\Omega$ の電力を測ります。電流計の内部抵抗は $" + fmt(ra) + "\\,\\Omega$ で、電圧計の電流は考えません。測った電力の誤差率は何 % ですか。", fig: {kind: "u67s5f1", L: tbU67s5_fig({"src":"{E}","v":"","a":"","ra":"{r}_a","rl":"{R}"}, [["ra", "{r}_a=" + fmt(ra) + " Ω"], ["rl", "{R}=" + fmt(R0) + " Ω"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["測った電力 $I^2 (" + fmt(ra) + " + " + fmt(R0) + ")$、真の電力 $I^2 \\times " + fmt(R0) + "$", "$\\dfrac{" + fmt(ra) + "}{" + fmt(R0) + "} \\times 100 = " + fmt(ok) + "\\,\\%$"], chk: {form: "u67s5f1", p: {ra: ra, R0: R0}}};
  }
  throw new Error("u67s5f1：条件に合う数字が見つからない");
}
function tbU67s5_Qf2(r){
  var gcd = tbU67s5_gcd, ratio = tbU67s5_ratio, par = tbU67s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R0 = pick(r, [10,20,40,50,100,200,400,500]);
    var rv = pick(r, [10,20,25,50,100,200]);
    var p = (R0 / (rv * 1000) * 100);
    if (!(nice(p) && p >= 0.01 && p <= 10)) continue;
    var ok = (p);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s5_three4(ok, [{x: (R0 / (rv * 1000)), why: "100 を掛けていない", w: 0, cut: 1}, {x: (R0 / rv * 100), why: "kΩ を Ω に直していない", w: 1, cut: 1}, {x: (rv * 1000 / R0), why: "割る順が逆", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s5f2", text: "図2 のように電圧計を負荷の側につないで、負荷 $R = " + fmt(R0) + "\\,\\Omega$ の電力を測ります。電圧計の内部抵抗は $" + qv(rv, "kO") + "$ で、電流計の内部抵抗は考えません。測った電力の誤差率は何 % ですか。", fig: {kind: "u67s5f2", L: tbU67s5_fig({"src":"{E}","v":"","a":"","ra":"{r}_a","rl":"{R}"}, [["src", "{E}"], ["v", ""], ["a", ""], ["rv", "{r}_v=" + fmt(rv) + " kΩ"], ["rl", "{R}=" + fmt(R0) + " Ω"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["測った電力 $V^2 (\\dfrac{1}{" + fmt(R0) + "} + \\dfrac{1}{" + fmt(rv * 1000) + "})$、真の電力 $\\dfrac{V^2}{" + fmt(R0) + "}$", "$\\dfrac{" + fmt(R0) + "}{" + fmt(rv * 1000) + "} \\times 100 = " + fmt(ok) + "\\,\\%$"], chk: {form: "u67s5f2", p: {R0: R0, rv: rv}}};
  }
  throw new Error("u67s5f2：条件に合う数字が見つからない");
}
function tbU67s5_Qcmp(r){
  var gcd = tbU67s5_gcd, ratio = tbU67s5_ratio, par = tbU67s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var ra = pick(r, [0.1,0.2,0.5,1,2,4,5]);
    var R0 = pick(r, [10,20,40,50,100,200,400,500]);
    var rv = pick(r, [10,20,50,100]);
    var p1 = (ra / R0);
    var p2 = (R0 / (rv * 1000));
    var k = (ra / R0 < R0 / (rv * 1000) ? 1 : 2);
    var o = (ra / R0 < R0 / (rv * 1000) ? 2 : 1);
    if (!(ra / R0 != R0 / (rv * 1000) && nice(ra / R0 * 100) && nice(R0 / (rv * 1000) * 100))) continue;
    var _c = choices(r, [{t: "図" + fmt(k), v: "f" + fmt(k)}, {t: "図" + fmt(o), v: "f" + fmt(o), why: "誤差率は図1 が $\\dfrac{r_a}{R}$、図2 が $\\dfrac{R}{r_v}$。数を入れて比べる"}, {t: "どちらも同じ", v: "eq", why: "図1 は $\\dfrac{r_a}{R}$、図2 は $\\dfrac{R}{r_v}$ で、この数では違う"}, {t: "どちらも 0", v: "zero", why: "計器の損失があるので、誤差は 0 にならない"}]);
    return {form: "u67s5cmp", text: "$" + fmt(R0) + "\\,\\Omega$ の負荷の電力を、内部抵抗 $" + fmt(ra) + "\\,\\Omega$ の電流計と内部抵抗 $" + qv(rv, "kO") + "$ の電圧計で測ります。図1（電圧計を電源の側）と図2（電圧計を負荷の側）のどちらの誤差率が小さいですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["図1：$\\dfrac{" + fmt(ra) + "}{" + fmt(R0) + "} \\times 100 = " + fmt(ra / R0 * 100) + "\\,\\%$、図2：$\\dfrac{" + fmt(R0) + "}{" + fmt(rv * 1000) + "} \\times 100 = " + fmt(R0 / (rv * 1000) * 100) + "\\,\\%$", "小さいのは図" + fmt(k)], chk: {form: "u67s5cmp", p: {ra: ra, R0: R0, rv: rv}}};
  }
  throw new Error("u67s5cmp：条件に合う数字が見つからない");
}
// 67-6 電圧計をつなぐと変わる電圧 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u67_s6.py から作った。手で直さない（データを直して作り直す）。）
function tbU67s6_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU67s6_ratio(a){ var g = a.reduce(function(x, y){ return tbU67s6_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU67s6_par(a, b){ return a * b / (a + b); }
function tbU67s6_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU67s6_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU67s6_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU67s6_Qrd(r){
  var gcd = tbU67s6_gcd, ratio = tbU67s6_ratio, par = tbU67s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var E0 = pick(r, [10,12,20,24,30,40,50,60,90,100]);
    var R1 = pick(r, [2,4,5,10,15,20,30,40,50,60]);
    var R2 = pick(r, [2,4,5,10,15,20,30,40,50,60]);
    var rv = pick(r, [2,4,5,10,15,20,30,40,50,60]);
    var Rp = (R2 * rv / (R2 + rv));
    var V = (E0 * (R2 * rv / (R2 + rv)) / (R1 + R2 * rv / (R2 + rv)));
    if (!(nice(Rp) && nice(V) && nice(E0 * R2 / (R1 + R2)) && V != E0 * R2 / (R1 + R2))) continue;
    var ok = (V);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s6_three4(ok, [{x: (E0 * R2 / (R1 + R2)), why: "電圧計の内部抵抗を考えていない（それは真の値）", w: 0, cut: 1}, {x: (E0 * R1 / (R1 + Rp)), why: "$R_1$ の電圧と取り違えた", w: 1, cut: 0}, {x: (E0 * Rp / R1), why: "分圧で、全体の抵抗で割らず $R_1$ で割った", w: 2, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s6rd", text: "図のように、$" + qv(E0, "V") + "$ の電源に $R_1 = " + qv(R1, "kO") + "$ と $R_2 = " + qv(R2, "kO") + "$ を直列にし、$R_2$ の電圧を、全体の抵抗 $" + qv(rv, "kO") + "$ の電圧計で測ります。電圧計の指示は何 V ですか。", fig: {kind: "u67s6dv", L: tbU67s6_fig({"src":"{E}","r1":"{R}_1","r2":"{R}_2","v":"","rv":"{r}_v"}, [["src", "{E}=" + fmt(E0) + " V"], ["r1", "{R}_1=" + fmt(R1) + " kΩ"], ["r2", "{R}_2=" + fmt(R2) + " kΩ"], ["rv", "{r}_v=" + fmt(rv) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$R_2$ と電圧計の並列　$\\dfrac{" + fmt(R2) + " \\times " + fmt(rv) + "}{" + fmt(R2) + " + " + fmt(rv) + "} = " + qv(Rp, "kO") + "$", "分圧　$" + fmt(E0) + " \\times \\dfrac{" + fmt(Rp) + "}{" + fmt(R1) + " + " + fmt(Rp) + "} = " + qv(ok, "V") + "$"], chk: {form: "u67s6rd", p: {E0: E0, R1: R1, R2: R2, rv: rv}}};
  }
  throw new Error("u67s6rd：条件に合う数字が見つからない");
}
function tbU67s6_Qdif(r){
  var gcd = tbU67s6_gcd, ratio = tbU67s6_ratio, par = tbU67s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var E0 = pick(r, [10,12,20,24,30,40,50,60,90,100]);
    var R1 = pick(r, [2,4,5,10,15,20,30,40,50,60]);
    var R2 = pick(r, [2,4,5,10,15,20,30,40,50,60]);
    var rv = pick(r, [2,4,5,10,15,20,30,40,50,60]);
    var T = (E0 * R2 / (R1 + R2));
    var V = (E0 * (R2 * rv / (R2 + rv)) / (R1 + R2 * rv / (R2 + rv)));
    var D = (E0 * R2 / (R1 + R2) - E0 * (R2 * rv / (R2 + rv)) / (R1 + R2 * rv / (R2 + rv)));
    if (!(nice(T) && nice(V) && D > 0)) continue;
    var ok = (D);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s6_three4(ok, [{x: (T), why: "真の値で止めた（読みを引いていない）", w: 0, cut: 1}, {x: (V), why: "読みで止めた（真の値との差を出していない）", w: 1, cut: 1}, {x: (T + V), why: "差でなく和にした", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s6dif", text: "図のように、$" + qv(E0, "V") + "$ の電源に $R_1 = " + qv(R1, "kO") + "$ と $R_2 = " + qv(R2, "kO") + "$ を直列にし、$R_2$ の電圧を、全体の抵抗 $" + qv(rv, "kO") + "$ の電圧計で測ります。電圧計の指示は、電圧計をつなぐ前の真の値より何 V 小さいですか。", fig: {kind: "u67s6dv", L: tbU67s6_fig({"src":"{E}","r1":"{R}_1","r2":"{R}_2","v":"","rv":"{r}_v"}, [["src", "{E}=" + fmt(E0) + " V"], ["r1", "{R}_1=" + fmt(R1) + " kΩ"], ["r2", "{R}_2=" + fmt(R2) + " kΩ"], ["rv", "{r}_v=" + fmt(rv) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["真の値　$" + fmt(E0) + " \\times \\dfrac{" + fmt(R2) + "}{" + fmt(R1) + " + " + fmt(R2) + "} = " + qv(T, "V") + "$　読み $" + qv(V, "V") + "$", "$" + fmt(T) + " - " + fmt(V) + " = " + qv(ok, "V") + "$"], chk: {form: "u67s6dif", p: {E0: E0, R1: R1, R2: R2, rv: rv}}};
  }
  throw new Error("u67s6dif：条件に合う数字が見つからない");
}
function tbU67s6_Qinv(r){
  var gcd = tbU67s6_gcd, ratio = tbU67s6_ratio, par = tbU67s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var E0 = pick(r, [10,12,20,24,30,40,50,60,90,100]);
    var R1 = pick(r, [2,4,5,10,15,20,30,40,50,60]);
    var R2 = pick(r, [2,4,5,10,15,20,30,40,50,60]);
    var rv = pick(r, [2,4,5,10,15,20,30,40,50,60]);
    var V = (E0 * (R2 * rv / (R2 + rv)) / (R1 + R2 * rv / (R2 + rv)));
    var Rp = (R2 * rv / (R2 + rv));
    if (!(nice(V) && nice(Rp) && V != E0 * R2 / (R1 + R2))) continue;
    var ok = (rv);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s6_three4(ok, [{x: (Rp), why: "並列の合成抵抗で止めた（電圧計の抵抗に戻していない）", w: 0, cut: 1}, {x: (R2 * Rp / (R2 + Rp)), why: "並列を戻す時、また並列の式（和で割る）にした", w: 1, cut: 0}, {x: (R2 - Rp), why: "並列を戻す時、差で止めた（$R_2 \\times$ 合成 ÷ 差）", w: 2, cut: 1}, {x: (R2 + Rp), why: "並列でなく直列として戻した", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "kO", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s6inv", text: "図のように、$" + qv(E0, "V") + "$ の電源に $R_1 = " + qv(R1, "kO") + "$ と $R_2 = " + qv(R2, "kO") + "$ を直列にし、$R_2$ の電圧を電圧計で測ると $" + qv(V, "V") + "$ を示しました。電圧計の全体の抵抗は何 kΩ ですか。", fig: {kind: "u67s6dv", L: tbU67s6_fig({"src":"{E}","r1":"{R}_1","r2":"{R}_2","v":"","rv":"{r}_v"}, [["src", "{E}=" + fmt(E0) + " V"], ["r1", "{R}_1=" + fmt(R1) + " kΩ"], ["r2", "{R}_2=" + fmt(R2) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["分圧から、$R_2$ と電圧計の並列の合成　$" + fmt(R1) + " \\times \\dfrac{" + fmt(V) + "}{" + fmt(E0) + " - " + fmt(V) + "} = " + qv(Rp, "kO") + "$", "並列を戻す　$\\dfrac{" + fmt(R2) + " \\times " + fmt(Rp) + "}{" + fmt(R2) + " - " + fmt(Rp) + "} = " + qv(ok, "kO") + "$"], chk: {form: "u67s6inv", p: {E0: E0, R1: R1, R2: R2, rv: rv}}};
  }
  throw new Error("u67s6inv：条件に合う数字が見つからない");
}
// 67-7 ブリッジの誤差率の和 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u67_s7.py から作った。手で直さない（データを直して作り直す）。）
function tbU67s7_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU67s7_ratio(a){ var g = a.reduce(function(x, y){ return tbU67s7_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU67s7_par(a, b){ return a * b / (a + b); }
function tbU67s7_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU67s7_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU67s7_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU67s7_threen(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU67s7_three4n(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU67s7_Qsum(r){
  var gcd = tbU67s7_gcd, ratio = tbU67s7_ratio, par = tbU67s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var e1 = pick(r, [-3,-2,-1,1,2,3]);
    var e2 = pick(r, [-3,-2,-1,1,2,3]);
    var e3 = pick(r, [-3,-2,-1,1,2,3]);
    var ex = (e2 + e3 - e1);
    if (!(ex != 0 && e1 + e2 + e3 != ex && e2 + e3 != ex)) continue;
    var ok = (ex);
    if (!(isFinite(ok) && nice(ok))) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s7_three4n(ok, [{x: (e1 + e2 + e3), why: "3つとも足した（割った物は引く）", w: 0, cut: 0}, {x: (e2 + e3), why: "割った物の $R_1$ の誤差率を入れていない", w: 1, cut: 1}, {x: (e2 - e1), why: "$R_3$ の誤差率を入れていない", w: 2, cut: 1}, {x: (e1 - e2 - e3), why: "足す物と引く物を逆にした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s7sum", text: "図のブリッジで $R_x = \\dfrac{R_2 R_3}{R_1}$ を出します。$R_1$・$R_2$・$R_3$ の誤差率がそれぞれ $" + fmt(e1) + "\\,\\%$・$" + fmt(e2) + "\\,\\%$・$" + fmt(e3) + "\\,\\%$ の時、$R_x$ の誤差率はおよそ何 % ですか。", fig: {kind: "u67s7br", L: tbU67s7_fig({"src":"{E}","g":"","r1":"{R}_1","r2":"{R}_2","r3":"{R}_3","rx":"{R}_x"}, [["r1", "{R}_1（" + fmt(e1) + " %）"], ["r2", "{R}_2（" + fmt(e2) + " %）"], ["r3", "{R}_3（" + fmt(e3) + " %）"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["掛けた物（$R_2$・$R_3$）は足す、割った物（$R_1$）は引く", "$(" + fmt(e2) + ") + (" + fmt(e3) + ") - (" + fmt(e1) + ") = " + fmt(ok) + "\\,\\%$"], chk: {form: "u67s7sum", p: {e1: e1, e2: e2, e3: e3}}};
  }
  throw new Error("u67s7sum：条件に合う数字が見つからない");
}
function tbU67s7_Qrule(r){
  var gcd = tbU67s7_gcd, ratio = tbU67s7_ratio, par = tbU67s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var s = pick(r, [0,1]);
    var _c = choices(r, [{t: "掛けた物の誤差率は足し、割った物の誤差率は引く", v: "ok"}, {t: "掛けた物の誤差率は掛け、割った物の誤差率は割る", v: "mul", why: "1 + 誤差率の形で開くと、小さい数どうしの積は消えて、足し引きになる"}, {t: "どれも足す", v: "add", why: "割った物は $\\dfrac{1}{1 + \\varepsilon}$ がおよそ $1 - \\varepsilon$ なので引く"}, {t: "いちばん大きい誤差率がそのまま答えになる", v: "max", why: "誤差率は足し引きで合わさる"}]);
    return {form: "u67s7rule", text: "誤差率が小さい時、掛けた物と割った物の誤差率から、答えの誤差率をおよそ出す決まりはどれですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["$(1 + a)(1 + b) = 1 + a + b + ab$　$ab$ は小さいので消す", "$\\dfrac{1}{1 + c}$ はおよそ $1 - c$　割った物は引く"], chk: {form: "u67s7rule", p: {s: s}}};
  }
  throw new Error("u67s7rule：条件に合う数字が見つからない");
}
function tbU67s7_Qinv(r){
  var gcd = tbU67s7_gcd, ratio = tbU67s7_ratio, par = tbU67s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var e1 = pick(r, [-3,-2,-1,1,2,3]);
    var e3 = pick(r, [-3,-2,-1,1,2,3]);
    var ex = pick(r, [-3,-2,-1,1,2,3]);
    var e2 = (ex - e3 + e1);
    if (!(e2 != 0 && e2 >= -5 && e2 <= 5 && ex + e3 - e1 != e2)) continue;
    var ok = (e2);
    if (!(isFinite(ok) && nice(ok))) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU67s7_three4n(ok, [{x: (ex - e3 - e1), why: "割った物の $R_1$ の誤差率を引いたまま戻した（移すと足す）", w: 0, cut: 0}, {x: (ex - e3), why: "$R_1$ の誤差率を入れていない", w: 1, cut: 1}, {x: (ex + e1), why: "$R_3$ の誤差率を入れていない", w: 2, cut: 1}, {x: (ex + e3 - e1), why: "$R_3$ の誤差率を移す時、引かずに足した", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u67s7inv", text: "図のブリッジで $R_x = \\dfrac{R_2 R_3}{R_1}$ を出します。$R_1$・$R_3$ の誤差率は $" + fmt(e1) + "\\,\\%$・$" + fmt(e3) + "\\,\\%$ で、$R_x$ の誤差率はおよそ $" + fmt(ex) + "\\,\\%$ でした。$R_2$ の誤差率はおよそ何 % ですか。", fig: {kind: "u67s7br", L: tbU67s7_fig({"src":"{E}","g":"","r1":"{R}_1","r2":"{R}_2","r3":"{R}_3","rx":"{R}_x"}, [["r1", "{R}_1（" + fmt(e1) + " %）"], ["r3", "{R}_3（" + fmt(e3) + " %）"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\varepsilon_x = \\varepsilon_2 + \\varepsilon_3 - \\varepsilon_1$ なので $\\varepsilon_2 = \\varepsilon_x - \\varepsilon_3 + \\varepsilon_1$", "$(" + fmt(ex) + ") - (" + fmt(e3) + ") + (" + fmt(e1) + ") = " + fmt(ok) + "\\,\\%$"], chk: {form: "u67s7inv", p: {e1: e1, e3: e3, ex: ex}}};
  }
  throw new Error("u67s7inv：条件に合う数字が見つからない");
}
var GEN = {
  // 67-1 多重範囲の電流計
  1: function(r, lv){ return pick(r, lv && {b: [tbU67s1_Qsum, tbU67s1_Qsum, tbU67s1_Qsum], c: [tbU67s1_Qr2, tbU67s1_Qr2], a: [tbU67s1_Qr1, tbU67s1_Qr1]}[lv] || [tbU67s1_Qsum, tbU67s1_Qsum, tbU67s1_Qsum, tbU67s1_Qr2, tbU67s1_Qr2, tbU67s1_Qr1, tbU67s1_Qr1])(r); },
  // 67-2 内部抵抗で変わる読み
  2: function(r, lv){ return pick(r, lv && {b: [tbU67s2_Qrd, tbU67s2_Qrd, tbU67s2_Qrd], c: [tbU67s2_Qcur, tbU67s2_Qcur], a: [tbU67s2_Qtwo, tbU67s2_Qtwo]}[lv] || [tbU67s2_Qrd, tbU67s2_Qrd, tbU67s2_Qrd, tbU67s2_Qcur, tbU67s2_Qcur, tbU67s2_Qtwo, tbU67s2_Qtwo])(r); },
  // 67-3 2台の計器を両方とも最大目盛に
  3: function(r, lv){ return pick(r, lv && {b: [tbU67s3_Qwhich, tbU67s3_Qwhich], c: [tbU67s3_Qval, tbU67s3_Qval, tbU67s3_Qval], a: [tbU67s3_Qamm, tbU67s3_Qamm]}[lv] || [tbU67s3_Qwhich, tbU67s3_Qwhich, tbU67s3_Qval, tbU67s3_Qval, tbU67s3_Qval, tbU67s3_Qamm, tbU67s3_Qamm])(r); },
  // 67-4 平衡したブリッジの電源の電流
  4: function(r, lv){ return pick(r, lv && {b: [tbU67s4_Qcur, tbU67s4_Qcur, tbU67s4_Qcur], c: [tbU67s4_Qsl, tbU67s4_Qsl], a: [tbU67s4_Qinv, tbU67s4_Qinv]}[lv] || [tbU67s4_Qcur, tbU67s4_Qcur, tbU67s4_Qcur, tbU67s4_Qsl, tbU67s4_Qsl, tbU67s4_Qinv, tbU67s4_Qinv])(r); },
  // 67-5 計器の損失から誤差率
  5: function(r, lv){ return pick(r, lv && {b: [tbU67s5_Qf1, tbU67s5_Qf1, tbU67s5_Qf1], c: [tbU67s5_Qf2, tbU67s5_Qf2], a: [tbU67s5_Qcmp, tbU67s5_Qcmp]}[lv] || [tbU67s5_Qf1, tbU67s5_Qf1, tbU67s5_Qf1, tbU67s5_Qf2, tbU67s5_Qf2, tbU67s5_Qcmp, tbU67s5_Qcmp])(r); },
  // 67-6 電圧計をつなぐと変わる電圧
  6: function(r, lv){ return pick(r, lv && {b: [tbU67s6_Qrd, tbU67s6_Qrd, tbU67s6_Qrd], c: [tbU67s6_Qdif, tbU67s6_Qdif], a: [tbU67s6_Qinv, tbU67s6_Qinv]}[lv] || [tbU67s6_Qrd, tbU67s6_Qrd, tbU67s6_Qrd, tbU67s6_Qdif, tbU67s6_Qdif, tbU67s6_Qinv, tbU67s6_Qinv])(r); },
  // 67-7 ブリッジの誤差率の和
  7: function(r, lv){ return pick(r, lv && {b: [tbU67s7_Qsum, tbU67s7_Qsum, tbU67s7_Qsum], c: [tbU67s7_Qrule, tbU67s7_Qrule], a: [tbU67s7_Qinv, tbU67s7_Qinv]}[lv] || [tbU67s7_Qsum, tbU67s7_Qsum, tbU67s7_Qsum, tbU67s7_Qrule, tbU67s7_Qrule, tbU67s7_Qinv, tbU67s7_Qinv])(r); }
};

return {kinds: KINDS, flowk: FLOWK, gen: GEN, data: {"slides":[{"id":"t67s1e","scene":"t67s1e","kind":"u67s1mr","lab":{"a":"","r":"{r}","r1":"{R}_1","r2":"{R}_2","p":"小さい範囲","m":"大きい範囲","n":"共通"},"viewbox":"551 306 463 474","band":{"want":"2つの範囲を持つ電流計の分流器","ans":"端子ごとに分流器の側と計器の側を決め、2つの側の電圧を等しくおく","full":"小さい範囲の端子では分流器が $R_1 + R_2$、計器の側が $r$。大きい範囲の端子では分流器が $R_2$、計器の側が $r + R_1$。どちらも、並列の2つの側の電圧が等しいとおく。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"分流器を2つつないで、測れる範囲を2つにした電流計です。","at":{"強調":1.0},"after":[],"emph":["R1","R2"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"小さい範囲の端子では、分流器は $R_1 + R_2$、計器の側は $r$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Tp","R1","R2","R"],"eq":[{"cont":false,"items":[["I_a r = (I_1 - I_a)(R_1 + R_2)"]]}]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"大きい範囲の端子では、分流器は $R_2$ だけ、計器の側は $r + R_1$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Tm","R2","R1","R"],"eq":[{"cont":false,"items":[["I_a (r + R_1) = (I_2 - I_a) R_2"]]}]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"〖小さい範囲で出した $R_1 + R_2$〗を使って、大きい範囲の式を解きます。","at":{"道筋":1.0,"答え":1.0,"強調":1.0},"after":[],"route":3,"ans":true,"emph":["R1","R2"]}]}],"groups":{"A":["a","a:t","at0","at1"],"R":["r","rt0","rt1"],"R1":["r1","r1t0","r1t1"],"R2":["r2","r2t0","r2t1"],"Tp":["tmp","tmp:t"],"Tm":["tmm","tmm:t"],"Tn":["tmn","tmn:t"]},"moves":{},"route":[]}},{"id":"t67s1x","scene":"t67s1x","kind":"u67s1mr","lab":{"a":"","r":"{r}=4 Ω","r1":"{R}_1","r2":["{R}_2","{R}_2=0.1 Ω"],"p":"50 mA","m":"500 mA","n":"共通"},"viewbox":"551 306 463 474","band":{"want":"$R_2$","known":"$r = 4\\,\\Omega$・最大目盛 $10\\,\\mathrm{mA}$、端子 $50\\,\\mathrm{mA}$ と $500\\,\\mathrm{mA}$","ans":"$R_2 = 0.1\\,\\Omega$"},"narr":{"start":{"co":1,"r2v":0},"steps":[{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"求めるのは $R_2$ です。","at":{"強調":1.0},"after":[],"emph":["R2"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"$50\\,\\mathrm{mA}$ の端子では、分流器は $R_1 + R_2$ で、$40\\,\\mathrm{mA}$ が流れます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Tp","R1","R2"],"eq":[{"cont":false,"items":[["0.01 \\times 4 = 0.04 (R_1 + R_2)"],["\\to R_1 + R_2 = 1\\,\\Omega"]]}]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"〖$R_1 = 1 - R_2$ として〗、$500\\,\\mathrm{mA}$ の端子の式です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Tm","R1","R2"],"eq":[{"cont":false,"items":[["0.01 (4 + 1 - R_2) = 0.49 R_2"]]}]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"解きます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":3,"emph":["R2"],"eq":[{"cont":false,"items":[["0.05 = 0.5 R_2 \\to R_2 = 0.1\\,\\Omega"]]}],"move":"r2","ans":true,"emphPre":["R2"]}]}],"groups":{"A":["a","a:t","at0","at1"],"R":["r","rt0","rt1"],"R1":["r1","r1t0","r1t1"],"R2":["r2","r2t0","r2t1"],"Tp":["tmp","tmp:t"],"Tm":["tmm","tmm:t"],"Tn":["tmn","tmn:t"]},"moves":{"r2":{"to":{"r2v":1},"dur":0.4}},"route":[]}},{"id":"t67s2e","scene":"t67s2e","kind":"u67s2cs","lab":{"j":"{I}","r":"{R}","v":"","rv":"{r}_v"},"viewbox":"440 340 684 340","band":{"want":"内部抵抗のある電圧計で測った時の読み","ans":"電流源の電流＝R の電流＋電圧計の電流。2つの測り方の電流を等しくおく","full":"R と電圧計は並列なので、電流の一部が電圧計へ流れる。電流源の電流 $I = \\dfrac{V}{R} + \\dfrac{V}{r_v}$。内部抵抗の違う2つの測り方の I が同じとおいて解く。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"電流源で $R$ に電流を流し、両端の電圧を電圧計で測ります。","at":{"強調":1.0},"after":[],"emph":["J","R"]}]},{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"電圧計にも内部抵抗 $r_v$ があるので、$R$ と電圧計は並列です。電流の一部が電圧計へ流れます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["R","Rv"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"電流源の電流は、$R$ の電流と電圧計の電流の和です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["J","R"],"eq":[{"cont":false,"items":[["I = \\dfrac{V}{R} + \\dfrac{V}{r_v}"]]}]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"内部抵抗の違う端子で測ると、読みが替わります。〖電流源の電流 $I$ は同じ〗なので、2つの式を等しくおいて $R$ を出します。","at":{"道筋":1.0,"答え":1.0,"強調":1.0},"after":[],"route":3,"ans":true,"emph":["J","R"]}]}],"groups":{"J":["j","j:a","j:a:h","jt0","jt1"],"R":["r","rt0","rt1"],"V":["v","v:t","vt0","vt1"],"Rv":["rv","rvt0","rvt1"],"zhi":["u67s2csL","u67s2csw3","u67s2csw5","u67s2csw7","u67s2csw9"],"zlo":["u67s2csw2","u67s2csw4","u67s2csw6","u67s2csw8","u67s2csw12","u67s2csw10","u67s2csw11"]},"moves":{},"route":[]}},{"id":"t67s2x","scene":"t67s2x","kind":"u67s2cs","lab":{"j":"{I}","r":["{R}","{R}=1 kΩ"],"v":"","rv":"{r}_v=9 kΩ / 4 kΩ"},"viewbox":"440 340 684 340","band":{"want":"$R$","known":"内部抵抗 $9\\,\\mathrm{k\\Omega}$ の端子で $90\\,\\mathrm{V}$、$4\\,\\mathrm{k\\Omega}$ の端子で $80\\,\\mathrm{V}$","ans":"$R = 1\\,\\mathrm{k\\Omega}$"},"narr":{"start":{"co":1,"rv":0},"steps":[{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"求めるのは $R$ です。","at":{"強調":1.0},"after":[],"emph":["R"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"それぞれの測り方で、電流源の電流を書きます（kΩ と mA）。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"emph":["J","R"],"eq":[{"cont":false,"items":[["I = \\dfrac{90}{R} + \\dfrac{90}{9} = \\dfrac{80}{R} + \\dfrac{80}{4}"]]}],"emphPre":["J"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"〖$I$ が同じ〗なので、$R$ の項をまとめます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["J","R"],"eq":[{"cont":false,"items":[["\\dfrac{90 - 80}{R} = 20 - 10"]]}]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"解きます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":3,"emph":["R"],"eq":[{"cont":false,"items":[["R = \\dfrac{10}{10} = 1\\,\\mathrm{k\\Omega}"]]}],"move":"r","ans":true,"emphPre":["R"]}]}],"groups":{"J":["j","j:a","j:a:h","jt0","jt1"],"R":["r","rt0","rt1"],"V":["v","v:t","vt0","vt1"],"Rv":["rv","rvt0","rvt1"],"zhi":["u67s2csL","u67s2csw3","u67s2csw5","u67s2csw7","u67s2csw9"],"zlo":["u67s2csw2","u67s2csw4","u67s2csw6","u67s2csw8","u67s2csw12","u67s2csw10","u67s2csw11"]},"moves":{"r":{"to":{"rv":1},"dur":0.4}},"route":[]}},{"id":"t67s3e","scene":"t67s3e","kind":"u67s3vs","lab":{"src":"{E}","v1":"","v2":"","q1":"{r}_1","q2":"{r}_2"},"viewbox":"440 348 654 574","band":{"want":"直列の電圧計2台を、両方とも最大目盛まで振らせる","ans":"最大目盛の電流の小さい方に抵抗を並列につなぎ、差の電流を逃がす","full":"直列の電圧計2台には同じ電流が流れる。最大目盛の電流 $\\dfrac{V}{r}$ の小さい方に抵抗を並列につなぎ、差の電流をその抵抗へ逃がす。抵抗＝その計器の最大目盛の電圧 ÷ 電流の差。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"直列の電圧計2台を、両方とも最大目盛まで振らせたい時です。","at":{"強調":1.0},"after":[],"emph":["V1","V2"]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"それぞれ、最大目盛の時に流れる電流を出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Q1","Q2"],"eq":[{"cont":false,"items":[["I_1 = \\dfrac{V_1}{r_1},\\;\\; I_2 = \\dfrac{V_2}{r_2}"]]}]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"直列なので電流は同じです。〖電流の小さい方〗に抵抗を並列につなぎ、差の電流をそちらへ逃がします。","at":{"道筋":1.0},"after":[],"route":2}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"抵抗には、その計器の最大目盛の電圧がかかり、差の電流が流れます。","at":{"道筋":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"eq":[{"cont":false,"items":[["R = \\dfrac{V_2}{I_1 - I_2}"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"V1":["v1","v1:t","v1t0","v1t1"],"Q1":["q1","q1t0","q1t1"],"V2":["v2","v2:t","v2t0","v2t1"],"Q2":["q2","q2t0","q2t1"],"zhi":["u67s3vsL","u67s3vsw3","u67s3vsw5"],"zlo":["u67s3vsw2","u67s3vsw4","u67s3vsw12","u67s3vsw6","u67s3vsw7","u67s3vsw8","u67s3vsw9","u67s3vsw10","u67s3vsw11"]},"moves":{},"route":[]}},{"id":"t67s3x","scene":"t67s3x","kind":"u67s3vs","lab":{"src":"300 V","v1":"","v2":"","q1":"{r}_1=10 kΩ","q2":"{r}_2=40 kΩ"},"viewbox":"440 348 654 574","band":{"want":"どちらに何 kΩ を並列につなぐか","known":"$V_1$：$100\\,\\mathrm{V}$・$10\\,\\mathrm{k\\Omega}$、$V_2$：$200\\,\\mathrm{V}$・$40\\,\\mathrm{k\\Omega}$、全体 $300\\,\\mathrm{V}$","ans":"$V_2$ に $40\\,\\mathrm{k\\Omega}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"求めるのは、どちらに何 kΩ の抵抗を並列につなぐかです。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"最大目盛の時の電流です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Q1","Q2"],"eq":[{"cont":false,"items":[["\\dfrac{100}{10} = 10\\,\\mathrm{mA},\\;\\; \\dfrac{200}{40} = 5\\,\\mathrm{mA}"]]}]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"〖$V_2$ の方が小さい〗ので、$V_2$ に並列につなぎ、差の $5\\,\\mathrm{mA}$ を逃がします。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["V2"]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"抵抗には $200\\,\\mathrm{V}$ がかかり、$5\\,\\mathrm{mA}$ が流れます。","at":{"道筋":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"eq":[{"cont":false,"items":[["\\dfrac{200}{5} = 40\\,\\mathrm{k\\Omega}"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"V1":["v1","v1:t","v1t0","v1t1"],"Q1":["q1","q1t0","q1t1"],"V2":["v2","v2:t","v2t0","v2t1"],"Q2":["q2","q2t0","q2t1"],"zhi":["u67s3vsL","u67s3vsw3","u67s3vsw5"],"zlo":["u67s3vsw2","u67s3vsw4","u67s3vsw12","u67s3vsw6","u67s3vsw7","u67s3vsw8","u67s3vsw9","u67s3vsw10","u67s3vsw11"]},"moves":{},"route":[]}},{"id":"t67s4e","scene":"t67s4e","kind":"u67s4br","lab":{"src":"{E}","a":"","g":"","r1":"{R}_1","r2":"{R}_2","r4":"{R}_4","rx":"{R}_x","rac":"{R}_ac","rbc":"{R}_bc"},"viewbox":"438 340 833 480","band":{"want":"平衡したブリッジで、電源の側の電流計の指示","ans":"真ん中を外し、2つの列の並列で電源の電圧を割る","full":"平衡している時、検流計には電流が流れないので、真ん中を外してよい。残るのは2つの列の並列。電源の電流＝電源の電圧 ÷ 並列の合成抵抗。検流計の 0 と取り違えない。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[7],"sents":[{"text":"平衡したブリッジで、電源の側の電流計の指示を出します。","at":{"強調":1.0},"after":[],"emph":["A"]}]},{"cap":null,"eqp":null,"vid":[7],"sents":[{"text":"平衡しているので、検流計には電流が流れません。真ん中を外して考えます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["G"]},{"text":"検流計の指示は 0 ですが、電源の側の電流計は 0 ではありません。","at":{"強調":1.0},"after":[],"emph":["A"]}]},{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"残るのは2つの列です。それぞれ、上下の抵抗を足します。すべり抵抗器の分かれた抵抗も足します。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["R1","R4","Rac"]}]},{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"〖2つの列の並列〗の合成抵抗で、電源の電圧を割ります。","at":{"道筋":1.0,"強調":1.0,"答え":1.0},"after":[],"route":3,"emph":["A"],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"A":["a","a:t","at0","at1"],"R1":["r1","r1t0","r1t1"],"R4":["r4","r4t0","r4t1"],"Rac":["rac","ract0","ract1"],"R2":["r2","r2t0","r2t1"],"Rx":["rx","rxt0","rxt1"],"Rbc":["rbc","rbct0","rbct1"],"G":["g","g:t","gt0","gt1"],"zhi":["u67s4brL","u67s4brw3","u67s4brw5","u67s4brw8","u67s4brw10","u67s4brw15"],"zlo":["u67s4brw2","u67s4brw4","u67s4brw7","u67s4brw9","u67s4brw14","u67s4brw19","u67s4brw6"],"zmid":["u67s4brw11","u67s4brw12","u67s4brw20","u67s4brw16","u67s4brw17","u67s4brw21"],"zmid2":["u67s4brw13","u67s4brw18"]},"moves":{},"route":[]}},{"id":"t67s4x","scene":"t67s4x","kind":"u67s4br","lab":{"src":"{E}=10 V","a":"","g":"","r1":"{R}_1=2 kΩ","r2":"{R}_2=4 kΩ","r4":"{R}_4=1 kΩ","rx":"{R}_x=4 kΩ","rac":"{R}_ac=2 kΩ","rbc":"{R}_bc=2 kΩ"},"viewbox":"438 340 833 480","band":{"want":"電流計の指示","known":"44a-4 の例題の回路（平衡）に $10\\,\\mathrm{V}$","ans":"$3\\,\\mathrm{mA}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[7],"sents":[{"text":"求めるのは、電源の側の電流計の指示です。真ん中は外します。","at":{"強調":1.0},"after":[],"emph":["A","G"]}]},{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"左の列と右の列を、それぞれ足します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["R1","R4","Rac","R2","Rx","Rbc"],"eq":[{"cont":false,"items":[["2 + 1 + 2 = 5\\,\\mathrm{k\\Omega}"],["4 + 4 + 2 = 10\\,\\mathrm{k\\Omega}"]]}]}]},{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"〖この2つの列の〗並列です。","at":{"道筋":1.0,"式":1.0},"after":[],"route":2,"eq":[{"cont":false,"items":[["\\dfrac{5 \\times 10}{5 + 10} = \\dfrac{10}{3}\\,\\mathrm{k\\Omega}"]]}]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"電源の電圧を割ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"emph":["A"],"eq":[{"cont":false,"items":[["10 \\div \\dfrac{10}{3} = 3\\,\\mathrm{mA}"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"A":["a","a:t","at0","at1"],"R1":["r1","r1t0","r1t1"],"R4":["r4","r4t0","r4t1"],"Rac":["rac","ract0","ract1"],"R2":["r2","r2t0","r2t1"],"Rx":["rx","rxt0","rxt1"],"Rbc":["rbc","rbct0","rbct1"],"G":["g","g:t","gt0","gt1"],"zhi":["u67s4brL","u67s4brw3","u67s4brw5","u67s4brw8","u67s4brw10","u67s4brw15"],"zlo":["u67s4brw2","u67s4brw4","u67s4brw7","u67s4brw9","u67s4brw14","u67s4brw19","u67s4brw6"],"zmid":["u67s4brw11","u67s4brw12","u67s4brw20","u67s4brw16","u67s4brw17","u67s4brw21"],"zmid2":["u67s4brw13","u67s4brw18"]},"moves":{},"route":[]}},{"id":"t67s5e","scene":"t67s5e","kind":"u67s5f1","lab":{"src":"{E}","v":"","a":"","ra":"{r}_a","rl":"{R}"},"viewbox":"440 282 654 298","band":{"want":"計器の損失による電力の誤差率","ans":"図1 は $\\dfrac{r_a}{R}$、図2 は $\\dfrac{R}{r_v}$","full":"図1（電圧計を電源の側）は電流計の損失の分だけ大きく測るので、誤差率＝$\\dfrac{r_a}{R}$。図2（電圧計を負荷の側）は電圧計の損失の分だけ大きく測るので、誤差率＝$\\dfrac{R}{r_v}$。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[12],"sents":[{"text":"電圧計と電流計で、負荷 $R$ の電力を測ります。図1 は電圧計を電源の側につないでいます。","at":{"強調":1.0},"after":[],"emph":["V","A"]}]},{"cap":null,"eqp":null,"vid":[12],"sents":[{"text":"電圧計は、電流計と負荷の両方の電圧を測ります。測った電力には電流計の損失が入ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Ra","Rl"],"eq":[{"cont":false,"items":[["VI = I^2 (r_a + R)"]]}]}]},{"cap":null,"eqp":null,"vid":[12],"sents":[{"text":"真の電力は、負荷の分だけです。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Rl"],"eq":[{"cont":false,"items":[["I^2 R"]]}]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"〖誤差を真の値で割る〗と、誤差率です。","at":{"道筋":1.0,"式":1.0,"強調":1.0},"after":["強調"],"route":3,"eq":[{"cont":false,"items":[["\\dfrac{I^2 r_a}{I^2 R} = \\dfrac{r_a}{R}"]]}],"emph":["Rl"]},{"text":"電圧計を負荷の側につなぐ図2 では、電圧計の損失が入り、誤差率は $\\dfrac{R}{r_v}$ です。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["Rl"]}]}],"groups":{"A":["a","a:t","at0","at1"],"Ra":["ra","rat0","rat1"],"src":["c:L","c:S","pp","pm","e0","e1"],"V":["v","v:t","vt0","vt1"],"Rl":["rl","rlt0","rlt1"],"zhi":["u67s5f1L","u67s5f1w3","u67s5f1w7","u67s5f1w9","u67s5f1w4"],"zlo":["u67s5f1w2","u67s5f1w6","u67s5f1w8","u67s5f1w10","u67s5f1w12"],"zmid":["u67s5f1w5","u67s5f1w11"]},"moves":{},"route":[]}},{"id":"t67s5x","scene":"t67s5x","kind":"u67s5f1","lab":{"src":"{E}","v":"","a":"","ra":"{r}_a=2 Ω","rl":"{R}=200 Ω"},"viewbox":"440 282 654 298","band":{"want":"電力の誤差率","known":"図1、$r_a = 2\\,\\Omega$、$R = 200\\,\\Omega$","ans":"$1\\,\\%$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[12],"sents":[{"text":"求めるのは、図1 で測った電力の誤差率です。","at":{"強調":1.0},"after":[],"emph":["V","A"]}]},{"cap":null,"eqp":null,"vid":[12],"sents":[{"text":"誤差は、電流計の損失 $I^2 r_a$ の分です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Ra"]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"〖真の電力 $I^2 R$ で割ります〗。$I^2$ は消えます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["Rl"],"eq":[{"cont":false,"items":[["\\dfrac{2}{200} \\times 100 = 1\\,\\%"]]}],"ans":true}]}],"groups":{"A":["a","a:t","at0","at1"],"Ra":["ra","rat0","rat1"],"src":["c:L","c:S","pp","pm","e0","e1"],"V":["v","v:t","vt0","vt1"],"Rl":["rl","rlt0","rlt1"],"zhi":["u67s5f1L","u67s5f1w3","u67s5f1w7","u67s5f1w9","u67s5f1w4"],"zlo":["u67s5f1w2","u67s5f1w6","u67s5f1w8","u67s5f1w10","u67s5f1w12"],"zmid":["u67s5f1w5","u67s5f1w11"]},"moves":{},"route":[]}},{"id":"t67s6e","scene":"t67s6e","kind":"u67s6dv","lab":{"src":"{E}","r1":"{R}_1","r2":"{R}_2","v":"","rv":"{r}_v"},"viewbox":"440 293 716 387","band":{"want":"電圧計をつないだ時の読み","ans":"電圧計の全体の抵抗を $R_2$ と並列にして、分圧で出す","full":"電圧計の全体の抵抗（内部抵抗＋倍率器）を抵抗として入れると、$R_2$ と並列になる。並列の合成抵抗と $R_1$ で電源の電圧を分ける。真の値（つなぐ前）より小さくなる。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"$R_2$ の電圧を、内部抵抗のある電圧計で測ります。","at":{"強調":1.0},"after":[],"emph":["V","R2"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"電圧計には内部抵抗があります。倍率器をつけた時は、内部抵抗と倍率器の和が電圧計の全体の抵抗です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Rv"]}]},{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"電圧計は $R_2$ と並列です。〖並列の合成抵抗〗は $R_2$ より小さくなります。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["R2","Rv"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"その合成抵抗と $R_1$ で電源の電圧を分けます。読みは、つなぐ前の真の値より小さくなります。","at":{"道筋":1.0,"強調":1.0,"答え":1.0},"after":[],"route":3,"emph":["R1"],"ans":true}]}],"groups":{"R1":["r1","r1t0","r1t1"],"src":["c:L","c:S","pp","pm","e0","e1"],"R2":["r2","r2t0","r2t1"],"V":["v","v:t","vt0","vt1"],"Rv":["rv","rvt0","rvt1"],"zhi":["u67s6dvL","u67s6dvw6"],"zmid":["u67s6dvw2","u67s6dvw4","u67s6dvw8","u67s6dvw10"],"zlo":["u67s6dvw3","u67s6dvw5","u67s6dvw7","u67s6dvw9","u67s6dvw13","u67s6dvw11","u67s6dvw12"]},"moves":{},"route":[]}},{"id":"t67s6x","scene":"t67s6x","kind":"u67s6dv","lab":{"src":"{E}=30 V","r1":"{R}_1=20 kΩ","r2":"{R}_2=20 kΩ","v":"","rv":"{r}_v=20 kΩ"},"viewbox":"440 293 716 387","band":{"want":"電圧計の指示","known":"$E = 30\\,\\mathrm{V}$、$R_1 = R_2 = 20\\,\\mathrm{k\\Omega}$、電圧計の全体の抵抗 $20\\,\\mathrm{k\\Omega}$","ans":"$10\\,\\mathrm{V}$（真の値は $15\\,\\mathrm{V}$）"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"求めるのは、電圧計の指示です。","at":{"強調":1.0},"after":[],"emph":["V"]}]},{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"$R_2$ と電圧計の並列です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["R2","Rv"],"eq":[{"cont":false,"items":[["\\dfrac{20 \\times 20}{20 + 20} = 10\\,\\mathrm{k\\Omega}"]]}]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"〖この $10\\,\\mathrm{k\\Omega}$ と $R_1$〗で分けます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["R1"],"eq":[{"cont":false,"items":[["30 \\times \\dfrac{10}{20 + 10} = 10\\,\\mathrm{V}"]]}],"ans":true},{"text":"電圧計をつなぐ前の真の値は $15\\,\\mathrm{V}$ です。","at":{},"after":[]}]}],"groups":{"R1":["r1","r1t0","r1t1"],"src":["c:L","c:S","pp","pm","e0","e1"],"R2":["r2","r2t0","r2t1"],"V":["v","v:t","vt0","vt1"],"Rv":["rv","rvt0","rvt1"],"zhi":["u67s6dvL","u67s6dvw6"],"zmid":["u67s6dvw2","u67s6dvw4","u67s6dvw8","u67s6dvw10"],"zlo":["u67s6dvw3","u67s6dvw5","u67s6dvw7","u67s6dvw9","u67s6dvw13","u67s6dvw11","u67s6dvw12"]},"moves":{},"route":[]}},{"id":"t67s7e","scene":"t67s7e","kind":"u67s7br","lab":{"src":"{E}","g":"","r1":"{R}_1","r2":"{R}_2","r3":"{R}_3","rx":"{R}_x"},"viewbox":"440 340 956 350","band":{"want":"ブリッジで出した $R_x$ の誤差率","ans":"掛けた物の誤差率は足し、割った物の誤差率は引く","full":"$R_x = \\dfrac{R_2 R_3}{R_1}$ の各抵抗に小さい誤差率がある時、$R_x$ の誤差率は $\\varepsilon_2 + \\varepsilon_3 - \\varepsilon_1$ にほぼ等しい。小さい数どうしの積は、さらに小さいので消す。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[7],"sents":[{"text":"ブリッジで $R_x$ を出す時、使う抵抗にも小さい誤差があります。","at":{"強調":1.0},"after":[],"emph":["R1","R2","R3"]}]},{"cap":null,"eqp":null,"vid":[7],"sents":[{"text":"平衡の条件から、$R_x$ の式です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"emph":["Rx","R1","R2","R3"],"eq":[{"cont":false,"items":[["R_x = \\dfrac{R_2 R_3}{R_1}"]]}],"emphPre":["Rx"]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"誤差率 $\\varepsilon$ の抵抗は、真の値の $(1 + \\varepsilon)$ 倍です。","at":{"道筋":1.0,"式":1.0},"after":[],"route":2,"eq":[{"cont":false,"items":[["\\dfrac{(1 + \\varepsilon_2)(1 + \\varepsilon_3)}{1 + \\varepsilon_1}"]]}]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"〖小さい数どうしの積〗は、さらに小さいので消せます。掛けた物の誤差率は足し、割った物の誤差率は引きます。","at":{"道筋":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"eq":[{"cont":false,"items":[["\\varepsilon_x = \\varepsilon_2 + \\varepsilon_3 - \\varepsilon_1"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R1":["r1","r1t0","r1t1"],"R3":["r3","r3t0","r3t1"],"R2":["r2","r2t0","r2t1"],"Rx":["rx","rxt0","rxt1"],"G":["g","g:t","gt0","gt1"],"zhi":["u67s7brL","u67s7brw3","u67s7brw5","u67s7brw7","u67s7brw11"],"zlo":["u67s7brw2","u67s7brw4","u67s7brw6","u67s7brw10","u67s7brw14"],"zmid":["u67s7brw8","u67s7brw9","u67s7brw15","u67s7brw12","u67s7brw13","u67s7brw16"]},"moves":{},"route":[]}},{"id":"t67s7x","scene":"t67s7x","kind":"u67s7br","lab":{"src":"{E}","g":"","r1":"{R}_1（+2 %）","r2":"{R}_2（+1 %）","r3":"{R}_3（−1 %）","rx":"{R}_x"},"viewbox":"440 340 956 350","band":{"want":"$R_x$ の誤差率","known":"$\\varepsilon_1 = +2\\,\\%,\\;\\; \\varepsilon_2 = +1\\,\\%,\\;\\; \\varepsilon_3 = -1\\,\\%$","ans":"$-2\\,\\%$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[7],"sents":[{"text":"求めるのは、$R_x$ の誤差率です。","at":{"強調":1.0},"after":[],"emph":["Rx"]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"$R_2$ と $R_3$ は掛けた物です。誤差率を足します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["R2","R3"],"eq":[{"cont":false,"items":[["1 + (-1) = 0\\,\\%"]]}]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"〖ここから〗、割った物の $R_1$ の誤差率を引きます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["R1"],"eq":[{"cont":false,"items":[["0 - 2 = -2\\,\\%"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R1":["r1","r1t0","r1t1"],"R3":["r3","r3t0","r3t1"],"R2":["r2","r2t0","r2t1"],"Rx":["rx","rxt0","rxt1"],"G":["g","g:t","gt0","gt1"],"zhi":["u67s7brL","u67s7brw3","u67s7brw5","u67s7brw7","u67s7brw11"],"zlo":["u67s7brw2","u67s7brw4","u67s7brw6","u67s7brw10","u67s7brw14"],"zmid":["u67s7brw8","u67s7brw9","u67s7brw15","u67s7brw12","u67s7brw13","u67s7brw16"]},"moves":{},"route":[]}}],"secs":[{"ex":{"text":"図のように、内部抵抗 $4\\,\\Omega$・最大目盛 $10\\,\\mathrm{mA}$ の電流計に $R_1$・$R_2$ をつなぎ、$50\\,\\mathrm{mA}$ と $500\\,\\mathrm{mA}$ の端子を作ります。$R_2$ は何 Ω ですか。","fig":{"kind":"u67s1mr","L":{"a":"","r":"{r}=4 Ω","r1":"{R}_1","r2":"{R}_2","p":"50 mA","m":"500 mA","n":"共通"},"P":{}},"ch":[{"t":"$0.1\\,\\Omega$","v":0.1,"why":""},{"t":"$0.9\\,\\Omega$","v":0.9,"why":"$R_1$ と取り違えた"},{"t":"$1\\,\\Omega$","v":1,"why":"$50\\,\\mathrm{mA}$ の分流器（$R_1 + R_2$）で止めた"},{"t":"$0.08\\,\\Omega$","v":0.08,"why":"$500\\,\\mathrm{mA}$ の端子で、全体の $500\\,\\mathrm{mA}$ で割った（計器の側の $R_1$ も入れていない）"}],"ans":0}},{"ex":{"text":"図のように、電流源で抵抗 $R$ に電流を流し、両端の電圧を測ります。内部抵抗 $9\\,\\mathrm{k\\Omega}$ の端子では $90\\,\\mathrm{V}$、内部抵抗 $4\\,\\mathrm{k\\Omega}$ の端子では $80\\,\\mathrm{V}$ を示しました。$R$ は何 kΩ ですか。","fig":{"kind":"u67s2cs","L":{"j":"{I}","r":"{R}","v":"","rv":"{r}_v=9 kΩ / 4 kΩ"},"P":{}},"ch":[{"t":"$0.33\\,\\mathrm{k\\Omega}$","v":0.33,"why":"電圧計の電流の差でなく和で割った"},{"t":"$1\\,\\mathrm{k\\Omega}$","v":1,"why":""},{"t":"$1.125\\,\\mathrm{k\\Omega}$","v":1.125,"why":"読みの比をそのまま答えた（電圧計の電流を考えていない）"},{"t":"$10\\,\\mathrm{k\\Omega}$","v":10,"why":"電圧計の電流の差（mA）で止めた"}],"ans":1}},{"ex":{"text":"図のように、最大目盛 $100\\,\\mathrm{V}$・内部抵抗 $10\\,\\mathrm{k\\Omega}$ の電圧計 $V_1$ と、最大目盛 $200\\,\\mathrm{V}$・内部抵抗 $40\\,\\mathrm{k\\Omega}$ の電圧計 $V_2$ を直列にし、$300\\,\\mathrm{V}$ をかけます。両方を最大目盛まで振らせるには、どちらに何 kΩ の抵抗を並列につなぎますか。","fig":{"kind":"u67s3vs","L":{"src":"300 V","v1":"","v2":"","q1":"{r}_1=10 kΩ","q2":"{r}_2=40 kΩ"},"P":{}},"ch":[{"t":"$V_1$ に $20\\,\\mathrm{k\\Omega}$","v":"v1","why":"電流の大きい方につないだ（逃がすのは電流の小さい方）"},{"t":"$V_2$ に $40\\,\\mathrm{k\\Omega}$","v":"v2","why":""},{"t":"$V_2$ に $20\\,\\mathrm{k\\Omega}$","v":"v2b","why":"抵抗の電流を $10\\,\\mathrm{mA}$ にした（流すのは差の $5\\,\\mathrm{mA}$）"},{"t":"$V_2$ に $13.3\\,\\mathrm{k\\Omega}$","v":"v2c","why":"$40\\,\\mathrm{k\\Omega}$ と並列で全体を $10\\,\\mathrm{k\\Omega}$ にそろえようとした"}],"ans":1}},{"ex":{"text":"44a-4 の例題の回路（$R_1 = 2\\,\\mathrm{k\\Omega}$・$R_2 = 4\\,\\mathrm{k\\Omega}$・$R_4 = 1\\,\\mathrm{k\\Omega}$・$R_x = 4\\,\\mathrm{k\\Omega}$・$R_{ac} = R_{bc} = 2\\,\\mathrm{k\\Omega}$ で平衡）に、$10\\,\\mathrm{V}$ の電源をつなぎます。電源の側の電流計の指示は何 mA ですか。","fig":{"kind":"u67s4br","L":{"src":"{E}=10 V","a":"","g":"","r1":"{R}_1=2 kΩ","r2":"{R}_2=4 kΩ","r4":"{R}_4=1 kΩ","rx":"{R}_x=4 kΩ","rac":"{R}_ac=2 kΩ","rbc":"{R}_bc=2 kΩ"},"P":{}},"ch":[{"t":"$0\\,\\mathrm{mA}$","v":0,"why":"検流計の指示と取り違えた（電源の側の電流計には流れる）"},{"t":"$1\\,\\mathrm{mA}$","v":1,"why":"右の列だけで割った（2つの列の並列）"},{"t":"$2\\,\\mathrm{mA}$","v":2,"why":"左の列だけで割った（2つの列の並列）"},{"t":"$3\\,\\mathrm{mA}$","v":3,"why":""}],"ans":3}},{"ex":{"text":"図1 のように電圧計を電源の側につないで、負荷 $R = 200\\,\\Omega$ の電力を測ります。電流計の内部抵抗は $2\\,\\Omega$ で、電圧計の電流は考えません。測った電力の誤差率は何 % ですか。","fig":{"kind":"u67s5f1","L":{"src":"{E}","v":"","a":"","ra":"{r}_a=2 Ω","rl":"{R}=200 Ω"},"P":{}},"ch":[{"t":"$0.01\\,\\%$","v":0.01,"why":"100 を掛けていない"},{"t":"$0.99\\,\\%$","v":0.99,"why":"測った値（$202\\,\\Omega$ の分）で割った（割るのは真の値）"},{"t":"$1\\,\\%$","v":1,"why":""},{"t":"$2\\,\\%$","v":2,"why":"誤差の $2\\,\\Omega$ で止めた（$R$ で割っていない）"}],"ans":2}},{"ex":{"text":"図のように、$30\\,\\mathrm{V}$ の電源に $R_1 = 20\\,\\mathrm{k\\Omega}$ と $R_2 = 20\\,\\mathrm{k\\Omega}$ を直列にし、$R_2$ の電圧を、全体の抵抗（内部抵抗＋倍率器）$20\\,\\mathrm{k\\Omega}$ の電圧計で測ります。電圧計の指示は何 V ですか。","fig":{"kind":"u67s6dv","L":{"src":"{E}=30 V","r1":"{R}_1=20 kΩ","r2":"{R}_2=20 kΩ","v":"","rv":"{r}_v=20 kΩ"},"P":{}},"ch":[{"t":"$7.5\\,\\mathrm{V}$","v":7.5,"why":"並列の合成を $R_1$ の側にも使った"},{"t":"$10\\,\\mathrm{V}$","v":10,"why":""},{"t":"$15\\,\\mathrm{V}$","v":15,"why":"電圧計の内部抵抗を考えていない（それは真の値）"},{"t":"$20\\,\\mathrm{V}$","v":20,"why":"$R_1$ の電圧と取り違えた"}],"ans":1}},{"ex":{"text":"図のブリッジで $R_x = \\dfrac{R_2 R_3}{R_1}$ を出します。$R_1$・$R_2$・$R_3$ の誤差率がそれぞれ $+2\\,\\%$・$+1\\,\\%$・$-1\\,\\%$ の時、$R_x$ の誤差率はおよそ何 % ですか。","fig":{"kind":"u67s7br","L":{"src":"{E}","g":"","r1":"{R}_1（+2 %）","r2":"{R}_2（+1 %）","r3":"{R}_3（−1 %）","rx":"{R}_x"},"P":{}},"ch":[{"t":"$-2\\,\\%$","v":-2,"why":""},{"t":"$0\\,\\%$","v":0,"why":"割った物の $R_1$ の誤差率を入れていない"},{"t":"$+2\\,\\%$","v":2,"why":"3つとも足した（割った物は引く）"},{"t":"$+4\\,\\%$","v":4,"why":"割った物を引かずに、$R_3$ の誤差率を引いた"}],"ans":0}}],"past":[]}};
});
