/* 単元35「交流ブリッジ」（textbook/make_tb.py が作る。手で直さない） */
TB_REG(35, function(H){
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
// ---- 35-1 消費電力は抵抗だけ の図（※ textbook/gen/make_section.py が textbook/gen/data/u35_s1.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U35S1K = {
  pw: {"vars":[],"items":[{"t":"w","id":"u35s1pwL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u35s1pww2","pts":[[478,810],[761.5,810]],"vis":[],"dash":0},{"t":"w","id":"u35s1pww3","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u35s1pww4","pts":[[761.5,810],[1045,810]],"vis":[],"dash":0},{"t":"w","id":"u35s1pww5","pts":[[478,360],[478,573]],"vis":[],"dash":0},{"t":"w","id":"u35s1pww6","pts":[[478,597],[478,810]],"vis":[],"dash":0},{"t":"w","id":"u35s1pww7","pts":[[761.5,415],[761.5,480]],"vis":[],"dash":0},{"t":"w","id":"u35s1pww8","pts":[[761.5,540],[761.5,650]],"vis":[],"dash":0},{"t":"w","id":"u35s1pww9","pts":[[761.5,710],[761.5,755]],"vis":[],"dash":0},{"t":"w","id":"u35s1pww10","pts":[[761.5,360],[761.5,415]],"vis":[],"dash":0},{"t":"w","id":"u35s1pww11","pts":[[761.5,755],[761.5,810]],"vis":[],"dash":0},{"t":"w","id":"u35s1pww12","pts":[[1045,455],[1045,500]],"vis":[],"dash":0},{"t":"w","id":"u35s1pww13","pts":[[1045,560],[1045,630]],"vis":[],"dash":0},{"t":"w","id":"u35s1pww14","pts":[[1045,690],[1045,715]],"vis":[],"dash":0},{"t":"w","id":"u35s1pww15","pts":[[1045,360],[1045,455]],"vis":[],"dash":0},{"t":"w","id":"u35s1pww16","pts":[[1045,715],[1045,810]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":573,"xm":478,"ym":597,"vis":[],"side":-1,"lab":[516.34,585,"start"],"f":"ac"},{"t":"r","k":"r1","x":761.5,"y":510,"dir":"v","vis":[],"lab":[781.84,510,"start"]},{"t":"v","k":"vr1","x":761.5,"y":510,"dir":"v","side":-1,"hi":-1,"vis":[],"elem":"r1","lab":[676.5,510,"end"]},{"t":"cap","k":"c1","x":761.5,"y":680,"dir":"v","vis":[],"lab":[787.84,680,"start"],"fh":1,"f":"cap","F":38.9},{"t":"v","k":"vc1","x":761.5,"y":680,"dir":"v","side":-1,"hi":-1,"vis":[],"elem":"c1","lab":[676.5,680,"end"]},{"t":"r","k":"r2","x":1045,"y":530,"dir":"v","vis":[],"lab":[1024.66,556,"end"]},{"t":"ind","k":"l2","x":1045,"y":660,"dir":"v","vis":[],"lab":[1024.66,634,"end"],"f":"ind","cd":1},{"t":"d","id":"u35s1pwj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u35s1pwj11","x":761.5,"y":810,"vis":[]},{"t":"i","k":"i","x0":461,"y0":561.5,"x1":461,"y1":521.5,"lab":[444.66,541.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"i1","x0":744.5,"y0":427.5,"x1":744.5,"y1":467.5,"lab":[728.16,407.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"i2","x0":1062,"y0":457.5,"x1":1062,"y1":497.5,"lab":[1078.34,477.5,"start"],"vis":[],"ax":"v","sd":1,"io":1}],"flows":[],"base":110,"von":["src","vc1","vr1"],"bands":"never","pts":[],"net":[["E","src","n1","n4",1,[]],["R","r1","n1","n7",1,[]],["R","c1","n7","n4",1,[]],["R","r2","n1","n8",1,[]],["R","l2","n8","n4",0,[]]]}
};
function tbU35s1pw(d, p, L){ tbFig_Draw(d, p, L, U35S1K.pw); }
// ---- 35-2 平衡条件 の図（※ textbook/gen/make_section.py が textbook/gen/data/u35_s2.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U35S2K = {
  br: {"vars":[],"items":[{"t":"w","id":"u35s2brL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw2","pts":[[478,670],[761.5,670]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw3","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw4","pts":[[761.5,670],[1045,670]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw5","pts":[[478,360],[478,503]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw6","pts":[[478,527],[478,670]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw7","pts":[[761.5,360],[761.5,407.5]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw8","pts":[[761.5,467.5],[761.5,515]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw9","pts":[[761.5,515],[761.5,562.5]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw10","pts":[[761.5,622.5],[761.5,670]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw11","pts":[[1045,360],[1045,407.5]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw12","pts":[[1045,467.5],[1045,515]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw13","pts":[[1045,515],[1045,562.5]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw14","pts":[[1045,622.5],[1045,670]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw15","pts":[[793.25,515],[823.25,515]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw16","pts":[[823.25,515],[881.25,515]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw17","pts":[[925.25,515],[983.25,515]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw18","pts":[[983.25,515],[1013.25,515]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw19","pts":[[761.5,515],[793.25,515]],"vis":[],"dash":0},{"t":"w","id":"u35s2brw20","pts":[[1013.25,515],[1045,515]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":503,"xm":478,"ym":527,"vis":[],"side":-1,"lab":[515.96,515,"start"],"f":"ac"},{"t":"r","k":"z1","x":761.5,"y":437.5,"dir":"v","vis":[],"lab":[781.46,429.5,"start"]},{"t":"r","k":"z3","x":761.5,"y":592.5,"dir":"v","vis":[],"lab":[781.46,592.5,"start"]},{"t":"r","k":"z2","x":1045,"y":437.5,"dir":"v","vis":[],"lab":[1025.04,437.5,"end"]},{"t":"r","k":"z4","x":1045,"y":592.5,"dir":"v","vis":[],"lab":[1025.04,592.5,"end"]},{"t":"p","k":"a","x":823.25,"y":515,"dir":"h","vis":[],"node":"n7","side":1,"nl":[823.25,543.94,null]},{"t":"g","k":"g","x":903.25,"y":515,"dir":"h","vis":[],"side":1,"lab":[903.25,468.02,null]},{"t":"p","k":"b","x":983.25,"y":515,"dir":"h","vis":[],"node":"n8","side":1,"nl":[983.25,543.94,null]},{"t":"d","id":"u35s2brj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u35s2brj7","x":761.5,"y":515,"vis":[]},{"t":"d","id":"u35s2brj10","x":761.5,"y":670,"vis":[]},{"t":"d","id":"u35s2brj20","x":1045,"y":515,"vis":[]}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":["a","b"],"net":[["E","src","n1","n4",1,[]],["R","z1","n1","n7",1,[]],["R","z3","n7","n4",1,[]],["R","z2","n1","n8",1,[]],["R","z4","n8","n4",1,[]],["G","g","n7","n8",1,[]]]}
};
function tbU35s2br(d, p, L){ tbFig_Draw(d, p, L, U35S2K.br); }
// ---- 35-3 並列の辺をまとめる の図（※ textbook/gen/make_section.py が textbook/gen/data/u35_s3.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U35S3K = {
  br: {"vars":[],"items":[{"t":"w","id":"u35s3brL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw2","pts":[[478,800],[761.5,800]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw3","pts":[[761.5,360],[1083.31,360]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw4","pts":[[761.5,800],[1083.31,800]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw5","pts":[[478,360],[478,568]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw6","pts":[[478,592],[478,800]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw7","pts":[[761.5,360],[761.5,440]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw8","pts":[[761.5,500],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw9","pts":[[761.5,580],[761.5,613]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw10","pts":[[761.5,767],[761.5,800]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw11","pts":[[676.5,613],[846.5,613]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw12","pts":[[676.5,767],[846.5,767]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw13","pts":[[676.5,613],[676.5,660]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw14","pts":[[676.5,720],[676.5,767]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw15","pts":[[846.5,613],[846.5,660]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw16","pts":[[846.5,720],[846.5,767]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw17","pts":[[1083.31,360],[1083.31,385]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw18","pts":[[1083.31,445],[1083.31,495]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw19","pts":[[1083.31,555],[1083.31,580]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw20","pts":[[1083.31,580],[1083.31,660]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw21","pts":[[1083.31,720],[1083.31,800]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw22","pts":[[812.4,580],[842.4,580]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw23","pts":[[842.4,580],[900.4,580]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw24","pts":[[944.4,580],[1002.4,580]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw25","pts":[[1002.4,580],[1032.4,580]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw26","pts":[[761.5,580],[812.4,580]],"vis":[],"dash":0},{"t":"w","id":"u35s3brw27","pts":[[1032.4,580],[1083.31,580]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":568,"xm":478,"ym":592,"vis":[],"side":-1,"lab":[516.12,580,"start"],"f":"ac"},{"t":"r","k":"r1","x":761.5,"y":470,"dir":"v","vis":[],"lab":[781.62,470,"start"]},{"t":"r","k":"r3","x":676.5,"y":690,"dir":"v","vis":[],"lab":[696.62,690,"start"]},{"t":"cap","k":"c","x":846.5,"y":690,"dir":"v","vis":[],"lab":[872.62,690,"start"],"fh":1,"f":"cap","F":35.3},{"t":"d","id":"u35s3brj120","x":761.5,"y":613,"vis":[]},{"t":"d","id":"u35s3brj221","x":761.5,"y":767,"vis":[]},{"t":"r","k":"r2","x":1083.31,"y":415,"dir":"v","vis":[],"lab":[1103.42,415,"start"]},{"t":"ind","k":"l","x":1083.31,"y":525,"dir":"v","vis":[],"lab":[1063.19,485,"end"],"f":"ind","cd":1},{"t":"r","k":"r4","x":1083.31,"y":690,"dir":"v","vis":[],"lab":[1103.42,690,"start"]},{"t":"p","k":"a","x":842.4,"y":580,"dir":"h","vis":[],"node":"n7","side":1,"nl":[868.4,610.45,null]},{"t":"g","k":"g","x":922.4,"y":580,"dir":"h","vis":[],"side":1,"lab":[922.4,531.66,null]},{"t":"p","k":"b","x":1002.4,"y":580,"dir":"h","vis":[],"node":"n8","side":1,"nl":[1002.4,610.45,null]},{"t":"d","id":"u35s3brj8","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u35s3brj11","x":761.5,"y":580,"vis":[]},{"t":"d","id":"u35s3brj12","x":761.5,"y":613,"vis":[]},{"t":"d","id":"u35s3brj13","x":761.5,"y":767,"vis":[]},{"t":"d","id":"u35s3brj14","x":761.5,"y":800,"vis":[]},{"t":"d","id":"u35s3brj30","x":1083.31,"y":580,"vis":[]}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":["a","b"],"net":[["E","src","n1","n4",1,[]],["R","r1","n1","n7",1,[]],["R","r3","n7","n4",1,[]],["R","c","n7","n4",1,[]],["R","r2","n1","n9",1,[]],["R","l","n9","n8",0,[]],["R","r4","n8","n4",1,[]],["G","g","n7","n8",1,[]]]},
  pc: {"vars":[],"items":[{"t":"w","id":"u35s3pcL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u35s3pcw2","pts":[[478,580],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u35s3pcw3","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u35s3pcw4","pts":[[761.5,580],[1045,580]],"vis":[],"dash":0},{"t":"w","id":"u35s3pcw5","pts":[[478,360],[478,458]],"vis":[],"dash":0},{"t":"w","id":"u35s3pcw6","pts":[[478,482],[478,580]],"vis":[],"dash":0},{"t":"w","id":"u35s3pcw7","pts":[[761.5,360],[761.5,440]],"vis":[],"dash":0},{"t":"w","id":"u35s3pcw8","pts":[[761.5,500],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u35s3pcw9","pts":[[1045,360],[1045,440]],"vis":[],"dash":0},{"t":"w","id":"u35s3pcw10","pts":[[1045,500],[1045,580]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[],"side":-1,"lab":[515.96,470,"start"],"f":"ac"},{"t":"r","k":"r","x":761.5,"y":470,"dir":"v","vis":[],"lab":[781.46,470,"start"]},{"t":"cap","k":"c","x":1045,"y":470,"dir":"v","vis":[],"lab":[1025.04,430,"end"],"fh":1,"f":"cap","F":32.7},{"t":"d","id":"u35s3pcj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u35s3pcj7","x":761.5,"y":580,"vis":[]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[445,426.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n4",1,[]],["R","r","n1","n4",1,[]],["R","c","n1","n4",1,[]]]},
  pl: {"vars":[],"items":[{"t":"w","id":"u35s3plL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u35s3plw2","pts":[[478,580],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u35s3plw3","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u35s3plw4","pts":[[761.5,580],[1045,580]],"vis":[],"dash":0},{"t":"w","id":"u35s3plw5","pts":[[478,360],[478,458]],"vis":[],"dash":0},{"t":"w","id":"u35s3plw6","pts":[[478,482],[478,580]],"vis":[],"dash":0},{"t":"w","id":"u35s3plw7","pts":[[761.5,360],[761.5,440]],"vis":[],"dash":0},{"t":"w","id":"u35s3plw8","pts":[[761.5,500],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u35s3plw9","pts":[[1045,360],[1045,440]],"vis":[],"dash":0},{"t":"w","id":"u35s3plw10","pts":[[1045,500],[1045,580]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[],"side":-1,"lab":[440.38,470,"end"],"f":"ac"},{"t":"r","k":"r","x":761.5,"y":470,"dir":"v","vis":[],"lab":[781.12,470,"start"]},{"t":"ind","k":"l","x":1045,"y":470,"dir":"v","vis":[],"lab":[1025.38,430,"end"],"f":"ind","cd":1},{"t":"d","id":"u35s3plj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u35s3plj7","x":761.5,"y":580,"vis":[]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[445,426.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n4",1,[]],["R","r","n1","n4",1,[]],["R","l","n1","n4",0,[]]]}
};
function tbU35s3br(d, p, L){ tbFig_Draw(d, p, L, U35S3K.br); }
function tbU35s3pc(d, p, L){ tbFig_Draw(d, p, L, U35S3K.pc); }
function tbU35s3pl(d, p, L){ tbFig_Draw(d, p, L, U35S3K.pl); }
// ---- 35-4 実部と虚部に分ける の図（※ textbook/gen/make_section.py が textbook/gen/data/u35_s4.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U35S4K = {
  br: {"vars":[],"items":[{"t":"w","id":"u35s4brL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw2","pts":[[478,800],[761.5,800]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw3","pts":[[761.5,360],[1254.43,360]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw4","pts":[[761.5,800],[1254.43,800]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw5","pts":[[478,360],[478,568]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw6","pts":[[478,592],[478,800]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw7","pts":[[761.5,360],[761.5,440]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw8","pts":[[761.5,500],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw9","pts":[[761.5,580],[761.5,613]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw10","pts":[[761.5,767],[761.5,800]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw11","pts":[[594.02,613],[928.98,613]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw12","pts":[[594.02,767],[928.98,767]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw13","pts":[[594.02,613],[594.02,660]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw14","pts":[[594.02,720],[594.02,767]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw15","pts":[[928.98,613],[928.98,660]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw16","pts":[[928.98,720],[928.98,767]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw17","pts":[[1254.43,360],[1254.43,385]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw18","pts":[[1254.43,445],[1254.43,495]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw19","pts":[[1254.43,555],[1254.43,580]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw20","pts":[[1254.43,580],[1254.43,660]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw21","pts":[[1254.43,720],[1254.43,800]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw22","pts":[[897.97,580],[927.97,580]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw23","pts":[[927.97,580],[985.97,580]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw24","pts":[[1029.97,580],[1087.97,580]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw25","pts":[[1087.97,580],[1117.97,580]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw26","pts":[[761.5,580],[897.97,580]],"vis":[],"dash":0},{"t":"w","id":"u35s4brw27","pts":[[1117.97,580],[1254.43,580]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":568,"xm":478,"ym":592,"vis":[],"side":-1,"lab":[516.57,580,"start"],"f":"ac"},{"t":"r","k":"r1","x":761.5,"y":470,"dir":"v","vis":[],"lab":[782.07,470,"start"]},{"t":"r","k":"r3","x":594.02,"y":690,"dir":"v","vis":[],"lab":[614.59,690,"start"]},{"t":"cap","k":"c","x":928.98,"y":690,"dir":"v","vis":[],"lab":[955.54,690,"start"],"fh":1,"f":"cap","F":42.8},{"t":"d","id":"u35s4brj120","x":761.5,"y":613,"vis":[]},{"t":"d","id":"u35s4brj221","x":761.5,"y":767,"vis":[]},{"t":"r","k":"r2","x":1254.43,"y":415,"dir":"v","vis":[],"lab":[1233.86,415,"end"]},{"t":"ind","k":"l","x":1254.43,"y":525,"dir":"v","vis":[],"lab":[1275,525,"start"],"f":"ind","cd":1},{"t":"r","k":"r4","x":1254.43,"y":690,"dir":"v","vis":[],"lab":[1233.86,746,"end"]},{"t":"p","k":"a","x":927.97,"y":580,"dir":"h","vis":[],"node":"n7","side":1,"nl":[953.97,614.83,null]},{"t":"g","k":"g","x":1007.97,"y":580,"dir":"h","vis":[],"side":1,"lab":[1007.97,527.74,null]},{"t":"p","k":"b","x":1087.97,"y":580,"dir":"h","vis":[],"node":"n8","side":1,"nl":[1087.97,614.83,null]},{"t":"d","id":"u35s4brj8","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u35s4brj11","x":761.5,"y":580,"vis":[]},{"t":"d","id":"u35s4brj12","x":761.5,"y":613,"vis":[]},{"t":"d","id":"u35s4brj13","x":761.5,"y":767,"vis":[]},{"t":"d","id":"u35s4brj14","x":761.5,"y":800,"vis":[]},{"t":"d","id":"u35s4brj30","x":1254.43,"y":580,"vis":[]}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":["a","b"],"net":[["E","src","n1","n4",1,[]],["R","r1","n1","n7",1,[]],["R","r3","n7","n4",1,[]],["R","c","n7","n4",1,[]],["R","r2","n1","n9",1,[]],["R","l","n9","n8",0,[]],["R","r4","n8","n4",1,[]],["G","g","n7","n8",1,[]]]},
  bw: {"vars":[],"items":[{"t":"w","id":"u35s4bwL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww2","pts":[[478,800],[761.5,800]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww3","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww4","pts":[[761.5,800],[1045,800]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww5","pts":[[478,360],[478,568]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww6","pts":[[478,592],[478,800]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww7","pts":[[761.5,360],[761.5,385]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww8","pts":[[761.5,445],[761.5,495]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww9","pts":[[761.5,555],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww10","pts":[[761.5,580],[761.5,660]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww11","pts":[[761.5,720],[761.5,800]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww12","pts":[[1045,360],[1045,440]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww13","pts":[[1045,500],[1045,580]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww14","pts":[[1045,580],[1045,605]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww15","pts":[[1045,665],[1045,715]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww16","pts":[[1045,775],[1045,800]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww17","pts":[[793.25,580],[823.25,580]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww18","pts":[[823.25,580],[881.25,580]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww19","pts":[[925.25,580],[983.25,580]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww20","pts":[[983.25,580],[1013.25,580]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww21","pts":[[761.5,580],[793.25,580]],"vis":[],"dash":0},{"t":"w","id":"u35s4bww22","pts":[[1013.25,580],[1045,580]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":568,"xm":478,"ym":592,"vis":[],"side":-1,"lab":[440.38,580,"end"],"f":"ac"},{"t":"r","k":"r1","x":761.5,"y":415,"dir":"v","vis":[],"lab":[781.12,415,"start"]},{"t":"ind","k":"l","x":761.5,"y":525,"dir":"v","vis":[],"lab":[781.12,525,"start"],"f":"ind","cd":1},{"t":"r","k":"r3","x":761.5,"y":690,"dir":"v","vis":[],"lab":[781.12,690,"start"]},{"t":"r","k":"r2","x":1045,"y":470,"dir":"v","vis":[],"lab":[1025.38,470,"end"]},{"t":"r","k":"r4","x":1045,"y":635,"dir":"v","vis":[],"lab":[1025.38,635,"end"]},{"t":"cap","k":"c","x":1045,"y":745,"dir":"v","vis":[],"lab":[1019.38,745,"end"],"fh":1,"f":"cap","F":27},{"t":"p","k":"a","x":823.25,"y":580,"dir":"h","vis":[],"node":"n7","side":1,"nl":[823.25,605.66,null]},{"t":"g","k":"g","x":903.25,"y":580,"dir":"h","vis":[],"side":1,"lab":[903.25,535.96,null]},{"t":"p","k":"b","x":983.25,"y":580,"dir":"h","vis":[],"node":"n9","side":1,"nl":[983.25,605.66,null]},{"t":"d","id":"u35s4bwj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u35s4bwj9","x":761.5,"y":580,"vis":[]},{"t":"d","id":"u35s4bwj12","x":761.5,"y":800,"vis":[]},{"t":"d","id":"u35s4bwj22","x":1045,"y":580,"vis":[]}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":["a","b"],"net":[["E","src","n1","n4",1,[]],["R","r1","n1","n8",1,[]],["R","l","n8","n7",0,[]],["R","r3","n7","n4",1,[]],["R","r2","n1","n9",1,[]],["R","r4","n9","n10",1,[]],["R","c","n10","n4",1,[]],["G","g","n7","n9",1,[]]]}
};
function tbU35s4br(d, p, L){ tbFig_Draw(d, p, L, U35S4K.br); }
function tbU35s4bw(d, p, L){ tbFig_Draw(d, p, L, U35S4K.bw); }
var KINDS = {u35s1pw: tbU35s1pw, u35s2br: tbU35s2br, u35s3br: tbU35s3br, u35s3pc: tbU35s3pc, u35s3pl: tbU35s3pl, u35s4br: tbU35s4br, u35s4bw: tbU35s4bw};
// 電流の点の通り道（＋極から出る向き）。点の間隔＝base / I（I＝その道の電流の比）
var FLOWK = {
  // 35-1 の図は電流が流れないので載せない,
  // 35-2 の図は電流が流れないので載せない,
  // 35-3 の図は電流が流れないので載せない,
  // 35-4 の図は電流が流れないので載せない
};

// 35-1 消費電力は抵抗だけ の練習（※ textbook/gen/make_section.py が textbook/gen/data/u35_s1.py から作った。手で直さない（データを直して作り直す）。）
function tbU35s1_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU35s1_ratio(a){ var g = a.reduce(function(x, y){ return tbU35s1_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU35s1_par(a, b){ return a * b / (a + b); }
function tbU35s1_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU35s1_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU35s1_Qv(r){
  var gcd = tbU35s1_gcd, ratio = tbU35s1_ratio, par = tbU35s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I1 = pick(r, [1,2,3,4,5]);
    var R1 = pick(r, [3,4,5,6,8,9,12,15,16,20,24]);
    var X1 = pick(r, [3,4,5,6,8,9,12,15,16,20,24]);
    var Vc = (I1 * X1);
    var Vr = (I1 * R1);
    var V = (I1 * Math.sqrt(R1 * R1 + X1 * X1));
    if (!(R1 != X1 && Math.abs(Math.sqrt(R1 * R1 + X1 * X1) - Math.round(Math.sqrt(R1 * R1 + X1 * X1))) < 1e-9)) continue;
    var ok = (V);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU35s1_three(ok, [{x: (Vr + Vc), why: "数字のまま足した。直角なのでベクトルで足す"}, {x: (Vc), why: "コンデンサの電圧のまま"}, {x: (Vr), why: "抵抗の電圧のまま"}, {x: (Math.abs(Vc - Vr)), why: "引いた。ベクトルで足す"}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    return {form: "u35s1v", text: "図の回路で、左の道の抵抗は $R_1 = " + fmt(R1) + "\\,\\Omega$、コンデンサの容量性リアクタンスは $X_C = " + fmt(X1) + "\\,\\Omega$ で、コンデンサの電圧は $" + fmt(Vc) + "\\,\\mathrm{V}$ であった。電源の電圧は何 V か。", fig: {kind: "u35s1pw", L: tbU35s1_fig({"src":"{V}","r1":"{R}_1","c1":"{X}_C","r2":"{R}_2","l2":"{X}_L","i1":"{I}_1","i2":"{I}_2","vc1":"{V}_C","vr1":"{V}_R","i":"{I}"}, [["r1", "{R}_1=" + qf(R1, "O")], ["c1", "{X}_C=" + qf(X1, "O")], ["vc1", "{V}_C=" + qf(Vc, "V")], ["r2", "{R}_2"], ["l2", "{X}_L"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["起点はコンデンサ。$I_1 = \\dfrac{" + fmt(Vc) + "}{" + fmt(X1) + "} = " + fmt(I1) + "\\,\\mathrm{A}$、$V_R = " + fmt(I1) + " \\times " + fmt(R1) + " = " + fmt(Vr) + "\\,\\mathrm{V}$", "直角なのでベクトルで足す。$V = \\sqrt{" + fmt(Vr) + "^2 + " + fmt(Vc) + "^2} = " + qv(ok, "V") + "$"], chk: {form: "u35s1v", p: {I1: I1, R1: R1, X1: X1}}};
  }
  throw new Error("u35s1v：条件に合う数字が見つからない");
}
function tbU35s1_Qp(r){
  var gcd = tbU35s1_gcd, ratio = tbU35s1_ratio, par = tbU35s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I1 = pick(r, [1,2,3,4,5]);
    var I2 = pick(r, [1,2,3,4,5]);
    var R1 = pick(r, [3,4,5,6,8,9,12,15,16,20,24]);
    var R2 = pick(r, [3,4,5,6,8,9,12,15,16,20,24]);
    var X1 = pick(r, [3,4,5,6,8,9,12,15,16,20,24]);
    var X2 = pick(r, [3,4,5,6,8,9,12,15,16,20,24]);
    if (!(R1 != X1 && R2 != X2 && R1 != R2)) continue;
    var ok = (I1 * I1 * R1 + I2 * I2 * R2);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU35s1_three(ok, [{x: (I1 * I1 * (R1 + X1) + I2 * I2 * (R2 + X2)), why: "リアクタンスの電力も足した。消費電力は抵抗の電力だけ"}, {x: (I1 * I1 * R1), why: "片方の道の抵抗だけ。両方の抵抗の電力を足す"}, {x: (I1 * R1 + I2 * R2), why: "$I$ を1回しかかけていない。$I^2R$"}, {x: ((I1 + I2) * (I1 + I2) * (R1 + R2)), why: "電流と抵抗をまとめて足した。道ごとに出して足す"}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    return {form: "u35s1p", text: "図の回路で、左の道に $" + fmt(I1) + "\\,\\mathrm{A}$、右の道に $" + fmt(I2) + "\\,\\mathrm{A}$ の電流が流れた。$R_1 = " + fmt(R1) + "\\,\\Omega$、$X_C = " + fmt(X1) + "\\,\\Omega$、$R_2 = " + fmt(R2) + "\\,\\Omega$、$X_L = " + fmt(X2) + "\\,\\Omega$ である。回路全体の消費電力は何 W か。", fig: {kind: "u35s1pw", L: tbU35s1_fig({"src":"{V}","r1":"{R}_1","c1":"{X}_C","r2":"{R}_2","l2":"{X}_L","i1":"{I}_1","i2":"{I}_2","vc1":"{V}_C","vr1":"{V}_R","i":"{I}"}, [["r1", "{R}_1=" + qf(R1, "O")], ["c1", "{X}_C=" + qf(X1, "O")], ["r2", "{R}_2=" + qf(R2, "O")], ["l2", "{X}_L=" + qf(X2, "O")], ["i1", "{I}_1=" + qf(I1, "A")], ["i2", "{I}_2=" + qf(I2, "A")], ["vc1", null], ["vr1", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["消費電力は抵抗の電力だけ。$P = I_1^2R_1 + I_2^2R_2$", "$P = " + fmt(I1) + "^2 \\times " + fmt(R1) + " + " + fmt(I2) + "^2 \\times " + fmt(R2) + " = " + qv(ok, "W") + "$"], chk: {form: "u35s1p", p: {I1: I1, I2: I2, R1: R1, R2: R2, X1: X1, X2: X2}}};
  }
  throw new Error("u35s1p：条件に合う数字が見つからない");
}
function tbU35s1_Qvp2(r){
  var gcd = tbU35s1_gcd, ratio = tbU35s1_ratio, par = tbU35s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I1 = pick(r, [1,2,3,4,5]);
    var R1 = pick(r, [3,4,5,6,8,9,12,15,16,20,24]);
    var X1 = pick(r, [3,4,5,6,8,9,12,15,16,20,24]);
    var R2 = pick(r, [3,4,5,6,8,9,12,15,16,20,24]);
    var X2 = pick(r, [3,4,5,6,8,9,12,15,16,20,24]);
    var Vc = (I1 * X1);
    var V = (I1 * Math.sqrt(R1 * R1 + X1 * X1));
    var Z2 = (Math.sqrt(R2 * R2 + X2 * X2));
    var I2 = (I1 * Math.sqrt(R1 * R1 + X1 * X1) / Math.sqrt(R2 * R2 + X2 * X2));
    if (!(R1 != X1 && R2 != X2 && Math.abs(Math.sqrt(R1 * R1 + X1 * X1) - Math.round(Math.sqrt(R1 * R1 + X1 * X1))) < 1e-9 && Math.abs(Math.sqrt(R2 * R2 + X2 * X2) - Math.round(Math.sqrt(R2 * R2 + X2 * X2))) < 1e-9 && nice(I2) && Number.isInteger(I2 * I2 * R2))) continue;
    var ok = (I1 * I1 * R1 + I2 * I2 * R2);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU35s1_three(ok, [{x: (I1 * I1 * (R1 + X1) + I2 * I2 * (R2 + X2)), why: "リアクタンスの電力も足した。消費電力は抵抗の電力だけ"}, {x: (I1 * I1 * R1), why: "左の道の抵抗だけ。右の道の抵抗の電力も足す"}, {x: (I2 * I2 * R2), why: "右の道の抵抗だけ。左の道の抵抗の電力も足す"}, {x: (V * (I1 + I2)), why: "電源の電圧と2つの電流を数字のまま足してかけた"}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    return {form: "u35s1vp2", text: "図の回路で、$R_1 = " + fmt(R1) + "\\,\\Omega$、$X_C = " + fmt(X1) + "\\,\\Omega$、$R_2 = " + fmt(R2) + "\\,\\Omega$、$X_L = " + fmt(X2) + "\\,\\Omega$ で、コンデンサの電圧は $" + fmt(Vc) + "\\,\\mathrm{V}$ であった。回路全体の消費電力は何 W か。", fig: {kind: "u35s1pw", L: tbU35s1_fig({"src":"{V}","r1":"{R}_1","c1":"{X}_C","r2":"{R}_2","l2":"{X}_L","i1":"{I}_1","i2":"{I}_2","vc1":"{V}_C","vr1":"{V}_R","i":"{I}"}, [["r1", "{R}_1=" + qf(R1, "O")], ["c1", "{X}_C=" + qf(X1, "O")], ["vc1", "{V}_C=" + qf(Vc, "V")], ["r2", "{R}_2=" + qf(R2, "O")], ["l2", "{X}_L=" + qf(X2, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_1 = \\dfrac{" + fmt(Vc) + "}{" + fmt(X1) + "} = " + fmt(I1) + "\\,\\mathrm{A}$、$V = " + fmt(I1) + " \\times \\sqrt{" + fmt(R1) + "^2 + " + fmt(X1) + "^2} = " + fmt(V) + "\\,\\mathrm{V}$", "$I_2 = \\dfrac{" + fmt(V) + "}{\\sqrt{" + fmt(R2) + "^2 + " + fmt(X2) + "^2}} = \\dfrac{" + fmt(V) + "}{" + fmt(Z2) + "} = " + fmt(I2) + "\\,\\mathrm{A}$", "$P = " + fmt(I1) + "^2 \\times " + fmt(R1) + " + " + fmt(I2) + "^2 \\times " + fmt(R2) + " = " + qv(ok, "W") + "$"], chk: {form: "u35s1vp2", p: {I1: I1, R1: R1, X1: X1, R2: R2, X2: X2}}};
  }
  throw new Error("u35s1vp2：条件に合う数字が見つからない");
}
// 35-2 平衡条件 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u35_s2.py から作った。手で直さない（データを直して作り直す）。）
function tbU35s2_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU35s2_ratio(a){ var g = a.reduce(function(x, y){ return tbU35s2_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU35s2_par(a, b){ return a * b / (a + b); }
function tbU35s2_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU35s2_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU35s2_Qpair(r){
  var gcd = tbU35s2_gcd, ratio = tbU35s2_ratio, par = tbU35s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R1 = pick(r, [1,2,3,4]);
    var X1 = pick(r, [1,2,3,5]);
    var R2 = pick(r, [2,3,5,7]);
    var R3 = pick(r, [2,4,6,9]);
    if (!(R1 * R1 + X1 * X1 != R2 * R3)) continue;
    var _c = choices(r, [{t: "$\\dot{Z}_1\\dot{Z}_4 = \\dot{Z}_2\\dot{Z}_3$", v: "a"}, {t: "$\\dot{Z}_1\\dot{Z}_2 = \\dot{Z}_3\\dot{Z}_4$", v: "b", why: "上の2つは向かい合わない。斜めに向かい合う組をかける"}, {t: "$\\dot{Z}_1\\dot{Z}_3 = \\dot{Z}_2\\dot{Z}_4$", v: "c", why: "同じ縦の列の2つは向かい合わない"}, {t: "$\\dot{Z}_1 + \\dot{Z}_4 = \\dot{Z}_2 + \\dot{Z}_3$", v: "d", why: "足し算ではない。積が等しい時に平衡する"}]);
    return {form: "u35s2pair", text: "図の交流ブリッジで、各辺のインピーダンスを $\\dot{Z}_1$〜$\\dot{Z}_4$ とする。ブリッジが平衡する条件はどれか。", fig: {kind: "u35s2br", L: tbU35s2_fig({"z1":"{Z}_1","z2":"{Z}_2","z3":"{Z}_3","z4":"{Z}_4","g":"G","pa":{"v":""},"pb":{"v":""},"src":"{V}"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dot{Z}_1$ と $\\dot{Z}_4$、$\\dot{Z}_2$ と $\\dot{Z}_3$ が向かい合う", "$\\dot{Z}_1\\dot{Z}_4 = \\dot{Z}_2\\dot{Z}_3$"], chk: {form: "u35s2pair", p: {R1: R1, X1: X1, R2: R2, R3: R3}}};
  }
  throw new Error("u35s2pair：条件に合う数字が見つからない");
}
function tbU35s2_Qz4(r){
  var gcd = tbU35s2_gcd, ratio = tbU35s2_ratio, par = tbU35s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R1 = pick(r, [1,2,3,4,6,8]);
    var X1 = pick(r, [1,2,3,4,6,8]);
    var R2 = pick(r, [2,3,4,5,6,10]);
    var R3 = pick(r, [2,3,4,5,6,10]);
    var d = (R1 * R1 + X1 * X1);
    var a = (R2 * R3 * R1 / (R1 * R1 + X1 * X1));
    var b = (R2 * R3 * X1 / (R1 * R1 + X1 * X1));
    if (!(R1 != X1 && nice(R2 * R3 / R1) && nice(R2 * R3 / X1) && nice(R1 * R2 / R3) && nice(X1 * R2 / R3) && !(Math.abs(a - R1 * R2 / R3) < 1e-9 && Math.abs(b - X1 * R2 / R3) < 1e-9) && nice(R2 * R3 * R1 / (R1 * R1 + X1 * X1)) && nice(R2 * R3 * X1 / (R1 * R1 + X1 * X1)) && R2 * R3 * R1 / (R1 * R1 + X1 * X1) != R2 * R3 * X1 / (R1 * R1 + X1 * X1))) continue;
    var _c = choices(r, [{t: "$\\dot{Z}_4 = " + fmt(a) + " - j" + fmt(b) + "$", v: fmt(a) + "," + fmt(-b)}, {t: "$\\dot{Z}_4 = " + fmt(a) + " + j" + fmt(b) + "$", v: fmt(a) + "," + fmt(b), why: "分母の $j$ を消す時に、符号が逆になる"}, {t: "$\\dot{Z}_4 = " + fmt(R2 * R3 / R1) + " - j" + fmt(R2 * R3 / X1) + "$", v: fmt(R2 * R3 / R1) + "," + fmt(-R2 * R3 / X1), why: "実数と虚数を別々に割れない。分母分子に $" + fmt(R1) + " - j" + fmt(X1) + "$ をかける"}, {t: "$\\dot{Z}_4 = " + fmt(R1 * R2 / R3) + " + j" + fmt(X1 * R2 / R3) + "$", v: fmt(R1 * R2 / R3) + "," + fmt(X1 * R2 / R3), why: "向かい合わない組で式を立てた"}]);
    return {form: "u35s2z4", text: "図の交流ブリッジで、$\\dot{Z}_1 = " + fmt(R1) + " + j" + fmt(X1) + "\\,[\\Omega]$、$\\dot{Z}_2 = " + fmt(R2) + "\\,\\Omega$、$\\dot{Z}_3 = " + fmt(R3) + "\\,\\Omega$ である。ブリッジが平衡する時の $\\dot{Z}_4$［Ω］はどれか。", fig: {kind: "u35s2br", L: tbU35s2_fig({"z1":"{Z}_1","z2":"{Z}_2","z3":"{Z}_3","z4":"{Z}_4","g":"G","pa":{"v":""},"pb":{"v":""},"src":"{V}"}, [["z1", fmt(R1) + "+j" + fmt(X1) + " Ω"], ["z2", qf(R2, "O")], ["z3", qf(R3, "O")], ["z4", "{Z}_4"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dot{Z}_1\\dot{Z}_4 = \\dot{Z}_2\\dot{Z}_3$ より $\\dot{Z}_4 = \\dfrac{" + fmt(R2 * R3) + "}{" + fmt(R1) + " + j" + fmt(X1) + "}$", "分母分子に $" + fmt(R1) + " - j" + fmt(X1) + "$ をかけて $\\dfrac{" + fmt(R2 * R3) + "(" + fmt(R1) + " - j" + fmt(X1) + ")}{" + fmt(d) + "} = " + fmt(a) + " - j" + fmt(b) + "$"], chk: {form: "u35s2z4", p: {R1: R1, X1: X1, R2: R2, R3: R3}}};
  }
  throw new Error("u35s2z4：条件に合う数字が見つからない");
}
function tbU35s2_Qx(r){
  var gcd = tbU35s2_gcd, ratio = tbU35s2_ratio, par = tbU35s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var X1 = pick(r, [2,3,4,5,6,8,10,12,15,20,24,30,40]);
    var R2 = pick(r, [2,3,4,5,6,8,10,12,15,20,24,30,40]);
    var R4 = pick(r, [2,3,4,5,6,8,10,12,15,20,24,30,40]);
    var k = pick(r, [1,2]);
    var X3 = (X1 * R4 / R2);
    var sg = (k == 1 ? 'j' : '-j');
    var nm = (k == 1 ? 'コイル' : 'コンデンサ');
    if (!(R2 != R4 && Number.isInteger(X1 * R4 / R2) && X1 * R4 / R2 <= 200)) continue;
    var ok = (X3);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU35s2_three(ok, [{x: (X1 * R2 / R4), why: "向かい合わない組をかけた。$\\dot{Z}_1$ と $\\dot{Z}_4$、$\\dot{Z}_2$ と $\\dot{Z}_3$ が向かい合う"}, {x: (X1 + R4 - R2), why: "足し算で比べた。積が等しい時に平衡する"}, {x: (X1 * R4), why: "$\\dot{Z}_2$ で割っていない"}, {x: (R2 * R4 / X1), why: "割る数を間違えた"}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    return {form: "u35s2x", text: "図の交流ブリッジで、$\\dot{Z}_1 = " + String(sg) + fmt(X1) + "\\,\\Omega$、$\\dot{Z}_2 = " + fmt(R2) + "\\,\\Omega$、$\\dot{Z}_3 = " + String(sg) + "X\\,[\\Omega]$、$\\dot{Z}_4 = " + fmt(R4) + "\\,\\Omega$ である。ブリッジが平衡する時、$X$ は何 Ω か。", fig: {kind: "u35s2br", L: tbU35s2_fig({"z1":"{Z}_1","z2":"{Z}_2","z3":"{Z}_3","z4":"{Z}_4","g":"G","pa":{"v":""},"pb":{"v":""},"src":"{V}"}, [["z1", String(sg) + fmt(X1) + " Ω"], ["z2", qf(R2, "O")], ["z3", String(sg) + "{X}"], ["z4", qf(R4, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["向かい合う積が等しい：$" + String(sg) + fmt(X1) + " \\times " + fmt(R4) + " = " + fmt(R2) + " \\times " + String(sg) + "X$", "$X = \\dfrac{" + fmt(X1) + " \\times " + fmt(R4) + "}{" + fmt(R2) + "} = " + qv(ok, "O") + "$"], chk: {form: "u35s2x", p: {X1: X1, R2: R2, R4: R4, k: k}}};
  }
  throw new Error("u35s2x：条件に合う数字が見つからない");
}
// 35-3 並列の辺をまとめる の練習（※ textbook/gen/make_section.py が textbook/gen/data/u35_s3.py から作った。手で直さない（データを直して作り直す）。）
function tbU35s3_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU35s3_ratio(a){ var g = a.reduce(function(x, y){ return tbU35s3_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU35s3_par(a, b){ return a * b / (a + b); }
function tbU35s3_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU35s3_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU35s3_Qzc(r){
  var gcd = tbU35s3_gcd, ratio = tbU35s3_ratio, par = tbU35s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,30,40]);
    var X = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,30,40]);
    var p = (R * X * X / (R * R + X * X));
    var q = (R * R * X / (R * R + X * X));
    if (!(R != X && nice(R * X * X / (R * R + X * X)) && nice(R * R * X / (R * R + X * X)))) continue;
    var _c = choices(r, [{t: "$" + fmt(p) + " - j" + fmt(q) + "$", v: fmt(p) + "," + fmt(-q)}, {t: "$" + fmt(p) + " + j" + fmt(q) + "$", v: fmt(p) + "," + fmt(q), why: "コンデンサは $-j$。分母の $j$ を消しても符号は $-$"}, {t: "$" + fmt(R) + " - j" + fmt(X) + "$", v: fmt(R) + "," + fmt(-X), why: "直列のように足した。並列は和分の積"}, {t: "$" + fmt(q) + " - j" + fmt(p) + "$", v: fmt(q) + "," + fmt(-p), why: "実数と虚数が入れ替わった"}]);
    return {form: "u35s3zc", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と容量性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコンデンサを並列につないだ。この並列の部分のインピーダンス $\\dot{Z}$［Ω］はどれか。", fig: {kind: "u35s3pc", L: tbU35s3_fig({"src":"{V}","r":"{R}","c":"{X}_C"}, [["r", "{R}=" + qf(R, "O")], ["c", "{X}_C=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dot{Z} = \\dfrac{" + fmt(R) + " \\times (-j" + fmt(X) + ")}{" + fmt(R) + " - j" + fmt(X) + "}$", "分母分子に $" + fmt(R) + " + j" + fmt(X) + "$ をかけて $\\dot{Z} = " + fmt(p) + " - j" + fmt(q) + "$"], chk: {form: "u35s3zc", p: {R: R, X: X}}};
  }
  throw new Error("u35s3zc：条件に合う数字が見つからない");
}
function tbU35s3_Qzl(r){
  var gcd = tbU35s3_gcd, ratio = tbU35s3_ratio, par = tbU35s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,30,40]);
    var X = pick(r, [2,3,4,5,6,8,10,12,15,16,20,24,30,40]);
    var p = (R * X * X / (R * R + X * X));
    var q = (R * R * X / (R * R + X * X));
    if (!(R != X && nice(R * X * X / (R * R + X * X)) && nice(R * R * X / (R * R + X * X)))) continue;
    var _c = choices(r, [{t: "$" + fmt(p) + " + j" + fmt(q) + "$", v: fmt(p) + "," + fmt(q)}, {t: "$" + fmt(p) + " - j" + fmt(q) + "$", v: fmt(p) + "," + fmt(-q), why: "コイルは $+j$。分母の $j$ を消しても符号は $+$"}, {t: "$" + fmt(R) + " + j" + fmt(X) + "$", v: fmt(R) + "," + fmt(X), why: "直列のように足した。並列は和分の積"}, {t: "$" + fmt(q) + " + j" + fmt(p) + "$", v: fmt(q) + "," + fmt(p), why: "実数と虚数が入れ替わった"}]);
    return {form: "u35s3zl", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイルを並列につないだ。この並列の部分のインピーダンス $\\dot{Z}$［Ω］はどれか。", fig: {kind: "u35s3pl", L: tbU35s3_fig({"src":"{V}","r":"{R}","c":"{X}_C"}, [["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")], ["c", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dot{Z} = \\dfrac{" + fmt(R) + " \\times j" + fmt(X) + "}{" + fmt(R) + " + j" + fmt(X) + "}$", "分母分子に $" + fmt(R) + " - j" + fmt(X) + "$ をかけて $\\dot{Z} = " + fmt(p) + " + j" + fmt(q) + "$"], chk: {form: "u35s3zl", p: {R: R, X: X}}};
  }
  throw new Error("u35s3zl：条件に合う数字が見つからない");
}
function tbU35s3_Qform(r){
  var gcd = tbU35s3_gcd, ratio = tbU35s3_ratio, par = tbU35s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [1,2,3]);
    var R = pick(r, [1,2,3,7]);
    var d = (a * a + 1);
    var e = (R * R + 1);
    if (!(a != R)) continue;
    var _c = choices(r, [{t: "$\\dot{Z}_3 = \\dfrac{-jR_3}{\\omega CR_3 - j}$", v: fmt(R / d) + "," + fmt(-a * R / d)}, {t: "$\\dot{Z}_3 = \\dfrac{-jR_3}{R_3 - j}$", v: fmt(R / e) + "," + fmt(-R * R / e), why: "分母の $R_3$ にも $\\omega C$ をかける"}, {t: "$\\dot{Z}_3 = \\dfrac{R_3}{\\omega CR_3 - j}$", v: fmt(a * R / d) + "," + fmt(R / d), why: "分子の $-j\\dfrac{1}{\\omega C}$ に $\\omega C$ をかけると $-j$ が残る"}, {t: "$\\dot{Z}_3 = \\dfrac{-jR_3}{\\omega CR_3 + j}$", v: fmt(-R / d) + "," + fmt(-a * R / d), why: "分母の $-j\\dfrac{1}{\\omega C}$ に $\\omega C$ をかけると $-j$。符号はそのまま"}]);
    return {form: "u35s3form", text: "図の交流ブリッジで、$R_3$ と静電容量 $C$ のコンデンサの並列の辺のインピーダンスを、分母と分子に $\\omega C$ をかけて整理した。正しい式はどれか。", fig: {kind: "u35s3br", L: tbU35s3_fig({"src":"{V}","r":"{R}","c":"{X}_C"}, [["r1", "{R}_1"], ["r2", "{R}_2"], ["l", "{L}"], ["r3", "{R}_3"], ["c", "{C}"], ["r4", "{R}_4"], ["g", "G"], ["pa", {"v":""}], ["pb", {"v":""}], ["src", "{V}"], ["r", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["和分の積：$\\dot{Z}_3 = \\dfrac{R_3 \\times \\left(-j\\dfrac{1}{\\omega C}\\right)}{R_3 - j\\dfrac{1}{\\omega C}}$", "分母と分子に $\\omega C$ をかけて $\\dot{Z}_3 = \\dfrac{-jR_3}{\\omega CR_3 - j}$"], chk: {form: "u35s3form", p: {a: a, R: R}}};
  }
  throw new Error("u35s3form：条件に合う数字が見つからない");
}
// 35-4 実部と虚部に分ける の練習（※ textbook/gen/make_section.py が textbook/gen/data/u35_s4.py から作った。手で直さない（データを直して作り直す）。）
function tbU35s4_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU35s4_ratio(a){ var g = a.reduce(function(x, y){ return tbU35s4_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU35s4_par(a, b){ return a * b / (a + b); }
function tbU35s4_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU35s4_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU35s4_Qr2(r){
  var gcd = tbU35s4_gcd, ratio = tbU35s4_ratio, par = tbU35s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R1 = pick(r, [10,20,40,50,100,200,400,500,1000]);
    var R3 = pick(r, [10,20,40,50,100,200,400,500,1000]);
    var R4 = pick(r, [10,20,40,50,100,200,400,500,1000]);
    var R2 = (R1 * R4 / R3);
    if (!(Number.isInteger(R1 * R4 / R3) && R3 != R4 && R1 != R3 && R1 * R4 / R3 <= 5000)) continue;
    var ok = (R2);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU35s4_three(ok, [{x: (R3 * R4 / R1), why: "割る組を間違えた。$R_2R_3 = R_1R_4$"}, {x: (R1 * R3 / R4), why: "向かい合わない組で式を立てた"}, {x: (R1 * R4), why: "$R_3$ で割っていない"}, {x: (R1 + R4 - R3), why: "足し算で比べた"}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    return {form: "u35s4r2", text: "図の交流ブリッジが平衡している。$R_1 = " + fmt(R1) + "\\,\\Omega$、$R_3 = " + fmt(R3) + "\\,\\Omega$、$R_4 = " + fmt(R4) + "\\,\\Omega$ である。$R_2$ は何 Ω か。", fig: {kind: "u35s4br", L: tbU35s4_fig({"r1":"{R}_1","r2":"{R}_2","l":"{L}","r3":"{R}_3","c":"{C}","r4":"{R}_4","g":"G","pa":{"v":""},"pb":{"v":""},"src":"{V}"}, [["r1", "{R}_1=" + qf(R1, "O")], ["r3", "{R}_3=" + qf(R3, "O")], ["r4", "{R}_4=" + qf(R4, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$j$ の付く項の式：$R_1R_4 = R_2R_3$", "$R_2 = \\dfrac{" + fmt(R1) + " \\times " + fmt(R4) + "}{" + fmt(R3) + "} = " + qv(ok, "O") + "$"], chk: {form: "u35s4r2", p: {R1: R1, R3: R3, R4: R4}}};
  }
  throw new Error("u35s4r2：条件に合う数字が見つからない");
}
function tbU35s4_Ql(r){
  var gcd = tbU35s4_gcd, ratio = tbU35s4_ratio, par = tbU35s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var Cu = pick(r, [0.1,0.2,0.5,1,2]);
    var R1 = pick(r, [10,20,40,50,100,200,400,500,1000]);
    var R3 = pick(r, [10,20,40,50,100,200,400,500,1000]);
    var R4 = pick(r, [10,20,40,50,100,200,400,500,1000]);
    var Lm = (Cu * R1 * R4 / 1000);
    var w3 = (Cu * R1 * R3 / 1000);
    if (!(R3 != R4 && Number.isInteger(Cu * R1 * R4 / 1000) && Cu * R1 * R4 / 1000 >= 1 && Cu * R1 * R4 / 1000 <= 500 && nice(Cu * R1 * R3 / 1000) && Cu * R1 * R3 / 1000 > 0.001 && Number.isInteger(R1 * R4 / R3) && distinct([Cu * R1 * R4 / 1000, Cu * R1 * R3 / 1000, Cu * R1 * R4, R1 * R4 / R3]))) continue;
    var _c = choices(r, [{t: "$" + fmt(Lm) + "\\,\\mathrm{mH}$", v: fmt(Lm)}, {t: "$" + fmt(w3) + "\\,\\mathrm{mH}$", v: fmt(w3), why: "$R_4$ でなく $R_3$ をかけた。$j$ の付かない項の式は $\\omega CR_1R_3R_4 = \\omega LR_3$"}, {t: "$" + fmt(Lm * 1000) + "\\,\\mathrm{mH}$", v: fmt(Lm * 1000), why: "マイクロの直し方を間違えた。$10^{-6}$ をかける"}, {t: "$" + fmt(R1 * R4 / R3) + "\\,\\mathrm{mH}$", v: fmt(R1 * R4 / R3), why: "これは $R_2$ の式。$L$ は $j$ の付かない項の式から出す"}]);
    return {form: "u35s4l", text: "図の交流ブリッジが平衡している。$R_1 = " + fmt(R1) + "\\,\\Omega$、$R_3 = " + fmt(R3) + "\\,\\Omega$、$R_4 = " + fmt(R4) + "\\,\\Omega$、$C = " + fmt(Cu) + "\\,\\mu\\mathrm{F}$ である。コイルのインダクタンス $L$ はどれか。", fig: {kind: "u35s4br", L: tbU35s4_fig({"r1":"{R}_1","r2":"{R}_2","l":"{L}","r3":"{R}_3","c":"{C}","r4":"{R}_4","g":"G","pa":{"v":""},"pb":{"v":""},"src":"{V}"}, [["r1", "{R}_1=" + qf(R1, "O")], ["r3", "{R}_3=" + qf(R3, "O")], ["r4", "{R}_4=" + qf(R4, "O")], ["c", "{C}=" + fmt(Cu) + " μF"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$j$ の付かない項の式：$\\omega CR_1R_3R_4 = \\omega LR_3$ より $L = CR_1R_4$", "$L = " + fmt(Cu) + " \\times 10^{-6} \\times " + fmt(R1) + " \\times " + fmt(R4) + " = " + fmt(Lm) + "\\,\\mathrm{mH}$"], chk: {form: "u35s4l", p: {Cu: Cu, R1: R1, R3: R3, R4: R4}}};
  }
  throw new Error("u35s4l：条件に合う数字が見つからない");
}
function tbU35s4_Qw(r){
  var gcd = tbU35s4_gcd, ratio = tbU35s4_ratio, par = tbU35s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var m = pick(r, [2,3,4,5]);
    var Lh = pick(r, [1,2]);
    var Ch = pick(r, [1,2]);
    var R4 = pick(r, [1,2,3]);
    var R1 = ((m * m * Lh * Ch * R4));
    var ok1 = (m);
    var ng1 = (1 / (m * Lh * Ch));
    var ng2 = (1 / Math.sqrt(Lh * Ch));
    var ng3 = (m * m);
    if (!(distinct([m, 1 / (m * Lh * Ch), 1 / Math.sqrt(Lh * Ch), m * m]))) continue;
    var _c = choices(r, [{t: "$\\omega = \\sqrt{\\dfrac{R_1}{LCR_4}}$", v: fmt(ok1)}, {t: "$\\omega = \\sqrt{\\dfrac{R_4}{LCR_1}}$", v: fmt(ng1), why: "$R_1$ と $R_4$ が逆。$j$ の付く項の式 $\\omega LR_4 = \\dfrac{R_1}{\\omega C}$ から出す"}, {t: "$\\omega = \\dfrac{1}{\\sqrt{LC}}$", v: fmt(ng2), why: "抵抗を落とした。$\\omega LR_4 = \\dfrac{R_1}{\\omega C}$"}, {t: "$\\omega = \\dfrac{R_1}{LCR_4}$", v: fmt(ng3), why: "$\\omega^2$ のまま。$\\sqrt{\\;\\;}$ をとる"}]);
    return {form: "u35s4w", text: "図の交流ブリッジで、$R_1$ のある辺は $R_1$ とインダクタンス $L$ のコイルの直列、$R_4$ のある辺は $R_4$ と静電容量 $C$ のコンデンサの直列である。ブリッジが平衡する時の電源の角周波数 $\\omega$ を表す式はどれか。", fig: {kind: "u35s4bw", L: tbU35s4_fig({"r1":"{R}_1","r2":"{R}_2","l":"{L}","r3":"{R}_3","c":"{C}","r4":"{R}_4","g":"G","pa":{"v":""},"pb":{"v":""},"src":"{V}"}, [["r1", "{R}_1"], ["r2", "{R}_2"], ["l", "{L}"], ["r3", "{R}_3"], ["c", "{C}"], ["r4", "{R}_4"], ["g", "G"], ["pa", {"v":""}], ["pb", {"v":""}], ["src", "{V}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$(R_1 + j\\omega L)\\left(R_4 - j\\dfrac{1}{\\omega C}\\right) = R_2R_3$ の $j$ の付く項：$\\omega LR_4 - \\dfrac{R_1}{\\omega C} = 0$", "$\\omega^2 = \\dfrac{R_1}{LCR_4}$ より $\\omega = \\sqrt{\\dfrac{R_1}{LCR_4}}$"], chk: {form: "u35s4w", p: {m: m, Lh: Lh, Ch: Ch, R4: R4}}};
  }
  throw new Error("u35s4w：条件に合う数字が見つからない");
}
var GEN = {
  // 35-1 消費電力は抵抗だけ
  1: function(r, lv){ return pick(r, lv && {b: [tbU35s1_Qv, tbU35s1_Qv, tbU35s1_Qv], c: [tbU35s1_Qp, tbU35s1_Qp, tbU35s1_Qp], a: [tbU35s1_Qvp2, tbU35s1_Qvp2]}[lv] || [tbU35s1_Qv, tbU35s1_Qv, tbU35s1_Qv, tbU35s1_Qp, tbU35s1_Qp, tbU35s1_Qp, tbU35s1_Qvp2, tbU35s1_Qvp2])(r); },
  // 35-2 平衡条件
  2: function(r, lv){ return pick(r, lv && {b: [tbU35s2_Qpair], c: [tbU35s2_Qz4, tbU35s2_Qz4], a: [tbU35s2_Qx, tbU35s2_Qx, tbU35s2_Qx]}[lv] || [tbU35s2_Qpair, tbU35s2_Qz4, tbU35s2_Qz4, tbU35s2_Qx, tbU35s2_Qx, tbU35s2_Qx])(r); },
  // 35-3 並列の辺をまとめる
  3: function(r, lv){ return pick(r, lv && {b: [tbU35s3_Qzc, tbU35s3_Qzc, tbU35s3_Qzc], c: [tbU35s3_Qzl, tbU35s3_Qzl], a: [tbU35s3_Qform, tbU35s3_Qform]}[lv] || [tbU35s3_Qzc, tbU35s3_Qzc, tbU35s3_Qzc, tbU35s3_Qzl, tbU35s3_Qzl, tbU35s3_Qform, tbU35s3_Qform])(r); },
  // 35-4 実部と虚部に分ける
  4: function(r, lv){ return pick(r, lv && {b: [tbU35s4_Qr2, tbU35s4_Qr2, tbU35s4_Qr2], c: [tbU35s4_Ql, tbU35s4_Ql, tbU35s4_Ql], a: [tbU35s4_Qw, tbU35s4_Qw]}[lv] || [tbU35s4_Qr2, tbU35s4_Qr2, tbU35s4_Qr2, tbU35s4_Ql, tbU35s4_Ql, tbU35s4_Ql, tbU35s4_Qw, tbU35s4_Qw])(r); }
};

return {kinds: KINDS, flowk: FLOWK, gen: GEN, data: {"slides":[{"id":"t35s1e","scene":"t35s1e","kind":"u35s1pw","lab":{"src":"{V}","r1":"{R}_1","c1":"{X}_C","r2":"{R}_2","l2":"{X}_L","i1":"{I}_1","i2":"{I}_2","vc1":"{V}_C","vr1":"{V}_R","i":"{I}"},"viewbox":"413 340 818 490","band":{"want":"回路全体の消費電力","ans":"値が2つ分かっている所から解き、抵抗の電力 $I^2R$ だけを足す","full":"値が2つ分かっている所を起点に解き始める。消費電力（W）は有効電力なので、抵抗の電力だけを足す。I²R には電流の大きさだけあればよい。電圧は、直角な2つをベクトルで足す。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"回路のどこかに、値が2つ分かっている所があります。そこを起点に解き始めます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["C1","Vc1"]},{"text":"例えばリアクタンスと電圧が分かれば、電流が出ます。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["C1","Vc1","I1"],"eq":[{"cont":false,"items":[["I_1 = \\dfrac{V_C}{X_C}"]]}]}]},{"cap":null,"eqp":null,"vid":[21,22],"sents":[{"text":"消費電力は、単位が W なので有効電力です。有効電力は抵抗だけで消費します。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["R1","R2"]},{"text":"コイルやコンデンサの無効電力は、求めなくてかまいません。","at":{"強調":1.0},"after":[],"emph":["C1","L2"]},{"text":"抵抗ごとの電力を足します。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["R1","R2","I1","I2"],"eq":[{"cont":false,"items":[["P = I_1^2R_1 + I_2^2R_2"]]}]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"$I^2R$ には、電流の大きさだけあれば十分です。ベクトルで出さなくてかまいません。","at":{"道筋":1.0,"答え":1.0,"強調":1.0},"after":[],"route":3,"ans":true,"emph":["I1","I2","I"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R1":["r1","r1t0","r1t1"],"Vr1":["vr1d:e","vr1d:f","vr1d:a","vr1t0","vr1t1"],"I1":["i1a","i1a:h","i1t0","i1t1"],"C1":["c1","c1t0","c1t1","c1:b","c1:l1","c1:l2"],"Vc1":["vc1d:e","vc1d:f","vc1d:a","vc1t0","vc1t1"],"R2":["r2","r2t0","r2t1"],"I2":["i2a","i2a:h","i2t0","i2t1"],"L2":["l2","l2t0","l2t1"],"zhi":["u35s1pwL","u35s1pww3","u35s1pww5","u35s1pww7","u35s1pww10","u35s1pww12","u35s1pww15"],"zlo":["u35s1pww2","u35s1pww4","u35s1pww6","u35s1pww9","u35s1pww11","u35s1pww14","u35s1pww16"],"zmid":["u35s1pww8"],"zmid2":["u35s1pww13"]},"moves":{},"route":[]}},{"id":"t35s1x","scene":"t35s1x","kind":"u35s1pw","lab":{"src":["{V}","{V}=15 V"],"r1":"{R}_1=3 Ω","c1":"{X}_C=4 Ω","r2":"{R}_2=9 Ω","l2":"{X}_L=12 Ω","i1":["{I}_1","{I}_1=3 A"],"i2":["{I}_2","{I}_2=1 A"],"vc1":"{V}_C=12 V","vr1":["{V}_R","{V}_R=9 V"],"i":"{I}"},"viewbox":"413 340 818 490","band":{"want":"回路全体の消費電力 $P$","known":"$R_1 = 3\\,\\Omega,\\;\\; X_C = 4\\,\\Omega,\\;\\; V_C = 12\\,\\mathrm{V},\\;\\; R_2 = 9\\,\\Omega,\\;\\; X_L = 12\\,\\Omega$","ans":"$P = 36\\,\\mathrm{W}$"},"narr":{"start":{"co":1,"i1v":0,"vr1v":0,"srcv":0,"i2v":0},"steps":[{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"求めるのは、回路全体の消費電力 $P$ です。","at":{"強調":1.0},"after":[],"emph":["R1","R2"]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"コンデンサは、$X_C$ と $V_C$ の2つが分かっています。ここが起点です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き","強調"],"route":1,"emph":["I1","Vc1","C1"],"eq":[{"cont":false,"items":[["I_1 = \\dfrac{12}{4} = 3\\,\\mathrm{A}"]]}],"move":"i1","emphPre":["C1","Vc1"]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"$R_1$ の電圧は $3 \\times 3 = 9\\,\\mathrm{V}$ です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"move":"vr","emph":["R1","Vr1"],"eq":[{"cont":false,"items":[["V_R = 3 \\times 3 = 9\\,\\mathrm{V}"]]}]},{"text":"12 V とは直角なので、ベクトルで足します。数字のまま足して 21 V にはしません。","at":{"強調":1.0,"式":1.0,"動き":1.0},"after":["動き"],"emph":["Vr1","Vc1","src"],"eq":[{"cont":false,"items":[["V = \\sqrt{9^2 + 12^2}"],["= 15\\,\\mathrm{V}"]]}],"move":"v"}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"右の道のインピーダンスから、電流の大きさを出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き","強調"],"route":3,"emph":["I2"],"eq":[{"cont":false,"items":[["Z_2 = \\sqrt{9^2 + 12^2} = 15\\,\\Omega"],["I_2 = \\dfrac{15}{15} = 1\\,\\mathrm{A}"]]}],"move":"i2","emphPre":["R2","L2"]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"抵抗の電力だけを足します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":4,"emph":["R1","R2","I1","I2"],"eq":[{"cont":false,"items":[["P = 3^2 \\times 3 + 1^2 \\times 9"],["= 27 + 9 = 36\\,\\mathrm{W}"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R1":["r1","r1t0","r1t1"],"Vr1":["vr1d:e","vr1d:f","vr1d:a","vr1t0","vr1t1"],"I1":["i1a","i1a:h","i1t0","i1t1"],"C1":["c1","c1t0","c1t1","c1:b","c1:l1","c1:l2"],"Vc1":["vc1d:e","vc1d:f","vc1d:a","vc1t0","vc1t1"],"R2":["r2","r2t0","r2t1"],"I2":["i2a","i2a:h","i2t0","i2t1"],"L2":["l2","l2t0","l2t1"],"zhi":["u35s1pwL","u35s1pww3","u35s1pww5","u35s1pww7","u35s1pww10","u35s1pww12","u35s1pww15"],"zlo":["u35s1pww2","u35s1pww4","u35s1pww6","u35s1pww9","u35s1pww11","u35s1pww14","u35s1pww16"],"zmid":["u35s1pww8"],"zmid2":["u35s1pww13"]},"moves":{"i1":{"to":{"i1v":1},"dur":0.5},"vr":{"to":{"vr1v":1},"dur":0.5},"v":{"to":{"srcv":1},"dur":0.5},"i2":{"to":{"i2v":1},"dur":0.5}},"route":[]}},{"id":"t35s2e","scene":"t35s2e","kind":"u35s2br","lab":{"z1":"{Z}_1","z2":"{Z}_2","z3":"{Z}_3","z4":"{Z}_4","g":"G","pa":{"v":""},"pb":{"v":""},"src":"{V}"},"viewbox":"440 340 654 350","band":{"want":"交流ブリッジが平衡する条件","ans":"$\\dot{Z}_1\\dot{Z}_4 = \\dot{Z}_2\\dot{Z}_3$（向かい合うインピーダンスの積が等しい）","full":"直流のブリッジと同じく、向かい合う辺の積が等しい時に平衡し、検流計に電流が流れない。交流では各辺を1つのインピーダンスにまとめ、ベクトルの積で比べる：Ż_1Ż_4 = Ż_2Ż_3。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[7,22],"sents":[{"text":"直流のブリッジでは、向かい合う抵抗の積が等しい時に平衡し、検流計に電流が流れませんでした。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["G"],"eq":[{"cont":false,"items":[["R_1R_4 = R_2R_3"]]}]},{"text":"交流のブリッジも、ほぼ同じです。電源が交流になり、辺にコイルやコンデンサが入ります。","at":{"強調":1.0},"after":[],"emph":["src"]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"各辺を、1つのインピーダンスにまとめます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["Z1","Z2","Z3","Z4"]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"$\\dot{Z}_1$ と $\\dot{Z}_4$ が向かい合います。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":3,"emph":["Z1","Z4"]},{"text":"$\\dot{Z}_2$ と $\\dot{Z}_3$ も向かい合います。","at":{"強調":1.0},"after":[],"emph":["Z2","Z3"]},{"text":"向かい合うインピーダンスのベクトルの積が等しい時、平衡して、検流計に電流は流れません。","at":{"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"emph":["Z1","Z2","Z3","Z4","G"],"eq":[{"cont":false,"items":[["\\dot{Z}_1\\dot{Z}_4 = \\dot{Z}_2\\dot{Z}_3"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"Z1":["z1","z1t0","z1t1"],"Z3":["z3","z3t0","z3t1"],"Z2":["z2","z2t0","z2t1"],"Z4":["z4","z4t0","z4t1"],"Pa":["da","na","pat0","pat1"],"G":["g","g:t","gt0","gt1"],"Pb":["db","nb","pbt0","pbt1"],"zhi":["u35s2brL","u35s2brw3","u35s2brw5","u35s2brw7","u35s2brw11"],"zlo":["u35s2brw2","u35s2brw4","u35s2brw6","u35s2brw10","u35s2brw14"],"zmid":["u35s2brw8","u35s2brw9","u35s2brw15","u35s2brw16","u35s2brw19","u35s2brw12","u35s2brw13","u35s2brw17","u35s2brw18","u35s2brw20"]},"moves":{},"route":[]}},{"id":"t35s2x","scene":"t35s2x","kind":"u35s2br","lab":{"z1":"j8 Ω","z2":"4 Ω","z3":["j{X}","j12 Ω"],"z4":"6 Ω","g":"G","pa":{"v":""},"pb":{"v":""},"src":"{V}"},"viewbox":"440 340 654 350","band":{"want":"平衡する時の $X$","known":"$\\dot{Z}_1 = j8\\,\\Omega,\\;\\; \\dot{Z}_2 = 4\\,\\Omega,\\;\\; \\dot{Z}_3 = jX,\\;\\; \\dot{Z}_4 = 6\\,\\Omega$","ans":"$X = 12\\,\\Omega$"},"narr":{"start":{"co":1,"z3v":0},"steps":[{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"求めるのは、平衡する時の $X$ です。","at":{"強調":1.0},"after":[],"emph":["Z3"]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"$\\dot{Z}_1$ と $\\dot{Z}_4$、$\\dot{Z}_2$ と $\\dot{Z}_3$ が向かい合います。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Z1","Z4"]},{"text":"足し算ではなく、かけ算で比べます。","at":{"強調":1.0},"after":[],"emph":["Z2","Z3"]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"平衡の式を立てます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Z1","Z2","Z3","Z4"],"eq":[{"cont":false,"items":[["j8 \\times 6 = 4 \\times jX"],["j48 = j4X"]]}]},{"text":"両辺の $j$ がそろっているので、$X$ が出ます。","at":{"式":1.0,"動き":1.0,"答え":1.0,"強調":1.0},"after":["動き","答え","強調"],"eq":[{"cont":false,"items":[["X = \\dfrac{48}{4} = 12\\,\\Omega"]]}],"move":"x","ans":true,"emph":["Z3"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"Z1":["z1","z1t0","z1t1"],"Z3":["z3","z3t0","z3t1"],"Z2":["z2","z2t0","z2t1"],"Z4":["z4","z4t0","z4t1"],"Pa":["da","na","pat0","pat1"],"G":["g","g:t","gt0","gt1"],"Pb":["db","nb","pbt0","pbt1"],"zhi":["u35s2brL","u35s2brw3","u35s2brw5","u35s2brw7","u35s2brw11"],"zlo":["u35s2brw2","u35s2brw4","u35s2brw6","u35s2brw10","u35s2brw14"],"zmid":["u35s2brw8","u35s2brw9","u35s2brw15","u35s2brw16","u35s2brw19","u35s2brw12","u35s2brw13","u35s2brw17","u35s2brw18","u35s2brw20"]},"moves":{"x":{"to":{"z3v":1},"dur":0.5}},"route":[]}},{"id":"t35s3e","scene":"t35s3e","kind":"u35s3br","lab":{"r1":"{R}_1","r2":"{R}_2","l":"{L}","r3":"{R}_3","c":"{C}","r4":"{R}_4","g":"G","pa":{"v":""},"pb":{"v":""},"src":"{V}"},"viewbox":"440 340 719 480","band":{"want":"並列の辺のインピーダンス $\\dot{Z}_3$","ans":"$\\dot{Z}_3 = \\dfrac{-jR_3}{\\omega CR_3 - j}$","full":"R3 と C の並列は和分の積でまとめる。C は −j/(ωC)。分数の中に分数ができるので、分母と分子に ωC をかけて −jR3/(ωCR3 − j)。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"$R_3$ と $C$ の並列の辺を、1つのインピーダンスにまとめます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Z3","R3","C"]},{"text":"$C$ のインピーダンスは $-j\\dfrac{1}{\\omega C}$ です。","at":{"強調":1.0},"after":[],"emph":["C"]},{"text":"並列なので、和分の積です。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["R3","C"],"eq":[{"cont":false,"items":[["\\dot{Z}_3 = \\dfrac{R_3 \\times \\left(-j\\dfrac{1}{\\omega C}\\right)}{R_3 - j\\dfrac{1}{\\omega C}}"]]}]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"分数の中に分数があるので、分母と分子に $\\omega C$ をかけます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["C","R3"],"eq":[{"cont":false,"items":[["\\dot{Z}_3 = \\dfrac{-jR_3}{\\omega CR_3 - j}"]]}],"emphPre":["C"]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"これで、平衡の式に入れやすい形になりました。","at":{"道筋":1.0,"答え":1.0,"強調":1.0},"after":[],"route":3,"ans":true,"emph":["Z3"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R1":["r1","r1t0","r1t1"],"R3":["r3","r3t0","r3t1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"R2":["r2","r2t0","r2t1"],"L":["l","lt0","lt1"],"R4":["r4","r4t0","r4t1"],"Pa":["da","na","pat0","pat1"],"G":["g","g:t","gt0","gt1"],"Pb":["db","nb","pbt0","pbt1"],"Z2":["u35s3brw17","u35s3brw18","u35s3brw19","r2","r2t0","r2t1","l","lt0","lt1"],"Z3":["u35s3brw9","u35s3brw10","u35s3brw11","u35s3brw12","u35s3brw13","u35s3brw14","u35s3brw15","u35s3brw16","u35s3brj120","u35s3brj221","r3","r3t0","r3t1","c","ct0","ct1"],"zhi":["u35s3brL","u35s3brw3","u35s3brw5","u35s3brw7","u35s3brw17"],"zlo":["u35s3brw2","u35s3brw4","u35s3brw6","u35s3brw10","u35s3brw12","u35s3brw14","u35s3brw16","u35s3brw21"],"zmid3":["u35s3brw8","u35s3brw9","u35s3brw11","u35s3brw13","u35s3brw15","u35s3brw22","u35s3brw23","u35s3brw26"],"zmid":["u35s3brw18"],"zmid2":["u35s3brw19","u35s3brw20","u35s3brw24","u35s3brw25","u35s3brw27"]},"moves":{},"route":[]}},{"id":"t35s3x","scene":"t35s3x","kind":"u35s3pc","lab":{"src":"{V}","r":"{R}=10 Ω","c":"{X}_C=10 Ω"},"viewbox":"440 340 654 260","band":{"want":"並列のインピーダンス $\\dot{Z}$","known":"$R = 10\\,\\Omega,\\;\\; X_C = 10\\,\\Omega$","ans":"$\\dot{Z} = 5 - j5\\,[\\Omega]$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"求めるのは、並列のインピーダンス $\\dot{Z}$ です。","at":{"強調":1.0},"after":[],"emph":["R","C"]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"和分の積です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["R","C"],"eq":[{"cont":false,"items":[["\\dot{Z} = \\dfrac{10 \\times (-j10)}{10 - j10}"],["= \\dfrac{-j10}{1 - j}"]]}]}]},{"cap":null,"eqp":null,"vid":[18,22],"sents":[{"text":"分母と分子に $1 + j$ をかけて、分母の $j$ を消します。","at":{"道筋":1.0,"式":1.0,"答え":1.0,"強調":1.0},"after":["答え","強調"],"route":2,"eq":[{"cont":false,"items":[["\\dot{Z} = \\dfrac{-j10(1 + j)}{(1 - j)(1 + j)}"],["= \\dfrac{10 - j10}{2} = 5 - j5\\,[\\Omega]"]]}],"ans":true,"emph":["R","C"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"zhi":["u35s3pcL","u35s3pcw3","u35s3pcw5","u35s3pcw7","u35s3pcw9"],"zlo":["u35s3pcw2","u35s3pcw4","u35s3pcw6","u35s3pcw8","u35s3pcw10"]},"moves":{},"route":[]}},{"id":"t35s4e","scene":"t35s4e","kind":"u35s4br","lab":{"r1":"{R}_1","r2":"{R}_2","l":"{L}","r3":"{R}_3","c":"{C}","r4":"{R}_4","g":"G","pa":{"v":""},"pb":{"v":""},"src":"{V}"},"viewbox":"440 340 879 480","band":{"want":"平衡する時の $L$ と $R_2$","ans":"$L = CR_1R_4$、$R_2 = \\dfrac{R_1R_4}{R_3}$","full":"平衡の式を立て、分母をかけて分数を消し、展開する。j の付かない項だけの式と、j の付く項だけの式に分ける。実数部から L = CR1R4、虚数部から R2 = R1R4/R3。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"向かい合う $R_1$ と $R_4$、$\\dot{Z}_2$ と $\\dot{Z}_3$ の積が等しい式です。$\\dot{Z}_3$ は、並列の辺をまとめた形です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["R1","R4","Z2","Z3"],"eq":[{"cont":false,"items":[["R_1R_4 = (R_2 + j\\omega L)"],["\\times \\dfrac{-jR_3}{\\omega CR_3 - j}"]]}]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"両辺に $\\omega CR_3 - j$ をかけて、分数を消します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["Z3","R1","R4","L","R2"],"eq":[{"cont":false,"items":[["R_1R_4(\\omega CR_3 - j)"],["= (R_2 + j\\omega L)(-jR_3)"]]}],"emphPre":["Z3","R1","R4"]},{"text":"かっこを外します。$j \\times j = -1$ に気をつけます。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["Z2","Z3","R1","R4"],"eq":[{"cont":false,"items":[["\\omega CR_1R_3R_4 - jR_1R_4"],["= \\omega LR_3 - jR_2R_3"]]}]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"$j$ の付かない項だけの式と、$j$ の付く項だけの式に分けます。これがとても大事です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"emph":["R1","R2","R3","R4","L","C"],"eq":[{"cont":false,"items":[["\\omega CR_1R_3R_4 = \\omega LR_3","R_1R_4 = R_2R_3"]]}]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"上の式を $\\omega R_3$ で割ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":4,"emph":["L","R3","C","R1","R4"],"eq":[{"cont":false,"items":[["L = CR_1R_4"]]}],"emphPre":["L","R3"]},{"text":"下の式を $R_3$ で割ります。","at":{"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"emph":["R2","R3","R1","R4"],"eq":[{"cont":false,"items":[["R_2 = \\dfrac{R_1R_4}{R_3}"]]}],"ans":true,"emphPre":["R2","R3"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R1":["r1","r1t0","r1t1"],"R3":["r3","r3t0","r3t1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"R2":["r2","r2t0","r2t1"],"L":["l","lt0","lt1"],"R4":["r4","r4t0","r4t1"],"Pa":["da","na","pat0","pat1"],"G":["g","g:t","gt0","gt1"],"Pb":["db","nb","pbt0","pbt1"],"Z2":["u35s4brw17","u35s4brw18","u35s4brw19","r2","r2t0","r2t1","l","lt0","lt1"],"Z3":["u35s4brw9","u35s4brw10","u35s4brw11","u35s4brw12","u35s4brw13","u35s4brw14","u35s4brw15","u35s4brw16","u35s4brj120","u35s4brj221","r3","r3t0","r3t1","c","ct0","ct1"],"zhi":["u35s4brL","u35s4brw3","u35s4brw5","u35s4brw7","u35s4brw17"],"zlo":["u35s4brw2","u35s4brw4","u35s4brw6","u35s4brw10","u35s4brw12","u35s4brw14","u35s4brw16","u35s4brw21"],"zmid3":["u35s4brw8","u35s4brw9","u35s4brw11","u35s4brw13","u35s4brw15","u35s4brw22","u35s4brw23","u35s4brw26"],"zmid":["u35s4brw18"],"zmid2":["u35s4brw19","u35s4brw20","u35s4brw24","u35s4brw25","u35s4brw27"]},"moves":{},"route":[]}},{"id":"t35s4x","scene":"t35s4x","kind":"u35s4br","lab":{"r1":"{R}_1=100 Ω","r2":["{R}_2","{R}_2=50 Ω"],"l":"{L}","r3":"{R}_3=400 Ω","c":"{C}=0.5 μF","r4":"{R}_4=200 Ω","g":"G","pa":{"v":""},"pb":{"v":""},"src":"{V}"},"viewbox":"440 340 879 480","band":{"want":"平衡する時の $R_2$","known":"$R_1 = 100\\,\\Omega,\\;\\; R_3 = 400\\,\\Omega,\\;\\; R_4 = 200\\,\\Omega,\\;\\; C = 0.5\\,\\mu\\mathrm{F}$","ans":"$R_2 = 50\\,\\Omega$"},"narr":{"start":{"co":1,"r2v":0},"steps":[{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"求めるのは、平衡する時の $R_2$ です。","at":{"強調":1.0},"after":[],"emph":["R2"]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"平衡の式を展開して、2つに分けた式です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"emph":["R1","R2","R3","R4","C","L"],"eq":[{"cont":false,"items":[["\\omega CR_1R_3R_4 = \\omega LR_3","R_1R_4 = R_2R_3"]]}],"emphPre":["R1","R2","R3","R4"]}]},{"cap":null,"eqp":null,"vid":[22],"sents":[{"text":"$R_2$ があるのは、$j$ の付く項からできた下の式です。$C$ は使いません。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え"],"route":2,"emph":["R2","R3","C","R1","R4"],"eq":[{"cont":false,"items":[["R_2 = \\dfrac{R_1R_4}{R_3}"],["= \\dfrac{100 \\times 200}{400} = 50\\,\\Omega"]]}],"move":"r2","ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R1":["r1","r1t0","r1t1"],"R3":["r3","r3t0","r3t1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"R2":["r2","r2t0","r2t1"],"L":["l","lt0","lt1"],"R4":["r4","r4t0","r4t1"],"Pa":["da","na","pat0","pat1"],"G":["g","g:t","gt0","gt1"],"Pb":["db","nb","pbt0","pbt1"],"Z2":["u35s4brw17","u35s4brw18","u35s4brw19","r2","r2t0","r2t1","l","lt0","lt1"],"Z3":["u35s4brw9","u35s4brw10","u35s4brw11","u35s4brw12","u35s4brw13","u35s4brw14","u35s4brw15","u35s4brw16","u35s4brj120","u35s4brj221","r3","r3t0","r3t1","c","ct0","ct1"],"zhi":["u35s4brL","u35s4brw3","u35s4brw5","u35s4brw7","u35s4brw17"],"zlo":["u35s4brw2","u35s4brw4","u35s4brw6","u35s4brw10","u35s4brw12","u35s4brw14","u35s4brw16","u35s4brw21"],"zmid3":["u35s4brw8","u35s4brw9","u35s4brw11","u35s4brw13","u35s4brw15","u35s4brw22","u35s4brw23","u35s4brw26"],"zmid":["u35s4brw18"],"zmid2":["u35s4brw19","u35s4brw20","u35s4brw24","u35s4brw25","u35s4brw27"]},"moves":{"r2":{"to":{"r2v":1},"dur":0.5}},"route":[]}}],"secs":[{"ex":{"text":"図の回路で、抵抗 $R_1 = 3\\,\\Omega$ とコンデンサ（容量性リアクタンス $4\\,\\Omega$）の直列の道と、抵抗 $R_2 = 9\\,\\Omega$ とコイル（誘導性リアクタンス $12\\,\\Omega$）の直列の道を並列につなぎ、交流電源につないだ。コンデンサの電圧は $12\\,\\mathrm{V}$ であった。回路全体の消費電力は何 W か。","fig":{"kind":"u35s1pw","L":{"src":"{V}","r1":"{R}_1=3 Ω","c1":"{X}_C=4 Ω","r2":"{R}_2=9 Ω","l2":"{X}_L=12 Ω","i1":"{I}_1","i2":"{I}_2","vc1":"{V}_C=12 V","vr1":"{V}_R","i":"{I}"},"P":{}},"ch":[{"t":"$27\\,\\mathrm{W}$","v":27,"why":"片方の道の抵抗だけ。両方の抵抗の電力を足す"},{"t":"$36\\,\\mathrm{W}$","v":36,"why":""},{"t":"$84\\,\\mathrm{W}$","v":84,"why":"リアクタンスの電力も足した。消費電力は抵抗の電力だけ"},{"t":"$60\\,\\mathrm{W}$","v":60,"why":"電源の電圧と2つの電流を数字のまま足してかけた"}],"ans":1}},{"ex":{"text":"図の交流ブリッジで、$\\dot{Z}_1 = j8\\,\\Omega$、$\\dot{Z}_2 = 4\\,\\Omega$、$\\dot{Z}_3 = jX\\,[\\Omega]$、$\\dot{Z}_4 = 6\\,\\Omega$ である。ブリッジが平衡する時、$X$ は何 Ω か。","fig":{"kind":"u35s2br","L":{"z1":"j8 Ω","z2":"4 Ω","z3":"j{X}","z4":"6 Ω","g":"G","pa":{"v":""},"pb":{"v":""},"src":"{V}"},"P":{}},"ch":[{"t":"$3\\,\\Omega$","v":3,"why":"向かい合わない組をかけた。$\\dot{Z}_1$ と $\\dot{Z}_4$、$\\dot{Z}_2$ と $\\dot{Z}_3$ が向かい合う"},{"t":"$10\\,\\Omega$","v":10,"why":"足し算で比べた。積が等しい時に平衡する"},{"t":"$48\\,\\Omega$","v":48,"why":"$\\dot{Z}_2$ で割っていない"},{"t":"$12\\,\\Omega$","v":12,"why":""}],"ans":3}},{"ex":{"text":"図のように、$10\\,\\Omega$ の抵抗と容量性リアクタンス $10\\,\\Omega$ のコンデンサを並列につないだ。この並列の部分のインピーダンス $\\dot{Z}$［Ω］はどれか。","fig":{"kind":"u35s3pc","L":{"src":"{V}","r":"{R}=10 Ω","c":"{X}_C=10 Ω"},"P":{}},"ch":[{"t":"$5 + j5$","v":"5,5","why":"分母の $j$ を消す時に符号が逆になる。$-j$ が残る"},{"t":"$10 - j10$","v":"10,-10","why":"直列のように足した。並列は和分の積"},{"t":"$5 - j5$","v":"5,-5","why":""},{"t":"$-j5$","v":"0,-5","why":"実数の分を落とした"}],"ans":2}},{"ex":{"text":"図の交流ブリッジが平衡している。$R_1 = 100\\,\\Omega$、$R_3 = 400\\,\\Omega$、$R_4 = 200\\,\\Omega$、$C = 0.5\\,\\mu\\mathrm{F}$ である。$R_2$ は何 Ω か。","fig":{"kind":"u35s4br","L":{"r1":"{R}_1=100 Ω","r2":"{R}_2","l":"{L}","r3":"{R}_3=400 Ω","c":"{C}=0.5 μF","r4":"{R}_4=200 Ω","g":"G","pa":{"v":""},"pb":{"v":""},"src":"{V}"},"P":{}},"ch":[{"t":"$800\\,\\Omega$","v":800,"why":"割る組を間違えた。$R_2R_3 = R_1R_4$"},{"t":"$50\\,\\Omega$","v":50,"why":""},{"t":"$20000\\,\\Omega$","v":20000,"why":"$R_3$ で割っていない"},{"t":"$200\\,\\Omega$","v":200,"why":"向かい合わない組で式を立てた"}],"ans":1}}],"past":[]}};
});
