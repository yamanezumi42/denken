/* 単元43「オペアンプ」（textbook/make_tb.py が作る。手で直さない） */
TB_REG(43, function(H){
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
// ---- 43-1 理想オペアンプ の図（※ textbook/gen/make_section.py が textbook/gen/data/u43_s1.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U43S1K = {
  op: {"vars":[],"items":[{"f":"ln","id":"tri","pts":[[500,260],[500,540],[740,400]],"w":4,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"tx","id":"inf","x":640,"y":400,"s":"∞","anc":"middle","vis":[],"t":"F"},{"f":"tx","id":"sgm","x":514,"y":328,"s":"－","anc":"start","vis":[],"t":"F","fb":[0,-52],"fo":[0,1.05],"fcl":[0,999999672],"fcf":[67,-0.42,"hi"],"_fd":[0,0]},{"f":"tx","id":"sgp","x":514,"y":472,"s":"＋","anc":"start","vis":[],"t":"F","fb":[0,52],"fo":[0,-1.05],"fcl":[-1000000472,0],"fcf":[-67,0.42,"lo"],"_fd":[0,0]},{"f":"ln","id":"stm","pts":[[500,320],[440,320]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"stp","pts":[[500,480],[440,480]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"sto","pts":[[740,400],[900,400]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"dto","cx":900,"cy":400,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"outt","k":"out","bases":[[918,400,"start",[1,0]],[900,364,"middle",[0,-1]]],"need":"out","vis":[],"t":"F","x":900,"y":352,"anc":"middle"},{"f":"lb","id":"inmt","k":"inm","bases":[[424,320,"end",[-1,0]]],"vbases":{"sym":[[424,320,"end",[-1,0]]]},"need":"inm","sel":"mode","var":{"sym":{"x":424,"y":312,"anc":"end"}},"vis":[],"t":"F","x":424,"y":320,"anc":"end"},{"f":"lb","id":"inpt","k":"inp","bases":[[424,480,"end",[-1,0]]],"vbases":{"sym":[[424,480,"end",[-1,0]]]},"need":"inp","sel":"mode","var":{"sym":{"x":244,"y":480,"anc":"end"}},"vis":[],"t":"F","x":424,"y":480,"anc":"end"},{"f":"ln","id":"f1","pts":[[440,320],[440,180],[580,180]],"w":3,"sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"r2b","pts":[[580,162],[700,162],[700,198],[580,198]],"w":3,"fill":"w","close":1,"sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"f2","pts":[[700,180],[820,180],[820,400]],"w":3,"sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"c","id":"f2d","cx":820,"cy":400,"r":6,"fill":"k","sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"c","id":"f1d","cx":440,"cy":320,"r":6,"fill":"k","sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"lb","id":"r2t","k":"r2","bases":[[640,140,"middle",[0,-1]],[640,226,"middle",[0,1]]],"need":"r2","vis":[],"t":"F","x":640,"y":140,"anc":"middle"},{"f":"ln","id":"a1","pts":[[440,320],[380,320]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"r1h","pts":[[260,302],[380,302],[380,338],[260,338]],"w":3,"fill":"w","close":1,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"a2","pts":[[260,320],[160,320],[160,466]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bvp","pts":[[130,472],[190,472]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bvm","pts":[[145,488],[175,488]],"w":7,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"a3","pts":[[160,494],[160,630]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gas","pts":[[160,630],[160,660]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"ga0","pts":[[124,660],[196,660]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"ga1","pts":[[136,670],[184,670]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"ga2","pts":[[148,680],[172,680]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"pg","pts":[[440,480],[440,630]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gps","pts":[[440,630],[440,660]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gp0","pts":[[404,660],[476,660]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gp1","pts":[[416,670],[464,670]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gp2","pts":[[428,680],[452,680]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"b1","pts":[[440,480],[360,480],[360,546]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bqp","pts":[[330,552],[390,552]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"bqm","pts":[[345,568],[375,568]],"w":7,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"bwp","pts":[[330,552],[390,552]],"w":3,"sel":"mode","var":{"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bwm","pts":[[345,568],[375,568]],"w":7,"sel":"mode","var":{"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"b2","pts":[[360,574],[360,630]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gqs","pts":[[360,630],[360,660]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gq0","pts":[[324,660],[396,660]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gq1","pts":[[336,670],[384,670]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gq2","pts":[[348,680],[372,680]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"c1","pts":[[440,320],[220,320],[220,420]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"r1v","pts":[[202,420],[238,420],[238,540],[202,540]],"w":3,"fill":"w","close":1,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"c2","pts":[[220,540],[220,630]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"grs","pts":[[220,630],[220,660]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"gr0","pts":[[184,660],[256,660]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"gr1","pts":[[196,670],[244,670]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"gr2","pts":[[208,680],[232,680]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"lb","id":"r1t","k":"r1","bases":[[320,280,"middle",[0,-1]],[320,366,"middle",[0,1]]],"vbases":{"inv":[[320,280,"middle",[0,-1]],[320,366,"middle",[0,1]]],"non":[[186,480,"end",[-1,0]]],"gen":[[320,280,"middle",[0,-1]],[320,366,"middle",[0,1]]]},"need":"r1","sel":"mode","var":{"inv":{"x":320,"y":280,"anc":"middle"},"non":{"x":186,"y":480,"anc":"end"},"gen":{"x":320,"y":280,"anc":"middle"}},"vis":[],"t":"F","x":320,"y":280,"anc":"middle"},{"f":"lb","id":"vint","k":"vin","bases":[[384,400,"end",[-1,0]]],"vbases":{"sym":[[384,400,"end",[-1,0]]],"inv":[[114,480,"end",[-1,0]]],"non":[[404,600,"start",[1,0]],[314,560,"end",[-1,0]]],"gen":[[114,480,"end",[-1,0]]]},"need":"vin","sel":"mode","var":{"sym":{"x":384,"y":400,"anc":"end"},"inv":{"x":114,"y":480,"anc":"end"},"non":{"x":404,"y":600,"anc":"start"},"gen":{"x":114,"y":480,"anc":"end"}},"vis":[],"t":"F","x":384,"y":400,"anc":"end"},{"f":"lb","id":"v2t","k":"v2","bases":[[404,600,"start",[1,0]],[314,560,"end",[-1,0]]],"need":"v2","vis":[],"t":"F","x":404,"y":600,"anc":"start"},{"f":"ar","id":"vina","x0":400,"y0":350,"x1":400,"y1":450,"w":3,"need":"vin","sel":"mode","var":{"sym":{}},"vis":[],"t":"F"},{"f":"ar","id":"vda","x0":468,"y0":340,"x1":468,"y1":460,"w":3,"o":["vdd"],"need":"vd","vis":[],"t":"F"},{"f":"lb","id":"vdt","k":"vd","bases":[[452,400,"end",[-1,0]]],"o":["vdd"],"need":"vd","vis":[],"t":"F","x":452,"y":400,"anc":"end"},{"f":"ln","id":"vog","pts":[[900,630],[900,660]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog0","pts":[[864,660],[936,660]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog1","pts":[[876,670],[924,670]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog2","pts":[[888,680],[912,680]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ar","id":"voa","x0":900,"y0":616,"x1":900,"y1":420,"w":3,"need":"vout","vis":[],"t":"F"},{"f":"lb","id":"voutt","k":"vout","bases":[[920,540,"start",[1,0]],[880,540,"end",[-1,0]]],"need":"vout","vis":[],"t":"F","x":880,"y":540,"anc":"end"},{"f":"lb","id":"pmt","k":"pm","bases":[[470,286,"middle",[0,-1]],[430,286,"end",[-1,-1]]],"o":["pmd"],"need":"pm","vis":[],"t":"F","x":470,"y":286,"anc":"middle"},{"f":"lb","id":"ppt","k":"pp","bases":[[470,520,"middle",[0,1]],[500,520,"start",[1,1]]],"o":["ppd"],"need":"pp","vis":[],"t":"F","x":470,"y":520,"anc":"middle"},{"f":"lb","id":"pot","k":"po","bases":[[780,366,"middle",[0,-1]],[860,366,"middle",[0,-1]]],"o":["pod"],"need":"po","vis":[],"t":"F","x":780,"y":366,"anc":"middle"},{"f":"ln","id":"isl","pts":[[476,320],[476,480]],"dash":1,"w":3,"o":["isd"],"need":"is","col":"#c92a2a","vis":[],"t":"F"},{"f":"ln","id":"zib","pts":[[456,360],[488,360],[488,440],[456,440]],"dash":1,"w":2,"fill":"w","close":1,"o":["zid"],"need":"zi","vis":[],"t":"F"},{"f":"ln","id":"zil","pts":[[472,320],[472,360]],"dash":1,"w":2,"o":["zid"],"need":"zi","vis":[],"t":"F"},{"f":"ln","id":"zil2","pts":[[472,440],[472,480]],"dash":1,"w":2,"o":["zid"],"need":"zi","vis":[],"t":"F"},{"f":"lb","id":"zit","k":"zi","bases":[[440,400,"end",[-1,0]],[512,400,"start",[1,0]]],"o":["zid"],"need":"zi","vis":[],"t":"F","x":512,"y":400,"anc":"start"},{"f":"ln","id":"zob","pts":[[770,384],[850,384],[850,416],[770,416]],"dash":1,"w":2,"fill":"w","close":1,"o":["zod"],"need":"zo","vis":[],"t":"F"},{"f":"lb","id":"zot","k":"zo","bases":[[810,360,"middle",[0,-1]],[810,446,"middle",[0,1]]],"o":["zod"],"need":"zo","vis":[],"t":"F","x":794,"y":348,"anc":"middle"},{"f":"ar","id":"ia","x0":290,"y0":250,"x1":350,"y1":250,"w":4,"o":["id"],"need":"i","sel":["mode","ia"],"var":{"inv|right":{},"inv|left":{"x0":350,"x1":290},"non|up":{"x0":264,"y0":520,"x1":264,"y1":440},"non|down":{"x0":264,"y0":440,"x1":264,"y1":520},"gen|right":{},"gen|left":{"x0":350,"x1":290}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[320,216,"middle",[0,-1]],[250,250,"end",[-1,0]]],"vbases":{"inv":[[320,216,"middle",[0,-1]],[250,250,"end",[-1,0]]],"non":[[290,480,"start",[1,0]]],"gen":[[320,216,"middle",[0,-1]],[250,250,"end",[-1,0]]]},"o":["id"],"need":"i","sel":"mode","var":{"inv":{"x":320,"y":216,"anc":"middle"},"non":{"x":290,"y":480,"anc":"start"},"gen":{"x":320,"y":216,"anc":"middle"}},"vis":[],"t":"F","x":320,"y":216,"anc":"middle"},{"f":"ar","id":"i2a","x0":610,"y0":110,"x1":670,"y1":110,"w":4,"o":["i2d"],"need":"i2","sel":["mode","i2a"],"var":{"inv|right":{},"inv|left":{"x0":670,"x1":610},"non|right":{},"non|left":{"x0":670,"x1":610},"gen|right":{},"gen|left":{"x0":670,"x1":610}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"i2t","k":"i2","bases":[[700,110,"start",[1,0]],[580,110,"end",[-1,0]]],"o":["i2d"],"need":"i2","vis":[],"t":"F","x":700,"y":110,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU43s1op(d, p, L){ tbFig_Draw(d, p, L, U43S1K.op); }
// ---- 43-2 イマジナリーショート の図（※ textbook/gen/make_section.py が textbook/gen/data/u43_s2.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U43S2K = {
  op: {"vars":[],"items":[{"f":"ln","id":"tri","pts":[[500,260],[500,540],[740,400]],"w":4,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"tx","id":"inf","x":640,"y":400,"s":"∞","anc":"middle","vis":[],"t":"F"},{"f":"tx","id":"sgm","x":514,"y":328,"s":"－","anc":"start","vis":[],"t":"F","fb":[0,-52],"fo":[0,1.05],"fcl":[0,999999672],"fcf":[67,-0.42,"hi"],"_fd":[0,0]},{"f":"tx","id":"sgp","x":514,"y":472,"s":"＋","anc":"start","vis":[],"t":"F","fb":[0,52],"fo":[0,-1.05],"fcl":[-1000000472,0],"fcf":[-67,0.42,"lo"],"_fd":[0,0]},{"f":"ln","id":"stm","pts":[[500,320],[440,320]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"stp","pts":[[500,480],[440,480]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"sto","pts":[[740,400],[900,400]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"dto","cx":900,"cy":400,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"outt","k":"out","bases":[[918,400,"start",[1,0]],[900,364,"middle",[0,-1]]],"need":"out","vis":[],"t":"F","x":900,"y":364,"anc":"middle"},{"f":"lb","id":"inmt","k":"inm","bases":[[424,320,"end",[-1,0]]],"vbases":{"sym":[[424,320,"end",[-1,0]]]},"need":"inm","sel":"mode","var":{"sym":{"x":424,"y":320,"anc":"end"}},"vis":[],"t":"F","x":424,"y":320,"anc":"end"},{"f":"lb","id":"inpt","k":"inp","bases":[[424,480,"end",[-1,0]]],"vbases":{"sym":[[424,480,"end",[-1,0]]]},"need":"inp","sel":"mode","var":{"sym":{"x":424,"y":480,"anc":"end"}},"vis":[],"t":"F","x":424,"y":480,"anc":"end"},{"f":"ln","id":"f1","pts":[[440,320],[440,180],[580,180]],"w":3,"sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"r2b","pts":[[580,162],[700,162],[700,198],[580,198]],"w":3,"fill":"w","close":1,"sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"f2","pts":[[700,180],[820,180],[820,400]],"w":3,"sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"c","id":"f2d","cx":820,"cy":400,"r":6,"fill":"k","sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"c","id":"f1d","cx":440,"cy":320,"r":6,"fill":"k","sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"lb","id":"r2t","k":"r2","bases":[[640,140,"middle",[0,-1]],[640,226,"middle",[0,1]]],"need":"r2","vis":[],"t":"F","x":640,"y":140,"anc":"middle"},{"f":"ln","id":"a1","pts":[[440,320],[380,320]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"r1h","pts":[[260,302],[380,302],[380,338],[260,338]],"w":3,"fill":"w","close":1,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"a2","pts":[[260,320],[160,320],[160,466]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bvp","pts":[[130,472],[190,472]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bvm","pts":[[145,488],[175,488]],"w":7,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"a3","pts":[[160,494],[160,630]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gas","pts":[[160,630],[160,660]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"ga0","pts":[[124,660],[196,660]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"ga1","pts":[[136,670],[184,670]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"ga2","pts":[[148,680],[172,680]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"pg","pts":[[440,480],[440,630]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gps","pts":[[440,630],[440,660]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gp0","pts":[[404,660],[476,660]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gp1","pts":[[416,670],[464,670]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gp2","pts":[[428,680],[452,680]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"b1","pts":[[440,480],[360,480],[360,546]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bqp","pts":[[330,552],[390,552]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"bqm","pts":[[345,568],[375,568]],"w":7,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"bwp","pts":[[330,552],[390,552]],"w":3,"sel":"mode","var":{"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bwm","pts":[[345,568],[375,568]],"w":7,"sel":"mode","var":{"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"b2","pts":[[360,574],[360,630]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gqs","pts":[[360,630],[360,660]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gq0","pts":[[324,660],[396,660]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gq1","pts":[[336,670],[384,670]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gq2","pts":[[348,680],[372,680]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"c1","pts":[[440,320],[220,320],[220,420]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"r1v","pts":[[202,420],[238,420],[238,540],[202,540]],"w":3,"fill":"w","close":1,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"c2","pts":[[220,540],[220,630]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"grs","pts":[[220,630],[220,660]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"gr0","pts":[[184,660],[256,660]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"gr1","pts":[[196,670],[244,670]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"gr2","pts":[[208,680],[232,680]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"lb","id":"r1t","k":"r1","bases":[[320,280,"middle",[0,-1]],[320,366,"middle",[0,1]]],"vbases":{"inv":[[320,280,"middle",[0,-1]],[320,366,"middle",[0,1]]],"non":[[186,480,"end",[-1,0]]],"gen":[[320,280,"middle",[0,-1]],[320,366,"middle",[0,1]]]},"need":"r1","sel":"mode","var":{"inv":{"x":320,"y":280,"anc":"middle"},"non":{"x":186,"y":480,"anc":"end"},"gen":{"x":320,"y":280,"anc":"middle"}},"vis":[],"t":"F","x":320,"y":280,"anc":"middle"},{"f":"lb","id":"vint","k":"vin","bases":[[384,400,"end",[-1,0]]],"vbases":{"sym":[[384,400,"end",[-1,0]]],"inv":[[114,480,"end",[-1,0]]],"non":[[404,600,"start",[1,0]],[314,560,"end",[-1,0]]],"gen":[[114,480,"end",[-1,0]]]},"need":"vin","sel":"mode","var":{"sym":{"x":384,"y":400,"anc":"end"},"inv":{"x":114,"y":480,"anc":"end"},"non":{"x":404,"y":600,"anc":"start"},"gen":{"x":114,"y":480,"anc":"end"}},"vis":[],"t":"F","x":384,"y":400,"anc":"end"},{"f":"lb","id":"v2t","k":"v2","bases":[[404,600,"start",[1,0]],[314,560,"end",[-1,0]]],"need":"v2","vis":[],"t":"F","x":404,"y":600,"anc":"start"},{"f":"ar","id":"vina","x0":400,"y0":350,"x1":400,"y1":450,"w":3,"need":"vin","sel":"mode","var":{"sym":{}},"vis":[],"t":"F"},{"f":"ar","id":"vda","x0":468,"y0":340,"x1":468,"y1":460,"w":3,"o":["vdd"],"need":"vd","vis":[],"t":"F"},{"f":"lb","id":"vdt","k":"vd","bases":[[452,400,"end",[-1,0]]],"o":["vdd"],"need":"vd","vis":[],"t":"F","x":386,"y":400,"anc":"end"},{"f":"ln","id":"vog","pts":[[900,630],[900,660]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog0","pts":[[864,660],[936,660]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog1","pts":[[876,670],[924,670]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog2","pts":[[888,680],[912,680]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ar","id":"voa","x0":900,"y0":616,"x1":900,"y1":420,"w":3,"need":"vout","vis":[],"t":"F"},{"f":"lb","id":"voutt","k":"vout","bases":[[920,540,"start",[1,0]],[880,540,"end",[-1,0]]],"need":"vout","vis":[],"t":"F","x":880,"y":540,"anc":"end"},{"f":"lb","id":"pmt","k":"pm","bases":[[470,286,"middle",[0,-1]],[430,286,"end",[-1,-1]]],"o":["pmd"],"need":"pm","vis":[],"t":"F","x":470,"y":286,"anc":"middle"},{"f":"lb","id":"ppt","k":"pp","bases":[[470,520,"middle",[0,1]],[500,520,"start",[1,1]]],"o":["ppd"],"need":"pp","vis":[],"t":"F","x":542.43,"y":562.43,"anc":"start"},{"f":"lb","id":"pot","k":"po","bases":[[780,366,"middle",[0,-1]],[860,366,"middle",[0,-1]]],"o":["pod"],"need":"po","vis":[],"t":"F","x":740,"y":322,"anc":"middle"},{"f":"ln","id":"isl","pts":[[476,320],[476,480]],"dash":1,"w":3,"o":["isd"],"need":"is","col":"#c92a2a","vis":[],"t":"F"},{"f":"ln","id":"zib","pts":[[456,360],[488,360],[488,440],[456,440]],"dash":1,"w":2,"fill":"w","close":1,"o":["zid"],"need":"zi","vis":[],"t":"F"},{"f":"ln","id":"zil","pts":[[472,320],[472,360]],"dash":1,"w":2,"o":["zid"],"need":"zi","vis":[],"t":"F"},{"f":"ln","id":"zil2","pts":[[472,440],[472,480]],"dash":1,"w":2,"o":["zid"],"need":"zi","vis":[],"t":"F"},{"f":"lb","id":"zit","k":"zi","bases":[[440,400,"end",[-1,0]],[512,400,"start",[1,0]]],"o":["zid"],"need":"zi","vis":[],"t":"F","x":440,"y":400,"anc":"end"},{"f":"ln","id":"zob","pts":[[770,384],[850,384],[850,416],[770,416]],"dash":1,"w":2,"fill":"w","close":1,"o":["zod"],"need":"zo","vis":[],"t":"F"},{"f":"lb","id":"zot","k":"zo","bases":[[810,360,"middle",[0,-1]],[810,446,"middle",[0,1]]],"o":["zod"],"need":"zo","vis":[],"t":"F","x":810,"y":360,"anc":"middle"},{"f":"ar","id":"ia","x0":290,"y0":250,"x1":350,"y1":250,"w":4,"o":["id"],"need":"i","sel":["mode","ia"],"var":{"inv|right":{},"inv|left":{"x0":350,"x1":290},"non|up":{"x0":264,"y0":520,"x1":264,"y1":440},"non|down":{"x0":264,"y0":440,"x1":264,"y1":520},"gen|right":{},"gen|left":{"x0":350,"x1":290}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[320,216,"middle",[0,-1]],[250,250,"end",[-1,0]]],"vbases":{"inv":[[320,216,"middle",[0,-1]],[250,250,"end",[-1,0]]],"non":[[290,480,"start",[1,0]]],"gen":[[320,216,"middle",[0,-1]],[250,250,"end",[-1,0]]]},"o":["id"],"need":"i","sel":"mode","var":{"inv":{"x":320,"y":216,"anc":"middle"},"non":{"x":290,"y":480,"anc":"start"},"gen":{"x":320,"y":216,"anc":"middle"}},"vis":[],"t":"F","x":320,"y":216,"anc":"middle"},{"f":"ar","id":"i2a","x0":610,"y0":110,"x1":670,"y1":110,"w":4,"o":["i2d"],"need":"i2","sel":["mode","i2a"],"var":{"inv|right":{},"inv|left":{"x0":670,"x1":610},"non|right":{},"non|left":{"x0":670,"x1":610},"gen|right":{},"gen|left":{"x0":670,"x1":610}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"i2t","k":"i2","bases":[[700,110,"start",[1,0]],[580,110,"end",[-1,0]]],"o":["i2d"],"need":"i2","vis":[],"t":"F","x":700,"y":110,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU43s2op(d, p, L){ tbFig_Draw(d, p, L, U43S2K.op); }
// ---- 43-3 反転増幅 の図（※ textbook/gen/make_section.py が textbook/gen/data/u43_s3.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U43S3K = {
  op: {"vars":[],"items":[{"f":"ln","id":"tri","pts":[[500,260],[500,540],[740,400]],"w":4,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"tx","id":"inf","x":640,"y":400,"s":"∞","anc":"middle","vis":[],"t":"F"},{"f":"tx","id":"sgm","x":514,"y":328.08,"s":"－","anc":"start","vis":[],"t":"F","fb":[0,-52],"fo":[0,1.05],"fcl":[0,999999672],"fcf":[67,-0.42,"hi"],"_fd":[0,0.08]},{"f":"tx","id":"sgp","x":514,"y":471.92,"s":"＋","anc":"start","vis":[],"t":"F","fb":[0,52],"fo":[0,-1.05],"fcl":[-1000000472,0],"fcf":[-67,0.42,"lo"],"_fd":[0,-0.08]},{"f":"ln","id":"stm","pts":[[500,320],[440,320]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"stp","pts":[[500,480],[440,480]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"sto","pts":[[740,400],[900,400]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"dto","cx":900,"cy":400,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"outt","k":"out","bases":[[918,400,"start",[1,0]],[900,364,"middle",[0,-1]]],"need":"out","vis":[],"t":"F","x":918,"y":400,"anc":"start"},{"f":"lb","id":"inmt","k":"inm","bases":[[424,320,"end",[-1,0]]],"vbases":{"sym":[[424,320,"end",[-1,0]]]},"need":"inm","sel":"mode","var":{"sym":{"x":424,"y":320,"anc":"end"}},"vis":[],"t":"F","x":424,"y":320,"anc":"end"},{"f":"lb","id":"inpt","k":"inp","bases":[[424,480,"end",[-1,0]]],"vbases":{"sym":[[424,480,"end",[-1,0]]]},"need":"inp","sel":"mode","var":{"sym":{"x":424,"y":480,"anc":"end"}},"vis":[],"t":"F","x":424,"y":480,"anc":"end"},{"f":"ln","id":"f1","pts":[[440,320],[440,180],[580,180]],"w":3,"sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"r2b","pts":[[580,162],[700,162],[700,198],[580,198]],"w":3,"fill":"w","close":1,"sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"f2","pts":[[700,180],[820,180],[820,400]],"w":3,"sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"c","id":"f2d","cx":820,"cy":400,"r":6,"fill":"k","sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"c","id":"f1d","cx":440,"cy":320,"r":6,"fill":"k","sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"lb","id":"r2t","k":"r2","bases":[[640,140,"middle",[0,-1]],[640,226,"middle",[0,1]]],"need":"r2","vis":[],"t":"F","x":648,"y":232,"anc":"middle"},{"f":"ln","id":"a1","pts":[[440,320],[380,320]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"r1h","pts":[[260,302],[380,302],[380,338],[260,338]],"w":3,"fill":"w","close":1,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"a2","pts":[[260,320],[160,320],[160,466]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bvp","pts":[[130,472],[190,472]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bvm","pts":[[145,488],[175,488]],"w":7,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"a3","pts":[[160,494],[160,630]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gas","pts":[[160,630],[160,660]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"ga0","pts":[[124,660],[196,660]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"ga1","pts":[[136,670],[184,670]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"ga2","pts":[[148,680],[172,680]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"pg","pts":[[440,480],[440,630]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gps","pts":[[440,630],[440,660]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gp0","pts":[[404,660],[476,660]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gp1","pts":[[416,670],[464,670]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gp2","pts":[[428,680],[452,680]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"b1","pts":[[440,480],[360,480],[360,546]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bqp","pts":[[330,552],[390,552]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"bqm","pts":[[345,568],[375,568]],"w":7,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"bwp","pts":[[330,552],[390,552]],"w":3,"sel":"mode","var":{"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bwm","pts":[[345,568],[375,568]],"w":7,"sel":"mode","var":{"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"b2","pts":[[360,574],[360,630]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gqs","pts":[[360,630],[360,660]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gq0","pts":[[324,660],[396,660]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gq1","pts":[[336,670],[384,670]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gq2","pts":[[348,680],[372,680]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"c1","pts":[[440,320],[220,320],[220,420]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"r1v","pts":[[202,420],[238,420],[238,540],[202,540]],"w":3,"fill":"w","close":1,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"c2","pts":[[220,540],[220,630]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"grs","pts":[[220,630],[220,660]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"gr0","pts":[[184,660],[256,660]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"gr1","pts":[[196,670],[244,670]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"gr2","pts":[[208,680],[232,680]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"lb","id":"r1t","k":"r1","bases":[[320,280,"middle",[0,-1]],[320,366,"middle",[0,1]]],"vbases":{"inv":[[320,280,"middle",[0,-1]],[320,366,"middle",[0,1]]],"non":[[186,480,"end",[-1,0]]],"gen":[[320,280,"middle",[0,-1]],[320,366,"middle",[0,1]]]},"need":"r1","sel":"mode","var":{"inv":{"x":320,"y":372,"anc":"middle"},"non":{"x":186,"y":480,"anc":"end"},"gen":{"x":320,"y":372,"anc":"middle"}},"vis":[],"t":"F","x":320,"y":280,"anc":"middle"},{"f":"lb","id":"vint","k":"vin","bases":[[384,400,"end",[-1,0]]],"vbases":{"sym":[[384,400,"end",[-1,0]]],"inv":[[114,480,"end",[-1,0]]],"non":[[404,600,"start",[1,0]],[314,560,"end",[-1,0]]],"gen":[[114,480,"end",[-1,0]]]},"need":"vin","sel":"mode","var":{"sym":{"x":384,"y":400,"anc":"end"},"inv":{"x":114,"y":480,"anc":"end"},"non":{"x":404,"y":600,"anc":"start"},"gen":{"x":114,"y":480,"anc":"end"}},"vis":[],"t":"F","x":384,"y":400,"anc":"end"},{"f":"lb","id":"v2t","k":"v2","bases":[[404,600,"start",[1,0]],[314,560,"end",[-1,0]]],"need":"v2","vis":[],"t":"F","x":404,"y":600,"anc":"start"},{"f":"ar","id":"vina","x0":400,"y0":350,"x1":400,"y1":450,"w":3,"need":"vin","sel":"mode","var":{"sym":{}},"vis":[],"t":"F"},{"f":"ar","id":"vda","x0":468,"y0":340,"x1":468,"y1":460,"w":3,"o":["vdd"],"need":"vd","vis":[],"t":"F"},{"f":"lb","id":"vdt","k":"vd","bases":[[452,400,"end",[-1,0]]],"o":["vdd"],"need":"vd","vis":[],"t":"F","x":452,"y":400,"anc":"end"},{"f":"ln","id":"vog","pts":[[900,630],[900,660]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog0","pts":[[864,660],[936,660]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog1","pts":[[876,670],[924,670]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog2","pts":[[888,680],[912,680]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ar","id":"voa","x0":900,"y0":616,"x1":900,"y1":420,"w":3,"need":"vout","vis":[],"t":"F"},{"f":"lb","id":"voutt","k":"vout","bases":[[920,540,"start",[1,0]],[880,540,"end",[-1,0]]],"need":"vout","vis":[],"t":"F","x":880,"y":540,"anc":"end"},{"f":"lb","id":"pmt","k":"pm","bases":[[470,286,"middle",[0,-1]],[430,286,"end",[-1,-1]]],"o":["pmd"],"need":"pm","vis":[],"t":"F","x":411.62,"y":211.05,"anc":"end"},{"f":"lb","id":"ppt","k":"pp","bases":[[470,520,"middle",[0,1]],[500,520,"start",[1,1]]],"o":["ppd"],"need":"pp","vis":[],"t":"F","x":560.81,"y":544.04,"anc":"start"},{"f":"lb","id":"pot","k":"po","bases":[[780,366,"middle",[0,-1]],[860,366,"middle",[0,-1]]],"o":["pod"],"need":"po","vis":[],"t":"F","x":764,"y":346,"anc":"middle"},{"f":"ln","id":"isl","pts":[[476,320],[476,480]],"dash":1,"w":3,"o":["isd"],"need":"is","col":"#c92a2a","vis":[],"t":"F"},{"f":"ln","id":"zib","pts":[[456,360],[488,360],[488,440],[456,440]],"dash":1,"w":2,"fill":"w","close":1,"o":["zid"],"need":"zi","vis":[],"t":"F"},{"f":"ln","id":"zil","pts":[[472,320],[472,360]],"dash":1,"w":2,"o":["zid"],"need":"zi","vis":[],"t":"F"},{"f":"ln","id":"zil2","pts":[[472,440],[472,480]],"dash":1,"w":2,"o":["zid"],"need":"zi","vis":[],"t":"F"},{"f":"lb","id":"zit","k":"zi","bases":[[440,400,"end",[-1,0]],[512,400,"start",[1,0]]],"o":["zid"],"need":"zi","vis":[],"t":"F","x":440,"y":400,"anc":"end"},{"f":"ln","id":"zob","pts":[[770,384],[850,384],[850,416],[770,416]],"dash":1,"w":2,"fill":"w","close":1,"o":["zod"],"need":"zo","vis":[],"t":"F"},{"f":"lb","id":"zot","k":"zo","bases":[[810,360,"middle",[0,-1]],[810,446,"middle",[0,1]]],"o":["zod"],"need":"zo","vis":[],"t":"F","x":810,"y":360,"anc":"middle"},{"f":"ar","id":"ia","x0":290,"y0":250,"x1":350,"y1":250,"w":4,"o":["id"],"need":"i","sel":["mode","ia"],"var":{"inv|right":{},"inv|left":{"x0":350,"x1":290},"non|up":{"x0":264,"y0":520,"x1":264,"y1":440},"non|down":{"x0":264,"y0":440,"x1":264,"y1":520},"gen|right":{},"gen|left":{"x0":350,"x1":290}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[320,216,"middle",[0,-1]],[250,250,"end",[-1,0]]],"vbases":{"inv":[[320,216,"middle",[0,-1]],[250,250,"end",[-1,0]]],"non":[[290,480,"start",[1,0]]],"gen":[[320,216,"middle",[0,-1]],[250,250,"end",[-1,0]]]},"o":["id"],"need":"i","sel":"mode","var":{"inv":{"x":304,"y":210,"anc":"middle"},"non":{"x":290,"y":480,"anc":"start"},"gen":{"x":304,"y":210,"anc":"middle"}},"vis":[],"t":"F","x":320,"y":216,"anc":"middle"},{"f":"ar","id":"i2a","x0":610,"y0":110,"x1":670,"y1":110,"w":4,"o":["i2d"],"need":"i2","sel":["mode","i2a"],"var":{"inv|right":{},"inv|left":{"x0":670,"x1":610},"non|right":{},"non|left":{"x0":670,"x1":610},"gen|right":{},"gen|left":{"x0":670,"x1":610}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"i2t","k":"i2","bases":[[700,110,"start",[1,0]],[580,110,"end",[-1,0]]],"o":["i2d"],"need":"i2","vis":[],"t":"F","x":700,"y":110,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU43s3op(d, p, L){ tbFig_Draw(d, p, L, U43S3K.op); }
// ---- 43-4 非反転増幅 の図（※ textbook/gen/make_section.py が textbook/gen/data/u43_s4.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U43S4K = {
  op: {"vars":[],"items":[{"f":"ln","id":"tri","pts":[[500,260],[500,540],[740,400]],"w":4,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"tx","id":"inf","x":640,"y":400,"s":"∞","anc":"middle","vis":[],"t":"F"},{"f":"tx","id":"sgm","x":514,"y":328.08,"s":"－","anc":"start","vis":[],"t":"F","fb":[0,-52],"fo":[0,1.05],"fcl":[0,999999672],"fcf":[67,-0.42,"hi"],"_fd":[0,0.08]},{"f":"tx","id":"sgp","x":514,"y":471.92,"s":"＋","anc":"start","vis":[],"t":"F","fb":[0,52],"fo":[0,-1.05],"fcl":[-1000000472,0],"fcf":[-67,0.42,"lo"],"_fd":[0,-0.08]},{"f":"ln","id":"stm","pts":[[500,320],[440,320]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"stp","pts":[[500,480],[440,480]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"sto","pts":[[740,400],[900,400]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"dto","cx":900,"cy":400,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"outt","k":"out","bases":[[918,400,"start",[1,0]],[900,364,"middle",[0,-1]]],"need":"out","vis":[],"t":"F","x":918,"y":400,"anc":"start"},{"f":"lb","id":"inmt","k":"inm","bases":[[424,320,"end",[-1,0]]],"vbases":{"sym":[[424,320,"end",[-1,0]]]},"need":"inm","sel":"mode","var":{"sym":{"x":424,"y":320,"anc":"end"}},"vis":[],"t":"F","x":424,"y":320,"anc":"end"},{"f":"lb","id":"inpt","k":"inp","bases":[[424,480,"end",[-1,0]]],"vbases":{"sym":[[424,480,"end",[-1,0]]]},"need":"inp","sel":"mode","var":{"sym":{"x":424,"y":480,"anc":"end"}},"vis":[],"t":"F","x":424,"y":480,"anc":"end"},{"f":"ln","id":"f1","pts":[[440,320],[440,180],[580,180]],"w":3,"sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"r2b","pts":[[580,162],[700,162],[700,198],[580,198]],"w":3,"fill":"w","close":1,"sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"f2","pts":[[700,180],[820,180],[820,400]],"w":3,"sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"c","id":"f2d","cx":820,"cy":400,"r":6,"fill":"k","sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"c","id":"f1d","cx":440,"cy":320,"r":6,"fill":"k","sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"lb","id":"r2t","k":"r2","bases":[[640,140,"middle",[0,-1]],[640,226,"middle",[0,1]]],"need":"r2","vis":[],"t":"F","x":648,"y":232,"anc":"middle"},{"f":"ln","id":"a1","pts":[[440,320],[380,320]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"r1h","pts":[[260,302],[380,302],[380,338],[260,338]],"w":3,"fill":"w","close":1,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"a2","pts":[[260,320],[160,320],[160,466]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bvp","pts":[[130,472],[190,472]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bvm","pts":[[145,488],[175,488]],"w":7,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"a3","pts":[[160,494],[160,630]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gas","pts":[[160,630],[160,660]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"ga0","pts":[[124,660],[196,660]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"ga1","pts":[[136,670],[184,670]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"ga2","pts":[[148,680],[172,680]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"pg","pts":[[440,480],[440,630]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gps","pts":[[440,630],[440,660]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gp0","pts":[[404,660],[476,660]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gp1","pts":[[416,670],[464,670]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gp2","pts":[[428,680],[452,680]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"b1","pts":[[440,480],[360,480],[360,546]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bqp","pts":[[330,552],[390,552]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"bqm","pts":[[345,568],[375,568]],"w":7,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"bwp","pts":[[330,552],[390,552]],"w":3,"sel":"mode","var":{"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bwm","pts":[[345,568],[375,568]],"w":7,"sel":"mode","var":{"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"b2","pts":[[360,574],[360,630]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gqs","pts":[[360,630],[360,660]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gq0","pts":[[324,660],[396,660]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gq1","pts":[[336,670],[384,670]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gq2","pts":[[348,680],[372,680]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"c1","pts":[[440,320],[220,320],[220,420]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"r1v","pts":[[202,420],[238,420],[238,540],[202,540]],"w":3,"fill":"w","close":1,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"c2","pts":[[220,540],[220,630]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"grs","pts":[[220,630],[220,660]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"gr0","pts":[[184,660],[256,660]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"gr1","pts":[[196,670],[244,670]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"gr2","pts":[[208,680],[232,680]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"lb","id":"r1t","k":"r1","bases":[[320,280,"middle",[0,-1]],[320,366,"middle",[0,1]]],"vbases":{"inv":[[320,280,"middle",[0,-1]],[320,366,"middle",[0,1]]],"non":[[186,480,"end",[-1,0]]],"gen":[[320,280,"middle",[0,-1]],[320,366,"middle",[0,1]]]},"need":"r1","sel":"mode","var":{"inv":{"x":320,"y":372,"anc":"middle"},"non":{"x":186,"y":480,"anc":"end"},"gen":{"x":320,"y":372,"anc":"middle"}},"vis":[],"t":"F","x":320,"y":280,"anc":"middle"},{"f":"lb","id":"vint","k":"vin","bases":[[384,400,"end",[-1,0]]],"vbases":{"sym":[[384,400,"end",[-1,0]]],"inv":[[114,480,"end",[-1,0]]],"non":[[404,600,"start",[1,0]],[314,560,"end",[-1,0]]],"gen":[[114,480,"end",[-1,0]]]},"need":"vin","sel":"mode","var":{"sym":{"x":384,"y":400,"anc":"end"},"inv":{"x":114,"y":480,"anc":"end"},"non":{"x":404,"y":600,"anc":"start"},"gen":{"x":114,"y":480,"anc":"end"}},"vis":[],"t":"F","x":384,"y":400,"anc":"end"},{"f":"lb","id":"v2t","k":"v2","bases":[[404,600,"start",[1,0]],[314,560,"end",[-1,0]]],"need":"v2","vis":[],"t":"F","x":404,"y":600,"anc":"start"},{"f":"ar","id":"vina","x0":400,"y0":350,"x1":400,"y1":450,"w":3,"need":"vin","sel":"mode","var":{"sym":{}},"vis":[],"t":"F"},{"f":"ar","id":"vda","x0":468,"y0":340,"x1":468,"y1":460,"w":3,"o":["vdd"],"need":"vd","vis":[],"t":"F"},{"f":"lb","id":"vdt","k":"vd","bases":[[452,400,"end",[-1,0]]],"o":["vdd"],"need":"vd","vis":[],"t":"F","x":452,"y":400,"anc":"end"},{"f":"ln","id":"vog","pts":[[900,630],[900,660]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog0","pts":[[864,660],[936,660]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog1","pts":[[876,670],[924,670]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog2","pts":[[888,680],[912,680]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ar","id":"voa","x0":900,"y0":616,"x1":900,"y1":420,"w":3,"need":"vout","vis":[],"t":"F"},{"f":"lb","id":"voutt","k":"vout","bases":[[920,540,"start",[1,0]],[880,540,"end",[-1,0]]],"need":"vout","vis":[],"t":"F","x":880,"y":540,"anc":"end"},{"f":"lb","id":"pmt","k":"pm","bases":[[470,286,"middle",[0,-1]],[430,286,"end",[-1,-1]]],"o":["pmd"],"need":"pm","vis":[],"t":"F","x":411.62,"y":211.05,"anc":"end"},{"f":"lb","id":"ppt","k":"pp","bases":[[470,520,"middle",[0,1]],[500,520,"start",[1,1]]],"o":["ppd"],"need":"pp","vis":[],"t":"F","x":560.81,"y":544.04,"anc":"start"},{"f":"lb","id":"pot","k":"po","bases":[[780,366,"middle",[0,-1]],[860,366,"middle",[0,-1]]],"o":["pod"],"need":"po","vis":[],"t":"F","x":764,"y":346,"anc":"middle"},{"f":"ln","id":"isl","pts":[[476,320],[476,480]],"dash":1,"w":3,"o":["isd"],"need":"is","col":"#c92a2a","vis":[],"t":"F"},{"f":"ln","id":"zib","pts":[[456,360],[488,360],[488,440],[456,440]],"dash":1,"w":2,"fill":"w","close":1,"o":["zid"],"need":"zi","vis":[],"t":"F"},{"f":"ln","id":"zil","pts":[[472,320],[472,360]],"dash":1,"w":2,"o":["zid"],"need":"zi","vis":[],"t":"F"},{"f":"ln","id":"zil2","pts":[[472,440],[472,480]],"dash":1,"w":2,"o":["zid"],"need":"zi","vis":[],"t":"F"},{"f":"lb","id":"zit","k":"zi","bases":[[440,400,"end",[-1,0]],[512,400,"start",[1,0]]],"o":["zid"],"need":"zi","vis":[],"t":"F","x":440,"y":400,"anc":"end"},{"f":"ln","id":"zob","pts":[[770,384],[850,384],[850,416],[770,416]],"dash":1,"w":2,"fill":"w","close":1,"o":["zod"],"need":"zo","vis":[],"t":"F"},{"f":"lb","id":"zot","k":"zo","bases":[[810,360,"middle",[0,-1]],[810,446,"middle",[0,1]]],"o":["zod"],"need":"zo","vis":[],"t":"F","x":810,"y":360,"anc":"middle"},{"f":"ar","id":"ia","x0":290,"y0":250,"x1":350,"y1":250,"w":4,"o":["id"],"need":"i","sel":["mode","ia"],"var":{"inv|right":{},"inv|left":{"x0":350,"x1":290},"non|up":{"x0":264,"y0":520,"x1":264,"y1":440},"non|down":{"x0":264,"y0":440,"x1":264,"y1":520},"gen|right":{},"gen|left":{"x0":350,"x1":290}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[320,216,"middle",[0,-1]],[250,250,"end",[-1,0]]],"vbases":{"inv":[[320,216,"middle",[0,-1]],[250,250,"end",[-1,0]]],"non":[[290,480,"start",[1,0]]],"gen":[[320,216,"middle",[0,-1]],[250,250,"end",[-1,0]]]},"o":["id"],"need":"i","sel":"mode","var":{"inv":{"x":304,"y":210,"anc":"middle"},"non":{"x":290,"y":480,"anc":"start"},"gen":{"x":304,"y":210,"anc":"middle"}},"vis":[],"t":"F","x":320,"y":216,"anc":"middle"},{"f":"ar","id":"i2a","x0":610,"y0":110,"x1":670,"y1":110,"w":4,"o":["i2d"],"need":"i2","sel":["mode","i2a"],"var":{"inv|right":{},"inv|left":{"x0":670,"x1":610},"non|right":{},"non|left":{"x0":670,"x1":610},"gen|right":{},"gen|left":{"x0":670,"x1":610}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"i2t","k":"i2","bases":[[700,110,"start",[1,0]],[580,110,"end",[-1,0]]],"o":["i2d"],"need":"i2","vis":[],"t":"F","x":700,"y":110,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU43s4op(d, p, L){ tbFig_Draw(d, p, L, U43S4K.op); }
// ---- 43-5 解き方 の図（※ textbook/gen/make_section.py が textbook/gen/data/u43_s5.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U43S5K = {
  op: {"vars":[],"items":[{"f":"ln","id":"tri","pts":[[500,260],[500,540],[740,400]],"w":4,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"tx","id":"inf","x":640,"y":400,"s":"∞","anc":"middle","vis":[],"t":"F"},{"f":"tx","id":"sgm","x":514,"y":328.08,"s":"－","anc":"start","vis":[],"t":"F","fb":[0,-52],"fo":[0,1.05],"fcl":[0,999999672],"fcf":[67,-0.42,"hi"],"_fd":[0,0.08]},{"f":"tx","id":"sgp","x":514,"y":471.92,"s":"＋","anc":"start","vis":[],"t":"F","fb":[0,52],"fo":[0,-1.05],"fcl":[-1000000472,0],"fcf":[-67,0.42,"lo"],"_fd":[0,-0.08]},{"f":"ln","id":"stm","pts":[[500,320],[440,320]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"stp","pts":[[500,480],[440,480]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"sto","pts":[[740,400],[900,400]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"dto","cx":900,"cy":400,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"outt","k":"out","bases":[[918,400,"start",[1,0]],[900,364,"middle",[0,-1]]],"need":"out","vis":[],"t":"F","x":918,"y":400,"anc":"start"},{"f":"lb","id":"inmt","k":"inm","bases":[[424,320,"end",[-1,0]]],"vbases":{"sym":[[424,320,"end",[-1,0]]]},"need":"inm","sel":"mode","var":{"sym":{"x":424,"y":320,"anc":"end"}},"vis":[],"t":"F","x":424,"y":320,"anc":"end"},{"f":"lb","id":"inpt","k":"inp","bases":[[424,480,"end",[-1,0]]],"vbases":{"sym":[[424,480,"end",[-1,0]]]},"need":"inp","sel":"mode","var":{"sym":{"x":424,"y":480,"anc":"end"}},"vis":[],"t":"F","x":424,"y":480,"anc":"end"},{"f":"ln","id":"f1","pts":[[440,320],[440,180],[580,180]],"w":3,"sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"r2b","pts":[[580,162],[700,162],[700,198],[580,198]],"w":3,"fill":"w","close":1,"sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"f2","pts":[[700,180],[820,180],[820,400]],"w":3,"sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"c","id":"f2d","cx":820,"cy":400,"r":6,"fill":"k","sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"c","id":"f1d","cx":440,"cy":320,"r":6,"fill":"k","sel":"mode","var":{"inv":{},"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"lb","id":"r2t","k":"r2","bases":[[640,140,"middle",[0,-1]],[640,226,"middle",[0,1]]],"need":"r2","vis":[],"t":"F","x":648,"y":232,"anc":"middle"},{"f":"ln","id":"a1","pts":[[440,320],[380,320]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"r1h","pts":[[260,302],[380,302],[380,338],[260,338]],"w":3,"fill":"w","close":1,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"a2","pts":[[260,320],[160,320],[160,466]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bvp","pts":[[130,472],[190,472]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bvm","pts":[[145,488],[175,488]],"w":7,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"a3","pts":[[160,494],[160,630]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gas","pts":[[160,630],[160,660]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"ga0","pts":[[124,660],[196,660]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"ga1","pts":[[136,670],[184,670]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"ga2","pts":[[148,680],[172,680]],"w":3,"sel":"mode","var":{"inv":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"pg","pts":[[440,480],[440,630]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gps","pts":[[440,630],[440,660]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gp0","pts":[[404,660],[476,660]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gp1","pts":[[416,670],[464,670]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"gp2","pts":[[428,680],[452,680]],"w":3,"sel":"mode","var":{"inv":{}},"vis":[],"t":"F"},{"f":"ln","id":"b1","pts":[[440,480],[360,480],[360,546]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bqp","pts":[[330,552],[390,552]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"bqm","pts":[[345,568],[375,568]],"w":7,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"bwp","pts":[[330,552],[390,552]],"w":3,"sel":"mode","var":{"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"bwm","pts":[[345,568],[375,568]],"w":7,"sel":"mode","var":{"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"b2","pts":[[360,574],[360,630]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gqs","pts":[[360,630],[360,660]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gq0","pts":[[324,660],[396,660]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gq1","pts":[[336,670],[384,670]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"gq2","pts":[[348,680],[372,680]],"w":3,"sel":"mode","var":{"non":{},"gen":{}},"vis":[],"t":"F"},{"f":"ln","id":"c1","pts":[[440,320],[220,320],[220,420]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"r1v","pts":[[202,420],[238,420],[238,540],[202,540]],"w":3,"fill":"w","close":1,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"c2","pts":[[220,540],[220,630]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"grs","pts":[[220,630],[220,660]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"gr0","pts":[[184,660],[256,660]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"gr1","pts":[[196,670],[244,670]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"ln","id":"gr2","pts":[[208,680],[232,680]],"w":3,"sel":"mode","var":{"non":{}},"vis":[],"t":"F"},{"f":"lb","id":"r1t","k":"r1","bases":[[320,280,"middle",[0,-1]],[320,366,"middle",[0,1]]],"vbases":{"inv":[[320,280,"middle",[0,-1]],[320,366,"middle",[0,1]]],"non":[[186,480,"end",[-1,0]]],"gen":[[320,280,"middle",[0,-1]],[320,366,"middle",[0,1]]]},"need":"r1","sel":"mode","var":{"inv":{"x":320,"y":372,"anc":"middle"},"non":{"x":186,"y":480,"anc":"end"},"gen":{"x":320,"y":372,"anc":"middle"}},"vis":[],"t":"F","x":320,"y":280,"anc":"middle"},{"f":"lb","id":"vint","k":"vin","bases":[[384,400,"end",[-1,0]]],"vbases":{"sym":[[384,400,"end",[-1,0]]],"inv":[[114,480,"end",[-1,0]]],"non":[[404,600,"start",[1,0]],[314,560,"end",[-1,0]]],"gen":[[114,480,"end",[-1,0]]]},"need":"vin","sel":"mode","var":{"sym":{"x":384,"y":400,"anc":"end"},"inv":{"x":114,"y":480,"anc":"end"},"non":{"x":404,"y":600,"anc":"start"},"gen":{"x":114,"y":480,"anc":"end"}},"vis":[],"t":"F","x":384,"y":400,"anc":"end"},{"f":"lb","id":"v2t","k":"v2","bases":[[404,600,"start",[1,0]],[314,560,"end",[-1,0]]],"need":"v2","vis":[],"t":"F","x":484,"y":656,"anc":"start"},{"f":"ar","id":"vina","x0":400,"y0":350,"x1":400,"y1":450,"w":3,"need":"vin","sel":"mode","var":{"sym":{}},"vis":[],"t":"F"},{"f":"ar","id":"vda","x0":468,"y0":340,"x1":468,"y1":460,"w":3,"o":["vdd"],"need":"vd","vis":[],"t":"F"},{"f":"lb","id":"vdt","k":"vd","bases":[[452,400,"end",[-1,0]]],"o":["vdd"],"need":"vd","vis":[],"t":"F","x":452,"y":400,"anc":"end"},{"f":"ln","id":"vog","pts":[[900,630],[900,660]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog0","pts":[[864,660],[936,660]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog1","pts":[[876,670],[924,670]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog2","pts":[[888,680],[912,680]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ar","id":"voa","x0":900,"y0":616,"x1":900,"y1":420,"w":3,"need":"vout","vis":[],"t":"F"},{"f":"lb","id":"voutt","k":"vout","bases":[[920,540,"start",[1,0]],[880,540,"end",[-1,0]]],"need":"vout","vis":[],"t":"F","x":880,"y":540,"anc":"end"},{"f":"lb","id":"pmt","k":"pm","bases":[[470,286,"middle",[0,-1]],[430,286,"end",[-1,-1]]],"o":["pmd"],"need":"pm","vis":[],"t":"F","x":411.62,"y":211.05,"anc":"end"},{"f":"lb","id":"ppt","k":"pp","bases":[[470,520,"middle",[0,1]],[500,520,"start",[1,1]]],"o":["ppd"],"need":"pp","vis":[],"t":"F","x":560.81,"y":544.04,"anc":"start"},{"f":"lb","id":"pot","k":"po","bases":[[780,366,"middle",[0,-1]],[860,366,"middle",[0,-1]]],"o":["pod"],"need":"po","vis":[],"t":"F","x":780,"y":346,"anc":"middle"},{"f":"ln","id":"isl","pts":[[476,320],[476,480]],"dash":1,"w":3,"o":["isd"],"need":"is","col":"#c92a2a","vis":[],"t":"F"},{"f":"ln","id":"zib","pts":[[456,360],[488,360],[488,440],[456,440]],"dash":1,"w":2,"fill":"w","close":1,"o":["zid"],"need":"zi","vis":[],"t":"F"},{"f":"ln","id":"zil","pts":[[472,320],[472,360]],"dash":1,"w":2,"o":["zid"],"need":"zi","vis":[],"t":"F"},{"f":"ln","id":"zil2","pts":[[472,440],[472,480]],"dash":1,"w":2,"o":["zid"],"need":"zi","vis":[],"t":"F"},{"f":"lb","id":"zit","k":"zi","bases":[[440,400,"end",[-1,0]],[512,400,"start",[1,0]]],"o":["zid"],"need":"zi","vis":[],"t":"F","x":440,"y":400,"anc":"end"},{"f":"ln","id":"zob","pts":[[770,384],[850,384],[850,416],[770,416]],"dash":1,"w":2,"fill":"w","close":1,"o":["zod"],"need":"zo","vis":[],"t":"F"},{"f":"lb","id":"zot","k":"zo","bases":[[810,360,"middle",[0,-1]],[810,446,"middle",[0,1]]],"o":["zod"],"need":"zo","vis":[],"t":"F","x":810,"y":360,"anc":"middle"},{"f":"ar","id":"ia","x0":290,"y0":250,"x1":350,"y1":250,"w":4,"o":["id"],"need":"i","sel":["mode","ia"],"var":{"inv|right":{},"inv|left":{"x0":350,"x1":290},"non|up":{"x0":264,"y0":520,"x1":264,"y1":440},"non|down":{"x0":264,"y0":440,"x1":264,"y1":520},"gen|right":{},"gen|left":{"x0":350,"x1":290}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[320,216,"middle",[0,-1]],[250,250,"end",[-1,0]]],"vbases":{"inv":[[320,216,"middle",[0,-1]],[250,250,"end",[-1,0]]],"non":[[290,480,"start",[1,0]]],"gen":[[320,216,"middle",[0,-1]],[250,250,"end",[-1,0]]]},"o":["id"],"need":"i","sel":"mode","var":{"inv":{"x":304,"y":210,"anc":"middle"},"non":{"x":290,"y":480,"anc":"start"},"gen":{"x":304,"y":210,"anc":"middle"}},"vis":[],"t":"F","x":320,"y":216,"anc":"middle"},{"f":"ar","id":"i2a","x0":610,"y0":110,"x1":670,"y1":110,"w":4,"o":["i2d"],"need":"i2","sel":["mode","i2a"],"var":{"inv|right":{},"inv|left":{"x0":670,"x1":610},"non|right":{},"non|left":{"x0":670,"x1":610},"gen|right":{},"gen|left":{"x0":670,"x1":610}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"i2t","k":"i2","bases":[[700,110,"start",[1,0]],[580,110,"end",[-1,0]]],"o":["i2d"],"need":"i2","vis":[],"t":"F","x":700,"y":110,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU43s5op(d, p, L){ tbFig_Draw(d, p, L, U43S5K.op); }
var KINDS = {u43s1op: tbU43s1op, u43s2op: tbU43s2op, u43s3op: tbU43s3op, u43s4op: tbU43s4op, u43s5op: tbU43s5op};
// 電流の点の通り道（＋極から出る向き）。点の間隔＝base / I（I＝その道の電流の比）
var FLOWK = {
  // 43-1 の図は電流が流れないので載せない,
  // 43-2 の図は電流が流れないので載せない,
  // 43-3 の図は電流が流れないので載せない,
  // 43-4 の図は電流が流れないので載せない,
  // 43-5 の図は電流が流れないので載せない
};

// 43-1 理想オペアンプ の練習（※ textbook/gen/make_section.py が textbook/gen/data/u43_s1.py から作った。手で直さない（データを直して作り直す）。）
function tbU43s1_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU43s1_ratio(a){ var g = a.reduce(function(x, y){ return tbU43s1_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU43s1_par(a, b){ return a * b / (a + b); }
function tbU43s1_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU43s1_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU43s1_Qterm(r){
  var gcd = tbU43s1_gcd, ratio = tbU43s1_ratio, par = tbU43s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var _c = choices(r, [{t: "反転入力（－）と非反転入力（＋）", v: "ok"}, {t: "エミッタとベース", v: "eb", why: "それはトランジスタの端子"}, {t: "アノードとカソード", v: "ak", why: "それはダイオードの端子"}, {t: "反転入力（－）だけ", v: "one", why: "入力端子は2つ"}]);
    return {form: "u43s1term", text: "オペアンプの入力端子の組として、正しい物はどれか。", fig: {kind: "u43s1op", L: tbU43s1_fig({"mode":"sym","inm":"反転入力","inp":"非反転入力","out":"出力"}, [["inm", "?"], ["inp", "?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["入力端子は2つ、出力端子は1つ", "反転入力（－）と非反転入力（＋）"], chk: {form: "u43s1term", p: {}}};
  }
  throw new Error("u43s1term：条件に合う数字が見つからない");
}
function tbU43s1_Qprop(r){
  var gcd = tbU43s1_gcd, ratio = tbU43s1_ratio, par = tbU43s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [0,1,2]);
    var pn = (['入力インピーダンス', '出力インピーダンス', '電圧増幅度'][k]);
    var a0 = (k == 1 ? '$0$' : '無限大');
    var a1 = (k == 1 ? '無限大' : '$0$');
    var y1 = (k == 1 ? '出力インピーダンスは $0$' : (k == 0 ? '入力インピーダンスは無限大' : '電圧増幅度は無限大'));
    var _c = choices(r, [{t: String(a0), v: String(a0)}, {t: String(a1), v: String(a1), why: String(y1)}, {t: "$1$", v: "1", why: "理想オペアンプでは、無限大か $0$ のどちらか"}, {t: "周波数で決まる", v: "f", why: "理想オペアンプは、どんな周波数でも使える"}]);
    return {form: "u43s1prop", text: "理想オペアンプの" + String(pn) + "はどれか。", fig: {kind: "u43s1op", L: tbU43s1_fig({"mode":"sym","inm":"反転入力","inp":"非反転入力","out":"出力"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["入力インピーダンス 無限大、出力インピーダンス $0$、電圧増幅度 無限大", String(pn) + "は" + String(a0)], chk: {form: "u43s1prop", p: {k: k}}};
  }
  throw new Error("u43s1prop：条件に合う数字が見つからない");
}
function tbU43s1_Qav(r){
  var gcd = tbU43s1_gcd, ratio = tbU43s1_ratio, par = tbU43s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var vi = pick(r, [1,2,4,5,10,20,50]);
    var g = pick(r, [2,3,4,5,10,20,50,100]);
    var VI = (vi / 100);
    var VO = (g * vi / 100);
    var INV = (1 / g);
    var DF = (g * vi / 100 - vi / 100);
    if (!(nice(VO) && nice(INV) && nice(DF) && distinct([g, INV, DF, VO]))) continue;
    var _c = choices(r, [{t: "$" + fmt(g) + "$", v: fmt(g)}, {t: "$" + fmt(INV) + "$", v: fmt(INV), why: "分母と分子が逆。$A_v = \\dfrac{V_{out}}{V_{in}}$"}, {t: "$" + fmt(DF) + "$", v: fmt(DF), why: "引いた。割合は割り算で出す"}, {t: "$" + fmt(VO) + "$", v: fmt(VO), why: "出力電圧のまま。入力電圧で割る"}]);
    return {form: "u43s1av", text: "ある増幅回路に $" + fmt(VI) + "\\,\\mathrm{V}$ の入力電圧を加えたところ、出力電圧が $" + fmt(VO) + "\\,\\mathrm{V}$ になった。電圧増幅度 $A_v$ はいくらか。", fig: {kind: "u43s1op", L: tbU43s1_fig({"mode":"sym","inm":"反転入力","inp":"非反転入力","out":"出力"}, [["mode", "sym"], ["vin", "{V}_in=" + fmt(VI) + " V"], ["vout", "{V}_out=" + fmt(VO) + " V"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$A_v = \\dfrac{V_{out}}{V_{in}}$", "$A_v = \\dfrac{" + fmt(VO) + "}{" + fmt(VI) + "} = " + fmt(g) + "$"], chk: {form: "u43s1av", p: {vi: vi, g: g}}};
  }
  throw new Error("u43s1av：条件に合う数字が見つからない");
}
// 43-2 イマジナリーショート の練習（※ textbook/gen/make_section.py が textbook/gen/data/u43_s2.py から作った。手で直さない（データを直して作り直す）。）
function tbU43s2_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU43s2_ratio(a){ var g = a.reduce(function(x, y){ return tbU43s2_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU43s2_par(a, b){ return a * b / (a + b); }
function tbU43s2_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU43s2_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU43s2_Qeq(r){
  var gcd = tbU43s2_gcd, ratio = tbU43s2_ratio, par = tbU43s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var _c = choices(r, [{t: "2つの入力端子の電位", v: "ok"}, {t: "入力端子と出力端子の電位", v: "io", why: "出力端子の電位は、入力端子と等しいとは限らない"}, {t: "2つの入力端子に流れ込む電流と出力の電流", v: "cur", why: "イマジナリーショートは電位の話。入力端子には電流が流れ込まない"}, {t: "出力電圧と $0\\,\\mathrm{V}$", v: "zero", why: "$0$ になるのは、2つの入力端子の間の電圧"}]);
    return {form: "u43s2eq", text: "理想オペアンプで、イマジナリーショートにより等しくなる物はどれか。", fig: {kind: "u43s2op", L: tbU43s2_fig({"mode":"sym","out":"出力"}, [["is", 1]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$A_v$ が無限大なので、2つの入力端子の間の電圧はほぼ $0$", "2つの入力端子の電位が等しい"], chk: {form: "u43s2eq", p: {}}};
  }
  throw new Error("u43s2eq：条件に合う数字が見つからない");
}
function tbU43s2_Qpot(r){
  var gcd = tbU43s2_gcd, ratio = tbU43s2_ratio, par = tbU43s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var P = pick(r, [1,2,3,4,5,6,8,10]);
    var VO = pick(r, [3,5,6,8,9,10,12,15]);
    var DF = (VO - P);
    if (!(VO > P && distinct([P, VO, VO - P]))) continue;
    var ok = (P);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU43s2_three(ok, [{x: (VO), why: "それは出力端子の電位"}, {x: (DF), why: "差をとった。2つの入力端子の電位は等しい"}, {x: (2 * P), why: "2つの入力端子の電位は等しい"}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    return {form: "u43s2pot", text: "理想オペアンプで、＋端子の電位が $" + fmt(P) + "\\,\\mathrm{V}$、出力端子の電位が $" + fmt(VO) + "\\,\\mathrm{V}$ であった。－端子の電位は何 V か。", fig: {kind: "u43s2op", L: tbU43s2_fig({"mode":"sym","out":"出力"}, [["pp", "{V}=" + qf(P, "V")], ["po", "{V}=" + qf(VO, "V")], ["pm", "?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["イマジナリーショートで、2つの入力端子の電位は等しい", "－端子の電位 $= " + qv(ok, "V") + "$"], chk: {form: "u43s2pot", p: {P: P, VO: VO}}};
  }
  throw new Error("u43s2pot：条件に合う数字が見つからない");
}
function tbU43s2_Qvin(r){
  var gcd = tbU43s2_gcd, ratio = tbU43s2_ratio, par = tbU43s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [1,2,3,4,5,6,8,10,12]);
    var h = (V / 2);
    if (!(nice(h))) continue;
    var _c = choices(r, [{t: "$" + fmt(V) + " \\times 10^{-5}\\,\\mathrm{V}$", v: fmt(V) + "e-5"}, {t: "$" + fmt(V) + " \\times 10^{5}\\,\\mathrm{V}$", v: fmt(V) + "e5", why: "かけた。$V_{in} = \\dfrac{V_{out}}{A_v}$"}, {t: "$" + fmt(V) + "\\,\\mathrm{V}$", v: fmt(V) + "e0", why: "出力電圧のまま。$A_v$ で割る"}, {t: "$" + fmt(h) + "\\,\\mathrm{V}$", v: "h", why: "半分に分かれるのではない。$A_v$ で割る"}]);
    return {form: "u43s2vin", text: "電圧増幅度 $A_v = 10^{5}$ のオペアンプで、出力電圧が $" + fmt(V) + "\\,\\mathrm{V}$ であった。2つの入力端子の間の電圧 $V_{in}$ は何 V か。", fig: {kind: "u43s2op", L: tbU43s2_fig({"mode":"sym","out":"出力"}, [["vd", "{V}_in"], ["vout", "{V}_out=" + fmt(V) + " V"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$V_{in} = \\dfrac{V_{out}}{A_v}$", "$V_{in} = \\dfrac{" + fmt(V) + "}{10^{5}} = " + fmt(V) + " \\times 10^{-5}\\,\\mathrm{V}$（ほぼ $0$）"], chk: {form: "u43s2vin", p: {V: V}}};
  }
  throw new Error("u43s2vin：条件に合う数字が見つからない");
}
// 43-3 反転増幅 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u43_s3.py から作った。手で直さない（データを直して作り直す）。）
function tbU43s3_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU43s3_ratio(a){ var g = a.reduce(function(x, y){ return tbU43s3_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU43s3_par(a, b){ return a * b / (a + b); }
function tbU43s3_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU43s3_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU43s3_Qav(r){
  var gcd = tbU43s3_gcd, ratio = tbU43s3_ratio, par = tbU43s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R1 = pick(r, [1,2,4,5,10,20,25,40,50,100]);
    var R2 = pick(r, [1,2,4,5,10,20,25,40,50,100]);
    var G = (-R2 / R1);
    var A = (R2 / R1);
    var B = (-R1 / R2);
    var C = (1 + R2 / R1);
    if (!(R1 != R2 && nice(A) && nice(B) && distinct([G, A, B, C]))) continue;
    var _c = choices(r, [{t: "$" + fmt(G) + "$", v: fmt(G)}, {t: "$" + fmt(A) + "$", v: fmt(A), why: "符号が逆になる。反転増幅"}, {t: "$" + fmt(B) + "$", v: fmt(B), why: "$R_1$ と $R_2$ が逆"}, {t: "$" + fmt(C) + "$", v: fmt(C), why: "$1$ を足した。反転増幅は $-\\dfrac{R_2}{R_1}$"}]);
    return {form: "u43s3av", text: "図の反転増幅回路で、$R_1 = " + fmt(R1) + "\\,\\mathrm{k\\Omega}$、$R_2 = " + fmt(R2) + "\\,\\mathrm{k\\Omega}$ である。電圧増幅度 $A_v$ はいくらか。", fig: {kind: "u43s3op", L: tbU43s3_fig({"mode":"inv","out":"","vin":"{V}_in","vout":"{V}_out","r1":"{R}_1","r2":"{R}_2","ia":"right","i2a":"right"}, [["r1", "{R}_1=" + fmt(R1) + " kΩ"], ["r2", "{R}_2=" + fmt(R2) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$A_v = -\\dfrac{R_2}{R_1}$", "$A_v = -\\dfrac{" + fmt(R2) + "}{" + fmt(R1) + "} = " + fmt(G) + "$"], chk: {form: "u43s3av", p: {R1: R1, R2: R2}}};
  }
  throw new Error("u43s3av：条件に合う数字が見つからない");
}
function tbU43s3_Qvo(r){
  var gcd = tbU43s3_gcd, ratio = tbU43s3_ratio, par = tbU43s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var v = pick(r, [1,2,3,4,5,6,8,10]);
    var R1 = pick(r, [1,2,4,5,10,20,25,40,50,100]);
    var R2 = pick(r, [1,2,4,5,10,20,25,40,50,100]);
    var VI = (v / 2);
    var VO = (-R2 / R1 * v / 2);
    var A = (R2 / R1 * v / 2);
    var B = (-R1 / R2 * v / 2);
    var C = ((1 + R2 / R1) * v / 2);
    if (!(R1 != R2 && nice(VI) && nice(VO) && nice(B) && nice(C) && Math.abs(VO) <= 20 && Math.abs(VO) >= 0.5 && distinct([VO, A, B, C]))) continue;
    var _c = choices(r, [{t: "$" + fmt(VO) + "\\,\\mathrm{V}$", v: fmt(VO)}, {t: "$" + fmt(A) + "\\,\\mathrm{V}$", v: fmt(A), why: "符号が逆になる。反転増幅"}, {t: "$" + fmt(B) + "\\,\\mathrm{V}$", v: fmt(B), why: "$R_1$ と $R_2$ が逆。$A_v = -\\dfrac{R_2}{R_1}$"}, {t: "$" + fmt(C) + "\\,\\mathrm{V}$", v: fmt(C), why: "$1 + \\dfrac{R_2}{R_1}$ 倍にした。反転増幅は $-\\dfrac{R_2}{R_1}$ 倍"}]);
    return {form: "u43s3vo", text: "図の反転増幅回路で、$V_{in} = " + fmt(VI) + "\\,\\mathrm{V}$、$R_1 = " + fmt(R1) + "\\,\\mathrm{k\\Omega}$、$R_2 = " + fmt(R2) + "\\,\\mathrm{k\\Omega}$ である。出力電圧 $V_{out}$ は何 V か。ただし、オペアンプは理想オペアンプとする。", fig: {kind: "u43s3op", L: tbU43s3_fig({"mode":"inv","out":"","vin":"{V}_in","vout":"{V}_out","r1":"{R}_1","r2":"{R}_2","ia":"right","i2a":"right"}, [["vin", "{V}_in=" + fmt(VI) + " V"], ["r1", "{R}_1=" + fmt(R1) + " kΩ"], ["r2", "{R}_2=" + fmt(R2) + " kΩ"], ["vout", "{V}_out=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["－端子は $0\\,\\mathrm{V}$。$I = \\dfrac{V_{in}}{R_1}$、$V_{out} = -IR_2$", "$V_{out} = -\\dfrac{" + fmt(R2) + "}{" + fmt(R1) + "} \\times " + fmt(VI) + " = " + fmt(VO) + "\\,\\mathrm{V}$"], chk: {form: "u43s3vo", p: {v: v, R1: R1, R2: R2}}};
  }
  throw new Error("u43s3vo：条件に合う数字が見つからない");
}
function tbU43s3_Qcur(r){
  var gcd = tbU43s3_gcd, ratio = tbU43s3_ratio, par = tbU43s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var v = pick(r, [1,2,3,4,5,6,8,10]);
    var R1 = pick(r, [1,2,4,5,10,20,25,40,50,100]);
    var R2 = pick(r, [1,2,4,5,10,20,25,40,50,100]);
    var I = (v / R1);
    var J = (v / R2);
    var K = (v / (R1 + R2));
    if (!(R1 != R2 && nice(I) && nice(J) && nice(K) && distinct([I, J, K, 0]))) continue;
    var _c = choices(r, [{t: "$" + fmt(I) + "\\,\\mathrm{mA}$", v: fmt(I)}, {t: "$" + fmt(J) + "\\,\\mathrm{mA}$", v: fmt(J), why: "$R_2$ の電圧はまだ分からない。$R_1$ の電流がそのまま流れる"}, {t: "$" + fmt(K) + "\\,\\mathrm{mA}$", v: fmt(K), why: "直列ではない。－端子は $0\\,\\mathrm{V}$"}, {t: "$0\\,\\mathrm{mA}$", v: "0", why: "電流はオペアンプに入らず、全部 $R_2$ へ流れる"}]);
    return {form: "u43s3cur", text: "図の反転増幅回路で、$V_{in} = " + fmt(v) + "\\,\\mathrm{V}$、$R_1 = " + fmt(R1) + "\\,\\mathrm{k\\Omega}$、$R_2 = " + fmt(R2) + "\\,\\mathrm{k\\Omega}$ である。$R_2$ に流れる電流は何 mA か。ただし、オペアンプは理想オペアンプとする。", fig: {kind: "u43s3op", L: tbU43s3_fig({"mode":"inv","out":"","vin":"{V}_in","vout":"{V}_out","r1":"{R}_1","r2":"{R}_2","ia":"right","i2a":"right"}, [["vin", "{V}_in=" + fmt(v) + " V"], ["r1", "{R}_1=" + fmt(R1) + " kΩ"], ["r2", "{R}_2=" + fmt(R2) + " kΩ"], ["i2", "?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["－端子は $0\\,\\mathrm{V}$。$R_1$ の電流は全部 $R_2$ へ流れる", "$I = \\dfrac{" + fmt(v) + "}{" + fmt(R1) + "} = " + fmt(I) + "\\,\\mathrm{mA}$"], chk: {form: "u43s3cur", p: {v: v, R1: R1, R2: R2}}};
  }
  throw new Error("u43s3cur：条件に合う数字が見つからない");
}
// 43-4 非反転増幅 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u43_s4.py から作った。手で直さない（データを直して作り直す）。）
function tbU43s4_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU43s4_ratio(a){ var g = a.reduce(function(x, y){ return tbU43s4_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU43s4_par(a, b){ return a * b / (a + b); }
function tbU43s4_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU43s4_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU43s4_Qav(r){
  var gcd = tbU43s4_gcd, ratio = tbU43s4_ratio, par = tbU43s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R1 = pick(r, [1,2,4,5,10,20,25,40,50,100]);
    var R2 = pick(r, [1,2,4,5,10,20,25,40,50,100]);
    var G = (1 + R2 / R1);
    var A = (R2 / R1);
    var B = (-R2 / R1);
    var C = (1 + R1 / R2);
    if (!(R1 != R2 && nice(A) && nice(C) && distinct([G, A, B, C]))) continue;
    var _c = choices(r, [{t: "$" + fmt(G) + "$", v: fmt(G)}, {t: "$" + fmt(A) + "$", v: fmt(A), why: "$1$ を足していない"}, {t: "$" + fmt(B) + "$", v: fmt(B), why: "それは反転増幅の形。非反転は符号が変わらない"}, {t: "$" + fmt(C) + "$", v: fmt(C), why: "$R_1$ と $R_2$ が逆"}]);
    return {form: "u43s4av", text: "図の非反転増幅回路で、$R_1 = " + fmt(R1) + "\\,\\mathrm{k\\Omega}$、$R_2 = " + fmt(R2) + "\\,\\mathrm{k\\Omega}$ である。電圧増幅度 $A_v$ はいくらか。", fig: {kind: "u43s4op", L: tbU43s4_fig({"mode":"non","out":"","vin":"{V}_in","vout":"{V}_out","r1":"{R}_1","r2":"{R}_2","ia":"down","i2a":"left"}, [["r1", "{R}_1=" + fmt(R1) + " kΩ"], ["r2", "{R}_2=" + fmt(R2) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$A_v = 1 + \\dfrac{R_2}{R_1}$", "$A_v = 1 + \\dfrac{" + fmt(R2) + "}{" + fmt(R1) + "} = " + fmt(G) + "$"], chk: {form: "u43s4av", p: {R1: R1, R2: R2}}};
  }
  throw new Error("u43s4av：条件に合う数字が見つからない");
}
function tbU43s4_Qvo(r){
  var gcd = tbU43s4_gcd, ratio = tbU43s4_ratio, par = tbU43s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var v = pick(r, [1,2,3,4,5,6,8,10]);
    var R1 = pick(r, [1,2,4,5,10,20,25,40,50,100]);
    var R2 = pick(r, [1,2,4,5,10,20,25,40,50,100]);
    var VI = (v / 2);
    var A = (R2 / R1 * v / 2);
    var B = ((1 + R1 / R2) * v / 2);
    if (!(R1 != R2 && nice(VI) && nice(A) && nice(B) && (1 + R2 / R1) * v / 2 <= 30)) continue;
    var ok = ((1 + R2 / R1) * v / 2);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU43s4_three(ok, [{x: (A), why: "$1$ を足していない。$V_{in}$ の分も足す"}, {x: (B), why: "$R_1$ と $R_2$ が逆。$A_v = 1 + \\dfrac{R_2}{R_1}$"}, {x: (v / 2), why: "増幅していない。$R_2$ の電圧を足す"}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    return {form: "u43s4vo", text: "図の非反転増幅回路で、$V_{in} = " + qv(VI, "V") + "$、$R_1 = " + fmt(R1) + "\\,\\mathrm{k\\Omega}$、$R_2 = " + fmt(R2) + "\\,\\mathrm{k\\Omega}$ である。出力電圧 $V_{out}$ は何 V か。ただし、オペアンプは理想オペアンプとする。", fig: {kind: "u43s4op", L: tbU43s4_fig({"mode":"non","out":"","vin":"{V}_in","vout":"{V}_out","r1":"{R}_1","r2":"{R}_2","ia":"down","i2a":"left"}, [["vin", "{V}_in=" + qf(VI, "V")], ["r1", "{R}_1=" + fmt(R1) + " kΩ"], ["r2", "{R}_2=" + fmt(R2) + " kΩ"], ["vout", "{V}_out=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["－端子も $V_{in}$。$I = \\dfrac{V_{in}}{R_1}$、$V_{out} = V_{in} + IR_2$", "$V_{out} = \\left(1 + \\dfrac{" + fmt(R2) + "}{" + fmt(R1) + "}\\right) \\times " + fmt(VI) + " = " + qv(ok, "V") + "$"], chk: {form: "u43s4vo", p: {v: v, R1: R1, R2: R2}}};
  }
  throw new Error("u43s4vo：条件に合う数字が見つからない");
}
function tbU43s4_Qk(r){
  var gcd = tbU43s4_gcd, ratio = tbU43s4_ratio, par = tbU43s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var A = pick(r, [2,3,4,5,6,8,10,11,21]);
    var K = (A - 1);
    var P = (A + 1);
    var Q1 = (1 / (A - 1));
    if (!(nice(Q1) && distinct([A - 1, A, A + 1, 1 / (A - 1)]))) continue;
    var _c = choices(r, [{t: "$" + fmt(K) + "$ 倍", v: fmt(K)}, {t: "$" + fmt(A) + "$ 倍", v: fmt(A), why: "$A_v = 1 + \\dfrac{R_2}{R_1}$ なので、$1$ を引く"}, {t: "$" + fmt(P) + "$ 倍", v: fmt(P), why: "$1$ は足すのではなく引く"}, {t: "$" + fmt(Q1) + "$ 倍", v: fmt(Q1), why: "$R_1$ と $R_2$ が逆"}]);
    return {form: "u43s4k", text: "図の非反転増幅回路で、電圧増幅度を $A_v = " + fmt(A) + "$ にしたい。$R_2$ を $R_1$ の何倍にすればよいか。", fig: {kind: "u43s4op", L: tbU43s4_fig({"mode":"non","out":"","vin":"{V}_in","vout":"{V}_out","r1":"{R}_1","r2":"{R}_2","ia":"down","i2a":"left"}, [["r1", "{R}_1"], ["r2", "?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$" + fmt(A) + " = 1 + \\dfrac{R_2}{R_1}$", "$\\dfrac{R_2}{R_1} = " + fmt(A) + " - 1 = " + fmt(K) + "$ なので $" + fmt(K) + "$ 倍"], chk: {form: "u43s4k", p: {A: A}}};
  }
  throw new Error("u43s4k：条件に合う数字が見つからない");
}
// 43-5 解き方 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u43_s5.py から作った。手で直さない（データを直して作り直す）。）
function tbU43s5_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU43s5_ratio(a){ var g = a.reduce(function(x, y){ return tbU43s5_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU43s5_par(a, b){ return a * b / (a + b); }
function tbU43s5_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU43s5_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU43s5_Qstep(r){
  var gcd = tbU43s5_gcd, ratio = tbU43s5_ratio, par = tbU43s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var _c = choices(r, [{t: "イマジナリーショートで、入力端子の電位を決める", v: "is"}, {t: "出力の電位を $0\\,\\mathrm{V}$ とおく", v: "o0", why: "出力の電位は、計算で出す物"}, {t: "$R_1$ と $R_2$ の合成抵抗を出す", v: "rs", why: "－端子の電位が決まっているので、直列にまとめない"}, {t: "オペアンプに流れ込む電流を出す", v: "ii", why: "入力インピーダンスは無限大なので、オペアンプには流れ込まない"}]);
    return {form: "u43s5step", text: "オペアンプの回路の電圧を求める時、はじめにすることとして、正しい物はどれか。", fig: {kind: "u43s5op", L: tbU43s5_fig({"mode":"gen","out":"","vin":"{V}_in","vout":"{V}_out","r1":"{R}_1","r2":"{R}_2","v2":"{V}_2","ia":"left","i2a":"left"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["①イマジナリーショートで電位 ②電流の向き ③オームの法則", "はじめは、入力端子の電位を決める"], chk: {form: "u43s5step", p: {}}};
  }
  throw new Error("u43s5step：条件に合う数字が見つからない");
}
function tbU43s5_Qvo(r){
  var gcd = tbU43s5_gcd, ratio = tbU43s5_ratio, par = tbU43s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var v1 = pick(r, [0,1,2,3,4,5,6,8]);
    var v2 = pick(r, [1,2,3,4,5,6,8]);
    var R1 = pick(r, [1,2,4,5,10,20,25,40,50,100]);
    var R2 = pick(r, [1,2,4,5,10,20,25,40,50,100]);
    var D = ((v2 - v1) / R1 * R2);
    var VO = (v2 + (v2 - v1) / R1 * R2);
    var A = (v2 - (v2 - v1) / R1 * R2);
    var B = ((v2 - v1) / R1 * R2);
    var ia = (v2 > v1 ? 'left' : 'right');
    var Ia = (Math.abs(v2 - v1) / R1);
    var Dm = (Math.abs(v2 - v1) / R1 * R2);
    var sg = (v2 > v1 ? '+' : '-');
    var hl = (v2 > v1 ? '高い' : '低い');
    if (!(v1 != v2 && nice(D) && Math.abs(VO) <= 20 && distinct([VO, A, B, v2]))) continue;
    var _c = choices(r, [{t: "$" + fmt(VO) + "\\,\\mathrm{V}$", v: fmt(VO)}, {t: "$" + fmt(A) + "\\,\\mathrm{V}$", v: fmt(A), why: "電流の向きが逆。電位の高い方から低い方へ流れる"}, {t: "$" + fmt(B) + "\\,\\mathrm{V}$", v: fmt(B), why: "－端子の電位を足していない"}, {t: "$" + fmt(v2) + "\\,\\mathrm{V}$", v: fmt(v2), why: "$R_2$ の電圧を足していない"}]);
    return {form: "u43s5vo", text: "図の回路で、$V_{in} = " + fmt(v1) + "\\,\\mathrm{V}$、$V_2 = " + fmt(v2) + "\\,\\mathrm{V}$、$R_1 = " + fmt(R1) + "\\,\\mathrm{k\\Omega}$、$R_2 = " + fmt(R2) + "\\,\\mathrm{k\\Omega}$ である。出力電圧 $V_{out}$ は何 V か。ただし、オペアンプは理想オペアンプとする。", fig: {kind: "u43s5op", L: tbU43s5_fig({"mode":"gen","out":"","vin":"{V}_in","vout":"{V}_out","r1":"{R}_1","r2":"{R}_2","v2":"{V}_2","ia":"left","i2a":"left"}, [["vin", "{V}_in=" + fmt(v1) + " V"], ["v2", "{V}_2=" + fmt(v2) + " V"], ["r1", "{R}_1=" + fmt(R1) + " kΩ"], ["r2", "{R}_2=" + fmt(R2) + " kΩ"], ["vout", "{V}_out=?"], ["ia", String(ia)], ["i2a", String(ia)]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["－端子は $" + fmt(v2) + "\\,\\mathrm{V}$。$R_1$ の電流 $" + fmt(Ia) + "\\,\\mathrm{mA}$ が $R_2$ も流れ、$R_2$ の電圧は $" + fmt(Dm) + "\\,\\mathrm{V}$", "出力は－端子より" + String(hl) + "ので、$V_{out} = " + fmt(v2) + " " + String(sg) + " " + fmt(Dm) + " = " + fmt(VO) + "\\,\\mathrm{V}$"], chk: {form: "u43s5vo", p: {v1: v1, v2: v2, R1: R1, R2: R2}}};
  }
  throw new Error("u43s5vo：条件に合う数字が見つからない");
}
function tbU43s5_Qi(r){
  var gcd = tbU43s5_gcd, ratio = tbU43s5_ratio, par = tbU43s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var v1 = pick(r, [0,1,2,3,4,5,6,8]);
    var v2 = pick(r, [1,2,3,4,5,6,8]);
    var R1 = pick(r, [1,2,4,5,10,20,25,40,50,100]);
    var R2 = pick(r, [1,2,4,5,10,20,25,40,50,100]);
    var ia = (v2 > v1 ? 'left' : 'right');
    var I = (Math.abs(v2 - v1) / R1);
    var J = (Math.abs(v2 - v1) / R2);
    var K = (v2 / R1);
    var L2 = ((v1 + v2) / R1);
    if (!(v1 != v2 && v1 != 0 && R1 != R2 && nice(I) && nice(J) && nice(K) && nice(L2) && distinct([I, J, K, L2]))) continue;
    var _c = choices(r, [{t: "$" + fmt(I) + "\\,\\mathrm{mA}$", v: fmt(I)}, {t: "$" + fmt(J) + "\\,\\mathrm{mA}$", v: fmt(J), why: "$R_1$ の電圧を $R_1$ で割る"}, {t: "$" + fmt(K) + "\\,\\mathrm{mA}$", v: fmt(K), why: "$R_1$ の電圧は、－端子と入力の電位の差"}, {t: "$" + fmt(L2) + "\\,\\mathrm{mA}$", v: fmt(L2), why: "電位を足した。差をとる"}]);
    return {form: "u43s5i", text: "図の回路で、$V_{in} = " + fmt(v1) + "\\,\\mathrm{V}$、$V_2 = " + fmt(v2) + "\\,\\mathrm{V}$、$R_1 = " + fmt(R1) + "\\,\\mathrm{k\\Omega}$、$R_2 = " + fmt(R2) + "\\,\\mathrm{k\\Omega}$ である。$R_1$ に流れる電流の大きさは何 mA か。ただし、オペアンプは理想オペアンプとする。", fig: {kind: "u43s5op", L: tbU43s5_fig({"mode":"gen","out":"","vin":"{V}_in","vout":"{V}_out","r1":"{R}_1","r2":"{R}_2","v2":"{V}_2","ia":"left","i2a":"left"}, [["vin", "{V}_in=" + fmt(v1) + " V"], ["v2", "{V}_2=" + fmt(v2) + " V"], ["r1", "{R}_1=" + fmt(R1) + " kΩ"], ["r2", "{R}_2=" + fmt(R2) + " kΩ"], ["i", "?"], ["ia", String(ia)]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["イマジナリーショートで－端子は $" + fmt(v2) + "\\,\\mathrm{V}$。$R_1$ の電圧は $" + fmt(v2) + "$ と $" + fmt(v1) + "$ の差", "$I = \\dfrac{" + fmt(I * R1) + "}{" + fmt(R1) + "} = " + fmt(I) + "\\,\\mathrm{mA}$"], chk: {form: "u43s5i", p: {v1: v1, v2: v2, R1: R1, R2: R2}}};
  }
  throw new Error("u43s5i：条件に合う数字が見つからない");
}
var GEN = {
  // 43-1 理想オペアンプ
  1: function(r, lv){ return pick(r, lv && {b: [tbU43s1_Qterm, tbU43s1_Qterm], c: [tbU43s1_Qprop, tbU43s1_Qprop, tbU43s1_Qprop], a: [tbU43s1_Qav, tbU43s1_Qav, tbU43s1_Qav]}[lv] || [tbU43s1_Qterm, tbU43s1_Qterm, tbU43s1_Qprop, tbU43s1_Qprop, tbU43s1_Qprop, tbU43s1_Qav, tbU43s1_Qav, tbU43s1_Qav])(r); },
  // 43-2 イマジナリーショート
  2: function(r, lv){ return pick(r, lv && {b: [tbU43s2_Qeq, tbU43s2_Qeq], c: [tbU43s2_Qpot, tbU43s2_Qpot, tbU43s2_Qpot], a: [tbU43s2_Qvin, tbU43s2_Qvin]}[lv] || [tbU43s2_Qeq, tbU43s2_Qeq, tbU43s2_Qpot, tbU43s2_Qpot, tbU43s2_Qpot, tbU43s2_Qvin, tbU43s2_Qvin])(r); },
  // 43-3 反転増幅
  3: function(r, lv){ return pick(r, lv && {b: [tbU43s3_Qav, tbU43s3_Qav], c: [tbU43s3_Qvo, tbU43s3_Qvo, tbU43s3_Qvo, tbU43s3_Qvo], a: [tbU43s3_Qcur, tbU43s3_Qcur]}[lv] || [tbU43s3_Qav, tbU43s3_Qav, tbU43s3_Qvo, tbU43s3_Qvo, tbU43s3_Qvo, tbU43s3_Qvo, tbU43s3_Qcur, tbU43s3_Qcur])(r); },
  // 43-4 非反転増幅
  4: function(r, lv){ return pick(r, lv && {b: [tbU43s4_Qav, tbU43s4_Qav], c: [tbU43s4_Qvo, tbU43s4_Qvo, tbU43s4_Qvo, tbU43s4_Qvo], a: [tbU43s4_Qk, tbU43s4_Qk, tbU43s4_Qk]}[lv] || [tbU43s4_Qav, tbU43s4_Qav, tbU43s4_Qvo, tbU43s4_Qvo, tbU43s4_Qvo, tbU43s4_Qvo, tbU43s4_Qk, tbU43s4_Qk, tbU43s4_Qk])(r); },
  // 43-5 解き方
  5: function(r, lv){ return pick(r, lv && {b: [tbU43s5_Qstep, tbU43s5_Qstep], c: [tbU43s5_Qvo, tbU43s5_Qvo, tbU43s5_Qvo, tbU43s5_Qvo], a: [tbU43s5_Qi, tbU43s5_Qi]}[lv] || [tbU43s5_Qstep, tbU43s5_Qstep, tbU43s5_Qvo, tbU43s5_Qvo, tbU43s5_Qvo, tbU43s5_Qvo, tbU43s5_Qi, tbU43s5_Qi])(r); }
};

return {kinds: KINDS, flowk: FLOWK, gen: GEN, data: {"slides":[{"id":"t43s1e","scene":"t43s1e","kind":"u43s1op","lab":{"mode":"sym","inm":"反転入力","inp":"非反転入力","out":"出力","zi":"∞","zo":"0"},"viewbox":"-39 98 1001 594","band":{"want":"理想オペアンプの性質","ans":"入力インピーダンス無限大・出力インピーダンス 0・電圧増幅度無限大","full":"入力端子は反転入力（－）と非反転入力（＋）、出力端子は1つ。理想オペアンプは、入力インピーダンスが無限大、出力インピーダンスが 0、どんな周波数でも使え、電圧増幅度 A_v = V_out/V_in が無限大。"},"narr":{"start":{"co":1,"zid":0,"zod":0},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"オペアンプは、小さな電気信号を増幅する回路です。演算増幅器ともいいます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Sym"]},{"text":"入力端子は、反転入力（－⁠）と非反転入力（＋⁠）の2つです。出力端子は1つです。","at":{"強調":1.0},"after":[],"emph":["Inm","Inp","Out"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"理想オペアンプでは、2つの入力端子の間の入力インピーダンスが無限大です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":2,"move":"zi","emph":["Zi"]},{"text":"出力インピーダンスは $0$ です。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"zo","emph":["Zo"]},{"text":"どんな周波数でも使えます。これを周波数特性がよいといいます。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"入力電圧に対する出力電圧を、電圧増幅度 $A_v$ といいます。","at":{"道筋":1.0,"式":1.0},"after":[],"route":3,"eq":[{"cont":false,"items":[["A_v = \\dfrac{V_{out}}{V_{in}}"]]}]},{"text":"理想オペアンプでは、電圧増幅度は無限大です。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["Sym"]}]}],"groups":{"Sym":["tri","inf"],"Inm":["sgm","stm","inmt0","inmt1"],"Inp":["sgp","stp","inpt0","inpt1","pg","gps","gp0","gp1","gp2","b1","b2","gqs","gq0","gq1","gq2"],"Out":["sto","dto","outt0","outt1"],"R2":["f1","r2b","f2","f2d","f1d","r2t0","r2t1"],"R1":["a1","r1h","c1","r1v","c2","grs","gr0","gr1","gr2","r1t0","r1t1"],"Vin":["a2","bvp","bvm","a3","gas","ga0","ga1","ga2","bqp","bqm","vint0","vint1","vina","vina:h"],"V2":["bwp","bwm","v2t0","v2t1"],"Vd":["vda","vda:h","vdt0","vdt1"],"Vout":["vog","vog0","vog1","vog2","voa","voa:h","voutt0","voutt1"],"Pm":["pmt0","pmt1"],"Pp":["ppt0","ppt1"],"Po":["pot0","pot1"],"Is":["isl"],"Zi":["zib","zil","zil2","zit0","zit1"],"Zo":["zob","zot0","zot1"],"I":["ia","ia:h","it0","it1"],"I2":["i2a","i2a:h","i2t0","i2t1"]},"moves":{"zi":{"to":{"zid":1},"dur":0.5},"zo":{"to":{"zod":1},"dur":0.5}},"route":[]}},{"id":"t43s1x","scene":"t43s1x","kind":"u43s1op","lab":{"mode":"sym","inm":"反転入力","inp":"非反転入力","out":"出力","zi":"?","zo":"?"},"viewbox":"-39 98 1001 594","band":{"want":"理想オペアンプの性質の正しい組","ans":"入力インピーダンス無限大・出力インピーダンス 0"},"narr":{"start":{"co":1,"zid":1,"zod":1},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"求めるのは、理想オペアンプの入力インピーダンスと出力インピーダンスの正しい組です。","at":{"強調":1.0},"after":[],"emph":["Zi","Zo"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"入力インピーダンスは無限大です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Zi"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"出力インピーダンスは $0$ です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["Zo"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"正しい組は、入力が無限大、出力が $0$ です。","at":{"道筋":1.0,"答え":1.0},"after":[],"route":3,"ans":true}]}],"groups":{"Sym":["tri","inf"],"Inm":["sgm","stm","inmt0","inmt1"],"Inp":["sgp","stp","inpt0","inpt1","pg","gps","gp0","gp1","gp2","b1","b2","gqs","gq0","gq1","gq2"],"Out":["sto","dto","outt0","outt1"],"R2":["f1","r2b","f2","f2d","f1d","r2t0","r2t1"],"R1":["a1","r1h","c1","r1v","c2","grs","gr0","gr1","gr2","r1t0","r1t1"],"Vin":["a2","bvp","bvm","a3","gas","ga0","ga1","ga2","bqp","bqm","vint0","vint1","vina","vina:h"],"V2":["bwp","bwm","v2t0","v2t1"],"Vd":["vda","vda:h","vdt0","vdt1"],"Vout":["vog","vog0","vog1","vog2","voa","voa:h","voutt0","voutt1"],"Pm":["pmt0","pmt1"],"Pp":["ppt0","ppt1"],"Po":["pot0","pot1"],"Is":["isl"],"Zi":["zib","zil","zil2","zit0","zit1"],"Zo":["zob","zot0","zot1"],"I":["ia","ia:h","it0","it1"],"I2":["i2a","i2a:h","i2t0","i2t1"]},"moves":{},"route":[]}},{"id":"t43s2e","scene":"t43s2e","kind":"u43s2op","lab":{"mode":"sym","out":"出力","vd":"{V}_in","vout":"{V}_out","pm":"{V}","pp":"{V}","is":1},"viewbox":"110 98 845 594","band":{"want":"2つの入力端子の電位の関係","ans":"電位差はほぼ 0。2つの入力端子の電位は等しい（イマジナリーショート）","full":"V_in = V_out/A_v。A_v が無限大なので V_in はほぼ 0。2つの入力端子の電位は等しい。これをイマジナリーショートという。"},"narr":{"start":{"co":1,"vdd":1,"isd":0,"pmd":0,"ppd":0},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"入力電圧 $V_{in}$ は、2つの入力端子の間の電圧です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Vd"]},{"text":"$A_v = \\dfrac{V_{out}}{V_{in}}$ を、$V_{in}$ について解きます。","at":{"強調":1.0,"式":1.0},"after":["強調"],"emph":["Vd","Vout"],"eq":[{"cont":false,"items":[["V_{in} = \\dfrac{V_{out}}{A_v}"]]}],"emphPre":["Vd","Vout"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"理想オペアンプでは $A_v$ が無限大です。分母が無限大なので、$V_{in}$ はほぼ $0$ です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["Vd"]},{"text":"2つの入力端子の電位差はほぼ $0$、つまり2つの入力端子の電位は等しくなります。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"p","emph":["Pm","Pp"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"入力インピーダンスは無限大なのに、2つの端子を短絡したのと同じように見えます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":3,"move":"is","emph":["Is"]},{"text":"これをイマジナリーショートといいます。オペアンプの計算では、ほぼこれだけを使います。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["Is","Pm","Pp"]}]}],"groups":{"Sym":["tri","inf"],"Inm":["sgm","stm","inmt0","inmt1"],"Inp":["sgp","stp","inpt0","inpt1","pg","gps","gp0","gp1","gp2","b1","b2","gqs","gq0","gq1","gq2"],"Out":["sto","dto","outt0","outt1"],"R2":["f1","r2b","f2","f2d","f1d","r2t0","r2t1"],"R1":["a1","r1h","c1","r1v","c2","grs","gr0","gr1","gr2","r1t0","r1t1"],"Vin":["a2","bvp","bvm","a3","gas","ga0","ga1","ga2","bqp","bqm","vint0","vint1","vina","vina:h"],"V2":["bwp","bwm","v2t0","v2t1"],"Vd":["vda","vda:h","vdt0","vdt1"],"Vout":["vog","vog0","vog1","vog2","voa","voa:h","voutt0","voutt1"],"Pm":["pmt0","pmt1"],"Pp":["ppt0","ppt1"],"Po":["pot0","pot1"],"Is":["isl"],"Zi":["zib","zil","zil2","zit0","zit1"],"Zo":["zob","zot0","zot1"],"I":["ia","ia:h","it0","it1"],"I2":["i2a","i2a:h","i2t0","i2t1"]},"moves":{"is":{"to":{"isd":1,"vdd":0},"dur":0.6},"p":{"to":{"pmd":1,"ppd":1},"dur":0.5}},"route":[]}},{"id":"t43s2x","scene":"t43s2x","kind":"u43s2op","lab":{"mode":"sym","out":"出力","pp":"{V}=3 V","pm":"?","is":1},"viewbox":"110 98 845 594","band":{"want":"－端子の電位","known":"＋端子の電位 $3\\,\\mathrm{V}$","ans":"$3\\,\\mathrm{V}$"},"narr":{"start":{"co":1,"isd":1,"pmd":1,"ppd":1},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"求めるのは、＋端子の電位が $3\\,\\mathrm{V}$ の時の－端子の電位です。","at":{"強調":1.0},"after":[],"emph":["Pp","Pm"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"理想オペアンプでは、イマジナリーショートが成り立ちます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Is"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"2つの入力端子の電位は等しくなります。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["Pm","Pp"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"－端子の電位も $3\\,\\mathrm{V}$ です。","at":{"道筋":1.0,"答え":1.0,"強調":1.0},"after":[],"route":3,"ans":true,"emph":["Pm","Pp"]}]}],"groups":{"Sym":["tri","inf"],"Inm":["sgm","stm","inmt0","inmt1"],"Inp":["sgp","stp","inpt0","inpt1","pg","gps","gp0","gp1","gp2","b1","b2","gqs","gq0","gq1","gq2"],"Out":["sto","dto","outt0","outt1"],"R2":["f1","r2b","f2","f2d","f1d","r2t0","r2t1"],"R1":["a1","r1h","c1","r1v","c2","grs","gr0","gr1","gr2","r1t0","r1t1"],"Vin":["a2","bvp","bvm","a3","gas","ga0","ga1","ga2","bqp","bqm","vint0","vint1","vina","vina:h"],"V2":["bwp","bwm","v2t0","v2t1"],"Vd":["vda","vda:h","vdt0","vdt1"],"Vout":["vog","vog0","vog1","vog2","voa","voa:h","voutt0","voutt1"],"Pm":["pmt0","pmt1"],"Pp":["ppt0","ppt1"],"Po":["pot0","pot1"],"Is":["isl"],"Zi":["zib","zil","zil2","zit0","zit1"],"Zo":["zob","zot0","zot1"],"I":["ia","ia:h","it0","it1"],"I2":["i2a","i2a:h","i2t0","i2t1"]},"moves":{},"route":[]}},{"id":"t43s3e","scene":"t43s3e","kind":"u43s3op","lab":{"mode":"inv","out":"","vin":"{V}_in","vout":"{V}_out","r1":"{R}_1","r2":"{R}_2","ia":"right","i2a":"right","pp":"0 V","pm":"0 V","po":"{V}_out","i":"{I}","i2":"{I}"},"viewbox":"-98 68 1048 624","band":{"want":"反転増幅回路の電圧増幅度","ans":"$A_v = -\\dfrac{R_2}{R_1}$","full":"＋端子は 0 V、イマジナリーショートで－端子も 0 V。V_in = IR_1。電流は全部 R_2 へ流れ、V_out = −IR_2。A_v = −R_2/R_1（符号が逆）。"},"narr":{"start":{"co":1,"ppd":0,"pmd":0,"isd":0,"id":0,"i2d":0,"pod":0},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"＋端子は接地されているので、この線の電位はすべて $0\\,\\mathrm{V}$ です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"pp","emph":["Inp","Pp"]},{"text":"イマジナリーショートで、－端子も $0\\,\\mathrm{V}$ です。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"pm","emph":["Is","Pm"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"$R_1$ には $V_{in} - 0 = V_{in}$ がかかり、電流 $I$ が流れます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"move":"i","emph":["R1","I","I2","Vin"],"eq":[{"cont":false,"items":[["V_{in} = IR_1"]]}]},{"text":"入力インピーダンスは無限大なので、電流はオペアンプに入らず、全部 $R_2$ へ流れます。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"i2","emph":["R2","I2"]},{"text":"電流は出力の側へ流れるので、出力の電位は $0$ より低くなります。","at":{"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"move":"po","emph":["Po","I","I2","R2","Vout"],"eq":[{"cont":false,"items":[["V_{out} = 0 - IR_2 = -IR_2"]]}],"emphPre":["Po"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"電圧増幅度を出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"emph":["I","I2","R1","R2","Vin","Vout","Po"],"eq":[{"cont":false,"items":[["A_v = \\dfrac{V_{out}}{V_{in}} = \\dfrac{-IR_2}{IR_1}"],["= -\\dfrac{R_2}{R_1}"]]}]},{"text":"入力と出力の符号が逆になるので、反転増幅回路といいます。出力が負の電位になることもあります。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["Vout","Vin"]}]}],"groups":{"Sym":["tri","inf"],"Inm":["sgm","stm","inmt0","inmt1"],"Inp":["sgp","stp","inpt0","inpt1","pg","gps","gp0","gp1","gp2","b1","b2","gqs","gq0","gq1","gq2"],"Out":["sto","dto","outt0","outt1"],"R2":["f1","r2b","f2","f2d","f1d","r2t0","r2t1"],"R1":["a1","r1h","c1","r1v","c2","grs","gr0","gr1","gr2","r1t0","r1t1"],"Vin":["a2","bvp","bvm","a3","gas","ga0","ga1","ga2","bqp","bqm","vint0","vint1","vina","vina:h"],"V2":["bwp","bwm","v2t0","v2t1"],"Vd":["vda","vda:h","vdt0","vdt1"],"Vout":["vog","vog0","vog1","vog2","voa","voa:h","voutt0","voutt1"],"Pm":["pmt0","pmt1"],"Pp":["ppt0","ppt1"],"Po":["pot0","pot1"],"Is":["isl"],"Zi":["zib","zil","zil2","zit0","zit1"],"Zo":["zob","zot0","zot1"],"I":["ia","ia:h","it0","it1"],"I2":["i2a","i2a:h","i2t0","i2t1"]},"moves":{"pp":{"to":{"ppd":1},"dur":0.5},"pm":{"to":{"isd":1,"pmd":1},"dur":0.6},"i":{"to":{"id":1},"dur":0.5},"i2":{"to":{"i2d":1},"dur":0.5},"po":{"to":{"pod":1},"dur":0.5}},"route":[]}},{"id":"t43s3x","scene":"t43s3x","kind":"u43s3op","lab":{"mode":"inv","out":"","vin":"{V}_in=2 V","vout":"{V}_out=?","r1":"{R}_1=10 kΩ","r2":"{R}_2=50 kΩ","ia":"right","i2a":"right","pp":"0 V","pm":"0 V","i":"{I}","i2":"{I}"},"viewbox":"-98 68 1048 624","band":{"want":"出力電圧 $V_{out}$","known":"$V_{in} = 2\\,\\mathrm{V},\\;\\; R_1 = 10\\,\\mathrm{k\\Omega},\\;\\; R_2 = 50\\,\\mathrm{k\\Omega}$","ans":"$-10\\,\\mathrm{V}$"},"narr":{"start":{"co":1,"ppd":1,"pmd":1,"isd":1,"id":1,"i2d":1},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"求めるのは、出力電圧 $V_{out}$ です。","at":{"強調":1.0},"after":[],"emph":["Vout"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"＋端子が接地なので、イマジナリーショートで－端子も $0\\,\\mathrm{V}$ です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Pm","Pp"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"$R_1$ にかかる電圧は $2\\,\\mathrm{V}$ なので、電流を出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["R1","I","Vin","I2"],"eq":[{"cont":false,"items":[["I = \\dfrac{2}{10} = 0.2\\,\\mathrm{mA}"]]}],"emphPre":["R1","I","Vin"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"同じ電流が $R_2$ に流れ、出力は $0$ より低くなります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"emph":["R2","I2","Po","Vout"],"eq":[{"cont":false,"items":[["V_{out} = -0.2 \\times 50"],["= -10\\,\\mathrm{V}"]]}],"ans":true}]}],"groups":{"Sym":["tri","inf"],"Inm":["sgm","stm","inmt0","inmt1"],"Inp":["sgp","stp","inpt0","inpt1","pg","gps","gp0","gp1","gp2","b1","b2","gqs","gq0","gq1","gq2"],"Out":["sto","dto","outt0","outt1"],"R2":["f1","r2b","f2","f2d","f1d","r2t0","r2t1"],"R1":["a1","r1h","c1","r1v","c2","grs","gr0","gr1","gr2","r1t0","r1t1"],"Vin":["a2","bvp","bvm","a3","gas","ga0","ga1","ga2","bqp","bqm","vint0","vint1","vina","vina:h"],"V2":["bwp","bwm","v2t0","v2t1"],"Vd":["vda","vda:h","vdt0","vdt1"],"Vout":["vog","vog0","vog1","vog2","voa","voa:h","voutt0","voutt1"],"Pm":["pmt0","pmt1"],"Pp":["ppt0","ppt1"],"Po":["pot0","pot1"],"Is":["isl"],"Zi":["zib","zil","zil2","zit0","zit1"],"Zo":["zob","zot0","zot1"],"I":["ia","ia:h","it0","it1"],"I2":["i2a","i2a:h","i2t0","i2t1"]},"moves":{},"route":[]}},{"id":"t43s4e","scene":"t43s4e","kind":"u43s4op","lab":{"mode":"non","out":"","vin":"{V}_in","vout":"{V}_out","r1":"{R}_1","r2":"{R}_2","ia":"down","i2a":"left","pp":"{V}_in","pm":"{V}_in","po":"{V}_out","i":"{I}","i2":"{I}"},"viewbox":"-98 68 1048 624","band":{"want":"非反転増幅回路の電圧増幅度","ans":"$A_v = 1 + \\dfrac{R_2}{R_1}$","full":"＋端子は V_in、イマジナリーショートで－端子も V_in。V_in = IR_1。電流は R_2 も流れ、V_out = V_in + IR_2。A_v = 1 + R_2/R_1（符号は変わらない）。"},"narr":{"start":{"co":1,"ppd":0,"pmd":0,"isd":0,"id":0,"i2d":0,"pod":0},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"入力電圧を＋端子へ加えるので、＋端子の電位は $V_{in}$ です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"pp","emph":["Vin","Pp","Pm"]},{"text":"イマジナリーショートで、－端子も $V_{in}$ です。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"pm","emph":["Is","Pm","Vin","Pp"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"$R_1$ は－端子と接地の間なので、$V_{in} - 0$ がかかります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"move":"i","emph":["R1","I","Vin","Pm","Pp","I2"],"eq":[{"cont":false,"items":[["V_{in} = IR_1"]]}],"emphPre":["R1","I","Vin","Pm","Pp"]},{"text":"電流は $R_2$ も流れます。出力の電位は、$V_{in}$ に $R_2$ の電圧を足した物です。","at":{"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"move":"i2","emph":["R2","I2","Po","Vin","Pm","Pp","I","Vout","R1"],"eq":[{"cont":false,"items":[["V_{out} = V_{in} + IR_2"],["= IR_1 + IR_2"]]}],"emphPre":["R2","I2","Po","Vin","Pm","Pp","I","Vout"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"電圧増幅度を出します。","at":{"道筋":1.0,"式":1.0,"強調":1.0},"after":["強調"],"route":3,"eq":[{"cont":false,"items":[["A_v = \\dfrac{IR_1 + IR_2}{IR_1} = 1 + \\dfrac{R_2}{R_1}"]]}],"emph":["I","I2","R1","R2"]},{"text":"符号は変わらず、いつも $1$ より大きく増幅します。これを非反転増幅回路といいます。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["Vout"]}]}],"groups":{"Sym":["tri","inf"],"Inm":["sgm","stm","inmt0","inmt1"],"Inp":["sgp","stp","inpt0","inpt1","pg","gps","gp0","gp1","gp2","b1","b2","gqs","gq0","gq1","gq2"],"Out":["sto","dto","outt0","outt1"],"R2":["f1","r2b","f2","f2d","f1d","r2t0","r2t1"],"R1":["a1","r1h","c1","r1v","c2","grs","gr0","gr1","gr2","r1t0","r1t1"],"Vin":["a2","bvp","bvm","a3","gas","ga0","ga1","ga2","bqp","bqm","vint0","vint1","vina","vina:h"],"V2":["bwp","bwm","v2t0","v2t1"],"Vd":["vda","vda:h","vdt0","vdt1"],"Vout":["vog","vog0","vog1","vog2","voa","voa:h","voutt0","voutt1"],"Pm":["pmt0","pmt1"],"Pp":["ppt0","ppt1"],"Po":["pot0","pot1"],"Is":["isl"],"Zi":["zib","zil","zil2","zit0","zit1"],"Zo":["zob","zot0","zot1"],"I":["ia","ia:h","it0","it1"],"I2":["i2a","i2a:h","i2t0","i2t1"]},"moves":{"pp":{"to":{"ppd":1},"dur":0.5},"pm":{"to":{"isd":1,"pmd":1},"dur":0.6},"i":{"to":{"id":1},"dur":0.5},"i2":{"to":{"i2d":1,"pod":1},"dur":0.6}},"route":[]}},{"id":"t43s4x","scene":"t43s4x","kind":"u43s4op","lab":{"mode":"non","out":"","vin":"{V}_in=2 V","vout":"{V}_out=?","r1":"{R}_1=10 kΩ","r2":"{R}_2=40 kΩ","ia":"down","i2a":"left","pp":"2 V","pm":"2 V","i":"{I}","i2":"{I}"},"viewbox":"-98 68 1048 624","band":{"want":"出力電圧 $V_{out}$","known":"$V_{in} = 2\\,\\mathrm{V},\\;\\; R_1 = 10\\,\\mathrm{k\\Omega},\\;\\; R_2 = 40\\,\\mathrm{k\\Omega}$","ans":"$10\\,\\mathrm{V}$"},"narr":{"start":{"co":1,"ppd":1,"pmd":1,"isd":1,"id":1,"i2d":1},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"求めるのは、出力電圧 $V_{out}$ です。","at":{"強調":1.0},"after":[],"emph":["Vout"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"イマジナリーショートで、－端子も $2\\,\\mathrm{V}$ です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Pm","Pp","Vin"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"$R_1$ に $2\\,\\mathrm{V}$ がかかるので、電流を出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["R1","I","Vin","I2"],"eq":[{"cont":false,"items":[["I = \\dfrac{2}{10} = 0.2\\,\\mathrm{mA}"]]}],"emphPre":["R1","I","Vin"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"$R_2$ の電圧 $0.2 \\times 40 = 8\\,\\mathrm{V}$ を足します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["R2","Po","Vout"],"eq":[{"cont":false,"items":[["V_{out} = 2 + 8 = 10\\,\\mathrm{V}"]]}],"ans":true,"emphPre":["R2","Po"]}]}],"groups":{"Sym":["tri","inf"],"Inm":["sgm","stm","inmt0","inmt1"],"Inp":["sgp","stp","inpt0","inpt1","pg","gps","gp0","gp1","gp2","b1","b2","gqs","gq0","gq1","gq2"],"Out":["sto","dto","outt0","outt1"],"R2":["f1","r2b","f2","f2d","f1d","r2t0","r2t1"],"R1":["a1","r1h","c1","r1v","c2","grs","gr0","gr1","gr2","r1t0","r1t1"],"Vin":["a2","bvp","bvm","a3","gas","ga0","ga1","ga2","bqp","bqm","vint0","vint1","vina","vina:h"],"V2":["bwp","bwm","v2t0","v2t1"],"Vd":["vda","vda:h","vdt0","vdt1"],"Vout":["vog","vog0","vog1","vog2","voa","voa:h","voutt0","voutt1"],"Pm":["pmt0","pmt1"],"Pp":["ppt0","ppt1"],"Po":["pot0","pot1"],"Is":["isl"],"Zi":["zib","zil","zil2","zit0","zit1"],"Zo":["zob","zot0","zot1"],"I":["ia","ia:h","it0","it1"],"I2":["i2a","i2a:h","i2t0","i2t1"]},"moves":{},"route":[]}},{"id":"t43s5e","scene":"t43s5e","kind":"u43s5op","lab":{"mode":"gen","out":"","vin":"{V}_in=2 V","vout":"{V}_out=?","r1":"{R}_1=10 kΩ","r2":"{R}_2=20 kΩ","v2":"{V}_2=6 V","ia":"left","i2a":"left","pp":"6 V","pm":"6 V","po":"?","i":"{I}","i2":"{I}"},"viewbox":"-98 68 1048 630","band":{"want":"出力電圧 $V_{out}$","known":"$V_{in} = 2\\,\\mathrm{V},\\;\\; V_2 = 6\\,\\mathrm{V},\\;\\; R_1 = 10\\,\\mathrm{k\\Omega},\\;\\; R_2 = 20\\,\\mathrm{k\\Omega}$","ans":"$14\\,\\mathrm{V}$","full":"イマジナリーショートで－端子は 6 V。R_1 に 6 − 2 = 4 V で 0.4 mA。同じ電流が R_2 に流れ 8 V。出力は 6 + 8 = 14 V。"},"narr":{"start":{"co":1,"ppd":0,"pmd":0,"isd":0,"id":0,"i2d":0,"pod":0},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"＋端子は $V_2$ につながっているので $6\\,\\mathrm{V}$ です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"pp","emph":["V2","Pp"]},{"text":"イマジナリーショートで、－端子も $6\\,\\mathrm{V}$ です。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"pm","emph":["Is","Pm","V2"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"－端子の $6\\,\\mathrm{V}$ の方が、入力の $2\\,\\mathrm{V}$ より高いので、電流は $R_1$ を左へ流れます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":2,"move":"i","emph":["R1","I","Vin","V2"]},{"text":"$R_1$ の電圧は $6 - 2 = 4\\,\\mathrm{V}$ です。","at":{"強調":1.0,"式":1.0},"after":["強調"],"emph":["R1","I","I2"],"eq":[{"cont":false,"items":[["I = \\dfrac{4}{10} = 0.4\\,\\mathrm{mA}"]]}],"emphPre":["R1"]},{"text":"入力インピーダンスは無限大なので、同じ電流が $R_2$ を流れます。","at":{"動き":1.0,"強調":1.0,"式":1.0},"after":[],"move":"i2","emph":["R2","I2"],"eq":[{"cont":false,"items":[["0.4 \\times 20 = 8\\,\\mathrm{V}"]]}]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"電流は出力から－端子へ流れるので、出力の方が $8\\,\\mathrm{V}$ 高くなります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"move":"po","emph":["Po","Vout"],"eq":[{"cont":false,"items":[["V_{out} = 6 + 8 = 14\\,\\mathrm{V}"]]}],"ans":true,"emphPre":["Po"]}]}],"groups":{"Sym":["tri","inf"],"Inm":["sgm","stm","inmt0","inmt1"],"Inp":["sgp","stp","inpt0","inpt1","pg","gps","gp0","gp1","gp2","b1","b2","gqs","gq0","gq1","gq2"],"Out":["sto","dto","outt0","outt1"],"R2":["f1","r2b","f2","f2d","f1d","r2t0","r2t1"],"R1":["a1","r1h","c1","r1v","c2","grs","gr0","gr1","gr2","r1t0","r1t1"],"Vin":["a2","bvp","bvm","a3","gas","ga0","ga1","ga2","bqp","bqm","vint0","vint1","vina","vina:h"],"V2":["bwp","bwm","v2t0","v2t1"],"Vd":["vda","vda:h","vdt0","vdt1"],"Vout":["vog","vog0","vog1","vog2","voa","voa:h","voutt0","voutt1"],"Pm":["pmt0","pmt1"],"Pp":["ppt0","ppt1"],"Po":["pot0","pot1"],"Is":["isl"],"Zi":["zib","zil","zil2","zit0","zit1"],"Zo":["zob","zot0","zot1"],"I":["ia","ia:h","it0","it1"],"I2":["i2a","i2a:h","i2t0","i2t1"]},"moves":{"pp":{"to":{"ppd":1},"dur":0.5},"pm":{"to":{"isd":1,"pmd":1},"dur":0.6},"i":{"to":{"id":1},"dur":0.5},"i2":{"to":{"i2d":1},"dur":0.5},"po":{"to":{"pod":1},"dur":0.5}},"route":[]}},{"id":"t43s5x","scene":"t43s5x","kind":"u43s5op","lab":{"mode":"gen","out":"","vin":"{V}_in=4 V","vout":"{V}_out=?","r1":"{R}_1=5 kΩ","r2":"{R}_2=10 kΩ","v2":"{V}_2=1 V","ia":"right","i2a":"right","pp":"1 V","pm":"1 V","i":"{I}","i2":"{I}"},"viewbox":"-98 68 1048 630","band":{"want":"出力電圧 $V_{out}$","known":"$V_{in} = 4\\,\\mathrm{V},\\;\\; V_2 = 1\\,\\mathrm{V},\\;\\; R_1 = 5\\,\\mathrm{k\\Omega},\\;\\; R_2 = 10\\,\\mathrm{k\\Omega}$","ans":"$-5\\,\\mathrm{V}$"},"narr":{"start":{"co":1,"ppd":1,"pmd":1,"isd":1,"id":1,"i2d":1},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"求めるのは、出力電圧 $V_{out}$ です。","at":{"強調":1.0},"after":[],"emph":["Vout"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"＋端子が $1\\,\\mathrm{V}$ なので、イマジナリーショートで－端子も $1\\,\\mathrm{V}$ です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Pp","Pm","V2"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"入力の $4\\,\\mathrm{V}$ の方が高いので、電流は $R_1$ を右へ流れます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["R1","I","Vin","I2"],"eq":[{"cont":false,"items":[["I = \\dfrac{4 - 1}{5} = 0.6\\,\\mathrm{mA}"]]}],"emphPre":["R1","I","Vin"]},{"text":"同じ電流が $R_2$ を右へ流れ、$0.6 \\times 10 = 6\\,\\mathrm{V}$ 下がります。","at":{"強調":1.0},"after":[],"emph":["R2","I2"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"出力は－端子より $6\\,\\mathrm{V}$ 低くなります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["Po","Vout"],"eq":[{"cont":false,"items":[["V_{out} = 1 - 6 = -5\\,\\mathrm{V}"]]}],"ans":true,"emphPre":["Po"]}]}],"groups":{"Sym":["tri","inf"],"Inm":["sgm","stm","inmt0","inmt1"],"Inp":["sgp","stp","inpt0","inpt1","pg","gps","gp0","gp1","gp2","b1","b2","gqs","gq0","gq1","gq2"],"Out":["sto","dto","outt0","outt1"],"R2":["f1","r2b","f2","f2d","f1d","r2t0","r2t1"],"R1":["a1","r1h","c1","r1v","c2","grs","gr0","gr1","gr2","r1t0","r1t1"],"Vin":["a2","bvp","bvm","a3","gas","ga0","ga1","ga2","bqp","bqm","vint0","vint1","vina","vina:h"],"V2":["bwp","bwm","v2t0","v2t1"],"Vd":["vda","vda:h","vdt0","vdt1"],"Vout":["vog","vog0","vog1","vog2","voa","voa:h","voutt0","voutt1"],"Pm":["pmt0","pmt1"],"Pp":["ppt0","ppt1"],"Po":["pot0","pot1"],"Is":["isl"],"Zi":["zib","zil","zil2","zit0","zit1"],"Zo":["zob","zot0","zot1"],"I":["ia","ia:h","it0","it1"],"I2":["i2a","i2a:h","i2t0","i2t1"]},"moves":{},"route":[]}}],"secs":[{"ex":{"text":"理想オペアンプの入力インピーダンスと出力インピーダンスの組として、正しい物はどれか。","fig":{"kind":"u43s1op","L":{"mode":"sym","inm":"反転入力","inp":"非反転入力","out":"出力","zi":"?","zo":"?"},"P":{}},"ch":[{"t":"入力 $0$、出力 無限大","v":"rev","why":"逆。入力が無限大、出力が $0$"},{"t":"入力 無限大、出力 $0$","v":"ok","why":""},{"t":"入力 無限大、出力 無限大","v":"ii","why":"出力インピーダンスは $0$"},{"t":"入力 $0$、出力 $0$","v":"zz","why":"入力インピーダンスは無限大"}],"ans":1}},{"ex":{"text":"理想オペアンプで、＋端子の電位が $3\\,\\mathrm{V}$ であった。－端子の電位は何 V か。","fig":{"kind":"u43s2op","L":{"mode":"sym","out":"出力","pp":"{V}=3 V","pm":"?"},"P":{}},"ch":[{"t":"$0\\,\\mathrm{V}$","v":"0","why":"＋端子が接地されている時だけ $0\\,\\mathrm{V}$"},{"t":"$3\\,\\mathrm{V}$","v":"3","why":""},{"t":"$-3\\,\\mathrm{V}$","v":"-3","why":"符号は変わらない。2つの電位は等しい"},{"t":"決まらない","v":"na","why":"イマジナリーショートで、2つの電位は等しい"}],"ans":1}},{"ex":{"text":"図の反転増幅回路で、$V_{in} = 2\\,\\mathrm{V}$、$R_1 = 10\\,\\mathrm{k\\Omega}$、$R_2 = 50\\,\\mathrm{k\\Omega}$ である。出力電圧 $V_{out}$ は何 V か。ただし、オペアンプは理想オペアンプとする。","fig":{"kind":"u43s3op","L":{"mode":"inv","out":"","vin":"{V}_in=2 V","vout":"{V}_out=?","r1":"{R}_1=10 kΩ","r2":"{R}_2=50 kΩ","ia":"right","i2a":"right"},"P":{}},"ch":[{"t":"$10\\,\\mathrm{V}$","v":"10","why":"符号が逆になる。反転増幅"},{"t":"$-10\\,\\mathrm{V}$","v":"-10","why":""},{"t":"$-0.4\\,\\mathrm{V}$","v":"-0.4","why":"$R_1$ と $R_2$ が逆。$A_v = -\\dfrac{R_2}{R_1}$"},{"t":"$12\\,\\mathrm{V}$","v":"12","why":"$1 + \\dfrac{R_2}{R_1}$ 倍にした。反転増幅は $-\\dfrac{R_2}{R_1}$ 倍"}],"ans":1}},{"ex":{"text":"図の非反転増幅回路で、$V_{in} = 2\\,\\mathrm{V}$、$R_1 = 10\\,\\mathrm{k\\Omega}$、$R_2 = 40\\,\\mathrm{k\\Omega}$ である。出力電圧 $V_{out}$ は何 V か。ただし、オペアンプは理想オペアンプとする。","fig":{"kind":"u43s4op","L":{"mode":"non","out":"","vin":"{V}_in=2 V","vout":"{V}_out=?","r1":"{R}_1=10 kΩ","r2":"{R}_2=40 kΩ","ia":"down","i2a":"left"},"P":{}},"ch":[{"t":"$8\\,\\mathrm{V}$","v":"8","why":"$1$ を足していない。$V_{in}$ の分も足す"},{"t":"$10\\,\\mathrm{V}$","v":"10","why":""},{"t":"$-8\\,\\mathrm{V}$","v":"-8","why":"それは反転増幅の形。非反転は符号が変わらない"},{"t":"$2.5\\,\\mathrm{V}$","v":"2.5","why":"$R_1$ と $R_2$ が逆。$A_v = 1 + \\dfrac{R_2}{R_1}$"}],"ans":1}},{"ex":{"text":"図の回路で、$V_{in} = 4\\,\\mathrm{V}$、$V_2 = 1\\,\\mathrm{V}$、$R_1 = 5\\,\\mathrm{k\\Omega}$、$R_2 = 10\\,\\mathrm{k\\Omega}$ である。出力電圧 $V_{out}$ は何 V か。ただし、オペアンプは理想オペアンプとする。","fig":{"kind":"u43s5op","L":{"mode":"gen","out":"","vin":"{V}_in=4 V","vout":"{V}_out=?","r1":"{R}_1=5 kΩ","r2":"{R}_2=10 kΩ","v2":"{V}_2=1 V","ia":"left","i2a":"left"},"P":{}},"ch":[{"t":"$7\\,\\mathrm{V}$","v":"7","why":"電流の向きが逆。入力の方が高いので、出力は－端子より低くなる"},{"t":"$-5\\,\\mathrm{V}$","v":"-5","why":""},{"t":"$-6\\,\\mathrm{V}$","v":"-6","why":"－端子の電位 $1\\,\\mathrm{V}$ を足していない"},{"t":"$1\\,\\mathrm{V}$","v":"1","why":"$R_2$ の電圧を足していない"}],"ans":1}}],"past":[]}};
});
