/* 単元32「交流の並列回路」（textbook/make_tb.py が作る。手で直さない） */
TB_REG(32, function(H){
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
// ---- 32-1 位相差から素子の値 の図（※ textbook/gen/make_section.py が textbook/gen/data/u32_s1.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U32S1K = {
  pz: {"vars":[],"items":[{"t":"w","id":"u32s1pzL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u32s1pzRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u32s1pzw1","pts":[[478,360],[615.33,360]],"vis":[],"dash":0},{"t":"w","id":"u32s1pzw2","pts":[[675.33,360],[847.67,360]],"vis":[],"dash":0},{"t":"w","id":"u32s1pzw3","pts":[[907.67,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[770,599.9,null],"f":"ac"},{"t":"r","k":"r","x":645.33,"y":360,"dir":"h","vis":[],"lab":[645.33,309.95,null]},{"t":"cap","k":"c","x":877.67,"y":360,"dir":"h","vis":[],"lab":[877.67,303.95,null],"fh":1,"f":"cap","F":62.2},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"f":"ln","id":"frmx1","pts":[[330.5,704],[1130.5,704],[1130.5,1364],[330.5,1364]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":530.5,"Oy":1034,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:P","L0:N",1,[]],["R","r","L0:P","L0:n1",1,[]],["R","c","L0:n1","L0:N",1,[]]]},
  pl: {"vars":[],"items":[{"t":"w","id":"u32s1plL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u32s1plRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u32s1plw1","pts":[[478,360],[615.33,360]],"vis":[],"dash":0},{"t":"w","id":"u32s1plw2","pts":[[675.33,360],[847.67,360]],"vis":[],"dash":0},{"t":"w","id":"u32s1plw3","pts":[[907.67,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[770,598.04,null],"f":"ac"},{"t":"r","k":"r","x":645.33,"y":360,"dir":"h","vis":[],"lab":[645.33,310.08,null]},{"t":"ind","k":"l","x":877.67,"y":360,"dir":"h","vis":[],"lab":[877.67,310.08,null],"f":"ind","cd":1},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"f":"ln","id":"frmx1","pts":[[330.5,704],[1130.5,704],[1130.5,1364],[330.5,1364]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":530.5,"Oy":1034,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:P","L0:N",1,[]],["R","r","L0:P","L0:n1",1,[]],["R","l","L0:n1","L0:N",0,[]]]}
};
function tbU32s1pz(d, p, L){ tbFig_Draw(d, p, L, U32S1K.pz); }
function tbU32s1pl(d, p, L){ tbFig_Draw(d, p, L, U32S1K.pl); }
// ---- 32-2 並列は電圧を基準 の図（※ textbook/gen/make_section.py が textbook/gen/data/u32_s2.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U32S2K = {
  pv: {"vars":[],"items":[{"t":"w","id":"u32s2pvL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u32s2pvw2","pts":[[478,580],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u32s2pvw3","pts":[[761.5,360],[1090.7,360]],"vis":[],"dash":0},{"t":"w","id":"u32s2pvw4","pts":[[761.5,580],[1090.7,580]],"vis":[],"dash":0},{"t":"w","id":"u32s2pvw5","pts":[[478,360],[478,458]],"vis":[],"dash":0},{"t":"w","id":"u32s2pvw6","pts":[[478,482],[478,580]],"vis":[],"dash":0},{"t":"w","id":"u32s2pvw7","pts":[[761.5,360],[761.5,440]],"vis":[],"dash":0},{"t":"w","id":"u32s2pvw8","pts":[[761.5,500],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u32s2pvw9","pts":[[1090.7,360],[1090.7,440]],"vis":[],"dash":0},{"t":"w","id":"u32s2pvw10","pts":[[1090.7,500],[1090.7,580]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[],"side":-1,"lab":[516.89,470,"start"],"f":"ac"},{"t":"r","k":"r","x":761.5,"y":470,"dir":"v","vis":[],"lab":[782.84,478,"start"]},{"t":"ind","k":"l","x":1090.7,"y":470,"dir":"v","vis":[],"lab":[1069.36,470,"end"],"f":"ind","cd":1},{"t":"d","id":"u32s2pvj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u32s2pvj7","x":761.5,"y":580,"vis":[]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[443.66,426.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"ir","x0":778.5,"y0":397.5,"x1":778.5,"y1":437.5,"lab":[795.84,417.5,"start"],"vis":[],"ax":"v","sd":1,"io":1},{"t":"i","k":"il","x0":1107.7,"y0":397.5,"x1":1107.7,"y1":437.5,"lab":[1125.05,417.5,"start"],"vis":[],"ax":"v","sd":1,"io":1},{"f":"ln","id":"frmx1","pts":[[345.5,672],[1145.5,672],[1145.5,1332],[345.5,1332]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":545.5,"Oy":1002,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:n1","L0:n4",1,[]],["R","r","L0:n1","L0:n4",1,[]],["R","l","L0:n1","L0:n4",0,[]]]}
};
function tbU32s2pv(d, p, L){ tbFig_Draw(d, p, L, U32S2K.pv); }
// ---- 32-3 RL 並列 の図（※ textbook/gen/make_section.py が textbook/gen/data/u32_s3.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U32S3K = {
  pv: {"vars":[],"items":[{"t":"w","id":"u32s3pvL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u32s3pvw2","pts":[[478,580],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u32s3pvw3","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u32s3pvw4","pts":[[761.5,580],[1045,580]],"vis":[],"dash":0},{"t":"w","id":"u32s3pvw5","pts":[[478,360],[478,458]],"vis":[],"dash":0},{"t":"w","id":"u32s3pvw6","pts":[[478,482],[478,580]],"vis":[],"dash":0},{"t":"w","id":"u32s3pvw7","pts":[[761.5,360],[761.5,440]],"vis":[],"dash":0},{"t":"w","id":"u32s3pvw8","pts":[[761.5,500],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u32s3pvw9","pts":[[1045,360],[1045,440]],"vis":[],"dash":0},{"t":"w","id":"u32s3pvw10","pts":[[1045,500],[1045,580]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[],"side":-1,"lab":[516.33,470,"start"],"f":"ac"},{"t":"r","k":"r","x":761.5,"y":470,"dir":"v","vis":[],"lab":[782.84,470,"start"]},{"t":"ind","k":"l","x":1045,"y":470,"dir":"v","vis":[],"lab":[1066.34,478,"start"],"f":"ind","cd":1},{"t":"d","id":"u32s3pvj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u32s3pvj7","x":761.5,"y":580,"vis":[]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[443.66,426.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"ir","x0":744.5,"y0":397.5,"x1":744.5,"y1":437.5,"lab":[727.16,417.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"il","x0":1062,"y0":397.5,"x1":1062,"y1":437.5,"lab":[1079.34,417.5,"start"],"vis":[],"ax":"v","sd":1,"io":1},{"f":"ln","id":"frmx1","pts":[[336.5,672],[1136.5,672],[1136.5,1332],[336.5,1332]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":536.5,"Oy":1002,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:n1","L0:n4",1,[]],["R","r","L0:n1","L0:n4",1,[]],["R","l","L0:n1","L0:n4",0,[]]]}
};
function tbU32s3pv(d, p, L){ tbFig_Draw(d, p, L, U32S3K.pv); }
// ---- 32-4 並列のインピーダンス の図（※ textbook/gen/make_section.py が textbook/gen/data/u32_s4.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U32S4K = {
  pz: {"vars":[],"items":[{"t":"w","id":"u32s4pzL","pts":[[478,360],[478,630],[752,630]],"vis":[],"dash":0},{"t":"w","id":"u32s4pzRw","pts":[[772,630],[1045,630],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u32s4pzw1","pts":[[528,280],[528,440]],"vis":[],"dash":0},{"t":"w","id":"u32s4pzw2","pts":[[995,280],[995,440]],"vis":[],"dash":0},{"t":"w","id":"u32s4pzw3","pts":[[528,280],[731.5,280]],"vis":[],"dash":0},{"t":"w","id":"u32s4pzw4","pts":[[791.5,280],[995,280]],"vis":[],"dash":0},{"t":"w","id":"u32s4pzw5","pts":[[528,440],[731.5,440]],"vis":[],"dash":0},{"t":"w","id":"u32s4pzw6","pts":[[791.5,440],[995,440]],"vis":[],"dash":0},{"t":"w","id":"u32s4pzw7","pts":[[478,360],[528,360]],"vis":[],"dash":0},{"t":"w","id":"u32s4pzw8","pts":[[995,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":630,"xm":772,"ym":630,"vis":[],"side":1,"loop":1,"lab":[762,678.29,null],"f":"ac"},{"t":"r","k":"r","x":761.5,"y":280,"dir":"h","vis":[],"lab":[761.5,314.4,null]},{"t":"ind","k":"l","x":761.5,"y":440,"dir":"h","vis":[],"lab":[761.5,405.6,null],"f":"ind","cd":1},{"t":"d","id":"u32s4pzj111","x":528,"y":360,"vis":[]},{"t":"d","id":"u32s4pzj212","x":995,"y":360,"vis":[]},{"t":"dim","k":"az","x1":528,"y1":452,"x2":995,"y2":452,"ya":522,"yt":532,"ly":548,"vis":[]},{"t":"i","k":"ir","x0":684,"y0":263,"x1":724,"y1":263,"lab":[704,229.5,null],"vis":[],"ax":"h","iside":"up","io":1},{"t":"i","k":"il","x0":684,"y0":457,"x1":724,"y1":457,"lab":[704,490.5,null],"vis":[],"ax":"h","iside":"down","io":1},{"t":"i","k":"i","x0":461,"y0":570,"x1":461,"y1":530,"lab":[444.89,550,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","P","N",1,[]],["R","r","P","N",1,[]],["R","l","P","N",0,[]]]}
};
function tbU32s4pz(d, p, L){ tbFig_Draw(d, p, L, U32S4K.pz); }
// ---- 32-5 RC 並列 の図（※ textbook/gen/make_section.py が textbook/gen/data/u32_s5.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U32S5K = {
  pv: {"vars":[],"items":[{"t":"w","id":"u32s5pvL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u32s5pvw2","pts":[[478,580],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u32s5pvw3","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u32s5pvw4","pts":[[761.5,580],[1045,580]],"vis":[],"dash":0},{"t":"w","id":"u32s5pvw5","pts":[[478,360],[478,458]],"vis":[],"dash":0},{"t":"w","id":"u32s5pvw6","pts":[[478,482],[478,580]],"vis":[],"dash":0},{"t":"w","id":"u32s5pvw7","pts":[[761.5,360],[761.5,440]],"vis":[],"dash":0},{"t":"w","id":"u32s5pvw8","pts":[[761.5,500],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u32s5pvw9","pts":[[1045,360],[1045,440]],"vis":[],"dash":0},{"t":"w","id":"u32s5pvw10","pts":[[1045,500],[1045,580]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[],"side":-1,"lab":[516.34,470,"start"],"f":"ac"},{"t":"r","k":"r","x":761.5,"y":470,"dir":"v","vis":[],"lab":[782.84,470,"start"]},{"t":"cap","k":"c","x":1045,"y":470,"dir":"v","vis":[],"lab":[1072.34,478,"start"],"fh":1,"f":"cap","F":55.7},{"t":"d","id":"u32s5pvj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u32s5pvj7","x":761.5,"y":580,"vis":[]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[443.66,426.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"ir","x0":744.5,"y0":397.5,"x1":744.5,"y1":437.5,"lab":[727.16,417.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"ic","x0":1062,"y0":397.5,"x1":1062,"y1":437.5,"lab":[1079.34,417.5,"start"],"vis":[],"ax":"v","sd":1,"io":1},{"f":"ln","id":"frmx1","pts":[[341.5,672],[1141.5,672],[1141.5,1332],[341.5,1332]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":541.5,"Oy":1002,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:n1","L0:n4",1,[]],["R","r","L0:n1","L0:n4",1,[]],["R","c","L0:n1","L0:n4",1,[]]]}
};
function tbU32s5pv(d, p, L){ tbFig_Draw(d, p, L, U32S5K.pv); }
// ---- 32-6 RLC 並列 の図（※ textbook/gen/make_section.py が textbook/gen/data/u32_s6.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U32S6K = {
  pv: {"vars":[],"items":[{"t":"w","id":"u32s6pvL","pts":[[478,360],[822.25,360]],"vis":[],"dash":0},{"t":"w","id":"u32s6pvw2","pts":[[478,580],[822.25,580]],"vis":[],"dash":0},{"t":"w","id":"u32s6pvw3","pts":[[822.25,360],[1153.76,360]],"vis":[],"dash":0},{"t":"w","id":"u32s6pvw4","pts":[[822.25,580],[1153.76,580]],"vis":[],"dash":0},{"t":"w","id":"u32s6pvw5","pts":[[1153.76,360],[1498.16,360]],"vis":[],"dash":0},{"t":"w","id":"u32s6pvw6","pts":[[1153.76,580],[1498.16,580]],"vis":[],"dash":0},{"t":"w","id":"u32s6pvw7","pts":[[478,360],[478,458]],"vis":[],"dash":0},{"t":"w","id":"u32s6pvw8","pts":[[478,482],[478,580]],"vis":[],"dash":0},{"t":"w","id":"u32s6pvw9","pts":[[822.25,360],[822.25,440]],"vis":[],"dash":0},{"t":"w","id":"u32s6pvw10","pts":[[822.25,500],[822.25,580]],"vis":[],"dash":0},{"t":"w","id":"u32s6pvw11","pts":[[1153.76,360],[1153.76,440]],"vis":[],"dash":0},{"t":"w","id":"u32s6pvw12","pts":[[1153.76,500],[1153.76,580]],"vis":[],"dash":0},{"t":"w","id":"u32s6pvw13","pts":[[1498.16,360],[1498.16,440]],"vis":[],"dash":0},{"t":"w","id":"u32s6pvw14","pts":[[1498.16,500],[1498.16,580]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[],"side":-1,"lab":[517.91,470,"start"],"f":"ac"},{"t":"r","k":"r","x":822.25,"y":470,"dir":"v","vis":[],"lab":[844.17,470,"start"]},{"t":"ind","k":"l","x":1153.76,"y":470,"dir":"v","vis":[],"lab":[1175.69,496,"start"],"f":"ind","cd":1},{"t":"cap","k":"c","x":1498.16,"y":470,"dir":"v","vis":[],"lab":[1470.24,470,"end"],"fh":1,"f":"cap","F":65.3},{"t":"d","id":"u32s6pvj4","x":822.25,"y":360,"vis":[]},{"t":"d","id":"u32s6pvj7","x":822.25,"y":580,"vis":[]},{"t":"d","id":"u32s6pvj8","x":1153.76,"y":360,"vis":[]},{"t":"d","id":"u32s6pvj11","x":1153.76,"y":580,"vis":[]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[445,426.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"ir","x0":805.25,"y0":397.5,"x1":805.25,"y1":437.5,"lab":[789.25,417.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"il","x0":1170.76,"y0":397.5,"x1":1170.76,"y1":437.5,"lab":[1186.76,417.5,"start"],"vis":[],"ax":"v","sd":1,"io":1},{"t":"i","k":"ic","x0":1515.16,"y0":397.5,"x1":1515.16,"y1":437.5,"lab":[1531.16,417.5,"start"],"vis":[],"ax":"v","sd":1,"io":1},{"f":"ln","id":"frmx1","pts":[[596.5,672],[1396.5,672],[1396.5,1332],[596.5,1332]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":796.5,"Oy":1002,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:n1","L0:n5",1,[]],["R","r","L0:n1","L0:n5",1,[]],["R","l","L0:n1","L0:n5",0,[]],["R","c","L0:n1","L0:n5",1,[]]]}
};
function tbU32s6pv(d, p, L){ tbFig_Draw(d, p, L, U32S6K.pv); }
var KINDS = {u32s1pz: tbU32s1pz, u32s1pl: tbU32s1pl, u32s2pv: tbU32s2pv, u32s3pv: tbU32s3pv, u32s4pz: tbU32s4pz, u32s5pv: tbU32s5pv, u32s6pv: tbU32s6pv};
// 電流の点の通り道（＋極から出る向き）。点の間隔＝base / I（I＝その道の電流の比）
var FLOWK = {
  // 32-1 の図は電流が流れないので載せない,
  // 32-2 の図は電流が流れないので載せない,
  // 32-3 の図は電流が流れないので載せない,
  // 32-4 の図は電流が流れないので載せない,
  // 32-5 の図は電流が流れないので載せない,
  // 32-6 の図は電流が流れないので載せない
};

// 32-1 位相差から素子の値 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u32_s1.py から作った。手で直さない（データを直して作り直す）。）
function tbU32s1_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU32s1_ratio(a){ var g = a.reduce(function(x, y){ return tbU32s1_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU32s1_par(a, b){ return a * b / (a + b); }
function tbU32s1_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU32s1_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU32s1_Qzc(r){
  var gcd = tbU32s1_gcd, ratio = tbU32s1_ratio, par = tbU32s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var g = pick(r, [30,60]);
    var d = pick(r, [1]);
    var dz = (d > 0 ? '右下' : '右上');
    var iz = (d > 0 ? '右上' : '右下');
    var vz = (d > 0 ? 'down' : 'up');
    var vi = (d > 0 ? 'up' : 'down');
    var w = (d > 0 ? '進んで' : '遅れて');
    var el = (d > 0 ? 'コンデンサ' : 'コイル');
    var og = (90 - g);
    var _c = choices(r, [{t: String(dz) + "向き（実数の軸から " + fmt(g) + "°）", v: String(vz) + ":" + fmt(g)}, {t: String(iz) + "向き（実数の軸から " + fmt(g) + "°）", v: String(vi) + ":" + fmt(g), why: "電流と同じ向きではない。実数の軸で折り返した向き"}, {t: String(dz) + "向き（実数の軸から " + fmt(og) + "°）", v: String(vz) + ":" + fmt(og), why: "角度は電流の位相差と同じ"}, {t: "右向き", v: "r:0", why: String(el) + "があるので、虚数の成分がある"}]);
    return {form: "u32s1zc", text: "抵抗と" + String(el) + "の直列回路で、電流は電源電圧より " + fmt(g) + "° " + String(w) + "いた。電源電圧を基準にした時、インピーダンスのベクトル $\\dot{Z}$ の向きはどれか。", fig: {kind: "u32s1pz", L: tbU32s1_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}"}, [["r", "{R}"], ["c", "{X}"], ["src", "{V}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dot{Z} = \\dfrac{V}{\\dot{I}}$ は、電流のベクトルを実数の軸で折り返した向き（線対称）", String(dz) + "向き（実数の軸から " + fmt(g) + "°）"], chk: {form: "u32s1zc", p: {g: g, d: d}}};
  }
  throw new Error("u32s1zc：条件に合う数字が見つからない");
}
function tbU32s1_Qzl(r){
  var gcd = tbU32s1_gcd, ratio = tbU32s1_ratio, par = tbU32s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var g = pick(r, [30,60]);
    var d = pick(r, [-1]);
    var dz = (d > 0 ? '右下' : '右上');
    var iz = (d > 0 ? '右上' : '右下');
    var vz = (d > 0 ? 'down' : 'up');
    var vi = (d > 0 ? 'up' : 'down');
    var w = (d > 0 ? '進んで' : '遅れて');
    var el = (d > 0 ? 'コンデンサ' : 'コイル');
    var og = (90 - g);
    var _c = choices(r, [{t: String(dz) + "向き（実数の軸から " + fmt(g) + "°）", v: String(vz) + ":" + fmt(g)}, {t: String(iz) + "向き（実数の軸から " + fmt(g) + "°）", v: String(vi) + ":" + fmt(g), why: "電流と同じ向きではない。実数の軸で折り返した向き"}, {t: String(dz) + "向き（実数の軸から " + fmt(og) + "°）", v: String(vz) + ":" + fmt(og), why: "角度は電流の位相差と同じ"}, {t: "右向き", v: "r:0", why: String(el) + "があるので、虚数の成分がある"}]);
    return {form: "u32s1zl", text: "抵抗と" + String(el) + "の直列回路で、電流は電源電圧より " + fmt(g) + "° " + String(w) + "いた。電源電圧を基準にした時、インピーダンスのベクトル $\\dot{Z}$ の向きはどれか。", fig: {kind: "u32s1pl", L: tbU32s1_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}"}, [["r", "{R}"], ["l", "{X}"], ["src", "{V}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dot{Z} = \\dfrac{V}{\\dot{I}}$ は、電流のベクトルを実数の軸で折り返した向き（線対称）", String(dz) + "向き（実数の軸から " + fmt(g) + "°）"], chk: {form: "u32s1zl", p: {g: g, d: d}}};
  }
  throw new Error("u32s1zl：条件に合う数字が見つからない");
}
function tbU32s1_Qxc(r){
  var gcd = tbU32s1_gcd, ratio = tbU32s1_ratio, par = tbU32s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [6,9,12,15,18,24,30,36,45,60]);
    var t = pick(r, [0,1]);
    var d = pick(r, [1]);
    var A = (t == 0 ? R : R / 3);
    var B = (t == 0 ? R / 3 : R);
    var Zc = (t == 0 ? 2 * R : 2 * R / 3);
    var Zs = (t == 0 ? '' : '\\sqrt{3}');
    var va = (t == 0 ? 3 * R * R : R * R / 3);
    var vb = (t == 0 ? R * R / 3 : 3 * R * R);
    var vz = (t == 0 ? 4 * R * R : 4 * R * R / 3);
    var P = (t == 0 ? '\\dfrac{\\pi}{3}' : '\\dfrac{\\pi}{6}');
    var el = (d > 0 ? 'コンデンサ' : 'コイル');
    var xn = (d > 0 ? '容量性' : '誘導性');
    var w = (d > 0 ? '進んで' : '遅れて');
    var dg = (t == 0 ? 60 : 30);
    var od = (t == 0 ? 30 : 60);
    var _c = choices(r, [{t: "$" + fmt(A) + "\\sqrt{3}\\,\\Omega$", v: "s" + fmt(va)}, {t: "$" + fmt(B) + "\\sqrt{3}\\,\\Omega$", v: "s" + fmt(vb), why: fmt(od) + "° の時の比。" + fmt(dg) + "° の向かいの辺を出す"}, {t: "$" + fmt(Zc) + String(Zs) + "\\,\\Omega$", v: "s" + fmt(vz), why: "斜めの辺（インピーダンスの大きさ）を答えた"}, {t: "$" + fmt(R) + "\\,\\Omega$", v: "s" + fmt(R * R), why: "45° の時の値"}]);
    return {form: "u32s1xc", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と" + String(el) + "を直列につなぎ、交流電源につないだ。電流は電源電圧より $" + String(P) + "$ " + String(w) + "いた。" + String(el) + "の" + String(xn) + "リアクタンスは何 Ω か。", fig: {kind: "u32s1pz", L: tbU32s1_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}"}, [["r", "{R}=" + qf(R, "O")], ["c", "{X}"], ["src", "{V}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dot{Z}$ は電流と実数の軸で線対称なので、$\\dot{Z}$ と実数の軸の角度も " + fmt(dg) + "°。1 : √3 : 2 の三角形", "$X = " + fmt(A) + "\\sqrt{3}\\,\\Omega$"], chk: {form: "u32s1xc", p: {R: R, t: t}}};
  }
  throw new Error("u32s1xc：条件に合う数字が見つからない");
}
function tbU32s1_Qxl(r){
  var gcd = tbU32s1_gcd, ratio = tbU32s1_ratio, par = tbU32s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [6,9,12,15,18,24,30,36,45,60]);
    var t = pick(r, [0,1]);
    var d = pick(r, [-1]);
    var A = (t == 0 ? R : R / 3);
    var B = (t == 0 ? R / 3 : R);
    var Zc = (t == 0 ? 2 * R : 2 * R / 3);
    var Zs = (t == 0 ? '' : '\\sqrt{3}');
    var va = (t == 0 ? 3 * R * R : R * R / 3);
    var vb = (t == 0 ? R * R / 3 : 3 * R * R);
    var vz = (t == 0 ? 4 * R * R : 4 * R * R / 3);
    var P = (t == 0 ? '\\dfrac{\\pi}{3}' : '\\dfrac{\\pi}{6}');
    var el = (d > 0 ? 'コンデンサ' : 'コイル');
    var xn = (d > 0 ? '容量性' : '誘導性');
    var w = (d > 0 ? '進んで' : '遅れて');
    var dg = (t == 0 ? 60 : 30);
    var od = (t == 0 ? 30 : 60);
    var _c = choices(r, [{t: "$" + fmt(A) + "\\sqrt{3}\\,\\Omega$", v: "s" + fmt(va)}, {t: "$" + fmt(B) + "\\sqrt{3}\\,\\Omega$", v: "s" + fmt(vb), why: fmt(od) + "° の時の比。" + fmt(dg) + "° の向かいの辺を出す"}, {t: "$" + fmt(Zc) + String(Zs) + "\\,\\Omega$", v: "s" + fmt(vz), why: "斜めの辺（インピーダンスの大きさ）を答えた"}, {t: "$" + fmt(R) + "\\,\\Omega$", v: "s" + fmt(R * R), why: "45° の時の値"}]);
    return {form: "u32s1xl", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と" + String(el) + "を直列につなぎ、交流電源につないだ。電流は電源電圧より $" + String(P) + "$ " + String(w) + "いた。" + String(el) + "の" + String(xn) + "リアクタンスは何 Ω か。", fig: {kind: "u32s1pl", L: tbU32s1_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}"}, [["r", "{R}=" + qf(R, "O")], ["l", "{X}"], ["src", "{V}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dot{Z}$ は電流と実数の軸で線対称なので、$\\dot{Z}$ と実数の軸の角度も " + fmt(dg) + "°。1 : √3 : 2 の三角形", "$X = " + fmt(A) + "\\sqrt{3}\\,\\Omega$"], chk: {form: "u32s1xl", p: {R: R, t: t}}};
  }
  throw new Error("u32s1xl：条件に合う数字が見つからない");
}
function tbU32s1_Qc(r){
  var gcd = tbU32s1_gcd, ratio = tbU32s1_ratio, par = tbU32s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var w = pick(r, [100,200,250,500,1000,2000]);
    var R = pick(r, [5,10,20,25,40,50,100]);
    var Cu = (1000000 / (w * R));
    var Cw = (R * 1000000 / w);
    var Cm = (1000 / (w * R));
    var Cx = (w * R);
    if (!(nice(Cu) && Cu >= 1 && nice(Cw) && nice(Cm) && distinct([Cu, Cw, Cm, Cx]))) continue;
    var _c = choices(r, [{t: "$" + fmt(Cu) + "\\,\\mu\\mathrm{F}$", v: "c" + fmt(Cu)}, {t: "$" + fmt(Cw) + "\\,\\mu\\mathrm{F}$", v: "c" + fmt(Cw), why: "$X_C = \\dfrac{1}{\\omega C}$ なので $C = \\dfrac{1}{\\omega X_C}$"}, {t: "$" + fmt(Cm) + "\\,\\mu\\mathrm{F}$", v: "c" + fmt(Cm), why: "マイクロは $10^{-6}$"}, {t: "$" + fmt(Cx) + "\\,\\mu\\mathrm{F}$", v: "c" + fmt(Cx), why: "$\\omega X_C$ の逆数をとっていない"}]);
    return {form: "u32s1c", text: "$" + fmt(R) + "\\,\\Omega$ の抵抗とコンデンサを直列につなぎ、角速度 $\\omega = " + fmt(w) + "\\,\\mathrm{rad/s}$ の交流電源につないだ。電流は電源電圧より $\\dfrac{\\pi}{4}$ 進んでいた。コンデンサの静電容量は何 μF か。", fig: {kind: "u32s1pz", L: tbU32s1_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}"}, [["r", "{R}=" + qf(R, "O")], ["c", "{C}"], ["src", "{V}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["45° の直角三角形なので $X_C = R = " + fmt(R) + "\\,\\Omega$", "$C = \\dfrac{1}{\\omega X_C} = \\dfrac{1}{" + fmt(w) + " \\times " + fmt(R) + "} = " + fmt(Cu) + " \\times 10^{-6}\\,\\mathrm{F} = " + fmt(Cu) + "\\,\\mu\\mathrm{F}$"], chk: {form: "u32s1c", p: {w: w, R: R}}};
  }
  throw new Error("u32s1c：条件に合う数字が見つからない");
}
// 32-2 並列は電圧を基準 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u32_s2.py から作った。手で直さない（データを直して作り直す）。）
function tbU32s2_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU32s2_ratio(a){ var g = a.reduce(function(x, y){ return tbU32s2_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU32s2_par(a, b){ return a * b / (a + b); }
function tbU32s2_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU32s2_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU32s2_Qwhy(r){
  var gcd = tbU32s2_gcd, ratio = tbU32s2_ratio, par = tbU32s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var _c = choices(r, [{t: "電圧がどの道にも同じだけかかるから", v: "own"}, {t: "電流がどの道にも同じだけ流れるから", v: "i", why: "同じ電流が流れるのは直列回路。並列は電流が分かれる"}, {t: "電圧はいつも 0 だから", v: "z", why: "電圧は 0 ではない"}, {t: "電流は足せないから", v: "n", why: "電流はベクトルで足せる"}]);
    return {form: "u32s2why", text: "交流の並列回路で、電圧を基準ベクトルにするのはなぜか。", fig: {kind: "u32s2pv", L: tbU32s2_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","ir":"{I}_R","il":"{I}_L"}, [["src", "{V}"], ["r", "{R}"], ["l", "{X}_L"], ["i", "{I}"], ["ir", "{I}_R"], ["il", "{I}_L"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["並列回路は、どの道にも同じ電圧がかかる", "電圧を基準にすると計算が楽"], chk: {form: "u32s2why", p: {}}};
  }
  throw new Error("u32s2why：条件に合う数字が見つからない");
}
function tbU32s2_Qi(r){
  var gcd = tbU32s2_gcd, ratio = tbU32s2_ratio, par = tbU32s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [3,4,5,6,7,8,9,10,12,15,16,18,20,21,24,30,40]);
    var b = pick(r, [3,4,5,6,7,8,9,10,12,15,16,18,20,21,24,30,40]);
    var c = (Math.sqrt(a * a + b * b));
    if (!(Math.abs(Math.sqrt(a * a + b * b) - Math.round(Math.sqrt(a * a + b * b))) < 1e-9)) continue;
    var ok = (c);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU32s2_three(ok, [{x: (a + b), why: "数字のまま足した。向きが違うのでベクトルで足す"}, {x: (Math.abs(a - b)), why: "引いた"}, {x: (a * a + b * b), why: "2 乗して足したまま。$\\sqrt{\\;\\;}$ をとる"}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    return {form: "u32s2i", text: "図のように、抵抗とコイルを並列につないで交流電源につなぐと、抵抗に $" + fmt(a) + "\\,\\mathrm{A}$、コイルに $" + fmt(b) + "\\,\\mathrm{A}$ の電流が流れた。電源から流れる電流の大きさは何 A か。", fig: {kind: "u32s2pv", L: tbU32s2_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","ir":"{I}_R","il":"{I}_L"}, [["ir", "{I}_R=" + qf(a, "A")], ["il", "{I}_L=" + qf(b, "A")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_R$ は右向き、$I_L$ は下向き。$\\dot{I} = " + fmt(a) + " - j" + fmt(b) + "$", "$I = \\sqrt{" + fmt(a) + "^2 + " + fmt(b) + "^2} = " + qv(ok, "A") + "$"], chk: {form: "u32s2i", p: {a: a, b: b}}};
  }
  throw new Error("u32s2i：条件に合う数字が見つからない");
}
function tbU32s2_Qeq(r){
  var gcd = tbU32s2_gcd, ratio = tbU32s2_ratio, par = tbU32s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var m = pick(r, [2,3,4,5,6,8,10,12,15,20]);
    var m2 = (2 * m);
    var s2 = (2 * m * m);
    var s4 = (4 * m * m);
    var s1 = (m * m);
    var s3 = (3 * m * m);
    var _c = choices(r, [{t: "$" + fmt(m) + "\\sqrt{2}\\,\\mathrm{A}$", v: "s" + fmt(s2)}, {t: "$" + fmt(m2) + "\\,\\mathrm{A}$", v: "s" + fmt(s4), why: "数字のまま足した。向きが違うのでベクトルで足す"}, {t: "$" + fmt(m) + "\\,\\mathrm{A}$", v: "s" + fmt(s1), why: "1 つの道の電流のまま"}, {t: "$" + fmt(m) + "\\sqrt{3}\\,\\mathrm{A}$", v: "s" + fmt(s3), why: "三平方の定理で $\\sqrt{" + fmt(m) + "^2 + " + fmt(m) + "^2}$ を出す"}]);
    return {form: "u32s2eq", text: "図のように、抵抗とコイルを並列につないで交流電源につなぐと、抵抗にもコイルにも $" + fmt(m) + "\\,\\mathrm{A}$ の電流が流れた。電源から流れる電流の大きさは何 A か。", fig: {kind: "u32s2pv", L: tbU32s2_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","ir":"{I}_R","il":"{I}_L"}, [["ir", "{I}_R=" + qf(m, "A")], ["il", "{I}_L=" + qf(m, "A")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I = \\sqrt{" + fmt(m) + "^2 + " + fmt(m) + "^2} = \\sqrt{2 \\times " + fmt(m) + "^2}$", "$I = " + fmt(m) + "\\sqrt{2}\\,\\mathrm{A}$"], chk: {form: "u32s2eq", p: {m: m}}};
  }
  throw new Error("u32s2eq：条件に合う数字が見つからない");
}
function tbU32s2_Qil(r){
  var gcd = tbU32s2_gcd, ratio = tbU32s2_ratio, par = tbU32s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [3,4,5,6,7,8,9,10,12,15,16,18,20,21,24,30,40]);
    var b = pick(r, [3,4,5,6,7,8,9,10,12,15,16,18,20,21,24,30,40]);
    var c = (Math.sqrt(a * a + b * b));
    if (!(Math.abs(Math.sqrt(a * a + b * b) - Math.round(Math.sqrt(a * a + b * b))) < 1e-9)) continue;
    var ok = (b);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU32s2_three(ok, [{x: (c - a), why: "数字のまま引いた。三平方の定理で出す"}, {x: (c + a), why: "足した"}, {x: (c * c - a * a), why: "2 乗して引いたまま。$\\sqrt{\\;\\;}$ をとる"}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    return {form: "u32s2il", text: "図のように、抵抗とコイルを並列につないで交流電源につなぐと、電源から $" + fmt(c) + "\\,\\mathrm{A}$、抵抗に $" + fmt(a) + "\\,\\mathrm{A}$ の電流が流れた。コイルに流れる電流は何 A か。", fig: {kind: "u32s2pv", L: tbU32s2_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","ir":"{I}_R","il":"{I}_L"}, [["i", "{I}=" + qf(c, "A")], ["ir", "{I}_R=" + qf(a, "A")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I^2 = I_R^2 + I_L^2$ より $I_L = \\sqrt{I^2 - I_R^2}$", "$I_L = \\sqrt{" + fmt(c) + "^2 - " + fmt(a) + "^2} = " + qv(ok, "A") + "$"], chk: {form: "u32s2il", p: {a: a, b: b}}};
  }
  throw new Error("u32s2il：条件に合う数字が見つからない");
}
// 32-3 RL 並列 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u32_s3.py から作った。手で直さない（データを直して作り直す）。）
function tbU32s3_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU32s3_ratio(a){ var g = a.reduce(function(x, y){ return tbU32s3_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU32s3_par(a, b){ return a * b / (a + b); }
function tbU32s3_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU32s3_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU32s3_Qmag(r){
  var gcd = tbU32s3_gcd, ratio = tbU32s3_ratio, par = tbU32s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [12,24,30,36,40,48,60,72,80,96,100,120,144,150,200,240]);
    var R = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,25,30,40]);
    var X = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,25,30,40]);
    var p = (V / R);
    var q = (V / X);
    if (!(R != X && Number.isInteger(p) && Number.isInteger(q) && Math.abs(Math.sqrt(p * p + q * q) - Math.round(Math.sqrt(p * p + q * q))) < 1e-9)) continue;
    var ok = (Math.sqrt(p * p + q * q));
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU32s3_three(ok, [{x: (p + q), why: "数字のまま足した。ベクトルで足す"}, {x: (Math.abs(p - q)), why: "引いた"}, {x: (V / (R + X)), why: "直列のように $R$ と $X_L$ を足して割った"}, {x: (p * p + q * q), why: "2 乗して足したまま。$\\sqrt{\\;\\;}$ をとる"}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    return {form: "u32s3mag", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と、誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイルを並列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。電源から流れる電流の大きさは何 A か。", fig: {kind: "u32s3pv", L: tbU32s3_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","ir":"{I}_R","il":"{I}_L"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_R = \\dfrac{" + fmt(V) + "}{" + fmt(R) + "} = " + fmt(p) + "\\,\\mathrm{A}$、$I_L = \\dfrac{" + fmt(V) + "}{" + fmt(X) + "} = " + fmt(q) + "\\,\\mathrm{A}$", "$I = \\sqrt{" + fmt(p) + "^2 + " + fmt(q) + "^2} = " + qv(ok, "A") + "$"], chk: {form: "u32s3mag", p: {V: V, R: R, X: X}}};
  }
  throw new Error("u32s3mag：条件に合う数字が見つからない");
}
function tbU32s3_Qvec(r){
  var gcd = tbU32s3_gcd, ratio = tbU32s3_ratio, par = tbU32s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [12,24,30,36,40,48,60,72,80,96,100,120,144,150,200,240]);
    var R = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,25,30,40]);
    var X = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,25,30,40]);
    var p = (V / R);
    var q = (V / X);
    var pq = (V / R + V / X);
    if (!(R != X && nice(p) && nice(q) && p != 1 && q != 1)) continue;
    var _c = choices(r, [{t: "$\\dot{I} = " + fmt(p) + " - j" + fmt(q) + "$", v: fmt(p) + ",-" + fmt(q)}, {t: "$\\dot{I} = " + fmt(p) + " + j" + fmt(q) + "$", v: fmt(p) + "," + fmt(q), why: "コイルの電流は $-j$（下向き）"}, {t: "$\\dot{I} = " + fmt(q) + " - j" + fmt(p) + "$", v: fmt(q) + ",-" + fmt(p), why: "抵抗の電流が j の付かない実数"}, {t: "$\\dot{I} = " + fmt(pq) + "$", v: fmt(pq) + ",0", why: "数字のまま足した。ベクトルで足す"}]);
    return {form: "u32s3vec", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と、誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイルを並列につなぎ、$\\dot{V} = " + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。電源から流れる電流のベクトル $\\dot{I}$［A］はどれか。", fig: {kind: "u32s3pv", L: tbU32s3_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","ir":"{I}_R","il":"{I}_L"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dot{I} = \\dfrac{" + fmt(V) + "}{" + fmt(R) + "} + \\dfrac{" + fmt(V) + "}{j" + fmt(X) + "} = " + fmt(p) + " - j" + fmt(q) + "$", "$\\dot{I} = " + fmt(p) + " - j" + fmt(q) + "\\,\\mathrm{A}$"], chk: {form: "u32s3vec", p: {V: V, R: R, X: X}}};
  }
  throw new Error("u32s3vec：条件に合う数字が見つからない");
}
function tbU32s3_Qth(r){
  var gcd = tbU32s3_gcd, ratio = tbU32s3_ratio, par = tbU32s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [12,24,30,36,40,48,60,72,80,96,100,120,144,150,200,240]);
    var R = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,25,30,40]);
    var X = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,25,30,40]);
    var p = (V / R);
    var q = (V / X);
    var g = (gcd(V / R, V / X));
    var a = (V / X / gcd(V / R, V / X));
    var b = (V / R / gcd(V / R, V / X));
    if (!(R != X && Number.isInteger(p) && Number.isInteger(q) && p != q && a != 1 && b != 1)) continue;
    var _c = choices(r, [{t: "$\\arctan\\dfrac{" + fmt(a) + "}{" + fmt(b) + "}$ だけ遅れる", v: "lag:" + fmt(a) + "/" + fmt(b)}, {t: "$\\arctan\\dfrac{" + fmt(a) + "}{" + fmt(b) + "}$ だけ進む", v: "lead:" + fmt(a) + "/" + fmt(b), why: "コイルの電流は下向きなので、遅れ"}, {t: "$\\arctan\\dfrac{" + fmt(b) + "}{" + fmt(a) + "}$ だけ遅れる", v: "lag:" + fmt(b) + "/" + fmt(a), why: "$\\theta = -\\arctan\\dfrac{I_L}{I_R}$。分母と分子が逆"}, {t: "$\\arctan\\dfrac{" + fmt(b) + "}{" + fmt(a) + "}$ だけ進む", v: "lead:" + fmt(b) + "/" + fmt(a), why: "遅れで、分母と分子は $\\dfrac{I_L}{I_R}$"}]);
    return {form: "u32s3th", text: "$" + fmt(R) + "\\,\\Omega$ の抵抗と、誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイルを並列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。電源から流れる電流の位相は、電源電圧に比べてどうなるか。", fig: {kind: "u32s3pv", L: tbU32s3_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","ir":"{I}_R","il":"{I}_L"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_R = " + fmt(p) + "\\,\\mathrm{A}$（右向き）、$I_L = " + fmt(q) + "\\,\\mathrm{A}$（下向き）。$\\theta = -\\arctan\\dfrac{" + fmt(q) + "}{" + fmt(p) + "}$", "$\\arctan\\dfrac{" + fmt(a) + "}{" + fmt(b) + "}$ だけ遅れる"], chk: {form: "u32s3th", p: {V: V, R: R, X: X}}};
  }
  throw new Error("u32s3th：条件に合う数字が見つからない");
}
// 32-4 並列のインピーダンス の練習（※ textbook/gen/make_section.py が textbook/gen/data/u32_s4.py から作った。手で直さない（データを直して作り直す）。）
function tbU32s4_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU32s4_ratio(a){ var g = a.reduce(function(x, y){ return tbU32s4_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU32s4_par(a, b){ return a * b / (a + b); }
function tbU32s4_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU32s4_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU32s4_Qhow(r){
  var gcd = tbU32s4_gcd, ratio = tbU32s4_ratio, par = tbU32s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var _c = choices(r, [{t: "$\\dfrac{1}{\\dot{Z}} = \\dfrac{1}{R} + \\dfrac{1}{jX_L}$", v: "own"}, {t: "$\\dot{Z} = R + jX_L$", v: "s", why: "直列の時の式"}, {t: "$\\dfrac{1}{\\dot{Z}} = \\dfrac{1}{R} + \\dfrac{1}{X_L}$", v: "nj", why: "コイルには j を付ける"}, {t: "$\\dot{Z} = \\dfrac{1}{R} + \\dfrac{1}{jX_L}$", v: "inv", why: "左が $\\dfrac{1}{\\dot{Z}}$。最後に逆数をとる"}]);
    return {form: "u32s4how", text: "抵抗 $R$ とコイル（$X_L$）の並列回路のインピーダンスを、逆数の和で求める式はどれか。", fig: {kind: "u32s4pz", L: tbU32s4_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","ir":"{I}_R","il":"{I}_L","Z":"{Z}"}, [["src", "{V}"], ["r", "{R}"], ["l", "{X}_L"], ["i", "{I}"], ["ir", "{I}_R"], ["il", "{I}_L"], ["Z", "{Z}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["逆数の和をとってから、逆数にする", "$\\dfrac{1}{\\dot{Z}} = \\dfrac{1}{R} + \\dfrac{1}{jX_L}$"], chk: {form: "u32s4how", p: {}}};
  }
  throw new Error("u32s4how：条件に合う数字が見つからない");
}
function tbU32s4_Qz(r){
  var gcd = tbU32s4_gcd, ratio = tbU32s4_ratio, par = tbU32s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [3,4,5,6,7,8,9,10,12,15,16,18,20,21,24,30,40]);
    var b = pick(r, [3,4,5,6,7,8,9,10,12,15,16,18,20,21,24,30,40]);
    var c = (Math.sqrt(a * a + b * b));
    if (!(Math.abs(Math.sqrt(a * a + b * b) - Math.round(Math.sqrt(a * a + b * b))) < 1e-9 && nice(a * b / c))) continue;
    var ok = (a * b / c);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU32s4_three(ok, [{x: (a + b), why: "直列のように数字のまま足した"}, {x: (c), why: "直列の時のインピーダンスの大きさ"}, {x: (a * b / (a + b)), why: "数字のまま和分の積にした。和はベクトルで足す"}, {x: (a * b), why: "掛けたまま。和分の積は和で割る"}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    return {form: "u32s4z", text: "図のように、$" + fmt(a) + "\\,\\Omega$ の抵抗と、誘導性リアクタンス $" + fmt(b) + "\\,\\Omega$ のコイルを並列につないだ。回路のインピーダンスの大きさは何 Ω か。", fig: {kind: "u32s4pz", L: tbU32s4_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","ir":"{I}_R","il":"{I}_L","Z":"{Z}"}, [["r", "{R}=" + qf(a, "O")], ["l", "{X}_L=" + qf(b, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["たとえば $V = " + fmt(a * b) + "\\,\\mathrm{V}$ を加えると $I_R = " + fmt(b) + "\\,\\mathrm{A}$、$I_L = " + fmt(a) + "\\,\\mathrm{A}$、$I = " + fmt(c) + "\\,\\mathrm{A}$", "$Z = \\dfrac{V}{I} = \\dfrac{" + fmt(a * b) + "}{" + fmt(c) + "} = " + qv(ok, "O") + "$"], chk: {form: "u32s4z", p: {a: a, b: b}}};
  }
  throw new Error("u32s4z：条件に合う数字が見つからない");
}
function tbU32s4_Qzv(r){
  var gcd = tbU32s4_gcd, ratio = tbU32s4_ratio, par = tbU32s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [3,4,5,6,7,8,9,10,12,15,16,18,20,21,24,30,40]);
    var b = pick(r, [3,4,5,6,7,8,9,10,12,15,16,18,20,21,24,30,40]);
    var V = pick(r, [12,24,30,36,48,60,72,100,120,200,240]);
    var c = (Math.sqrt(a * a + b * b));
    if (!(Math.abs(Math.sqrt(a * a + b * b) - Math.round(Math.sqrt(a * a + b * b))) < 1e-9 && nice(V / c))) continue;
    var ok = (V / c);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU32s4_three(ok, [{x: (V / (a + b)), why: "電流を数字のまま足した。ベクトルで足す"}, {x: (V / a), why: "抵抗の道の電流だけで割った"}, {x: (c / V), why: "割る順が逆"}, {x: (V * c), why: "割るところを掛けた"}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    return {form: "u32s4zv", text: "抵抗とコイルの並列回路に $" + fmt(V) + "\\,\\mathrm{V}$ の交流の電圧を加えると、抵抗に $" + fmt(a) + "\\,\\mathrm{A}$、コイルに $" + fmt(b) + "\\,\\mathrm{A}$ の電流が流れた。回路のインピーダンスの大きさは何 Ω か。", fig: {kind: "u32s4pz", L: tbU32s4_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","ir":"{I}_R","il":"{I}_L","Z":"{Z}"}, [["src", "{V}=" + qf(V, "V")], ["ir", "{I}_R=" + qf(a, "A")], ["il", "{I}_L=" + qf(b, "A")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I = \\sqrt{" + fmt(a) + "^2 + " + fmt(b) + "^2} = " + fmt(c) + "\\,\\mathrm{A}$", "$Z = \\dfrac{V}{I} = \\dfrac{" + fmt(V) + "}{" + fmt(c) + "} = " + qv(ok, "O") + "$"], chk: {form: "u32s4zv", p: {a: a, b: b, V: V}}};
  }
  throw new Error("u32s4zv：条件に合う数字が見つからない");
}
function tbU32s4_Qvec(r){
  var gcd = tbU32s4_gcd, ratio = tbU32s4_ratio, par = tbU32s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [1,2,3,4,5,6,8,10,12,15,20]);
    var X = pick(r, [1,2,3,4,5,6,8,10,12,15,20]);
    var D = (R * R + X * X);
    var re = (R * X * X / (R * R + X * X));
    var im = (R * R * X / (R * R + X * X));
    if (!(R != X && nice(re) && nice(im) && re != R)) continue;
    var _c = choices(r, [{t: "$\\dot{Z} = " + fmt(re) + " + j" + fmt(im) + "$", v: fmt(re) + "," + fmt(im)}, {t: "$\\dot{Z} = " + fmt(R) + " + j" + fmt(X) + "$", v: fmt(R) + "," + fmt(X), why: "直列の時のインピーダンス"}, {t: "$\\dot{Z} = " + fmt(re) + " - j" + fmt(im) + "$", v: fmt(re) + ",-" + fmt(im), why: "分子の $jX_L$ の j が残るので、虚数の成分はプラス"}, {t: "$\\dot{Z} = " + fmt(im) + " + j" + fmt(re) + "$", v: fmt(im) + "," + fmt(re), why: "実数と虚数を取り違えた"}]);
    return {form: "u32s4vec", text: "$" + fmt(R) + "\\,\\Omega$ の抵抗と、誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイルを並列につないだ。インピーダンスのベクトル $\\dot{Z}$［Ω］はどれか。", fig: {kind: "u32s4pz", L: tbU32s4_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","ir":"{I}_R","il":"{I}_L","Z":"{Z}"}, [["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dot{Z} = \\dfrac{" + fmt(R) + " \\times j" + fmt(X) + "}{" + fmt(R) + " + j" + fmt(X) + "} = \\dfrac{j" + fmt(R * X) + "(" + fmt(R) + " - j" + fmt(X) + ")}{" + fmt(D) + "}$", "$\\dot{Z} = " + fmt(re) + " + j" + fmt(im) + "$"], chk: {form: "u32s4vec", p: {R: R, X: X}}};
  }
  throw new Error("u32s4vec：条件に合う数字が見つからない");
}
// 32-5 RC 並列 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u32_s5.py から作った。手で直さない（データを直して作り直す）。）
function tbU32s5_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU32s5_ratio(a){ var g = a.reduce(function(x, y){ return tbU32s5_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU32s5_par(a, b){ return a * b / (a + b); }
function tbU32s5_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU32s5_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU32s5_Qdir(r){
  var gcd = tbU32s5_gcd, ratio = tbU32s5_ratio, par = tbU32s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,25,30,40]);
    var X = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,25,30,40]);
    if (!(R != X)) continue;
    var _c = choices(r, [{t: "進む", v: "lead"}, {t: "遅れる", v: "lag", why: "コンデンサの電流は上向き（$+j$）なので、元の電流は右上がり"}, {t: "ちょうど 90° 進む", v: "q", why: "抵抗の電流もあるので、90° にはならない"}, {t: "同相（ずれない）", v: "same", why: "コンデンサの電流の分だけずれる"}]);
    return {form: "u32s5dir", text: "$" + fmt(R) + "\\,\\Omega$ の抵抗と、容量性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコンデンサを並列につなぎ、交流電源につないだ。電源から流れる電流の位相は、電源電圧に比べてどうなるか。", fig: {kind: "u32s5pv", L: tbU32s5_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","ir":"{I}_R","ic":"{I}_C"}, [["r", "{R}=" + qf(R, "O")], ["c", "{X}_C=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dot{I} = \\dfrac{V}{R} + j\\dfrac{V}{X_C}$ は右上がり", "進む"], chk: {form: "u32s5dir", p: {R: R, X: X}}};
  }
  throw new Error("u32s5dir：条件に合う数字が見つからない");
}
function tbU32s5_Qmag(r){
  var gcd = tbU32s5_gcd, ratio = tbU32s5_ratio, par = tbU32s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [12,24,30,36,40,48,60,72,80,96,100,120,144,150,200,240]);
    var R = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,25,30,40]);
    var X = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,25,30,40]);
    var p = (V / R);
    var q = (V / X);
    if (!(R != X && Number.isInteger(p) && Number.isInteger(q) && Math.abs(Math.sqrt(p * p + q * q) - Math.round(Math.sqrt(p * p + q * q))) < 1e-9)) continue;
    var ok = (Math.sqrt(p * p + q * q));
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU32s5_three(ok, [{x: (p + q), why: "数字のまま足した。ベクトルで足す"}, {x: (Math.abs(p - q)), why: "引いた"}, {x: (V / (R + X)), why: "直列のように $R$ と $X_C$ を足して割った"}, {x: (p * p + q * q), why: "2 乗して足したまま。$\\sqrt{\\;\\;}$ をとる"}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    return {form: "u32s5mag", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と、容量性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコンデンサを並列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。電源から流れる電流の大きさは何 A か。", fig: {kind: "u32s5pv", L: tbU32s5_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","ir":"{I}_R","ic":"{I}_C"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["c", "{X}_C=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_R = \\dfrac{" + fmt(V) + "}{" + fmt(R) + "} = " + fmt(p) + "\\,\\mathrm{A}$、$I_C = \\dfrac{" + fmt(V) + "}{" + fmt(X) + "} = " + fmt(q) + "\\,\\mathrm{A}$", "$I = \\sqrt{" + fmt(p) + "^2 + " + fmt(q) + "^2} = " + qv(ok, "A") + "$"], chk: {form: "u32s5mag", p: {V: V, R: R, X: X}}};
  }
  throw new Error("u32s5mag：条件に合う数字が見つからない");
}
function tbU32s5_Qvec(r){
  var gcd = tbU32s5_gcd, ratio = tbU32s5_ratio, par = tbU32s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [12,24,30,36,40,48,60,72,80,96,100,120,144,150,200,240]);
    var R = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,25,30,40]);
    var X = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,25,30,40]);
    var p = (V / R);
    var q = (V / X);
    var pq = (V / R + V / X);
    if (!(R != X && nice(p) && nice(q) && p != 1 && q != 1)) continue;
    var _c = choices(r, [{t: "$\\dot{I} = " + fmt(p) + " + j" + fmt(q) + "$", v: fmt(p) + "," + fmt(q)}, {t: "$\\dot{I} = " + fmt(p) + " - j" + fmt(q) + "$", v: fmt(p) + ",-" + fmt(q), why: "$-jX_C$ で割ると $+j$ になる（上向き）"}, {t: "$\\dot{I} = " + fmt(q) + " + j" + fmt(p) + "$", v: fmt(q) + "," + fmt(p), why: "抵抗の電流が j の付かない実数"}, {t: "$\\dot{I} = " + fmt(pq) + "$", v: fmt(pq) + ",0", why: "数字のまま足した。ベクトルで足す"}]);
    return {form: "u32s5vec", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と、容量性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコンデンサを並列につなぎ、$\\dot{V} = " + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。電源から流れる電流のベクトル $\\dot{I}$［A］はどれか。", fig: {kind: "u32s5pv", L: tbU32s5_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","ir":"{I}_R","ic":"{I}_C"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["c", "{X}_C=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dot{I} = \\dfrac{" + fmt(V) + "}{" + fmt(R) + "} + \\dfrac{" + fmt(V) + "}{-j" + fmt(X) + "} = " + fmt(p) + " + j" + fmt(q) + "$", "$\\dot{I} = " + fmt(p) + " + j" + fmt(q) + "\\,\\mathrm{A}$"], chk: {form: "u32s5vec", p: {V: V, R: R, X: X}}};
  }
  throw new Error("u32s5vec：条件に合う数字が見つからない");
}
function tbU32s5_Qic(r){
  var gcd = tbU32s5_gcd, ratio = tbU32s5_ratio, par = tbU32s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [50,100,120,200]);
    var w = pick(r, [100,200,250,400,500,1000]);
    var Cu = pick(r, [2,4,5,10,20,25,40,50,100]);
    if (!(nice(w * Cu * V / 1000000) && w * Cu * V / 1000000 >= 0.5 && w * Cu * V / 1000000 <= 50)) continue;
    var ok = (w * Cu * V / 1000000);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU32s5_three(ok, [{x: (V * 1000000 / (w * Cu)), why: "分数の中の分数を逆にした。$\\dfrac{V}{\\dfrac{1}{\\omega C}} = \\omega C V$"}, {x: (w * Cu * V / 100000), why: "マイクロは $10^{-6}$"}, {x: (w * Cu / 1000000 / V), why: "電圧を掛けるところを割った"}, {x: (w * Cu * V), why: "μF を F に直していない"}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    return {form: "u32s5ic", text: "図のように、抵抗と静電容量 $" + fmt(Cu) + "\\,\\mu\\mathrm{F}$ のコンデンサを並列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$、角速度 $\\omega = " + fmt(w) + "\\,\\mathrm{rad/s}$ の交流電源につないだ。コンデンサに流れる電流の大きさは何 A か。", fig: {kind: "u32s5pv", L: tbU32s5_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","ir":"{I}_R","ic":"{I}_C"}, [["src", "{V}=" + qf(V, "V")], ["c", "{C}=" + fmt(Cu) + " μF"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_C = \\dfrac{V}{X_C} = \\dfrac{V}{\\dfrac{1}{\\omega C}} = \\omega C V$", "$I_C = " + fmt(w) + " \\times " + fmt(Cu) + " \\times 10^{-6} \\times " + fmt(V) + " = " + qv(ok, "A") + "$"], chk: {form: "u32s5ic", p: {V: V, w: w, Cu: Cu}}};
  }
  throw new Error("u32s5ic：条件に合う数字が見つからない");
}
// 32-6 RLC 並列 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u32_s6.py から作った。手で直さない（データを直して作り直す）。）
function tbU32s6_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU32s6_ratio(a){ var g = a.reduce(function(x, y){ return tbU32s6_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU32s6_par(a, b){ return a * b / (a + b); }
function tbU32s6_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU32s6_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU32s6_Qdir(r){
  var gcd = tbU32s6_gcd, ratio = tbU32s6_ratio, par = tbU32s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [3,4,5,6,8,9,10,12,15,16,20,24]);
    var IL = pick(r, [2,3,4,5,6,7,8,9,10,12,14,15,16,18,20,21,24,25,28,30]);
    var IC = pick(r, [2,3,4,5,6,7,8,9,10,12,14,15,16,18,20,21,24,25,28,30]);
    var okw = (IC > IL ? '進む' : '遅れる');
    var ngw = (IC > IL ? '遅れる' : '進む');
    var okv = (IC > IL ? 'lead' : 'lag');
    var ngv = (IC > IL ? 'lag' : 'lead');
    var big = (IC > IL ? '上向きの $I_C$' : '下向きの $I_L$');
    if (!(IL != IC)) continue;
    var _c = choices(r, [{t: String(okw), v: String(okv)}, {t: String(ngw), v: String(ngv), why: String(big) + " の方が大きいので、その向きが残る"}, {t: "同相（ずれない）", v: "same", why: "$I_C$ と $I_L$ が違うので、打ち消した残りがある"}, {t: "ちょうど 90° ずれる", v: "q", why: "抵抗の電流があるので、90° にはならない"}]);
    return {form: "u32s6dir", text: "抵抗・コイル・コンデンサを並列につなぎ、交流電源につないだ。抵抗に $" + fmt(a) + "\\,\\mathrm{A}$、コイルに $" + fmt(IL) + "\\,\\mathrm{A}$、コンデンサに $" + fmt(IC) + "\\,\\mathrm{A}$ の電流が流れた。電源から流れる電流の位相は、電源電圧に比べてどうなるか。", fig: {kind: "u32s6pv", L: tbU32s6_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","ir":"{I}_R","il":"{I}_L","ic":"{I}_C"}, [["ir", "{I}_R=" + qf(a, "A")], ["il", "{I}_L=" + qf(IL, "A")], ["ic", "{I}_C=" + qf(IC, "A")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: [String(big) + " の方が大きいので、その向きが残る", "電流は電圧より" + String(okw)], chk: {form: "u32s6dir", p: {a: a, IL: IL, IC: IC}}};
  }
  throw new Error("u32s6dir：条件に合う数字が見つからない");
}
function tbU32s6_Qi(r){
  var gcd = tbU32s6_gcd, ratio = tbU32s6_ratio, par = tbU32s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [3,4,5,6,8,9,10,12,15,16,20,24]);
    var IL = pick(r, [2,3,4,5,6,7,8,9,10,12,14,15,16,18,20,21,24,25,28,30]);
    var IC = pick(r, [2,3,4,5,6,7,8,9,10,12,14,15,16,18,20,21,24,25,28,30]);
    var b = (Math.abs(IC - IL));
    var c = (Math.sqrt(a * a + (IC - IL) * (IC - IL)));
    if (!(IL != IC && Math.abs(Math.sqrt(a * a + (IC - IL) * (IC - IL)) - Math.round(Math.sqrt(a * a + (IC - IL) * (IC - IL)))) < 1e-9)) continue;
    var ok = (c);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU32s6_three(ok, [{x: (a + IL + IC), why: "全部を数字のまま足した"}, {x: (Math.sqrt(a * a + (IC + IL) * (IC + IL))), why: "$I_C$ と $I_L$ を足した。向きが逆なので打ち消し合う"}, {x: (a + b), why: "打ち消した残りと $I_R$ を数字のまま足した"}, {x: (a * a + b * b), why: "2 乗して足したまま。$\\sqrt{\\;\\;}$ をとる"}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    return {form: "u32s6i", text: "図のように、抵抗・コイル・コンデンサを並列につなぎ、交流電源につないだ。抵抗に $" + fmt(a) + "\\,\\mathrm{A}$、コイルに $" + fmt(IL) + "\\,\\mathrm{A}$、コンデンサに $" + fmt(IC) + "\\,\\mathrm{A}$ の電流が流れた。電源から流れる電流の大きさは何 A か。", fig: {kind: "u32s6pv", L: tbU32s6_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","ir":"{I}_R","il":"{I}_L","ic":"{I}_C"}, [["ir", "{I}_R=" + qf(a, "A")], ["il", "{I}_L=" + qf(IL, "A")], ["ic", "{I}_C=" + qf(IC, "A")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_C$ と $I_L$ は打ち消し合い、$|I_C - I_L| = " + fmt(b) + "\\,\\mathrm{A}$", "$I = \\sqrt{" + fmt(a) + "^2 + " + fmt(b) + "^2} = " + qv(ok, "A") + "$"], chk: {form: "u32s6i", p: {a: a, IL: IL, IC: IC}}};
  }
  throw new Error("u32s6i：条件に合う数字が見つからない");
}
function tbU32s6_Qir(r){
  var gcd = tbU32s6_gcd, ratio = tbU32s6_ratio, par = tbU32s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [3,4,5,6,8,9,10,12,15,16,20,24]);
    var IL = pick(r, [2,3,4,5,6,7,8,9,10,12,14,15,16,18,20,21,24,25,28,30]);
    var IC = pick(r, [2,3,4,5,6,7,8,9,10,12,14,15,16,18,20,21,24,25,28,30]);
    var b = (Math.abs(IC - IL));
    var c = (Math.sqrt(a * a + (IC - IL) * (IC - IL)));
    if (!(IL != IC && Math.abs(Math.sqrt(a * a + (IC - IL) * (IC - IL)) - Math.round(Math.sqrt(a * a + (IC - IL) * (IC - IL)))) < 1e-9)) continue;
    var ok = (a);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU32s6_three(ok, [{x: (c - b), why: "数字のまま引いた。三平方の定理で出す"}, {x: (c * c - b * b), why: "2 乗して引いたまま。$\\sqrt{\\;\\;}$ をとる"}, {x: (c + b), why: "足した"}, {x: (Math.sqrt(c * c - (IC + IL) * (IC + IL))), why: "$I_C$ と $I_L$ を足した。向きが逆なので打ち消し合う"}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    return {form: "u32s6ir", text: "図のように、抵抗・コイル・コンデンサを並列につなぎ、交流電源につないだ。コイルに $" + fmt(IL) + "\\,\\mathrm{A}$、コンデンサに $" + fmt(IC) + "\\,\\mathrm{A}$、電源から $" + fmt(c) + "\\,\\mathrm{A}$ の電流が流れた。抵抗に流れる電流は何 A か。", fig: {kind: "u32s6pv", L: tbU32s6_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","ir":"{I}_R","il":"{I}_L","ic":"{I}_C"}, [["i", "{I}=" + qf(c, "A")], ["il", "{I}_L=" + qf(IL, "A")], ["ic", "{I}_C=" + qf(IC, "A")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_C$ と $I_L$ は打ち消し合い、$|I_C - I_L| = " + fmt(b) + "\\,\\mathrm{A}$", "$I_R = \\sqrt{" + fmt(c) + "^2 - " + fmt(b) + "^2} = " + qv(ok, "A") + "$"], chk: {form: "u32s6ir", p: {a: a, IL: IL, IC: IC}}};
  }
  throw new Error("u32s6ir：条件に合う数字が見つからない");
}
function tbU32s6_Qvec(r){
  var gcd = tbU32s6_gcd, ratio = tbU32s6_ratio, par = tbU32s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [24,48,60,120,240]);
    var R = pick(r, [2,3,4,5,6,8,10,12]);
    var XL = pick(r, [2,3,4,5,6,8,10,12,15,20]);
    var XC = pick(r, [2,3,4,5,6,8,10,12,15,20]);
    var p = (V / R);
    var s = (V / XC - V / XL);
    var q = (Math.abs(V / XC - V / XL));
    var sg = (XC < XL ? '+' : '-');
    var og = (XC < XL ? '-' : '+');
    var t = (V / XC + V / XL);
    if (!(XL != XC && Number.isInteger(V / R) && Number.isInteger(V / XL) && Number.isInteger(V / XC) && p != q)) continue;
    var _c = choices(r, [{t: "$\\dot{I} = " + fmt(p) + " " + String(sg) + " j" + fmt(q) + "$", v: fmt(p) + "," + fmt(s)}, {t: "$\\dot{I} = " + fmt(p) + " " + String(og) + " j" + fmt(q) + "$", v: fmt(p) + "," + fmt(-s), why: "コンデンサの電流は上向き（$+j$）、コイルの電流は下向き（$-j$）"}, {t: "$\\dot{I} = " + fmt(p) + " + j" + fmt(t) + "$", v: fmt(p) + "," + fmt(t), why: "$I_C$ と $I_L$ を足した。向きが逆なので打ち消し合う"}, {t: "$\\dot{I} = " + fmt(q) + " " + String(sg) + " j" + fmt(p) + "$", v: fmt(q) + "," + fmt(XC < XL ? p : -p), why: "抵抗の電流が j の付かない実数"}]);
    return {form: "u32s6vec", text: "$" + fmt(R) + "\\,\\Omega$ の抵抗、誘導性リアクタンス $" + fmt(XL) + "\\,\\Omega$ のコイル、容量性リアクタンス $" + fmt(XC) + "\\,\\Omega$ のコンデンサを並列につなぎ、$\\dot{V} = " + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。電源から流れる電流のベクトル $\\dot{I}$［A］はどれか。", fig: {kind: "u32s6pv", L: tbU32s6_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","ir":"{I}_R","il":"{I}_L","ic":"{I}_C"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(XL, "O")], ["c", "{X}_C=" + qf(XC, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dot{I} = \\dfrac{" + fmt(V) + "}{" + fmt(R) + "} + j\\left(\\dfrac{" + fmt(V) + "}{" + fmt(XC) + "} - \\dfrac{" + fmt(V) + "}{" + fmt(XL) + "}\\right)$", "$\\dot{I} = " + fmt(p) + " " + String(sg) + " j" + fmt(q) + "\\,\\mathrm{A}$"], chk: {form: "u32s6vec", p: {V: V, R: R, XL: XL, XC: XC}}};
  }
  throw new Error("u32s6vec：条件に合う数字が見つからない");
}
var GEN = {
  // 32-1 位相差から素子の値
  1: function(r, lv){ return pick(r, lv && {b: [tbU32s1_Qzc, tbU32s1_Qzl], c: [tbU32s1_Qxc, tbU32s1_Qxc, tbU32s1_Qxl, tbU32s1_Qxl], a: [tbU32s1_Qc, tbU32s1_Qc]}[lv] || [tbU32s1_Qzc, tbU32s1_Qzl, tbU32s1_Qxc, tbU32s1_Qxc, tbU32s1_Qxl, tbU32s1_Qxl, tbU32s1_Qc, tbU32s1_Qc])(r); },
  // 32-2 並列は電圧を基準
  2: function(r, lv){ return pick(r, lv && {b: [tbU32s2_Qwhy, tbU32s2_Qi, tbU32s2_Qi, tbU32s2_Qi], c: [tbU32s2_Qeq, tbU32s2_Qeq], a: [tbU32s2_Qil, tbU32s2_Qil]}[lv] || [tbU32s2_Qwhy, tbU32s2_Qi, tbU32s2_Qi, tbU32s2_Qi, tbU32s2_Qeq, tbU32s2_Qeq, tbU32s2_Qil, tbU32s2_Qil])(r); },
  // 32-3 RL 並列
  3: function(r, lv){ return pick(r, lv && {b: [tbU32s3_Qmag, tbU32s3_Qmag, tbU32s3_Qmag], c: [tbU32s3_Qvec, tbU32s3_Qvec, tbU32s3_Qvec], a: [tbU32s3_Qth, tbU32s3_Qth]}[lv] || [tbU32s3_Qmag, tbU32s3_Qmag, tbU32s3_Qmag, tbU32s3_Qvec, tbU32s3_Qvec, tbU32s3_Qvec, tbU32s3_Qth, tbU32s3_Qth])(r); },
  // 32-4 並列のインピーダンス
  4: function(r, lv){ return pick(r, lv && {b: [tbU32s4_Qhow, tbU32s4_Qz, tbU32s4_Qz, tbU32s4_Qz], c: [tbU32s4_Qzv, tbU32s4_Qzv], a: [tbU32s4_Qvec, tbU32s4_Qvec]}[lv] || [tbU32s4_Qhow, tbU32s4_Qz, tbU32s4_Qz, tbU32s4_Qz, tbU32s4_Qzv, tbU32s4_Qzv, tbU32s4_Qvec, tbU32s4_Qvec])(r); },
  // 32-5 RC 並列
  5: function(r, lv){ return pick(r, lv && {b: [tbU32s5_Qdir, tbU32s5_Qmag, tbU32s5_Qmag, tbU32s5_Qmag], c: [tbU32s5_Qvec, tbU32s5_Qvec, tbU32s5_Qvec], a: [tbU32s5_Qic, tbU32s5_Qic]}[lv] || [tbU32s5_Qdir, tbU32s5_Qmag, tbU32s5_Qmag, tbU32s5_Qmag, tbU32s5_Qvec, tbU32s5_Qvec, tbU32s5_Qvec, tbU32s5_Qic, tbU32s5_Qic])(r); },
  // 32-6 RLC 並列
  6: function(r, lv){ return pick(r, lv && {b: [tbU32s6_Qdir, tbU32s6_Qdir, tbU32s6_Qi, tbU32s6_Qi, tbU32s6_Qi], c: [tbU32s6_Qir, tbU32s6_Qir, tbU32s6_Qir], a: [tbU32s6_Qvec, tbU32s6_Qvec]}[lv] || [tbU32s6_Qdir, tbU32s6_Qdir, tbU32s6_Qi, tbU32s6_Qi, tbU32s6_Qi, tbU32s6_Qir, tbU32s6_Qir, tbU32s6_Qir, tbU32s6_Qvec, tbU32s6_Qvec])(r); }
};

return {kinds: KINDS, flowk: FLOWK, gen: GEN, data: {"slides":[{"id":"t32s1e","scene":"t32s1e","kind":"u32s1pz","lab":{"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","ref":true,"a1":"{V}","a1dot":true,"a1l":1,"a1g":0,"a2":"{I}","a2dot":true,"a2l":0.7,"a2g":60,"a3":"{Z}","a3dot":true,"a3l":0.9,"a3g":-60,"g1":["\\dfrac{π}{3}"," "],"g1f":0,"g1t":-60,"g2":"\\dfrac{π}{3}","g2f":0,"g2t":60,"a4":"{R}","a4l":0.45,"a4g":0,"a4y":0.03,"a5":"{X}_C","a5o":"a4","a5l":0.78,"a5g":-90},"viewbox":"316 254 828 1122","band":{"want":"位相差から $X_C$ を出す","ans":"$\\dot{Z}$ は電流と実数の軸で線対称。π/3 なら $X_C = \\sqrt{3}R$","full":"電圧を基準にすると、Ż = V/İ は電流のベクトルを実数の軸で折り返した向き（線対称）。Ż と実数の軸の角度は位相差と同じ。Ż = R − jX_C の直角三角形から X_C を出し、X_C = 1/(ωC) から C を出す。"},"narr":{"start":{"co":1,"a2d":0,"a3d":0,"g1d":0,"g2d":0,"a4d":0,"a5d":0,"g1v":0},"steps":[{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"RC 直列回路で、電源電圧と電流の位相差が $\\dfrac{\\pi}{3}$ だったとします。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["src","I"]},{"text":"電圧を基準にします。コンデンサがあるので、〖電流は進みます〗。右上向きです。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"i","emph":["A1","A2","G2"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"$\\dot{Z} = \\dfrac{V}{\\dot{I}}$ です。分母の j を消すと、〖虚数の符号が逆〗になります。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["A2","src","I"]},{"text":"$\\dot{Z}$ は、電流のベクトルを実数の軸で折り返した向きです。線対称なので、〖角度も同じ $\\dfrac{\\pi}{3}$〗です。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"z","emph":["A3","G1"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"$\\dot{Z} = R - jX_C$ なので、$R$ と $X_C$ は直角三角形の2つの辺です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":3,"move":"rx","emph":["A4","A5","A3","R","C"]},{"text":"60° の直角三角形は〖1 : √3 : 2〗です。","at":{"式":1.0,"強調":1.0},"after":["強調"],"eq":[{"cont":false,"items":[["X_C = \\sqrt{3}R"]]}],"emph":["A5","R","A4","C"]},{"text":"$X_C = \\dfrac{1}{\\omega C}$ を $C$ の式に直せば、$C$ も出せます。","at":{"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"emph":["C","R","A4","A5"],"eq":[{"cont":false,"items":[["C = \\dfrac{1}{\\omega X_C}"]]}],"ans":true,"emphPre":["C","A5"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"I":["ia","ia:h","it0","it1"],"zhi":["u32s1pzL","u32s1pzw1"],"zlo":["u32s1pzRw","u32s1pzw3"],"zmid":["u32s1pzw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"i":{"to":{"a2d":1,"g2d":1},"dur":0.8},"z":{"to":{"a3d":1,"g1d":1},"dur":0.8},"rx":{"to":{"a4d":1,"a5d":1,"g1v":1},"dur":0.8}},"route":[]}},{"id":"t32s1x","scene":"t32s1x","kind":"u32s1pz","lab":{"src":"{V}","r":"{R}=30 Ω","c":"{X}_C","i":"{I}","ref":true,"a1":"{V}","a1dot":true,"a1l":1,"a1g":0,"a2":"{I}","a2dot":true,"a2l":0.7,"a2g":30,"a3":"{Z}","a3dot":true,"a3l":0.9,"a3g":-30,"g1":"\\dfrac{π}{6}","g1f":0,"g1t":30,"g2":"\\dfrac{π}{6}","g2f":0,"g2t":-30,"a4":"{R}","a4l":0.78,"a4g":0,"a4y":0.03,"a5":"{X}_C","a5o":"a4","a5l":0.45,"a5g":-90},"viewbox":"316 254 828 1122","band":{"want":"容量性リアクタンス $X_C$","known":"$R = 30\\,\\Omega$、電流は電圧より $\\dfrac{\\pi}{6}$ 進み","ans":"$X_C = 10\\sqrt{3}\\,\\Omega$"},"narr":{"start":{"co":1,"a3d":0,"g2d":0,"a4d":0,"a5d":0},"steps":[{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"求めるのは、容量性リアクタンス $X_C$ です。","at":{"強調":1.0},"after":[],"emph":["C","A5"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"電圧を基準にすると、電流は $\\dfrac{\\pi}{6}$ 進みです。$\\dot{Z}$ は〖実数の軸で線対称〗なので、右下に $\\dfrac{\\pi}{6}$ です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"z","emph":["A2","A3","G2","C","A5"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"30° の直角三角形は 1 : √3 : 2 で、$X_C$ は $R$ の〖$\\dfrac{1}{\\sqrt{3}}$ 倍〗です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":2,"move":"rx","emph":["A4","A5","C","R"]},{"text":"","at":{"強調":0.0,"式":0.0,"答え":0.0},"after":["答え","強調"],"emph":["C","A5"],"eq":[{"cont":false,"items":[["X_C = \\dfrac{30}{\\sqrt{3}}"],["= \\dfrac{30\\sqrt{3}}{3} = 10\\sqrt{3}\\,\\Omega"]]}],"ans":true,"emphPre":["C","A5"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"I":["ia","ia:h","it0","it1"],"zhi":["u32s1pzL","u32s1pzw1"],"zlo":["u32s1pzRw","u32s1pzw3"],"zmid":["u32s1pzw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"z":{"to":{"a3d":1,"g2d":1},"dur":0.8},"rx":{"to":{"a4d":1,"a5d":1},"dur":0.6}},"route":[]}},{"id":"t32s2e","scene":"t32s2e","kind":"u32s2pv","lab":{"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","ir":"{I}_R","il":"{I}_L","ref":true,"a1":"{V}","a1dot":true,"a1l":14,"a1g":0,"a2":"{I}_R","a2dot":true,"a2l":12,"a2g":0,"a2y":-0.04,"a4":"{I}_L","a4dot":true,"a4o":"a2","a4l":5,"a4g":-90,"a3":"{I}","a3dot":true,"a3l":13,"a3g":-22.62,"a5":"{I}_R+{I}_L","a5l":17,"a5g":0,"a5y":-0.12,"a5k":"dash"},"viewbox":"221 340 1048 1004","band":{"want":"並列回路の電流の足し方","ans":"電圧を基準にし、道の電流はベクトルで足す","full":"並列回路は、電圧がどの道にも同じだけかかるので、電圧を基準（右向き）にする。道に分かれた電流 I_R・I_L は、ベクトルで足すと I になる。"},"narr":{"start":{"co":1,"a1d":0,"a2d":0,"a4d":0,"a3d":0,"a5d":0},"steps":[{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"抵抗とコイルを並列につなぎます。電圧は、どちらの道にも同じだけかかります。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["src","R","L"]},{"text":"そこで、並列回路では〖電圧を基準ベクトル〗にします。右向きです。計算が楽になります。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"a1","emph":["A1"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"電流は、〖抵抗の道とコイルの道に分かれます〗。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["I","Ir","Il"]},{"text":"抵抗の電流 $I_R$ は、電圧と同相で右向きです。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"a2","emph":["Ir","A2"]},{"text":"コイルの電流 $I_L$ は、電圧より 90° 遅れるので下向きです。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"a4","emph":["Il","A4"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"2 つを足すと元の電流 $I$ になりますが、〖ベクトルで足します〗。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":3,"move":"a3","emph":["I","A3","R"],"eq":[{"cont":false,"items":[["\\dot{I} = \\dot{I}_R + \\dot{I}_L"]]}],"emphPre":["I","A3"]},{"text":"〖数字のまま足した長さにはなりません〗。向きが違うからです。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"a5","emph":["A5","A3","R"]},{"text":"大きさは三平方の定理で出します。","at":{"式":1.0,"答え":1.0,"強調":1.0},"after":["答え","強調"],"eq":[{"cont":false,"items":[["I = \\sqrt{I_R^2 + I_L^2}"]]}],"ans":true,"emph":["A3","I","Ir","Il","A5"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"Ir":["ira","ira:h","irt0","irt1"],"L":["l","lt0","lt1"],"Il":["ila","ila:h","ilt0","ilt1"],"zhi":["u32s2pvL","u32s2pvw3","u32s2pvw5","u32s2pvw7","u32s2pvw9"],"zlo":["u32s2pvw2","u32s2pvw4","u32s2pvw6","u32s2pvw8","u32s2pvw10"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"a1":{"to":{"a1d":1},"dur":0.6},"a2":{"to":{"a2d":1},"dur":0.6},"a4":{"to":{"a4d":1},"dur":0.6},"a3":{"to":{"a3d":1},"dur":0.8},"a5":{"to":{"a5d":1},"dur":0.6}},"route":[]}},{"id":"t32s2x","scene":"t32s2x","kind":"u32s2pv","lab":{"src":"{V}","r":"{R}","l":"{X}_L","i":["{I}","{I}=13 A"],"ir":"{I}_R","il":"{I}_L","ref":true,"a1":"{V}","a1dot":true,"a1l":14,"a1g":0,"a2":"12","a2dot":true,"a2l":12,"a2g":0,"a2y":-0.04,"a4":"5","a4dot":true,"a4o":"a2","a4l":5,"a4g":-90,"a3":["{I}","13"],"a3dot":true,"a3l":13,"a3g":-22.62},"viewbox":"221 340 1048 1004","band":{"want":"電源から流れる電流の大きさ $I$","known":"$I_R = 12\\,\\mathrm{A},\\;\\; I_L = 5\\,\\mathrm{A}$","ans":"$I = 13\\,\\mathrm{A}$"},"narr":{"start":{"co":1,"a3d":0,"iv":0,"a3v":0},"steps":[{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"求めるのは、電源から流れる電流の大きさ $I$ です。","at":{"強調":1.0},"after":[],"emph":["I"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"電圧を基準にすると、$I_R$ は右向き、$I_L$ は下向きです。〖12 と 5 を足して 17 としてはいけません〗。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["A2","A4","Ir","Il","I"],"eq":[{"cont":false,"items":[["\\dot{I} = 12 - j5"]]}]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"直角三角形なので、三平方の定理を使います。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":2,"emph":["I","A3"],"eq":[{"cont":false,"items":[["I = \\sqrt{12^2 + 5^2}"],["= \\sqrt{169} = 13\\,\\mathrm{A}"]]}],"move":"i","ans":true,"emphPre":["A3","I"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"Ir":["ira","ira:h","irt0","irt1"],"L":["l","lt0","lt1"],"Il":["ila","ila:h","ilt0","ilt1"],"zhi":["u32s2pvL","u32s2pvw3","u32s2pvw5","u32s2pvw7","u32s2pvw9"],"zlo":["u32s2pvw2","u32s2pvw4","u32s2pvw6","u32s2pvw8","u32s2pvw10"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"i":{"to":{"a3d":1,"iv":1,"a3v":1},"dur":0.8}},"route":[]}},{"id":"t32s3e","scene":"t32s3e","kind":"u32s3pv","lab":{"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","ir":"{I}_R","il":"{I}_L","ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":"{I}_R","a2dot":true,"a2l":4,"a2g":0,"a2y":-0.04,"a4":"{I}_L","a4dot":true,"a4o":"a2","a4l":3,"a4g":-90,"a3":"{I}","a3dot":true,"a3l":5,"a3g":-36.87,"g1":"θ","g1f":0,"g1t":-36.87},"viewbox":"253 340 966 1004","band":{"want":"RL 並列回路の電流","ans":"$\\dot{I} = \\dfrac{V}{R} - j\\dfrac{V}{X_L}$、$\\theta = -\\arctan\\dfrac{I_L}{I_R}$","full":"電圧を基準に、İ_R = V/R（右向き）、İ_L = V/(jX_L) = −jV/X_L（下向き）。İ = V/R − jV/X_L で右下がり（遅れ）。大きさは三平方の定理、位相角は θ = −arctan(I_L/I_R)。"},"narr":{"start":{"co":1,"a2d":0,"a4d":0,"a3d":0,"g1d":0},"steps":[{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"電圧を基準にします。抵抗の電流は、電圧を $R$ で割ります。右向きです。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"move":"a2","emph":["R","Ir","A2","I","src"],"eq":[{"cont":false,"items":[["\\dot{I}_R = \\dfrac{V}{R}"]]}],"emphPre":["R","Ir","A2"]},{"text":"コイルの電流は、〖$jX_L$ で割ります〗。分母と分子に j を掛けると $-j$ になり、下向きです。","at":{"動き":1.0,"強調":1.0,"式":1.0},"after":[],"move":"a4","emph":["L","Il","A4","I","src"],"eq":[{"cont":false,"items":[["\\dot{I}_L = \\dfrac{V}{jX_L}"],["= -j\\dfrac{V}{X_L}"]]}]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"元の電流は、2 つのベクトルの和です。右下がりで、〖電圧より遅れます〗。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"move":"a3","emph":["I","A3","src","R","L"],"eq":[{"cont":false,"items":[["\\dot{I} = \\dfrac{V}{R} - j\\dfrac{V}{X_L}"]]}]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"大きさは、実数の成分と虚数の成分を 2 乗して足し、$\\sqrt{\\;\\;}$ をとります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":3,"emph":["A3","I","Il","Ir"],"eq":[{"cont":false,"items":[["I = \\sqrt{I_R^2 + I_L^2}"]]}],"emphPre":["A3"]},{"text":"位相角は、〖マイナスが付く〗ことに気を付けます。","at":{"式":1.0,"答え":1.0,"強調":1.0},"after":["答え","強調"],"eq":[{"cont":false,"items":[["\\theta = -\\arctan\\dfrac{I_L}{I_R}"]]}],"ans":true,"emph":["G1","I","Ir","Il"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"Ir":["ira","ira:h","irt0","irt1"],"L":["l","lt0","lt1"],"Il":["ila","ila:h","ilt0","ilt1"],"zhi":["u32s3pvL","u32s3pvw3","u32s3pvw5","u32s3pvw7","u32s3pvw9"],"zlo":["u32s3pvw2","u32s3pvw4","u32s3pvw6","u32s3pvw8","u32s3pvw10"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"a2":{"to":{"a2d":1},"dur":0.6},"a4":{"to":{"a4d":1},"dur":0.6},"a3":{"to":{"a3d":1,"g1d":1},"dur":0.8}},"route":[]}},{"id":"t32s3x","scene":"t32s3x","kind":"u32s3pv","lab":{"src":"{V}","r":"{R}","l":"{X}_L","i":["{I}","{I}=5 A"],"ir":"{I}_R","il":"{I}_L","ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":"4","a2dot":true,"a2l":4,"a2g":0,"a2y":-0.04,"a4":"3","a4dot":true,"a4o":"a2","a4l":3,"a4g":-90,"a3":["{I}","4-j3"],"a3dot":true,"a3l":5,"a3g":-36.87,"g1":"θ","g1f":0,"g1t":-36.87},"viewbox":"253 340 966 1004","band":{"want":"電流のベクトル $\\dot{I}$ と大きさ","known":"$V = 60\\,\\mathrm{V},\\;\\; R = 15\\,\\Omega,\\;\\; X_L = 20\\,\\Omega$","ans":"$\\dot{I} = 4 - j3\\,\\mathrm{A}$、大きさ $5\\,\\mathrm{A}$"},"narr":{"start":{"co":1,"irv":0,"ilv":0,"iv":0,"a2d":0,"a4d":0,"a3d":0,"g1d":0},"steps":[{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"求めるのは、電源から流れる電流のベクトルと大きさです。","at":{"強調":1.0},"after":[],"emph":["I","R"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"〖どちらの道にも 60 V〗がかかります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き","強調"],"route":1,"emph":["Ir","A2","I","R"],"eq":[{"cont":false,"items":[["\\dot{I}_R = \\dfrac{60}{15} = 4\\,\\mathrm{A}"]]}],"move":"ir","emphPre":["src","I","R"]},{"text":"","at":{"式":0.0,"動き":0.0,"強調":0.0},"after":["動き","強調"],"eq":[{"cont":false,"items":[["\\dot{I}_L = \\dfrac{60}{j20} = -j3\\,\\mathrm{A}"]]}],"move":"il","emph":["Il","A4","I","R"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"2 つを足します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き","強調"],"route":2,"emph":["A3","Il","I"],"eq":[{"cont":false,"items":[["\\dot{I} = 4 - j3\\,\\mathrm{A}"]]}],"move":"i","emphPre":["A2","A4","Il","I"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"大きさは三平方の定理です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["I"],"eq":[{"cont":false,"items":[["I = \\sqrt{4^2 + 3^2} = 5\\,\\mathrm{A}"]]}],"ans":true,"emphPre":["A3"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"Ir":["ira","ira:h","irt0","irt1"],"L":["l","lt0","lt1"],"Il":["ila","ila:h","ilt0","ilt1"],"zhi":["u32s3pvL","u32s3pvw3","u32s3pvw5","u32s3pvw7","u32s3pvw9"],"zlo":["u32s3pvw2","u32s3pvw4","u32s3pvw6","u32s3pvw8","u32s3pvw10"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"ir":{"to":{"irv":1,"a2d":1},"dur":0.6},"il":{"to":{"ilv":1,"a4d":1},"dur":0.6},"i":{"to":{"iv":1,"a3d":1},"dur":0.8}},"route":[]}},{"id":"t32s4e","scene":"t32s4e","kind":"u32s4pz","lab":{"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","ir":"{I}_R","il":"{I}_L","Z":"{Z}"},"viewbox":"319 196 740 515","band":{"want":"並列回路のインピーダンス","ans":"和分の積・逆数の和・$\\dot{Z} = \\dfrac{\\dot{V}}{\\dot{I}}$ の3通り","full":"並列のインピーダンスは、①和分の積 Ż = R·jX_L/(R + jX_L)、②逆数の和 1/Ż = 1/R + 1/(jX_L)、③Ż = V̇/İ の3通りで求められる。"},"narr":{"start":{"co":1,"azd":0},"steps":[{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"並列回路の、回路全体の流しにくさ、インピーダンス $\\dot{Z}$ を求めます。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"z","emph":["Z"]},{"text":"直流で使った〖和分の積が、そのまま使えます〗。コイルには j を付けます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["R","L"],"eq":[{"cont":false,"items":[["\\dot{Z} = \\dfrac{R \\times jX_L}{R + jX_L}"]]}]},{"text":"分母の j は、$R - jX_L$ を分母と分子に掛けて消します。式は複雑になるので、覚えなくてよいです。","at":{"強調":1.0},"after":[],"emph":["Z","R","L"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"逆数の和も使えます。最後に〖逆数をとるのを忘れません〗。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["R","L"],"eq":[{"cont":false,"items":[["\\dfrac{1}{\\dot{Z}} = \\dfrac{1}{R} + \\dfrac{1}{jX_L}"]]}]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"電圧のベクトルを電流のベクトルで割っても出せます。電圧はふつう基準なので、$V$ のままです。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"emph":["src","I"],"eq":[{"cont":false,"items":[["\\dot{Z} = \\dfrac{\\dot{V}}{\\dot{I}}"]]}]},{"text":"〖この3通り〗を知っておきます。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["Z"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"Ir":["ira","ira:h","irt0","irt1"],"L":["l","lt0","lt1"],"Il":["ila","ila:h","ilt0","ilt1"],"Z":["azd:e","azd:f","azd:a","azt0","azt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u32s4pzL","u32s4pzw1","u32s4pzw3","u32s4pzw5","u32s4pzw7"],"zlo":["u32s4pzRw","u32s4pzw2","u32s4pzw4","u32s4pzw6","u32s4pzw8"]},"moves":{"z":{"to":{"azd":1},"dur":0.6}},"route":[]}},{"id":"t32s4x","scene":"t32s4x","kind":"u32s4pz","lab":{"src":"{V}=60 V","r":"{R}=20 Ω","l":"{X}_L=15 Ω","i":["{I}","{I}=5 A"],"ir":"{I}_R=3 A","il":"{I}_L=4 A","Z":["{Z}","{Z}=12 Ω"]},"viewbox":"319 196 740 515","band":{"want":"インピーダンスの大きさ $Z$","known":"$R = 20\\,\\Omega,\\;\\; X_L = 15\\,\\Omega$（60 V を加えた）","ans":"$Z = 12\\,\\Omega$"},"narr":{"start":{"co":1,"azd":1,"iv":0,"Zv":0},"steps":[{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"求めるのは、インピーダンスの大きさ $Z$ です。","at":{"強調":1.0},"after":[],"emph":["Z"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"道ごとの電流は 3 A と 4 A です。ベクトルで足して、大きさを出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き","強調"],"route":1,"emph":["I"],"eq":[{"cont":false,"items":[["I = \\sqrt{3^2 + 4^2} = 5\\,\\mathrm{A}"]]}],"move":"i","emphPre":["Ir","Il"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"大きさは、〖電圧の大きさを電流の大きさで割ります〗。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":2,"emph":["Z","src","I"],"eq":[{"cont":false,"items":[["Z = \\dfrac{V}{I}"],["= \\dfrac{60}{5} = 12\\,\\Omega"]]}],"move":"z","ans":true,"emphPre":["src","I"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"Ir":["ira","ira:h","irt0","irt1"],"L":["l","lt0","lt1"],"Il":["ila","ila:h","ilt0","ilt1"],"Z":["azd:e","azd:f","azd:a","azt0","azt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u32s4pzL","u32s4pzw1","u32s4pzw3","u32s4pzw5","u32s4pzw7"],"zlo":["u32s4pzRw","u32s4pzw2","u32s4pzw4","u32s4pzw6","u32s4pzw8"]},"moves":{"i":{"to":{"iv":1},"dur":0.5},"z":{"to":{"Zv":1},"dur":0.5}},"route":[]}},{"id":"t32s5e","scene":"t32s5e","kind":"u32s5pv","lab":{"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","ir":"{I}_R","ic":"{I}_C","ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":"{I}_R","a2dot":true,"a2l":4,"a2g":0,"a2y":0.04,"a4":"{I}_C","a4dot":true,"a4o":"a2","a4l":3,"a4g":90,"a3":"{I}","a3dot":true,"a3l":5,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87},"viewbox":"253 340 975 1004","band":{"want":"RC 並列回路の電流","ans":"$\\dot{I} = \\dfrac{V}{R} + j\\dfrac{V}{X_C}$（右上がり＝進み）","full":"電圧を基準に、İ_R = V/R（右向き）、İ_C = V/(−jX_C) = jV/X_C（上向き）。İ = V/R + jV/X_C で右上がり（進み）。X_C = 1/(ωC) の形だと分数の中の分数になり、整理すると ωCV。"},"narr":{"start":{"co":1,"a2d":0,"a4d":0,"a3d":0,"g1d":0},"steps":[{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"電圧を基準にします。抵抗の電流は $\\dfrac{V}{R}$ で、右向きです。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"a2","emph":["R","Ir","A2","src"]},{"text":"コンデンサの電流は、$-jX_C$ で割ります。分母と分子に j を掛けると $+j$ になり、上向きです。","at":{"動き":1.0,"強調":1.0,"式":1.0},"after":[],"move":"a4","emph":["C","Ic","A4","I","src"],"eq":[{"cont":false,"items":[["\\dot{I}_C = \\dfrac{V}{-jX_C}"],["= j\\dfrac{V}{X_C}"]]}]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"元の電流は、2 つのベクトルの和です。右上がりで、〖電圧より進みます〗。RL 並列とは逆です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"move":"a3","emph":["I","A3","R","src","C"],"eq":[{"cont":false,"items":[["\\dot{I} = \\dfrac{V}{R} + j\\dfrac{V}{X_C}"]]}],"emphPre":["I","A3"]},{"text":"〖大きさだけで足してはいけません〗。大きさは三平方の定理です。","at":{"式":1.0,"強調":1.0},"after":["強調"],"eq":[{"cont":false,"items":[["I = \\sqrt{I_R^2 + I_C^2}"]]}],"emph":["A3","src","R","C","I","Ir","Ic"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"$X_C$ が $\\dfrac{1}{\\omega C}$ で書いてあると、〖分数の中に分数〗ができます。整理すると $\\omega C V$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["Ic","C","src"],"eq":[{"cont":false,"items":[["I_C = \\dfrac{V}{\\dfrac{1}{\\omega C}}"],["= \\omega C V"]]}],"ans":true,"emphPre":["Ic","C","src"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"Ir":["ira","ira:h","irt0","irt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"Ic":["ica","ica:h","ict0","ict1"],"zhi":["u32s5pvL","u32s5pvw3","u32s5pvw5","u32s5pvw7","u32s5pvw9"],"zlo":["u32s5pvw2","u32s5pvw4","u32s5pvw6","u32s5pvw8","u32s5pvw10"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"a2":{"to":{"a2d":1},"dur":0.6},"a4":{"to":{"a4d":1},"dur":0.6},"a3":{"to":{"a3d":1,"g1d":1},"dur":0.8}},"route":[]}},{"id":"t32s5x","scene":"t32s5x","kind":"u32s5pv","lab":{"src":"{V}","r":"{R}","c":"{X}_C","i":["{I}","{I}=5 A"],"ir":"{I}_R","ic":"{I}_C","ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":"4","a2dot":true,"a2l":4,"a2g":0,"a2y":0.04,"a4":"3","a4dot":true,"a4o":"a2","a4l":3,"a4g":90,"a3":["{I}","4+j3"],"a3dot":true,"a3l":5,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87},"viewbox":"253 340 975 1004","band":{"want":"電流のベクトル $\\dot{I}$ と大きさ","known":"$V = 120\\,\\mathrm{V},\\;\\; R = 30\\,\\Omega,\\;\\; X_C = 40\\,\\Omega$","ans":"$\\dot{I} = 4 + j3\\,\\mathrm{A}$、大きさ $5\\,\\mathrm{A}$"},"narr":{"start":{"co":1,"irv":0,"icv":0,"iv":0,"a2d":0,"a4d":0,"a3d":0,"g1d":0},"steps":[{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"求めるのは、電源から流れる電流のベクトルと大きさです。","at":{"強調":1.0},"after":[],"emph":["I","R"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"どちらの道にも 120 V がかかります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き","強調"],"route":1,"emph":["Ir","A2","I","R"],"eq":[{"cont":false,"items":[["\\dot{I}_R = \\dfrac{120}{30} = 4\\,\\mathrm{A}"]]}],"move":"ir","emphPre":["src","I","R"]},{"text":"","at":{"式":0.0,"動き":0.0,"強調":0.0},"after":["動き","強調"],"eq":[{"cont":false,"items":[["\\dot{I}_C = \\dfrac{120}{-j40} = j3\\,\\mathrm{A}"]]}],"move":"ic","emph":["Ic","A4","I","R"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"2 つを足します。右上がりなので〖進み〗です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き","強調"],"route":2,"emph":["A3","Ic","I"],"eq":[{"cont":false,"items":[["\\dot{I} = 4 + j3\\,\\mathrm{A}"]]}],"move":"i","emphPre":["A2","A4","Ic","I"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"大きさは三平方の定理です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["I"],"eq":[{"cont":false,"items":[["I = \\sqrt{4^2 + 3^2} = 5\\,\\mathrm{A}"]]}],"ans":true,"emphPre":["A3"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"Ir":["ira","ira:h","irt0","irt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"Ic":["ica","ica:h","ict0","ict1"],"zhi":["u32s5pvL","u32s5pvw3","u32s5pvw5","u32s5pvw7","u32s5pvw9"],"zlo":["u32s5pvw2","u32s5pvw4","u32s5pvw6","u32s5pvw8","u32s5pvw10"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"ir":{"to":{"irv":1,"a2d":1},"dur":0.6},"ic":{"to":{"icv":1,"a4d":1},"dur":0.6},"i":{"to":{"iv":1,"a3d":1,"g1d":1},"dur":0.8}},"route":[]}},{"id":"t32s6e","scene":"t32s6e","kind":"u32s6pv","lab":{"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","ir":"{I}_R","il":"{I}_L","ic":"{I}_C","ref":true,"a1":"{V}","a1dot":true,"a1l":15,"a1g":0,"a2":"{I}_R","a2dot":true,"a2l":12,"a2g":0,"a2y":-0.04,"a4":"{I}_C","a4dot":true,"a4o":"a2","a4l":15,"a4g":90,"a6":"{I}_L","a6dot":true,"a6o":"a4","a6l":6,"a6g":-90,"a6x":0.03,"a5":"{I}_C-{I}_L","a5o":"a2","a5l":9,"a5g":90,"a5c":"red","a5x":-0.03,"a3":"{I}","a3dot":true,"a3l":15,"a3g":36.87},"viewbox":"312 340 1367 1004","band":{"want":"RLC 並列回路の電流","ans":"$\\dot{I} = \\dfrac{V}{R} + j\\left(\\dfrac{V}{X_C} - \\dfrac{V}{X_L}\\right)$。$I_C$ と $I_L$ は打ち消し合う","full":"どの道にも同じ電圧。3つの電流のベクトルの和が元の電流で、İ = V/R + j(V/X_C − V/X_L)。I_C（上向き）と I_L（下向き）は打ち消し合い、大きい方が残る。迷ったらベクトル図をかく。"},"narr":{"start":{"co":1,"a1d":1,"a2d":1,"a4d":0,"a6d":0,"a5d":0,"a3d":0},"steps":[{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"抵抗・コイル・コンデンサの並列回路です。どの道にも〖同じ電圧 $V$〗がかかります。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["src","R","L","C"]},{"text":"抵抗の電流は右向き、コンデンサの電流は上向きです。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"a4","emph":["Ir","Ic","A2","A4"]},{"text":"コイルの電流は下向きです。","at":{"動き":1.0,"強調":1.0,"式":1.0},"after":[],"move":"a6","emph":["Il","A6","I","src","R","C","L"],"eq":[{"cont":false,"items":[["\\dot{I} = \\dfrac{V}{R} + j\\left(\\dfrac{V}{X_C} - \\dfrac{V}{X_L}\\right)"]]}]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"上向きと下向きは同じ直線の上にあるので、〖打ち消し合います〗。大きい方が残ります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":2,"move":"a5","emph":["A4","A6","A5"]},{"text":"ここでは $I_C$ の方が大きいので、上向きが残ります。","at":{"強調":1.0},"after":[],"emph":["A5","Ic"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"残りと $I_R$ をベクトルで足すと、元の電流です。大きさは三平方の定理です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":3,"move":"a3","emph":["A2","A5","A3","Ir","I","Ic","Il"],"eq":[{"cont":false,"items":[["I = \\sqrt{I_R^2 + (I_C - I_L)^2}"]]}],"emphPre":["A2","A5","A3","Ir"]},{"text":"〖迷ったら、ベクトル図をかきます〗。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["A3","Ir","I","Ic","Il"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"Ir":["ira","ira:h","irt0","irt1"],"L":["l","lt0","lt1"],"Il":["ila","ila:h","ilt0","ilt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"Ic":["ica","ica:h","ict0","ict1"],"zhi":["u32s6pvL","u32s6pvw3","u32s6pvw5","u32s6pvw7","u32s6pvw9","u32s6pvw11","u32s6pvw13"],"zlo":["u32s6pvw2","u32s6pvw4","u32s6pvw6","u32s6pvw8","u32s6pvw10","u32s6pvw12","u32s6pvw14"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"a4":{"to":{"a4d":1},"dur":0.5},"a6":{"to":{"a6d":1},"dur":0.5},"a5":{"to":{"a5d":1},"dur":0.6},"a3":{"to":{"a3d":1},"dur":0.8}},"route":[]}},{"id":"t32s6x","scene":"t32s6x","kind":"u32s6pv","lab":{"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","ir":"{I}_R","il":"{I}_L","ic":"{I}_C","ref":true,"a1":"{V}","a1dot":true,"a1l":15,"a1g":0,"a2":["{I}_R","12"],"a2dot":true,"a2l":12,"a2g":0,"a2y":-0.04,"a4":"15","a4dot":true,"a4o":"a2","a4l":15,"a4g":90,"a6":"6","a6dot":true,"a6o":"a4","a6l":6,"a6g":-90,"a6x":0.03,"a5":["{I}_C-{I}_L","9"],"a5o":"a2","a5l":9,"a5g":90,"a5c":"red","a5x":-0.03,"a3":"15","a3dot":true,"a3l":15,"a3g":36.87},"viewbox":"312 340 1367 1004","band":{"want":"抵抗の電流 $I_R$","known":"$I_C = 15\\,\\mathrm{A},\\;\\; I_L = 6\\,\\mathrm{A},\\;\\; I = 15\\,\\mathrm{A}$","ans":"$I_R = 12\\,\\mathrm{A}$"},"narr":{"start":{"co":1,"a5d":0,"a5v":0,"a2v":0},"steps":[{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"求めるのは、抵抗に流れる電流 $I_R$ です。","at":{"強調":1.0},"after":[],"emph":["Ir"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"上向きの 15 A と下向きの 6 A は打ち消し合い、〖上向きに 9 A が残ります〗。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き","強調"],"route":1,"emph":["A5"],"eq":[{"cont":false,"items":[["15 - 6 = 9\\,\\mathrm{A}"]]}],"move":"a5","emphPre":["A4","A6"]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"斜めの辺が 15、縦の辺が 9 の直角三角形です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":2,"emph":["Ir","A2"],"eq":[{"cont":false,"items":[["I_R = \\sqrt{15^2 - 9^2}"],["= \\sqrt{144} = 12\\,\\mathrm{A}"]]}],"move":"ir","ans":true,"emphPre":["A3","A5","Ir"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"Ir":["ira","ira:h","irt0","irt1"],"L":["l","lt0","lt1"],"Il":["ila","ila:h","ilt0","ilt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"Ic":["ica","ica:h","ict0","ict1"],"zhi":["u32s6pvL","u32s6pvw3","u32s6pvw5","u32s6pvw7","u32s6pvw9","u32s6pvw11","u32s6pvw13"],"zlo":["u32s6pvw2","u32s6pvw4","u32s6pvw6","u32s6pvw8","u32s6pvw10","u32s6pvw12","u32s6pvw14"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"a5":{"to":{"a5d":1,"a5v":1},"dur":0.6},"ir":{"to":{"a2v":1},"dur":0.5}},"route":[]}}],"secs":[{"ex":{"text":"図のように、$30\\,\\Omega$ の抵抗とコンデンサを直列につなぎ、交流電源につないだ。電流は電源電圧より $\\dfrac{\\pi}{6}$ 進んでいた。コンデンサの容量性リアクタンスは何 Ω か。","fig":{"kind":"u32s1pz","L":{"src":"{V}","r":"{R}=30 Ω","c":"{X}_C","i":"{I}"},"P":{}},"ch":[{"t":"$30\\sqrt{3}\\,\\Omega$","v":"s2700","why":"60° の時の比。30° では $X_C$ は $R$ の $\\dfrac{1}{\\sqrt{3}}$ 倍"},{"t":"$10\\sqrt{3}\\,\\Omega$","v":"s300","why":""},{"t":"$20\\sqrt{3}\\,\\Omega$","v":"s1200","why":"斜めの辺（インピーダンスの大きさ）を答えた"},{"t":"$30\\,\\Omega$","v":"s900","why":"45° の時の値"}],"ans":1}},{"ex":{"text":"図のように、抵抗とコイルを並列につないで交流電源につなぐと、抵抗に $12\\,\\mathrm{A}$、コイルに $5\\,\\mathrm{A}$ の電流が流れた。電源から流れる電流の大きさは何 A か。","fig":{"kind":"u32s2pv","L":{"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","ir":"{I}_R","il":"{I}_L","ref":true,"a1":"{V}","a1dot":true,"a1l":14,"a1g":0,"a2":"12","a2dot":true,"a2l":12,"a2g":0,"a2y":-0.04,"a4":"5","a4dot":true,"a4o":"a2","a4l":5,"a4g":-90,"a3":"{I}","a3dot":true,"a3l":13,"a3g":-22.62},"P":{}},"ch":[{"t":"$17\\,\\mathrm{A}$","v":17,"why":"数字のまま足した。向きが違うのでベクトルで足す"},{"t":"$7\\,\\mathrm{A}$","v":7,"why":"引いた"},{"t":"$169\\,\\mathrm{A}$","v":169,"why":"2 乗して足したまま。$\\sqrt{\\;\\;}$ をとる"},{"t":"$13\\,\\mathrm{A}$","v":13,"why":""}],"ans":3}},{"ex":{"text":"図のように、$15\\,\\Omega$ の抵抗と、誘導性リアクタンス $20\\,\\Omega$ のコイルを並列につなぎ、$\\dot{V} = 60\\,\\mathrm{V}$ の交流電源につないだ。電源から流れる電流のベクトル $\\dot{I}$［A］はどれか。","fig":{"kind":"u32s3pv","L":{"src":"{V}=60 V","r":"{R}=15 Ω","l":"{X}_L=20 Ω","i":"{I}","ir":"{I}_R","il":"{I}_L"},"P":{}},"ch":[{"t":"$\\dot{I} = 4 + j3$","v":"4,3","why":"コイルの電流は $-j$（下向き）"},{"t":"$\\dot{I} = 4 - j3$","v":"4,-3","why":""},{"t":"$\\dot{I} = 3 - j4$","v":"3,-4","why":"抵抗の電流が j の付かない実数"},{"t":"$\\dot{I} = 7$","v":"7,0","why":"数字のまま足した。ベクトルで足す"}],"ans":1}},{"ex":{"text":"図のように、$20\\,\\Omega$ の抵抗と、誘導性リアクタンス $15\\,\\Omega$ のコイルを並列につないだ。回路のインピーダンスの大きさは何 Ω か。","fig":{"kind":"u32s4pz","L":{"src":"{V}","r":"{R}=20 Ω","l":"{X}_L=15 Ω","i":"{I}","ir":"{I}_R","il":"{I}_L","Z":"{Z}"},"P":{}},"ch":[{"t":"$35\\,\\Omega$","v":35,"why":"直列のように数字のまま足した"},{"t":"$25\\,\\Omega$","v":25,"why":"直列の時のインピーダンスの大きさ"},{"t":"$12\\,\\Omega$","v":12,"why":""},{"t":"$300\\,\\Omega$","v":300,"why":"掛けたまま。和分の積は和で割る"}],"ans":2}},{"ex":{"text":"図のように、$30\\,\\Omega$ の抵抗と、容量性リアクタンス $40\\,\\Omega$ のコンデンサを並列につなぎ、$\\dot{V} = 120\\,\\mathrm{V}$ の交流電源につないだ。電源から流れる電流のベクトル $\\dot{I}$［A］はどれか。","fig":{"kind":"u32s5pv","L":{"src":"{V}=120 V","r":"{R}=30 Ω","c":"{X}_C=40 Ω","i":"{I}","ir":"{I}_R","ic":"{I}_C"},"P":{}},"ch":[{"t":"$\\dot{I} = 4 + j3$","v":"4,3","why":""},{"t":"$\\dot{I} = 4 - j3$","v":"4,-3","why":"$-jX_C$ で割ると $+j$ になる（上向き）"},{"t":"$\\dot{I} = 3 + j4$","v":"3,4","why":"抵抗の電流が j の付かない実数"},{"t":"$\\dot{I} = 7$","v":"7,0","why":"数字のまま足した。ベクトルで足す"}],"ans":0}},{"ex":{"text":"図のように、抵抗・コイル・コンデンサを並列につなぎ、交流電源につないだ。コンデンサに $15\\,\\mathrm{A}$、コイルに $6\\,\\mathrm{A}$、電源から $15\\,\\mathrm{A}$ の電流が流れた。抵抗に流れる電流は何 A か。","fig":{"kind":"u32s6pv","L":{"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}=15 A","ir":"{I}_R","il":"{I}_L=6 A","ic":"{I}_C=15 A","ref":true,"a1":"{V}","a1dot":true,"a1l":15,"a1g":0,"a2":"{I}_R","a2dot":true,"a2l":12,"a2g":0,"a2y":-0.04,"a4":"15","a4dot":true,"a4o":"a2","a4l":15,"a4g":90,"a6":"6","a6dot":true,"a6o":"a4","a6l":6,"a6g":-90,"a6x":0.03,"a5":"{I}_C-{I}_L","a5o":"a2","a5l":9,"a5g":90,"a5c":"red","a5x":-0.03,"a3":"15","a3dot":true,"a3l":15,"a3g":36.87},"P":{}},"ch":[{"t":"$6\\,\\mathrm{A}$","v":6,"why":"15 から 9 を数字のまま引いた。三平方の定理で出す"},{"t":"$12\\,\\mathrm{A}$","v":12,"why":""},{"t":"$144\\,\\mathrm{A}$","v":144,"why":"2 乗して引いたまま。$\\sqrt{\\;\\;}$ をとる"},{"t":"$9\\,\\mathrm{A}$","v":9,"why":"打ち消した残り（$I_C - I_L$）を答えた"}],"ans":1}}],"past":[]}};
});
