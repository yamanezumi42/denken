/* 単元42「トランジスタ」（textbook/make_tb.py が作る。手で直さない） */
TB_REG(42, function(H){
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
// ---- 42-1 pnp と npn の図（※ textbook/gen/make_section.py が textbook/gen/data/u42_s1.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U42S1K = {
  tr: {"vars":[],"items":[{"f":"ln","id":"bx0","pts":[[140,300],[360,300],[360,460],[140,460]],"w":3,"fill":"w","close":1,"sel":"l1","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l1t","k":"l1","bases":[[250,380,"middle",[0,0]]],"need":"l1","vis":[],"t":"F","x":250,"y":380,"anc":"middle"},{"f":"ln","id":"bx1","pts":[[360,300],[580,300],[580,460],[360,460]],"w":3,"fill":"w","close":1,"sel":"l2","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l2t","k":"l2","bases":[[470,380,"middle",[0,0]]],"need":"l2","vis":[],"t":"F","x":470,"y":380,"anc":"middle"},{"f":"ln","id":"bx2","pts":[[580,300],[800,300],[800,460],[580,460]],"w":3,"fill":"w","close":1,"sel":"l3","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l3t","k":"l3","bases":[[690,380,"middle",[0,0]]],"need":"l3","vis":[],"t":"F","x":690,"y":380,"anc":"middle"},{"f":"ln","id":"lde","pts":[[250,460],[250,550]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"lte","cx":250,"cy":550,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"et","k":"e","bases":[[250,590,"middle",[0,1]],[250,645,"middle",[0,1]]],"need":"e","vis":[],"t":"F","x":250,"y":590,"anc":"middle"},{"f":"ln","id":"ldb","pts":[[470,460],[470,550]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"ltb","cx":470,"cy":550,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"bt","k":"b","bases":[[470,590,"middle",[0,1]],[470,645,"middle",[0,1]]],"need":"b","vis":[],"t":"F","x":470,"y":645,"anc":"middle"},{"f":"ln","id":"ldc","pts":[[690,460],[690,550]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"ltc","cx":690,"cy":550,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"ct","k":"c","bases":[[690,590,"middle",[0,1]],[690,645,"middle",[0,1]]],"need":"c","vis":[],"t":"F","x":690,"y":590,"anc":"middle"},{"f":"lb","id":"ttt","k":"tt","bases":[[470,150,"middle",[0,-1]]],"need":"tt","vis":[],"t":"F","x":470,"y":150,"anc":"middle"},{"f":"ln","id":"dpw1","pts":[[250,240],[338,240]],"w":3,"o":["ddd"],"need":"dd","sel":"ty","var":{"pnp":{}},"vis":[],"t":"F"},{"f":"ln","id":"dpw2","pts":[[382,240],[470,240]],"w":3,"o":["ddd"],"need":"dd","sel":"ty","var":{"pnp":{}},"vis":[],"t":"F"},{"f":"ln","id":"dpt","pts":[[338,218],[338,262],[382,240]],"w":3,"fill":"w","close":1,"o":["ddd"],"need":"dd","sel":"ty","var":{"pnp":{}},"vis":[],"t":"F"},{"f":"ln","id":"dpk","pts":[[382,218],[382,262]],"w":5,"o":["ddd"],"need":"dd","sel":"ty","var":{"pnp":{}},"vis":[],"t":"F"},{"f":"ln","id":"dnw1","pts":[[470,240],[382,240]],"w":3,"o":["ddd"],"need":"dd","sel":"ty","var":{"npn":{}},"vis":[],"t":"F"},{"f":"ln","id":"dnw2","pts":[[338,240],[250,240]],"w":3,"o":["ddd"],"need":"dd","sel":"ty","var":{"npn":{}},"vis":[],"t":"F"},{"f":"ln","id":"dnt","pts":[[382,218],[382,262],[338,240]],"w":3,"fill":"w","close":1,"o":["ddd"],"need":"dd","sel":"ty","var":{"npn":{}},"vis":[],"t":"F"},{"f":"ln","id":"dnk","pts":[[338,218],[338,262]],"w":5,"o":["ddd"],"need":"dd","sel":"ty","var":{"npn":{}},"vis":[],"t":"F"},{"f":"ln","id":"syb","pts":[[1010,310],[1010,450]],"w":8,"o":["symd"],"need":"sym","vis":[],"t":"F"},{"f":"ln","id":"syl","pts":[[920,380],[1010,380]],"w":3,"o":["symd"],"need":"sym","vis":[],"t":"F"},{"f":"ln","id":"syc","pts":[[1010,346],[1080,280],[1080,220]],"w":3,"o":["symd"],"need":"sym","vis":[],"t":"F"},{"f":"ln","id":"sye","pts":[[1010,414],[1080,480],[1080,540]],"w":3,"o":["symd"],"need":"sym","vis":[],"t":"F"},{"f":"ar","id":"arr","x0":1040,"y0":442,"x1":1068,"y1":469,"w":4,"o":["arrd"],"need":"sym","sel":"ty","var":{"npn":{},"pnp":{"x0":1060,"y0":461,"x1":1026,"y1":429}},"vis":[],"t":"F"},{"f":"lb","id":"sbt","k":"sb","bases":[[906,380,"end",[-1,0]]],"o":["symd"],"need":"sb","vis":[],"t":"F","x":906,"y":380,"anc":"end"},{"f":"lb","id":"sct","k":"sc","bases":[[1100,230,"start",[1,0]]],"o":["symd"],"need":"sc","vis":[],"t":"F","x":1100,"y":230,"anc":"start"},{"f":"lb","id":"set","k":"se","bases":[[1100,530,"start",[1,0]]],"o":["symd"],"need":"se","vis":[],"t":"F","x":1100,"y":530,"anc":"start"},{"f":"ar","id":"ia","x0":1090,"y0":420,"x1":1130,"y1":460,"w":3,"o":["iad"],"need":"ia","sel":"ty","var":{"npn":{},"pnp":{"x0":1130,"y0":460,"x1":1090,"y1":420}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iat","k":"ia","bases":[[1140,420,"start",[1,0]],[1130,384,"start",[1,-1]]],"o":["iad"],"need":"ia","vis":[],"t":"F","x":1140,"y":420,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU42s1tr(d, p, L){ tbFig_Draw(d, p, L, U42S1K.tr); }
// ---- 42-2 記号の矢印 の図（※ textbook/gen/make_section.py が textbook/gen/data/u42_s2.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U42S2K = {
  tr: {"vars":[],"items":[{"f":"ln","id":"bx0","pts":[[140,300],[360,300],[360,460],[140,460]],"w":3,"fill":"w","close":1,"sel":"l1","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l1t","k":"l1","bases":[[250,380,"middle",[0,0]]],"need":"l1","vis":[],"t":"F","x":250,"y":380,"anc":"middle"},{"f":"ln","id":"bx1","pts":[[360,300],[580,300],[580,460],[360,460]],"w":3,"fill":"w","close":1,"sel":"l2","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l2t","k":"l2","bases":[[470,380,"middle",[0,0]]],"need":"l2","vis":[],"t":"F","x":470,"y":380,"anc":"middle"},{"f":"ln","id":"bx2","pts":[[580,300],[800,300],[800,460],[580,460]],"w":3,"fill":"w","close":1,"sel":"l3","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l3t","k":"l3","bases":[[690,380,"middle",[0,0]]],"need":"l3","vis":[],"t":"F","x":690,"y":380,"anc":"middle"},{"f":"ln","id":"lde","pts":[[250,460],[250,550]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"lte","cx":250,"cy":550,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"et","k":"e","bases":[[250,590,"middle",[0,1]],[250,645,"middle",[0,1]]],"need":"e","vis":[],"t":"F","x":250,"y":596,"anc":"middle"},{"f":"ln","id":"ldb","pts":[[470,460],[470,550]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"ltb","cx":470,"cy":550,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"bt","k":"b","bases":[[470,590,"middle",[0,1]],[470,645,"middle",[0,1]]],"need":"b","vis":[],"t":"F","x":470,"y":596,"anc":"middle"},{"f":"ln","id":"ldc","pts":[[690,460],[690,550]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"ltc","cx":690,"cy":550,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"ct","k":"c","bases":[[690,590,"middle",[0,1]],[690,645,"middle",[0,1]]],"need":"c","vis":[],"t":"F","x":690,"y":596,"anc":"middle"},{"f":"lb","id":"ttt","k":"tt","bases":[[470,150,"middle",[0,-1]]],"need":"tt","vis":[],"t":"F","x":470,"y":150,"anc":"middle"},{"f":"ln","id":"dpw1","pts":[[250,240],[338,240]],"w":3,"o":["ddd"],"need":"dd","sel":"ty","var":{"pnp":{}},"vis":[],"t":"F"},{"f":"ln","id":"dpw2","pts":[[382,240],[470,240]],"w":3,"o":["ddd"],"need":"dd","sel":"ty","var":{"pnp":{}},"vis":[],"t":"F"},{"f":"ln","id":"dpt","pts":[[338,218],[338,262],[382,240]],"w":3,"fill":"w","close":1,"o":["ddd"],"need":"dd","sel":"ty","var":{"pnp":{}},"vis":[],"t":"F"},{"f":"ln","id":"dpk","pts":[[382,218],[382,262]],"w":5,"o":["ddd"],"need":"dd","sel":"ty","var":{"pnp":{}},"vis":[],"t":"F"},{"f":"ln","id":"dnw1","pts":[[470,240],[382,240]],"w":3,"o":["ddd"],"need":"dd","sel":"ty","var":{"npn":{}},"vis":[],"t":"F"},{"f":"ln","id":"dnw2","pts":[[338,240],[250,240]],"w":3,"o":["ddd"],"need":"dd","sel":"ty","var":{"npn":{}},"vis":[],"t":"F"},{"f":"ln","id":"dnt","pts":[[382,218],[382,262],[338,240]],"w":3,"fill":"w","close":1,"o":["ddd"],"need":"dd","sel":"ty","var":{"npn":{}},"vis":[],"t":"F"},{"f":"ln","id":"dnk","pts":[[338,218],[338,262]],"w":5,"o":["ddd"],"need":"dd","sel":"ty","var":{"npn":{}},"vis":[],"t":"F"},{"f":"ln","id":"syb","pts":[[1010,310],[1010,450]],"w":8,"o":["symd"],"need":"sym","vis":[],"t":"F"},{"f":"ln","id":"syl","pts":[[920,380],[1010,380]],"w":3,"o":["symd"],"need":"sym","vis":[],"t":"F"},{"f":"ln","id":"syc","pts":[[1010,346],[1080,280],[1080,220]],"w":3,"o":["symd"],"need":"sym","vis":[],"t":"F"},{"f":"ln","id":"sye","pts":[[1010,414],[1080,480],[1080,540]],"w":3,"o":["symd"],"need":"sym","vis":[],"t":"F"},{"f":"ar","id":"arr","x0":1040,"y0":442,"x1":1068,"y1":469,"w":4,"o":["arrd"],"need":"sym","sel":"ty","var":{"npn":{},"pnp":{"x0":1060,"y0":461,"x1":1026,"y1":429}},"vis":[],"t":"F"},{"f":"lb","id":"sbt","k":"sb","bases":[[906,380,"end",[-1,0]]],"o":["symd"],"need":"sb","vis":[],"t":"F","x":906,"y":380,"anc":"end"},{"f":"lb","id":"sct","k":"sc","bases":[[1100,230,"start",[1,0]]],"o":["symd"],"need":"sc","vis":[],"t":"F","x":1100,"y":230,"anc":"start"},{"f":"lb","id":"set","k":"se","bases":[[1100,530,"start",[1,0]]],"o":["symd"],"need":"se","vis":[],"t":"F","x":1100,"y":530,"anc":"start"},{"f":"ar","id":"ia","x0":1090,"y0":420,"x1":1130,"y1":460,"w":3,"o":["iad"],"need":"ia","sel":"ty","var":{"npn":{},"pnp":{"x0":1130,"y0":460,"x1":1090,"y1":420}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iat","k":"ia","bases":[[1140,420,"start",[1,0]],[1130,384,"start",[1,-1]]],"o":["iad"],"need":"ia","vis":[],"t":"F","x":1140,"y":412,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU42s2tr(d, p, L){ tbFig_Draw(d, p, L, U42S2K.tr); }
// ---- 42-3 ベース接地の動き の図（※ textbook/gen/make_section.py が textbook/gen/data/u42_s3.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U42S3K = {
  trc: {"vars":[],"items":[{"f":"ln","id":"bxe","pts":[[260,300],[440,300],[440,460],[260,460]],"w":3,"fill":"w","close":1,"sel":"l1","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l1t","k":"l1","bases":[[350,380,"middle",[0,0]]],"need":"l1","vis":[],"t":"F","x":350,"y":380,"anc":"middle"},{"f":"ln","id":"bxb","pts":[[440,300],[580,300],[580,460],[440,460]],"w":3,"fill":"w","close":1,"sel":"l2","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l2t","k":"l2","bases":[[510,380,"middle",[0,0]]],"need":"l2","vis":[],"t":"F","x":510,"y":380,"anc":"middle"},{"f":"ln","id":"bxc","pts":[[580,300],[760,300],[760,460],[580,460]],"w":3,"fill":"w","close":1,"sel":"l3","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l3t","k":"l3","bases":[[670,380,"middle",[0,0]]],"need":"l3","vis":[],"t":"F","x":670,"y":380,"anc":"middle"},{"f":"ln","id":"d1n","pts":[[432,303],[448,303],[448,457],[432,457]],"w":1,"fill":"gray","close":1,"noobs":1,"no":["dl1w"],"vis":[],"t":"F"},{"f":"ln","id":"d1w","pts":[[410,303],[470,303],[470,457],[410,457]],"w":1,"fill":"gray","close":1,"noobs":1,"o":["dl1w"],"vis":[],"t":"F"},{"f":"ln","id":"d2n","pts":[[572,303],[588,303],[588,457],[572,457]],"w":1,"fill":"gray","close":1,"noobs":1,"no":["dl2w"],"vis":[],"t":"F"},{"f":"ln","id":"d2w","pts":[[550,303],[610,303],[610,457],[550,457]],"w":1,"fill":"gray","close":1,"noobs":1,"o":["dl2w"],"vis":[],"t":"F"},{"f":"ln","id":"le","pts":[[260,380],[80,380],[80,520]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lc","pts":[[760,380],[940,380],[940,520]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lb","pts":[[510,460],[510,520]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"rail","pts":[[80,760],[940,760]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"cwe","pts":[[80,520],[80,760]],"w":3,"sel":"gnd","var":{"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"bue","pts":[[80,520],[80,626]],"w":3,"sel":"gnd","var":{"base":{}},"vis":[],"t":"F"},{"f":"ln","id":"bde","pts":[[80,654],[80,760]],"w":3,"sel":"gnd","var":{"base":{}},"vis":[],"t":"F"},{"f":"ln","id":"cwb","pts":[[510,520],[510,760]],"w":3,"sel":"gnd","var":{"base":{}},"vis":[],"t":"F"},{"f":"ln","id":"bub","pts":[[510,520],[510,626]],"w":3,"sel":"gnd","var":{"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"bdb","pts":[[510,654],[510,760]],"w":3,"sel":"gnd","var":{"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"buc","pts":[[940,520],[940,626]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"bdc","pts":[[940,654],[940,760]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"b1t","pts":[[64,628],[96,628]],"w":5,"sel":["gnd","pol1"],"var":{"base|+b":{},"base|+e":{"pts":[[48,628],[112,628]]},"base|+c":{},"base|?":{"pts":[[56,628],[104,628]]},"emitter|+b":{"pts":[[478,628],[542,628]]},"emitter|+e":{"pts":[[494,628],[526,628]]},"emitter|+c":{"pts":[[494,628],[526,628]]},"emitter|?":{"pts":[[486,628],[534,628]]}},"vis":[],"t":"F"},{"f":"ln","id":"b1b","pts":[[48,652],[112,652]],"w":5,"sel":["gnd","pol1"],"var":{"base|+b":{},"base|+e":{"pts":[[64,652],[96,652]]},"base|+c":{},"base|?":{"pts":[[56,652],[104,652]]},"emitter|+b":{"pts":[[494,652],[526,652]]},"emitter|+e":{"pts":[[478,652],[542,652]]},"emitter|+c":{"pts":[[478,652],[542,652]]},"emitter|?":{"pts":[[486,652],[534,652]]}},"vis":[],"t":"F"},{"f":"ln","id":"b2t","pts":[[924,628],[956,628]],"w":5,"sel":["gnd","pol2"],"var":{"base|+b":{},"base|+e":{},"base|+c":{"pts":[[908,628],[972,628]]},"base|?":{"pts":[[916,628],[964,628]]},"emitter|+b":{},"emitter|+e":{},"emitter|+c":{"pts":[[908,628],[972,628]]},"emitter|?":{"pts":[[916,628],[964,628]]}},"vis":[],"t":"F"},{"f":"ln","id":"b2b","pts":[[908,652],[972,652]],"w":5,"sel":["gnd","pol2"],"var":{"base|+b":{},"base|+e":{},"base|+c":{"pts":[[924,652],[956,652]]},"base|?":{"pts":[[916,652],[964,652]]},"emitter|+b":{},"emitter|+e":{},"emitter|+c":{"pts":[[924,652],[956,652]]},"emitter|?":{"pts":[[916,652],[964,652]]}},"vis":[],"t":"F"},{"f":"lb","id":"vebt","k":"veb","bases":[[130,640,"start",[1,0]],[50,710,"start",[0,1]]],"need":"veb","vis":[],"t":"F","x":130,"y":640,"anc":"start"},{"f":"lb","id":"vcbt","k":"vcb","bases":[[890,640,"end",[-1,0]]],"need":"vcb","vis":[],"t":"F","x":890,"y":640,"anc":"end"},{"f":"lb","id":"vbet","k":"vbe","bases":[[560,640,"start",[1,0]]],"need":"vbe","vis":[],"t":"F","x":560,"y":640,"anc":"start"},{"f":"lb","id":"vcet","k":"vce","bases":[[890,640,"end",[-1,0]]],"need":"vce","vis":[],"t":"F","x":890,"y":640,"anc":"end"},{"f":"ln","id":"gs","pts":[[510,760],[510,790]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[80,760],[80,790]]}},"vis":[],"t":"F"},{"f":"ln","id":"g0","pts":[[470,790],[550,790]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[40,790],[120,790]]}},"vis":[],"t":"F"},{"f":"ln","id":"g1","pts":[[484,802],[536,802]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[54,802],[106,802]]}},"vis":[],"t":"F"},{"f":"ln","id":"g2","pts":[[498,814],[522,814]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[68,814],[92,814]]}},"vis":[],"t":"F"},{"f":"lb","id":"int","k":"in","bases":[[80,870,"middle",[0,1]]],"vbases":{"base":[[80,870,"middle",[0,1]]],"emitter":[[510,870,"middle",[0,1]]]},"need":"in","sel":"gnd","var":{"base":{"x":80,"y":870,"anc":"middle"},"emitter":{"x":510,"y":870,"anc":"middle"}},"vis":[],"t":"F","x":80,"y":870,"anc":"middle"},{"f":"lb","id":"outt","k":"out","bases":[[940,870,"middle",[0,1]]],"need":"out","vis":[],"t":"F","x":940,"y":870,"anc":"middle"},{"f":"c","id":"ca0","cx":290,"cy":330,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca1","cx":330,"cy":432,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca2","cx":380,"cy":330,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca3","cx":410,"cy":432,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca4","cx":290,"cy":432,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"cb","cx":335,"cy":330,"r":10,"fill":"k","mv":[["elm",160,110]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"ar","id":"ela","x0":300,"y0":270,"x1":700,"y1":270,"w":3,"o":["elm"],"need":"el","col":"#868e96","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[500,236,"middle",[0,-1]]],"need":"el","vis":[],"t":"F","x":500,"y":230,"anc":"middle"},{"f":"ar","id":"aie","x0":220,"y0":380,"x1":150,"y1":380,"w":4,"o":["ied"],"need":"ie","sel":"ty","var":{"npn":{},"pnp":{"x0":150,"y0":380,"x1":220,"y1":380}},"dflt":"npn","col":"#1971c2","vis":[],"t":"F"},{"f":"ar","id":"aic","x0":880,"y0":380,"x1":810,"y1":380,"w":4,"o":["icd"],"need":"ic","sel":"ty","var":{"npn":{},"pnp":{"x0":810,"y0":380,"x1":880,"y1":380}},"dflt":"npn","col":"#1971c2","vis":[],"t":"F"},{"f":"ar","id":"aib","x0":510,"y0":515,"x1":510,"y1":475,"w":4,"o":["ibd"],"need":"ib","sel":"ty","var":{"npn":{},"pnp":{"x0":510,"y0":475,"x1":510,"y1":515}},"dflt":"npn","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iet","k":"ie","bases":[[246,340,"end",[-1,-1]],[246,424,"end",[-1,1]]],"o":["ied"],"need":"ie","vis":[],"t":"F","x":246,"y":340,"anc":"end"},{"f":"lb","id":"ict","k":"ic","bases":[[774,340,"start",[1,-1]],[774,424,"start",[1,1]]],"o":["icd"],"need":"ic","vis":[],"t":"F","x":774,"y":340,"anc":"start"},{"f":"lb","id":"ibt","k":"ib","bases":[[534,500,"start",[1,0]],[486,500,"end",[-1,0]]],"o":["ibd"],"need":"ib","vis":[],"t":"F","x":534,"y":500,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU42s3trc(d, p, L){ tbFig_Draw(d, p, L, U42S3K.trc); }
// ---- 42-4 I_E = I_C + I_B と α の図（※ textbook/gen/make_section.py が textbook/gen/data/u42_s4.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U42S4K = {
  trc: {"vars":[],"items":[{"f":"ln","id":"bxe","pts":[[260,300],[440,300],[440,460],[260,460]],"w":3,"fill":"w","close":1,"sel":"l1","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l1t","k":"l1","bases":[[350,380,"middle",[0,0]]],"need":"l1","vis":[],"t":"F","x":350,"y":380,"anc":"middle"},{"f":"ln","id":"bxb","pts":[[440,300],[580,300],[580,460],[440,460]],"w":3,"fill":"w","close":1,"sel":"l2","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l2t","k":"l2","bases":[[510,380,"middle",[0,0]]],"need":"l2","vis":[],"t":"F","x":510,"y":380,"anc":"middle"},{"f":"ln","id":"bxc","pts":[[580,300],[760,300],[760,460],[580,460]],"w":3,"fill":"w","close":1,"sel":"l3","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l3t","k":"l3","bases":[[670,380,"middle",[0,0]]],"need":"l3","vis":[],"t":"F","x":670,"y":380,"anc":"middle"},{"f":"ln","id":"d1n","pts":[[432,303],[448,303],[448,457],[432,457]],"w":1,"fill":"gray","close":1,"noobs":1,"no":["dl1w"],"vis":[],"t":"F"},{"f":"ln","id":"d1w","pts":[[410,303],[470,303],[470,457],[410,457]],"w":1,"fill":"gray","close":1,"noobs":1,"o":["dl1w"],"vis":[],"t":"F"},{"f":"ln","id":"d2n","pts":[[572,303],[588,303],[588,457],[572,457]],"w":1,"fill":"gray","close":1,"noobs":1,"no":["dl2w"],"vis":[],"t":"F"},{"f":"ln","id":"d2w","pts":[[550,303],[610,303],[610,457],[550,457]],"w":1,"fill":"gray","close":1,"noobs":1,"o":["dl2w"],"vis":[],"t":"F"},{"f":"ln","id":"le","pts":[[260,380],[80,380],[80,520]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lc","pts":[[760,380],[940,380],[940,520]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lb","pts":[[510,460],[510,520]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"rail","pts":[[80,760],[940,760]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"cwe","pts":[[80,520],[80,760]],"w":3,"sel":"gnd","var":{"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"bue","pts":[[80,520],[80,626]],"w":3,"sel":"gnd","var":{"base":{}},"vis":[],"t":"F"},{"f":"ln","id":"bde","pts":[[80,654],[80,760]],"w":3,"sel":"gnd","var":{"base":{}},"vis":[],"t":"F"},{"f":"ln","id":"cwb","pts":[[510,520],[510,760]],"w":3,"sel":"gnd","var":{"base":{}},"vis":[],"t":"F"},{"f":"ln","id":"bub","pts":[[510,520],[510,626]],"w":3,"sel":"gnd","var":{"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"bdb","pts":[[510,654],[510,760]],"w":3,"sel":"gnd","var":{"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"buc","pts":[[940,520],[940,626]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"bdc","pts":[[940,654],[940,760]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"b1t","pts":[[64,628],[96,628]],"w":5,"sel":["gnd","pol1"],"var":{"base|+b":{},"base|+e":{"pts":[[48,628],[112,628]]},"base|+c":{},"base|?":{"pts":[[56,628],[104,628]]},"emitter|+b":{"pts":[[478,628],[542,628]]},"emitter|+e":{"pts":[[494,628],[526,628]]},"emitter|+c":{"pts":[[494,628],[526,628]]},"emitter|?":{"pts":[[486,628],[534,628]]}},"vis":[],"t":"F"},{"f":"ln","id":"b1b","pts":[[48,652],[112,652]],"w":5,"sel":["gnd","pol1"],"var":{"base|+b":{},"base|+e":{"pts":[[64,652],[96,652]]},"base|+c":{},"base|?":{"pts":[[56,652],[104,652]]},"emitter|+b":{"pts":[[494,652],[526,652]]},"emitter|+e":{"pts":[[478,652],[542,652]]},"emitter|+c":{"pts":[[478,652],[542,652]]},"emitter|?":{"pts":[[486,652],[534,652]]}},"vis":[],"t":"F"},{"f":"ln","id":"b2t","pts":[[924,628],[956,628]],"w":5,"sel":["gnd","pol2"],"var":{"base|+b":{},"base|+e":{},"base|+c":{"pts":[[908,628],[972,628]]},"base|?":{"pts":[[916,628],[964,628]]},"emitter|+b":{},"emitter|+e":{},"emitter|+c":{"pts":[[908,628],[972,628]]},"emitter|?":{"pts":[[916,628],[964,628]]}},"vis":[],"t":"F"},{"f":"ln","id":"b2b","pts":[[908,652],[972,652]],"w":5,"sel":["gnd","pol2"],"var":{"base|+b":{},"base|+e":{},"base|+c":{"pts":[[924,652],[956,652]]},"base|?":{"pts":[[916,652],[964,652]]},"emitter|+b":{},"emitter|+e":{},"emitter|+c":{"pts":[[924,652],[956,652]]},"emitter|?":{"pts":[[916,652],[964,652]]}},"vis":[],"t":"F"},{"f":"lb","id":"vebt","k":"veb","bases":[[130,640,"start",[1,0]],[50,710,"start",[0,1]]],"need":"veb","vis":[],"t":"F","x":130,"y":640,"anc":"start"},{"f":"lb","id":"vcbt","k":"vcb","bases":[[890,640,"end",[-1,0]]],"need":"vcb","vis":[],"t":"F","x":890,"y":640,"anc":"end"},{"f":"lb","id":"vbet","k":"vbe","bases":[[560,640,"start",[1,0]]],"need":"vbe","vis":[],"t":"F","x":560,"y":640,"anc":"start"},{"f":"lb","id":"vcet","k":"vce","bases":[[890,640,"end",[-1,0]]],"need":"vce","vis":[],"t":"F","x":890,"y":640,"anc":"end"},{"f":"ln","id":"gs","pts":[[510,760],[510,790]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[80,760],[80,790]]}},"vis":[],"t":"F"},{"f":"ln","id":"g0","pts":[[470,790],[550,790]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[40,790],[120,790]]}},"vis":[],"t":"F"},{"f":"ln","id":"g1","pts":[[484,802],[536,802]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[54,802],[106,802]]}},"vis":[],"t":"F"},{"f":"ln","id":"g2","pts":[[498,814],[522,814]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[68,814],[92,814]]}},"vis":[],"t":"F"},{"f":"lb","id":"int","k":"in","bases":[[80,870,"middle",[0,1]]],"vbases":{"base":[[80,870,"middle",[0,1]]],"emitter":[[510,870,"middle",[0,1]]]},"need":"in","sel":"gnd","var":{"base":{"x":80,"y":870,"anc":"middle"},"emitter":{"x":510,"y":870,"anc":"middle"}},"vis":[],"t":"F","x":80,"y":870,"anc":"middle"},{"f":"lb","id":"outt","k":"out","bases":[[940,870,"middle",[0,1]]],"need":"out","vis":[],"t":"F","x":940,"y":870,"anc":"middle"},{"f":"c","id":"ca0","cx":290,"cy":330,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca1","cx":330,"cy":432,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca2","cx":380,"cy":330,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca3","cx":410,"cy":432,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca4","cx":290,"cy":432,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"cb","cx":335,"cy":330,"r":10,"fill":"k","mv":[["elm",160,110]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"ar","id":"ela","x0":300,"y0":270,"x1":700,"y1":270,"w":3,"o":["elm"],"need":"el","col":"#868e96","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[500,236,"middle",[0,-1]]],"need":"el","vis":[],"t":"F","x":500,"y":236,"anc":"middle"},{"f":"ar","id":"aie","x0":220,"y0":380,"x1":150,"y1":380,"w":4,"o":["ied"],"need":"ie","sel":"ty","var":{"npn":{},"pnp":{"x0":150,"y0":380,"x1":220,"y1":380}},"dflt":"npn","col":"#1971c2","vis":[],"t":"F"},{"f":"ar","id":"aic","x0":880,"y0":380,"x1":810,"y1":380,"w":4,"o":["icd"],"need":"ic","sel":"ty","var":{"npn":{},"pnp":{"x0":810,"y0":380,"x1":880,"y1":380}},"dflt":"npn","col":"#1971c2","vis":[],"t":"F"},{"f":"ar","id":"aib","x0":510,"y0":515,"x1":510,"y1":475,"w":4,"o":["ibd"],"need":"ib","sel":"ty","var":{"npn":{},"pnp":{"x0":510,"y0":475,"x1":510,"y1":515}},"dflt":"npn","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iet","k":"ie","bases":[[246,340,"end",[-1,-1]],[246,424,"end",[-1,1]]],"o":["ied"],"need":"ie","vis":[],"t":"F","x":251.66,"y":334.34,"anc":"end"},{"f":"lb","id":"ict","k":"ic","bases":[[774,340,"start",[1,-1]],[774,424,"start",[1,1]]],"o":["icd"],"need":"ic","vis":[],"t":"F","x":768.34,"y":334.34,"anc":"start"},{"f":"lb","id":"ibt","k":"ib","bases":[[534,500,"start",[1,0]],[486,500,"end",[-1,0]]],"o":["ibd"],"need":"ib","vis":[],"t":"F","x":534,"y":500,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU42s4trc(d, p, L){ tbFig_Draw(d, p, L, U42S4K.trc); }
// ---- 42-5 β の図（※ textbook/gen/make_section.py が textbook/gen/data/u42_s5.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U42S5K = {
  trc: {"vars":[],"items":[{"f":"ln","id":"bxe","pts":[[260,300],[440,300],[440,460],[260,460]],"w":3,"fill":"w","close":1,"sel":"l1","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l1t","k":"l1","bases":[[350,380,"middle",[0,0]]],"need":"l1","vis":[],"t":"F","x":350,"y":380,"anc":"middle"},{"f":"ln","id":"bxb","pts":[[440,300],[580,300],[580,460],[440,460]],"w":3,"fill":"w","close":1,"sel":"l2","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l2t","k":"l2","bases":[[510,380,"middle",[0,0]]],"need":"l2","vis":[],"t":"F","x":510,"y":380,"anc":"middle"},{"f":"ln","id":"bxc","pts":[[580,300],[760,300],[760,460],[580,460]],"w":3,"fill":"w","close":1,"sel":"l3","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l3t","k":"l3","bases":[[670,380,"middle",[0,0]]],"need":"l3","vis":[],"t":"F","x":670,"y":380,"anc":"middle"},{"f":"ln","id":"d1n","pts":[[432,303],[448,303],[448,457],[432,457]],"w":1,"fill":"gray","close":1,"noobs":1,"no":["dl1w"],"vis":[],"t":"F"},{"f":"ln","id":"d1w","pts":[[410,303],[470,303],[470,457],[410,457]],"w":1,"fill":"gray","close":1,"noobs":1,"o":["dl1w"],"vis":[],"t":"F"},{"f":"ln","id":"d2n","pts":[[572,303],[588,303],[588,457],[572,457]],"w":1,"fill":"gray","close":1,"noobs":1,"no":["dl2w"],"vis":[],"t":"F"},{"f":"ln","id":"d2w","pts":[[550,303],[610,303],[610,457],[550,457]],"w":1,"fill":"gray","close":1,"noobs":1,"o":["dl2w"],"vis":[],"t":"F"},{"f":"ln","id":"le","pts":[[260,380],[80,380],[80,520]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lc","pts":[[760,380],[940,380],[940,520]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lb","pts":[[510,460],[510,520]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"rail","pts":[[80,760],[940,760]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"cwe","pts":[[80,520],[80,760]],"w":3,"sel":"gnd","var":{"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"bue","pts":[[80,520],[80,626]],"w":3,"sel":"gnd","var":{"base":{}},"vis":[],"t":"F"},{"f":"ln","id":"bde","pts":[[80,654],[80,760]],"w":3,"sel":"gnd","var":{"base":{}},"vis":[],"t":"F"},{"f":"ln","id":"cwb","pts":[[510,520],[510,760]],"w":3,"sel":"gnd","var":{"base":{}},"vis":[],"t":"F"},{"f":"ln","id":"bub","pts":[[510,520],[510,626]],"w":3,"sel":"gnd","var":{"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"bdb","pts":[[510,654],[510,760]],"w":3,"sel":"gnd","var":{"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"buc","pts":[[940,520],[940,626]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"bdc","pts":[[940,654],[940,760]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"b1t","pts":[[64,628],[96,628]],"w":5,"sel":["gnd","pol1"],"var":{"base|+b":{},"base|+e":{"pts":[[48,628],[112,628]]},"base|+c":{},"base|?":{"pts":[[56,628],[104,628]]},"emitter|+b":{"pts":[[478,628],[542,628]]},"emitter|+e":{"pts":[[494,628],[526,628]]},"emitter|+c":{"pts":[[494,628],[526,628]]},"emitter|?":{"pts":[[486,628],[534,628]]}},"vis":[],"t":"F"},{"f":"ln","id":"b1b","pts":[[48,652],[112,652]],"w":5,"sel":["gnd","pol1"],"var":{"base|+b":{},"base|+e":{"pts":[[64,652],[96,652]]},"base|+c":{},"base|?":{"pts":[[56,652],[104,652]]},"emitter|+b":{"pts":[[494,652],[526,652]]},"emitter|+e":{"pts":[[478,652],[542,652]]},"emitter|+c":{"pts":[[478,652],[542,652]]},"emitter|?":{"pts":[[486,652],[534,652]]}},"vis":[],"t":"F"},{"f":"ln","id":"b2t","pts":[[924,628],[956,628]],"w":5,"sel":["gnd","pol2"],"var":{"base|+b":{},"base|+e":{},"base|+c":{"pts":[[908,628],[972,628]]},"base|?":{"pts":[[916,628],[964,628]]},"emitter|+b":{},"emitter|+e":{},"emitter|+c":{"pts":[[908,628],[972,628]]},"emitter|?":{"pts":[[916,628],[964,628]]}},"vis":[],"t":"F"},{"f":"ln","id":"b2b","pts":[[908,652],[972,652]],"w":5,"sel":["gnd","pol2"],"var":{"base|+b":{},"base|+e":{},"base|+c":{"pts":[[924,652],[956,652]]},"base|?":{"pts":[[916,652],[964,652]]},"emitter|+b":{},"emitter|+e":{},"emitter|+c":{"pts":[[924,652],[956,652]]},"emitter|?":{"pts":[[916,652],[964,652]]}},"vis":[],"t":"F"},{"f":"lb","id":"vebt","k":"veb","bases":[[130,640,"start",[1,0]],[50,710,"start",[0,1]]],"need":"veb","vis":[],"t":"F","x":130,"y":640,"anc":"start"},{"f":"lb","id":"vcbt","k":"vcb","bases":[[890,640,"end",[-1,0]]],"need":"vcb","vis":[],"t":"F","x":890,"y":640,"anc":"end"},{"f":"lb","id":"vbet","k":"vbe","bases":[[560,640,"start",[1,0]]],"need":"vbe","vis":[],"t":"F","x":560,"y":640,"anc":"start"},{"f":"lb","id":"vcet","k":"vce","bases":[[890,640,"end",[-1,0]]],"need":"vce","vis":[],"t":"F","x":890,"y":640,"anc":"end"},{"f":"ln","id":"gs","pts":[[510,760],[510,790]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[80,760],[80,790]]}},"vis":[],"t":"F"},{"f":"ln","id":"g0","pts":[[470,790],[550,790]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[40,790],[120,790]]}},"vis":[],"t":"F"},{"f":"ln","id":"g1","pts":[[484,802],[536,802]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[54,802],[106,802]]}},"vis":[],"t":"F"},{"f":"ln","id":"g2","pts":[[498,814],[522,814]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[68,814],[92,814]]}},"vis":[],"t":"F"},{"f":"lb","id":"int","k":"in","bases":[[80,870,"middle",[0,1]]],"vbases":{"base":[[80,870,"middle",[0,1]]],"emitter":[[510,870,"middle",[0,1]]]},"need":"in","sel":"gnd","var":{"base":{"x":80,"y":870,"anc":"middle"},"emitter":{"x":510,"y":870,"anc":"middle"}},"vis":[],"t":"F","x":80,"y":870,"anc":"middle"},{"f":"lb","id":"outt","k":"out","bases":[[940,870,"middle",[0,1]]],"need":"out","vis":[],"t":"F","x":940,"y":870,"anc":"middle"},{"f":"c","id":"ca0","cx":290,"cy":330,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca1","cx":330,"cy":432,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca2","cx":380,"cy":330,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca3","cx":410,"cy":432,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca4","cx":290,"cy":432,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"cb","cx":335,"cy":330,"r":10,"fill":"k","mv":[["elm",160,110]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"ar","id":"ela","x0":300,"y0":270,"x1":700,"y1":270,"w":3,"o":["elm"],"need":"el","col":"#868e96","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[500,236,"middle",[0,-1]]],"need":"el","vis":[],"t":"F","x":500,"y":236,"anc":"middle"},{"f":"ar","id":"aie","x0":220,"y0":380,"x1":150,"y1":380,"w":4,"o":["ied"],"need":"ie","sel":"ty","var":{"npn":{},"pnp":{"x0":150,"y0":380,"x1":220,"y1":380}},"dflt":"npn","col":"#1971c2","vis":[],"t":"F"},{"f":"ar","id":"aic","x0":880,"y0":380,"x1":810,"y1":380,"w":4,"o":["icd"],"need":"ic","sel":"ty","var":{"npn":{},"pnp":{"x0":810,"y0":380,"x1":880,"y1":380}},"dflt":"npn","col":"#1971c2","vis":[],"t":"F"},{"f":"ar","id":"aib","x0":510,"y0":515,"x1":510,"y1":475,"w":4,"o":["ibd"],"need":"ib","sel":"ty","var":{"npn":{},"pnp":{"x0":510,"y0":475,"x1":510,"y1":515}},"dflt":"npn","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iet","k":"ie","bases":[[246,340,"end",[-1,-1]],[246,424,"end",[-1,1]]],"o":["ied"],"need":"ie","vis":[],"t":"F","x":246,"y":340,"anc":"end"},{"f":"lb","id":"ict","k":"ic","bases":[[774,340,"start",[1,-1]],[774,424,"start",[1,1]]],"o":["icd"],"need":"ic","vis":[],"t":"F","x":774,"y":340,"anc":"start"},{"f":"lb","id":"ibt","k":"ib","bases":[[534,500,"start",[1,0]],[486,500,"end",[-1,0]]],"o":["ibd"],"need":"ib","vis":[],"t":"F","x":534,"y":500,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU42s5trc(d, p, L){ tbFig_Draw(d, p, L, U42S5K.trc); }
var KINDS = {u42s1tr: tbU42s1tr, u42s2tr: tbU42s2tr, u42s3trc: tbU42s3trc, u42s4trc: tbU42s4trc, u42s5trc: tbU42s5trc};
// 電流の点の通り道（＋極から出る向き）。点の間隔＝base / I（I＝その道の電流の比）
var FLOWK = {
  // 42-1 の図は電流が流れないので載せない,
  // 42-2 の図は電流が流れないので載せない,
  // 42-3 の図は電流が流れないので載せない,
  // 42-4 の図は電流が流れないので載せない,
  // 42-5 の図は電流が流れないので載せない
};

// 42-1 pnp と npn の練習（※ textbook/gen/make_section.py が textbook/gen/data/u42_s1.py から作った。手で直さない（データを直して作り直す）。）
function tbU42s1_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU42s1_ratio(a){ var g = a.reduce(function(x, y){ return tbU42s1_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU42s1_par(a, b){ return a * b / (a + b); }
function tbU42s1_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU42s1_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU42s1_Qbip(r){
  var gcd = tbU42s1_gcd, ratio = tbU42s1_ratio, par = tbU42s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var _c = choices(r, [{t: "電子と正孔の2種類", v: "two"}, {t: "電子だけ", v: "e", why: "バイポーラは2種類のキャリアを使う"}, {t: "正孔だけ", v: "h", why: "バイポーラは2種類のキャリアを使う"}, {t: "ドナーとアクセプタ", v: "da", why: "ドナーとアクセプタは不純物の名前で、キャリアではない"}]);
    return {form: "u42s1bip", text: "バイポーラトランジスタは、キャリアとして □ を使う。", fig: {kind: "u42s1tr", L: tbU42s1_fig({"e":"エミッタ（E）","b":"?","c":"コレクタ（C）"}, [["ty", "pnp"], ["l1", "p"], ["l2", "n"], ["l3", "p"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["バイポーラ＝2種類", "電子と正孔の2種類のキャリアを使う"], chk: {form: "u42s1bip", p: {}}};
  }
  throw new Error("u42s1bip：条件に合う数字が見つからない");
}
function tbU42s1_Qterm(r){
  var gcd = tbU42s1_gcd, ratio = tbU42s1_ratio, par = tbU42s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var _c = choices(r, [{t: "エミッタ・ベース・コレクタ", v: "ebc"}, {t: "アノード・ベース・カソード", v: "abk", why: "アノード・カソードはダイオードの端子"}, {t: "エミッタ・アノード・コレクタ", v: "eac", why: "真ん中の端子はベース"}, {t: "p形・n形・p形", v: "pnp", why: "それは半導体の種類の並び。端子の名前ではない"}]);
    return {form: "u42s1term", text: "バイポーラトランジスタの3つの端子の名前の組として、正しい物はどれか。", fig: {kind: "u42s1tr", L: tbU42s1_fig({"e":"エミッタ（E）","b":"?","c":"コレクタ（C）"}, [["e", "?"], ["c", "?"], ["ty", "npn"], ["l1", "n"], ["l2", "p"], ["l3", "n"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["3つの端子はエミッタ・ベース・コレクタ", "ベースが真ん中"], chk: {form: "u42s1term", p: {}}};
  }
  throw new Error("u42s1term：条件に合う数字が見つからない");
}
function tbU42s1_Qmid(r){
  var gcd = tbU42s1_gcd, ratio = tbU42s1_ratio, par = tbU42s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var s = pick(r, [1,2]);
    var ty = (s == 1 ? 'pnp' : 'npn');
    var o = (s == 1 ? 'p' : 'n');
    var m = (s == 1 ? 'n' : 'p');
    var a0 = ('真ん中の ' + (s == 1 ? 'n' : 'p') + '形の部分');
    var a1 = ('左の ' + (s == 1 ? 'p' : 'n') + '形の部分');
    var a2 = ('右の ' + (s == 1 ? 'p' : 'n') + '形の部分');
    var a3 = ('左右の ' + (s == 1 ? 'p' : 'n') + '形の部分の両方');
    var _c = choices(r, [{t: String(a0), v: String(a0)}, {t: String(a1), v: String(a1), why: "ベースは必ず真ん中"}, {t: String(a2), v: String(a2), why: "ベースは必ず真ん中"}, {t: String(a3), v: String(a3), why: "両端はエミッタとコレクタ"}]);
    return {form: "u42s1mid", text: String(ty) + "形トランジスタのベースになる部分はどれか。", fig: {kind: "u42s1tr", L: tbU42s1_fig({"e":"エミッタ（E）","b":"?","c":"コレクタ（C）"}, [["ty", String(ty)], ["l1", String(o)], ["l2", String(m)], ["l3", String(o)], ["tt", String(ty) + "形"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["ベースは必ず真ん中", String(ty) + "形の真ん中は " + String(m) + "形なので、答えは" + String(a0)], chk: {form: "u42s1mid", p: {s: s}}};
  }
  throw new Error("u42s1mid：条件に合う数字が見つからない");
}
// 42-2 記号の矢印 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u42_s2.py から作った。手で直さない（データを直して作り直す）。）
function tbU42s2_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU42s2_ratio(a){ var g = a.reduce(function(x, y){ return tbU42s2_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU42s2_par(a, b){ return a * b / (a + b); }
function tbU42s2_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU42s2_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU42s2_Qmean(r){
  var gcd = tbU42s2_gcd, ratio = tbU42s2_ratio, par = tbU42s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var _c = choices(r, [{t: "エミッタとベースの間を、p から n へ流れる電流の向き", v: "pn"}, {t: "エミッタとベースの間を、電子が動く向き", v: "el", why: "電流は、電子の動く向きと逆"}, {t: "コレクタとベースの間の電流の向き", v: "cb", why: "矢印はエミッタの線に付く"}, {t: "n から p へ流れる電流の向き", v: "np", why: "ダイオードと同じで、電流は p から n へ流れる"}]);
    return {form: "u42s2mean", text: "トランジスタの記号の矢印が表す物はどれか。", fig: {kind: "u42s2tr", L: tbU42s2_fig({"e":"E","b":"B","c":"C","sym":1,"se":"E","sb":"B","sc":"C"}, [["ty", "pnp"], ["l1", "p"], ["l2", "n"], ["l3", "p"], ["tt", "pnp形"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["エミッタとベースの間はダイオードと同じ", "矢印は p から n へ流れる電流の向き"], chk: {form: "u42s2mean", p: {}}};
  }
  throw new Error("u42s2mean：条件に合う数字が見つからない");
}
function tbU42s2_Qarr(r){
  var gcd = tbU42s2_gcd, ratio = tbU42s2_ratio, par = tbU42s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var s = pick(r, [1,2]);
    var ty = (s == 1 ? 'pnp' : 'npn');
    var o = (s == 1 ? 'p' : 'n');
    var m = (s == 1 ? 'n' : 'p');
    var a0 = (s == 1 ? 'エミッタからベースへ' : 'ベースからエミッタへ');
    var a1 = (s == 1 ? 'ベースからエミッタへ' : 'エミッタからベースへ');
    var y1 = (s == 1 ? 'それは npn形。pnp形はエミッタが p' : 'それは pnp形。npn形はベースが p');
    var _c = choices(r, [{t: String(a0), v: String(a0)}, {t: String(a1), v: String(a1), why: String(y1)}, {t: "コレクタからベースへ", v: "cb", why: "矢印はエミッタの線に付く"}, {t: "ベースからコレクタへ", v: "bc", why: "矢印はエミッタの線に付く"}]);
    return {form: "u42s2arr", text: String(ty) + "形トランジスタの記号で、エミッタの線に付く矢印の向きはどれか。", fig: {kind: "u42s2tr", L: tbU42s2_fig({"e":"E","b":"B","c":"C","sym":1,"se":"E","sb":"B","sc":"C"}, [["ty", String(ty)], ["l1", String(o)], ["l2", String(m)], ["l3", String(o)], ["tt", String(ty) + "形"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["エミッタは " + String(o) + "、ベースは " + String(m) + "。電流は p から n へ", "矢印は" + String(a0) + "向く"], chk: {form: "u42s2arr", p: {s: s}}};
  }
  throw new Error("u42s2arr：条件に合う数字が見つからない");
}
function tbU42s2_Qty(r){
  var gcd = tbU42s2_gcd, ratio = tbU42s2_ratio, par = tbU42s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var s = pick(r, [1,2]);
    var tn = (s == 1 ? 'pnp' : 'npn');
    var dr = (s == 1 ? 'エミッタからベースへ（ベースの方へ）' : 'ベースからエミッタへ（外の方へ）');
    var a0 = (s == 1 ? 'pnp形' : 'npn形');
    var a1 = (s == 1 ? 'npn形' : 'pnp形');
    var y1 = (s == 1 ? 'npn形はベースが p なので、ベースからエミッタへ' : 'pnp形はエミッタが p なので、エミッタからベースへ');
    var _c = choices(r, [{t: String(a0), v: String(a0)}, {t: String(a1), v: String(a1), why: String(y1)}, {t: "ダイオード", v: "ダイオード", why: "端子が3つあるのでトランジスタ"}, {t: "p形半導体", v: "p形", why: "1つの半導体ではなく、3つをつないだ物"}]);
    return {form: "u42s2ty", text: "トランジスタの記号で、エミッタの線の矢印が" + String(dr) + "向いている。このトランジスタはどれか。", fig: {kind: "u42s2tr", L: tbU42s2_fig({"e":"E","b":"B","c":"C","sym":1,"se":"E","sb":"B","sc":"C"}, [["tt", "?"], ["l1", "?"], ["l2", "?"], ["l3", "?"], ["ty", String(tn)]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["電流は p から n へ。エミッタからベースへ流れるなら、エミッタが p", "答えは" + String(a0)], chk: {form: "u42s2ty", p: {s: s}}};
  }
  throw new Error("u42s2ty：条件に合う数字が見つからない");
}
// 42-3 ベース接地の動き の練習（※ textbook/gen/make_section.py が textbook/gen/data/u42_s3.py から作った。手で直さない（データを直して作り直す）。）
function tbU42s3_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU42s3_ratio(a){ var g = a.reduce(function(x, y){ return tbU42s3_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU42s3_par(a, b){ return a * b / (a + b); }
function tbU42s3_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU42s3_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU42s3_Qsw(r){
  var gcd = tbU42s3_gcd, ratio = tbU42s3_ratio, par = tbU42s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var s = pick(r, [1,2]);
    var tx = (s == 1 ? 'エミッタとベースの間の電圧が、およそ何 V を超えると電流が流れ出すか' : 'エミッタとベースの間に電圧を加えないまま、コレクタの側の電圧を大きくした。コレクタに電流は流れるか');
    var a0 = (s == 1 ? '約 $0.6\\,\\mathrm{V}$' : '流れない');
    var a1 = (s == 1 ? '約 $6\\,\\mathrm{V}$' : '流れる');
    var y1 = (s == 1 ? '約 0.6 V を超えたあたりで空乏層が薄くなる' : 'エミッタとベースの間の空乏層が電流をじゃまする');
    var a2 = (s == 1 ? '約 $60\\,\\mathrm{V}$' : '電圧を大きくするほど多く流れる');
    var a3 = (s == 1 ? '$0\\,\\mathrm{V}$ より大きければ必ず流れる' : '少しだけ流れる');
    var _c = choices(r, [{t: String(a0), v: String(a0)}, {t: String(a1), v: String(a1), why: String(y1)}, {t: String(a2), v: String(a2), why: String(y1)}, {t: String(a3), v: String(a3), why: String(y1)}]);
    return {form: "u42s3sw", text: "ベース接地の回路について答えよ。" + String(tx) + "。", fig: {kind: "u42s3trc", L: tbU42s3_fig({"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"base","pol1":"+b","pol2":"+c","veb":"{V}_EB","vcb":"{V}_CB","el":"電子","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["エミッタとベースの間が約 $0.6\\,\\mathrm{V}$ を超えると流れ出す。無ければ流れない", "答えは「" + String(a0) + "」"], chk: {form: "u42s3sw", p: {s: s}}};
  }
  throw new Error("u42s3sw：条件に合う数字が見つからない");
}
function tbU42s3_Qgo(r){
  var gcd = tbU42s3_gcd, ratio = tbU42s3_ratio, par = tbU42s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var _c = choices(r, [{t: "コレクタ", v: "c"}, {t: "ベース", v: "b", why: "ベースへ流れるのは少しだけ"}, {t: "エミッタへ戻る", v: "e", why: "飛び越えた勢いで、コレクタまで行く"}, {t: "空乏層で止まる", v: "dl", why: "空乏層は薄くなっていて、飛び越えられる"}]);
    return {form: "u42s3go", text: "npn形トランジスタのベース接地の回路で、エミッタからベースへ飛び越えた電子の多くは、どこへ行くか。", fig: {kind: "u42s3trc", L: tbU42s3_fig({"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"base","pol1":"+b","pol2":"+c","veb":"{V}_EB","vcb":"{V}_CB","el":"電子","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["電子はベースへ飛び越え、その勢いでコレクタまで行く", "ほとんどがコレクタへ、少しだけベースへ"], chk: {form: "u42s3go", p: {}}};
  }
  throw new Error("u42s3go：条件に合う数字が見つからない");
}
function tbU42s3_Qbias(r){
  var gcd = tbU42s3_gcd, ratio = tbU42s3_ratio, par = tbU42s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var s = pick(r, [1,2]);
    var ty = (s == 1 ? 'npn' : 'pnp');
    var o = (s == 1 ? 'n' : 'p');
    var m = (s == 1 ? 'p' : 'n');
    var a0 = (s == 1 ? 'ベースに＋、エミッタに－' : 'エミッタに＋、ベースに－');
    var a1 = (s == 1 ? 'エミッタに＋、ベースに－' : 'ベースに＋、エミッタに－');
    var y1 = (s == 1 ? 'それは pnp形。npn形はベースが p' : 'それは npn形。pnp形はエミッタが p');
    var ct = (s == 1 ? '電子' : '正孔');
    var _c = choices(r, [{t: String(a0), v: String(a0)}, {t: String(a1), v: String(a1), why: String(y1)}, {t: "どちらにつないでも流れる", v: "any", why: "エミッタとベースの間はダイオードと同じで、一方にしか流れない"}, {t: "電源をつながなくても流れる", v: "none", why: "この電源が無いと、コレクタの側の電圧を上げても流れない"}]);
    return {form: "u42s3bias", text: String(ty) + "形トランジスタのベース接地の回路で、エミッタとベースの間の電源 $V_{EB}$ をつなぐ向きとして正しい物はどれか。", fig: {kind: "u42s3trc", L: tbU42s3_fig({"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"base","pol1":"+b","pol2":"+c","veb":"{V}_EB","vcb":"{V}_CB","el":"電子","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"}, [["ty", String(ty)], ["l1", String(o)], ["l2", String(m)], ["l3", String(o)], ["pol1", "?"], ["el", String(ct)]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["エミッタとベースの間は p から n に流れる向きにつなぐ", String(ty) + "形では" + String(a0)], chk: {form: "u42s3bias", p: {s: s}}};
  }
  throw new Error("u42s3bias：条件に合う数字が見つからない");
}
// 42-4 I_E = I_C + I_B と α の練習（※ textbook/gen/make_section.py が textbook/gen/data/u42_s4.py から作った。手で直さない（データを直して作り直す）。）
function tbU42s4_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU42s4_ratio(a){ var g = a.reduce(function(x, y){ return tbU42s4_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU42s4_par(a, b){ return a * b / (a + b); }
function tbU42s4_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU42s4_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU42s4_Qie(r){
  var gcd = tbU42s4_gcd, ratio = tbU42s4_ratio, par = tbU42s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var c = pick(r, [10,15,20,25,30,40,49,50,60,98]);
    var b = pick(r, [2,4,5,8,10,20]);
    var IC = (c / 10);
    var IB = (b / 100);
    var IE = (c / 10 + b / 100);
    var X = (c / 10 - b / 100);
    if (!(nice(IE) && nice(X) && distinct([IE, X, IC, IB]) && IB * 20 <= IC)) continue;
    var _c = choices(r, [{t: "$" + fmt(IE) + "\\,\\mathrm{mA}$", v: fmt(IE)}, {t: "$" + fmt(X) + "\\,\\mathrm{mA}$", v: fmt(X), why: "引いた。エミッタ電流は2つの和"}, {t: "$" + fmt(IC) + "\\,\\mathrm{mA}$", v: fmt(IC), why: "ベース電流を足していない"}, {t: "$" + fmt(IB) + "\\,\\mathrm{mA}$", v: fmt(IB), why: "ベース電流だけ。コレクタ電流も足す"}]);
    return {form: "u42s4ie", text: "図のトランジスタで、コレクタ電流が $" + fmt(IC) + "\\,\\mathrm{mA}$、ベース電流が $" + fmt(IB) + "\\,\\mathrm{mA}$ であった。エミッタ電流は何 mA か。", fig: {kind: "u42s4trc", L: tbU42s4_fig({"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"base","pol1":"+b","pol2":"+c","veb":"{V}_EB","vcb":"{V}_CB","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"}, [["ic", "{I}_C=" + fmt(IC) + " mA"], ["ib", "{I}_B=" + fmt(IB) + " mA"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_E = I_C + I_B$", "$I_E = " + fmt(IC) + " + " + fmt(IB) + " = " + fmt(IE) + "\\,\\mathrm{mA}$"], chk: {form: "u42s4ie", p: {c: c, b: b}}};
  }
  throw new Error("u42s4ie：条件に合う数字が見つからない");
}
function tbU42s4_Qic(r){
  var gcd = tbU42s4_gcd, ratio = tbU42s4_ratio, par = tbU42s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var e = pick(r, [10,15,20,25,30,40,50,60,100]);
    var b = pick(r, [2,4,5,8,10,20]);
    var IE = (e / 10);
    var IB = (b / 100);
    var IC = (e / 10 - b / 100);
    var X = (e / 10 + b / 100);
    if (!(nice(IC) && nice(X) && distinct([IC, X, IE, IB]) && IB * 20 <= IE)) continue;
    var _c = choices(r, [{t: "$" + fmt(IC) + "\\,\\mathrm{mA}$", v: fmt(IC)}, {t: "$" + fmt(X) + "\\,\\mathrm{mA}$", v: fmt(X), why: "足した。$I_C = I_E - I_B$"}, {t: "$" + fmt(IE) + "\\,\\mathrm{mA}$", v: fmt(IE), why: "ベース電流を引いていない"}, {t: "$" + fmt(IB) + "\\,\\mathrm{mA}$", v: fmt(IB), why: "これはベース電流"}]);
    return {form: "u42s4ic", text: "図のトランジスタで、エミッタ電流が $" + fmt(IE) + "\\,\\mathrm{mA}$、ベース電流が $" + fmt(IB) + "\\,\\mathrm{mA}$ であった。コレクタ電流は何 mA か。", fig: {kind: "u42s4trc", L: tbU42s4_fig({"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"base","pol1":"+b","pol2":"+c","veb":"{V}_EB","vcb":"{V}_CB","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"}, [["ie", "{I}_E=" + fmt(IE) + " mA"], ["ib", "{I}_B=" + fmt(IB) + " mA"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_E = I_C + I_B$ より $I_C = I_E - I_B$", "$I_C = " + fmt(IE) + " - " + fmt(IB) + " = " + fmt(IC) + "\\,\\mathrm{mA}$"], chk: {form: "u42s4ic", p: {e: e, b: b}}};
  }
  throw new Error("u42s4ic：条件に合う数字が見つからない");
}
function tbU42s4_Qal(r){
  var gcd = tbU42s4_gcd, ratio = tbU42s4_ratio, par = tbU42s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var e = pick(r, [1,2,4,5,10,20]);
    var a = pick(r, [95,96,98,99]);
    var DC = (e * a / 100);
    var AL = (a / 100);
    var INV = ((200 - a) / 100);
    var IBR = ((100 - a) / 100);
    var CB = (a / (100 - a));
    if (!(nice(DC) && nice(INV) && distinct([AL, INV, IBR, CB]))) continue;
    var _c = choices(r, [{t: "$" + fmt(AL) + "$", v: fmt(AL)}, {t: "$" + fmt(INV) + "$", v: fmt(INV), why: "コレクタ電流はエミッタ電流より小さいので、$\\alpha$ は $1$ より小さい"}, {t: "$" + fmt(IBR) + "$", v: fmt(IBR), why: "これはベース電流の変化の割合"}, {t: "$" + fmt(CB) + "$", v: fmt(CB), why: "分母はエミッタ電流の変化"}]);
    return {form: "u42s4al", text: "ベース接地のトランジスタで、エミッタ電流を $" + fmt(e) + "\\,\\mathrm{mA}$ 変えたところ、コレクタ電流が $" + fmt(DC) + "\\,\\mathrm{mA}$ 変わった。電流増幅率 $\\alpha$ はいくらか。", fig: {kind: "u42s4trc", L: tbU42s4_fig({"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"base","pol1":"+b","pol2":"+c","veb":"{V}_EB","vcb":"{V}_CB","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"}, [["ie", "{Δ}{I}_E=" + fmt(e) + " mA"], ["ic", "{Δ}{I}_C=" + fmt(DC) + " mA"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\alpha = \\dfrac{\\Delta I_C}{\\Delta I_E}$", "$\\alpha = \\dfrac{" + fmt(DC) + "}{" + fmt(e) + "} = " + fmt(AL) + "$"], chk: {form: "u42s4al", p: {e: e, a: a}}};
  }
  throw new Error("u42s4al：条件に合う数字が見つからない");
}
// 42-5 β の練習（※ textbook/gen/make_section.py が textbook/gen/data/u42_s5.py から作った。手で直さない（データを直して作り直す）。）
function tbU42s5_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU42s5_ratio(a){ var g = a.reduce(function(x, y){ return tbU42s5_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU42s5_par(a, b){ return a * b / (a + b); }
function tbU42s5_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU42s5_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU42s5_Qrng(r){
  var gcd = tbU42s5_gcd, ratio = tbU42s5_ratio, par = tbU42s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var s = pick(r, [1,2]);
    var nm = (s == 1 ? 'エミッタ接地の電流増幅率 $\\beta$' : 'ベース接地の電流増幅率 $\\alpha$');
    var a0 = (s == 1 ? '$50$〜$200$ くらい' : 'ほぼ $1$');
    var a1 = (s == 1 ? 'ほぼ $1$' : '$50$〜$200$ くらい');
    var y1 = (s == 1 ? 'それは $\\alpha$。$\\beta$ は小さいベース電流で割るので大きい' : 'それは $\\beta$。$\\alpha$ はほぼ同じ大きさの電流どうしの割合');
    var _c = choices(r, [{t: String(a0), v: String(a0)}, {t: String(a1), v: String(a1), why: String(y1)}, {t: "$0.6$ くらい", v: "0.6", why: "$0.6\\,\\mathrm{V}$ は、電流が流れ出すエミッタとベースの間の電圧"}, {t: "ほぼ $0$", v: "0", why: "コレクタ電流は大きいので、ほぼ $0$ にはならない"}]);
    return {form: "u42s5rng", text: String(nm) + "は、およそいくらか。", fig: {kind: "u42s5trc", L: tbU42s5_fig({"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"emitter","pol1":"+b","pol2":"+c","vbe":"{V}_BE","vce":"{V}_CE","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\alpha = \\dfrac{\\Delta I_C}{\\Delta I_E}$ はほぼ $1$、$\\beta = \\dfrac{\\Delta I_C}{\\Delta I_B}$ は $50$〜$200$ くらい", "答えは" + String(a0)], chk: {form: "u42s5rng", p: {s: s}}};
  }
  throw new Error("u42s5rng：条件に合う数字が見つからない");
}
function tbU42s5_Qb(r){
  var gcd = tbU42s5_gcd, ratio = tbU42s5_ratio, par = tbU42s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var b = pick(r, [1,2,4,5,10,20]);
    var be = pick(r, [50,60,80,100,120,150,200]);
    var IB = (b / 100);
    var IC = (be * b / 100);
    var INV = (1 / be);
    var AL = (be / (be + 1));
    var DF = (be * b / 100 - b / 100);
    if (!(nice(IC) && nice(INV) && nice(DF) && distinct([be, INV, AL, DF]))) continue;
    var _c = choices(r, [{t: "$" + fmt(be) + "$", v: fmt(be)}, {t: "$" + fmt(INV) + "$", v: fmt(INV), why: "分母と分子が逆。$\\beta = \\dfrac{\\Delta I_C}{\\Delta I_B}$"}, {t: "$" + fmt(DF) + "$", v: fmt(DF), why: "引いた。割合は割り算で出す"}, {t: "$\\dfrac{" + fmt(be) + "}{" + fmt(be + 1) + "}$", v: fmt(AL), why: "分母はベース電流の変化。エミッタ電流の変化で割ると $\\alpha$"}]);
    return {form: "u42s5b", text: "エミッタ接地のトランジスタで、ベース電流を $" + fmt(IB) + "\\,\\mathrm{mA}$ 変えたところ、コレクタ電流が $" + fmt(IC) + "\\,\\mathrm{mA}$ 変わった。電流増幅率 $\\beta$ はいくらか。", fig: {kind: "u42s5trc", L: tbU42s5_fig({"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"emitter","pol1":"+b","pol2":"+c","vbe":"{V}_BE","vce":"{V}_CE","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"}, [["ib", "{Δ}{I}_B=" + fmt(IB) + " mA"], ["ic", "{Δ}{I}_C=" + fmt(IC) + " mA"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\beta = \\dfrac{\\Delta I_C}{\\Delta I_B}$", "$\\beta = \\dfrac{" + fmt(IC) + "}{" + fmt(IB) + "} = " + fmt(be) + "$"], chk: {form: "u42s5b", p: {b: b, be: be}}};
  }
  throw new Error("u42s5b：条件に合う数字が見つからない");
}
function tbU42s5_Qab(r){
  var gcd = tbU42s5_gcd, ratio = tbU42s5_ratio, par = tbU42s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [950,960,975,980,990,995]);
    var AL = (a / 1000);
    var BE = (a / (1000 - a));
    var P1 = (1000 / (1000 - a));
    var RV = ((1000 - a) / a);
    var OM = ((1000 - a) / 1000);
    if (!(nice(BE) && nice(P1) && nice(OM))) continue;
    var _c = choices(r, [{t: "$" + fmt(BE) + "$", v: fmt(BE)}, {t: "$" + fmt(P1) + "$", v: fmt(P1), why: "分子は $\\alpha$。$\\beta = \\dfrac{\\alpha}{1 - \\alpha}$"}, {t: "$" + fmt(OM) + "$", v: fmt(OM), why: "これは $1 - \\alpha$"}, {t: "$" + fmt(AL) + "$", v: fmt(AL), why: "これは $\\alpha$ のまま"}]);
    return {form: "u42s5ab", text: "ベース接地の電流増幅率が $\\alpha = " + fmt(AL) + "$ のトランジスタがある。エミッタ接地の電流増幅率 $\\beta$ はいくらか。", fig: {kind: "u42s5trc", L: tbU42s5_fig({"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"emitter","pol1":"+b","pol2":"+c","vbe":"{V}_BE","vce":"{V}_CE","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\beta = \\dfrac{\\alpha}{1 - \\alpha}$", "$\\beta = \\dfrac{" + fmt(AL) + "}{1 - " + fmt(AL) + "} = \\dfrac{" + fmt(AL) + "}{" + fmt(OM) + "} = " + fmt(BE) + "$"], chk: {form: "u42s5ab", p: {a: a}}};
  }
  throw new Error("u42s5ab：条件に合う数字が見つからない");
}
var GEN = {
  // 42-1 pnp と npn
  1: function(r, lv){ return pick(r, lv && {b: [tbU42s1_Qbip, tbU42s1_Qbip], c: [tbU42s1_Qterm, tbU42s1_Qterm], a: [tbU42s1_Qmid, tbU42s1_Qmid, tbU42s1_Qmid]}[lv] || [tbU42s1_Qbip, tbU42s1_Qbip, tbU42s1_Qterm, tbU42s1_Qterm, tbU42s1_Qmid, tbU42s1_Qmid, tbU42s1_Qmid])(r); },
  // 42-2 記号の矢印
  2: function(r, lv){ return pick(r, lv && {b: [tbU42s2_Qmean, tbU42s2_Qmean], c: [tbU42s2_Qarr, tbU42s2_Qarr, tbU42s2_Qarr, tbU42s2_Qarr], a: [tbU42s2_Qty, tbU42s2_Qty, tbU42s2_Qty]}[lv] || [tbU42s2_Qmean, tbU42s2_Qmean, tbU42s2_Qarr, tbU42s2_Qarr, tbU42s2_Qarr, tbU42s2_Qarr, tbU42s2_Qty, tbU42s2_Qty, tbU42s2_Qty])(r); },
  // 42-3 ベース接地の動き
  3: function(r, lv){ return pick(r, lv && {b: [tbU42s3_Qsw, tbU42s3_Qsw], c: [tbU42s3_Qgo, tbU42s3_Qgo, tbU42s3_Qgo], a: [tbU42s3_Qbias, tbU42s3_Qbias, tbU42s3_Qbias]}[lv] || [tbU42s3_Qsw, tbU42s3_Qsw, tbU42s3_Qgo, tbU42s3_Qgo, tbU42s3_Qgo, tbU42s3_Qbias, tbU42s3_Qbias, tbU42s3_Qbias])(r); },
  // 42-4 I_E = I_C + I_B と α
  4: function(r, lv){ return pick(r, lv && {b: [tbU42s4_Qie, tbU42s4_Qie, tbU42s4_Qie], c: [tbU42s4_Qic, tbU42s4_Qic, tbU42s4_Qic], a: [tbU42s4_Qal, tbU42s4_Qal, tbU42s4_Qal]}[lv] || [tbU42s4_Qie, tbU42s4_Qie, tbU42s4_Qie, tbU42s4_Qic, tbU42s4_Qic, tbU42s4_Qic, tbU42s4_Qal, tbU42s4_Qal, tbU42s4_Qal])(r); },
  // 42-5 β
  5: function(r, lv){ return pick(r, lv && {b: [tbU42s5_Qrng, tbU42s5_Qrng], c: [tbU42s5_Qb, tbU42s5_Qb, tbU42s5_Qb], a: [tbU42s5_Qab, tbU42s5_Qab, tbU42s5_Qab]}[lv] || [tbU42s5_Qrng, tbU42s5_Qrng, tbU42s5_Qb, tbU42s5_Qb, tbU42s5_Qb, tbU42s5_Qab, tbU42s5_Qab, tbU42s5_Qab])(r); }
};

return {kinds: KINDS, flowk: FLOWK, gen: GEN, data: {"slides":[{"id":"t42s1e","scene":"t42s1e","kind":"u42s1tr","lab":{"e":"エミッタ（E）","b":"ベース（B）","c":"コレクタ（C）","ty":["pnp","npn"],"l1":["p","n"],"l2":["n","p"],"l3":["p","n"],"tt":["pnp形","npn形"]},"viewbox":"62 107 1082 581","band":{"want":"トランジスタのつくり","ans":"pnp形と npn形。端子はエミッタ・ベース・コレクタで、ベースは真ん中","full":"電子と正孔の2種類をキャリアに使うバイポーラトランジスタ。p・n・p の順が pnp形、n・p・n の順が npn形。端子はエミッタ・ベース・コレクタで、ベースは必ず真ん中。"},"narr":{"start":{"co":1,"tyv":0,"symd":0,"arrd":0,"l1v":0,"l2v":0,"l3v":0,"ttv":0},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"トランジスタは、ダイオードと同じ半導体の部品です。スイッチや増幅に使います。","at":{"道筋":1.0},"after":[],"route":1},{"text":"キャリアに電子と正孔の2種類を使う物を、バイポーラトランジスタといいます。ふつうトランジスタと言えばこれです。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"p形・n形・p形の順につないだ物を、pnp形といいます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["L1","L2","L3","Tt"]},{"text":"n形・p形・n形の順につないだ物を、npn形といいます。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"ty","emph":["L1","L2","L3","Tt"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"3つの端子は、エミッタ・ベース・コレクタです。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":3,"emph":["E","B","C"]},{"text":"ベースは必ず真ん中で、両端がエミッタとコレクタです。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["B","L2"]}]}],"groups":{"L1":["bx0","l1t0","l1t1"],"L2":["bx1","l2t0","l2t1"],"L3":["bx2","l3t0","l3t1"],"E":["lde","lte","et0","et1"],"B":["ldb","ltb","bt0","bt1"],"C":["ldc","ltc","ct0","ct1"],"Tt":["ttt0","ttt1"],"Dd":["dpw1","dpw2","dpt","dpk","dnw1","dnw2","dnt","dnk"],"Sym":["syb","syl","syc","sye","sbt0","sbt1","sct0","sct1","set0","set1"],"Arr":["arr","arr:h"],"Ia":["ia","ia:h","iat0","iat1"]},"moves":{"ty":{"to":{"tyv":1,"l1v":1,"l2v":1,"l3v":1,"ttv":1},"dur":0.8}},"route":[]}},{"id":"t42s1x","scene":"t42s1x","kind":"u42s1tr","lab":{"e":"エミッタ（E）","b":"?","c":"コレクタ（C）","ty":"npn","l1":"n","l2":"p","l3":"n","tt":"npn形"},"viewbox":"62 107 1082 581","band":{"want":"npn形のベースの部分","ans":"真ん中の p形の部分"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"求めるのは、npn形トランジスタのベースになる部分です。","at":{"強調":1.0},"after":[],"emph":["Tt"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"npn形は、n形・p形・n形の順です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["L1","L2","L3"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"ベースは必ず真ん中です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["B"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"真ん中は p形なので、ベースは p形の部分です。","at":{"道筋":1.0,"強調":1.0,"答え":1.0},"after":[],"route":3,"emph":["L2"],"ans":true}]}],"groups":{"L1":["bx0","l1t0","l1t1"],"L2":["bx1","l2t0","l2t1"],"L3":["bx2","l3t0","l3t1"],"E":["lde","lte","et0","et1"],"B":["ldb","ltb","bt0","bt1"],"C":["ldc","ltc","ct0","ct1"],"Tt":["ttt0","ttt1"],"Dd":["dpw1","dpw2","dpt","dpk","dnw1","dnw2","dnt","dnk"],"Sym":["syb","syl","syc","sye","sbt0","sbt1","sct0","sct1","set0","set1"],"Arr":["arr","arr:h"],"Ia":["ia","ia:h","iat0","iat1"]},"moves":{},"route":[]}},{"id":"t42s2e","scene":"t42s2e","kind":"u42s2tr","lab":{"e":"E","b":"B","c":"C","sym":1,"se":"E","sb":"B","sc":"C","ty":["pnp","npn"],"l1":["p","n"],"l2":["n","p"],"l3":["p","n"],"tt":["pnp形","npn形"],"dd":1,"ia":"p→n"},"viewbox":"126 104 1172 537","band":{"want":"記号の矢印の向き","ans":"エミッタとベースの間の、p から n へ流れる電流の向き","full":"エミッタとベースの間はダイオードと同じで、p から n に電流が流れる。pnp形はエミッタ→ベース、npn形はベース→エミッタ。"},"narr":{"start":{"co":1,"tyv":0,"symd":1,"arrd":0,"ddd":0,"iad":0,"l1v":0,"l2v":0,"l3v":0,"ttv":0},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"記号の矢印は、エミッタの線に付いています。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Sym","Arr","E"]},{"text":"エミッタとベースの間は p と n がくっついていて、ダイオードと同じです。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"dd","emph":["Dd","L1","L2"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"ダイオードは、p から n に電流が流れ、n から p には流れません。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["Dd"]},{"text":"矢印は、この p から n へ流れる電流の向きです。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"arr","emph":["Arr","Ia"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"pnp形は、エミッタが p、ベースが n なので、矢印はエミッタからベースへ向きます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":3,"emph":["Arr","Tt"]},{"text":"npn形は、ベースが p、エミッタが n なので、矢印はベースからエミッタへ向きます。","at":{"動き":1.0,"強調":1.0,"答え":1.0},"after":[],"move":"ty","emph":["Arr","Tt"],"ans":true}]}],"groups":{"L1":["bx0","l1t0","l1t1"],"L2":["bx1","l2t0","l2t1"],"L3":["bx2","l3t0","l3t1"],"E":["lde","lte","et0","et1"],"B":["ldb","ltb","bt0","bt1"],"C":["ldc","ltc","ct0","ct1"],"Tt":["ttt0","ttt1"],"Dd":["dpw1","dpw2","dpt","dpk","dnw1","dnw2","dnt","dnk"],"Sym":["syb","syl","syc","sye","sbt0","sbt1","sct0","sct1","set0","set1"],"Arr":["arr","arr:h"],"Ia":["ia","ia:h","iat0","iat1"]},"moves":{"dd":{"to":{"ddd":1},"dur":0.6},"arr":{"to":{"arrd":1,"iad":1},"dur":0.6},"ty":{"to":{"tyv":1,"l1v":1,"l2v":1,"l3v":1,"ttv":1},"dur":0.8}},"route":[]}},{"id":"t42s2x","scene":"t42s2x","kind":"u42s2tr","lab":{"e":"E","b":"B","c":"C","sym":1,"se":"E","sb":"B","sc":"C","ty":"npn","l1":"n","l2":"p","l3":"n","tt":"npn形"},"viewbox":"126 104 1172 537","band":{"want":"npn形の記号の矢印","ans":"ベースからエミッタへ向く"},"narr":{"start":{"co":1,"symd":1,"arrd":0},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"求めるのは、npn形の記号の矢印の向きです。","at":{"強調":1.0},"after":[],"emph":["Arr","Tt"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"npn形では、エミッタは n、ベースは真ん中の p です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["L1","L2"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"電流は p から n に流れるので、ベースからエミッタへです。","at":{"道筋":1.0},"after":[],"route":2}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"矢印は、ベースからエミッタへ向きます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"答え":1.0},"after":[],"route":3,"move":"arr","emph":["Arr"],"ans":true}]}],"groups":{"L1":["bx0","l1t0","l1t1"],"L2":["bx1","l2t0","l2t1"],"L3":["bx2","l3t0","l3t1"],"E":["lde","lte","et0","et1"],"B":["ldb","ltb","bt0","bt1"],"C":["ldc","ltc","ct0","ct1"],"Tt":["ttt0","ttt1"],"Dd":["dpw1","dpw2","dpt","dpk","dnw1","dnw2","dnt","dnk"],"Sym":["syb","syl","syc","sye","sbt0","sbt1","sct0","sct1","set0","set1"],"Arr":["arr","arr:h"],"Ia":["ia","ia:h","iat0","iat1"]},"moves":{"arr":{"to":{"arrd":1},"dur":0.6}},"route":[]}},{"id":"t42s3e","scene":"t42s3e","kind":"u42s3trc","lab":{"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"base","pol1":"+b","pol2":"+c","veb":"{V}_EB","vcb":"{V}_CB","el":"電子","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"},"viewbox":"19 189 982 721","band":{"want":"ベース接地での電子と電流の流れ","ans":"電子はほとんどコレクタへ、少しだけベースへ。電流は電子と逆向き","full":"エミッタとベースの間を p→n に流れる向きに電源をつなぐと、空乏層が薄くなり、電子が飛び越えてほとんどコレクタへ行く。少しだけベースへ流れる。電流は電子と逆向き。約 0.6 V を超えると流れ出す。"},"narr":{"start":{"co":1,"dl1w":0.5,"dl2w":0.8,"elm":0,"ied":0,"icd":0,"ibd":0},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"ベースを接地した回路を、ベース接地といいます。エミッタを接地すればエミッタ接地です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["G"]},{"text":"エミッタとベースの間は、p から n に電流が流れる向きに電源をつなぎます。npn形では、ベースに＋⁠、エミッタに－⁠です。","at":{"強調":1.0},"after":[],"emph":["Veb","L1","L2"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"すると、エミッタとベースの間の空乏層が薄くなります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":2,"move":"dl","emph":["Dl1"]},{"text":"エミッタの自由電子がベースへ飛び越え、その勢いで、ほとんどがコレクタまで行きます。少しだけベースへ流れます。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"el","emph":["El"]},{"text":"コレクタの側の電源 $V_{CB}$ が、電子を受け取ります。電流の向きは、電子と逆です。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"i","emph":["Vcb","Ie","Ic","Ib"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"エミッタとベースの間の電圧が約 $0.6\\,\\mathrm{V}$ を超えると、空乏層が薄くなって電流が流れ出します。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":3,"emph":["Veb"]},{"text":"この電圧が無いと、コレクタの側の電圧をいくら上げても流れません。スイッチとして使えます。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["Vcb"]}]}],"groups":{"L1":["bxe","l1t0","l1t1"],"L2":["bxb","l2t0","l2t1"],"L3":["bxc","l3t0","l3t1"],"Dl1":["d1n","d1w"],"Dl2":["d2n","d2w"],"Ie":["le","bue","bde","bub","bdb","buc","bdc","aie","aie:h","iet0","iet1"],"Ic":["lc","aic","aic:h","ict0","ict1"],"Ib":["lb","aib","aib:h","ibt0","ibt1"],"G":["rail","cwe","cwb","gs","g0","g1","g2"],"Bat1":["b1t","b1b"],"Bat2":["b2t","b2b"],"Veb":["vebt0","vebt1"],"Vcb":["vcbt0","vcbt1"],"Vbe":["vbet0","vbet1"],"Vce":["vcet0","vcet1"],"In":["int0","int1"],"Out":["outt0","outt1"],"El":["ca0","ca1","ca2","ca3","ca4","cb","ela","ela:h","elt0","elt1"]},"moves":{"dl":{"to":{"dl1w":0},"dur":0.6},"el":{"to":{"elm":1},"dur":1.5},"i":{"to":{"ied":1,"icd":1,"ibd":1},"dur":0.6}},"route":[]}},{"id":"t42s3x","scene":"t42s3x","kind":"u42s3trc","lab":{"ty":"pnp","l1":"p","l2":"n","l3":"p","gnd":"base","pol1":"?","pol2":"+b","veb":"{V}_EB","vcb":"{V}_CB","el":"正孔","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"},"viewbox":"19 189 982 721","band":{"want":"pnp形のベース接地で、$V_{EB}$ をつなぐ向き","ans":"エミッタに＋、ベースに－"},"narr":{"start":{"co":1,"dl1w":0.5},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"求めるのは、pnp形のベース接地で、エミッタとベースの間の電源をつなぐ向きです。","at":{"強調":1.0},"after":[],"emph":["Veb"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"pnp形では、エミッタが p、ベースが n です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["L1","L2"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"p から n、つまりエミッタからベースへ電流が流れる向きにつなぎます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["Ie"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"＋⁠は p の側なので、エミッタに＋⁠、ベースに－⁠です。","at":{"道筋":1.0,"強調":1.0,"答え":1.0},"after":[],"route":3,"emph":["Veb"],"ans":true}]}],"groups":{"L1":["bxe","l1t0","l1t1"],"L2":["bxb","l2t0","l2t1"],"L3":["bxc","l3t0","l3t1"],"Dl1":["d1n","d1w"],"Dl2":["d2n","d2w"],"Ie":["le","bue","bde","bub","bdb","buc","bdc","aie","aie:h","iet0","iet1"],"Ic":["lc","aic","aic:h","ict0","ict1"],"Ib":["lb","aib","aib:h","ibt0","ibt1"],"G":["rail","cwe","cwb","gs","g0","g1","g2"],"Bat1":["b1t","b1b"],"Bat2":["b2t","b2b"],"Veb":["vebt0","vebt1"],"Vcb":["vcbt0","vcbt1"],"Vbe":["vbet0","vbet1"],"Vce":["vcet0","vcet1"],"In":["int0","int1"],"Out":["outt0","outt1"],"El":["ca0","ca1","ca2","ca3","ca4","cb","ela","ela:h","elt0","elt1"]},"moves":{},"route":[]}},{"id":"t42s4e","scene":"t42s4e","kind":"u42s4trc","lab":{"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"base","pol1":"+b","pol2":"+c","veb":"{V}_EB","vcb":"{V}_CB","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"},"viewbox":"-90 258 1257 660","band":{"want":"3つの電流の関係と α","ans":"$I_E = I_C + I_B$、$\\alpha = \\dfrac{\\Delta I_C}{\\Delta I_E}$ はほぼ $1$","full":"エミッタ電流はコレクタ電流とベース電流の和。ベース電流はとても小さい。ベース接地の電流増幅率 α＝ΔI_C/ΔI_E はほぼ 1。"},"narr":{"start":{"co":1,"ied":0,"icd":0,"ibd":0},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"コレクタ電流とベース電流が入り、エミッタ電流が出ていきます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"i","emph":["Ie","Ic","Ib"]},{"text":"キルヒホッフの第1法則より、エミッタ電流は2つの和です。","at":{"式":1.0,"強調":1.0},"after":["強調"],"eq":[{"cont":false,"items":[["I_E = I_C + I_B"]]}],"emph":["Ie","Ic","Ib"]},{"text":"ベース電流はとても小さいので、コレクタ電流とエミッタ電流はほぼ同じ大きさです。エミッタ電流が少し大きくなります。","at":{"強調":1.0},"after":[],"emph":["Ib"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"ベース接地では、エミッタ電流を入力、コレクタ電流を出力と見ます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["In","Out","Ie","Ic"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"エミッタ電流の変化に対する、コレクタ電流の変化の割合を、電流増幅率 $\\alpha$ といいます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"emph":["Ie","Ic"],"eq":[{"cont":false,"items":[["\\alpha = \\dfrac{\\Delta I_C}{\\Delta I_E}"]]}]},{"text":"$\\Delta$ は変化の量を表します。2つの電流はほぼ同じなので、$\\alpha$ はほぼ $1$ です。","at":{"答え":1.0},"after":[],"ans":true}]}],"groups":{"L1":["bxe","l1t0","l1t1"],"L2":["bxb","l2t0","l2t1"],"L3":["bxc","l3t0","l3t1"],"Dl1":["d1n","d1w"],"Dl2":["d2n","d2w"],"Ie":["le","bue","bde","bub","bdb","buc","bdc","aie","aie:h","iet0","iet1"],"Ic":["lc","aic","aic:h","ict0","ict1"],"Ib":["lb","aib","aib:h","ibt0","ibt1"],"G":["rail","cwe","cwb","gs","g0","g1","g2"],"Bat1":["b1t","b1b"],"Bat2":["b2t","b2b"],"Veb":["vebt0","vebt1"],"Vcb":["vcbt0","vcbt1"],"Vbe":["vbet0","vbet1"],"Vce":["vcet0","vcet1"],"In":["int0","int1"],"Out":["outt0","outt1"],"El":["ca0","ca1","ca2","ca3","ca4","cb","ela","ela:h","elt0","elt1"]},"moves":{"i":{"to":{"ied":1,"icd":1,"ibd":1},"dur":0.6}},"route":[]}},{"id":"t42s4x","scene":"t42s4x","kind":"u42s4trc","lab":{"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"base","pol1":"+b","pol2":"+c","veb":"{V}_EB","vcb":"{V}_CB","ie":"{Δ}{I}_E=5 mA","ic":"{Δ}{I}_C=4.9 mA","ib":"{I}_B","in":"入力","out":"出力"},"viewbox":"-90 258 1257 660","band":{"want":"電流増幅率 $\\alpha$","known":"$\\Delta I_E = 5\\,\\mathrm{mA},\\;\\; \\Delta I_C = 4.9\\,\\mathrm{mA}$","ans":"$0.98$"},"narr":{"start":{"co":1,"ied":1,"icd":1,"ibd":1},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"求めるのは、ベース接地の電流増幅率、$\\alpha$ です。","at":{"強調":1.0},"after":[],"emph":["Ie","Ic"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"$\\alpha$ は、エミッタ電流の変化に対するコレクタ電流の変化の割合です。","at":{"道筋":1.0,"式":1.0},"after":[],"route":1,"eq":[{"cont":false,"items":[["\\alpha = \\dfrac{\\Delta I_C}{\\Delta I_E}"]]}]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"数を入れます。","at":{"道筋":1.0,"式":1.0},"after":[],"route":2,"eq":[{"cont":false,"items":[["\\alpha = \\dfrac{4.9}{5} = 0.98"]]}]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"ほぼ $1$ なので、合っています。","at":{"道筋":1.0,"答え":1.0},"after":[],"route":3,"ans":true}]}],"groups":{"L1":["bxe","l1t0","l1t1"],"L2":["bxb","l2t0","l2t1"],"L3":["bxc","l3t0","l3t1"],"Dl1":["d1n","d1w"],"Dl2":["d2n","d2w"],"Ie":["le","bue","bde","bub","bdb","buc","bdc","aie","aie:h","iet0","iet1"],"Ic":["lc","aic","aic:h","ict0","ict1"],"Ib":["lb","aib","aib:h","ibt0","ibt1"],"G":["rail","cwe","cwb","gs","g0","g1","g2"],"Bat1":["b1t","b1b"],"Bat2":["b2t","b2b"],"Veb":["vebt0","vebt1"],"Vcb":["vcbt0","vcbt1"],"Vbe":["vbet0","vbet1"],"Vce":["vcet0","vcet1"],"In":["int0","int1"],"Out":["outt0","outt1"],"El":["ca0","ca1","ca2","ca3","ca4","cb","ela","ela:h","elt0","elt1"]},"moves":{},"route":[]}},{"id":"t42s5e","scene":"t42s5e","kind":"u42s5trc","lab":{"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"emitter","pol1":"+b","pol2":"+c","vbe":"{V}_BE","vce":"{V}_CE","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"},"viewbox":"19 258 982 653","band":{"want":"エミッタ接地の電流増幅率 β","ans":"$\\beta = \\dfrac{\\Delta I_C}{\\Delta I_B}$（50〜200）、$\\beta = \\dfrac{\\alpha}{1 - \\alpha}$","full":"エミッタ接地では、ベース電流が入力、コレクタ電流が出力。β＝ΔI_C/ΔI_B はおよそ 50〜200。ΔI_B = ΔI_E − ΔI_C と ΔI_C = αΔI_E から β = α/(1 − α)。"},"narr":{"start":{"co":1,"ied":1,"icd":1,"ibd":1},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"エミッタを接地した回路です。エミッタとベースの間は、p から n に流れる向きに電源をつなぎます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["G","Vbe"]},{"text":"電流の流れはベース接地と同じで、$I_E = I_C + I_B$ です。","at":{"強調":1.0},"after":[],"emph":["Ie","Ic","Ib"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"エミッタ接地では、ベース電流の変化に対するコレクタ電流の変化の割合を、電流増幅率 $\\beta$ とします。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Ib","Ic"],"eq":[{"cont":false,"items":[["\\beta = \\dfrac{\\Delta I_C}{\\Delta I_B}"]]}]},{"text":"小さいベース電流に対して、大きいコレクタ電流なので、$\\beta$ はおよそ $50$〜$200$ と大きくなります。","at":{"強調":1.0},"after":[],"emph":["Ib","Ic"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"分母の $\\Delta I_B$ を、第1法則で $\\Delta I_E - \\Delta I_C$ に直します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"emph":["Ib","Ic","Ie"],"eq":[{"cont":false,"items":[["\\beta = \\dfrac{\\Delta I_C}{\\Delta I_E - \\Delta I_C}"]]}]},{"text":"$\\Delta I_C = \\alpha \\Delta I_E$ を入れて、$\\Delta I_E$ で約分します。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["Ic","Ie"],"eq":[{"cont":false,"items":[["\\beta = \\dfrac{\\alpha \\Delta I_E}{\\Delta I_E - \\alpha \\Delta I_E} = \\dfrac{\\alpha}{1 - \\alpha}"]]}]},{"text":"$\\alpha$ が分かれば $\\beta$ が、$\\beta$ が分かれば $\\alpha$ が分かります。","at":{"答え":1.0},"after":[],"ans":true}]}],"groups":{"L1":["bxe","l1t0","l1t1"],"L2":["bxb","l2t0","l2t1"],"L3":["bxc","l3t0","l3t1"],"Dl1":["d1n","d1w"],"Dl2":["d2n","d2w"],"Ie":["le","bue","bde","bub","bdb","buc","bdc","aie","aie:h","iet0","iet1"],"Ic":["lc","aic","aic:h","ict0","ict1"],"Ib":["lb","aib","aib:h","ibt0","ibt1"],"G":["rail","cwe","cwb","gs","g0","g1","g2"],"Bat1":["b1t","b1b"],"Bat2":["b2t","b2b"],"Veb":["vebt0","vebt1"],"Vcb":["vcbt0","vcbt1"],"Vbe":["vbet0","vbet1"],"Vce":["vcet0","vcet1"],"In":["int0","int1"],"Out":["outt0","outt1"],"El":["ca0","ca1","ca2","ca3","ca4","cb","ela","ela:h","elt0","elt1"]},"moves":{},"route":[]}},{"id":"t42s5x","scene":"t42s5x","kind":"u42s5trc","lab":{"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"emitter","pol1":"+b","pol2":"+c","vbe":"{V}_BE","vce":"{V}_CE","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"},"viewbox":"19 258 982 653","band":{"want":"$\\alpha = 0.98$ の時の $\\beta$","ans":"$49$"},"narr":{"start":{"co":1,"ied":1,"icd":1,"ibd":1},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"求めるのは、$\\alpha = 0.98$ のトランジスタの $\\beta$ です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"$\\beta$ と $\\alpha$ の関係の式を使います。","at":{"道筋":1.0,"式":1.0},"after":[],"route":1,"eq":[{"cont":false,"items":[["\\beta = \\dfrac{\\alpha}{1 - \\alpha}"]]}]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"数を入れます。","at":{"道筋":1.0,"式":1.0},"after":[],"route":2,"eq":[{"cont":false,"items":[["\\beta = \\dfrac{0.98}{1 - 0.98} = \\dfrac{0.98}{0.02}"],["= 49"]]}]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"$\\alpha$ はほぼ $1$ で、$\\beta$ は大きな数になります。","at":{"道筋":1.0,"答え":1.0},"after":[],"route":3,"ans":true}]}],"groups":{"L1":["bxe","l1t0","l1t1"],"L2":["bxb","l2t0","l2t1"],"L3":["bxc","l3t0","l3t1"],"Dl1":["d1n","d1w"],"Dl2":["d2n","d2w"],"Ie":["le","bue","bde","bub","bdb","buc","bdc","aie","aie:h","iet0","iet1"],"Ic":["lc","aic","aic:h","ict0","ict1"],"Ib":["lb","aib","aib:h","ibt0","ibt1"],"G":["rail","cwe","cwb","gs","g0","g1","g2"],"Bat1":["b1t","b1b"],"Bat2":["b2t","b2b"],"Veb":["vebt0","vebt1"],"Vcb":["vcbt0","vcbt1"],"Vbe":["vbet0","vbet1"],"Vce":["vcet0","vcet1"],"In":["int0","int1"],"Out":["outt0","outt1"],"El":["ca0","ca1","ca2","ca3","ca4","cb","ela","ela:h","elt0","elt1"]},"moves":{},"route":[]}}],"secs":[{"ex":{"text":"npn形トランジスタのベースになる部分はどれか。","fig":{"kind":"u42s1tr","L":{"e":"エミッタ（E）","b":"?","c":"コレクタ（C）","ty":"npn","l1":"n","l2":"p","l3":"n","tt":"npn形"},"P":{}},"ch":[{"t":"左の n形の部分","v":"l","why":"ベースは必ず真ん中"},{"t":"真ん中の p形の部分","v":"m","why":""},{"t":"右の n形の部分","v":"r","why":"ベースは必ず真ん中"},{"t":"左右の n形の部分の両方","v":"lr","why":"両端はエミッタとコレクタ"}],"ans":1}},{"ex":{"text":"npn形トランジスタの記号で、エミッタの線に付く矢印の向きはどれか。","fig":{"kind":"u42s2tr","L":{"e":"E","b":"B","c":"C","sym":1,"se":"E","sb":"B","sc":"C","ty":"npn","l1":"n","l2":"p","l3":"n","tt":"npn形"},"P":{}},"ch":[{"t":"エミッタからベースへ","v":"eb","why":"それは pnp形。npn形はベースが p"},{"t":"ベースからエミッタへ","v":"be","why":""},{"t":"コレクタからベースへ","v":"cb","why":"矢印はエミッタの線に付く"},{"t":"ベースからコレクタへ","v":"bc","why":"矢印はエミッタの線に付く"}],"ans":1}},{"ex":{"text":"pnp形トランジスタのベース接地の回路で、エミッタとベースの間の電源 $V_{EB}$ をつなぐ向きとして正しい物はどれか。","fig":{"kind":"u42s3trc","L":{"ty":"pnp","l1":"p","l2":"n","l3":"p","gnd":"base","pol1":"?","pol2":"+c","veb":"{V}_EB","vcb":"{V}_CB","el":"正孔","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"},"P":{}},"ch":[{"t":"ベースに＋、エミッタに－","v":"b","why":"それは npn形。pnp形はエミッタが p"},{"t":"エミッタに＋、ベースに－","v":"e","why":""},{"t":"どちらにつないでも流れる","v":"any","why":"エミッタとベースの間はダイオードと同じで、一方にしか流れない"},{"t":"電源をつながなくても流れる","v":"none","why":"この電源が無いと、コレクタの側の電圧を上げても流れない"}],"ans":1}},{"ex":{"text":"ベース接地のトランジスタで、エミッタ電流を $5\\,\\mathrm{mA}$ 変えたところ、コレクタ電流が $4.9\\,\\mathrm{mA}$ 変わった。電流増幅率 $\\alpha$ はいくらか。","fig":{"kind":"u42s4trc","L":{"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"base","pol1":"+b","pol2":"+c","veb":"{V}_EB","vcb":"{V}_CB","ie":"{Δ}{I}_E=5 mA","ic":"{Δ}{I}_C=4.9 mA","ib":"{I}_B","in":"入力","out":"出力"},"P":{}},"ch":[{"t":"$1.02$","v":"inv","why":"コレクタ電流はエミッタ電流より小さいので、$\\alpha$ は $1$ より小さい"},{"t":"$0.98$","v":"ok","why":""},{"t":"$0.02$","v":"ib","why":"これはベース電流の変化の割合"},{"t":"$49$","v":"cb","why":"分母はエミッタ電流の変化"}],"ans":1}},{"ex":{"text":"ベース接地の電流増幅率が $\\alpha = 0.98$ のトランジスタがある。このトランジスタをエミッタ接地で使った時の電流増幅率 $\\beta$ はいくらか。","fig":{"kind":"u42s5trc","L":{"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"emitter","pol1":"+b","pol2":"+c","vbe":"{V}_BE","vce":"{V}_CE","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"},"P":{}},"ch":[{"t":"$50$","v":"inv1","why":"分子は $\\alpha$。$\\beta = \\dfrac{\\alpha}{1 - \\alpha}$"},{"t":"$49$","v":"ok","why":""},{"t":"$0.02$","v":"one","why":"これは $1 - \\alpha$"},{"t":"$0.98$","v":"a","why":"これは $\\alpha$ のまま"}],"ans":1}}],"past":[]}};
});
