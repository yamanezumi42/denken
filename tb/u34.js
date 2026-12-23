/* 単元34「交流の電力」（textbook/make_tb.py が作る。手で直さない） */
TB_REG(34, function(H){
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
// ---- 34-1 3つの電力 の図（※ textbook/gen/make_section.py が textbook/gen/data/u34_s1.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U34S1K = {
  tri: {"vars":[],"items":[{"f":"ln","id":"frm","pts":[[100,100],[900,100],[900,760],[100,760]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"ph","sfx":"","Ox":300,"Oy":430,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU34s1tri(d, p, L){ tbFig_Draw(d, p, L, U34S1K.tri); }
// ---- 34-2 電力の式 の図（※ textbook/gen/make_section.py が textbook/gen/data/u34_s2.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U34S2K = {
  vi: {"vars":[],"items":[{"f":"ln","id":"frm","pts":[[100,100],[900,100],[900,760],[100,760]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"ph","sfx":"","Ox":300,"Oy":430,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU34s2vi(d, p, L){ tbFig_Draw(d, p, L, U34S2K.vi); }
// ---- 34-3 電力の三角形 の図（※ textbook/gen/make_section.py が textbook/gen/data/u34_s3.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U34S3K = {
  tri: {"vars":[],"items":[{"f":"ln","id":"frm","pts":[[100,100],[900,100],[900,760],[100,760]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"ph","sfx":"","Ox":300,"Oy":430,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU34s3tri(d, p, L){ tbFig_Draw(d, p, L, U34S3K.tri); }
// ---- 34-4 力率 の図（※ textbook/gen/make_section.py が textbook/gen/data/u34_s4.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U34S4K = {
  tri: {"vars":[],"items":[{"f":"ln","id":"frm","pts":[[100,100],[900,100],[900,760],[100,760]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"ph","sfx":"","Ox":300,"Oy":430,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU34s4tri(d, p, L){ tbFig_Draw(d, p, L, U34S4K.tri); }
// ---- 34-5 直列回路の電力 の図（※ textbook/gen/make_section.py が textbook/gen/data/u34_s5.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U34S5K = {
  zs: {"vars":[],"items":[{"t":"w","id":"u34s5zsL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u34s5zsRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u34s5zsw1","pts":[[478,360],[608.67,360]],"vis":[],"dash":0},{"t":"w","id":"u34s5zsw2","pts":[[668.67,360],[854.33,360]],"vis":[],"dash":0},{"t":"w","id":"u34s5zsw3","pts":[[914.33,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[762,608.29,null],"f":"ac"},{"t":"r","k":"r","x":638.67,"y":360,"dir":"h","vis":[],"lab":[638.67,412.34,null]},{"t":"v","k":"vr","x":638.67,"y":360,"dir":"h","side":-1,"hi":-1,"vis":[],"elem":"r","lab":[638.67,235.63,null]},{"t":"ind","k":"l","x":884.33,"y":360,"dir":"h","vis":[],"lab":[892.33,412.34,null],"f":"ind","cd":1},{"t":"v","k":"vl","x":884.33,"y":360,"dir":"h","side":-1,"hi":-1,"vis":[],"elem":"l","lab":[884.33,235.63,null]},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"f":"ln","id":"frmx1","pts":[[240.5,704],[1040.5,704],[1040.5,1364],[240.5,1364]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":440.5,"Oy":1034,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src","vl","vr"],"bands":"never","pts":[],"net":[["E","src","L0:P","L0:N",1,[]],["R","r","L0:P","L0:n1",1,[]],["R","l","L0:n1","L0:N",0,[]]]}
};
function tbU34s5zs(d, p, L){ tbFig_Draw(d, p, L, U34S5K.zs); }
// ---- 34-6 並列回路の電力 の図（※ textbook/gen/make_section.py が textbook/gen/data/u34_s6.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U34S6K = {
  rc: {"vars":[],"items":[{"t":"w","id":"u34s6rcL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u34s6rcw2","pts":[[478,580],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u34s6rcw3","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u34s6rcw4","pts":[[761.5,580],[1045,580]],"vis":[],"dash":0},{"t":"w","id":"u34s6rcw5","pts":[[478,360],[478,458]],"vis":[],"dash":0},{"t":"w","id":"u34s6rcw6","pts":[[478,482],[478,580]],"vis":[],"dash":0},{"t":"w","id":"u34s6rcw7","pts":[[761.5,360],[761.5,440]],"vis":[],"dash":0},{"t":"w","id":"u34s6rcw8","pts":[[761.5,500],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u34s6rcw9","pts":[[1045,360],[1045,440]],"vis":[],"dash":0},{"t":"w","id":"u34s6rcw10","pts":[[1045,500],[1045,580]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[],"side":-1,"lab":[516.01,470,"start"],"f":"ac"},{"t":"r","k":"r","x":761.5,"y":470,"dir":"v","vis":[],"lab":[782.84,470,"start"]},{"t":"cap","k":"c","x":1045,"y":470,"dir":"v","vis":[],"lab":[1072.34,478,"start"],"fh":1,"f":"cap","F":55.7},{"t":"d","id":"u34s6rcj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u34s6rcj7","x":761.5,"y":580,"vis":[]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[443.66,426.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"ir","x0":744.5,"y0":397.5,"x1":744.5,"y1":437.5,"lab":[727.16,417.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"ic","x0":1062,"y0":397.5,"x1":1062,"y1":437.5,"lab":[1079.34,417.5,"start"],"vis":[],"ax":"v","sd":1,"io":1},{"f":"ln","id":"frmx1","pts":[[417,672],[1217,672],[1217,1332],[417,1332]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":617,"Oy":1002,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:n1","L0:n4",1,[]],["R","r","L0:n1","L0:n4",1,[]],["R","c","L0:n1","L0:n4",1,[]]]},
  rl: {"vars":[],"items":[{"t":"w","id":"u34s6rlL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u34s6rlw2","pts":[[478,580],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u34s6rlw3","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u34s6rlw4","pts":[[761.5,580],[1045,580]],"vis":[],"dash":0},{"t":"w","id":"u34s6rlw5","pts":[[478,360],[478,458]],"vis":[],"dash":0},{"t":"w","id":"u34s6rlw6","pts":[[478,482],[478,580]],"vis":[],"dash":0},{"t":"w","id":"u34s6rlw7","pts":[[761.5,360],[761.5,440]],"vis":[],"dash":0},{"t":"w","id":"u34s6rlw8","pts":[[761.5,500],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u34s6rlw9","pts":[[1045,360],[1045,440]],"vis":[],"dash":0},{"t":"w","id":"u34s6rlw10","pts":[[1045,500],[1045,580]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[],"side":-1,"lab":[515.62,470,"start"],"f":"ac"},{"t":"r","k":"r","x":761.5,"y":470,"dir":"v","vis":[],"lab":[782.84,470,"start"]},{"t":"ind","k":"l","x":1045,"y":470,"dir":"v","vis":[],"lab":[1066.34,478,"start"],"f":"ind","cd":1},{"t":"d","id":"u34s6rlj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u34s6rlj7","x":761.5,"y":580,"vis":[]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[443.66,426.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"ir","x0":744.5,"y0":397.5,"x1":744.5,"y1":437.5,"lab":[727.16,417.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"il","x0":1062,"y0":397.5,"x1":1062,"y1":437.5,"lab":[1079.34,417.5,"start"],"vis":[],"ax":"v","sd":1,"io":1},{"f":"ln","id":"frmx1","pts":[[413,672],[1213,672],[1213,1332],[413,1332]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":613,"Oy":1002,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:n1","L0:n4",1,[]],["R","r","L0:n1","L0:n4",1,[]],["R","l","L0:n1","L0:n4",0,[]]]}
};
function tbU34s6rc(d, p, L){ tbFig_Draw(d, p, L, U34S6K.rc); }
function tbU34s6rl(d, p, L){ tbFig_Draw(d, p, L, U34S6K.rl); }
var KINDS = {u34s1tri: tbU34s1tri, u34s2vi: tbU34s2vi, u34s3tri: tbU34s3tri, u34s4tri: tbU34s4tri, u34s5zs: tbU34s5zs, u34s6rc: tbU34s6rc, u34s6rl: tbU34s6rl};
// 電流の点の通り道（＋極から出る向き）。点の間隔＝base / I（I＝その道の電流の比）
var FLOWK = {
  // 34-1 の図は電流が流れないので載せない,
  // 34-2 の図は電流が流れないので載せない,
  // 34-3 の図は電流が流れないので載せない,
  // 34-4 の図は電流が流れないので載せない,
  // 34-5 の図は電流が流れないので載せない,
  // 34-6 の図は電流が流れないので載せない
};

// 34-1 3つの電力 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u34_s1.py から作った。手で直さない（データを直して作り直す）。）
function tbU34s1_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU34s1_ratio(a){ var g = a.reduce(function(x, y){ return tbU34s1_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU34s1_par(a, b){ return a * b / (a + b); }
function tbU34s1_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU34s1_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU34s1_Qunit(r){
  var gcd = tbU34s1_gcd, ratio = tbU34s1_ratio, par = tbU34s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [1,2,3]);
    var nm = (['有効電力', '無効電力', '皮相電力'][k - 1]);
    var t0 = (['$\\mathrm{W}$', '$\\mathrm{var}$', '$\\mathrm{V \\cdot A}$'][k - 1]);
    var t1 = (['$\\mathrm{W}$', '$\\mathrm{var}$', '$\\mathrm{V \\cdot A}$'][k % 3]);
    var t2 = (['$\\mathrm{W}$', '$\\mathrm{var}$', '$\\mathrm{V \\cdot A}$'][(k + 1) % 3]);
    var v0 = (['W', 'var', 'VA'][k - 1]);
    var v1 = (['W', 'var', 'VA'][k % 3]);
    var v2 = (['W', 'var', 'VA'][(k + 1) % 3]);
    var n1 = (['有効電力', '無効電力', '皮相電力'][k % 3]);
    var n2 = (['有効電力', '無効電力', '皮相電力'][(k + 1) % 3]);
    var _c = choices(r, [{t: String(t0), v: String(v0)}, {t: String(t1), v: String(v1), why: String(t1) + " は" + String(n1) + "の単位"}, {t: String(t2), v: String(v2), why: String(t2) + " は" + String(n2) + "の単位"}, {t: "$\\mathrm{V}$", v: "V", why: "V は電圧の単位"}]);
    return {form: "u34s1unit", text: String(nm) + "の単位はどれか。", fig: {kind: "u34s1tri", L: tbU34s1_fig({"a1":"{P}","a1l":4,"a1g":0,"a2":"{Q}","a2o":"a1","a2l":3,"a2g":90,"a3":"{S}","a3l":5,"a3g":36.87}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["有効電力 W・無効電力 var・皮相電力 V·A", String(nm) + "は " + String(t0)], chk: {form: "u34s1unit", p: {k: k}}};
  }
  throw new Error("u34s1unit：条件に合う数字が見つからない");
}
function tbU34s1_Qdef(r){
  var gcd = tbU34s1_gcd, ratio = tbU34s1_ratio, par = tbU34s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [1,2,3]);
    var d = (['実際に仕事をする電力', '実際に仕事をしない電力', '有効電力と無効電力のベクトルの和'][k - 1]);
    var ok0 = (['有効電力', '無効電力', '皮相電力'][k - 1]);
    var o1 = (['有効電力', '無効電力', '皮相電力'][k % 3]);
    var o2 = (['有効電力', '無効電力', '皮相電力'][(k + 1) % 3]);
    var w1 = (['実際に仕事をする電力', '実際に仕事をしない電力', '有効電力と無効電力のベクトルの和'][k % 3]);
    var w2 = (['実際に仕事をする電力', '実際に仕事をしない電力', '有効電力と無効電力のベクトルの和'][(k + 1) % 3]);
    var v0 = (['p', 'q', 's'][k - 1]);
    var v1 = (['p', 'q', 's'][k % 3]);
    var v2 = (['p', 'q', 's'][(k + 1) % 3]);
    var _c = choices(r, [{t: String(ok0), v: String(v0)}, {t: String(o1), v: String(v1), why: String(o1) + "は" + String(w1)}, {t: String(o2), v: String(v2), why: String(o2) + "は" + String(w2)}, {t: "電力量", v: "wh", why: "電力量は、電力と時間の積"}]);
    return {form: "u34s1def", text: "交流の電力のうち、「" + String(d) + "」はどれか。", fig: {kind: "u34s1tri", L: tbU34s1_fig({"a1":"{P}","a1l":4,"a1g":0,"a2":"{Q}","a2o":"a1","a2l":3,"a2g":90,"a3":"{S}","a3l":5,"a3g":36.87}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: [String(d) + "は" + String(ok0)], chk: {form: "u34s1def", p: {k: k}}};
  }
  throw new Error("u34s1def：条件に合う数字が見つからない");
}
function tbU34s1_Qsum(r){
  var gcd = tbU34s1_gcd, ratio = tbU34s1_ratio, par = tbU34s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var P = pick(r, [30,40,60,80,100,120,150,200]);
    var Q = pick(r, [30,40,60,80,100,120,150,200]);
    var s = (P + Q);
    var _c = choices(r, [{t: "ベクトルで足すので、$" + fmt(s) + "\\,\\mathrm{V \\cdot A}$ より小さい", v: "lt"}, {t: "$" + fmt(s) + "\\,\\mathrm{V \\cdot A}$ になる", v: "eq", why: "単純な足し算ではない。ベクトルで足す"}, {t: "$" + fmt(s) + "\\,\\mathrm{V \\cdot A}$ より大きい", v: "gt", why: "ベクトルで足すと、数字のまま足した値より大きくならない"}, {t: "有効電力と同じ $" + fmt(P) + "\\,\\mathrm{V \\cdot A}$ になる", v: "p", why: "無効電力もベクトルで足す"}]);
    return {form: "u34s1sum", text: "ある交流の回路で、有効電力が $" + fmt(P) + "\\,\\mathrm{W}$、無効電力が $" + fmt(Q) + "\\,\\mathrm{var}$ であった。皮相電力について正しいものはどれか。", fig: {kind: "u34s1tri", L: tbU34s1_fig({"a1":"{P}","a1l":4,"a1g":0,"a2":"{Q}","a2o":"a1","a2l":3,"a2g":90,"a3":"{S}","a3l":5,"a3g":36.87}, [["a1", "{P}=" + fmt(P) + " W"], ["a2", "{Q}=" + fmt(Q) + " var"], ["a3", "{S}"], ["a1l", fmt(P)], ["a2l", fmt(Q)], ["a3l", fmt(Math.sqrt(P * P + Q * Q))], ["a3g", fmt(Math.atan2(Q, P) * 180 / Math.PI)]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["皮相電力は、有効電力と無効電力のベクトルの和", "向きが違うので、$" + fmt(s) + "\\,\\mathrm{V \\cdot A}$ より小さい"], chk: {form: "u34s1sum", p: {P: P, Q: Q}}};
  }
  throw new Error("u34s1sum：条件に合う数字が見つからない");
}
// 34-2 電力の式 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u34_s2.py から作った。手で直さない（データを直して作り直す）。）
function tbU34s2_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU34s2_ratio(a){ var g = a.reduce(function(x, y){ return tbU34s2_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU34s2_par(a, b){ return a * b / (a + b); }
function tbU34s2_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU34s2_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU34s2_Qs(r){
  var gcd = tbU34s2_gcd, ratio = tbU34s2_ratio, par = tbU34s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [10,20,40,50,100,200]);
    var I = pick(r, [1,2,3,4,5,6,8,10,12,15,20]);
    var c = pick(r, [0.5,0.6,0.8]);
    var S = (V * I);
    var p = (V * I * c);
    if (!(V * I <= 2000)) continue;
    var _c = choices(r, [{t: "$" + fmt(S) + "\\,\\mathrm{V \\cdot A}$", v: fmt(S)}, {t: "$" + fmt(p) + "\\,\\mathrm{V \\cdot A}$", v: fmt(p), why: "$\\cos\\theta$ をかけた。これは有効電力の式"}, {t: "$" + fmt(V * I / c) + "\\,\\mathrm{V \\cdot A}$", v: fmt(V * I / c), why: "$\\cos\\theta$ で割った。皮相電力は $VI$"}, {t: "$" + fmt(V + I) + "\\,\\mathrm{V \\cdot A}$", v: fmt(V + I), why: "足した。電圧と電流の大きさをかける"}]);
    return {form: "u34s2s", text: "実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源に負荷をつなぐと、$" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れた。電圧と電流の位相差を $\\theta$ とすると、$\\cos\\theta = " + fmt(c) + "$ である。皮相電力はどれか。", fig: {kind: "u34s2vi", L: tbU34s2_fig({"ref":true,"a1":"{V}","a1dot":true,"a1l":10,"a1g":0,"a2":"{I}","a2dot":true,"a2l":8,"a2g":-36.87,"g1":"θ","g1f":0,"g1t":-36.87,"c1of":"a2","c1x":"{I}\\cos θ","c1y":"{I}\\sin θ"}, [["a1", "{V}=" + qf(V, "V")], ["a2", "{I}=" + qf(I, "A")], ["c1x", ""], ["c1y", ""]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$S = VI$（$\\cos\\theta$ は使わない）", "$S = " + fmt(V) + " \\times " + fmt(I) + " = " + fmt(S) + "\\,\\mathrm{V \\cdot A}$"], chk: {form: "u34s2s", p: {V: V, I: I, c: c}}};
  }
  throw new Error("u34s2s：条件に合う数字が見つからない");
}
function tbU34s2_Qp(r){
  var gcd = tbU34s2_gcd, ratio = tbU34s2_ratio, par = tbU34s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [10,20,40,50,100,200]);
    var I = pick(r, [1,2,3,4,5,6,8,10,12,15,20]);
    var c = pick(r, [0.5,0.6,0.8]);
    var S = (V * I);
    var sn = (c == 0.6 ? 0.8 : (c == 0.8 ? 0.6 : 0));
    if (!(V * I <= 2000)) continue;
    var ok = (V * I * c);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU34s2_three(ok, [{x: (V * I), why: "これは皮相電力 $VI$。$\\cos\\theta$ をかける"}, {x: (V * I * sn), why: "$\\sin\\theta$ をかけた。これは無効電力の式"}, {x: (V * I / c), why: "$\\cos\\theta$ で割った。かける"}, {x: (V * c), why: "電流をかけていない"}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    return {form: "u34s2p", text: "実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源に負荷をつなぐと、$" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れた。電圧と電流の位相差を $\\theta$ とすると、$\\cos\\theta = " + fmt(c) + "$ である。有効電力は何 W か。", fig: {kind: "u34s2vi", L: tbU34s2_fig({"ref":true,"a1":"{V}","a1dot":true,"a1l":10,"a1g":0,"a2":"{I}","a2dot":true,"a2l":8,"a2g":-36.87,"g1":"θ","g1f":0,"g1t":-36.87,"c1of":"a2","c1x":"{I}\\cos θ","c1y":"{I}\\sin θ"}, [["a1", "{V}=" + qf(V, "V")], ["a2", "{I}=" + qf(I, "A")], ["c1x", ""], ["c1y", ""]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$P = VI\\cos\\theta$", "$P = " + fmt(V) + " \\times " + fmt(I) + " \\times " + fmt(c) + " = " + qv(ok, "W") + "$"], chk: {form: "u34s2p", p: {V: V, I: I, c: c}}};
  }
  throw new Error("u34s2p：条件に合う数字が見つからない");
}
function tbU34s2_Qq(r){
  var gcd = tbU34s2_gcd, ratio = tbU34s2_ratio, par = tbU34s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [10,20,40,50,100,200]);
    var I = pick(r, [1,2,3,4,5,6,8,10,12,15,20]);
    var s = pick(r, [0.6,0.8]);
    var q = (V * I * s);
    var cs = (s == 0.6 ? 0.8 : 0.6);
    if (!(V * I <= 2000)) continue;
    var _c = choices(r, [{t: "$" + fmt(q) + "\\,\\mathrm{var}$", v: fmt(q)}, {t: "$" + fmt(V * I) + "\\,\\mathrm{var}$", v: fmt(V * I), why: "$VI$ は皮相電力。$\\sin\\theta$ をかける"}, {t: "$" + fmt(V * I * cs) + "\\,\\mathrm{var}$", v: fmt(V * I * cs), why: "$\\cos\\theta$ をかけた。無効電力は直角な成分 $I\\sin\\theta$"}, {t: "$" + fmt(q) + "\\,\\mathrm{W}$", v: "w", why: "無効電力の単位は var"}]);
    return {form: "u34s2q", text: "実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源に負荷をつなぐと、$" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れた。電圧と電流の位相差を $\\theta$ とすると、$\\sin\\theta = " + fmt(s) + "$ である。無効電力はどれか。", fig: {kind: "u34s2vi", L: tbU34s2_fig({"ref":true,"a1":"{V}","a1dot":true,"a1l":10,"a1g":0,"a2":"{I}","a2dot":true,"a2l":8,"a2g":-36.87,"g1":"θ","g1f":0,"g1t":-36.87,"c1of":"a2","c1x":"{I}\\cos θ","c1y":"{I}\\sin θ"}, [["a1", "{V}=" + qf(V, "V")], ["a2", "{I}=" + qf(I, "A")], ["c1x", ""], ["c1y", ""]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Q = VI\\sin\\theta$", "$Q = " + fmt(V) + " \\times " + fmt(I) + " \\times " + fmt(s) + " = " + fmt(q) + "\\,\\mathrm{var}$"], chk: {form: "u34s2q", p: {V: V, I: I, s: s}}};
  }
  throw new Error("u34s2q：条件に合う数字が見つからない");
}
// 34-3 電力の三角形 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u34_s3.py から作った。手で直さない（データを直して作り直す）。）
function tbU34s3_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU34s3_ratio(a){ var g = a.reduce(function(x, y){ return tbU34s3_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU34s3_par(a, b){ return a * b / (a + b); }
function tbU34s3_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU34s3_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU34s3_Qs(r){
  var gcd = tbU34s3_gcd, ratio = tbU34s3_ratio, par = tbU34s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var t = pick(r, [0,1,2,3,4,5,6,7]);
    var k = pick(r, [1,2,3,4,5,10,20]);
    var P = (k * [3, 4, 5, 12, 8, 15, 6, 8][t]);
    var Qv = (k * [4, 3, 12, 5, 15, 8, 8, 6][t]);
    var S = (k * [5, 5, 13, 13, 17, 17, 10, 10][t]);
    if (!(S <= 1000)) continue;
    var _c = choices(r, [{t: "$" + fmt(S) + "\\,\\mathrm{V \\cdot A}$", v: fmt(S)}, {t: "$" + fmt(P + Qv) + "\\,\\mathrm{V \\cdot A}$", v: fmt(P + Qv), why: "数字のまま足した。ベクトルで足す"}, {t: "$" + fmt(Math.abs(P - Qv)) + "\\,\\mathrm{V \\cdot A}$", v: fmt(Math.abs(P - Qv)), why: "引いた。三平方の定理で足す"}, {t: "$" + fmt(P * P + Qv * Qv) + "\\,\\mathrm{V \\cdot A}$", v: fmt(P * P + Qv * Qv), why: "2 乗して足したまま。$\\sqrt{\\;\\;}$ をとる"}]);
    return {form: "u34s3s", text: "ある交流の回路で、有効電力が $" + fmt(P) + "\\,\\mathrm{W}$、無効電力が $" + fmt(Qv) + "\\,\\mathrm{var}$ であった。皮相電力はどれか。", fig: {kind: "u34s3tri", L: tbU34s3_fig({"a1":"{P}","a1l":4,"a1g":0,"a2":"{Q}","a2o":"a1","a2l":3,"a2g":90,"a3":"{S}","a3l":5,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87}, [["a1", "{P}=" + fmt(P) + " W"], ["a2", "{Q}=" + fmt(Qv) + " var"], ["a1l", fmt(P)], ["a2l", fmt(Qv)], ["a3l", fmt(S)], ["a3g", fmt(Math.atan2(Qv, P) * 180 / Math.PI)], ["g1t", fmt(Math.atan2(Qv, P) * 180 / Math.PI)]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$S^2 = P^2 + Q^2$", "$S = \\sqrt{" + fmt(P) + "^2 + " + fmt(Qv) + "^2} = " + fmt(S) + "\\,\\mathrm{V \\cdot A}$"], chk: {form: "u34s3s", p: {t: t, k: k}}};
  }
  throw new Error("u34s3s：条件に合う数字が見つからない");
}
function tbU34s3_Qp(r){
  var gcd = tbU34s3_gcd, ratio = tbU34s3_ratio, par = tbU34s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var t = pick(r, [0,1,2,3,4,5,6,7]);
    var k = pick(r, [1,2,3,4,5,10,20]);
    var P = (k * [3, 4, 5, 12, 8, 15, 6, 8][t]);
    var Qv = (k * [4, 3, 12, 5, 15, 8, 8, 6][t]);
    var S = (k * [5, 5, 13, 13, 17, 17, 10, 10][t]);
    if (!(S <= 1000)) continue;
    var ok = (P);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU34s3_three(ok, [{x: (S - Qv), why: "数字のまま引いた。三平方の定理で出す"}, {x: (S + Qv), why: "足した"}, {x: (S * S - Qv * Qv), why: "2 乗して引いたまま。$\\sqrt{\\;\\;}$ をとる"}, {x: (S), why: "皮相電力のまま"}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    return {form: "u34s3p", text: "ある交流の回路で、皮相電力が $" + fmt(S) + "\\,\\mathrm{V \\cdot A}$、無効電力が $" + fmt(Qv) + "\\,\\mathrm{var}$ であった。有効電力は何 W か。", fig: {kind: "u34s3tri", L: tbU34s3_fig({"a1":"{P}","a1l":4,"a1g":0,"a2":"{Q}","a2o":"a1","a2l":3,"a2g":90,"a3":"{S}","a3l":5,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87}, [["a1", "{P}"], ["a2", "{Q}=" + fmt(Qv) + " var"], ["a3", "{S}=" + fmt(S) + " V·A"], ["a1l", fmt(P)], ["a2l", fmt(Qv)], ["a3l", fmt(S)], ["a3g", fmt(Math.atan2(Qv, P) * 180 / Math.PI)], ["g1t", fmt(Math.atan2(Qv, P) * 180 / Math.PI)]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$P^2 = S^2 - Q^2$", "$P = \\sqrt{" + fmt(S) + "^2 - " + fmt(Qv) + "^2} = " + qv(ok, "W") + "$"], chk: {form: "u34s3p", p: {t: t, k: k}}};
  }
  throw new Error("u34s3p：条件に合う数字が見つからない");
}
function tbU34s3_Qdir(r){
  var gcd = tbU34s3_gcd, ratio = tbU34s3_ratio, par = tbU34s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [1,2]);
    var X = pick(r, [2,3,4,5,6,8,10]);
    var nm = (k == 1 ? 'コイル' : 'コンデンサ');
    var okt = (k == 1 ? '遅れ無効電力で、下向き' : '進み無効電力で、上向き');
    var okv = (k == 1 ? 'lag' : 'lead');
    var ngt = (k == 1 ? '進み無効電力で、上向き' : '遅れ無効電力で、下向き');
    var ngv = (k == 1 ? 'lead' : 'lag');
    var w1 = (k == 1 ? '遅れ無効電力で、上向き' : '進み無効電力で、下向き');
    var v1 = (k == 1 ? 'lagup' : 'leaddn');
    var el = (k == 1 ? 'コイルの電流は遅れ' : 'コンデンサの電流は進み');
    var _c = choices(r, [{t: String(okt), v: String(okv)}, {t: String(ngt), v: String(ngv), why: String(el) + "。電流が遅れなら遅れ無効電力、進みなら進み無効電力"}, {t: String(w1), v: String(v1), why: "進み無効電力は上向き、遅れ無効電力は下向き"}, {t: "有効電力で、右向き", v: "p", why: "有効電力を消費するのは抵抗"}]);
    return {form: "u34s3dir", text: "交流電源に" + String(nm) + "だけをつないだ。電圧を基準にした時、この" + String(nm) + "が消費する無効電力と、電力の三角形でのかき方はどれか。", fig: {kind: "u34s3tri", L: tbU34s3_fig({"a1":"{P}","a1l":4,"a1g":0,"a2":"{Q}","a2o":"a1","a2l":3,"a2g":90,"a3":"{S}","a3l":5,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87}, [["a1", "{P}"], ["a2", null], ["a3", null], ["g1", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: [String(el), String(nm) + "は" + String(okt) + "にかく"], chk: {form: "u34s3dir", p: {k: k, X: X}}};
  }
  throw new Error("u34s3dir：条件に合う数字が見つからない");
}
// 34-4 力率 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u34_s4.py から作った。手で直さない（データを直して作り直す）。）
function tbU34s4_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU34s4_ratio(a){ var g = a.reduce(function(x, y){ return tbU34s4_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU34s4_par(a, b){ return a * b / (a + b); }
function tbU34s4_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU34s4_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU34s4_Qpf(r){
  var gcd = tbU34s4_gcd, ratio = tbU34s4_ratio, par = tbU34s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [50,100,200]);
    var I = pick(r, [2,4,5,10,20]);
    var c = pick(r, [0.4,0.5,0.8]);
    var P = (V * I * c);
    var S = (V * I);
    if (!(distinct([c, 1 / c, P / V, P / I]))) continue;
    var _c = choices(r, [{t: "$" + fmt(c) + "$", v: fmt(c)}, {t: "$" + fmt(1 / c) + "$", v: fmt(1 / c), why: "逆に割った。力率は $\\dfrac{P}{S}$"}, {t: "$" + fmt(P / V) + "$", v: fmt(P / V), why: "電圧だけで割った。皮相電力 $VI$ で割る"}, {t: "$" + fmt(P / I) + "$", v: fmt(P / I), why: "電流だけで割った。皮相電力 $VI$ で割る"}]);
    return {form: "u34s4pf", text: "実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源に負荷をつなぐと、$" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れ、有効電力は $" + fmt(P) + "\\,\\mathrm{W}$ であった。力率はどれか。", fig: {kind: "u34s4tri", L: tbU34s4_fig({"a1":"{P}","a1l":4,"a1g":0,"a2":"{Q}","a2o":"a1","a2l":3,"a2g":90,"a3":"{S}","a3l":5,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87}, [["a1", "{P}=" + fmt(P) + " W"], ["a2", null], ["a3", "{S}"], ["g1", "θ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$S = VI = " + fmt(V) + " \\times " + fmt(I) + " = " + fmt(S) + "\\,\\mathrm{V \\cdot A}$", "力率 $= \\dfrac{P}{S} = \\dfrac{" + fmt(P) + "}{" + fmt(S) + "} = " + fmt(c) + "$"], chk: {form: "u34s4pf", p: {V: V, I: I, c: c}}};
  }
  throw new Error("u34s4pf：条件に合う数字が見つからない");
}
function tbU34s4_Qp(r){
  var gcd = tbU34s4_gcd, ratio = tbU34s4_ratio, par = tbU34s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var S = pick(r, [50,100,200,250,400,500,1000,2000]);
    var c = pick(r, [0.5,0.6,0.8]);
    var sn = (c == 0.6 ? 0.8 : (c == 0.8 ? 0.6 : 0));
    var ok = (S * c);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU34s4_three(ok, [{x: (S), why: "皮相電力のまま。力率をかける"}, {x: (S / c), why: "力率で割った。かける"}, {x: (S * sn), why: "$\\sin\\theta$ をかけた。これは無効電力"}, {x: (S * (1 - c)), why: "$1 - \\cos\\theta$ をかけた"}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    return {form: "u34s4p", text: "ある交流の回路で、皮相電力が $" + fmt(S) + "\\,\\mathrm{V \\cdot A}$、力率が $" + fmt(c) + "$ であった。有効電力は何 W か。", fig: {kind: "u34s4tri", L: tbU34s4_fig({"a1":"{P}","a1l":4,"a1g":0,"a2":"{Q}","a2o":"a1","a2l":3,"a2g":90,"a3":"{S}","a3l":5,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87}, [["a3", "{S}=" + fmt(S) + " V·A"], ["a1", "{P}"], ["a2", "{Q}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$P = S\\cos\\theta$", "$P = " + fmt(S) + " \\times " + fmt(c) + " = " + qv(ok, "W") + "$"], chk: {form: "u34s4p", p: {S: S, c: c}}};
  }
  throw new Error("u34s4p：条件に合う数字が見つからない");
}
function tbU34s4_Qq(r){
  var gcd = tbU34s4_gcd, ratio = tbU34s4_ratio, par = tbU34s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var S = pick(r, [50,100,200,250,400,500,1000,2000]);
    var c = pick(r, [0.6,0.8]);
    var sn = (c == 0.6 ? 0.8 : 0.6);
    var q = (S * (c == 0.6 ? 0.8 : 0.6));
    var p = (S * c);
    var d = (S * (1 - c));
    var e2 = (S * (1 - c * c));
    var _c = choices(r, [{t: "$" + fmt(q) + "\\,\\mathrm{var}$", v: fmt(q)}, {t: "$" + fmt(p) + "\\,\\mathrm{var}$", v: fmt(p), why: "力率をかけた。これは有効電力"}, {t: "$" + fmt(d) + "\\,\\mathrm{var}$", v: fmt(d), why: "$\\sin\\theta = 1 - \\cos\\theta$ ではない。$\\sqrt{1 - \\cos^2\\theta}$"}, {t: "$" + fmt(e2) + "\\,\\mathrm{var}$", v: fmt(e2), why: "$\\sqrt{\\;\\;}$ をとっていない"}]);
    return {form: "u34s4q", text: "ある交流の回路で、皮相電力が $" + fmt(S) + "\\,\\mathrm{V \\cdot A}$、力率が $" + fmt(c) + "$ であった。無効電力はどれか。", fig: {kind: "u34s4tri", L: tbU34s4_fig({"a1":"{P}","a1l":4,"a1g":0,"a2":"{Q}","a2o":"a1","a2l":3,"a2g":90,"a3":"{S}","a3l":5,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87}, [["a3", "{S}=" + fmt(S) + " V·A"], ["a1", "{P}"], ["a2", "{Q}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\sin\\theta = \\sqrt{1 - " + fmt(c) + "^2} = " + fmt(sn) + "$", "$Q = S\\sin\\theta = " + fmt(S) + " \\times " + fmt(sn) + " = " + fmt(q) + "\\,\\mathrm{var}$"], chk: {form: "u34s4q", p: {S: S, c: c}}};
  }
  throw new Error("u34s4q：条件に合う数字が見つからない");
}
// 34-5 直列回路の電力 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u34_s5.py から作った。手で直さない（データを直して作り直す）。）
function tbU34s5_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU34s5_ratio(a){ var g = a.reduce(function(x, y){ return tbU34s5_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU34s5_par(a, b){ return a * b / (a + b); }
function tbU34s5_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU34s5_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU34s5_Qs(r){
  var gcd = tbU34s5_gcd, ratio = tbU34s5_ratio, par = tbU34s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [3,4,5,6,8,9,12,15,16,20,24,30,40]);
    var X = pick(r, [3,4,5,6,8,9,12,15,16,20,24,30,40]);
    var n = pick(r, [2,3,4,5]);
    var Z = (Math.sqrt(R * R + X * X));
    var V = (n * Math.sqrt(R * R + X * X));
    var S = (n * n * Math.sqrt(R * R + X * X));
    var pq = (n * n * (R + X));
    if (!(R != X && Math.abs(Math.sqrt(R * R + X * X) - Math.round(Math.sqrt(R * R + X * X))) < 1e-9 && V <= 200)) continue;
    var _c = choices(r, [{t: "$" + fmt(S) + "\\,\\mathrm{V \\cdot A}$", v: fmt(S)}, {t: "$" + fmt(n * n * R) + "\\,\\mathrm{V \\cdot A}$", v: fmt(n * n * R), why: "$I^2R$ を出した。これは有効電力"}, {t: "$" + fmt(pq) + "\\,\\mathrm{V \\cdot A}$", v: fmt(pq), why: "有効電力と無効電力を数字のまま足した。ベクトルで足す"}, {t: "$" + fmt(n * Z) + "\\,\\mathrm{V \\cdot A}$", v: fmt(n * Z), why: "$I$ を1回しかかけていない。$I^2Z$"}]);
    return {form: "u34s5s", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイルを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。回路の皮相電力はどれか。", fig: {kind: "u34s5zs", L: tbU34s5_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","vr":"{V}_R","vl":"{V}_L","a1":"{R}","a2":"{X}_L","a3":"{Z}"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")], ["a1l", fmt(R)], ["a2l", fmt(X)], ["a3l", fmt(Z)], ["a3g", fmt(Math.atan2(X, R) * 180 / Math.PI)], ["g1t", fmt(Math.atan2(X, R) * 180 / Math.PI)]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I = \\dfrac{" + fmt(V) + "}{" + fmt(Z) + "} = " + fmt(n) + "\\,\\mathrm{A}$", "$S = I^2Z = " + fmt(n) + "^2 \\times " + fmt(Z) + " = " + fmt(S) + "\\,\\mathrm{V \\cdot A}$"], chk: {form: "u34s5s", p: {R: R, X: X, n: n}}};
  }
  throw new Error("u34s5s：条件に合う数字が見つからない");
}
function tbU34s5_Qp(r){
  var gcd = tbU34s5_gcd, ratio = tbU34s5_ratio, par = tbU34s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [3,4,5,6,8,9,12,15,16,20,24,30,40]);
    var X = pick(r, [3,4,5,6,8,9,12,15,16,20,24,30,40]);
    var n = pick(r, [1,2,3,4,5]);
    var Z = (Math.sqrt(R * R + X * X));
    var V = (n * Math.sqrt(R * R + X * X));
    if (!(R != X && Math.abs(Math.sqrt(R * R + X * X) - Math.round(Math.sqrt(R * R + X * X))) < 1e-9 && V <= 200)) continue;
    var ok = (n * n * R);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU34s5_three(ok, [{x: (n * n * X), why: "$I^2X_L$ を出した。これは無効電力"}, {x: (n * n * Z), why: "$I^2Z$ を出した。これは皮相電力"}, {x: (n * R), why: "$I$ を1回しかかけていない。$I^2R$"}, {x: (V * V / R), why: "電源の電圧で $\\dfrac{V^2}{R}$ とした。抵抗の電圧は電源の電圧と違う"}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    return {form: "u34s5p", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイルを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。回路の有効電力は何 W か。", fig: {kind: "u34s5zs", L: tbU34s5_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","vr":"{V}_R","vl":"{V}_L","a1":"{R}","a2":"{X}_L","a3":"{Z}"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")], ["a1l", fmt(R)], ["a2l", fmt(X)], ["a3l", fmt(Z)], ["a3g", fmt(Math.atan2(X, R) * 180 / Math.PI)], ["g1t", fmt(Math.atan2(X, R) * 180 / Math.PI)]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Z = \\sqrt{" + fmt(R) + "^2 + " + fmt(X) + "^2} = " + fmt(Z) + "\\,\\Omega$、$I = \\dfrac{" + fmt(V) + "}{" + fmt(Z) + "} = " + fmt(n) + "\\,\\mathrm{A}$", "$P = I^2R = " + fmt(n) + "^2 \\times " + fmt(R) + " = " + qv(ok, "W") + "$"], chk: {form: "u34s5p", p: {R: R, X: X, n: n}}};
  }
  throw new Error("u34s5p：条件に合う数字が見つからない");
}
function tbU34s5_Qq(r){
  var gcd = tbU34s5_gcd, ratio = tbU34s5_ratio, par = tbU34s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [3,4,5,6,8,9,12,15,16,20,24,30,40]);
    var X = pick(r, [3,4,5,6,8,9,12,15,16,20,24,30,40]);
    var n = pick(r, [2,3,4,5]);
    var Z = (Math.sqrt(R * R + X * X));
    var V = (n * Math.sqrt(R * R + X * X));
    var q = (n * n * X);
    var p = (n * n * R);
    if (!(R != X && Math.abs(Math.sqrt(R * R + X * X) - Math.round(Math.sqrt(R * R + X * X))) < 1e-9 && V <= 200)) continue;
    var _c = choices(r, [{t: "$" + fmt(q) + "\\,\\mathrm{var}$", v: fmt(q)}, {t: "$" + fmt(p) + "\\,\\mathrm{var}$", v: fmt(p), why: "$I^2R$ を出した。これは有効電力"}, {t: "$" + fmt(n * n * Z) + "\\,\\mathrm{var}$", v: fmt(n * n * Z), why: "$I^2Z$ を出した。これは皮相電力"}, {t: "$" + fmt(n * X) + "\\,\\mathrm{var}$", v: fmt(n * X), why: "$I$ を1回しかかけていない。$I^2X_L$"}]);
    return {form: "u34s5q", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイルを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。回路の無効電力はどれか。", fig: {kind: "u34s5zs", L: tbU34s5_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","vr":"{V}_R","vl":"{V}_L","a1":"{R}","a2":"{X}_L","a3":"{Z}"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")], ["a1l", fmt(R)], ["a2l", fmt(X)], ["a3l", fmt(Z)], ["a3g", fmt(Math.atan2(X, R) * 180 / Math.PI)], ["g1t", fmt(Math.atan2(X, R) * 180 / Math.PI)]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I = \\dfrac{" + fmt(V) + "}{" + fmt(Z) + "} = " + fmt(n) + "\\,\\mathrm{A}$", "$Q = I^2X_L = " + fmt(n) + "^2 \\times " + fmt(X) + " = " + fmt(q) + "\\,\\mathrm{var}$"], chk: {form: "u34s5q", p: {R: R, X: X, n: n}}};
  }
  throw new Error("u34s5q：条件に合う数字が見つからない");
}
// 34-6 並列回路の電力 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u34_s6.py から作った。手で直さない（データを直して作り直す）。）
function tbU34s6_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU34s6_ratio(a){ var g = a.reduce(function(x, y){ return tbU34s6_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU34s6_par(a, b){ return a * b / (a + b); }
function tbU34s6_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU34s6_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU34s6_Qp(r){
  var gcd = tbU34s6_gcd, ratio = tbU34s6_ratio, par = tbU34s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [12,24,30,48,60,100,120,200,240]);
    var R = pick(r, [2,3,4,5,6,8,10,12,15,20,24,30,40,50,60]);
    var X = pick(r, [2,3,4,5,6,8,10,12,15,20,24,30,40,50,60]);
    var k = pick(r, [1]);
    var nm = (k == 1 ? '容量性リアクタンス' : '誘導性リアクタンス');
    var el = (k == 1 ? 'コンデンサ' : 'コイル');
    var sb = (k == 1 ? 'C' : 'L');
    var IR = (V / R);
    var IX = (V / X);
    var fx = (k == 1 ? 'c' : 'l');
    if (!(R != X && Number.isInteger(V / R) && Number.isInteger(V / X))) continue;
    var ok = (V * V / R);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU34s6_three(ok, [{x: (V * V / X), why: String(el) + "の電流に $V$ をかけた。これは無効電力"}, {x: (V * (V / R + V / X)), why: "2つの電流を数字のまま足して $V$ をかけた"}, {x: (V * Math.sqrt(IR * IR + IX * IX)), why: "全体の電流に $V$ をかけた。これは皮相電力"}, {x: (V / R), why: "抵抗の電流のまま。$V$ をかける"}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    return {form: "u34s6p", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と" + String(nm) + " $" + fmt(X) + "\\,\\Omega$ の" + String(el) + "を並列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。回路の有効電力は何 W か。", fig: {kind: "u34s6rc", L: tbU34s6_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","ir":"{I}_R","ic":"{I}_C"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["c", "{X}_C=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_R = \\dfrac{" + fmt(V) + "}{" + fmt(R) + "} = " + fmt(IR) + "\\,\\mathrm{A}$", "$P = I_RV = " + fmt(IR) + " \\times " + fmt(V) + " = " + qv(ok, "W") + "$"], chk: {form: "u34s6p", p: {V: V, R: R, X: X, k: k}}};
  }
  throw new Error("u34s6p：条件に合う数字が見つからない");
}
function tbU34s6_Qq(r){
  var gcd = tbU34s6_gcd, ratio = tbU34s6_ratio, par = tbU34s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [12,24,30,48,60,100,120,200,240]);
    var R = pick(r, [2,3,4,5,6,8,10,12,15,20,24,30,40,50,60]);
    var X = pick(r, [2,3,4,5,6,8,10,12,15,20,24,30,40,50,60]);
    var k = pick(r, [2]);
    var nm = (k == 1 ? '容量性リアクタンス' : '誘導性リアクタンス');
    var el = (k == 1 ? 'コンデンサ' : 'コイル');
    var sb = (k == 1 ? 'C' : 'L');
    var IR = (V / R);
    var IX = (V / X);
    var fx = (k == 1 ? 'c' : 'l');
    var q = (V * V / X);
    var p = (V * V / R);
    var s = (V * (V / R + V / X));
    if (!(R != X && Number.isInteger(V / R) && Number.isInteger(V / X))) continue;
    var _c = choices(r, [{t: "$" + fmt(q) + "\\,\\mathrm{var}$", v: fmt(q)}, {t: "$" + fmt(p) + "\\,\\mathrm{var}$", v: fmt(p), why: "抵抗の電流に $V$ をかけた。これは有効電力"}, {t: "$" + fmt(s) + "\\,\\mathrm{var}$", v: fmt(s), why: "2つの電流を数字のまま足して $V$ をかけた"}, {t: "$" + fmt(IX) + "\\,\\mathrm{var}$", v: fmt(IX), why: String(el) + "の電流のまま。$V$ をかける"}]);
    return {form: "u34s6q", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と" + String(nm) + " $" + fmt(X) + "\\,\\Omega$ の" + String(el) + "を並列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。回路の無効電力の大きさはどれか。", fig: {kind: "u34s6rl", L: tbU34s6_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","ir":"{I}_R","ic":"{I}_C"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")], ["il", "{I}_L"], ["c", null], ["ic", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_" + String(sb) + " = \\dfrac{" + fmt(V) + "}{" + fmt(X) + "} = " + fmt(IX) + "\\,\\mathrm{A}$", "$Q = I_" + String(sb) + "V = " + fmt(IX) + " \\times " + fmt(V) + " = " + fmt(q) + "\\,\\mathrm{var}$"], chk: {form: "u34s6q", p: {V: V, R: R, X: X, k: k}}};
  }
  throw new Error("u34s6q：条件に合う数字が見つからない");
}
function tbU34s6_Qs(r){
  var gcd = tbU34s6_gcd, ratio = tbU34s6_ratio, par = tbU34s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [12,24,30,48,60,100,120,200,240]);
    var R = pick(r, [2,3,4,5,6,8,10,12,15,20,24,30,40,50,60]);
    var X = pick(r, [2,3,4,5,6,8,10,12,15,20,24,30,40,50,60]);
    var k = pick(r, [1]);
    var nm = (k == 1 ? '容量性リアクタンス' : '誘導性リアクタンス');
    var el = (k == 1 ? 'コンデンサ' : 'コイル');
    var sb = (k == 1 ? 'C' : 'L');
    var IR = (V / R);
    var IX = (V / X);
    var fx = (k == 1 ? 'c' : 'l');
    var I = (Math.sqrt((V / R) * (V / R) + (V / X) * (V / X)));
    var S = (V * Math.sqrt((V / R) * (V / R) + (V / X) * (V / X)));
    var s2 = (V * (V / R + V / X));
    var p = (V * V / R);
    if (!(R != X && Number.isInteger(V / R) && Number.isInteger(V / X) && Number.isInteger(Math.sqrt((V / R) * (V / R) + (V / X) * (V / X))))) continue;
    var _c = choices(r, [{t: "$" + fmt(S) + "\\,\\mathrm{V \\cdot A}$", v: fmt(S)}, {t: "$" + fmt(s2) + "\\,\\mathrm{V \\cdot A}$", v: fmt(s2), why: "2つの電流を数字のまま足した。ベクトルで足す"}, {t: "$" + fmt(p) + "\\,\\mathrm{V \\cdot A}$", v: fmt(p), why: "抵抗の電流に $V$ をかけた。これは有効電力"}, {t: "$" + fmt(I) + "\\,\\mathrm{V \\cdot A}$", v: fmt(I), why: "全体の電流のまま。$V$ をかける"}]);
    return {form: "u34s6s", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と" + String(nm) + " $" + fmt(X) + "\\,\\Omega$ の" + String(el) + "を並列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。回路の皮相電力はどれか。", fig: {kind: "u34s6rc", L: tbU34s6_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","ir":"{I}_R","ic":"{I}_C"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["c", "{X}_C=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I = \\sqrt{" + fmt(IR) + "^2 + " + fmt(IX) + "^2} = " + fmt(I) + "\\,\\mathrm{A}$", "$S = IV = " + fmt(I) + " \\times " + fmt(V) + " = " + fmt(S) + "\\,\\mathrm{V \\cdot A}$"], chk: {form: "u34s6s", p: {V: V, R: R, X: X, k: k}}};
  }
  throw new Error("u34s6s：条件に合う数字が見つからない");
}
var GEN = {
  // 34-1 3つの電力
  1: function(r, lv){ return pick(r, lv && {b: [tbU34s1_Qunit, tbU34s1_Qunit, tbU34s1_Qunit], c: [tbU34s1_Qdef, tbU34s1_Qdef, tbU34s1_Qdef], a: [tbU34s1_Qsum, tbU34s1_Qsum]}[lv] || [tbU34s1_Qunit, tbU34s1_Qunit, tbU34s1_Qunit, tbU34s1_Qdef, tbU34s1_Qdef, tbU34s1_Qdef, tbU34s1_Qsum, tbU34s1_Qsum])(r); },
  // 34-2 電力の式
  2: function(r, lv){ return pick(r, lv && {b: [tbU34s2_Qs, tbU34s2_Qs], c: [tbU34s2_Qp, tbU34s2_Qp, tbU34s2_Qp], a: [tbU34s2_Qq, tbU34s2_Qq, tbU34s2_Qq]}[lv] || [tbU34s2_Qs, tbU34s2_Qs, tbU34s2_Qp, tbU34s2_Qp, tbU34s2_Qp, tbU34s2_Qq, tbU34s2_Qq, tbU34s2_Qq])(r); },
  // 34-3 電力の三角形
  3: function(r, lv){ return pick(r, lv && {b: [tbU34s3_Qs, tbU34s3_Qs, tbU34s3_Qs], c: [tbU34s3_Qp, tbU34s3_Qp, tbU34s3_Qp], a: [tbU34s3_Qdir, tbU34s3_Qdir]}[lv] || [tbU34s3_Qs, tbU34s3_Qs, tbU34s3_Qs, tbU34s3_Qp, tbU34s3_Qp, tbU34s3_Qp, tbU34s3_Qdir, tbU34s3_Qdir])(r); },
  // 34-4 力率
  4: function(r, lv){ return pick(r, lv && {b: [tbU34s4_Qpf, tbU34s4_Qpf, tbU34s4_Qpf], c: [tbU34s4_Qp, tbU34s4_Qp], a: [tbU34s4_Qq, tbU34s4_Qq, tbU34s4_Qq]}[lv] || [tbU34s4_Qpf, tbU34s4_Qpf, tbU34s4_Qpf, tbU34s4_Qp, tbU34s4_Qp, tbU34s4_Qq, tbU34s4_Qq, tbU34s4_Qq])(r); },
  // 34-5 直列回路の電力
  5: function(r, lv){ return pick(r, lv && {b: [tbU34s5_Qs, tbU34s5_Qs], c: [tbU34s5_Qp, tbU34s5_Qp, tbU34s5_Qp], a: [tbU34s5_Qq, tbU34s5_Qq, tbU34s5_Qq]}[lv] || [tbU34s5_Qs, tbU34s5_Qs, tbU34s5_Qp, tbU34s5_Qp, tbU34s5_Qp, tbU34s5_Qq, tbU34s5_Qq, tbU34s5_Qq])(r); },
  // 34-6 並列回路の電力
  6: function(r, lv){ return pick(r, lv && {b: [tbU34s6_Qp, tbU34s6_Qp, tbU34s6_Qp], c: [tbU34s6_Qq, tbU34s6_Qq, tbU34s6_Qq], a: [tbU34s6_Qs, tbU34s6_Qs]}[lv] || [tbU34s6_Qp, tbU34s6_Qp, tbU34s6_Qp, tbU34s6_Qq, tbU34s6_Qq, tbU34s6_Qq, tbU34s6_Qs, tbU34s6_Qs])(r); }
};

return {kinds: KINDS, flowk: FLOWK, gen: GEN, data: {"slides":[{"id":"t34s1e","scene":"t34s1e","kind":"u34s1tri","lab":{"a1":"{P}","a1l":4,"a1g":0,"a2":"{Q}","a2o":"a1","a2l":3,"a2g":90,"a3":"{S}","a3l":5,"a3g":36.87},"viewbox":"86 88 828 684","band":{"want":"交流の3つの電力","ans":"有効電力 $P$［W］・無効電力 $Q$［var］・皮相電力 $S$［V·A］","full":"交流では電圧と電流に位相差が生じるので、電力は3つに分かれる。有効電力 P［W］は実際に仕事をする電力、無効電力 Q［var］は実際に仕事をしない電力、皮相電力 S［V·A］は P と Q のベクトルの和。"},"narr":{"start":{"co":1,"a1d":0,"a2d":0,"a3d":0},"steps":[{"cap":null,"eqp":null,"vid":[12,21],"sents":[{"text":"直流では、電圧と電流の向きがそろっていたので、$P = VI$ でした。","at":{"道筋":1.0,"式":1.0},"after":[],"route":1,"eq":[{"cont":false,"items":[["P = VI"]]}]},{"text":"交流では、コイルやコンデンサで電流が進んだり遅れたりして、電圧と電流に位相差が生じます。","at":{},"after":[]},{"text":"そのため、交流の電力は3つに分かれます。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"実際に仕事をする電力が、有効電力 $P$ です。単位は W です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"move":"a1","emph":["A1"],"eq":[{"cont":false,"items":[["P\\;[\\mathrm{W}]"]]}]},{"text":"実際に仕事をしない電力が、無効電力 $Q$ です。単位は var です。","at":{"動き":1.0,"強調":1.0,"式":1.0},"after":[],"move":"a2","emph":["A2"],"eq":[{"cont":false,"items":[["Q\\;[\\mathrm{var}]"]]}]},{"text":"有効電力と無効電力のベクトルの和が、皮相電力 $S$ です。単位は V·A です。","at":{"動き":1.0,"強調":1.0,"式":1.0},"after":[],"move":"a3","emph":["A3"],"eq":[{"cont":false,"items":[["S\\;[\\mathrm{V \\cdot A}]"]]}]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"皮相電力は、$P$ と $Q$ の単純な足し算ではありません。ベクトルで足します。","at":{"道筋":1.0,"答え":1.0,"強調":1.0},"after":[],"route":3,"ans":true,"emph":["A1","A2","A3"]}]}],"groups":{"O":["po","po1t0","po1t1"],"Ref":["pref"],"O1":["po1t0","po1t1"],"Dg1":["pdg1"],"A1":["pa1","pa1:h","pa1t0","pa1t1","pa1t2"],"A2":["pa2","pa2:h","pa2t0","pa2t1","pa2t2"],"A3":["pa3","pa3:h","pa3t0","pa3t1","pa3t2"],"A4":["pa4","pa4:h","pa4t0","pa4t1","pa4t2"],"A5":["pa5","pa5:h","pa5t0","pa5t1","pa5t2"],"A6":["pa6","pa6:h","pa6t0","pa6t1","pa6t2"],"A7":["pa7","pa7:h","pa7t0","pa7t1","pa7t2"],"A8":["pa8","pa8:h","pa8t0","pa8t1","pa8t2"],"A9":["pa9","pa9:h","pa9t0","pa9t1","pa9t2"],"G1":["pg1","pg1a","pg1a:h","pg1t0","pg1t1"],"G2":["pg2","pg2a","pg2a:h","pg2t0","pg2t1"],"G3":["pg3","pg3a","pg3a:h","pg3t0","pg3t1"],"Rot":["prA","prAh","prAh:h","prB","prBh","prBh:h","pradvt0","pradvt1","prlagt0","prlagt1"],"Pg1":["ppg1","ppg2"],"C1":["pc1a","pc1b","pc1xt0","pc1xt1","pc1yt0","pc1yt1"],"Ax":["pax","pax:h","pay","pay:h","paxrt0","paxrt1","paxit0","paxit1"],"Tx1":["ptx1","ptx1t0","ptx1t1"],"D0":["pd0","pd0t0","pd0t1"],"D90":["pd90","pd90t0","pd90t1"],"D180":["pd180","pd180t0","pd180t1"],"Dm90":["pdm90","pdm90t0","pdm90t1"],"S1":["ps1t0","ps1t1"],"S2":["ps2t0","ps2t1"],"S3":["ps3t0","ps3t1"],"C2":["pc2a","pc2b","pc2xt0","pc2xt1","pc2yt0","pc2yt1"],"Ty1":["pty1","pty1t0","pty1t1"]},"moves":{"a1":{"to":{"a1d":1},"dur":0.5},"a2":{"to":{"a2d":1},"dur":0.5},"a3":{"to":{"a3d":1},"dur":0.8}},"route":[]}},{"id":"t34s1x","scene":"t34s1x","kind":"u34s1tri","lab":{"a1":["{P}","{P}［W］"],"a1l":4,"a1g":0,"a2":["{Q}","{Q}［var］"],"a2o":"a1","a2l":3,"a2g":90,"a3":["{S}","{S}［V·A］"],"a3l":5,"a3g":36.87},"viewbox":"86 88 828 684","band":{"want":"3つの電力の単位","ans":"有効電力 W・無効電力 var・皮相電力 V·A"},"narr":{"start":{"co":1,"a1d":1,"a2d":1,"a3d":1,"a1v":0,"a2v":0,"a3v":0},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"求めるのは、3つの電力の単位の正しい組です。","at":{"強調":1.0},"after":[],"emph":["A1","A2","A3"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"実際に仕事をする有効電力は、直流と同じ W です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"p","emph":["A1"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"仕事をしない無効電力は、var です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":2,"move":"q","emph":["A2"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"ベクトルの和の皮相電力は、V·A です。","at":{"道筋":1.0,"動き":1.0,"答え":1.0,"強調":1.0},"after":[],"route":3,"move":"s","ans":true,"emph":["A3"]}]}],"groups":{"O":["po","po1t0","po1t1"],"Ref":["pref"],"O1":["po1t0","po1t1"],"Dg1":["pdg1"],"A1":["pa1","pa1:h","pa1t0","pa1t1","pa1t2"],"A2":["pa2","pa2:h","pa2t0","pa2t1","pa2t2"],"A3":["pa3","pa3:h","pa3t0","pa3t1","pa3t2"],"A4":["pa4","pa4:h","pa4t0","pa4t1","pa4t2"],"A5":["pa5","pa5:h","pa5t0","pa5t1","pa5t2"],"A6":["pa6","pa6:h","pa6t0","pa6t1","pa6t2"],"A7":["pa7","pa7:h","pa7t0","pa7t1","pa7t2"],"A8":["pa8","pa8:h","pa8t0","pa8t1","pa8t2"],"A9":["pa9","pa9:h","pa9t0","pa9t1","pa9t2"],"G1":["pg1","pg1a","pg1a:h","pg1t0","pg1t1"],"G2":["pg2","pg2a","pg2a:h","pg2t0","pg2t1"],"G3":["pg3","pg3a","pg3a:h","pg3t0","pg3t1"],"Rot":["prA","prAh","prAh:h","prB","prBh","prBh:h","pradvt0","pradvt1","prlagt0","prlagt1"],"Pg1":["ppg1","ppg2"],"C1":["pc1a","pc1b","pc1xt0","pc1xt1","pc1yt0","pc1yt1"],"Ax":["pax","pax:h","pay","pay:h","paxrt0","paxrt1","paxit0","paxit1"],"Tx1":["ptx1","ptx1t0","ptx1t1"],"D0":["pd0","pd0t0","pd0t1"],"D90":["pd90","pd90t0","pd90t1"],"D180":["pd180","pd180t0","pd180t1"],"Dm90":["pdm90","pdm90t0","pdm90t1"],"S1":["ps1t0","ps1t1"],"S2":["ps2t0","ps2t1"],"S3":["ps3t0","ps3t1"],"C2":["pc2a","pc2b","pc2xt0","pc2xt1","pc2yt0","pc2yt1"],"Ty1":["pty1","pty1t0","pty1t1"]},"moves":{"p":{"to":{"a1v":1},"dur":0.4},"q":{"to":{"a2v":1},"dur":0.4},"s":{"to":{"a3v":1},"dur":0.4}},"route":[]}},{"id":"t34s2e","scene":"t34s2e","kind":"u34s2vi","lab":{"ref":true,"a1":"{V}","a1dot":true,"a1l":10,"a1g":0,"a2":"{I}","a2dot":true,"a2l":8,"a2g":-36.87,"g1":"θ","g1f":0,"g1t":-36.87,"c1of":"a2","c1x":"{I}\\cos θ","c1y":"{I}\\sin θ"},"viewbox":"86 88 828 684","band":{"want":"3つの電力の式","ans":"$P = VI\\cos\\theta$、$Q = VI\\sin\\theta$、$S = VI$","full":"電圧を基準にして、電流を電圧の向きの成分 I cosθ と直角な成分 I sinθ に分ける。それぞれに V をかけて P = VI cosθ・Q = VI sinθ。皮相電力は S = VI。θ は電圧と電流の位相差。"},"narr":{"start":{"co":1,"a1d":1,"a2d":0,"g1d":0,"c1d":0},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"電圧 $\\dot{V}$ を基準にします。電流 $\\dot{I}$ は、位相差 $\\theta$ だけずれています。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"a2","emph":["A1","A2","G1"]},{"text":"電流を、電圧の向きの成分と、それに直角な成分に分けます。","at":{"動き":1.0,"強調":1.0,"式":1.0},"after":[],"move":"c1","emph":["C1"],"eq":[{"cont":false,"items":[["I\\cos\\theta","I\\sin\\theta"]]}]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"電圧の向きの成分に $V$ をかけたものが、有効電力です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["A1","C1"],"eq":[{"cont":false,"items":[["P = VI\\cos\\theta"]]}]},{"text":"直角な成分に $V$ をかけたものが、無効電力です。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["A1","C1"],"eq":[{"cont":false,"items":[["Q = VI\\sin\\theta"]]}]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"皮相電力は、電圧と電流の大きさをかけたものです。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":3,"emph":["A1","A2","C1"],"eq":[{"cont":false,"items":[["S = VI"]]}],"emphPre":["A1","A2"]},{"text":"$\\theta$ は、電圧と電流の位相差です。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["G1"]}]}],"groups":{"O":["po","po1t0","po1t1"],"Ref":["pref"],"O1":["po1t0","po1t1"],"Dg1":["pdg1"],"A1":["pa1","pa1:h","pa1t0","pa1t1","pa1t2"],"A2":["pa2","pa2:h","pa2t0","pa2t1","pa2t2"],"A3":["pa3","pa3:h","pa3t0","pa3t1","pa3t2"],"A4":["pa4","pa4:h","pa4t0","pa4t1","pa4t2"],"A5":["pa5","pa5:h","pa5t0","pa5t1","pa5t2"],"A6":["pa6","pa6:h","pa6t0","pa6t1","pa6t2"],"A7":["pa7","pa7:h","pa7t0","pa7t1","pa7t2"],"A8":["pa8","pa8:h","pa8t0","pa8t1","pa8t2"],"A9":["pa9","pa9:h","pa9t0","pa9t1","pa9t2"],"G1":["pg1","pg1a","pg1a:h","pg1t0","pg1t1"],"G2":["pg2","pg2a","pg2a:h","pg2t0","pg2t1"],"G3":["pg3","pg3a","pg3a:h","pg3t0","pg3t1"],"Rot":["prA","prAh","prAh:h","prB","prBh","prBh:h","pradvt0","pradvt1","prlagt0","prlagt1"],"Pg1":["ppg1","ppg2"],"C1":["pc1a","pc1b","pc1xt0","pc1xt1","pc1yt0","pc1yt1"],"Ax":["pax","pax:h","pay","pay:h","paxrt0","paxrt1","paxit0","paxit1"],"Tx1":["ptx1","ptx1t0","ptx1t1"],"D0":["pd0","pd0t0","pd0t1"],"D90":["pd90","pd90t0","pd90t1"],"D180":["pd180","pd180t0","pd180t1"],"Dm90":["pdm90","pdm90t0","pdm90t1"],"S1":["ps1t0","ps1t1"],"S2":["ps2t0","ps2t1"],"S3":["ps3t0","ps3t1"],"C2":["pc2a","pc2b","pc2xt0","pc2xt1","pc2yt0","pc2yt1"],"Ty1":["pty1","pty1t0","pty1t1"]},"moves":{"a2":{"to":{"a2d":1,"g1d":1},"dur":0.6},"c1":{"to":{"c1d":1},"dur":0.6}},"route":[]}},{"id":"t34s2x","scene":"t34s2x","kind":"u34s2vi","lab":{"ref":true,"a1":"{V}=100 V","a1dot":true,"a1l":10,"a1g":0,"a2":"{I}=5 A","a2dot":true,"a2l":8,"a2g":-36.87,"g1":"θ","g1f":0,"g1t":-36.87,"c1of":"a2","c1x":"","c1y":""},"viewbox":"86 88 828 684","band":{"want":"有効電力 $P$","known":"$V = 100\\,\\mathrm{V},\\;\\; I = 5\\,\\mathrm{A},\\;\\; \\cos\\theta = 0.8$","ans":"$P = 400\\,\\mathrm{W}$"},"narr":{"start":{"co":1,"a1d":1,"a2d":1,"g1d":1,"c1d":0},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"求めるのは、有効電力 $P$ です。","at":{"強調":1.0},"after":[],"emph":["A1","A2"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"電流のうち、電圧の向きの成分です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"move":"c1","emph":["C1"],"eq":[{"cont":false,"items":[["I\\cos\\theta = 5 \\times 0.8 = 4\\,\\mathrm{A}"]]}]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"電圧をかけます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["A1","C1"],"eq":[{"cont":false,"items":[["P = VI\\cos\\theta"],["= 100 \\times 5 \\times 0.8 = 400\\,\\mathrm{W}"]]}],"ans":true}]}],"groups":{"O":["po","po1t0","po1t1"],"Ref":["pref"],"O1":["po1t0","po1t1"],"Dg1":["pdg1"],"A1":["pa1","pa1:h","pa1t0","pa1t1","pa1t2"],"A2":["pa2","pa2:h","pa2t0","pa2t1","pa2t2"],"A3":["pa3","pa3:h","pa3t0","pa3t1","pa3t2"],"A4":["pa4","pa4:h","pa4t0","pa4t1","pa4t2"],"A5":["pa5","pa5:h","pa5t0","pa5t1","pa5t2"],"A6":["pa6","pa6:h","pa6t0","pa6t1","pa6t2"],"A7":["pa7","pa7:h","pa7t0","pa7t1","pa7t2"],"A8":["pa8","pa8:h","pa8t0","pa8t1","pa8t2"],"A9":["pa9","pa9:h","pa9t0","pa9t1","pa9t2"],"G1":["pg1","pg1a","pg1a:h","pg1t0","pg1t1"],"G2":["pg2","pg2a","pg2a:h","pg2t0","pg2t1"],"G3":["pg3","pg3a","pg3a:h","pg3t0","pg3t1"],"Rot":["prA","prAh","prAh:h","prB","prBh","prBh:h","pradvt0","pradvt1","prlagt0","prlagt1"],"Pg1":["ppg1","ppg2"],"C1":["pc1a","pc1b","pc1xt0","pc1xt1","pc1yt0","pc1yt1"],"Ax":["pax","pax:h","pay","pay:h","paxrt0","paxrt1","paxit0","paxit1"],"Tx1":["ptx1","ptx1t0","ptx1t1"],"D0":["pd0","pd0t0","pd0t1"],"D90":["pd90","pd90t0","pd90t1"],"D180":["pd180","pd180t0","pd180t1"],"Dm90":["pdm90","pdm90t0","pdm90t1"],"S1":["ps1t0","ps1t1"],"S2":["ps2t0","ps2t1"],"S3":["ps3t0","ps3t1"],"C2":["pc2a","pc2b","pc2xt0","pc2xt1","pc2yt0","pc2yt1"],"Ty1":["pty1","pty1t0","pty1t1"]},"moves":{"c1":{"to":{"c1d":1},"dur":0.6}},"route":[]}},{"id":"t34s3e","scene":"t34s3e","kind":"u34s3tri","lab":{"a1":"{P}","a1l":4,"a1g":0,"a2":["進み {Q}","遅れ {Q}"],"a2o":"a1","a2l":3,"a2g":90,"a3":"{S}","a3l":5,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87},"viewbox":"86 88 828 684","band":{"want":"3つの電力の関係","ans":"$S^2 = P^2 + Q^2$。進み無効電力は上向き、遅れ無効電力は下向き","full":"P を右向きの基準にし、Q を上か下にかくと、S が斜めの辺の直角三角形。S² = P² + Q²。電流が進みなら進み無効電力（上）、遅れなら遅れ無効電力（下）。コイルは遅れ、コンデンサは進みの無効電力。"},"narr":{"start":{"co":1,"a1d":0,"a2d":0,"a3d":0,"g1d":0,"a2f":0,"a2v":0},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"有効電力 $P$ を、右向きの基準にします。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"a1","emph":["A1"]},{"text":"無効電力 $Q$ は、それと直角で、上か下を向きます。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"a2","emph":["A2"]},{"text":"ベクトルの和が、皮相電力 $S$ です。直角三角形になります。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"a3","emph":["A1","A2","A3"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"直角三角形なので、三平方の定理が使えます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["A3","A1"],"eq":[{"cont":false,"items":[["S^2 = P^2 + Q^2"]]}],"emphPre":["A3"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"電圧を基準にして、電流が進んでいれば、進み無効電力です。上向きにかきます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":3,"emph":["A2"]},{"text":"電流が遅れていれば、遅れ無効電力です。下向きにかきます。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"f","emph":["A2","A3"]},{"text":"コイルは遅れ無効電力を、コンデンサは進み無効電力を消費します。有効電力は、抵抗で消費します。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["A1","A2"]}]}],"groups":{"O":["po","po1t0","po1t1"],"Ref":["pref"],"O1":["po1t0","po1t1"],"Dg1":["pdg1"],"A1":["pa1","pa1:h","pa1t0","pa1t1","pa1t2"],"A2":["pa2","pa2:h","pa2t0","pa2t1","pa2t2"],"A3":["pa3","pa3:h","pa3t0","pa3t1","pa3t2"],"A4":["pa4","pa4:h","pa4t0","pa4t1","pa4t2"],"A5":["pa5","pa5:h","pa5t0","pa5t1","pa5t2"],"A6":["pa6","pa6:h","pa6t0","pa6t1","pa6t2"],"A7":["pa7","pa7:h","pa7t0","pa7t1","pa7t2"],"A8":["pa8","pa8:h","pa8t0","pa8t1","pa8t2"],"A9":["pa9","pa9:h","pa9t0","pa9t1","pa9t2"],"G1":["pg1","pg1a","pg1a:h","pg1t0","pg1t1"],"G2":["pg2","pg2a","pg2a:h","pg2t0","pg2t1"],"G3":["pg3","pg3a","pg3a:h","pg3t0","pg3t1"],"Rot":["prA","prAh","prAh:h","prB","prBh","prBh:h","pradvt0","pradvt1","prlagt0","prlagt1"],"Pg1":["ppg1","ppg2"],"C1":["pc1a","pc1b","pc1xt0","pc1xt1","pc1yt0","pc1yt1"],"Ax":["pax","pax:h","pay","pay:h","paxrt0","paxrt1","paxit0","paxit1"],"Tx1":["ptx1","ptx1t0","ptx1t1"],"D0":["pd0","pd0t0","pd0t1"],"D90":["pd90","pd90t0","pd90t1"],"D180":["pd180","pd180t0","pd180t1"],"Dm90":["pdm90","pdm90t0","pdm90t1"],"S1":["ps1t0","ps1t1"],"S2":["ps2t0","ps2t1"],"S3":["ps3t0","ps3t1"],"C2":["pc2a","pc2b","pc2xt0","pc2xt1","pc2yt0","pc2yt1"],"Ty1":["pty1","pty1t0","pty1t1"]},"moves":{"a1":{"to":{"a1d":1},"dur":0.5},"a2":{"to":{"a2d":1},"dur":0.5},"a3":{"to":{"a3d":1,"g1d":1},"dur":0.8},"f":{"to":{"a2f":1,"a2v":1},"dur":0.8}},"route":[]}},{"id":"t34s3x","scene":"t34s3x","kind":"u34s3tri","lab":{"a1":"{P}=120 W","a1l":120,"a1g":0,"a2":"{Q}=160 var","a2o":"a1","a2l":160,"a2g":90,"a3":["{S}","{S}=200 V·A"],"a3l":200,"a3g":53.13,"g1":"θ","g1f":0,"g1t":53.13},"viewbox":"86 88 828 684","band":{"want":"皮相電力 $S$","known":"$P = 120\\,\\mathrm{W},\\;\\; Q = 160\\,\\mathrm{var}$","ans":"$S = 200\\,\\mathrm{V \\cdot A}$"},"narr":{"start":{"co":1,"a1d":1,"a2d":1,"a3d":1,"g1d":0,"a3v":0},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"求めるのは、皮相電力 $S$ です。","at":{"強調":1.0},"after":[],"emph":["A3"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"$P$ と $Q$ は直角なので、$S$ は直角三角形の斜めの辺です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["A1","A2","A3"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"三平方の定理です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え"],"route":2,"emph":["A3"],"eq":[{"cont":false,"items":[["S = \\sqrt{120^2 + 160^2}"],["= \\sqrt{40000} = 200\\,\\mathrm{V \\cdot A}"]]}],"move":"s","ans":true}]}],"groups":{"O":["po","po1t0","po1t1"],"Ref":["pref"],"O1":["po1t0","po1t1"],"Dg1":["pdg1"],"A1":["pa1","pa1:h","pa1t0","pa1t1","pa1t2"],"A2":["pa2","pa2:h","pa2t0","pa2t1","pa2t2"],"A3":["pa3","pa3:h","pa3t0","pa3t1","pa3t2"],"A4":["pa4","pa4:h","pa4t0","pa4t1","pa4t2"],"A5":["pa5","pa5:h","pa5t0","pa5t1","pa5t2"],"A6":["pa6","pa6:h","pa6t0","pa6t1","pa6t2"],"A7":["pa7","pa7:h","pa7t0","pa7t1","pa7t2"],"A8":["pa8","pa8:h","pa8t0","pa8t1","pa8t2"],"A9":["pa9","pa9:h","pa9t0","pa9t1","pa9t2"],"G1":["pg1","pg1a","pg1a:h","pg1t0","pg1t1"],"G2":["pg2","pg2a","pg2a:h","pg2t0","pg2t1"],"G3":["pg3","pg3a","pg3a:h","pg3t0","pg3t1"],"Rot":["prA","prAh","prAh:h","prB","prBh","prBh:h","pradvt0","pradvt1","prlagt0","prlagt1"],"Pg1":["ppg1","ppg2"],"C1":["pc1a","pc1b","pc1xt0","pc1xt1","pc1yt0","pc1yt1"],"Ax":["pax","pax:h","pay","pay:h","paxrt0","paxrt1","paxit0","paxit1"],"Tx1":["ptx1","ptx1t0","ptx1t1"],"D0":["pd0","pd0t0","pd0t1"],"D90":["pd90","pd90t0","pd90t1"],"D180":["pd180","pd180t0","pd180t1"],"Dm90":["pdm90","pdm90t0","pdm90t1"],"S1":["ps1t0","ps1t1"],"S2":["ps2t0","ps2t1"],"S3":["ps3t0","ps3t1"],"C2":["pc2a","pc2b","pc2xt0","pc2xt1","pc2yt0","pc2yt1"],"Ty1":["pty1","pty1t0","pty1t1"]},"moves":{"s":{"to":{"a3v":1},"dur":0.5}},"route":[]}},{"id":"t34s4e","scene":"t34s4e","kind":"u34s4tri","lab":{"a1":["{P}","\\cos θ"],"a1l":4,"a1g":0,"a2":["{Q}","\\sin θ"],"a2o":"a1","a2l":3,"a2g":90,"a3":["{S}","1"],"a3l":5,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87},"viewbox":"86 88 828 684","band":{"want":"力率と $\\sin\\theta$","ans":"力率 $\\cos\\theta = \\dfrac{P}{S}$、$\\sin\\theta = \\sqrt{1 - \\cos^2\\theta}$","full":"力率は cosθ = P/S。三角形から P = S cosθ、Q = S sinθ。sinθ は sin²θ + cos²θ = 1 から √(1 − cos²θ)。"},"narr":{"start":{"co":1,"g1d":0,"a1v":0,"a2v":0,"a3v":0},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"電力の三角形で、有効電力と皮相電力の比を、力率といいます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"move":"g","emph":["A1","A3","G1"],"eq":[{"cont":false,"items":[["\\cos\\theta = \\dfrac{P}{S}"]]}]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"皮相電力が先に分かっていれば、有効電力と無効電力が出せます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["A1","A2","A3"],"eq":[{"cont":false,"items":[["P = S\\cos\\theta","Q = S\\sin\\theta"]]}]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"3つの辺を $S$ で割ると、斜めの辺が 1 の直角三角形になります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":3,"move":"u","emph":["A1","A2","A3"]},{"text":"三平方の定理です。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["A1","A2"],"eq":[{"cont":false,"items":[["\\sin^2\\theta + \\cos^2\\theta = 1"],["\\sin\\theta = \\sqrt{1 - \\cos^2\\theta}"]]}]},{"text":"力率 $\\cos\\theta$ が分かれば、$\\sin\\theta$ も出せます。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["A1","A2","G1"]}]}],"groups":{"O":["po","po1t0","po1t1"],"Ref":["pref"],"O1":["po1t0","po1t1"],"Dg1":["pdg1"],"A1":["pa1","pa1:h","pa1t0","pa1t1","pa1t2"],"A2":["pa2","pa2:h","pa2t0","pa2t1","pa2t2"],"A3":["pa3","pa3:h","pa3t0","pa3t1","pa3t2"],"A4":["pa4","pa4:h","pa4t0","pa4t1","pa4t2"],"A5":["pa5","pa5:h","pa5t0","pa5t1","pa5t2"],"A6":["pa6","pa6:h","pa6t0","pa6t1","pa6t2"],"A7":["pa7","pa7:h","pa7t0","pa7t1","pa7t2"],"A8":["pa8","pa8:h","pa8t0","pa8t1","pa8t2"],"A9":["pa9","pa9:h","pa9t0","pa9t1","pa9t2"],"G1":["pg1","pg1a","pg1a:h","pg1t0","pg1t1"],"G2":["pg2","pg2a","pg2a:h","pg2t0","pg2t1"],"G3":["pg3","pg3a","pg3a:h","pg3t0","pg3t1"],"Rot":["prA","prAh","prAh:h","prB","prBh","prBh:h","pradvt0","pradvt1","prlagt0","prlagt1"],"Pg1":["ppg1","ppg2"],"C1":["pc1a","pc1b","pc1xt0","pc1xt1","pc1yt0","pc1yt1"],"Ax":["pax","pax:h","pay","pay:h","paxrt0","paxrt1","paxit0","paxit1"],"Tx1":["ptx1","ptx1t0","ptx1t1"],"D0":["pd0","pd0t0","pd0t1"],"D90":["pd90","pd90t0","pd90t1"],"D180":["pd180","pd180t0","pd180t1"],"Dm90":["pdm90","pdm90t0","pdm90t1"],"S1":["ps1t0","ps1t1"],"S2":["ps2t0","ps2t1"],"S3":["ps3t0","ps3t1"],"C2":["pc2a","pc2b","pc2xt0","pc2xt1","pc2yt0","pc2yt1"],"Ty1":["pty1","pty1t0","pty1t1"]},"moves":{"g":{"to":{"g1d":1},"dur":0.5},"u":{"to":{"a1v":1,"a2v":1,"a3v":1},"dur":0.8}},"route":[]}},{"id":"t34s4x","scene":"t34s4x","kind":"u34s4tri","lab":{"a1":"{P}","a1l":400,"a1g":0,"a2":["{Q}","{Q}=300 var"],"a2o":"a1","a2l":300,"a2g":90,"a3":"{S}=500 V·A","a3l":500,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87},"viewbox":"86 88 828 684","band":{"want":"無効電力 $Q$","known":"$S = 500\\,\\mathrm{V \\cdot A},\\;\\; \\cos\\theta = 0.8$","ans":"$Q = 300\\,\\mathrm{var}$"},"narr":{"start":{"co":1,"a1d":1,"a2d":1,"a3d":1,"g1d":1,"a2v":0},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"求めるのは、無効電力 $Q$ です。","at":{"強調":1.0},"after":[],"emph":["A2"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"$\\cos\\theta = 0.8$ から $\\sin\\theta$ を出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["G1"],"eq":[{"cont":false,"items":[["\\sin\\theta = \\sqrt{1 - 0.8^2}"],["= \\sqrt{0.36} = 0.6"]]}]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"皮相電力が分かっているので、$Q = S\\sin\\theta$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え"],"route":2,"emph":["A3","A2"],"eq":[{"cont":false,"items":[["Q = S\\sin\\theta"],["= 500 \\times 0.6 = 300\\,\\mathrm{var}"]]}],"move":"q","ans":true}]}],"groups":{"O":["po","po1t0","po1t1"],"Ref":["pref"],"O1":["po1t0","po1t1"],"Dg1":["pdg1"],"A1":["pa1","pa1:h","pa1t0","pa1t1","pa1t2"],"A2":["pa2","pa2:h","pa2t0","pa2t1","pa2t2"],"A3":["pa3","pa3:h","pa3t0","pa3t1","pa3t2"],"A4":["pa4","pa4:h","pa4t0","pa4t1","pa4t2"],"A5":["pa5","pa5:h","pa5t0","pa5t1","pa5t2"],"A6":["pa6","pa6:h","pa6t0","pa6t1","pa6t2"],"A7":["pa7","pa7:h","pa7t0","pa7t1","pa7t2"],"A8":["pa8","pa8:h","pa8t0","pa8t1","pa8t2"],"A9":["pa9","pa9:h","pa9t0","pa9t1","pa9t2"],"G1":["pg1","pg1a","pg1a:h","pg1t0","pg1t1"],"G2":["pg2","pg2a","pg2a:h","pg2t0","pg2t1"],"G3":["pg3","pg3a","pg3a:h","pg3t0","pg3t1"],"Rot":["prA","prAh","prAh:h","prB","prBh","prBh:h","pradvt0","pradvt1","prlagt0","prlagt1"],"Pg1":["ppg1","ppg2"],"C1":["pc1a","pc1b","pc1xt0","pc1xt1","pc1yt0","pc1yt1"],"Ax":["pax","pax:h","pay","pay:h","paxrt0","paxrt1","paxit0","paxit1"],"Tx1":["ptx1","ptx1t0","ptx1t1"],"D0":["pd0","pd0t0","pd0t1"],"D90":["pd90","pd90t0","pd90t1"],"D180":["pd180","pd180t0","pd180t1"],"Dm90":["pdm90","pdm90t0","pdm90t1"],"S1":["ps1t0","ps1t1"],"S2":["ps2t0","ps2t1"],"S3":["ps3t0","ps3t1"],"C2":["pc2a","pc2b","pc2xt0","pc2xt1","pc2yt0","pc2yt1"],"Ty1":["pty1","pty1t0","pty1t1"]},"moves":{"q":{"to":{"a2v":1},"dur":0.5}},"route":[]}},{"id":"t34s5e","scene":"t34s5e","kind":"u34s5zs","lab":{"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","vr":"{V}_R","vl":"{V}_L","a1":["{R}","{V}_R","{P}"],"a1l":3,"a1g":0,"a2":["{X}_L","{V}_L","{Q}"],"a2o":"a1","a2l":4,"a2g":90,"a3":["{Z}","{V}","{S}"],"a3l":5,"a3g":53.13,"g1":"θ","g1f":0,"g1t":53.13},"viewbox":"220 183 839 1193","band":{"want":"直列回路の3つの電力","ans":"$P = I^2R$、$Q = I^2X_L$、$S = I^2Z$","full":"電流 I を基準に、インピーダンスの三角形に I をかけると電圧の三角形、I² をかけると電力の三角形。θ はどれも同じ。P = I²R、Q = I²X_L、S = I²Z。遅れ無効電力は下向き。力率は P/S = V_R/V = R/Z。"},"narr":{"start":{"co":1,"a1v":0,"a2v":0,"a3v":0,"a2f":0},"steps":[{"cap":null,"eqp":null,"vid":[18,21],"sents":[{"text":"直列回路なので、電流 $I$ を基準にします。インピーダンスの三角形です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["I","A1","A2","A3"]},{"text":"3つの辺に $I$ をかけると、電圧の三角形になります。","at":{"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"move":"v","emph":["Vr","Vl","src","I","R","A2","A1","L"],"eq":[{"cont":false,"items":[["V_R = IR","V_L = IX_L"]]}],"emphPre":["Vr","Vl","src","I"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"もう一度 $I$ をかけて、$I^2$ をかけると、電力の三角形になります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"move":"p","emph":["A1","A2","A3","I","R","L"],"eq":[{"cont":false,"items":[["P = I^2R","Q = I^2X_L"]]}],"emphPre":["A1","A2","A3","I"]},{"text":"皮相電力も同じ形です。","at":{"式":1.0,"強調":1.0},"after":["強調"],"eq":[{"cont":false,"items":[["S = I^2Z"]]}],"emph":["A3","I"]},{"text":"コイルの無効電力は遅れなので、電力の三角形では下向きにかきます。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"f","emph":["A2"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"角 $\\theta$ は、どの三角形でも同じです。力率は、どの三角形からでも出せます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["G1","A1","R","A3","src","Vr"],"eq":[{"cont":false,"items":[["\\cos\\theta = \\dfrac{P}{S} = \\dfrac{V_R}{V} = \\dfrac{R}{Z}"]]}],"ans":true,"emphPre":["G1"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"Vr":["vrd:e","vrd:f","vrd:a","vrt0","vrt1"],"L":["l","lt0","lt1"],"Vl":["vld:e","vld:f","vld:a","vlt0","vlt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u34s5zsL","u34s5zsw1"],"zlo":["u34s5zsRw","u34s5zsw3"],"zmid":["u34s5zsw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"v":{"to":{"a1v":1,"a2v":1,"a3v":1},"dur":0.6},"p":{"to":{"a1v":2,"a2v":2,"a3v":2},"dur":0.6},"f":{"to":{"a2f":1},"dur":0.8}},"route":[]}},{"id":"t34s5x","scene":"t34s5x","kind":"u34s5zs","lab":{"src":"{V}=50 V","r":"{R}=6 Ω","l":"{X}_L=8 Ω","i":["{I}","{I}=5 A"],"vr":"{V}_R","vl":"{V}_L","a1":["{R}","{P}=150 W"],"a1l":6,"a1g":0,"a2":"{X}_L","a2o":"a1","a2l":8,"a2g":90,"a3":["{Z}","{Z}=10 Ω"],"a3l":10,"a3g":53.13,"g1":"θ","g1f":0,"g1t":53.13},"viewbox":"220 183 839 1193","band":{"want":"有効電力 $P$","known":"$V = 50\\,\\mathrm{V},\\;\\; R = 6\\,\\Omega,\\;\\; X_L = 8\\,\\Omega$","ans":"$P = 150\\,\\mathrm{W}$"},"narr":{"start":{"co":1,"iv":0,"a1v":0,"a3v":0},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"求めるのは、有効電力 $P$ です。","at":{"強調":1.0},"after":[],"emph":["R"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"三平方の定理です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き"],"route":1,"emph":["A1","A2","A3"],"eq":[{"cont":false,"items":[["Z = \\sqrt{6^2 + 8^2}"],["= 10\\,\\Omega"]]}],"move":"z"}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"交流のオームの法則です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き"],"route":2,"emph":["src","I","A3"],"eq":[{"cont":false,"items":[["I = \\dfrac{V}{Z}"],["= \\dfrac{50}{10} = 5\\,\\mathrm{A}"]]}],"move":"i"}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"有効電力は、抵抗で消費する電力です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":3,"emph":["A1","I","R"],"eq":[{"cont":false,"items":[["P = I^2R"],["= 5^2 \\times 6 = 150\\,\\mathrm{W}"]]}],"move":"p","ans":true,"emphPre":["I","R","A1"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"Vr":["vrd:e","vrd:f","vrd:a","vrt0","vrt1"],"L":["l","lt0","lt1"],"Vl":["vld:e","vld:f","vld:a","vlt0","vlt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u34s5zsL","u34s5zsw1"],"zlo":["u34s5zsRw","u34s5zsw3"],"zmid":["u34s5zsw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"z":{"to":{"a3v":1},"dur":0.5},"i":{"to":{"iv":1},"dur":0.5},"p":{"to":{"a1v":1},"dur":0.5}},"route":[]}},{"id":"t34s6e","scene":"t34s6e","kind":"u34s6rc","lab":{"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","ir":"{I}_R","ic":"{I}_C","ref":true,"a1":["{I}_R","{P}"],"a1l":3,"a1g":0,"a2":["{I}_C","{Q}"],"a2o":"a1","a2l":4,"a2g":90,"a3":["{I}","{S}"],"a3l":5,"a3g":53.13,"g1":"θ","g1f":0,"g1t":53.13},"viewbox":"402 340 828 1004","band":{"want":"並列回路の3つの電力","ans":"$P = I_RV$、$Q = I_CV$、$S = IV$","full":"並列回路では電圧 V を基準にする。電流の三角形に V をかけると電力の三角形。P = I_R V、Q = I_C V、S = IV。コンデンサは進み無効電力。力率は I_R/I でも出せる。"},"narr":{"start":{"co":1,"a1v":0,"a2v":0,"a3v":0},"steps":[{"cap":null,"eqp":null,"vid":[19,21],"sents":[{"text":"並列回路では、どの道にも同じ電圧 $V$ がかかるので、電圧を基準にします。電流の三角形です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["src","A1","A2","A3"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"3つの辺に $V$ をかけると、電力の三角形になります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"move":"p","emph":["A1","A2","A3","src","Ic","Ir"],"eq":[{"cont":false,"items":[["P = I_RV","Q = I_CV"]]}],"emphPre":["A1","A2","A3","src"]},{"text":"皮相電力は、全体の電流に $V$ をかけます。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["A3","I","src"],"eq":[{"cont":false,"items":[["S = IV"]]}]},{"text":"コンデンサの電流は進みなので、進み無効電力です。","at":{"強調":1.0},"after":[],"emph":["C","A2"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"力率は、電流の三角形からも出せます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["A1","A3","G1","I","Ir"],"eq":[{"cont":false,"items":[["\\cos\\theta = \\dfrac{I_R}{I}"]]}],"ans":true,"emphPre":["A1","A3","G1"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"Ir":["ira","ira:h","irt0","irt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"Ic":["ica","ica:h","ict0","ict1"],"zhi":["u34s6rcL","u34s6rcw3","u34s6rcw5","u34s6rcw7","u34s6rcw9"],"zlo":["u34s6rcw2","u34s6rcw4","u34s6rcw6","u34s6rcw8","u34s6rcw10"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"p":{"to":{"a1v":1,"a2v":1,"a3v":1},"dur":0.6}},"route":[]}},{"id":"t34s6x","scene":"t34s6x","kind":"u34s6rc","lab":{"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","ir":"{I}_R","ic":"{I}_C","ref":true,"a1":["{I}_R","{P}=360 W"],"a1l":3,"a1g":0,"a2":"{I}_C","a2o":"a1","a2l":4,"a2g":90,"a3":"{I}","a3l":5,"a3g":53.13,"g1":"θ","g1f":0,"g1t":53.13},"viewbox":"402 340 828 1004","band":{"want":"有効電力 $P$","known":"$V = 120\\,\\mathrm{V},\\;\\; R = 40\\,\\Omega,\\;\\; X_C = 30\\,\\Omega$","ans":"$P = 360\\,\\mathrm{W}$"},"narr":{"start":{"co":1,"irv":0,"icv":0,"a1v":0},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"求めるのは、有効電力 $P$ です。","at":{"強調":1.0},"after":[],"emph":["R"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"抵抗にも電源の電圧がかかります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き","強調"],"route":1,"emph":["src","R","Ir","A1"],"eq":[{"cont":false,"items":[["I_R = \\dfrac{120}{40} = 3\\,\\mathrm{A}"]]}],"move":"ir","emphPre":["src","R","Ir"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"有効電力は、抵抗の電流に $V$ をかけます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え"],"route":2,"emph":["Ir","A1","src"],"eq":[{"cont":false,"items":[["P = I_RV"],["= 3 \\times 120 = 360\\,\\mathrm{W}"]]}],"move":"p","ans":true},{"text":"コンデンサの電流 $4\\,\\mathrm{A}$ は、無効電力にだけ関わります。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"ic","emph":["Ic","A2"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"Ir":["ira","ira:h","irt0","irt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"Ic":["ica","ica:h","ict0","ict1"],"zhi":["u34s6rcL","u34s6rcw3","u34s6rcw5","u34s6rcw7","u34s6rcw9"],"zlo":["u34s6rcw2","u34s6rcw4","u34s6rcw6","u34s6rcw8","u34s6rcw10"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"ir":{"to":{"irv":1},"dur":0.5},"ic":{"to":{"icv":1},"dur":0.5},"p":{"to":{"a1v":1},"dur":0.5}},"route":[]}}],"secs":[{"ex":{"text":"交流の有効電力・無効電力・皮相電力の単位の組として、正しいものはどれか。","fig":{"kind":"u34s1tri","L":{"a1":"{P}","a1l":4,"a1g":0,"a2":"{Q}","a2o":"a1","a2l":3,"a2g":90,"a3":"{S}","a3l":5,"a3g":36.87},"P":{}},"ch":[{"t":"有効電力 var、無効電力 W、皮相電力 V·A","v":"qw","why":"実際に仕事をする有効電力は W"},{"t":"有効電力 W、無効電力 V·A、皮相電力 var","v":"ws","why":"仕事をしない無効電力は var、ベクトルの和の皮相電力は V·A"},{"t":"有効電力 V·A、無効電力 var、皮相電力 W","v":"sw","why":"W は有効電力、V·A は皮相電力"},{"t":"有効電力 W、無効電力 var、皮相電力 V·A","v":"ok","why":""}],"ans":3}},{"ex":{"text":"実効値 $100\\,\\mathrm{V}$ の交流電源に負荷をつなぐと、$5\\,\\mathrm{A}$ の電流が流れた。電圧と電流の位相差を $\\theta$ とすると、$\\cos\\theta = 0.8$ である。有効電力は何 W か。","fig":{"kind":"u34s2vi","L":{"ref":true,"a1":"{V}=100 V","a1dot":true,"a1l":10,"a1g":0,"a2":"{I}=5 A","a2dot":true,"a2l":8,"a2g":-36.87,"g1":"θ","g1f":0,"g1t":-36.87,"c1of":"a2","c1x":"{I}\\cos θ","c1y":"{I}\\sin θ"},"P":{}},"ch":[{"t":"$500\\,\\mathrm{W}$","v":500,"why":"これは皮相電力 $VI$。$\\cos\\theta$ をかける"},{"t":"$300\\,\\mathrm{W}$","v":300,"why":"$\\sin\\theta$ をかけた。これは無効電力の式"},{"t":"$400\\,\\mathrm{W}$","v":400,"why":""},{"t":"$625\\,\\mathrm{W}$","v":625,"why":"$\\cos\\theta$ で割った。かける"}],"ans":2}},{"ex":{"text":"ある交流の回路で、有効電力が $120\\,\\mathrm{W}$、無効電力が $160\\,\\mathrm{var}$ であった。皮相電力はどれか。","fig":{"kind":"u34s3tri","L":{"a1":"{P}=120 W","a1l":120,"a1g":0,"a2":"{Q}=160 var","a2o":"a1","a2l":160,"a2g":90,"a3":"{S}","a3l":200,"a3g":53.13,"g1":"θ","g1f":0,"g1t":53.13},"P":{}},"ch":[{"t":"$280\\,\\mathrm{V \\cdot A}$","v":280,"why":"数字のまま足した。ベクトルで足す"},{"t":"$200\\,\\mathrm{V \\cdot A}$","v":200,"why":""},{"t":"$40\\,\\mathrm{V \\cdot A}$","v":40,"why":"引いた。三平方の定理で足す"},{"t":"$40000\\,\\mathrm{V \\cdot A}$","v":40000,"why":"2 乗して足したまま。$\\sqrt{\\;\\;}$ をとる"}],"ans":1}},{"ex":{"text":"ある交流の回路で、皮相電力が $500\\,\\mathrm{V \\cdot A}$、力率が $0.8$ であった。無効電力はどれか。","fig":{"kind":"u34s4tri","L":{"a1":"{P}","a1l":400,"a1g":0,"a2":"{Q}","a2o":"a1","a2l":300,"a2g":90,"a3":"{S}=500 V·A","a3l":500,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87},"P":{}},"ch":[{"t":"$400\\,\\mathrm{var}$","v":400,"why":"力率をかけた。これは有効電力"},{"t":"$300\\,\\mathrm{var}$","v":300,"why":""},{"t":"$100\\,\\mathrm{var}$","v":100,"why":"$\\sin\\theta = 1 - \\cos\\theta$ ではない。$\\sqrt{1 - \\cos^2\\theta}$"},{"t":"$180\\,\\mathrm{var}$","v":180,"why":"$\\sqrt{\\;\\;}$ をとっていない。$1 - 0.64 = 0.36$ の $\\sqrt{\\;\\;}$ が $\\sin\\theta$"}],"ans":1}},{"ex":{"text":"図のように、$6\\,\\Omega$ の抵抗と誘導性リアクタンス $8\\,\\Omega$ のコイルを直列につなぎ、実効値 $50\\,\\mathrm{V}$ の交流電源につないだ。回路の有効電力は何 W か。","fig":{"kind":"u34s5zs","L":{"src":"{V}=50 V","r":"{R}=6 Ω","l":"{X}_L=8 Ω","i":"{I}","vr":"{V}_R","vl":"{V}_L","a1":"{R}","a1l":6,"a1g":0,"a2":"{X}_L","a2o":"a1","a2l":8,"a2g":90,"a3":"{Z}","a3l":10,"a3g":53.13,"g1":"θ","g1f":0,"g1t":53.13},"P":{}},"ch":[{"t":"$200\\,\\mathrm{W}$","v":200,"why":"$I^2X_L$ を出した。これは無効電力"},{"t":"$250\\,\\mathrm{W}$","v":250,"why":"$I^2Z$ を出した。これは皮相電力"},{"t":"$150\\,\\mathrm{W}$","v":150,"why":""},{"t":"$30\\,\\mathrm{W}$","v":30,"why":"$I$ を1回しかかけていない。$I^2R$"}],"ans":2}},{"ex":{"text":"図のように、$40\\,\\Omega$ の抵抗と容量性リアクタンス $30\\,\\Omega$ のコンデンサを並列につなぎ、実効値 $120\\,\\mathrm{V}$ の交流電源につないだ。回路の有効電力は何 W か。","fig":{"kind":"u34s6rc","L":{"src":"{V}=120 V","r":"{R}=40 Ω","c":"{X}_C=30 Ω","i":"{I}","ir":"{I}_R","ic":"{I}_C","ref":true,"a1":"{I}_R","a1l":3,"a1g":0,"a2":"{I}_C","a2o":"a1","a2l":4,"a2g":90,"a3":"{I}","a3l":5,"a3g":53.13,"g1":"θ","g1f":0,"g1t":53.13},"P":{}},"ch":[{"t":"$480\\,\\mathrm{W}$","v":480,"why":"コンデンサの電流に $V$ をかけた。これは無効電力"},{"t":"$600\\,\\mathrm{W}$","v":600,"why":"全体の電流に $V$ をかけた。これは皮相電力"},{"t":"$840\\,\\mathrm{W}$","v":840,"why":"2つの電流を数字のまま足して $V$ をかけた"},{"t":"$360\\,\\mathrm{W}$","v":360,"why":""}],"ans":3}}],"past":[]}};
});
