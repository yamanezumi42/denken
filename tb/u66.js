/* 単元66「計測のつなぎ（2つ）」（textbook/make_tb.py が作る。手で直さない） */
TB_REG(66, function(H){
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
// ---- 66-1 分流器 の図（※ textbook/gen/make_section.py が textbook/gen/data/u66_s1.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U66S1K = {
  sh: {"vars":[],"items":[{"t":"w","id":"u66s1shL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u66s1shRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u66s1shw1","pts":[[483.67,280],[483.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s1shw2","pts":[[903.67,280],[903.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s1shw3","pts":[[483.67,280],[539.17,280]],"vis":[],"dash":0},{"t":"w","id":"u66s1shw4","pts":[[583.17,280],[678.67,280]],"vis":[],"dash":0},{"t":"w","id":"u66s1shw5","pts":[[678.67,280],[781.17,280]],"vis":[],"dash":0},{"t":"w","id":"u66s1shw6","pts":[[841.17,280],[903.67,280]],"vis":[],"dash":0},{"t":"w","id":"u66s1shw7","pts":[[483.67,440],[663.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s1shw8","pts":[[723.67,440],[903.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s1shw9","pts":[[478,360],[483.67,360]],"vis":[],"dash":0},{"t":"w","id":"u66s1shw10","pts":[[903.67,360],[944.33,360]],"vis":[],"dash":0},{"t":"w","id":"u66s1shw11","pts":[[1004.33,360],[1045,360]],"vis":[],"dash":0},{"t":"e","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[762,610.78,null]},{"t":"g","k":"a","x":561.17,"y":280,"dir":"h","vis":[],"side":1,"sym":"A","lab":[561.17,229.22,null]},{"t":"r","k":"r","x":811.17,"y":280,"dir":"h","vis":[],"lab":[811.17,317.18,null]},{"t":"r","k":"rs","x":693.67,"y":440,"dir":"h","vis":[],"lab":[693.67,402.82,null]},{"t":"d","id":"u66s1shj114","x":483.67,"y":360,"vis":[]},{"t":"d","id":"u66s1shj215","x":903.67,"y":360,"vis":[]},{"t":"r","k":"rl","x":974.33,"y":360,"dir":"h","vis":[],"lab":[974.33,322.82,null]},{"t":"i","k":"ia","x0":658.67,"y0":263,"x1":698.67,"y1":263,"lab":[678.67,226.72,null],"vis":[],"ax":"h","iside":"up","io":1},{"t":"i","k":"is","x0":616.17,"y0":457,"x1":656.17,"y1":457,"lab":[636.17,493.28,null],"vis":[],"ax":"h","iside":"down","io":1},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[444.6,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[752,560],[478,560],[478,360],[483.67,360]]},{"I":0.5,"pts":[[483.67,360],[483.67,280],[539.17,280]]},{"I":0.5,"pts":[[483.67,360],[483.67,440],[903.67,440],[903.67,360]]},{"I":0.5,"pts":[[583.17,280],[903.67,280],[903.67,360]]},{"I":1,"pts":[[903.67,360],[1045,360],[1045,560],[772,560]]}]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","P","N",1,[]],["C","a","P","n2",0,[]],["R","r","n2","n1",1,[]],["R","rs","P","n1",1,[]],["R","rl","n1","N",1,[]]]},
  shq: {"vars":[],"items":[{"t":"w","id":"u66s1shqL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u66s1shqRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u66s1shqw1","pts":[[483.67,280],[483.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s1shqw2","pts":[[903.67,280],[903.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s1shqw3","pts":[[483.67,280],[539.17,280]],"vis":[],"dash":0},{"t":"w","id":"u66s1shqw4","pts":[[583.17,280],[678.67,280]],"vis":[],"dash":0},{"t":"w","id":"u66s1shqw5","pts":[[678.67,280],[781.17,280]],"vis":[],"dash":0},{"t":"w","id":"u66s1shqw6","pts":[[841.17,280],[903.67,280]],"vis":[],"dash":0},{"t":"w","id":"u66s1shqw7","pts":[[483.67,440],[663.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s1shqw8","pts":[[723.67,440],[903.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s1shqw9","pts":[[478,360],[483.67,360]],"vis":[],"dash":0},{"t":"w","id":"u66s1shqw10","pts":[[903.67,360],[944.33,360]],"vis":[],"dash":0},{"t":"w","id":"u66s1shqw11","pts":[[1004.33,360],[1045,360]],"vis":[],"dash":0},{"t":"e","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[770,598.04,null]},{"t":"g","k":"a","x":561.17,"y":280,"dir":"h","vis":[],"side":1,"sym":"A","lab":[561.17,235.96,null]},{"t":"r","k":"r","x":811.17,"y":280,"dir":"h","vis":[],"lab":[811.17,250.34,null]},{"t":"r","k":"rs","x":693.67,"y":440,"dir":"h","vis":[],"lab":[693.67,410.34,null]},{"t":"d","id":"u66s1shqj114","x":483.67,"y":360,"vis":[]},{"t":"d","id":"u66s1shqj215","x":903.67,"y":360,"vis":[]},{"t":"r","k":"rl","x":974.33,"y":360,"dir":"h","vis":[],"lab":[974.33,330.34,null]},{"t":"i","k":"ia","x0":658.67,"y0":263,"x1":698.67,"y1":263,"lab":[678.67,234.24,null],"vis":[],"ax":"h","iside":"up","io":1},{"t":"i","k":"is","x0":616.17,"y0":457,"x1":656.17,"y1":457,"lab":[636.17,485.76,null],"vis":[],"ax":"h","iside":"down","io":1},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445.38,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[752,560],[478,560],[478,360],[483.67,360]]},{"I":0.5,"pts":[[483.67,360],[483.67,280],[539.17,280]]},{"I":0.5,"pts":[[483.67,360],[483.67,440],[903.67,440],[903.67,360]]},{"I":0.5,"pts":[[583.17,280],[903.67,280],[903.67,360]]},{"I":1,"pts":[[903.67,360],[1045,360],[1045,560],[772,560]]}]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","P","N",1,[]],["C","a","P","n2",0,[]],["R","r","n2","n1",1,[]],["R","rs","P","n1",1,[]],["R","rl","n1","N",1,[]]]}
};
function tbU66s1sh(d, p, L){ tbGen_Draw(d, p, L, U66S1K.sh); }
function tbU66s1shq(d, p, L){ tbGen_Draw(d, p, L, U66S1K.shq); }
// ---- 66-2 倍率器 の図（※ textbook/gen/make_section.py が textbook/gen/data/u66_s2.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U66S2K = {
  mu: {"vars":[],"items":[{"t":"w","id":"u66s2muL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u66s2muw2","pts":[[478,790],[761.5,790]],"vis":[],"dash":0},{"t":"w","id":"u66s2muw3","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u66s2muw4","pts":[[761.5,790],[1045,790]],"vis":[],"dash":0},{"t":"w","id":"u66s2muw5","pts":[[478,360],[478,563]],"vis":[],"dash":0},{"t":"w","id":"u66s2muw6","pts":[[478,587],[478,790]],"vis":[],"dash":0},{"t":"w","id":"u66s2muw7","pts":[[761.5,360],[761.5,545]],"vis":[],"dash":0},{"t":"w","id":"u66s2muw8","pts":[[761.5,605],[761.5,790]],"vis":[],"dash":0},{"t":"w","id":"u66s2muw9","pts":[[1045,360],[1045,409.67]],"vis":[],"dash":0},{"t":"w","id":"u66s2muw10","pts":[[1045,453.67],[1045,503.33]],"vis":[],"dash":0},{"t":"w","id":"u66s2muw11","pts":[[1045,503.33],[1045,545]],"vis":[],"dash":0},{"t":"w","id":"u66s2muw12","pts":[[1045,605],[1045,646.67]],"vis":[],"dash":0},{"t":"w","id":"u66s2muw13","pts":[[1045,646.67],[1045,688.33]],"vis":[],"dash":0},{"t":"w","id":"u66s2muw14","pts":[[1045,748.33],[1045,790]],"vis":[],"dash":0},{"t":"e","k":"src","dir":"v","xp":478,"yp":563,"xm":478,"ym":587,"vis":[],"side":-1,"lab":[515.88,575,"start"]},{"t":"r","k":"rl","x":761.5,"y":575,"dir":"v","vis":[],"lab":[781.38,575,"start"]},{"t":"g","k":"v","x":1045,"y":431.67,"dir":"v","vis":[],"side":1,"sym":"V","lab":[1071,431.67,"start"]},{"t":"r","k":"rv","x":1045,"y":575,"dir":"v","vis":[],"lab":[1025.12,575,"end"]},{"t":"r","k":"rm","x":1045,"y":718.33,"dir":"v","vis":[],"lab":[1025.12,718.33,"end"]},{"t":"d","id":"u66s2muj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u66s2muj7","x":761.5,"y":790,"vis":[]}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[478,563],[478,360],[761.5,360],[761.5,790],[478,790],[478,587]]}]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n4",1,[]],["R","rl","n1","n4",1,[]],["R","rv","n7","n8",1,[]],["R","rm","n8","n4",1,[]]]}
};
function tbU66s2mu(d, p, L){ tbGen_Draw(d, p, L, U66S2K.mu); }
// ---- 66-3 内部抵抗のある計器を並べる の図（※ textbook/gen/make_section.py が textbook/gen/data/u66_s3.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U66S3K = {
  pa: {"vars":[],"items":[{"t":"w","id":"u66s3paL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u66s3paRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u66s3paw1","pts":[[483.67,280],[483.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s3paw2","pts":[[903.67,280],[903.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s3paw3","pts":[[483.67,280],[539.17,280]],"vis":[],"dash":0},{"t":"w","id":"u66s3paw4","pts":[[583.17,280],[678.67,280]],"vis":[],"dash":0},{"t":"w","id":"u66s3paw5","pts":[[678.67,280],[781.17,280]],"vis":[],"dash":0},{"t":"w","id":"u66s3paw6","pts":[[841.17,280],[903.67,280]],"vis":[],"dash":0},{"t":"w","id":"u66s3paw7","pts":[[483.67,440],[539.17,440]],"vis":[],"dash":0},{"t":"w","id":"u66s3paw8","pts":[[583.17,440],[678.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s3paw9","pts":[[678.67,440],[781.17,440]],"vis":[],"dash":0},{"t":"w","id":"u66s3paw10","pts":[[841.17,440],[903.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s3paw11","pts":[[478,360],[483.67,360]],"vis":[],"dash":0},{"t":"w","id":"u66s3paw12","pts":[[903.67,360],[944.33,360]],"vis":[],"dash":0},{"t":"w","id":"u66s3paw13","pts":[[1004.33,360],[1045,360]],"vis":[],"dash":0},{"t":"e","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[770,602.92,null]},{"t":"g","k":"a1","x":561.17,"y":280,"dir":"h","vis":[],"side":1,"sym":"A","lab":[561.17,231.08,null]},{"t":"r","k":"r1","x":811.17,"y":280,"dir":"h","vis":[],"lab":[811.17,244.9,null]},{"t":"g","k":"a2","x":561.17,"y":440,"dir":"h","vis":[],"side":1,"sym":"A","lab":[561.17,391.08,null]},{"t":"r","k":"r2","x":811.17,"y":440,"dir":"h","vis":[],"lab":[785.17,404.9,null]},{"t":"d","id":"u66s3paj117","x":483.67,"y":360,"vis":[]},{"t":"d","id":"u66s3paj218","x":903.67,"y":360,"vis":[]},{"t":"r","k":"rl","x":974.33,"y":360,"dir":"h","vis":[],"lab":[974.33,324.9,null]},{"t":"i","k":"i1","x0":658.67,"y0":263,"x1":698.67,"y1":263,"lab":[678.67,228.8,null],"vis":[],"ax":"h","iside":"up","io":1},{"t":"i","k":"i2","x0":658.67,"y0":457,"x1":698.67,"y1":457,"lab":[678.67,491.2,null],"vis":[],"ax":"h","iside":"down","io":1},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[444.82,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[752,560],[478,560],[478,360],[483.67,360]]},{"I":0.5,"pts":[[483.67,360],[483.67,280],[539.17,280]]},{"I":0.5,"pts":[[483.67,360],[483.67,440],[539.17,440]]},{"I":0.5,"pts":[[583.17,280],[903.67,280],[903.67,360]]},{"I":0.5,"pts":[[583.17,440],[903.67,440],[903.67,360]]},{"I":1,"pts":[[903.67,360],[1045,360],[1045,560],[772,560]]}]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","P","N",1,[]],["C","a1","P","n2",0,[]],["R","r1","n2","n1",1,[]],["C","a2","P","n3",0,[]],["R","r2","n3","n1",1,[]],["R","rl","n1","N",1,[]]]},
  paq: {"vars":[],"items":[{"t":"w","id":"u66s3paqL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u66s3paqRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u66s3paqw1","pts":[[483.67,280],[483.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s3paqw2","pts":[[903.67,280],[903.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s3paqw3","pts":[[483.67,280],[539.17,280]],"vis":[],"dash":0},{"t":"w","id":"u66s3paqw4","pts":[[583.17,280],[678.67,280]],"vis":[],"dash":0},{"t":"w","id":"u66s3paqw5","pts":[[678.67,280],[781.17,280]],"vis":[],"dash":0},{"t":"w","id":"u66s3paqw6","pts":[[841.17,280],[903.67,280]],"vis":[],"dash":0},{"t":"w","id":"u66s3paqw7","pts":[[483.67,440],[539.17,440]],"vis":[],"dash":0},{"t":"w","id":"u66s3paqw8","pts":[[583.17,440],[678.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s3paqw9","pts":[[678.67,440],[781.17,440]],"vis":[],"dash":0},{"t":"w","id":"u66s3paqw10","pts":[[841.17,440],[903.67,440]],"vis":[],"dash":0},{"t":"w","id":"u66s3paqw11","pts":[[478,360],[483.67,360]],"vis":[],"dash":0},{"t":"w","id":"u66s3paqw12","pts":[[903.67,360],[944.33,360]],"vis":[],"dash":0},{"t":"w","id":"u66s3paqw13","pts":[[1004.33,360],[1045,360]],"vis":[],"dash":0},{"t":"e","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[770,598.04,null]},{"t":"g","k":"a1","x":561.17,"y":280,"dir":"h","vis":[],"side":1,"sym":"A","lab":[561.17,235.96,null]},{"t":"r","k":"r1","x":811.17,"y":280,"dir":"h","vis":[],"lab":[811.17,250.34,null]},{"t":"g","k":"a2","x":561.17,"y":440,"dir":"h","vis":[],"side":1,"sym":"A","lab":[561.17,395.96,null]},{"t":"r","k":"r2","x":811.17,"y":440,"dir":"h","vis":[],"lab":[811.17,410.34,null]},{"t":"d","id":"u66s3paqj117","x":483.67,"y":360,"vis":[]},{"t":"d","id":"u66s3paqj218","x":903.67,"y":360,"vis":[]},{"t":"r","k":"rl","x":974.33,"y":360,"dir":"h","vis":[],"lab":[974.33,330.34,null]},{"t":"i","k":"i1","x0":658.67,"y0":263,"x1":698.67,"y1":263,"lab":[678.67,234.24,null],"vis":[],"ax":"h","iside":"up","io":1},{"t":"i","k":"i2","x0":658.67,"y0":457,"x1":698.67,"y1":457,"lab":[678.67,485.76,null],"vis":[],"ax":"h","iside":"down","io":1},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445.38,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[752,560],[478,560],[478,360],[483.67,360]]},{"I":0.5,"pts":[[483.67,360],[483.67,280],[539.17,280]]},{"I":0.5,"pts":[[483.67,360],[483.67,440],[539.17,440]]},{"I":0.5,"pts":[[583.17,280],[903.67,280],[903.67,360]]},{"I":0.5,"pts":[[583.17,440],[903.67,440],[903.67,360]]},{"I":1,"pts":[[903.67,360],[1045,360],[1045,560],[772,560]]}]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","P","N",1,[]],["C","a1","P","n2",0,[]],["R","r1","n2","n1",1,[]],["C","a2","P","n3",0,[]],["R","r2","n3","n1",1,[]],["R","rl","n1","N",1,[]]]},
  vs: {"vars":[],"items":[{"t":"w","id":"u66s3vsL","pts":[[478,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u66s3vsw2","pts":[[478,910],[1045,910]],"vis":[],"dash":0},{"t":"w","id":"u66s3vsw3","pts":[[478,360],[478,623]],"vis":[],"dash":0},{"t":"w","id":"u66s3vsw4","pts":[[478,647],[478,910]],"vis":[],"dash":0},{"t":"w","id":"u66s3vsw5","pts":[[1045,360],[1045,406.75]],"vis":[],"dash":0},{"t":"w","id":"u66s3vsw6","pts":[[1045,450.75],[1045,497.5]],"vis":[],"dash":0},{"t":"w","id":"u66s3vsw7","pts":[[1045,497.5],[1045,536.25]],"vis":[],"dash":0},{"t":"w","id":"u66s3vsw8","pts":[[1045,596.25],[1045,635]],"vis":[],"dash":0},{"t":"w","id":"u66s3vsw9","pts":[[1045,635],[1045,681.75]],"vis":[],"dash":0},{"t":"w","id":"u66s3vsw10","pts":[[1045,725.75],[1045,772.5]],"vis":[],"dash":0},{"t":"w","id":"u66s3vsw11","pts":[[1045,772.5],[1045,811.25]],"vis":[],"dash":0},{"t":"w","id":"u66s3vsw12","pts":[[1045,871.25],[1045,910]],"vis":[],"dash":0},{"t":"e","k":"src","dir":"v","xp":478,"yp":623,"xm":478,"ym":647,"vis":[],"side":-1,"lab":[515.62,635,"start"]},{"t":"g","k":"v1","x":1045,"y":428.75,"dir":"v","vis":[],"side":1,"sym":"V","lab":[1071,428.75,"start"]},{"t":"r","k":"q1","x":1045,"y":566.25,"dir":"v","vis":[],"lab":[1025.38,566.25,"end"]},{"t":"g","k":"v2","x":1045,"y":703.75,"dir":"v","vis":[],"side":1,"sym":"V","lab":[1071,703.75,"start"]},{"t":"r","k":"q2","x":1045,"y":841.25,"dir":"v","vis":[],"lab":[1025.38,841.25,"end"]}],"flows":[{"c":[],"paths":[]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n3",1,[]],["R","q1","n5","n6",1,[]],["R","q2","n7","n3",1,[]]]}
};
function tbU66s3pa(d, p, L){ tbGen_Draw(d, p, L, U66S3K.pa); }
function tbU66s3paq(d, p, L){ tbGen_Draw(d, p, L, U66S3K.paq); }
function tbU66s3vs(d, p, L){ tbGen_Draw(d, p, L, U66S3K.vs); }
// ---- 66-4 すべり抵抗器のブリッジ の図（※ textbook/gen/make_section.py が textbook/gen/data/u66_s4.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U66S4K = {
  br: {"vars":[],"items":[{"t":"w","id":"u66s4brL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw2","pts":[[478,800],[761.5,800]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw3","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw4","pts":[[761.5,800],[1045,800]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw5","pts":[[478,360],[478,568]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw6","pts":[[478,592],[478,800]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw7","pts":[[761.5,360],[761.5,440]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw8","pts":[[761.5,500],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw9","pts":[[761.5,580],[761.5,605]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw10","pts":[[761.5,665],[761.5,715]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw11","pts":[[761.5,775],[761.5,800]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw12","pts":[[1045,360],[1045,440]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw13","pts":[[1045,500],[1045,580]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw14","pts":[[1045,580],[1045,605]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw15","pts":[[1045,665],[1045,715]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw16","pts":[[1045,775],[1045,800]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw17","pts":[[761.5,580],[881.25,580]],"vis":[],"dash":0},{"t":"w","id":"u66s4brw18","pts":[[925.25,580],[1045,580]],"vis":[],"dash":0},{"t":"e","k":"src","dir":"v","xp":478,"yp":568,"xm":478,"ym":592,"vis":[],"side":-1,"lab":[516.37,580,"start"]},{"t":"r","k":"r1","x":761.5,"y":470,"dir":"v","vis":[],"lab":[781.87,470,"start"]},{"t":"r","k":"r4","x":761.5,"y":635,"dir":"v","vis":[],"lab":[781.87,635,"start"]},{"t":"r","k":"rac","x":761.5,"y":745,"dir":"v","vis":[],"lab":[781.87,745,"start"]},{"t":"r","k":"r2","x":1045,"y":470,"dir":"v","vis":[],"lab":[1024.63,414,"end"]},{"t":"r","k":"rx","x":1045,"y":635,"dir":"v","vis":[],"lab":[1024.63,691,"end"]},{"t":"r","k":"rbc","x":1045,"y":745,"dir":"v","vis":[],"lab":[1065.37,745,"start"]},{"t":"g","k":"g","x":903.25,"y":580,"dir":"h","vis":[],"side":1,"lab":[903.25,529.49,null]},{"t":"d","id":"u66s4brj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u66s4brj7","x":761.5,"y":580,"vis":[]},{"t":"d","id":"u66s4brj12","x":761.5,"y":800,"vis":[]},{"t":"d","id":"u66s4brj18","x":1045,"y":580,"vis":[]}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[761.5,800],[478,800],[478,592]]},{"I":0.5,"pts":[[761.5,360],[1045,360],[1045,800],[761.5,800]]},{"I":1,"pts":[[478,568],[478,360],[761.5,360]]},{"I":0.5,"pts":[[761.5,360],[761.5,800]]}]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n4",1,[]],["R","r1","n1","n7",1,[]],["R","r4","n7","n8",1,[]],["R","rac","n8","n4",1,[]],["R","r2","n1","n9",1,[]],["R","rx","n9","n10",1,[]],["R","rbc","n10","n4",1,[]],["G","g","n7","n9",1,[]]]}
};
function tbU66s4br(d, p, L){ tbGen_Draw(d, p, L, U66S4K.br); }
// ---- 66-5 電位差計（零位法） の図（※ textbook/gen/make_section.py が textbook/gen/data/u66_s5.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U66S5K = {
  pt: {"vars":[],"items":[{"t":"w","id":"u66s5ptL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u66s5ptw2","pts":[[478,630],[761.5,630]],"vis":[],"dash":0},{"t":"w","id":"u66s5ptw3","pts":[[761.5,360],[898.75,360]],"vis":[],"dash":0},{"t":"w","id":"u66s5ptw4","pts":[[958.75,360],[1096,360]],"vis":[],"dash":0},{"t":"w","id":"u66s5ptw5","pts":[[761.5,630],[1096,630]],"vis":[],"dash":0},{"t":"w","id":"u66s5ptw6","pts":[[478,400],[478,428]],"vis":[],"dash":0},{"t":"w","id":"u66s5ptw7","pts":[[478,472],[478,533]],"vis":[],"dash":0},{"t":"w","id":"u66s5ptw8","pts":[[478,557],[478,590]],"vis":[],"dash":0},{"t":"w","id":"u66s5ptw9","pts":[[478,360],[478,400]],"vis":[],"dash":0},{"t":"w","id":"u66s5ptw10","pts":[[478,590],[478,630]],"vis":[],"dash":0},{"t":"w","id":"u66s5ptw11","pts":[[761.5,360],[761.5,465]],"vis":[],"dash":0},{"t":"w","id":"u66s5ptw12","pts":[[761.5,525],[761.5,630]],"vis":[],"dash":0},{"t":"w","id":"u66s5ptw13","pts":[[1096,360],[1096,483]],"vis":[],"dash":0},{"t":"w","id":"u66s5ptw14","pts":[[1096,507],[1096,630]],"vis":[],"dash":0},{"t":"r","k":"rb","x":928.75,"y":360,"dir":"h","vis":[],"lab":[928.75,321.88,null]},{"t":"g","k":"g","x":478,"y":450,"dir":"v","vis":[],"side":-1,"lab":[452,450,"end"]},{"t":"e","k":"ex","dir":"v","xp":478,"yp":533,"xm":478,"ym":557,"vis":[],"side":-1,"lab":[516.49,545,"start"]},{"t":"r","k":"ra","x":761.5,"y":495,"dir":"v","vis":[],"lab":[781.99,551,"start"]},{"t":"e","k":"src","dir":"v","xp":1096,"yp":483,"xm":1096,"ym":507,"vis":[],"side":1,"lab":[1057.5,495,"end"]},{"t":"d","id":"u66s5ptj8","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u66s5ptj11","x":761.5,"y":630,"vis":[]},{"t":"i","k":"i","x0":1113,"y0":471.5,"x1":1113,"y1":431.5,"lab":[1129.49,451.5,"start"],"vis":[],"ax":"v","sd":1,"io":1}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[761.5,630],[478,630],[478,557]]},{"I":1,"pts":[[761.5,630],[1096,630],[1096,507]]},{"I":1,"pts":[[478,428],[478,360],[761.5,360]]},{"I":1,"pts":[[478,533],[478,472]]},{"I":2,"pts":[[761.5,360],[761.5,630]]},{"I":1,"pts":[[1096,483],[1096,360],[761.5,360]]}]}],"base":110,"von":["ex","src"],"bands":"never","pts":[],"net":[["R","rb","n1","n3",1,[]],["G","g","n1","n7",1,[]],["E","ex","n7","n4",1,[]],["R","ra","n1","n4",1,[]],["E","src","n3","n4",1,[]]]}
};
function tbU66s5pt(d, p, L){ tbGen_Draw(d, p, L, U66S5K.pt); }
// ---- 66-6 誤差と誤差率・計器の階級 の図（※ textbook/gen/make_section.py が textbook/gen/data/u66_s6.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U66S6K = {
  ms: {"vars":[],"items":[{"t":"w","id":"u66s6msL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u66s6msRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u66s6msw1","pts":[[478,360],[556,360]],"vis":[],"dash":0},{"t":"w","id":"u66s6msw2","pts":[[678,280],[678,440]],"vis":[],"dash":0},{"t":"w","id":"u66s6msw3","pts":[[995,280],[995,440]],"vis":[],"dash":0},{"t":"w","id":"u66s6msw4","pts":[[678,280],[806.5,280]],"vis":[],"dash":0},{"t":"w","id":"u66s6msw5","pts":[[866.5,280],[995,280]],"vis":[],"dash":0},{"t":"w","id":"u66s6msw6","pts":[[678,440],[814.5,440]],"vis":[],"dash":0},{"t":"w","id":"u66s6msw7","pts":[[858.5,440],[995,440]],"vis":[],"dash":0},{"t":"w","id":"u66s6msw8","pts":[[600,360],[678,360]],"vis":[],"dash":0},{"t":"w","id":"u66s6msw9","pts":[[995,360],[1045,360]],"vis":[],"dash":0},{"t":"e","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[770,598.79,null]},{"t":"g","k":"a","x":578,"y":360,"dir":"h","vis":[],"side":1,"sym":"A","lab":[578,315.21,null]},{"t":"r","k":"r","x":836.5,"y":280,"dir":"h","vis":[],"lab":[836.5,249.5,null]},{"t":"g","k":"v","x":836.5,"y":440,"dir":"h","vis":[],"side":1,"sym":"V","lab":[836.5,395.21,null]},{"t":"d","id":"u66s6msj113","x":678,"y":360,"vis":[]},{"t":"d","id":"u66s6msj214","x":995,"y":360,"vis":[]}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[752,560],[478,560],[478,360],[556,360]]},{"I":1,"pts":[[600,360],[678,360],[678,280],[995,280],[995,360],[1045,360],[1045,560],[772,560]]}]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","P","N",1,[]],["C","a","P","n1",0,[]],["R","r","n1","N",1,[]]]}
};
function tbU66s6ms(d, p, L){ tbGen_Draw(d, p, L, U66S6K.ms); }
// ---- 66-7 計器の電力損失 の図（※ textbook/gen/make_section.py が textbook/gen/data/u66_s7.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U66S7K = {
  ls: {"vars":[],"items":[{"t":"w","id":"u66s7lsL","pts":[[478,360],[523.83,360]],"vis":[],"dash":0},{"t":"w","id":"u66s7lsw2","pts":[[567.83,360],[648.67,360]],"vis":[],"dash":0},{"t":"w","id":"u66s7lsw3","pts":[[708.67,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u66s7lsw4","pts":[[478,660],[761.5,660]],"vis":[],"dash":0},{"t":"w","id":"u66s7lsw5","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u66s7lsw6","pts":[[761.5,660],[1045,660]],"vis":[],"dash":0},{"t":"w","id":"u66s7lsw7","pts":[[478,360],[478,498]],"vis":[],"dash":0},{"t":"w","id":"u66s7lsw8","pts":[[478,522],[478,660]],"vis":[],"dash":0},{"t":"w","id":"u66s7lsw9","pts":[[761.5,360],[761.5,480]],"vis":[],"dash":0},{"t":"w","id":"u66s7lsw10","pts":[[761.5,540],[761.5,660]],"vis":[],"dash":0},{"t":"w","id":"u66s7lsw11","pts":[[1045,360],[1045,413]],"vis":[],"dash":0},{"t":"w","id":"u66s7lsw12","pts":[[1045,457],[1045,510]],"vis":[],"dash":0},{"t":"w","id":"u66s7lsw13","pts":[[1045,510],[1045,555]],"vis":[],"dash":0},{"t":"w","id":"u66s7lsw14","pts":[[1045,615],[1045,660]],"vis":[],"dash":0},{"t":"g","k":"a","x":545.83,"y":360,"dir":"h","vis":[],"side":1,"sym":"A","lab":[545.83,310.63,null]},{"t":"r","k":"ra","x":678.67,"y":360,"dir":"h","vis":[],"lab":[678.67,324.4,null]},{"t":"e","k":"src","dir":"v","xp":478,"yp":498,"xm":478,"ym":522,"vis":[],"side":-1,"lab":[516.23,510,"start"]},{"t":"r","k":"rl","x":761.5,"y":510,"dir":"v","vis":[],"lab":[781.73,510,"start"]},{"t":"g","k":"v","x":1045,"y":435,"dir":"v","vis":[],"side":1,"sym":"V","lab":[1071,435,"start"]},{"t":"r","k":"rv","x":1045,"y":585,"dir":"v","vis":[],"lab":[1024.77,585,"end"]},{"t":"d","id":"u66s7lsj8","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u66s7lsj11","x":761.5,"y":660,"vis":[]},{"t":"i","k":"i","x0":461,"y0":486.5,"x1":461,"y1":446.5,"lab":[444.77,466.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[{"c":[],"paths":[{"I":1,"pts":[[567.83,360],[761.5,360],[761.5,660],[478,660],[478,522]]},{"I":1,"pts":[[478,498],[478,360],[523.83,360]]}]}],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["C","a","n1","n7",0,[]],["R","ra","n7","n2",1,[]],["E","src","n1","n4",1,[]],["R","rl","n2","n4",1,[]],["R","rv","n8","n4",1,[]]]}
};
function tbU66s7ls(d, p, L){ tbGen_Draw(d, p, L, U66S7K.ls); }
// ---- 66-8 整流形の指示（面積から平均値） の図（※ textbook/gen/make_section.py が textbook/gen/data/u66_s8.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U66S8K = {
  pq: {"vars":[],"items":[{"f":"ar","id":"axx","x0":200,"y0":400,"x1":840,"y1":400,"w":2,"vis":[],"t":"F"},{"f":"ar","id":"axy","x0":200,"y0":580,"x1":200,"y1":210,"w":2,"vis":[],"t":"F"},{"f":"lb","id":"axt","k":"ax","bases":[[852,400,"start",[1,0]]],"need":"ax","vis":[],"t":"F","x":852,"y":400,"anc":"start"},{"f":"lb","id":"ayt","k":"ay","bases":[[216,210,"start",[1,0]]],"need":"ay","vis":[],"t":"F","x":216,"y":210,"anc":"start"},{"f":"ln","id":"p0","pts":[[200,280],[266.67,280]],"w":4,"col":"#1971c2","vis":[],"t":"F"},{"f":"ln","id":"n0","pts":[[266.67,400],[466.67,400]],"w":4,"col":"#1971c2","vis":[],"t":"F"},{"f":"ln","id":"e0","pts":[[266.67,280],[266.67,400]],"w":4,"col":"#1971c2","vis":[],"t":"F"},{"f":"ln","id":"f0","pts":[[466.67,400],[466.67,280]],"w":4,"col":"#1971c2","vis":[],"t":"F"},{"f":"ln","id":"e0a","pts":[[200,400],[200,280]],"w":4,"col":"#1971c2","vis":[],"t":"F"},{"f":"ln","id":"p1","pts":[[466.67,280],[533.33,280]],"w":4,"col":"#1971c2","vis":[],"t":"F"},{"f":"ln","id":"n1","pts":[[533.33,400],[733.33,400]],"w":4,"col":"#1971c2","vis":[],"t":"F"},{"f":"ln","id":"e1","pts":[[533.33,280],[533.33,400]],"w":4,"col":"#1971c2","vis":[],"t":"F"},{"f":"ln","id":"f1","pts":[[733.33,400],[733.33,280]],"w":4,"col":"#1971c2","vis":[],"t":"F"},{"f":"ln","id":"y1d","pts":[[200,280],[208,280]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"y1t","k":"y1","bases":[[186,280,"end",[-1,0]]],"need":"y1","vis":[],"t":"F","x":186,"y":280,"anc":"end"},{"f":"lb","id":"w1t","k":"w1","bases":[[666.67,244,"middle",[0,-1]]],"need":"w1","vis":[],"t":"F","x":666.67,"y":244,"anc":"middle"},{"f":"tx","id":"o","x":186,"y":430,"s":"0","anc":"end","vis":[],"t":"F"},{"f":"ln","id":"t1d","pts":[[266.67,400],[266.67,408]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"t2d","pts":[[466.67,400],[466.67,408]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"t1t","k":"t1","bases":[[266.67,434,"middle",[0,1]]],"need":"t1","vis":[],"t":"F","x":266.67,"y":440,"anc":"middle"},{"f":"lb","id":"t2t","k":"t2","bases":[[466.67,434,"middle",[0,1]]],"need":"t2","vis":[],"t":"F","x":466.67,"y":440,"anc":"middle"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]},
  rc: {"vars":[],"items":[{"f":"c","id":"src","cx":200,"cy":470,"r":30,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"srcs","pts":[[182,470],[184.25,465.98],[186.5,462.58],[188.75,460.3],[191,459.5],[193.25,460.3],[195.5,462.58],[197.75,465.98],[200,470],[202.25,474.02],[204.5,477.42],[206.75,479.7],[209,480.5],[211.25,479.7],[213.5,477.42],[215.75,474.02],[218,470]],"w":2,"noobs":1,"vis":[],"t":"F"},{"f":"lb","id":"srct","k":"src","bases":[[150,470,"end",[-1,0]]],"need":"src","vis":[],"t":"F","x":150,"y":470,"anc":"end"},{"f":"ln","id":"wt","pts":[[200,440],[200,330],[390,330]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"wt2","pts":[[510,330],[700,330],[700,430]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"wb","pts":[[700,510],[700,610],[200,610],[200,500]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"dbox","pts":[[390,290],[510,290],[510,370],[390,370]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"dtri","pts":[[425,305],[470,330],[425,355]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"dbar","pts":[[470,305],[470,355]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"dt","k":"d","bases":[[450,400,"middle",[0,1]]],"need":"d","vis":[],"t":"F","x":450,"y":400,"anc":"middle"},{"f":"c","id":"mt","cx":700,"cy":470,"r":40,"fill":"w","vis":[],"t":"F"},{"f":"ln","id":"mtsa","pts":[[684.6,484.2],[684.6,463.2],[685.12,459.21],[686.66,455.5],[689.11,452.31],[692.3,449.86],[696.01,448.32],[700,447.8],[703.99,448.32],[707.7,449.86],[710.89,452.31],[713.34,455.5],[714.88,459.21],[715.4,463.2],[715.4,484.2],[710.64,484.2],[710.64,463.2],[710.28,460.45],[709.21,457.88],[707.52,455.68],[705.32,453.99],[702.75,452.92],[700,452.56],[697.25,452.92],[694.68,453.99],[692.48,455.68],[690.79,457.88],[689.72,460.45],[689.36,463.2],[689.36,484.2]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"mtsb","pts":[[693.84,480],[706.16,480],[706.16,484.2],[693.84,484.2]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"mt","k":"m","bases":[[760,470,"start",[1,0]]],"need":"m","vis":[],"t":"F","x":760,"y":470,"anc":"start"},{"f":"ln","id":"w1a","pts":[[90,250],[250,250]],"w":2,"noobs":1,"col":"#868e96","vis":[],"t":"F"},{"f":"ln","id":"w1","pts":[[90,250],[95,237.75],[100,227.37],[105,220.44],[110,218],[115,220.44],[120,227.37],[125,237.75],[130,250],[135,262.25],[140,272.63],[145,279.56],[150,282],[155,279.56],[160,272.63],[165,262.25],[170,250],[175,237.75],[180,227.37],[185,220.44],[190,218],[195,220.44],[200,227.37],[205,237.75],[210,250],[215,262.25],[220,272.63],[225,279.56],[230,282],[235,279.56],[240,272.63],[245,262.25],[250,250]],"w":3,"col":"#1971c2","vis":[],"t":"F"},{"f":"ln","id":"w2a","pts":[[530,250],[690,250]],"w":2,"noobs":1,"col":"#868e96","vis":[],"t":"F"},{"f":"ln","id":"w2","pts":[[530,250],[535,237.75],[540,227.37],[545,220.44],[550,218],[555,220.44],[560,227.37],[565,237.75],[570,250],[575,237.75],[580,227.37],[585,220.44],[590,218],[595,220.44],[600,227.37],[605,237.75],[610,250],[615,237.75],[620,227.37],[625,220.44],[630,218],[635,220.44],[640,227.37],[645,237.75],[650,250],[655,237.75],[660,227.37],[665,220.44],[670,218],[675,220.44],[680,227.37],[685,237.75],[690,250]],"w":3,"col":"#1971c2","vis":[],"t":"F"},{"f":"ln","id":"cscoila","pts":[[828,276],[828,246],[828.75,240.31],[830.95,235],[834.44,230.44],[839,226.95],[844.31,224.75],[850,224],[855.69,224.75],[861,226.95],[865.56,230.44],[869.05,235],[871.25,240.31],[872,246],[872,276],[865.2,276],[865.2,246],[864.68,242.07],[863.16,238.4],[860.75,235.25],[857.6,232.84],[853.93,231.32],[850,230.8],[846.07,231.32],[842.4,232.84],[839.25,235.25],[836.84,238.4],[835.32,242.07],[834.8,246],[834.8,276]],"w":3,"close":1,"sel":"sym","var":{"coil":{}},"vis":[],"t":"F"},{"f":"ln","id":"cscoilb","pts":[[841.2,270],[858.8,270],[858.8,276],[841.2,276]],"w":3,"close":1,"sel":"sym","var":{"coil":{}},"vis":[],"t":"F"},{"f":"ln","id":"csirona","pts":[[842,226],[842,274]],"w":7,"sel":"sym","var":{"iron":{}},"vis":[],"t":"F"},{"f":"ln","id":"csironb","pts":[[848,232],[832,238],[848,244],[832,250],[848,256],[832,262],[848,268]],"w":3,"sel":"sym","var":{"iron":{}},"vis":[],"t":"F"},{"f":"ln","id":"csironc0","pts":[[842,232],[866.8,226]],"w":3,"sel":"sym","var":{"iron":{}},"vis":[],"t":"F"},{"f":"ln","id":"csirond0","pts":[[874.8,226],[874.5,227.53],[873.63,228.83],[872.33,229.7],[870.8,230],[869.27,229.7],[867.97,228.83],[867.1,227.53],[866.8,226],[867.1,224.47],[867.97,223.17],[869.27,222.3],[870.8,222],[872.33,222.3],[873.63,223.17],[874.5,224.47],[874.8,226]],"w":3,"sel":"sym","var":{"iron":{}},"vis":[],"t":"F"},{"f":"ln","id":"csironc1","pts":[[842,268],[866.8,274]],"w":3,"sel":"sym","var":{"iron":{}},"vis":[],"t":"F"},{"f":"ln","id":"csirond1","pts":[[874.8,274],[874.5,275.53],[873.63,276.83],[872.33,277.7],[870.8,278],[869.27,277.7],[867.97,276.83],[867.1,275.53],[866.8,274],[867.1,272.47],[867.97,271.17],[869.27,270.3],[870.8,270],[872.33,270.3],[873.63,271.17],[874.5,272.47],[874.8,274]],"w":3,"sel":"sym","var":{"iron":{}},"vis":[],"t":"F"},{"f":"ln","id":"csdyna","pts":[[826,244.4],[874,244.4],[874,255.6],[826,255.6]],"w":3,"close":1,"sel":"sym","var":{"dyn":{}},"vis":[],"t":"F"},{"f":"ln","id":"csdynb","pts":[[826,250],[874,250]],"w":3,"sel":"sym","var":{"dyn":{}},"vis":[],"t":"F"},{"f":"ln","id":"csdync0","pts":[[846,244.4],[846,224],[854,224],[854,244.4]],"w":3,"sel":"sym","var":{"dyn":{}},"vis":[],"t":"F"},{"f":"ln","id":"csdync1","pts":[[846,255.6],[846,276],[854,276],[854,255.6]],"w":3,"sel":"sym","var":{"dyn":{}},"vis":[],"t":"F"},{"f":"ln","id":"csrecta","pts":[[808,250],[838,250]],"w":3,"sel":"sym","var":{"rect":{}},"vis":[],"t":"F"},{"f":"ln","id":"csrectb","pts":[[820,243.2],[830.8,250],[820,256.8]],"w":3,"fill":"#212529","close":1,"sel":"sym","var":{"rect":{}},"vis":[],"t":"F"},{"f":"ln","id":"csrecte","pts":[[830.8,243.2],[830.8,256.8]],"w":3,"sel":"sym","var":{"rect":{}},"vis":[],"t":"F"},{"f":"ln","id":"csrectca","pts":[[858.8,265.6],[858.8,247.6],[859.25,244.18],[860.57,241],[862.67,238.27],[865.4,236.17],[868.58,234.85],[872,234.4],[875.42,234.85],[878.6,236.17],[881.33,238.27],[883.43,241],[884.75,244.18],[885.2,247.6],[885.2,265.6],[881.12,265.6],[881.12,247.6],[880.81,245.24],[879.9,243.04],[878.45,241.15],[876.56,239.7],[874.36,238.79],[872,238.48],[869.64,238.79],[867.44,239.7],[865.55,241.15],[864.1,243.04],[863.19,245.24],[862.88,247.6],[862.88,265.6]],"w":3,"close":1,"sel":"sym","var":{"rect":{}},"vis":[],"t":"F"},{"f":"ln","id":"csrectcb","pts":[[866.72,262],[877.28,262],[877.28,265.6],[866.72,265.6]],"w":3,"close":1,"sel":"sym","var":{"rect":{}},"vis":[],"t":"F"},{"f":"ln","id":"csthermoa","pts":[[814,258],[838,258]],"w":3,"sel":"sym","var":{"thermo":{}},"vis":[],"t":"F"},{"f":"ln","id":"csthermob","pts":[[815.2,238],[826,258],[836.8,238]],"w":3,"sel":"sym","var":{"thermo":{}},"vis":[],"t":"F"},{"f":"c","id":"csthermod","cx":826,"cy":258,"r":2.4,"fill":"k","sel":"sym","var":{"thermo":{}},"vis":[],"t":"F"},{"f":"ln","id":"csthermoe0","pts":[[814,258],[813.79,259.07],[813.18,259.98],[812.27,260.59],[811.2,260.8],[810.13,260.59],[809.22,259.98],[808.61,259.07],[808.4,258],[808.61,256.93],[809.22,256.02],[810.13,255.41],[811.2,255.2],[812.27,255.41],[813.18,256.02],[813.79,256.93],[814,258]],"w":3,"sel":"sym","var":{"thermo":{}},"vis":[],"t":"F"},{"f":"ln","id":"csthermoe1","pts":[[843.6,258],[843.39,259.07],[842.78,259.98],[841.87,260.59],[840.8,260.8],[839.73,260.59],[838.82,259.98],[838.21,259.07],[838,258],[838.21,256.93],[838.82,256.02],[839.73,255.41],[840.8,255.2],[841.87,255.41],[842.78,256.02],[843.39,256.93],[843.6,258]],"w":3,"sel":"sym","var":{"thermo":{}},"vis":[],"t":"F"},{"f":"ln","id":"csthermoca","pts":[[858.8,265.6],[858.8,247.6],[859.25,244.18],[860.57,241],[862.67,238.27],[865.4,236.17],[868.58,234.85],[872,234.4],[875.42,234.85],[878.6,236.17],[881.33,238.27],[883.43,241],[884.75,244.18],[885.2,247.6],[885.2,265.6],[881.12,265.6],[881.12,247.6],[880.81,245.24],[879.9,243.04],[878.45,241.15],[876.56,239.7],[874.36,238.79],[872,238.48],[869.64,238.79],[867.44,239.7],[865.55,241.15],[864.1,243.04],[863.19,245.24],[862.88,247.6],[862.88,265.6]],"w":3,"close":1,"sel":"sym","var":{"thermo":{}},"vis":[],"t":"F"},{"f":"ln","id":"csthermocb","pts":[[866.72,262],[877.28,262],[877.28,265.6],[866.72,265.6]],"w":3,"close":1,"sel":"sym","var":{"thermo":{}},"vis":[],"t":"F"},{"f":"ln","id":"csstatica","pts":[[853.6,225.2],[853.33,226.58],[852.55,227.75],[851.38,228.53],[850,228.8],[848.62,228.53],[847.45,227.75],[846.67,226.58],[846.4,225.2],[846.67,223.82],[847.45,222.65],[848.62,221.87],[850,221.6],[851.38,221.87],[852.55,222.65],[853.33,223.82],[853.6,225.2]],"w":3,"sel":"sym","var":{"static":{}},"vis":[],"t":"F"},{"f":"ln","id":"csstaticb","pts":[[850,228.8],[850,246]],"w":3,"sel":"sym","var":{"static":{}},"vis":[],"t":"F"},{"f":"ln","id":"csstaticc","pts":[[834,246],[866,246]],"w":3,"sel":"sym","var":{"static":{}},"vis":[],"t":"F"},{"f":"ln","id":"csstaticd","pts":[[834,252],[866,252]],"w":3,"sel":"sym","var":{"static":{}},"vis":[],"t":"F"},{"f":"ln","id":"csstatice","pts":[[850,252],[850,276]],"w":3,"sel":"sym","var":{"static":{}},"vis":[],"t":"F"},{"f":"ln","id":"csstaticf","pts":[[843.2,268],[850,276],[856.8,268]],"w":3,"sel":"sym","var":{"static":{}},"vis":[],"t":"F"},{"f":"ln","id":"csinda","pts":[[870,250],[869.73,253.44],[868.92,256.8],[867.6,259.99],[865.8,262.93],[863.56,265.56],[860.93,267.8],[857.99,269.6],[854.8,270.92],[851.44,271.73],[848,272],[844.56,271.73],[841.2,270.92],[838.01,269.6],[835.07,267.8],[832.44,265.56],[830.2,262.93],[828.4,259.99],[827.08,256.8],[826.27,253.44],[826,250],[826.27,246.56],[827.08,243.2],[828.4,240.01],[830.2,237.07],[832.44,234.44],[835.07,232.2],[838.01,230.4],[841.2,229.08],[844.56,228.27],[848,228],[851.44,228.27],[854.8,229.08],[857.99,230.4],[860.93,232.2],[863.56,234.44],[865.8,237.07],[867.6,240.01],[868.92,243.2],[869.73,246.56],[870,250]],"w":3,"sel":"sym","var":{"ind":{}},"vis":[],"t":"F"},{"f":"ln","id":"csindb","pts":[[851.2,250],[850.96,251.22],[850.26,252.26],[849.22,252.96],[848,253.2],[846.78,252.96],[845.74,252.26],[845.04,251.22],[844.8,250],[845.04,248.78],[845.74,247.74],[846.78,247.04],[848,246.8],[849.22,247.04],[850.26,247.74],[850.96,248.78],[851.2,250]],"w":3,"sel":"sym","var":{"ind":{}},"vis":[],"t":"F"},{"f":"ln","id":"csindc","pts":[[862.96,231.3],[862.96,268.7]],"w":7,"sel":"sym","var":{"ind":{}},"vis":[],"t":"F"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU66s8pq(d, p, L){ tbFig_Draw(d, p, L, U66S8K.pq); }
function tbU66s8rc(d, p, L){ tbFig_Draw(d, p, L, U66S8K.rc); }
// ---- 66-9 オシロスコープの読み の図（※ textbook/gen/make_section.py が textbook/gen/data/u66_s9.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U66S9K = {
  os: {"vars":[],"items":[{"f":"ln","id":"gx0","pts":[[200,200],[200,640]],"w":3,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gx1","pts":[[244,200],[244,640]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gx2","pts":[[288,200],[288,640]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gx3","pts":[[332,200],[332,640]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gx4","pts":[[376,200],[376,640]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gx5","pts":[[420,200],[420,640]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gx6","pts":[[464,200],[464,640]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gx7","pts":[[508,200],[508,640]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gx8","pts":[[552,200],[552,640]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gx9","pts":[[596,200],[596,640]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gx10","pts":[[640,200],[640,640]],"w":3,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gy0","pts":[[200,200],[640,200]],"w":3,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gy1","pts":[[200,244],[640,244]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gy2","pts":[[200,288],[640,288]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gy3","pts":[[200,332],[640,332]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gy4","pts":[[200,376],[640,376]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gy5","pts":[[200,420],[640,420]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gy6","pts":[[200,464],[640,464]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gy7","pts":[[200,508],[640,508]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gy8","pts":[[200,552],[640,552]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gy9","pts":[[200,596],[640,596]],"w":1,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gy10","pts":[[200,640],[640,640]],"w":3,"noobs":1,"col":"#adb5bd","vis":[],"t":"F"},{"f":"ln","id":"gc","pts":[[200,420],[640,420]],"w":2,"noobs":1,"col":"#868e96","vis":[],"t":"F"},{"f":"ln","id":"w1l","pts":[[200,420],[203.67,401.6],[207.33,383.41],[211,365.61],[214.67,348.41],[218.33,332],[222,316.55],[225.67,302.23],[229.33,289.21],[233,277.61],[236.67,267.58],[240.33,259.22],[244,252.61],[247.67,247.85],[251.33,244.96],[255,244],[258.67,244.96],[262.33,247.85],[266,252.61],[269.67,259.22],[273.33,267.58],[277,277.61],[280.67,289.21],[284.33,302.23],[288,316.55],[291.67,332],[295.33,348.41],[299,365.61],[302.67,383.41],[306.33,401.6],[310,420],[313.67,438.4],[317.33,456.59],[321,474.39],[324.67,491.59],[328.33,508],[332,523.45],[335.67,537.77],[339.33,550.79],[343,562.39],[346.67,572.42],[350.33,580.78],[354,587.39],[357.67,592.15],[361.33,595.04],[365,596],[368.67,595.04],[372.33,592.15],[376,587.39],[379.67,580.78],[383.33,572.42],[387,562.39],[390.67,550.79],[394.33,537.77],[398,523.45],[401.67,508],[405.33,491.59],[409,474.39],[412.67,456.59],[416.33,438.4],[420,420],[423.67,401.6],[427.33,383.41],[431,365.61],[434.67,348.41],[438.33,332],[442,316.55],[445.67,302.23],[449.33,289.21],[453,277.61],[456.67,267.58],[460.33,259.22],[464,252.61],[467.67,247.85],[471.33,244.96],[475,244],[478.67,244.96],[482.33,247.85],[486,252.61],[489.67,259.22],[493.33,267.58],[497,277.61],[500.67,289.21],[504.33,302.23],[508,316.55],[511.67,332],[515.33,348.41],[519,365.61],[522.67,383.41],[526.33,401.6],[530,420],[533.67,438.4],[537.33,456.59],[541,474.39],[544.67,491.59],[548.33,508],[552,523.45],[555.67,537.77],[559.33,550.79],[563,562.39],[566.67,572.42],[570.33,580.78],[574,587.39],[577.67,592.15],[581.33,595.04],[585,596],[588.67,595.04],[592.33,592.15],[596,587.39],[599.67,580.78],[603.33,572.42],[607,562.39],[610.67,550.79],[614.33,537.77],[618,523.45],[621.67,508],[625.33,491.59],[629,474.39],[632.67,456.59],[636.33,438.4],[640,420]],"w":4,"noobs":1,"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"w1t","k":"w1","bases":[[255,224,"middle",[0,-1]]],"need":"w1","vis":[],"t":"F","x":255,"y":224,"anc":"middle"},{"f":"ar","id":"amp","x0":176,"y0":420,"x1":176,"y1":244,"two":1,"w":2,"vis":[],"t":"F"},{"f":"ar","id":"per","x0":200,"y0":662,"x1":420,"y1":662,"two":1,"w":2,"vis":[],"t":"F"},{"f":"lb","id":"svt","k":"sv","bases":[[200,704,"start",[0,1]]],"need":"sv","vis":[],"t":"F","x":200,"y":704,"anc":"start"},{"f":"lb","id":"sht","k":"sh","bases":[[200,748,"start",[0,1]]],"need":"sh","vis":[],"t":"F","x":200,"y":748,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU66s9os(d, p, L){ tbFig_Draw(d, p, L, U66S9K.os); }
// ---- 66-10 二電力計法 の図（※ textbook/gen/make_section.py が textbook/gen/data/u66_s10.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U66S10K = {
  tw: {"vars":[],"items":[{"f":"ln","id":"la","pts":[[200,300],[436,300]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"la2","pts":[[504,300],[860,300]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"lat","k":"la","bases":[[184,300,"end",[-1,0]]],"need":"la","vis":[],"t":"F","x":184,"y":300,"anc":"end"},{"f":"ln","id":"lb","pts":[[200,420],[860,420]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"lbt","k":"lb","bases":[[184,420,"end",[-1,0]]],"need":"lb","vis":[],"t":"F","x":184,"y":420,"anc":"end"},{"f":"ln","id":"lc","pts":[[200,540],[436,540]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lc2","pts":[[504,540],[860,540]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"lct","k":"lc","bases":[[184,540,"end",[-1,0]]],"need":"lc","vis":[],"t":"F","x":184,"y":540,"anc":"end"},{"f":"ln","id":"ldb","pts":[[860,260],[1010,260],[1010,580],[860,580]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"ldt","k":"ld","bases":[[935,614,"middle",[0,1]]],"need":"ld","vis":[],"t":"F","x":935,"y":614,"anc":"middle"},{"f":"c","id":"wm1","cx":470,"cy":300,"r":34,"fill":"w","vis":[],"t":"F"},{"f":"tx","id":"wm1:t","x":470,"y":309,"s":"W","anc":"middle","size":30,"vis":[],"t":"F"},{"f":"ln","id":"wv1","pts":[[540,300],[540,420]],"dash":1,"w":2,"vis":[],"t":"F"},{"f":"ln","id":"wb1","pts":[[528,338],[552,338],[552,382],[528,382]],"w":2,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"c","id":"wj1","cx":540,"cy":420,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"w1t","k":"w1","bases":[[470,246,"middle",[0,-1]]],"need":"w1","vis":[],"t":"F","x":470,"y":234,"anc":"middle"},{"f":"c","id":"wm2","cx":470,"cy":540,"r":34,"fill":"w","vis":[],"t":"F"},{"f":"tx","id":"wm2:t","x":470,"y":549,"s":"W","anc":"middle","size":30,"vis":[],"t":"F"},{"f":"ln","id":"wv2","pts":[[540,540],[540,420]],"dash":1,"w":2,"vis":[],"t":"F"},{"f":"ln","id":"wb2","pts":[[528,458],[552,458],[552,502],[528,502]],"w":2,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"c","id":"wj2","cx":540,"cy":420,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"w2t","k":"w2","bases":[[470,594,"middle",[0,1]]],"need":"w2","vis":[],"t":"F","x":470,"y":606,"anc":"middle"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU66s10tw(d, p, L){ tbFig_Draw(d, p, L, U66S10K.tw); }
// ---- 66-11 計器の文の正誤 の図（※ textbook/gen/make_section.py が textbook/gen/data/u66_s11.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U66S11K = {
  s7: {"vars":[],"items":[{"f":"ln","id":"y1a","pts":[[137,339],[137,294],[138.12,285.46],[141.42,277.5],[146.67,270.67],[153.5,265.42],[161.46,262.12],[170,261],[178.54,262.12],[186.5,265.42],[193.33,270.67],[198.58,277.5],[201.88,285.46],[203,294],[203,339],[192.8,339],[192.8,294],[192.02,288.1],[189.75,282.6],[186.12,277.88],[181.4,274.25],[175.9,271.98],[170,271.2],[164.1,271.98],[158.6,274.25],[153.88,277.88],[150.25,282.6],[147.98,288.1],[147.2,294],[147.2,339]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"y1b","pts":[[156.8,330],[183.2,330],[183.2,339],[156.8,339]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"s1t","k":"s1","bases":[[170,390,"middle",[0,1]]],"need":"s1","vis":[],"t":"F","x":170,"y":390,"anc":"middle"},{"f":"ln","id":"y2a","pts":[[388,264],[388,336]],"w":7,"vis":[],"t":"F"},{"f":"ln","id":"y2b","pts":[[397,273],[373,282],[397,291],[373,300],[397,309],[373,318],[397,327]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y2c0","pts":[[388,273],[425.2,264]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y2d0","pts":[[437.2,264],[436.74,266.3],[435.44,268.24],[433.5,269.54],[431.2,270],[428.9,269.54],[426.96,268.24],[425.66,266.3],[425.2,264],[425.66,261.7],[426.96,259.76],[428.9,258.46],[431.2,258],[433.5,258.46],[435.44,259.76],[436.74,261.7],[437.2,264]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y2c1","pts":[[388,327],[425.2,336]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y2d1","pts":[[437.2,336],[436.74,338.3],[435.44,340.24],[433.5,341.54],[431.2,342],[428.9,341.54],[426.96,340.24],[425.66,338.3],[425.2,336],[425.66,333.7],[426.96,331.76],[428.9,330.46],[431.2,330],[433.5,330.46],[435.44,331.76],[436.74,333.7],[437.2,336]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"s2t","k":"s2","bases":[[400,390,"middle",[0,1]]],"need":"s2","vis":[],"t":"F","x":416,"y":390,"anc":"middle"},{"f":"ln","id":"y3a","pts":[[594,291.6],[666,291.6],[666,308.4],[594,308.4]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"y3b","pts":[[594,300],[666,300]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y3c0","pts":[[624,291.6],[624,261],[636,261],[636,291.6]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y3c1","pts":[[624,308.4],[624,339],[636,339],[636,308.4]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"s3t","k":"s3","bases":[[630,390,"middle",[0,1]]],"need":"s3","vis":[],"t":"F","x":638,"y":390,"anc":"middle"},{"f":"ln","id":"y4a","pts":[[797,300],[842,300]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y4b","pts":[[815,289.8],[831.2,300],[815,310.2]],"w":3,"fill":"#212529","close":1,"vis":[],"t":"F"},{"f":"ln","id":"y4e","pts":[[831.2,289.8],[831.2,310.2]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y4ca","pts":[[873.2,323.4],[873.2,296.4],[873.87,291.28],[875.85,286.5],[879,282.4],[883.1,279.25],[887.88,277.27],[893,276.6],[898.12,277.27],[902.9,279.25],[907,282.4],[910.15,286.5],[912.13,291.28],[912.8,296.4],[912.8,323.4],[906.68,323.4],[906.68,296.4],[906.21,292.86],[904.85,289.56],[902.67,286.73],[899.84,284.55],[896.54,283.19],[893,282.72],[889.46,283.19],[886.16,284.55],[883.33,286.73],[881.15,289.56],[879.79,292.86],[879.32,296.4],[879.32,323.4]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"y4cb","pts":[[885.08,318],[900.92,318],[900.92,323.4],[885.08,323.4]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"s4t","k":"s4","bases":[[860,390,"middle",[0,1]]],"need":"s4","vis":[],"t":"F","x":860,"y":390,"anc":"middle"},{"f":"ln","id":"y5a","pts":[[231,572],[267,572]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y5b","pts":[[232.8,542],[249,572],[265.2,542]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"y5d","cx":249,"cy":572,"r":3.6,"fill":"k","vis":[],"t":"F"},{"f":"ln","id":"y5e0","pts":[[231,572],[230.68,573.61],[229.77,574.97],[228.41,575.88],[226.8,576.2],[225.19,575.88],[223.83,574.97],[222.92,573.61],[222.6,572],[222.92,570.39],[223.83,569.03],[225.19,568.12],[226.8,567.8],[228.41,568.12],[229.77,569.03],[230.68,570.39],[231,572]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y5e1","pts":[[275.4,572],[275.08,573.61],[274.17,574.97],[272.81,575.88],[271.2,576.2],[269.59,575.88],[268.23,574.97],[267.32,573.61],[267,572],[267.32,570.39],[268.23,569.03],[269.59,568.12],[271.2,567.8],[272.81,568.12],[274.17,569.03],[275.08,570.39],[275.4,572]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y5ca","pts":[[298.2,583.4],[298.2,556.4],[298.87,551.28],[300.85,546.5],[304,542.4],[308.1,539.25],[312.88,537.27],[318,536.6],[323.12,537.27],[327.9,539.25],[332,542.4],[335.15,546.5],[337.13,551.28],[337.8,556.4],[337.8,583.4],[331.68,583.4],[331.68,556.4],[331.21,552.86],[329.85,549.56],[327.67,546.73],[324.84,544.55],[321.54,543.19],[318,542.72],[314.46,543.19],[311.16,544.55],[308.33,546.73],[306.15,549.56],[304.79,552.86],[304.32,556.4],[304.32,583.4]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"y5cb","pts":[[310.08,578],[325.92,578],[325.92,583.4],[310.08,583.4]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"s5t","k":"s5","bases":[[285,650,"middle",[0,1]]],"need":"s5","vis":[],"t":"F","x":285,"y":650,"anc":"middle"},{"f":"ln","id":"y6a","pts":[[520.4,522.8],[519.99,524.87],[518.82,526.62],[517.07,527.79],[515,528.2],[512.93,527.79],[511.18,526.62],[510.01,524.87],[509.6,522.8],[510.01,520.73],[511.18,518.98],[512.93,517.81],[515,517.4],[517.07,517.81],[518.82,518.98],[519.99,520.73],[520.4,522.8]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y6b","pts":[[515,528.2],[515,554]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y6c","pts":[[491,554],[539,554]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y6d","pts":[[491,563],[539,563]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y6e","pts":[[515,563],[515,599]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y6f","pts":[[504.8,587],[515,599],[525.2,587]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"s6t","k":"s6","bases":[[515,650,"middle",[0,1]]],"need":"s6","vis":[],"t":"F","x":515,"y":650,"anc":"middle"},{"f":"ln","id":"y7a","pts":[[775,560],[774.59,565.16],[773.38,570.2],[771.4,574.98],[768.7,579.4],[765.33,583.33],[761.4,586.7],[756.98,589.4],[752.2,591.38],[747.16,592.59],[742,593],[736.84,592.59],[731.8,591.38],[727.02,589.4],[722.6,586.7],[718.67,583.33],[715.3,579.4],[712.6,574.98],[710.62,570.2],[709.41,565.16],[709,560],[709.41,554.84],[710.62,549.8],[712.6,545.02],[715.3,540.6],[718.67,536.67],[722.6,533.3],[727.02,530.6],[731.8,528.62],[736.84,527.41],[742,527],[747.16,527.41],[752.2,528.62],[756.98,530.6],[761.4,533.3],[765.33,536.67],[768.7,540.6],[771.4,545.02],[773.38,549.8],[774.59,554.84],[775,560]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y7b","pts":[[746.8,560],[746.43,561.84],[745.39,563.39],[743.84,564.43],[742,564.8],[740.16,564.43],[738.61,563.39],[737.57,561.84],[737.2,560],[737.57,558.16],[738.61,556.61],[740.16,555.57],[742,555.2],[743.84,555.57],[745.39,556.61],[746.43,558.16],[746.8,560]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"y7c","pts":[[764.44,531.95],[764.44,588.05]],"w":7,"vis":[],"t":"F"},{"f":"lb","id":"s7t","k":"s7","bases":[[745,650,"middle",[0,1]]],"need":"s7","vis":[],"t":"F","x":745,"y":650,"anc":"middle"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU66s11s7(d, p, L){ tbFig_Draw(d, p, L, U66S11K.s7); }
// ---- 66-12 ディジタル計器の言葉 の図（※ textbook/gen/make_section.py が textbook/gen/data/u66_s12.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U66S12K = {
  dg: {"vars":[],"items":[{"f":"ln","id":"inb","pts":[[220,40],[400,40],[400,110],[220,110]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"int","k":"in","bases":[[310,75,"middle",[0,0]]],"need":"in","vis":[],"t":"F","x":310,"y":75,"anc":"middle"},{"f":"ar","id":"a1","x0":310,"y0":112,"x1":310,"y1":168,"w":3,"vis":[],"t":"F"},{"f":"ln","id":"cvb","pts":[[170,170],[450,170],[450,240],[170,240]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"cvt","k":"cv","bases":[[310,205,"middle",[0,0]]],"need":"cv","vis":[],"t":"F","x":310,"y":205,"anc":"middle"},{"f":"ar","id":"a2","x0":310,"y0":242,"x1":310,"y1":298,"w":3,"vis":[],"t":"F"},{"f":"ln","id":"adb","pts":[[50,300],[570,300],[570,500],[50,500]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"adt","k":"ad","bases":[[310,338,"middle",[0,0]]],"need":"ad","vis":[],"t":"F","x":310,"y":338,"anc":"middle"},{"f":"ln","id":"s1b","pts":[[70,380],[210,380],[210,480],[70,480]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"s1t","k":"s1","bases":[[140,430,"middle",[0,0]]],"need":"s1","vis":[],"t":"F","x":140,"y":430,"anc":"middle"},{"f":"ar","id":"sa0","x0":212,"y0":430,"x1":238,"y1":430,"w":2,"vis":[],"t":"F"},{"f":"ln","id":"s2b","pts":[[240,380],[380,380],[380,480],[240,480]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"s2t","k":"s2","bases":[[310,430,"middle",[0,0]]],"need":"s2","vis":[],"t":"F","x":310,"y":430,"anc":"middle"},{"f":"ar","id":"sa1","x0":382,"y0":430,"x1":408,"y1":430,"w":2,"vis":[],"t":"F"},{"f":"ln","id":"s3b","pts":[[410,380],[550,380],[550,480],[410,480]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"s3t","k":"s3","bases":[[480,430,"middle",[0,0]]],"need":"s3","vis":[],"t":"F","x":480,"y":430,"anc":"middle"},{"f":"ar","id":"a3","x0":170,"y0":502,"x1":170,"y1":558,"w":3,"vis":[],"t":"F"},{"f":"ln","id":"dsb","pts":[[70,560],[270,560],[270,630],[70,630]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"dst","k":"ds","bases":[[170,595,"middle",[0,0]]],"need":"ds","vis":[],"t":"F","x":170,"y":595,"anc":"middle"},{"f":"ar","id":"a4","x0":450,"y0":502,"x1":450,"y1":558,"w":3,"vis":[],"t":"F"},{"f":"ln","id":"pcb","pts":[[330,560],[570,560],[570,630],[330,630]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"lb","id":"pct","k":"pc","bases":[[450,595,"middle",[0,0]]],"need":"pc","vis":[],"t":"F","x":450,"y":595,"anc":"middle"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU66s12dg(d, p, L){ tbFig_Draw(d, p, L, U66S12K.dg); }
var KINDS = {u66s1sh: tbU66s1sh, u66s1shq: tbU66s1shq, u66s2mu: tbU66s2mu, u66s3pa: tbU66s3pa, u66s3paq: tbU66s3paq, u66s3vs: tbU66s3vs, u66s4br: tbU66s4br, u66s5pt: tbU66s5pt, u66s6ms: tbU66s6ms, u66s7ls: tbU66s7ls, u66s8pq: tbU66s8pq, u66s8rc: tbU66s8rc, u66s9os: tbU66s9os, u66s10tw: tbU66s10tw, u66s11s7: tbU66s11s7, u66s12dg: tbU66s12dg};
// 電流の点の通り道（＋極から出る向き）。点の間隔＝base / I（I＝その道の電流の比）
var FLOWK = {
  u66s1sh: function(p, L){ return tbGen_Flow(p, L, U66S1K.sh); },
  u66s1shq: function(p, L){ return tbGen_Flow(p, L, U66S1K.shq); },
  u66s2mu: function(p, L){ return tbGen_Flow(p, L, U66S2K.mu); },
  u66s3pa: function(p, L){ return tbGen_Flow(p, L, U66S3K.pa); },
  u66s3paq: function(p, L){ return tbGen_Flow(p, L, U66S3K.paq); },
  u66s4br: function(p, L){ return tbGen_Flow(p, L, U66S4K.br); },
  u66s5pt: function(p, L){ return tbGen_Flow(p, L, U66S5K.pt); },
  u66s6ms: function(p, L){ return tbGen_Flow(p, L, U66S6K.ms); },
  u66s7ls: function(p, L){ return tbGen_Flow(p, L, U66S7K.ls); },
  // 66-8 の図は電流が流れないので載せない,
  // 66-9 の図は電流が流れないので載せない,
  // 66-10 の図は電流が流れないので載せない,
  // 66-11 の図は電流が流れないので載せない,
  // 66-12 の図は電流が流れないので載せない
};

// 66-1 分流器 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u66_s1.py から作った。手で直さない（データを直して作り直す）。）
function tbU66s1_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU66s1_ratio(a){ var g = a.reduce(function(x, y){ return tbU66s1_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU66s1_par(a, b){ return a * b / (a + b); }
function tbU66s1_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU66s1_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU66s1_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU66s1_Qrs(r){
  var gcd = tbU66s1_gcd, ratio = tbU66s1_ratio, par = tbU66s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var ra = pick(r, [1,2,3,4,5,6,8,9,10,12,18,19,20,24,49,99]);
    var ia = pick(r, [1,2,4,5,10,20]);
    var m = pick(r, [2,3,4,5,6,10,11,20,21,50,100]);
    var I = (ia * m);
    var Rs = (ra / (m - 1));
    if (!(nice(Rs) && Rs >= 0.01 && I <= 1000)) continue;
    var ok = (Rs);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s1_three4(ok, [{x: (ra / m), why: "内部抵抗を倍率で割った（分流器に流すのは $m - 1$ 倍）", w: 0, cut: 0}, {x: (ra), why: "計器の電圧を、分流器の電流でなく計器の電流で割った", w: 1, cut: 1}, {x: (ra * (m - 1)), why: "直列につなぐ倍率器の形にした（分流器は並列）", w: 2, cut: 0}, {x: (ra * ia), why: "計器の電圧（$\\mathrm{mV}$）で止めた（分流器の電流で割っていない）", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s1rs", text: "図のように、内部抵抗 $" + fmt(ra) + "\\,\\Omega$・最大目盛 $" + fmt(ia) + "\\,\\mathrm{mA}$ の電流計に分流器 $R$ を並列につなぎ、$" + fmt(I) + "\\,\\mathrm{mA}$ まで測れるようにします。分流器 $R$ は何 Ω ですか。", fig: {kind: "u66s1shq", L: tbU66s1_fig({"src":"{E}","a":"","r":"{r}","rs":"{R}","rl":"負荷","i":"{I}","ia":"{I}_a","is":"{I}_R"}, [["ra", "{r}=" + fmt(ra) + " Ω"], ["ia", "{I}_a=" + fmt(ia) + " mA"], ["i", "{I}=" + fmt(I) + " mA"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["計器の電圧 $" + fmt(ia) + " \\times 10^{-3} \\times " + fmt(ra) + "$　分流器の電流 $" + fmt(I) + " - " + fmt(ia) + " = " + fmt(I - ia) + "\\,\\mathrm{mA}$", "$R = \\dfrac{" + fmt(ia) + " \\times " + fmt(ra) + "}{" + fmt(I - ia) + "} = " + qv(ok, "O") + "$"], chk: {form: "u66s1rs", p: {ra: ra, ia: ia, m: m}}};
  }
  throw new Error("u66s1rs：条件に合う数字が見つからない");
}
function tbU66s1_Qm(r){
  var gcd = tbU66s1_gcd, ratio = tbU66s1_ratio, par = tbU66s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var ra = pick(r, [1,2,3,4,5,6,8,9,10,12,18,19,20,24,49,99]);
    var rs = pick(r, [1,2,3,4,5,6,10]);
    var m = (1 + ra / rs);
    if (!(nice(m) && m == Math.round(m) && m <= 200 && rs < ra)) continue;
    var ok = (m);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s1_three4(ok, [{x: (ra / rs), why: "分流器の電流の倍だけで、計器の分の 1 を足していない", w: 0, cut: 1}, {x: (1 + rs / ra), why: "比を逆にした", w: 1, cut: 0}, {x: (ra / rs - 1), why: "1 を足さず引いた", w: 2, cut: 0}, {x: (ra), why: "分流器との比を出さず、内部抵抗の値のままにした", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "X", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s1m", text: "内部抵抗 $" + fmt(ra) + "\\,\\Omega$ の電流計に、$" + fmt(rs) + "\\,\\Omega$ の分流器を並列につなぎました。測れる電流は、計器の最大目盛の何倍になりますか。", fig: {kind: "u66s1shq", L: tbU66s1_fig({"src":"{E}","a":"","r":"{r}","rs":"{R}","rl":"負荷","i":"{I}","ia":"{I}_a","is":"{I}_R"}, [["ra", "{r}=" + fmt(ra) + " Ω"], ["rs", "{R}=" + fmt(rs) + " Ω"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["並列なので電流は抵抗の逆比　分流器には計器の $\\dfrac{" + fmt(ra) + "}{" + fmt(rs) + "}$ 倍が流れる", "全体＝計器の分 1 ＋ 分流器の分　$1 + \\dfrac{" + fmt(ra) + "}{" + fmt(rs) + "} = " + qv(ok, "X") + "$"], chk: {form: "u66s1m", p: {ra: ra, rs: rs}}};
  }
  throw new Error("u66s1m：条件に合う数字が見つからない");
}
function tbU66s1_Qtot(r){
  var gcd = tbU66s1_gcd, ratio = tbU66s1_ratio, par = tbU66s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var ra = pick(r, [1,2,3,4,5,6,8,9,10,12,18,19,20,24,49,99]);
    var rs = pick(r, [1,2,3,4,5,6,10]);
    var ia = pick(r, [1,2,4,5,10,20]);
    var I = (ia * (1 + ra / rs));
    if (!(nice(I) && I == Math.round(I) && I <= 2000 && rs < ra)) continue;
    var ok = (I);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s1_three4(ok, [{x: (ia), why: "計器の電流で止めた（分流器の電流を足していない）", w: 0, cut: 1}, {x: (ia * ra / rs), why: "分流器の電流で止めた（計器の電流を足していない）", w: 1, cut: 1}, {x: (ia * (1 + rs / ra)), why: "分ける比を逆にした", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "mA", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s1tot", text: "図のように、内部抵抗 $" + fmt(ra) + "\\,\\Omega$ の電流計に $" + fmt(rs) + "\\,\\Omega$ の分流器を並列につなぎました。計器に $" + fmt(ia) + "\\,\\mathrm{mA}$ が流れている時、全体の電流 $I$ は何 mA ですか。", fig: {kind: "u66s1shq", L: tbU66s1_fig({"src":"{E}","a":"","r":"{r}","rs":"{R}","rl":"負荷","i":"{I}","ia":"{I}_a","is":"{I}_R"}, [["ra", "{r}=" + fmt(ra) + " Ω"], ["rs", "{R}=" + fmt(rs) + " Ω"], ["ia", "{I}_a=" + fmt(ia) + " mA"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["計器の電圧 $" + fmt(ia) + " \\times " + fmt(ra) + "$ ［mV］が分流器にもかかる　分流器の電流 $\\dfrac{" + fmt(ia) + " \\times " + fmt(ra) + "}{" + fmt(rs) + "} = " + qv(ia * ra / rs, "mA") + "$", "$I = " + fmt(ia) + " + " + fmt(ia * ra / rs) + " = " + qv(ok, "mA") + "$"], chk: {form: "u66s1tot", p: {ra: ra, rs: rs, ia: ia}}};
  }
  throw new Error("u66s1tot：条件に合う数字が見つからない");
}
function tbU66s1_Qinv(r){
  var gcd = tbU66s1_gcd, ratio = tbU66s1_ratio, par = tbU66s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var rs = pick(r, [1,2,3,4,5,6,10]);
    var m = pick(r, [2,3,4,5,6,10,11,20,21,50,100]);
    var ra = (rs * (m - 1));
    if (!(nice(ra) && ra <= 200)) continue;
    var ok = (ra);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s1_three4(ok, [{x: (rs * m), why: "倍率をそのまま掛けた（分流器に流すのは $m - 1$ 倍）", w: 0, cut: 0}, {x: (rs / (m - 1)), why: "比を逆にした", w: 1, cut: 0}, {x: (rs), why: "倍率を使っていない", w: 2, cut: 1}, {x: (m - 1), why: "分流器の値を掛けていない（倍の数だけ）", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s1inv", text: "ある電流計に $" + fmt(rs) + "\\,\\Omega$ の分流器を並列につなぐと、最大目盛の $" + fmt(m) + "$ 倍の電流まで測れました。電流計の内部抵抗 $ra$ は何 Ω ですか。", fig: {kind: "u66s1shq", L: tbU66s1_fig({"src":"{E}","a":"","r":"{r}","rs":"{R}","rl":"負荷","i":"{I}","ia":"{I}_a","is":"{I}_R"}, [["rs", "{R}=" + fmt(rs) + " Ω"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$" + fmt(m) + "$ 倍＝計器 1 ＋ 分流器 $" + fmt(m - 1) + "$　分流器には計器の $" + fmt(m - 1) + "$ 倍が流れる", "電流は抵抗の逆比　$ra = " + fmt(rs) + " \\times " + fmt(m - 1) + " = " + qv(ok, "O") + "$"], chk: {form: "u66s1inv", p: {rs: rs, m: m}}};
  }
  throw new Error("u66s1inv：条件に合う数字が見つからない");
}
// 66-2 倍率器 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u66_s2.py から作った。手で直さない（データを直して作り直す）。）
function tbU66s2_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU66s2_ratio(a){ var g = a.reduce(function(x, y){ return tbU66s2_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU66s2_par(a, b){ return a * b / (a + b); }
function tbU66s2_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU66s2_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU66s2_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU66s2_Qrm(r){
  var gcd = tbU66s2_gcd, ratio = tbU66s2_ratio, par = tbU66s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var rv = pick(r, [1,2,5,10,20,30,50]);
    var vv = pick(r, [1,2,3,5,10,15,30]);
    var m = pick(r, [2,3,4,5,6,10,15,20]);
    var V = (vv * m);
    var Rm = ((m - 1) * rv);
    if (!(V <= 1000 && Rm <= 2000)) continue;
    var ok = (Rm);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s2_three4(ok, [{x: (m * rv), why: "全体の抵抗で止めた（計器の分を引いていない）", w: 0, cut: 1}, {x: (rv / (m - 1)), why: "並列につなぐ分流器の形にした（倍率器は直列）", w: 1, cut: 0}, {x: (rv), why: "倍率を使わず、内部抵抗のままにした", w: 2, cut: 1}, {x: ((m - 1) * vv), why: "計器の電流で割らず、倍率器の電圧のままにした", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "kO", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s2rm", text: "最大目盛 $" + fmt(vv) + "\\,\\mathrm{V}$・内部抵抗 $" + fmt(rv) + "\\,\\mathrm{k\\Omega}$ の電圧計に倍率器 $R_m$ を直列につなぎ、$" + fmt(V) + "\\,\\mathrm{V}$ まで測れるようにします。倍率器 $R_m$ は何 kΩ ですか。", fig: {kind: "u66s2mu", L: tbU66s2_fig({"src":"{E}","v":"","rv":"{r}_v","rm":"{R}_m","rl":"負荷"}, [["rv", "{r}_v=" + fmt(rv) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["計器の電流 $\\dfrac{" + fmt(vv) + "}{" + fmt(rv) + "}\\,\\mathrm{mA}$　倍率器の電圧 $" + fmt(V) + " - " + fmt(vv) + " = " + qv(V - vv, "V") + "$", "$R_m = " + fmt(V - vv) + " \\div \\dfrac{" + fmt(vv) + "}{" + fmt(rv) + "} = " + qv(ok, "kO") + "$"], chk: {form: "u66s2rm", p: {rv: rv, vv: vv, m: m}}};
  }
  throw new Error("u66s2rm：条件に合う数字が見つからない");
}
function tbU66s2_Qtot(r){
  var gcd = tbU66s2_gcd, ratio = tbU66s2_ratio, par = tbU66s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var rv = pick(r, [1,2,5,10,20,30,50]);
    var m = pick(r, [2,3,4,5,6,10,15,20]);
    var Rt = (m * rv);
    if (!(Rt <= 2000)) continue;
    var ok = (Rt);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s2_three4(ok, [{x: ((m - 1) * rv), why: "倍率器だけで止めた（計器の分を足していない）", w: 0, cut: 1}, {x: (rv), why: "計器だけで止めた（倍率器を足していない）", w: 1, cut: 1}, {x: (rv / m), why: "倍率で割った（直列の抵抗は足す）", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "kO", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s2tot", text: "内部抵抗 $" + fmt(rv) + "\\,\\mathrm{k\\Omega}$ の電圧計に倍率器をつなぎ、最大目盛の $" + fmt(m) + "$ 倍まで測れるようにしました。電圧計と倍率器を合わせた抵抗は何 kΩ ですか。", fig: {kind: "u66s2mu", L: tbU66s2_fig({"src":"{E}","v":"","rv":"{r}_v","rm":"{R}_m","rl":"負荷"}, [["rv", "{r}_v=" + fmt(rv) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["倍率器 $(" + fmt(m) + " - 1) \\times " + fmt(rv) + " = " + qv((m - 1) * rv, "kO") + "$", "直列なので足す　$" + fmt(rv) + " + " + fmt((m - 1) * rv) + " = " + qv(ok, "kO") + "$"], chk: {form: "u66s2tot", p: {rv: rv, m: m}}};
  }
  throw new Error("u66s2tot：条件に合う数字が見つからない");
}
function tbU66s2_Qcur(r){
  var gcd = tbU66s2_gcd, ratio = tbU66s2_ratio, par = tbU66s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var rv = pick(r, [1,2,5,10,20,30,50]);
    var m = pick(r, [2,3,4,5,6,10,15,20]);
    var vv = pick(r, [1,2,3,5,10,15,30]);
    var V = (vv * m);
    var I = (vv / rv);
    if (!(nice(I) && I >= 0.05 && V <= 1000)) continue;
    var ok = (I);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s2_three4(ok, [{x: (V / rv), why: "計器にも全体の電圧がかかるとした（倍率器の分を引いていない）", w: 0, cut: 1}, {x: (V / ((m - 1) * rv)), why: "倍率器の抵抗だけで割った", w: 1, cut: 1}, {x: (vv / (m * rv)), why: "計器の電圧を全体の抵抗で割った", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "mA", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s2cur", text: "最大目盛 $" + fmt(vv) + "\\,\\mathrm{V}$・内部抵抗 $" + fmt(rv) + "\\,\\mathrm{k\\Omega}$ の電圧計に倍率器をつなぎ、$" + fmt(V) + "\\,\\mathrm{V}$ まで測れるようにしました。$" + fmt(V) + "\\,\\mathrm{V}$ を測っている時、計器に流れる電流は何 mA ですか。", fig: {kind: "u66s2mu", L: tbU66s2_fig({"src":"{E}","v":"","rv":"{r}_v","rm":"{R}_m","rl":"負荷"}, [["rv", "{r}_v=" + fmt(rv) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["最大目盛のとき、計器には $" + fmt(vv) + "\\,\\mathrm{V}$ がかかる", "$\\dfrac{" + fmt(vv) + "}{" + fmt(rv) + "} = " + qv(ok, "mA") + "$（倍率器にも同じ電流）"], chk: {form: "u66s2cur", p: {rv: rv, m: m, vv: vv}}};
  }
  throw new Error("u66s2cur：条件に合う数字が見つからない");
}
function tbU66s2_Qinv(r){
  var gcd = tbU66s2_gcd, ratio = tbU66s2_ratio, par = tbU66s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var rv = pick(r, [1,2,5,10,20,30,50]);
    var m = pick(r, [2,3,4,5,6,10,15,20]);
    var vv = pick(r, [1,2,3,5,10,15,30]);
    var Rm = ((m - 1) * rv);
    var V = (vv * m);
    if (!(V <= 1000 && Rm <= 2000)) continue;
    var ok = (V);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s2_three4(ok, [{x: (vv), why: "計器の最大目盛のままにした（倍率器の分を足していない）", w: 0, cut: 1}, {x: (vv * (m - 1)), why: "倍率器の電圧だけで止めた（計器の分を足していない）", w: 1, cut: 1}, {x: (vv * rv / Rm), why: "比を逆にした", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s2inv", text: "最大目盛 $" + fmt(vv) + "\\,\\mathrm{V}$・内部抵抗 $" + fmt(rv) + "\\,\\mathrm{k\\Omega}$ の電圧計に、$" + fmt(Rm) + "\\,\\mathrm{k\\Omega}$ の倍率器を直列につなぎました。何 V まで測れますか。", fig: {kind: "u66s2mu", L: tbU66s2_fig({"src":"{E}","v":"","rv":"{r}_v","rm":"{R}_m","rl":"負荷"}, [["rv", "{r}_v=" + fmt(rv) + " kΩ"], ["rm", "{R}_m=" + fmt(Rm) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["直列なので電圧は抵抗の比　倍率器には計器の $\\dfrac{" + fmt(Rm) + "}{" + fmt(rv) + "} = " + fmt(m - 1) + "$ 倍がかかる", "$" + fmt(vv) + " + " + fmt(vv) + " \\times " + fmt(m - 1) + " = " + qv(ok, "V") + "$"], chk: {form: "u66s2inv", p: {rv: rv, m: m, vv: vv}}};
  }
  throw new Error("u66s2inv：条件に合う数字が見つからない");
}
// 66-3 内部抵抗のある計器を並べる の練習（※ textbook/gen/make_section.py が textbook/gen/data/u66_s3.py から作った。手で直さない（データを直して作り直す）。）
function tbU66s3_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU66s3_ratio(a){ var g = a.reduce(function(x, y){ return tbU66s3_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU66s3_par(a, b){ return a * b / (a + b); }
function tbU66s3_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU66s3_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU66s3_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU66s3_Qpar(r){
  var gcd = tbU66s3_gcd, ratio = tbU66s3_ratio, par = tbU66s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I1 = pick(r, [1,2,3,4,5,6,10,15,20]);
    var I2 = pick(r, [1,2,3,4,5,6,10,15,20]);
    var r1 = pick(r, [2,4,5,8,10,16,20,25,40,50]);
    var r2 = pick(r, [2,4,5,8,10,16,20,25,40,50]);
    var Im = (Math.min(I1 * (1 + r1 / r2), I2 * (1 + r2 / r1)));
    if (!(nice(Im) && I1 < I2 && r1 != r2)) continue;
    var ok = (Im);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s3_three4(ok, [{x: (I1 + I2), why: "2台とも最大目盛まで振れるとして足した（電流は内部抵抗の逆比に分かれる）", w: 0, cut: 0}, {x: (Math.max(I1 * (1 + r1 / r2), I2 * (1 + r2 / r1))), why: "片方を最大にした時、もう片方が最大目盛を超えるのを確かめていない", w: 1, cut: 1}, {x: (I2), why: "大きい方の計器だけの最大目盛にした（もう片方の電流を足していない）", w: 2, cut: 1}, {x: (Math.min(I1 * (1 + r2 / r1), I2 * (1 + r1 / r2))), why: "電流を内部抵抗の比にした（並列は逆比）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s3par", text: "図のように、最大目盛 $" + qv(I1, "A") + "$・内部抵抗 $" + fmt(r1) + "\\,\\mathrm{m\\Omega}$ の電流計 $A_1$ と、最大目盛 $" + qv(I2, "A") + "$・内部抵抗 $" + fmt(r2) + "\\,\\mathrm{m\\Omega}$ の電流計 $A_2$ を並列にします。2台とも最大目盛を超えずに測れる電流の最大は何 A ですか。", fig: {kind: "u66s3paq", L: tbU66s3_fig({"src":"{E}","a1":"","a2":"","r1":"{r}_1","r2":"{r}_2","rl":"負荷","i":"{I}","i1":"{I}_1","i2":"{I}_2"}, [["r1", "{r}_1=" + fmt(r1) + " mΩ"], ["r2", "{r}_2=" + fmt(r2) + " mΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["両端の電圧の最大　$A_1$：$" + fmt(I1) + " \\times " + fmt(r1) + " = " + fmt(I1 * r1) + "\\,\\mathrm{mV}$、$A_2$：$" + fmt(I2) + " \\times " + fmt(r2) + " = " + fmt(I2 * r2) + "\\,\\mathrm{mV}$", "小さい方 $" + fmt(Math.min(I1 * r1, I2 * r2)) + "\\,\\mathrm{mV}$ で、2台の電流を足す　$" + qv(ok, "A") + "$"], chk: {form: "u66s3par", p: {I1: I1, I2: I2, r1: r1, r2: r2}}};
  }
  throw new Error("u66s3par：条件に合う数字が見つからない");
}
function tbU66s3_Qser(r){
  var gcd = tbU66s3_gcd, ratio = tbU66s3_ratio, par = tbU66s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V1 = pick(r, [5,10,15,20,30,50,100,150]);
    var V2 = pick(r, [5,10,15,20,30,50,100,150]);
    var q1 = pick(r, [5,10,15,20,30,40,50,100]);
    var q2 = pick(r, [5,10,15,20,30,40,50,100]);
    var Vm = (Math.min(V1 * (1 + q2 / q1), V2 * (1 + q1 / q2)));
    if (!(nice(Vm) && V1 < V2 && q1 != q2)) continue;
    var ok = (Vm);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s3_three4(ok, [{x: (V1 + V2), why: "2台とも最大目盛までかかるとして足した（電圧は内部抵抗の比に分かれる）", w: 0, cut: 0}, {x: (Math.max(V1 * (1 + q2 / q1), V2 * (1 + q1 / q2))), why: "片方を最大にした時、もう片方が最大目盛を超えるのを確かめていない", w: 1, cut: 1}, {x: (V2), why: "大きい方の計器だけの最大目盛にした（もう片方の電圧を足していない）", w: 2, cut: 1}, {x: (Math.min(V1 * (1 + q1 / q2), V2 * (1 + q2 / q1))), why: "電圧を内部抵抗の逆比にした（直列は比）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s3ser", text: "図のように、最大目盛 $" + qv(V1, "V") + "$・内部抵抗 $" + fmt(q1) + "\\,\\mathrm{k\\Omega}$ の電圧計 $V_1$ と、最大目盛 $" + qv(V2, "V") + "$・内部抵抗 $" + fmt(q2) + "\\,\\mathrm{k\\Omega}$ の電圧計 $V_2$ を直列にします。2台とも最大目盛を超えずに測れる電圧の最大は何 V ですか。", fig: {kind: "u66s3vs", L: tbU66s3_fig({"src":"{E}","a1":"","a2":"","r1":"{r}_1","r2":"{r}_2","rl":"負荷","i":"{I}","i1":"{I}_1","i2":"{I}_2"}, [["v1", ""], ["v2", ""], ["q1", "{r}_1=" + fmt(q1) + " kΩ"], ["q2", "{r}_2=" + fmt(q2) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["流せる電流の最大　$V_1$：$\\dfrac{" + fmt(V1) + "}{" + fmt(q1) + "}\\,\\mathrm{mA}$、$V_2$：$\\dfrac{" + fmt(V2) + "}{" + fmt(q2) + "}\\,\\mathrm{mA}$", "小さい方の電流で、2台の電圧を足す　$" + qv(ok, "V") + "$"], chk: {form: "u66s3ser", p: {V1: V1, V2: V2, q1: q1, q2: q2}}};
  }
  throw new Error("u66s3ser：条件に合う数字が見つからない");
}
function tbU66s3_Qread(r){
  var gcd = tbU66s3_gcd, ratio = tbU66s3_ratio, par = tbU66s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I = pick(r, [2,3,4,5,6,8,10,12,15,20]);
    var r1 = pick(r, [2,4,5,8,10,16,20,25,40,50]);
    var r2 = pick(r, [2,4,5,8,10,16,20,25,40,50]);
    var I1 = (I * r2 / (r1 + r2));
    if (!(nice(I1) && r1 != r2)) continue;
    var ok = (I1);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s3_three4(ok, [{x: (I * r1 / (r1 + r2)), why: "電流を内部抵抗の比にした（並列は逆比）", w: 0, cut: 0}, {x: (I), why: "全体の電流のままにした（2台に分かれる）", w: 1, cut: 1}, {x: (I * r1 * r2 / (r1 + r2)), why: "両端の電圧（mV）で止めた（$r_1$ で割っていない）", w: 2, cut: 1}, {x: (I / 2), why: "等しく分けた（内部抵抗が違う）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s3read", text: "図のように、内部抵抗 $" + fmt(r1) + "\\,\\mathrm{m\\Omega}$ の電流計 $A_1$ と、内部抵抗 $" + fmt(r2) + "\\,\\mathrm{m\\Omega}$ の電流計 $A_2$ を並列にし、全体に $" + qv(I, "A") + "$ を流しました。$A_1$ の指示は何 A ですか。", fig: {kind: "u66s3paq", L: tbU66s3_fig({"src":"{E}","a1":"","a2":"","r1":"{r}_1","r2":"{r}_2","rl":"負荷","i":"{I}","i1":"{I}_1","i2":"{I}_2"}, [["r1", "{r}_1=" + fmt(r1) + " mΩ"], ["r2", "{r}_2=" + fmt(r2) + " mΩ"], ["i", "{I}=" + fmt(I) + " A"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["並列の合成抵抗 $\\dfrac{" + fmt(r1) + " \\times " + fmt(r2) + "}{" + fmt(r1) + " + " + fmt(r2) + "}\\,\\mathrm{m\\Omega}$ で、両端の電圧を出す", "その電圧を $" + fmt(r1) + "\\,\\mathrm{m\\Omega}$ で割る　$I_1 = " + qv(ok, "A") + "$"], chk: {form: "u66s3read", p: {I: I, r1: r1, r2: r2}}};
  }
  throw new Error("u66s3read：条件に合う数字が見つからない");
}
function tbU66s3_Qinv(r){
  var gcd = tbU66s3_gcd, ratio = tbU66s3_ratio, par = tbU66s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var x1 = pick(r, [1,2,3,4,5,6,8]);
    var x2 = pick(r, [1,2,3,4,5,6,8]);
    var r1 = pick(r, [2,4,5,8,10,16,20,25,40,50]);
    var r2 = (r1 * x1 / x2);
    if (!(nice(r2) && x1 != x2 && r2 >= 1)) continue;
    var ok = (r2);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s3_three4(ok, [{x: (r1 * x2 / x1), why: "電流と内部抵抗を同じ比にした（並列は逆比）", w: 0, cut: 0}, {x: (r1), why: "指示の比を使っていない", w: 1, cut: 1}, {x: (x1 / x2), why: "比だけで止めた（$r_1$ を掛けていない）", w: 2, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s3inv", text: "図のように、内部抵抗 $" + fmt(r1) + "\\,\\mathrm{m\\Omega}$ の電流計 $A_1$ と、内部抵抗のわからない電流計 $A_2$ を並列にして電流を流すと、$A_1$ は $" + qv(x1, "A") + "$、$A_2$ は $" + qv(x2, "A") + "$ を示しました。$A_2$ の内部抵抗は何 mΩ ですか。", fig: {kind: "u66s3paq", L: tbU66s3_fig({"src":"{E}","a1":"","a2":"","r1":"{r}_1","r2":"{r}_2","rl":"負荷","i":"{I}","i1":"{I}_1","i2":"{I}_2"}, [["r1", "{r}_1=" + fmt(r1) + " mΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["並列なので両端の電圧が同じ　$" + fmt(x1) + " \\times " + fmt(r1) + " = " + fmt(x2) + " \\times r_2$", "$r_2 = \\dfrac{" + fmt(x1 * r1) + "}{" + fmt(x2) + "} = " + fmt(ok) + "\\,\\mathrm{m\\Omega}$"], chk: {form: "u66s3inv", p: {x1: x1, x2: x2, r1: r1}}};
  }
  throw new Error("u66s3inv：条件に合う数字が見つからない");
}
// 66-4 すべり抵抗器のブリッジ の練習（※ textbook/gen/make_section.py が textbook/gen/data/u66_s4.py から作った。手で直さない（データを直して作り直す）。）
function tbU66s4_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU66s4_ratio(a){ var g = a.reduce(function(x, y){ return tbU66s4_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU66s4_par(a, b){ return a * b / (a + b); }
function tbU66s4_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU66s4_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU66s4_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU66s4_Qrx(r){
  var gcd = tbU66s4_gcd, ratio = tbU66s4_ratio, par = tbU66s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R1 = pick(r, [1,2,3,4,5,6,8,10]);
    var R2 = pick(r, [1,2,3,4,5,6,8,10]);
    var R4 = pick(r, [1,2,3,4,5,6,8,10]);
    var ac = pick(r, [1,2,3,4,5,6,8,10]);
    var bc = pick(r, [1,2,3,4,5,6,8,10]);
    var Rx = (R2 * (R4 + ac) / R1 - bc);
    if (!(nice(Rx) && Rx >= 0.5 && Rx <= 20)) continue;
    var ok = (Rx);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s4_three4(ok, [{x: (R2 * R4 / R1), why: "すべり抵抗器を辺に足していない（$R_1 R_x = R_2 R_4$ にした）", w: 0, cut: 1}, {x: (R2 * (R4 + ac) / R1), why: "$R_x + R_{bc}$ で止めた（$R_{bc}$ を引いていない）", w: 1, cut: 1}, {x: (R2 * (R4 + ac) / R1 + bc), why: "$R_{bc}$ を引かずに足した", w: 2, cut: 0}, {x: (R1 * (R4 + ac) / R2 - bc), why: "向かい合う辺でなく、同じ側の辺を掛けた", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "kO", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s4rx", text: "図のブリッジで、$R_1 = " + qv(R1, "kO") + "$、$R_2 = " + qv(R2, "kO") + "$、$R_4 = " + qv(R4, "kO") + "$ です。すべり抵抗器の接点 c を $R_{ac} = " + qv(ac, "kO") + "$、$R_{bc} = " + qv(bc, "kO") + "$ の所にした時、検流計が 0 になりました。$R_x$ は何 kΩ ですか。", fig: {kind: "u66s4br", L: tbU66s4_fig({"src":"{E}","g":"","r1":"{R}_1","r2":"{R}_2","r4":"{R}_4","rx":"{R}_x","rac":"{R}_ac","rbc":"{R}_bc"}, [["r1", "{R}_1=" + fmt(R1) + " kΩ"], ["r2", "{R}_2=" + fmt(R2) + " kΩ"], ["r4", "{R}_4=" + fmt(R4) + " kΩ"], ["rac", "{R}_ac=" + fmt(ac) + " kΩ"], ["rbc", "{R}_bc=" + fmt(bc) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["辺に足す　$R_4 + R_{ac} = " + qv(R4 + ac, "kO") + "$", "$" + fmt(R1) + " (R_x + " + fmt(bc) + ") = " + fmt(R2) + " \\times " + fmt(R4 + ac) + "$　$R_x = " + qv(ok, "kO") + "$"], chk: {form: "u66s4rx", p: {R1: R1, R2: R2, R4: R4, ac: ac, bc: bc}}};
  }
  throw new Error("u66s4rx：条件に合う数字が見つからない");
}
function tbU66s4_Qsplit(r){
  var gcd = tbU66s4_gcd, ratio = tbU66s4_ratio, par = tbU66s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R1 = pick(r, [1,2,3,4,5,6,8,10]);
    var R2 = pick(r, [1,2,3,4,5,6,8,10]);
    var R4 = pick(r, [1,2,3,4,5,6,8,10]);
    var Rx = pick(r, [1,2,3,4,5,6,8,10]);
    var Rs = pick(r, [2,4,5,6,8,10,12]);
    var ac = ((R1 * (Rx + Rs) - R2 * R4) / (R1 + R2));
    if (!(nice(ac) && ac > 0 && ac < Rs)) continue;
    var ok = (ac);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s4_three4(ok, [{x: (Rs / 2), why: "接点を真ん中にした（平衡の条件を使っていない）", w: 0, cut: 1}, {x: (R1 * (Rx + Rs) / (R1 + R2)), why: "$R_2 R_4$ の分を引いていない", w: 1, cut: 1}, {x: ((R1 * (Rx + Rs) - R2 * R4) / R2), why: "$R_{ac}$ の項を片方の辺の分しか集めていない", w: 2, cut: 1}, {x: (Rs - (R1 * (Rx + Rs) - R2 * R4) / (R1 + R2)), why: "$R_{bc}$ を答えた（求めるのは $R_{ac}$）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "kO", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s4split", text: "図のブリッジで、$R_1 = " + qv(R1, "kO") + "$、$R_2 = " + qv(R2, "kO") + "$、$R_4 = " + qv(R4, "kO") + "$、$R_x = " + qv(Rx, "kO") + "$、すべり抵抗器の全体は $" + qv(Rs, "kO") + "$ です。検流計が 0 になる時、$R_{ac}$ は何 kΩ ですか。", fig: {kind: "u66s4br", L: tbU66s4_fig({"src":"{E}","g":"","r1":"{R}_1","r2":"{R}_2","r4":"{R}_4","rx":"{R}_x","rac":"{R}_ac","rbc":"{R}_bc"}, [["r1", "{R}_1=" + fmt(R1) + " kΩ"], ["r2", "{R}_2=" + fmt(R2) + " kΩ"], ["r4", "{R}_4=" + fmt(R4) + " kΩ"], ["rx", "{R}_x=" + fmt(Rx) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$R_{bc} = " + fmt(Rs) + " - R_{ac}$　平衡　$" + fmt(R1) + " (" + fmt(Rx) + " + " + fmt(Rs) + " - R_{ac}) = " + fmt(R2) + " (" + fmt(R4) + " + R_{ac})$", "$R_{ac}$ の項を集める　$" + fmt(R1 + R2) + " R_{ac} = " + fmt(R1 * (Rx + Rs) - R2 * R4) + "$　$R_{ac} = " + qv(ok, "kO") + "$"], chk: {form: "u66s4split", p: {R1: R1, R2: R2, R4: R4, Rx: Rx, Rs: Rs}}};
  }
  throw new Error("u66s4split：条件に合う数字が見つからない");
}
function tbU66s4_Qinv(r){
  var gcd = tbU66s4_gcd, ratio = tbU66s4_ratio, par = tbU66s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R2 = pick(r, [1,2,3,4,5,6,8,10]);
    var R4 = pick(r, [1,2,3,4,5,6,8,10]);
    var Rx = pick(r, [1,2,3,4,5,6,8,10]);
    var ac = pick(r, [1,2,3,4,5,6,8,10]);
    var bc = pick(r, [1,2,3,4,5,6,8,10]);
    var R1 = (R2 * (R4 + ac) / (Rx + bc));
    if (!(nice(R1) && R1 >= 0.5 && R1 <= 20)) continue;
    var ok = (R1);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s4_three4(ok, [{x: (R2 * R4 / Rx), why: "すべり抵抗器を辺に足していない", w: 0, cut: 1}, {x: (R2 * (R4 + ac) / Rx), why: "$R_x$ の辺に $R_{bc}$ を足していない", w: 1, cut: 1}, {x: (R2 * (Rx + bc) / (R4 + ac)), why: "比を逆にした", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "kO", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s4inv", text: "図のブリッジで、$R_2 = " + qv(R2, "kO") + "$、$R_4 = " + qv(R4, "kO") + "$、$R_x = " + qv(Rx, "kO") + "$、$R_{ac} = " + qv(ac, "kO") + "$、$R_{bc} = " + qv(bc, "kO") + "$ の時、検流計が 0 になりました。$R_1$ は何 kΩ ですか。", fig: {kind: "u66s4br", L: tbU66s4_fig({"src":"{E}","g":"","r1":"{R}_1","r2":"{R}_2","r4":"{R}_4","rx":"{R}_x","rac":"{R}_ac","rbc":"{R}_bc"}, [["r2", "{R}_2=" + fmt(R2) + " kΩ"], ["r4", "{R}_4=" + fmt(R4) + " kΩ"], ["rx", "{R}_x=" + fmt(Rx) + " kΩ"], ["rac", "{R}_ac=" + fmt(ac) + " kΩ"], ["rbc", "{R}_bc=" + fmt(bc) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["辺に足す　$R_4 + R_{ac} = " + qv(R4 + ac, "kO") + "$、$R_x + R_{bc} = " + qv(Rx + bc, "kO") + "$", "$R_1 \\times " + fmt(Rx + bc) + " = " + fmt(R2) + " \\times " + fmt(R4 + ac) + "$　$R_1 = " + qv(ok, "kO") + "$"], chk: {form: "u66s4inv", p: {R2: R2, R4: R4, Rx: Rx, ac: ac, bc: bc}}};
  }
  throw new Error("u66s4inv：条件に合う数字が見つからない");
}
// 66-5 電位差計（零位法） の練習（※ textbook/gen/make_section.py が textbook/gen/data/u66_s5.py から作った。手で直さない（データを直して作り直す）。）
function tbU66s5_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU66s5_ratio(a){ var g = a.reduce(function(x, y){ return tbU66s5_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU66s5_par(a, b){ return a * b / (a + b); }
function tbU66s5_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU66s5_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU66s5_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU66s5_Qemf(r){
  var gcd = tbU66s5_gcd, ratio = tbU66s5_ratio, par = tbU66s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I = pick(r, [10,20,25,50,100]);
    var R = pick(r, [10,20,40,50,100]);
    var L = pick(r, [10,20,40,50,100]);
    var x = pick(r, [4,5,8,10,12,15,20,25,30,40]);
    var E = (I / 1000 * R * x / L);
    if (!(nice(E) && x < L && R != L && E >= 0.05)) continue;
    var ok = (E);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s5_three4(ok, [{x: (I / 1000 * R), why: "すべり抵抗器の全体の電圧にした（長さの比で分けていない）", w: 0, cut: 1}, {x: (I / 1000 * x), why: "長さの cm をそのまま Ω にした（抵抗に直していない）", w: 1, cut: 1}, {x: (I / 1000 * R * (L - x) / L), why: "残りの側（c〜b）の電圧にした", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s5emf", text: "電位差計で、$" + fmt(L) + "\\,\\mathrm{cm}$・$" + fmt(R) + "\\,\\Omega$ のすべり抵抗器に $" + fmt(I) + "\\,\\mathrm{mA}$ を流します。接点 c を a から $" + fmt(x) + "\\,\\mathrm{cm}$ の所にした時、検流計が 0 になりました。電池の電圧 $E_x$ は何 V ですか。", fig: {kind: "u66s5pt", L: tbU66s5_fig({"src":"{E}_0","ra":"{R}_ac","rb":"{R}_cb","ex":"{E}_x","g":"","i":"{I}"}, [["i", "{I}=" + fmt(I) + " mA"], ["ra", "{R}_ac（" + fmt(x) + " cm）"], ["rb", "{R}_cb（" + fmt(L - x) + " cm）"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$R_{ac} = " + fmt(R) + " \\times \\dfrac{" + fmt(x) + "}{" + fmt(L) + "} = " + fmt(R * x / L) + "\\,\\Omega$", "$E_x = " + fmt(I) + " \\times 10^{-3} \\times " + fmt(R * x / L) + " = " + qv(ok, "V") + "$"], chk: {form: "u66s5emf", p: {I: I, R: R, L: L, x: x}}};
  }
  throw new Error("u66s5emf：条件に合う数字が見つからない");
}
function tbU66s5_Qwhat(r){
  var gcd = tbU66s5_gcd, ratio = tbU66s5_ratio, par = tbU66s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var s = pick(r, [0,1]);
    var _c = choices(r, [{t: "電位差計で電池の電圧を測る", v: "ok"}, {t: "可動コイル形の電流計で直流の電流を測る", v: "mc", why: "針の振れで読む＝偏位法"}, {t: "整流形の電圧計で交流の電圧を測る", v: "rect", why: "針の振れで読む＝偏位法"}, {t: "電流力計形の電力計で電力を測る", v: "dyn", why: "針の振れで読む＝偏位法"}]);
    return {form: "u66s5what", text: "次のうち、零位法で測るものはどれですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["零位法＝測る量と、大きさを変えられる量をつり合わせて（検流計を 0 にして）測る", "電位差計とブリッジが零位法。指示計器は偏位法"], chk: {form: "u66s5what", p: {s: s}}};
  }
  throw new Error("u66s5what：条件に合う数字が見つからない");
}
function tbU66s5_Qlen(r){
  var gcd = tbU66s5_gcd, ratio = tbU66s5_ratio, par = tbU66s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I = pick(r, [10,20,25,50,100]);
    var R = pick(r, [10,20,40,50,100]);
    var L = pick(r, [10,20,40,50,100]);
    var E = pick(r, [0.1,0.2,0.25,0.5,1,1.5,2]);
    var x = (E * 1000 * L / (I * R));
    if (!(nice(x) && x < L && x >= 1 && R != L)) continue;
    var ok = (x);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s5_three4(ok, [{x: (L - E * 1000 * L / (I * R)), why: "残りの側（c〜b）の長さにした", w: 0, cut: 0}, {x: (E * 1000 / I), why: "抵抗で止めた（長さに直していない）", w: 1, cut: 1}, {x: (E * 1000 * R / (I * L)), why: "長さと抵抗の比を逆にした", w: 2, cut: 0}, {x: (L * E * 1000 / I), why: "抵抗を長さに直す時、$\\dfrac{L}{R}$ でなく $L$ を掛けた", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s5len", text: "電位差計で、$" + fmt(L) + "\\,\\mathrm{cm}$・$" + fmt(R) + "\\,\\Omega$ のすべり抵抗器に $" + fmt(I) + "\\,\\mathrm{mA}$ を流します。電圧 $" + qv(E, "V") + "$ の電池を測る時、検流計が 0 になるのは、接点 c が a から何 cm の所ですか。", fig: {kind: "u66s5pt", L: tbU66s5_fig({"src":"{E}_0","ra":"{R}_ac","rb":"{R}_cb","ex":"{E}_x","g":"","i":"{I}"}, [["i", "{I}=" + fmt(I) + " mA"], ["ex", "{E}_x=" + fmt(E) + " V"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$R_{ac} = \\dfrac{" + fmt(E) + "}{" + fmt(I) + " \\times 10^{-3}} = " + fmt(E * 1000 / I) + "\\,\\Omega$", "長さに直す　$" + fmt(E * 1000 / I) + " \\times \\dfrac{" + fmt(L) + "}{" + fmt(R) + "} = " + fmt(ok) + "\\,\\mathrm{cm}$"], chk: {form: "u66s5len", p: {I: I, R: R, L: L, E: E}}};
  }
  throw new Error("u66s5len：条件に合う数字が見つからない");
}
function tbU66s5_Qinv(r){
  var gcd = tbU66s5_gcd, ratio = tbU66s5_ratio, par = tbU66s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [10,20,40,50,100]);
    var L = pick(r, [10,20,40,50,100]);
    var x = pick(r, [4,5,8,10,12,15,20,25,30,40]);
    var E = pick(r, [0.1,0.2,0.25,0.5,1,1.5,2]);
    var I = (E * L / (R * x) * 1000);
    if (!(nice(I) && x < L && I >= 5 && I <= 500 && R != L)) continue;
    var ok = (I);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s5_three4(ok, [{x: (E / R * 1000), why: "全体の抵抗で割った（a〜c の抵抗にしていない）", w: 0, cut: 1}, {x: (E / x * 1000), why: "長さの cm をそのまま Ω にした", w: 1, cut: 1}, {x: (E * L / (R * (L - x)) * 1000), why: "残りの側（c〜b）の抵抗で割った", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "mA", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s5inv", text: "電位差計で、$" + fmt(L) + "\\,\\mathrm{cm}$・$" + fmt(R) + "\\,\\Omega$ のすべり抵抗器に電流を流し、電圧 $" + qv(E, "V") + "$ の電池を測りました。接点 c が a から $" + fmt(x) + "\\,\\mathrm{cm}$ の所で検流計が 0 になりました。すべり抵抗器に流した電流は何 mA ですか。", fig: {kind: "u66s5pt", L: tbU66s5_fig({"src":"{E}_0","ra":"{R}_ac","rb":"{R}_cb","ex":"{E}_x","g":"","i":"{I}"}, [["ra", "{R}_ac（" + fmt(x) + " cm）"], ["rb", "{R}_cb（" + fmt(L - x) + " cm）"], ["ex", "{E}_x=" + fmt(E) + " V"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$R_{ac} = " + fmt(R) + " \\times \\dfrac{" + fmt(x) + "}{" + fmt(L) + "} = " + fmt(R * x / L) + "\\,\\Omega$", "$I = \\dfrac{" + fmt(E) + "}{" + fmt(R * x / L) + "} = " + qv(ok, "mA") + "$"], chk: {form: "u66s5inv", p: {R: R, L: L, x: x, E: E}}};
  }
  throw new Error("u66s5inv：条件に合う数字が見つからない");
}
// 66-6 誤差と誤差率・計器の階級 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u66_s6.py から作った。手で直さない（データを直して作り直す）。）
function tbU66s6_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU66s6_ratio(a){ var g = a.reduce(function(x, y){ return tbU66s6_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU66s6_par(a, b){ return a * b / (a + b); }
function tbU66s6_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU66s6_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU66s6_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU66s6_Qrate(r){
  var gcd = tbU66s6_gcd, ratio = tbU66s6_ratio, par = tbU66s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var T = pick(r, [20,25,40,50,80,100,125,200,250,400,500]);
    var d = pick(r, [0.5,1,2,2.5,4,5]);
    var M = (T + d);
    var p = (d / T * 100);
    if (!(nice(p) && p <= 10)) continue;
    var ok = (p);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s6_three4(ok, [{x: (d), why: "誤差で止めた（真の値で割っていない）", w: 0, cut: 1}, {x: (d / T), why: "100 を掛けていない（百分率にしていない）", w: 1, cut: 1}, {x: (d / (T + d) * 100), why: "測った値で割った（割るのは真の値）", w: 2, cut: 0}, {x: ((T + d) / T * 100), why: "誤差を出さず、測った値を真の値で割った", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s6rate", text: "真の値が $" + fmt(T) + "$ の量を測ると、$" + fmt(M) + "$ でした。誤差率は何 % ですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["誤差 $" + fmt(M) + " - " + fmt(T) + " = " + fmt(d) + "$", "$\\dfrac{" + fmt(d) + "}{" + fmt(T) + "} \\times 100 = " + fmt(ok) + "\\,\\%$"], chk: {form: "u66s6rate", p: {T: T, d: d}}};
  }
  throw new Error("u66s6rate：条件に合う数字が見つからない");
}
function tbU66s6_Qcls(r){
  var gcd = tbU66s6_gcd, ratio = tbU66s6_ratio, par = tbU66s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var Fs = pick(r, [10,30,50,100,150,200,300,600]);
    var k = pick(r, [0.5,1,1.5,2.5]);
    var q = pick(r, [0.5,0.6,0.7,0.8,0.9]);
    var e = (Fs * k / 100);
    var R0 = (Fs * q);
    if (!(nice(e) && nice(R0) && R0 * k / 100 != e)) continue;
    var ok = (e);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s6_three4(ok, [{x: (R0 * k / 100), why: "測った値に掛けた（階級は最大目盛に掛ける）", w: 0, cut: 0}, {x: (Fs * k), why: "100 で割っていない（% を数にしていない）", w: 1, cut: 1}, {x: (k), why: "階級の数のまま（最大目盛に掛けていない）", w: 2, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s6cls", text: "最大目盛 $" + qv(Fs, "V") + "$・$" + fmt(k) + "$ 級の電圧計で、$" + qv(R0, "V") + "$ を測りました。この電圧計で許される誤差の最大は何 V ですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["階級は、最大目盛の何 % まで誤差を許すか", "$" + fmt(Fs) + " \\times \\dfrac{" + fmt(k) + "}{100} = " + qv(ok, "V") + "$（測った値の $" + fmt(R0) + "$ には掛けない）"], chk: {form: "u66s6cls", p: {Fs: Fs, k: k, q: q}}};
  }
  throw new Error("u66s6cls：条件に合う数字が見つからない");
}
function tbU66s6_Qinv(r){
  var gcd = tbU66s6_gcd, ratio = tbU66s6_ratio, par = tbU66s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var T = pick(r, [20,25,40,50,80,100,125,200,250,400,500]);
    var p = pick(r, [1,2,2.5,4,5]);
    var M = (T * (1 + p / 100));
    if (!(nice(M))) continue;
    var ok = (T);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s6_three4(ok, [{x: (M * (1 - p / 100)), why: "測った値から、測った値の % を引いた（誤差率は真の値に対する %）", w: 0, cut: 0}, {x: (M - p), why: "% をそのまま引いた（真の値に掛けていない）", w: 1, cut: 1}, {x: (M), why: "測った値のままにした", w: 2, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s6inv", text: "ある量を測ると $" + fmt(M) + "$ で、誤差率は $+" + fmt(p) + "\\,\\%$ でした。真の値はいくらですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["測った値＝真の値 × $(1 + \\dfrac{" + fmt(p) + "}{100})$", "$T = \\dfrac{" + fmt(M) + "}{" + fmt(1 + p / 100) + "} = " + fmt(ok) + "$"], chk: {form: "u66s6inv", p: {T: T, p: p}}};
  }
  throw new Error("u66s6inv：条件に合う数字が見つからない");
}
// 66-7 計器の電力損失 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u66_s7.py から作った。手で直さない（データを直して作り直す）。）
function tbU66s7_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU66s7_ratio(a){ var g = a.reduce(function(x, y){ return tbU66s7_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU66s7_par(a, b){ return a * b / (a + b); }
function tbU66s7_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU66s7_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU66s7_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU66s7_Qamm(r){
  var gcd = tbU66s7_gcd, ratio = tbU66s7_ratio, par = tbU66s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I = pick(r, [0.5,1,2,3,4,5,10]);
    var ra = pick(r, [0.01,0.02,0.05,0.1,0.2,0.5,1,2]);
    var P = (I * I * ra);
    if (!(nice(P) && P >= 0.01 && I * ra != P)) continue;
    var ok = (P);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s7_three4(ok, [{x: (I * ra), why: "2乗にしていない（$I r_a$ は電圧）", w: 0, cut: 1}, {x: (I * I), why: "$I^2$ で止めた（内部抵抗を掛けていない）", w: 1, cut: 1}, {x: (I * I / ra), why: "$\\dfrac{V^2}{R}$ の形に電流を入れた", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s7amm", text: "内部抵抗 $" + fmt(ra) + "\\,\\Omega$ の電流計に $" + qv(I, "A") + "$ が流れています。電流計の電力損失は何 W ですか。", fig: {kind: "u66s7ls", L: tbU66s7_fig({"src":"{E}","a":"","v":"","ra":"{r}_a","rv":"{r}_v","rl":"負荷","i":"{I}"}, [["ra", "{r}_a=" + fmt(ra) + " Ω"], ["i", "{I}=" + fmt(I) + " A"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["電流がわかっているので $P = I^2 r_a$", "$" + fmt(I) + "^2 \\times " + fmt(ra) + " = " + qv(ok, "W") + "$"], chk: {form: "u66s7amm", p: {I: I, ra: ra}}};
  }
  throw new Error("u66s7amm：条件に合う数字が見つからない");
}
function tbU66s7_Qvol(r){
  var gcd = tbU66s7_gcd, ratio = tbU66s7_ratio, par = tbU66s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [50,100,150,200,300,600]);
    var rv = pick(r, [10,20,25,50,100,150,200]);
    var P = (V * V / (rv * 1000));
    if (!(nice(P) && P >= 0.05)) continue;
    var ok = (P);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s7_three4(ok, [{x: (V / rv), why: "2乗にしていない（$\\dfrac{V}{r_v}$ は電流 mA）", w: 0, cut: 1}, {x: (V * V / rv), why: "kΩ を Ω に直していない", w: 1, cut: 1}, {x: (V * V * rv / 1000), why: "$I^2 R$ の形に電圧を入れた", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s7vol", text: "内部抵抗 $" + fmt(rv) + "\\,\\mathrm{k\\Omega}$ の電圧計に $" + qv(V, "V") + "$ がかかっています。電圧計の電力損失は何 W ですか。", fig: {kind: "u66s7ls", L: tbU66s7_fig({"src":"{E}","a":"","v":"","ra":"{r}_a","rv":"{r}_v","rl":"負荷","i":"{I}"}, [["rv", "{r}_v=" + fmt(rv) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["電圧がわかっているので $P = \\dfrac{V^2}{r_v}$", "$\\dfrac{" + fmt(V) + "^2}{" + fmt(rv) + " \\times 10^{3}} = " + qv(ok, "W") + "$"], chk: {form: "u66s7vol", p: {V: V, rv: rv}}};
  }
  throw new Error("u66s7vol：条件に合う数字が見つからない");
}
function tbU66s7_Qtot(r){
  var gcd = tbU66s7_gcd, ratio = tbU66s7_ratio, par = tbU66s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I = pick(r, [1,2,4,5,10]);
    var ra = pick(r, [0.01,0.02,0.05,0.1,0.2]);
    var V = pick(r, [100,200,300]);
    var rv = pick(r, [10,20,50,100]);
    var Pa = (I * I * ra);
    var Pv = (V * V / (rv * 1000));
    var P = (I * I * ra + V * V / (rv * 1000));
    if (!(nice(Pa) && nice(Pv) && Pa >= 0.05 && Pv >= 0.05 && Pa != Pv)) continue;
    var ok = (P);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s7_three4(ok, [{x: (Pa), why: "電流計の分だけ（電圧計の分を足していない）", w: 0, cut: 1}, {x: (Pv), why: "電圧計の分だけ（電流計の分を足していない）", w: 1, cut: 1}, {x: (I * I / ra + V * V * rv / 1000), why: "2つの式を取り違えた", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s7tot", text: "図で、内部抵抗 $" + fmt(ra) + "\\,\\Omega$ の電流計に $" + qv(I, "A") + "$ が流れ、内部抵抗 $" + fmt(rv) + "\\,\\mathrm{k\\Omega}$ の電圧計に $" + qv(V, "V") + "$ がかかっています。2つの計器の電力損失の和は何 W ですか。", fig: {kind: "u66s7ls", L: tbU66s7_fig({"src":"{E}","a":"","v":"","ra":"{r}_a","rv":"{r}_v","rl":"負荷","i":"{I}"}, [["ra", "{r}_a=" + fmt(ra) + " Ω"], ["i", "{I}=" + fmt(I) + " A"], ["rv", "{r}_v=" + fmt(rv) + " kΩ"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["電流計 $" + fmt(I) + "^2 \\times " + fmt(ra) + " = " + qv(Pa, "W") + "$　電圧計 $\\dfrac{" + fmt(V) + "^2}{" + fmt(rv) + " \\times 10^{3}} = " + qv(Pv, "W") + "$", "足す　$" + qv(ok, "W") + "$"], chk: {form: "u66s7tot", p: {I: I, ra: ra, V: V, rv: rv}}};
  }
  throw new Error("u66s7tot：条件に合う数字が見つからない");
}
function tbU66s7_Qinv(r){
  var gcd = tbU66s7_gcd, ratio = tbU66s7_ratio, par = tbU66s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I = pick(r, [0.5,1,2,4,5,10]);
    var P = pick(r, [0.1,0.2,0.5,1,2,4,5]);
    var ra = (P / (I * I));
    if (!(nice(ra) && ra >= 0.01 && ra <= 10 && I != 1)) continue;
    var ok = (ra);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s7_three4(ok, [{x: (P / I), why: "1 回だけ割った（$I^2$ で割る）", w: 0, cut: 1}, {x: (P * I * I), why: "割らずに掛けた", w: 1, cut: 0}, {x: (I * I / P), why: "割る順が逆", w: 2, cut: 0}, {x: (P), why: "電力のままにした", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s7inv", text: "ある電流計に $" + qv(I, "A") + "$ を流すと、電流計の電力損失は $" + qv(P, "W") + "$ でした。電流計の内部抵抗は何 Ω ですか。", fig: {kind: "u66s7ls", L: tbU66s7_fig({"src":"{E}","a":"","v":"","ra":"{r}_a","rv":"{r}_v","rl":"負荷","i":"{I}"}, [["i", "{I}=" + fmt(I) + " A"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$P = I^2 r_a$ なので $r_a = \\dfrac{P}{I^2}$", "$\\dfrac{" + fmt(P) + "}{" + fmt(I) + "^2} = " + qv(ok, "O") + "$"], chk: {form: "u66s7inv", p: {I: I, P: P}}};
  }
  throw new Error("u66s7inv：条件に合う数字が見つからない");
}
// 66-8 整流形の指示（面積から平均値） の練習（※ textbook/gen/make_section.py が textbook/gen/data/u66_s8.py から作った。手で直さない（データを直して作り直す）。）
function tbU66s8_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU66s8_ratio(a){ var g = a.reduce(function(x, y){ return tbU66s8_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU66s8_par(a, b){ return a * b / (a + b); }
function tbU66s8_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU66s8_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU66s8_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU66s8_Qrd(r){
  var gcd = tbU66s8_gcd, ratio = tbU66s8_ratio, par = tbU66s8_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var E = pick(r, [4,8,12,20,40,100,200]);
    var ok = (1.11 * E / 4);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s8_three4(ok, [{x: (E / 4), why: "平均値で止めた（1.11 倍していない）", w: 0, cut: 1}, {x: (1.11 * E), why: "面積を周期で割っていない（高さを 1.11 倍した）", w: 1, cut: 1}, {x: (E / 2), why: "実効値を出した。整流形は平均値を 1.11 倍した値を示す", w: 2, cut: 0}, {x: (1.11 * E / 2), why: "周期の半分とした（4 分の 1）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s8rd", text: "図のように、周期の 4 分の 1 は $" + qv(E, "V") + "$、残りは $0\\,\\mathrm{V}$ の波形を、整流形の電圧計で測りました。目盛は正弦波の実効値になるように作られています。電圧計の指示は何 V ですか。", fig: {kind: "u66s8pq", L: tbU66s8_fig({"ax":"{t}","ay":"{v}［V］","w1":"{v}","t1":"{T}/4","t2":"{T}"}, [["y1", qf(E, "V")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["平均値は面積 ÷ 周期　$\\dfrac{" + fmt(E) + "}{4} = " + qv(E / 4, "V") + "$", "$1.11 \\times " + fmt(E / 4) + " = " + qv(ok, "V") + "$"], chk: {form: "u66s8rd", p: {E: E}}};
  }
  throw new Error("u66s8rd：条件に合う数字が見つからない");
}
function tbU66s8_Qgen(r){
  var gcd = tbU66s8_gcd, ratio = tbU66s8_ratio, par = tbU66s8_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var n = pick(r, [2,3,4,5,8,10]);
    var E = pick(r, [10,20,30,40,60,100,120,200]);
    var A = (E / n);
    if (!(nice(A) && nice(1.11 * A))) continue;
    var ok = (1.11 * A);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s8_three4(ok, [{x: (A), why: "平均値で止めた（1.11 倍していない）", w: 0, cut: 1}, {x: (1.11 * E), why: "面積を周期で割っていない", w: 1, cut: 1}, {x: (1.11 * E * (n - 1) / n), why: "0 の部分の割合を使った", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s8gen", text: "周期の $\\dfrac{1}{" + fmt(n) + "}$ は $" + qv(E, "V") + "$、残りは $0\\,\\mathrm{V}$ の波形を、整流形の電圧計で測りました。目盛は正弦波の実効値になるように作られています。電圧計の指示は何 V ですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["平均値は面積 ÷ 周期　$" + fmt(E) + " \\times \\dfrac{1}{" + fmt(n) + "} = " + qv(A, "V") + "$", "$1.11 \\times " + fmt(A) + " = " + qv(ok, "V") + "$"], chk: {form: "u66s8gen", p: {n: n, E: E}}};
  }
  throw new Error("u66s8gen：条件に合う数字が見つからない");
}
function tbU66s8_Qinv(r){
  var gcd = tbU66s8_gcd, ratio = tbU66s8_ratio, par = tbU66s8_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var E = pick(r, [4,8,12,20,40,100,200]);
    var X = (1.11 * E / 4);
    if (!(nice(X))) continue;
    var ok = (E);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s8_three4(ok, [{x: (X / 1.11), why: "平均値で止めた（4 倍して高さに戻していない）", w: 0, cut: 1}, {x: (4 * X), why: "1.11 で割っていない", w: 1, cut: 1}, {x: (4 * X * 1.11), why: "1.11 で割らずに掛けた", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s8inv", text: "図のように、周期の 4 分の 1 は高さ $E$、残りは $0\\,\\mathrm{V}$ の波形を、整流形の電圧計で測ると、指示は $" + qv(X, "V") + "$ でした。目盛は正弦波の実効値になるように作られています。高さ $E$ は何 V ですか。", fig: {kind: "u66s8pq", L: tbU66s8_fig({"ax":"{t}","ay":"{v}［V］","w1":"{v}","t1":"{T}/4","t2":"{T}"}, [["y1", "{E}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["平均値は $\\dfrac{" + fmt(X) + "}{1.11} = " + qv(E / 4, "V") + "$", "平均値は $\\dfrac{E}{4}$ なので　$E = 4 \\times " + fmt(E / 4) + " = " + qv(ok, "V") + "$"], chk: {form: "u66s8inv", p: {E: E}}};
  }
  throw new Error("u66s8inv：条件に合う数字が見つからない");
}
// 66-9 オシロスコープの読み の練習（※ textbook/gen/make_section.py が textbook/gen/data/u66_s9.py から作った。手で直さない（データを直して作り直す）。）
function tbU66s9_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU66s9_ratio(a){ var g = a.reduce(function(x, y){ return tbU66s9_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU66s9_par(a, b){ return a * b / (a + b); }
function tbU66s9_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU66s9_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU66s9_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU66s9_Qvm(r){
  var gcd = tbU66s9_gcd, ratio = tbU66s9_ratio, par = tbU66s9_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var s = pick(r, [0.5,1,2,5,10,20,50]);
    var ok = (4 * s);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s9_three4(ok, [{x: (8 * s), why: "山から谷まで（8 目盛）を読んだ", w: 0, cut: 0}, {x: (s), why: "目盛の数を掛けていない", w: 1, cut: 1}, {x: (5 * s), why: "横の目盛（1周期の 5 目盛）を読んだ", w: 2, cut: 0}, {x: (4 * s / 2), why: "山の高さを半分にした（真ん中の線から山までで 4 目盛）", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s9vm", text: "図のオシロスコープの画面で、垂直感度は 1 目盛 $" + qv(s, "V") + "$ です。正弦波の最大値は何 V ですか。", fig: {kind: "u66s9os", L: tbU66s9_fig({"sv":"縦 1 目盛＝?","sh":"横 1 目盛＝?","w1":"","w2":""}, [["sv", "縦 1 目盛＝" + qf(s, "V")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["真ん中の線から山までは 4 目盛", "$4 \\times " + fmt(s) + " = " + qv(ok, "V") + "$"], chk: {form: "u66s9vm", p: {s: s}}};
  }
  throw new Error("u66s9vm：条件に合う数字が見つからない");
}
function tbU66s9_Qfr(r){
  var gcd = tbU66s9_gcd, ratio = tbU66s9_ratio, par = tbU66s9_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var t = pick(r, [0.1,0.2,0.5,1,2,4,5,10,20]);
    var f = (1000 / (5 * t));
    if (!(nice(f))) continue;
    var ok = (f);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s9_three4(ok, [{x: (1000 / t), why: "1 目盛の時間で逆数にした（1周期は 5 目盛）", w: 0, cut: 1}, {x: (1 / (5 * t)), why: "ms を s に直していない", w: 1, cut: 0}, {x: (5 * t), why: "周期で止めた（逆数にしていない）", w: 2, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s9fr", text: "図のオシロスコープの画面で、掃引時間は 1 目盛 $" + fmt(t) + "\\,\\mathrm{ms}$ です。正弦波の周波数は何 Hz ですか。", fig: {kind: "u66s9os", L: tbU66s9_fig({"sv":"縦 1 目盛＝?","sh":"横 1 目盛＝?","w1":"","w2":""}, [["sh", "横 1 目盛＝" + fmt(t) + " ms"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["1周期は 5 目盛　$T = 5 \\times " + fmt(t) + " = " + fmt(5 * t) + "\\,\\mathrm{ms}$", "$f = \\dfrac{1}{" + fmt(5 * t) + " \\times 10^{-3}} = " + fmt(ok) + "\\,\\mathrm{Hz}$"], chk: {form: "u66s9fr", p: {t: t}}};
  }
  throw new Error("u66s9fr：条件に合う数字が見つからない");
}
function tbU66s9_Qph(r){
  var gcd = tbU66s9_gcd, ratio = tbU66s9_ratio, par = tbU66s9_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var P = pick(r, [4,5,6,8,10,12]);
    var d = pick(r, [1,2,3]);
    var a = (d / P * 360);
    if (!(nice(a) && d < P / 2)) continue;
    var ok = (a);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s9_three4(ok, [{x: (d * 360), why: "1周期の目盛の数で割っていない", w: 0, cut: 1}, {x: (d / P), why: "360° を掛けていない（1周期に対する割合で止めた）", w: 1, cut: 1}, {x: (P / d * 360), why: "割る順が逆", w: 2, cut: 0}, {x: (d / P * 180), why: "1周期を 180° とした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s9ph", text: "オシロスコープの画面に、同じ周期の正弦波が2つ出ています。1周期は $" + fmt(P) + "$ 目盛で、2つの波は横に $" + fmt(d) + "$ 目盛ずれています。2つの波の位相差は何度ですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["1周期（$" + fmt(P) + "$ 目盛）が 360°", "$\\dfrac{" + fmt(d) + "}{" + fmt(P) + "} \\times 360 = " + fmt(ok) + "°$"], chk: {form: "u66s9ph", p: {P: P, d: d}}};
  }
  throw new Error("u66s9ph：条件に合う数字が見つからない");
}
function tbU66s9_Qinv(r){
  var gcd = tbU66s9_gcd, ratio = tbU66s9_ratio, par = tbU66s9_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var s = pick(r, [0.5,1,2,5,10,20,50]);
    var Vm = (4 * s);
    var ok = (s);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s9_three4(ok, [{x: (Vm), why: "目盛の数で割っていない", w: 0, cut: 1}, {x: (Vm / 8), why: "山から谷までの 8 目盛で割った", w: 1, cut: 0}, {x: (Vm * 4), why: "目盛の数で割らずに掛けた", w: 2, cut: 0}, {x: (Vm / 2), why: "山の高さを 2 目盛とした（真ん中の線から 4 目盛）", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s9inv", text: "図のオシロスコープの画面の正弦波は、最大値が $" + qv(Vm, "V") + "$ です。垂直感度は、1 目盛あたり何 V ですか。", fig: {kind: "u66s9os", L: tbU66s9_fig({"sv":"縦 1 目盛＝?","sh":"横 1 目盛＝?","w1":"","w2":""}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["真ん中の線から山までは 4 目盛", "$\\dfrac{" + fmt(Vm) + "}{4} = " + qv(ok, "V") + "$"], chk: {form: "u66s9inv", p: {s: s}}};
  }
  throw new Error("u66s9inv：条件に合う数字が見つからない");
}
// 66-10 二電力計法 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u66_s10.py から作った。手で直さない（データを直して作り直す）。）
function tbU66s10_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU66s10_ratio(a){ var g = a.reduce(function(x, y){ return tbU66s10_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU66s10_par(a, b){ return a * b / (a + b); }
function tbU66s10_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU66s10_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU66s10_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU66s10_Qsum(r){
  var gcd = tbU66s10_gcd, ratio = tbU66s10_ratio, par = tbU66s10_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var W1 = pick(r, [100,150,200,250,300,400,500,600,800,1000,1200,1500]);
    var W2 = pick(r, [100,150,200,250,300,400,500,600,800,1000,1200,1500]);
    if (!(W1 != W2)) continue;
    var ok = (W1 + W2);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s10_three4(ok, [{x: (W1), why: "$W_1$ だけにした（$W_2$ を足していない）", w: 0, cut: 1}, {x: (W2), why: "$W_2$ だけにした（$W_1$ を足していない）", w: 1, cut: 1}, {x: (3 * (W1 + W2)), why: "3倍した（2台の指示の和で三相の電力）", w: 2, cut: 0}, {x: ((W1 + W2) / 2), why: "平均した（和で三相の電力）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s10sum", text: "図の二電力計法で、$W_1$ は $" + qv(W1, "W") + "$、$W_2$ は $" + qv(W2, "W") + "$ を示しました（どちらも正しい向きに振れた）。三相の負荷の電力は何 W ですか。", fig: {kind: "u66s10tw", L: tbU66s10_fig({"w1":"{W}_1","w2":"{W}_2","ld":"三相の負荷","la":"a","lb":"b","lc":"c"}, [["w1", "{W}_1=" + fmt(W1) + " W"], ["w2", "{W}_2=" + fmt(W2) + " W"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["二電力計法は、2台の指示の和", "$" + fmt(W1) + " + " + fmt(W2) + " = " + qv(ok, "W") + "$"], chk: {form: "u66s10sum", p: {W1: W1, W2: W2}}};
  }
  throw new Error("u66s10sum：条件に合う数字が見つからない");
}
function tbU66s10_Qrev(r){
  var gcd = tbU66s10_gcd, ratio = tbU66s10_ratio, par = tbU66s10_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var W1 = pick(r, [100,150,200,250,300,400,500,600,800,1000,1200,1500]);
    var W2 = pick(r, [100,150,200,250,300,400,500,600,800,1000,1200,1500]);
    if (!(W1 > W2)) continue;
    var ok = (W1 - W2);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s10_three4(ok, [{x: (W1 + W2), why: "逆に振れた方も足した（引く）", w: 0, cut: 0}, {x: (W1), why: "$W_1$ だけにした（$W_2$ の分を引いていない）", w: 1, cut: 1}, {x: (W2), why: "入れ替えて読んだ $W_2$ だけにした", w: 2, cut: 1}, {x: (3 * (W1 - W2)), why: "3倍した", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s10rev", text: "図の二電力計法で、$W_1$ は $" + qv(W1, "W") + "$ を示しました。$W_2$ は逆に振れたので、つなぎ方を入れ替えると $" + qv(W2, "W") + "$ を示しました。三相の負荷の電力は何 W ですか。", fig: {kind: "u66s10tw", L: tbU66s10_fig({"w1":"{W}_1","w2":"{W}_2","ld":"三相の負荷","la":"a","lb":"b","lc":"c"}, [["w1", "{W}_1=" + fmt(W1) + " W"], ["w2", "{W}_2=" + fmt(W2) + " W（逆）"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["逆に振れた方は引く", "$" + fmt(W1) + " - " + fmt(W2) + " = " + qv(ok, "W") + "$"], chk: {form: "u66s10rev", p: {W1: W1, W2: W2}}};
  }
  throw new Error("u66s10rev：条件に合う数字が見つからない");
}
function tbU66s10_Qinv(r){
  var gcd = tbU66s10_gcd, ratio = tbU66s10_ratio, par = tbU66s10_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var P = pick(r, [500,800,1000,1200,1500,2000,2400,3000]);
    var W1 = pick(r, [100,150,200,250,300,400,500,600,800,1000,1200,1500]);
    if (!(P > W1 && P != 2 * W1)) continue;
    var ok = (P - W1);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s10_three4(ok, [{x: (P), why: "全体の電力のままにした（$W_1$ を引いていない）", w: 0, cut: 1}, {x: (W1), why: "$W_1$ の指示を答えた", w: 1, cut: 1}, {x: (P + W1), why: "引かずに足した", w: 2, cut: 0}, {x: (P / 2), why: "2台に等しく分けた", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s10inv", text: "二電力計法で三相の負荷の電力を測ると $" + qv(P, "W") + "$ で、$W_1$ は $" + qv(W1, "W") + "$ を示しました（どちらの電力計も正しい向きに振れた）。$W_2$ の指示は何 W ですか。", fig: {kind: "u66s10tw", L: tbU66s10_fig({"w1":"{W}_1","w2":"{W}_2","ld":"三相の負荷","la":"a","lb":"b","lc":"c"}, [["w1", "{W}_1=" + fmt(W1) + " W"], ["w2", "{W}_2"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$P = W_1 + W_2$ なので $W_2 = P - W_1$", "$" + fmt(P) + " - " + fmt(W1) + " = " + qv(ok, "W") + "$"], chk: {form: "u66s10inv", p: {P: P, W1: W1}}};
  }
  throw new Error("u66s10inv：条件に合う数字が見つからない");
}
// 66-11 計器の文の正誤 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u66_s11.py から作った。手で直さない（データを直して作り直す）。）
function tbU66s11_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU66s11_ratio(a){ var g = a.reduce(function(x, y){ return tbU66s11_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU66s11_par(a, b){ return a * b / (a + b); }
function tbU66s11_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU66s11_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU66s11_Qng(r){
  var gcd = tbU66s11_gcd, ratio = tbU66s11_ratio, par = tbU66s11_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var m = pick(r, [0,1,2,3,4,5]);
    var T = (['可動コイル形は直流専用で、平均値を示す', '可動鉄片形は主に交流で使い、実効値を示す', '電流力計形は直流にも交流にも使え、主に電力計として使う', '誘導形は交流専用で、トルクは電力に比例する', '分流器は、電流計に並列につなぐ', '倍率器は、電圧計に直列につなぐ', '電位差計は、検流計を 0 にして測る零位法の計器である', '整流形は、平均値を 1.11 倍した値を示す']);
    var R = (['44-2', '44-3', '44-4', '44-7', '44a-1', '44a-2', '44a-5', '44-5']);
    var Fs = (['可動コイル形は、交流の実効値を示す', '分流器は、電流計に直列につなぐ', '倍率器は、電圧計に並列につなぐ', '誘導形は、直流にも交流にも使える', '計器の階級は、測った値の何 % まで誤差を許すかを表す', '静電形のトルクは、電流に比例する']);
    var Fr = (['可動コイル形は直流専用で、平均値を示す（44-2）', '分流器は並列につなぐ（44a-1）', '倍率器は直列につなぐ（44a-2）', '誘導形は交番磁束が要るので交流専用（44-7）', '階級は最大目盛の何 % か（44a-6）', '静電形のトルクは電圧の2乗に比例する（44-6）']);
    var a = (m);
    var b = ((m + 3) % 8);
    var c = ((m + 6) % 8);
    var _c = choices(r, [{t: String(Fs[m]), v: "ok"}, {t: String(T[a]), v: "ta", why: "これは正しい（" + String(R[a]) + "）"}, {t: String(T[b]), v: "tb", why: "これは正しい（" + String(R[b]) + "）"}, {t: String(T[c]), v: "tc", why: "これは正しい（" + String(R[c]) + "）"}]);
    return {form: "u66s11ng", text: "次の文のうち、誤っているものはどれですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["どの計器の話かを決め、その決まりと照らす", String(Fr[m])], chk: {form: "u66s11ng", p: {m: m}}};
  }
  throw new Error("u66s11ng：条件に合う数字が見つからない");
}
function tbU66s11_Qok(r){
  var gcd = tbU66s11_gcd, ratio = tbU66s11_ratio, par = tbU66s11_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var m = pick(r, [0,1,2,3,4,5,6,7]);
    var T = (['可動コイル形は直流専用で、平均値を示す', '可動鉄片形は主に交流で使い、実効値を示す', '電流力計形は直流にも交流にも使え、主に電力計として使う', '誘導形は交流専用で、トルクは電力に比例する', '分流器は、電流計に並列につなぐ', '倍率器は、電圧計に直列につなぐ', '電位差計は、検流計を 0 にして測る零位法の計器である', '整流形は、平均値を 1.11 倍した値を示す']);
    var R = (['44-2', '44-3', '44-4', '44-7', '44a-1', '44a-2', '44a-5', '44-5']);
    var Fs = (['可動コイル形は、交流の実効値を示す', '分流器は、電流計に直列につなぐ', '倍率器は、電圧計に並列につなぐ', '誘導形は、直流にも交流にも使える', '計器の階級は、測った値の何 % まで誤差を許すかを表す', '静電形のトルクは、電流に比例する']);
    var Fr = (['可動コイル形は直流専用で、平均値を示す（44-2）', '分流器は並列につなぐ（44a-1）', '倍率器は直列につなぐ（44a-2）', '誘導形は交番磁束が要るので交流専用（44-7）', '階級は最大目盛の何 % か（44a-6）', '静電形のトルクは電圧の2乗に比例する（44-6）']);
    var a = (m % 6);
    var b = ((m + 2) % 6);
    var c = ((m + 4) % 6);
    var _c = choices(r, [{t: String(T[m]), v: "ok"}, {t: String(Fs[a]), v: "fa", why: String(Fr[a])}, {t: String(Fs[b]), v: "fb", why: String(Fr[b])}, {t: String(Fs[c]), v: "fc", why: String(Fr[c])}]);
    return {form: "u66s11ok", text: "次の文のうち、正しいものはどれですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["どの計器の話かを決め、その決まりと照らす", "正しいのは「" + String(T[m]) + "」（" + String(R[m]) + "）"], chk: {form: "u66s11ok", p: {m: m}}};
  }
  throw new Error("u66s11ok：条件に合う数字が見つからない");
}
function tbU66s11_Qpair(r){
  var gcd = tbU66s11_gcd, ratio = tbU66s11_ratio, par = tbU66s11_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var s = pick(r, [0,1]);
    var _c = choices(r, [{t: "分流器＝電流計に並列、倍率器＝電圧計に直列", v: "ok"}, {t: "分流器＝電流計に直列、倍率器＝電圧計に並列", v: "sp", why: "逆。分流器は電流を分ける（並列）、倍率器は電圧を分ける（直列）"}, {t: "分流器＝電流計に並列、倍率器＝電圧計に並列", v: "pp", why: "倍率器は電圧を分けるので直列（44a-2）"}, {t: "分流器＝電流計に直列、倍率器＝電圧計に直列", v: "ss", why: "分流器は電流を分けるので並列（44a-1）"}]);
    return {form: "u66s11pair", text: "電流計で大きな電流を測るための分流器と、電圧計で大きな電圧を測るための倍率器のつなぎ方の組で、正しいものはどれですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["分流器は電流を分ける＝並列（44a-1）", "倍率器は電圧を分ける＝直列（44a-2）"], chk: {form: "u66s11pair", p: {s: s}}};
  }
  throw new Error("u66s11pair：条件に合う数字が見つからない");
}
// 66-12 ディジタル計器の言葉 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u66_s12.py から作った。手で直さない（データを直して作り直す）。）
function tbU66s12_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU66s12_ratio(a){ var g = a.reduce(function(x, y){ return tbU66s12_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU66s12_par(a, b){ return a * b / (a + b); }
function tbU66s12_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU66s12_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU66s12_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU66s12_Qng(r){
  var gcd = tbU66s12_gcd, ratio = tbU66s12_ratio, par = tbU66s12_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var m = pick(r, [0,1,2,3,4,5]);
    var T = (['標本化は、一定の周期で値を取り出すことである', '標本化の速さは、信号の最も高い周波数の2倍以上にする', '量子化では、値に誤差が出る', '符号化では、量子化した値を2進の符号にする', 'ディジタル計器の A-D 変換器に、二重積分形がある', 'ディジタル電圧計の入力抵抗は大きく、回路から流れ込む電流は小さい', 'ディジタルオシロスコープは、1回だけの信号も記録できる', 'ディジタル周波数計は、決まった時間のパルスの数を数える', 'オートレンジは、レンジを自動で切り換える機能である']);
    var Fs = (['量子化をしても、値に誤差は出ない', '標本化の周期は、信号の周波数と関係なく決めてよい', 'ディジタル電圧計の入力抵抗は、アナログの指示計器より小さい', 'ディジタルオシロスコープは、周期性のない信号を記録できない', 'ディジタルオシロスコープで波形を出すには、FFT 演算が要る', 'ディジタル周波数計は、電圧の大きさから周波数を出す']);
    var Fr = (['何段階かの値で近似するので、誤差が出る', '最も高い周波数の2倍以上の速さで取る。周期の上限は最高周波数で決まる', 'ディジタル電圧計の入力抵抗は 10 MΩ ほどと大きい', '1回だけの信号も、標本をためて記録できる', '標本をそのまま並べて波形を描く。FFT は周波数の成分を見る機能', '決まった時間のパルスの数を数える']);
    var a = (m);
    var b = ((m + 3) % 9);
    var c = ((m + 6) % 9);
    var _c = choices(r, [{t: String(Fs[m]), v: "ok"}, {t: String(T[a]), v: "ta", why: "これは正しい"}, {t: String(T[b]), v: "tb", why: "これは正しい"}, {t: String(T[c]), v: "tc", why: "これは正しい"}]);
    return {form: "u66s12ng", text: "ディジタル計器についての次の文のうち、誤っているものはどれですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["どの言葉の話かを決め、その決まりと照らす", String(Fr[m])], chk: {form: "u66s12ng", p: {m: m}}};
  }
  throw new Error("u66s12ng：条件に合う数字が見つからない");
}
function tbU66s12_Qword(r){
  var gcd = tbU66s12_gcd, ratio = tbU66s12_ratio, par = tbU66s12_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var m = pick(r, [0,1,2,3]);
    var W = (['標本化', '量子化', '符号化', 'オートレンジ']);
    var M = (['一定の周期で値を取り出すこと', '連続的な値を、何段階かの値で近似すること', '量子化した値を、2進の符号にすること', 'レンジを自動で切り換えること']);
    var a = ((m + 1) % 4);
    var b = ((m + 2) % 4);
    var c = ((m + 3) % 4);
    var _c = choices(r, [{t: String(W[m]), v: "ok"}, {t: String(W[a]), v: "wa", why: String(W[a]) + "は「" + String(M[a]) + "」"}, {t: String(W[b]), v: "wb", why: String(W[b]) + "は「" + String(M[b]) + "」"}, {t: String(W[c]), v: "wc", why: String(W[c]) + "は「" + String(M[c]) + "」"}]);
    return {form: "u66s12word", text: "「" + String(M[m]) + "」を何といいますか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["A-D 変換は 標本化 → 量子化 → 符号化", "「" + String(M[m]) + "」は" + String(W[m])], chk: {form: "u66s12word", p: {m: m}}};
  }
  throw new Error("u66s12word：条件に合う数字が見つからない");
}
function tbU66s12_Qrin(r){
  var gcd = tbU66s12_gcd, ratio = tbU66s12_ratio, par = tbU66s12_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [10,20]);
    var rg = pick(r, [10,20,25,50,100]);
    if (!(k * rg != 100 && k != rg)) continue;
    var ok = (10000 / (k * rg));
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU66s12_three4(ok, [{x: (10000 / k), why: "レンジを掛けていない（アナログの入力抵抗は kΩ/V × レンジ）", w: 0, cut: 1}, {x: (10000 / rg), why: "kΩ/V を掛けていない（レンジの V の数だけにした）", w: 1, cut: 1}, {x: (1000 / (k * rg)), why: "10 MΩ を 1000 kΩ とした（10 MΩ = 10000 kΩ）", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "X", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u66s12rin", text: "入力抵抗 10 MΩ のディジタル電圧計と、" + fmt(k) + " kΩ/V のアナログの電圧計の " + fmt(rg) + " V のレンジで、同じ回路の同じ電圧を測ります。回路から計器に流れ込む電流は、アナログの電圧計の方がディジタル電圧計の何倍ですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["アナログの入力抵抗＝" + fmt(k) + " kΩ/V × " + fmt(rg) + " V＝" + fmt(k * rg) + " kΩ", "電流は抵抗に反比例：$\\dfrac{10000}{" + fmt(k * rg) + "} = " + qv(ok, "X") + "$"], chk: {form: "u66s12rin", p: {k: k, rg: rg}}};
  }
  throw new Error("u66s12rin：条件に合う数字が見つからない");
}
var GEN = {
  // 66-1 分流器
  1: function(r, lv){ return pick(r, lv && {b: [tbU66s1_Qrs, tbU66s1_Qrs, tbU66s1_Qrs, tbU66s1_Qm, tbU66s1_Qm], c: [tbU66s1_Qtot, tbU66s1_Qtot], a: [tbU66s1_Qinv, tbU66s1_Qinv]}[lv] || [tbU66s1_Qrs, tbU66s1_Qrs, tbU66s1_Qrs, tbU66s1_Qm, tbU66s1_Qm, tbU66s1_Qtot, tbU66s1_Qtot, tbU66s1_Qinv, tbU66s1_Qinv])(r); },
  // 66-2 倍率器
  2: function(r, lv){ return pick(r, lv && {b: [tbU66s2_Qrm, tbU66s2_Qrm, tbU66s2_Qrm, tbU66s2_Qtot, tbU66s2_Qtot], c: [tbU66s2_Qcur, tbU66s2_Qcur], a: [tbU66s2_Qinv, tbU66s2_Qinv]}[lv] || [tbU66s2_Qrm, tbU66s2_Qrm, tbU66s2_Qrm, tbU66s2_Qtot, tbU66s2_Qtot, tbU66s2_Qcur, tbU66s2_Qcur, tbU66s2_Qinv, tbU66s2_Qinv])(r); },
  // 66-3 内部抵抗のある計器を並べる
  3: function(r, lv){ return pick(r, lv && {b: [tbU66s3_Qpar, tbU66s3_Qpar, tbU66s3_Qpar], c: [tbU66s3_Qser, tbU66s3_Qser, tbU66s3_Qread, tbU66s3_Qread], a: [tbU66s3_Qinv, tbU66s3_Qinv]}[lv] || [tbU66s3_Qpar, tbU66s3_Qpar, tbU66s3_Qpar, tbU66s3_Qser, tbU66s3_Qser, tbU66s3_Qread, tbU66s3_Qread, tbU66s3_Qinv, tbU66s3_Qinv])(r); },
  // 66-4 すべり抵抗器のブリッジ
  4: function(r, lv){ return pick(r, lv && {b: [tbU66s4_Qrx, tbU66s4_Qrx, tbU66s4_Qrx], c: [tbU66s4_Qsplit, tbU66s4_Qsplit], a: [tbU66s4_Qinv, tbU66s4_Qinv]}[lv] || [tbU66s4_Qrx, tbU66s4_Qrx, tbU66s4_Qrx, tbU66s4_Qsplit, tbU66s4_Qsplit, tbU66s4_Qinv, tbU66s4_Qinv])(r); },
  // 66-5 電位差計（零位法）
  5: function(r, lv){ return pick(r, lv && {b: [tbU66s5_Qemf, tbU66s5_Qemf, tbU66s5_Qemf, tbU66s5_Qwhat, tbU66s5_Qwhat], c: [tbU66s5_Qlen, tbU66s5_Qlen], a: [tbU66s5_Qinv, tbU66s5_Qinv]}[lv] || [tbU66s5_Qemf, tbU66s5_Qemf, tbU66s5_Qemf, tbU66s5_Qwhat, tbU66s5_Qwhat, tbU66s5_Qlen, tbU66s5_Qlen, tbU66s5_Qinv, tbU66s5_Qinv])(r); },
  // 66-6 誤差と誤差率・計器の階級
  6: function(r, lv){ return pick(r, lv && {b: [tbU66s6_Qrate, tbU66s6_Qrate, tbU66s6_Qrate], c: [tbU66s6_Qcls, tbU66s6_Qcls], a: [tbU66s6_Qinv, tbU66s6_Qinv]}[lv] || [tbU66s6_Qrate, tbU66s6_Qrate, tbU66s6_Qrate, tbU66s6_Qcls, tbU66s6_Qcls, tbU66s6_Qinv, tbU66s6_Qinv])(r); },
  // 66-7 計器の電力損失
  7: function(r, lv){ return pick(r, lv && {b: [tbU66s7_Qamm, tbU66s7_Qamm, tbU66s7_Qamm, tbU66s7_Qvol, tbU66s7_Qvol], c: [tbU66s7_Qtot, tbU66s7_Qtot], a: [tbU66s7_Qinv, tbU66s7_Qinv]}[lv] || [tbU66s7_Qamm, tbU66s7_Qamm, tbU66s7_Qamm, tbU66s7_Qvol, tbU66s7_Qvol, tbU66s7_Qtot, tbU66s7_Qtot, tbU66s7_Qinv, tbU66s7_Qinv])(r); },
  // 66-8 整流形の指示（面積から平均値）
  8: function(r, lv){ return pick(r, lv && {b: [tbU66s8_Qrd, tbU66s8_Qrd, tbU66s8_Qrd], c: [tbU66s8_Qgen, tbU66s8_Qgen], a: [tbU66s8_Qinv, tbU66s8_Qinv]}[lv] || [tbU66s8_Qrd, tbU66s8_Qrd, tbU66s8_Qrd, tbU66s8_Qgen, tbU66s8_Qgen, tbU66s8_Qinv, tbU66s8_Qinv])(r); },
  // 66-9 オシロスコープの読み
  9: function(r, lv){ return pick(r, lv && {b: [tbU66s9_Qvm, tbU66s9_Qvm, tbU66s9_Qvm, tbU66s9_Qfr, tbU66s9_Qfr], c: [tbU66s9_Qph, tbU66s9_Qph], a: [tbU66s9_Qinv, tbU66s9_Qinv]}[lv] || [tbU66s9_Qvm, tbU66s9_Qvm, tbU66s9_Qvm, tbU66s9_Qfr, tbU66s9_Qfr, tbU66s9_Qph, tbU66s9_Qph, tbU66s9_Qinv, tbU66s9_Qinv])(r); },
  // 66-10 二電力計法
  10: function(r, lv){ return pick(r, lv && {b: [tbU66s10_Qsum, tbU66s10_Qsum, tbU66s10_Qsum], c: [tbU66s10_Qrev, tbU66s10_Qrev], a: [tbU66s10_Qinv, tbU66s10_Qinv]}[lv] || [tbU66s10_Qsum, tbU66s10_Qsum, tbU66s10_Qsum, tbU66s10_Qrev, tbU66s10_Qrev, tbU66s10_Qinv, tbU66s10_Qinv])(r); },
  // 66-11 計器の文の正誤
  11: function(r, lv){ return pick(r, lv && {b: [tbU66s11_Qng, tbU66s11_Qng, tbU66s11_Qng], c: [tbU66s11_Qok, tbU66s11_Qok], a: [tbU66s11_Qpair, tbU66s11_Qpair]}[lv] || [tbU66s11_Qng, tbU66s11_Qng, tbU66s11_Qng, tbU66s11_Qok, tbU66s11_Qok, tbU66s11_Qpair, tbU66s11_Qpair])(r); },
  // 66-12 ディジタル計器の言葉
  12: function(r, lv){ return pick(r, lv && {b: [tbU66s12_Qng, tbU66s12_Qng, tbU66s12_Qng], c: [tbU66s12_Qword, tbU66s12_Qword], a: [tbU66s12_Qrin, tbU66s12_Qrin]}[lv] || [tbU66s12_Qng, tbU66s12_Qng, tbU66s12_Qng, tbU66s12_Qword, tbU66s12_Qword, tbU66s12_Qrin, tbU66s12_Qrin])(r); }
};

return {kinds: KINDS, flowk: FLOWK, gen: GEN, data: {"slides":[{"id":"t66s1e","scene":"t66s1e","kind":"u66s1sh","lab":{"src":"{E}","a":"","r":"{r}","rs":"{R}","rl":"負荷","i":"{I}","ia":"{I}_a","is":"{I}_R"},"viewbox":"219 190 840 457","band":{"want":"電流計で測れる電流を増やす","ans":"計器に並列に分流器をつなぐ。分流器は、計器の電圧を分流器に流す電流で割る","full":"電流計に並列に抵抗（分流器）をつなぐと、電流が分かれて計器には一部だけ流れる。並列なので両端の電圧は同じ。計器の電圧 $I_a r$ を、分流器に流す電流 $I - I_a$ で割ると分流器の値。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"電流計で、最大目盛より大きな電流を測りたい時の方法です。","at":{"強調":1.0},"after":[],"emph":["A"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"電流計に並列に抵抗をつなぎます。これを分流器といいます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Rs"]},{"text":"電流 $I$ は分かれて、計器には $I_a$ だけが流れます。〖残りの $I - I_a$ は分流器へ〗流れます。","at":{"強調":1.0},"after":[],"emph":["I","Ia","Is"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"計器と分流器は並列なので、両端の電圧は同じです。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["R","Rs","I","Ia"],"eq":[{"cont":false,"items":[["I_a r = (I - I_a) R"]]}],"emphPre":["R","Rs"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"〖この同じ電圧を、分流器に流す電流で割る〗と、分流器の値です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["Rs","I","Ia"],"eq":[{"cont":false,"items":[["R = \\dfrac{I_a r}{I - I_a}"]]}],"ans":true,"emphPre":["Rs","Is"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"A":["a","a:t","at0","at1"],"Ia":["iaa","iaa:h","iat0","iat1"],"R":["r","rt0","rt1"],"Rs":["rs","rst0","rst1"],"Is":["isa","isa:h","ist0","ist1"],"Rl":["rl","rlt0","rlt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u66s1shL","u66s1shw1","u66s1shw3","u66s1shw7","u66s1shw9","u66s1shw4","u66s1shw5"],"zlo":["u66s1shRw","u66s1shw11"],"zmid":["u66s1shw2","u66s1shw6","u66s1shw8","u66s1shw10"]},"moves":{},"route":[]}},{"id":"t66s1x","scene":"t66s1x","kind":"u66s1sh","lab":{"src":"{E}","a":"","r":"{r}=9 Ω","rs":["{R}","{R}=1 Ω"],"rl":"負荷","i":"{I}=100 mA","ia":"{I}_a=10 mA","is":"{I}_R"},"viewbox":"219 190 840 457","band":{"want":"分流器 $R$","known":"$r = 9\\,\\Omega,\\;\\; I_a = 10\\,\\mathrm{mA},\\;\\; I = 100\\,\\mathrm{mA}$","ans":"$R = 1\\,\\Omega$"},"narr":{"start":{"co":1,"rsv":0},"steps":[{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"求めるのは、$100\\,\\mathrm{mA}$ まで測るための分流器です。","at":{"強調":1.0},"after":[],"emph":["Rs"]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"最大目盛のとき、計器には $10\\,\\mathrm{mA}$ が流れます。計器の電圧です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"emph":["R","Ia"],"eq":[{"cont":false,"items":[["0.01 \\times 9 = 0.09\\,\\mathrm{V}"]]}],"emphPre":["R","Ia"]},{"text":"〖この $0.09\\,\\mathrm{V}$ が、並列の分流器にもかかります〗。","at":{"強調":1.0},"after":[],"emph":["R","Rs"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"分流器に流す電流です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["Is"],"eq":[{"cont":false,"items":[["100 - 10 = 90\\,\\mathrm{mA}"]]}],"emphPre":["Is","I","Ia"]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"電圧を電流で割ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":3,"emph":["Rs"],"eq":[{"cont":false,"items":[["R = \\dfrac{0.09}{0.09} = 1\\,\\Omega"]]}],"move":"rs","ans":true,"emphPre":["Rs"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"A":["a","a:t","at0","at1"],"Ia":["iaa","iaa:h","iat0","iat1"],"R":["r","rt0","rt1"],"Rs":["rs","rst0","rst1"],"Is":["isa","isa:h","ist0","ist1"],"Rl":["rl","rlt0","rlt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u66s1shL","u66s1shw1","u66s1shw3","u66s1shw7","u66s1shw9","u66s1shw4","u66s1shw5"],"zlo":["u66s1shRw","u66s1shw11"],"zmid":["u66s1shw2","u66s1shw6","u66s1shw8","u66s1shw10"]},"moves":{"rs":{"to":{"rsv":1},"dur":0.4}},"route":[]}},{"id":"t66s2e","scene":"t66s2e","kind":"u66s2mu","lab":{"src":"{E}","v":"","rv":"{r}_v","rm":"{R}_m","rl":"負荷"},"viewbox":"440 340 654 470","band":{"want":"電圧計で測れる電圧を増やす","ans":"計器に直列に倍率器をつなぐ。倍率器は、倍率器にかける電圧を計器の電流で割る","full":"電圧計に直列に抵抗（倍率器）をつなぐと、電圧が分かれて計器には一部だけかかる。直列なので電流は同じ。倍率器にかける電圧 $V - V_v$ を、計器の電流 $\\dfrac{V_v}{r_v}$ で割ると倍率器の値。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"電圧計で、最大目盛より大きな電圧を測りたい時の方法です。","at":{"強調":1.0},"after":[],"emph":["V"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"電圧計に直列に抵抗をつなぎます。これを倍率器といいます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Rm"]},{"text":"電圧は分かれて、計器には一部だけがかかります。〖残りは倍率器に〗かかります。","at":{"強調":1.0},"after":[],"emph":["Rv","Rm"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"計器と倍率器は直列なので、流れる電流は同じです。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Rv","Rm"],"eq":[{"cont":false,"items":[["\\dfrac{V_v}{r_v} = \\dfrac{V - V_v}{R_m}"]]}]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"〖倍率器にかける電圧を、この同じ電流で割る〗と、倍率器の値です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["Rm"],"eq":[{"cont":false,"items":[["R_m = \\dfrac{V - V_v}{\\dfrac{V_v}{r_v}}"]]}],"ans":true,"emphPre":["Rm"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"Rl":["rl","rlt0","rlt1"],"V":["v","v:t","vt0","vt1"],"Rv":["rv","rvt0","rvt1"],"Rm":["rm","rmt0","rmt1"],"zhi":["u66s2muL","u66s2muw3","u66s2muw5","u66s2muw7","u66s2muw9"],"zlo":["u66s2muw2","u66s2muw4","u66s2muw6","u66s2muw8","u66s2muw14","u66s2muw10","u66s2muw11","u66s2muw12","u66s2muw13"]},"moves":{},"route":[]}},{"id":"t66s2x","scene":"t66s2x","kind":"u66s2mu","lab":{"src":"{E}","v":"","rv":"{r}_v=10 kΩ","rm":["{R}_m","{R}_m=40 kΩ"],"rl":"負荷"},"viewbox":"440 340 654 470","band":{"want":"倍率器 $R_m$","known":"$r_v = 10\\,\\mathrm{k\\Omega},\\;\\; V_v = 10\\,\\mathrm{V},\\;\\; V = 50\\,\\mathrm{V}$","ans":"$R_m = 40\\,\\mathrm{k\\Omega}$"},"narr":{"start":{"co":1,"rmv":0},"steps":[{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"求めるのは、$50\\,\\mathrm{V}$ まで測るための倍率器です。","at":{"強調":1.0},"after":[],"emph":["Rm"]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"最大目盛のとき、計器には $10\\,\\mathrm{V}$ がかかります。計器の電流です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"emph":["Rv"],"eq":[{"cont":false,"items":[["\\dfrac{10}{10 \\times 10^{3}} = 1\\,\\mathrm{mA}"]]}],"emphPre":["Rv"]},{"text":"〖この $1\\,\\mathrm{mA}$ が、直列の倍率器にも流れます〗。","at":{"強調":1.0},"after":[],"emph":["Rv","Rm"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"倍率器にかける電圧です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["Rm"],"eq":[{"cont":false,"items":[["50 - 10 = 40\\,\\mathrm{V}"]]}],"emphPre":["Rm"]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"電圧を電流で割ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":3,"emph":["Rm"],"eq":[{"cont":false,"items":[["R_m = \\dfrac{40}{1 \\times 10^{-3}} = 40\\,\\mathrm{k\\Omega}"]]}],"move":"rm","ans":true,"emphPre":["Rm"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"Rl":["rl","rlt0","rlt1"],"V":["v","v:t","vt0","vt1"],"Rv":["rv","rvt0","rvt1"],"Rm":["rm","rmt0","rmt1"],"zhi":["u66s2muL","u66s2muw3","u66s2muw5","u66s2muw7","u66s2muw9"],"zlo":["u66s2muw2","u66s2muw4","u66s2muw6","u66s2muw8","u66s2muw14","u66s2muw10","u66s2muw11","u66s2muw12","u66s2muw13"]},"moves":{"rm":{"to":{"rmv":1},"dur":0.4}},"route":[]}},{"id":"t66s3e","scene":"t66s3e","kind":"u66s3pa","lab":{"src":"{E}","a1":"","a2":"","r1":"{r}_1","r2":"{r}_2","rl":"負荷","i":"{I}","i1":"{I}_1","i2":"{I}_2"},"viewbox":"294 194 765 442","band":{"want":"2台の電流計を並列にした時、測れる電流の最大","ans":"片方を最大目盛にして、もう片方を比で出す。超えるなら、もう片方を最大にする","full":"並列の電流計は両端の電圧が同じなので、電流は内部抵抗の逆比に分かれる。片方を最大目盛にした時、もう片方が最大目盛を超えるなら、もう片方を最大目盛にして考え直す。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"最大目盛と内部抵抗の違う電流計2台を、並列にします。","at":{"強調":1.0},"after":[],"emph":["A1","A2"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"並列なので、2台の両端の電圧は同じです。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"emph":["R1","R2","I1","I2"],"eq":[{"cont":false,"items":[["I_1 r_1 = I_2 r_2"]]}],"emphPre":["R1","R2"]},{"text":"電流は、内部抵抗の逆比に分かれます。","at":{"強調":1.0},"after":[],"emph":["I1","I2"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"まず、片方を最大目盛まで振らせます。もう片方の電流は、この比で決まります。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["A1","I2"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"〖もう片方が、自分の最大目盛を超えていないか〗を確かめます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":3,"emph":["A2"]},{"text":"超えるなら、もう片方を最大目盛にして考え直します。〖2台とも最大目盛までに入る方〗が答えです。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["I"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"A1":["a1","a1:t","a1t0","a1t1"],"I1":["i1a","i1a:h","i1t0","i1t1"],"R1":["r1","r1t0","r1t1"],"A2":["a2","a2:t","a2t0","a2t1"],"I2":["i2a","i2a:h","i2t0","i2t1"],"R2":["r2","r2t0","r2t1"],"Rl":["rl","rlt0","rlt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u66s3paL","u66s3paw1","u66s3paw3","u66s3paw7","u66s3paw11","u66s3paw4","u66s3paw5","u66s3paw8","u66s3paw9"],"zlo":["u66s3paRw","u66s3paw13"],"zmid":["u66s3paw2","u66s3paw6","u66s3paw10","u66s3paw12"]},"moves":{},"route":[]}},{"id":"t66s3x","scene":"t66s3x","kind":"u66s3pa","lab":{"src":"{E}","a1":"","a2":"","r1":"{r}_1=0.02 Ω","r2":"{r}_2=0.008 Ω","rl":"負荷","i":["{I}","{I}=14 A"],"i1":"{I}_1","i2":"{I}_2"},"viewbox":"294 194 765 442","band":{"want":"測れる電流の最大","known":"$A_1$：$5\\,\\mathrm{A}$・$0.02\\,\\Omega$、$A_2$：$10\\,\\mathrm{A}$・$0.008\\,\\Omega$","ans":"$14\\,\\mathrm{A}$"},"narr":{"start":{"co":1,"iv":0},"steps":[{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"求めるのは、並列の2台で測れる電流の最大です。","at":{"強調":1.0},"after":[],"emph":["I"]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"$A_1$ に $5\\,\\mathrm{A}$ を流すと、両端の電圧です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["R1"],"eq":[{"cont":false,"items":[["5 \\times 0.02 = 0.1\\,\\mathrm{V}"]]}]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"〖同じ $0.1\\,\\mathrm{V}$ が $A_2$ にもかかります〗。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["R2"],"eq":[{"cont":false,"items":[["\\dfrac{0.1}{0.008} = 12.5\\,\\mathrm{A}"]]}]},{"text":"$A_2$ の最大目盛 $10\\,\\mathrm{A}$ を超えます。この置き方は使えません。","at":{"強調":1.0},"after":[],"emph":["A2"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"$A_2$ を最大目盛の $10\\,\\mathrm{A}$ にします。電圧と、$A_1$ の電流です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"emph":["R2","R1"],"eq":[{"cont":false,"items":[["10 \\times 0.008 = 0.08\\,\\mathrm{V}"],["\\to \\dfrac{0.08}{0.02} = 4\\,\\mathrm{A}"]]}]},{"text":"$A_1$ は $5\\,\\mathrm{A}$ までに入ります。","at":{"強調":1.0},"after":[],"emph":["A1"]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"足します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":4,"emph":["I"],"eq":[{"cont":false,"items":[["4 + 10 = 14\\,\\mathrm{A}"]]}],"move":"i","ans":true,"emphPre":["I"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"A1":["a1","a1:t","a1t0","a1t1"],"I1":["i1a","i1a:h","i1t0","i1t1"],"R1":["r1","r1t0","r1t1"],"A2":["a2","a2:t","a2t0","a2t1"],"I2":["i2a","i2a:h","i2t0","i2t1"],"R2":["r2","r2t0","r2t1"],"Rl":["rl","rlt0","rlt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u66s3paL","u66s3paw1","u66s3paw3","u66s3paw7","u66s3paw11","u66s3paw4","u66s3paw5","u66s3paw8","u66s3paw9"],"zlo":["u66s3paRw","u66s3paw13"],"zmid":["u66s3paw2","u66s3paw6","u66s3paw10","u66s3paw12"]},"moves":{"i":{"to":{"iv":1},"dur":0.4}},"route":[]}},{"id":"t66s4e","scene":"t66s4e","kind":"u66s4br","lab":{"src":"{E}","g":"","r1":"{R}_1","r2":"{R}_2","r4":"{R}_4","rx":"{R}_x","rac":"{R}_ac","rbc":"{R}_bc"},"viewbox":"440 340 831 480","band":{"want":"すべり抵抗器のあるブリッジの未知の抵抗","ans":"すべり抵抗器を2つに分けて辺に足し、向かい合う辺の積を等しくおく","full":"すべり抵抗器は、接点 c で2つの抵抗 $R_{ac}$・$R_{bc}$ に分かれる。それぞれを、つながる辺の抵抗に足す。そのうえで、平衡の条件（向かい合う辺の積が等しい）を使う。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[7],"sents":[{"text":"ブリッジの下の2つの辺に、すべり抵抗器が入っています。","at":{"強調":1.0},"after":[],"emph":["Rac","Rbc"]}]},{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"すべり抵抗器は、接点 c で2つの抵抗 $R_{ac}$ と $R_{bc}$ に分かれます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Rac","Rbc"]}]},{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"〖分かれた抵抗は、つながる辺の抵抗と直列〗なので足します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["R4","Rac"],"eq":[{"cont":false,"items":[["R_4 + R_{ac}"]]}]},{"text":"もう片方も足します。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["Rx","Rbc"],"eq":[{"cont":false,"items":[["R_x + R_{bc}"]]}]}]},{"cap":null,"eqp":null,"vid":[7],"sents":[{"text":"検流計が 0 の時、向かい合う辺の積が等しくなります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["R1","Rx","Rbc","R2","R4","Rac"],"eq":[{"cont":false,"items":[["R_1 (R_x + R_{bc})"],["= R_2 (R_4 + R_{ac})"]]}],"ans":true,"emphPre":["G","R1","Rbc","Rx"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R1":["r1","r1t0","r1t1"],"R4":["r4","r4t0","r4t1"],"Rac":["rac","ract0","ract1"],"R2":["r2","r2t0","r2t1"],"Rx":["rx","rxt0","rxt1"],"Rbc":["rbc","rbct0","rbct1"],"G":["g","g:t","gt0","gt1"],"zhi":["u66s4brL","u66s4brw3","u66s4brw5","u66s4brw7","u66s4brw12"],"zlo":["u66s4brw2","u66s4brw4","u66s4brw6","u66s4brw11","u66s4brw16"],"zmid":["u66s4brw8","u66s4brw9","u66s4brw17","u66s4brw13","u66s4brw14","u66s4brw18"],"zmid2":["u66s4brw10","u66s4brw15"]},"moves":{},"route":[]}},{"id":"t66s4x","scene":"t66s4x","kind":"u66s4br","lab":{"src":"{E}","g":"","r1":"{R}_1=2 kΩ","r2":"{R}_2=4 kΩ","r4":"{R}_4=1 kΩ","rx":["{R}_x","{R}_x=4 kΩ"],"rac":"{R}_ac=2 kΩ","rbc":"{R}_bc=2 kΩ"},"viewbox":"440 340 831 480","band":{"want":"$R_x$","known":"$R_1 = 2\\,\\mathrm{k\\Omega},\\;\\; R_2 = 4\\,\\mathrm{k\\Omega},\\;\\; R_4 = 1\\,\\mathrm{k\\Omega},\\;\\; R_{ac} = R_{bc} = 2\\,\\mathrm{k\\Omega}$","ans":"$R_x = 4\\,\\mathrm{k\\Omega}$"},"narr":{"start":{"co":1,"rxv":0},"steps":[{"cap":null,"eqp":null,"vid":[7],"sents":[{"text":"求めるのは、平衡した時の $R_x$ です。","at":{"強調":1.0},"after":[],"emph":["Rx"]}]},{"cap":null,"eqp":null,"vid":[3],"sents":[{"text":"$R_4$ の辺に $R_{ac}$ を足します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["R4","Rac"],"eq":[{"cont":false,"items":[["1 + 2 = 3\\,\\mathrm{k\\Omega}"]]}]},{"text":"$R_x$ の辺には $R_{bc}$ が足されます。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["Rx","Rbc"],"eq":[{"cont":false,"items":[["R_x + 2"]]}]}]},{"cap":null,"eqp":null,"vid":[7],"sents":[{"text":"〖足した辺を使って〗、向かい合う辺の積を等しくおきます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["R1","R2","Rx"],"eq":[{"cont":false,"items":[["2 (R_x + 2) = 4 \\times 3 = 12"]]}],"emphPre":["R1","R2"]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"解きます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":3,"emph":["Rx"],"eq":[{"cont":false,"items":[["R_x + 2 = 6 \\to R_x = 4\\,\\mathrm{k\\Omega}"]]}],"move":"rx","ans":true,"emphPre":["Rx"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R1":["r1","r1t0","r1t1"],"R4":["r4","r4t0","r4t1"],"Rac":["rac","ract0","ract1"],"R2":["r2","r2t0","r2t1"],"Rx":["rx","rxt0","rxt1"],"Rbc":["rbc","rbct0","rbct1"],"G":["g","g:t","gt0","gt1"],"zhi":["u66s4brL","u66s4brw3","u66s4brw5","u66s4brw7","u66s4brw12"],"zlo":["u66s4brw2","u66s4brw4","u66s4brw6","u66s4brw11","u66s4brw16"],"zmid":["u66s4brw8","u66s4brw9","u66s4brw17","u66s4brw13","u66s4brw14","u66s4brw18"],"zmid2":["u66s4brw10","u66s4brw15"]},"moves":{"rx":{"to":{"rxv":1},"dur":0.4}},"route":[]}},{"id":"t66s5e","scene":"t66s5e","kind":"u66s5pt","lab":{"src":"{E}_0","ra":"{R}_ac","rb":"{R}_cb","ex":"{E}_x","g":"","i":"{I}"},"viewbox":"438 284 875 366","band":{"want":"電位差計で電池の電圧を測る","ans":"検流計が 0 の時、測る電池の電圧＝a〜c の間の電圧。抵抗は長さの比で出す","full":"検流計が 0 の時、測る電池には電流が流れないので、その電圧は a〜c の間の電圧と等しい。すべり抵抗器の抵抗は長さに比例するので、$E_x = I \\times R_{ac}$ の $R_{ac}$ を長さの比で出す。つり合わせて測る方法を零位法、針の振れで読む方法を偏位法という。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[7],"sents":[{"text":"すべり抵抗器に電流 $I$ を流し、接点 c を動かして、検流計が 0 になる所を探します。","at":{"強調":1.0},"after":[],"emph":["Ra","Rb","G"]}]},{"cap":null,"eqp":null,"vid":[7],"sents":[{"text":"検流計が 0 の時、測る電池 $E_x$ には電流が流れません。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["G","ex"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"〖電流が流れないので〗、$E_x$ は a〜c の間の電圧と等しくなります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["ex","Ra","I"],"eq":[{"cont":false,"items":[["E_x = I R_{ac}"]]}],"emphPre":["ex","Ra"]}]},{"cap":null,"eqp":null,"vid":[6],"sents":[{"text":"すべり抵抗器の抵抗は長さに比例します。$R_{ac}$ は、全体の抵抗を長さの比で分けて出します。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":3,"emph":["Ra"]}]},{"cap":null,"eqp":null,"vid":[7],"sents":[{"text":"このように、つり合わせて測る方法を零位法といいます。ブリッジも零位法です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":4,"emph":["G"]},{"text":"針の振れで読む方法は、偏位法といいます。","at":{"答え":1.0},"after":[],"ans":true}]}],"groups":{"Rb":["rb","rbt0","rbt1"],"G":["g","g:t","gt0","gt1"],"ex":["cex:L","cex:S","ppex","pmex","eex0","eex1"],"Ra":["ra","rat0","rat1"],"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"zmid":["u66s5ptL","u66s5ptw3","u66s5ptw6","u66s5ptw9","u66s5ptw11"],"zlo":["u66s5ptw2","u66s5ptw5","u66s5ptw8","u66s5ptw10","u66s5ptw12","u66s5ptw14"],"zhi":["u66s5ptw4","u66s5ptw13","u66s5ptw7"]},"moves":{},"route":[]}},{"id":"t66s5x","scene":"t66s5x","kind":"u66s5pt","lab":{"src":"{E}_0","ra":"{R}_ac（12 cm）","rb":"{R}_cb（8 cm）","ex":["{E}_x","{E}_x=0.6 V"],"g":"","i":"{I}=0.1 A"},"viewbox":"438 284 875 366","band":{"want":"電池の電圧 $E_x$","known":"$I = 0.1\\,\\mathrm{A}$、すべり抵抗器 $10\\,\\Omega$・$20\\,\\mathrm{cm}$、a から $12\\,\\mathrm{cm}$ で検流計が 0","ans":"$E_x = 0.6\\,\\mathrm{V}$"},"narr":{"start":{"co":1,"exv":0},"steps":[{"cap":null,"eqp":null,"vid":[7],"sents":[{"text":"求めるのは、測る電池の電圧 $E_x$ です。","at":{"強調":1.0},"after":[],"emph":["ex"]}]},{"cap":null,"eqp":null,"vid":[6],"sents":[{"text":"抵抗は長さに比例します。$20\\,\\mathrm{cm}$ で $10\\,\\Omega$ なので、$12\\,\\mathrm{cm}$ では","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"emph":["Ra"],"eq":[{"cont":false,"items":[["10 \\times \\dfrac{12}{20} = 6\\,\\Omega"]]}],"emphPre":["Ra"]}]},{"cap":null,"eqp":null,"vid":[7],"sents":[{"text":"検流計が 0 なので、〖$E_x$ はこの $6\\,\\Omega$ の電圧と等しい〗です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":2,"emph":["ex"],"eq":[{"cont":false,"items":[["E_x = 0.1 \\times 6 = 0.6\\,\\mathrm{V}"]]}],"move":"ex","ans":true,"emphPre":["Ra","ex"]}]}],"groups":{"Rb":["rb","rbt0","rbt1"],"G":["g","g:t","gt0","gt1"],"ex":["cex:L","cex:S","ppex","pmex","eex0","eex1"],"Ra":["ra","rat0","rat1"],"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"zmid":["u66s5ptL","u66s5ptw3","u66s5ptw6","u66s5ptw9","u66s5ptw11"],"zlo":["u66s5ptw2","u66s5ptw5","u66s5ptw8","u66s5ptw10","u66s5ptw12","u66s5ptw14"],"zhi":["u66s5ptw4","u66s5ptw13","u66s5ptw7"]},"moves":{"ex":{"to":{"exv":1},"dur":0.4}},"route":[]}},{"id":"t66s6e","scene":"t66s6e","kind":"u66s6ms","lab":{"src":"{E}","a":"","v":"","r":"{R}"},"viewbox":"464 220 595 412","band":{"want":"測った値のずれの表し方","ans":"誤差＝測った値 − 真の値。誤差率＝誤差 ÷ 真の値。階級は最大目盛に掛ける","full":"誤差は、測った値から真の値を引いた物。誤差率は、誤差を真の値で割った物（百分率は × 100）。計器の階級は、最大目盛の何 % まで誤差を許すかを表す。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"計器で測った値は、本当の値（真の値）から少しずれます。","at":{"強調":1.0},"after":[],"emph":["A","V"]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"ずれの大きさが誤差です。測った値から真の値を引きます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["R"],"eq":[{"cont":false,"items":[["\\varepsilon = M - T"]]}]},{"text":"$M$ は測った値、$T$ は真の値です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"〖この誤差を、真の値で割った物〗が誤差率です。百分率で書く時は 100 を掛けます。","at":{"道筋":1.0,"式":1.0},"after":[],"route":2,"eq":[{"cont":false,"items":[["\\dfrac{M - T}{T} \\times 100"]]}]},{"text":"割るのは真の値です。測った値で割らないようにします。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"計器の階級は、最大目盛の何 % まで誤差を許すかを表します。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":3,"emph":["A","V"]},{"text":"例えば 1.0 級なら、最大目盛の 1 % までです。測った値でなく、最大目盛に掛けます。","at":{"答え":1.0},"after":[],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"A":["a","a:t","at0","at1"],"R":["r","rt0","rt1"],"V":["v","v:t","vt0","vt1"],"zhi":["u66s6msL","u66s6msw1","u66s6msw2","u66s6msw4","u66s6msw6","u66s6msw8"],"zlo":["u66s6msRw","u66s6msw3","u66s6msw5","u66s6msw7","u66s6msw9"]},"moves":{},"route":[]}},{"id":"t66s6x","scene":"t66s6x","kind":"u66s6ms","lab":{"src":"{E}","a":"","v":"","r":["{R}","{R}=31.25 Ω"]},"viewbox":"464 220 595 412","band":{"want":"誤差率","known":"真の値 $31.25\\,\\Omega$、測った値 $31.75\\,\\Omega$","ans":"$1.6\\,\\%$"},"narr":{"start":{"co":1,"rv":1},"steps":[{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"求めるのは、誤差率です。","at":{"強調":1.0},"after":[],"emph":["R"]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"測った値から真の値を引きます。","at":{"道筋":1.0,"式":1.0},"after":[],"route":1,"eq":[{"cont":false,"items":[["31.75 - 31.25 = 0.5\\,\\Omega"]]}]}]},{"cap":null,"eqp":null,"vid":[1],"sents":[{"text":"〖この誤差を、真の値で割ります〗。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["R"],"eq":[{"cont":false,"items":[["\\dfrac{0.5}{31.25} \\times 100 = 1.6\\,\\%"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"A":["a","a:t","at0","at1"],"R":["r","rt0","rt1"],"V":["v","v:t","vt0","vt1"],"zhi":["u66s6msL","u66s6msw1","u66s6msw2","u66s6msw4","u66s6msw6","u66s6msw8"],"zlo":["u66s6msRw","u66s6msw3","u66s6msw5","u66s6msw7","u66s6msw9"]},"moves":{},"route":[]}},{"id":"t66s7e","scene":"t66s7e","kind":"u66s7ls","lab":{"src":"{E}","a":"","v":"","ra":"{r}_a","rv":"{r}_v","rl":"負荷","i":"{I}"},"viewbox":"313 276 781 404","band":{"want":"計器の中で使う電力","ans":"電流計は $I^2 r_a$、電圧計は $\\dfrac{V^2}{r_v}$","full":"計器にも内部抵抗があるので、測っている間、計器の中で電力を使う。電流計は流れる電流から $I^2 r_a$、電圧計はかかる電圧から $\\dfrac{V^2}{r_v}$。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"計器にも内部抵抗があります。測っている間、計器の中でも電力を使います。","at":{"強調":1.0},"after":[],"emph":["Ra","Rv"]}]},{"cap":null,"eqp":null,"vid":[12],"sents":[{"text":"これを計器の電力損失といいます。抵抗で使う電力と同じ式で出します。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Ra","Rv"]}]},{"cap":null,"eqp":null,"vid":[12],"sents":[{"text":"電流計は、流れる電流 $I$ がわかっています。〖電流から出す式〗を使います。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["A","Ra","I"],"eq":[{"cont":false,"items":[["P = I^2 r_a"]]}]}]},{"cap":null,"eqp":null,"vid":[12],"sents":[{"text":"電圧計は、かかる電圧 $V$ がわかっています。〖電圧から出す式〗を使います。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"emph":["V","Rv"],"eq":[{"cont":false,"items":[["P = \\dfrac{V^2}{r_v}"]]}],"ans":true}]}],"groups":{"A":["a","a:t","at0","at1"],"Ra":["ra","rat0","rat1"],"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"Rl":["rl","rlt0","rlt1"],"V":["v","v:t","vt0","vt1"],"Rv":["rv","rvt0","rvt1"],"zhi":["u66s7lsL","u66s7lsw7","u66s7lsw2"],"zmid":["u66s7lsw3","u66s7lsw5","u66s7lsw9","u66s7lsw11"],"zlo":["u66s7lsw4","u66s7lsw6","u66s7lsw8","u66s7lsw10","u66s7lsw14","u66s7lsw12","u66s7lsw13"]},"moves":{},"route":[]}},{"id":"t66s7x","scene":"t66s7x","kind":"u66s7ls","lab":{"src":"{E}","a":"","v":"","ra":"{r}_a=0.5 Ω","rv":"{r}_v","rl":"負荷","i":"{I}=2 A"},"viewbox":"313 276 781 404","band":{"want":"電流計の電力損失","known":"$r_a = 0.5\\,\\Omega,\\;\\; I = 2\\,\\mathrm{A}$","ans":"$2\\,\\mathrm{W}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[12],"sents":[{"text":"求めるのは、電流計の中で使う電力です。","at":{"強調":1.0},"after":[],"emph":["A","Ra"]}]},{"cap":null,"eqp":null,"vid":[12],"sents":[{"text":"わかっているのは、電流計に流れる電流 $2\\,\\mathrm{A}$ と、内部抵抗 $0.5\\,\\Omega$ です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["I","Ra"]}]},{"cap":null,"eqp":null,"vid":[12],"sents":[{"text":"〖電流がわかっているので〗、$I^2 r_a$ で出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["Ra","I"],"eq":[{"cont":false,"items":[["2^2 \\times 0.5 = 2\\,\\mathrm{W}"]]}],"ans":true}]}],"groups":{"A":["a","a:t","at0","at1"],"Ra":["ra","rat0","rat1"],"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"Rl":["rl","rlt0","rlt1"],"V":["v","v:t","vt0","vt1"],"Rv":["rv","rvt0","rvt1"],"zhi":["u66s7lsL","u66s7lsw7","u66s7lsw2"],"zmid":["u66s7lsw3","u66s7lsw5","u66s7lsw9","u66s7lsw11"],"zlo":["u66s7lsw4","u66s7lsw6","u66s7lsw8","u66s7lsw10","u66s7lsw14","u66s7lsw12","u66s7lsw13"]},"moves":{},"route":[]}},{"id":"t66s8e","scene":"t66s8e","kind":"u66s8pq","lab":{"ax":"{t}","ay":"{v}［V］","w1":"{v}","t1":"{T}/4","t2":"{T}","y1":"{E}"},"viewbox":"91 175 789 417","band":{"want":"ひずんだ波形を整流形で測った時の指示","ans":"面積 ÷ 周期で平均値を出し、1.11 倍する","full":"整流形は、平均値を 1.11 倍した値を示す。ひずんだ波形でも、まず平均値を面積 ÷ 周期で出し、それを 1.11 倍する。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"周期の 4 分の 1 だけ高さ $E$、残りは 0 の波形を、整流形で測ります。","at":{"強調":1.0},"after":[],"emph":["W1"]}]},{"cap":null,"eqp":null,"vid":[15],"sents":[{"text":"1周期の面積は、高さ $E$ × 幅 $\\dfrac{T}{4}$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["W1","Y1","Ax"],"eq":[{"cont":false,"items":[["E \\times \\dfrac{T}{4}"]]}]}]},{"cap":null,"eqp":null,"vid":[15],"sents":[{"text":"〖面積を周期 $T$ で割る〗と、平均値です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["Ax","Y1"],"eq":[{"cont":false,"items":[["\\dfrac{E}{4}"]]}],"emphPre":["Ax"]}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"整流形は、平均値を 1.11 倍した値を示します。","at":{"道筋":1.0,"式":1.0,"答え":1.0,"強調":1.0},"after":["答え","強調"],"route":3,"eq":[{"cont":false,"items":[["1.11 \\times \\dfrac{E}{4}"]]}],"ans":true,"emph":["Y1"]}]}],"groups":{"Ax":["axx","axx:h","axy","axy:h","axt0","axt1","ayt0","ayt1","o","t1d","t2d","t1t0","t1t1","t2t0","t2t1"],"W1":["p0","n0","e0","f0","e0a","p1","n1","e1","f1","w1t0","w1t1"],"Y1":["y1d","y1t0","y1t1"]},"moves":{},"route":[]}},{"id":"t66s8x","scene":"t66s8x","kind":"u66s8pq","lab":{"ax":"{t}","ay":"{v}［V］","w1":"{v}","t1":"{T}/4","t2":"{T}","y1":"6 V"},"viewbox":"91 175 789 417","band":{"want":"整流形の電圧計の指示","known":"高さ $6\\,\\mathrm{V}$ が周期の 4 分の 1、残りは $0\\,\\mathrm{V}$","ans":"約 $1.67\\,\\mathrm{V}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"求めるのは、整流形の電圧計の指示です。","at":{"強調":1.0},"after":[],"emph":["W1"]}]},{"cap":null,"eqp":null,"vid":[15],"sents":[{"text":"面積を周期で割ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"emph":["W1","Y1","Ax"],"eq":[{"cont":false,"items":[["\\dfrac{6 \\times \\frac{T}{4}}{T} = 1.5\\,\\mathrm{V}"]]}],"emphPre":["W1","Y1"]}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"〖この平均値を〗1.11 倍します。","at":{"道筋":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"eq":[{"cont":false,"items":[["1.11 \\times 1.5 \\fallingdotseq 1.67\\,\\mathrm{V}"]]}],"ans":true}]}],"groups":{"Ax":["axx","axx:h","axy","axy:h","axt0","axt1","ayt0","ayt1","o","t1d","t2d","t1t0","t1t1","t2t0","t2t1"],"W1":["p0","n0","e0","f0","e0a","p1","n1","e1","f1","w1t0","w1t1"],"Y1":["y1d","y1t0","y1t1"]},"moves":{},"route":[]}},{"id":"t66s9e","scene":"t66s9e","kind":"u66s9os","lab":{"sv":"縦 1 目盛＝?","sh":"横 1 目盛＝?","w1":"","w2":""},"viewbox":"162 188 492 592","band":{"want":"オシロスコープの画面から電圧と周波数を読む","ans":"縦の目盛 × 垂直感度＝電圧、横の目盛 × 掃引時間＝時間","full":"縦の目盛の数に垂直感度（1 目盛が何 V か）を掛けると電圧、横の目盛の数に掃引時間（1 目盛が何 s か）を掛けると時間。山の高さから最大値、1周期の幅から周期を読み、周波数と実効値を出す。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[14],"sents":[{"text":"オシロスコープは、電圧の波形を目盛の格子の上に描きます。","at":{"強調":1.0},"after":[],"emph":["Grid","W1"]}]},{"cap":null,"eqp":null,"vid":[14],"sents":[{"text":"縦の目盛の数に、垂直感度（1 目盛が何 V か）を掛けると電圧です。山の高さから最大値を読みます。","at":{"道筋":0.694,"強調":0.694},"after":[],"route":1,"emph":["Amp"]}]},{"cap":null,"eqp":null,"vid":[14],"sents":[{"text":"横の目盛の数に、掃引時間（1 目盛が何 s か）を掛けると時間です。1周期の幅から周期 $T$ を読みます。","at":{"道筋":0.642,"強調":0.642},"after":[],"route":2,"emph":["Per"]}]},{"cap":null,"eqp":null,"vid":[14,15],"sents":[{"text":"〖読んだ周期と最大値から〗、周波数と実効値を出します。","at":{"道筋":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"eq":[{"cont":false,"items":[["f = \\dfrac{1}{T},\\;\\; V = \\dfrac{V_m}{\\sqrt{2}}"]]}],"ans":true}]}],"groups":{"Grid":["gx0","gx1","gx2","gx3","gx4","gx5","gx6","gx7","gx8","gx9","gx10","gy0","gy1","gy2","gy3","gy4","gy5","gy6","gy7","gy8","gy9","gy10","gc","svt0","svt1","sht0","sht1"],"W1":["w1l","w1t0","w1t1"],"Amp":["amp","amp:h","amp:h2"],"Per":["per","per:h","per:h2"]},"moves":{},"route":[]}},{"id":"t66s9x","scene":"t66s9x","kind":"u66s9os","lab":{"sv":"縦 1 目盛＝5 V","sh":"横 1 目盛＝2 ms","w1":"","w2":""},"viewbox":"162 188 492 592","band":{"want":"実効値と周波数","known":"山の高さ 4 目盛・垂直感度 $5\\,\\mathrm{V}$、1周期 5 目盛・掃引時間 $2\\,\\mathrm{ms}$","ans":"$14.1\\,\\mathrm{V}$・$100\\,\\mathrm{Hz}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[14],"sents":[{"text":"求めるのは、実効値と周波数です。","at":{"強調":1.0},"after":[],"emph":["W1"]}]},{"cap":null,"eqp":null,"vid":[14],"sents":[{"text":"山の高さは 4 目盛です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Amp"],"eq":[{"cont":false,"items":[["V_m = 4 \\times 5 = 20\\,\\mathrm{V}"]]}]}]},{"cap":null,"eqp":null,"vid":[15],"sents":[{"text":"〖この最大値を〗$\\sqrt{2}$ で割ります。","at":{"道筋":1.0,"式":1.0},"after":[],"route":2,"eq":[{"cont":false,"items":[["\\dfrac{20}{\\sqrt{2}} \\fallingdotseq 14.1\\,\\mathrm{V}"]]}]}]},{"cap":null,"eqp":null,"vid":[14],"sents":[{"text":"1周期は 5 目盛です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"emph":["Per"],"eq":[{"cont":false,"items":[["T = 5 \\times 2 = 10\\,\\mathrm{ms}"]]}]}]},{"cap":null,"eqp":null,"vid":[14],"sents":[{"text":"〖この周期を s に直して〗逆数にします。","at":{"道筋":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":4,"eq":[{"cont":false,"items":[["f = \\dfrac{1}{0.01} = 100\\,\\mathrm{Hz}"]]}],"ans":true}]}],"groups":{"Grid":["gx0","gx1","gx2","gx3","gx4","gx5","gx6","gx7","gx8","gx9","gx10","gy0","gy1","gy2","gy3","gy4","gy5","gy6","gy7","gy8","gy9","gy10","gc","svt0","svt1","sht0","sht1"],"W1":["w1l","w1t0","w1t1"],"Amp":["amp","amp:h","amp:h2"],"Per":["per","per:h","per:h2"]},"moves":{},"route":[]}},{"id":"t66s10e","scene":"t66s10e","kind":"u66s10tw","lab":{"w1":"{W}_1","w2":"{W}_2","ld":"三相の負荷","la":"a","lb":"b","lc":"c"},"viewbox":"142 195 916 457","band":{"want":"三相の負荷の電力を電力計2台で測る","ans":"2台の指示の和。逆に振れた方は引く","full":"線 a と線 c に電力計を入れ、それぞれの電圧の線を線 b につなぐ。三相の電力は2台の指示の和。片方が逆に振れた時は、つなぎ方を入れ替えて読み、その値を引く。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[25],"sents":[{"text":"三相3線式の負荷の電力を、電力計2台で測ります。二電力計法といいます。","at":{"強調":1.0},"after":[],"emph":["Load"]}]},{"cap":null,"eqp":null,"vid":[25],"sents":[{"text":"線 a と線 c に電力計を入れ、それぞれの電圧の線を線 b につなぎます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["W1","W2"]}]},{"cap":null,"eqp":null,"vid":[25],"sents":[{"text":"三相の電力は、2台の指示の和です。3倍などはしません。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["W1","W2"],"eq":[{"cont":false,"items":[["P = W_1 + W_2"]]}]}]},{"cap":null,"eqp":null,"vid":[25],"sents":[{"text":"片方の針が逆に振れた時は、〖つなぎ方を入れ替えて読み、その値を引きます〗。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["W2","W1"],"eq":[{"cont":false,"items":[["P = W_1 - W_2"]]}],"ans":true,"emphPre":["W2"]}]}],"groups":{"Lines":["la","la2","lat0","lat1","lb","lbt0","lbt1","lc","lc2","lct0","lct1"],"Load":["ldb","ldt0","ldt1"],"W1":["wm1","wm1:t","wv1","wb1","wj1","w1t0","w1t1"],"W2":["wm2","wm2:t","wv2","wb2","wj2","w2t0","w2t1"]},"moves":{},"route":[]}},{"id":"t66s10x","scene":"t66s10x","kind":"u66s10tw","lab":{"w1":"{W}_1=600 W","w2":"{W}_2=200 W（逆に振れた）","ld":"三相の負荷","la":"a","lb":"b","lc":"c"},"viewbox":"142 195 916 457","band":{"want":"三相の電力","known":"$W_1 = 600\\,\\mathrm{W}$、$W_2$ は逆に振れ、入れ替えて $200\\,\\mathrm{W}$","ans":"$400\\,\\mathrm{W}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[25],"sents":[{"text":"求めるのは、三相の負荷の電力です。","at":{"強調":1.0},"after":[],"emph":["Load"]}]},{"cap":null,"eqp":null,"vid":[25],"sents":[{"text":"$W_2$ は逆に振れたので、入れ替えて読んだ $200\\,\\mathrm{W}$ は引く側です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["W2"]}]},{"cap":null,"eqp":null,"vid":[25],"sents":[{"text":"〖$W_1$ から引きます〗。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["W1","W2"],"eq":[{"cont":false,"items":[["600 - 200 = 400\\,\\mathrm{W}"]]}],"ans":true}]}],"groups":{"Lines":["la","la2","lat0","lat1","lb","lbt0","lbt1","lc","lc2","lct0","lct1"],"Load":["ldb","ldt0","ldt1"],"W1":["wm1","wm1:t","wv1","wb1","wj1","w1t0","w1t1"],"W2":["wm2","wm2:t","wv2","wb2","wj2","w2t0","w2t1"]},"moves":{},"route":[]}},{"id":"t66s11e","scene":"t66s11e","kind":"u66s11s7","lab":{"s1":"可動コイル形","s2":"可動鉄片形","s3":"電流力計形","s4":"整流形","s5":"熱電対形","s6":"静電形","s7":"誘導形"},"viewbox":"25 246 915 443","band":{"want":"計器の文の正誤の決め方","ans":"どの計器か → その計器の決まり → 文と照らす","full":"まず文がどの計器（どの部品）の話かを決め、その計器の決まり（使える電流・示す値・トルク・つなぎ方）を思い出して、文と照らす。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"計器の文が正しいか、誤っているかを決めます。","at":{"強調":1.0},"after":[],"emph":["Syms"]}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"まず、文がどの計器の話かを決めます。分流器・倍率器・電位差計の話もあります。","at":{"道筋":1.0},"after":[],"route":1}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"〖その計器の決まり〗を思い出します。使える電流（直流・交流）、示す値（平均値・実効値）、トルク、つなぎ方です。","at":{"道筋":1.0},"after":[],"route":2}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"決まりと文を照らします。1語でも違えば誤りです。","at":{"道筋":1.0,"答え":1.0},"after":[],"route":3,"ans":true}]}],"groups":{"Syms":["y1a","y1b","s1t0","s1t1","y2a","y2b","y2c0","y2d0","y2c1","y2d1","s2t0","s2t1","y3a","y3b","y3c0","y3c1","s3t0","s3t1","y4a","y4b","y4e","y4ca","y4cb","s4t0","s4t1","y5a","y5b","y5d","y5e0","y5e1","y5ca","y5cb","s5t0","s5t1","y6a","y6b","y6c","y6d","y6e","y6f","s6t0","s6t1","y7a","y7b","y7c","s7t0","s7t1"],"Sym1":["y1a","y1b","s1t0","s1t1"],"Sym2":["y2a","y2b","y2c0","y2d0","y2c1","y2d1","s2t0","s2t1"],"Sym3":["y3a","y3b","y3c0","y3c1","s3t0","s3t1"],"Sym4":["y4a","y4b","y4e","y4ca","y4cb","s4t0","s4t1"],"Sym5":["y5a","y5b","y5d","y5e0","y5e1","y5ca","y5cb","s5t0","s5t1"],"Sym6":["y6a","y6b","y6c","y6d","y6e","y6f","s6t0","s6t1"],"Sym7":["y7a","y7b","y7c","s7t0","s7t1"]},"moves":{},"route":[]}},{"id":"t66s11x","scene":"t66s11x","kind":"u66s11s7","lab":{"s1":"可動コイル形","s2":"可動鉄片形","s3":"電流力計形","s4":"整流形","s5":"熱電対形","s6":"静電形","s7":"誘導形"},"viewbox":"25 246 915 443","band":{"want":"誤っている文","known":"可動コイル形・可動鉄片形・電流力計形・誘導形の文","ans":"可動コイル形の文"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"求めるのは、誤っている文です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"1つ目の文は、可動コイル形の話です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Sym1"]}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"〖可動コイル形の決まり〗は、直流専用で、平均値を示すことです。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["Sym1"]}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"文は「交流の実効値」⁠としています。決まりと違うので、誤りです。","at":{"道筋":1.0,"強調":1.0,"答え":1.0},"after":[],"route":3,"emph":["Sym1"],"ans":true}]}],"groups":{"Syms":["y1a","y1b","s1t0","s1t1","y2a","y2b","y2c0","y2d0","y2c1","y2d1","s2t0","s2t1","y3a","y3b","y3c0","y3c1","s3t0","s3t1","y4a","y4b","y4e","y4ca","y4cb","s4t0","s4t1","y5a","y5b","y5d","y5e0","y5e1","y5ca","y5cb","s5t0","s5t1","y6a","y6b","y6c","y6d","y6e","y6f","s6t0","s6t1","y7a","y7b","y7c","s7t0","s7t1"],"Sym1":["y1a","y1b","s1t0","s1t1"],"Sym2":["y2a","y2b","y2c0","y2d0","y2c1","y2d1","s2t0","s2t1"],"Sym3":["y3a","y3b","y3c0","y3c1","s3t0","s3t1"],"Sym4":["y4a","y4b","y4e","y4ca","y4cb","s4t0","s4t1"],"Sym5":["y5a","y5b","y5d","y5e0","y5e1","y5ca","y5cb","s5t0","s5t1"],"Sym6":["y6a","y6b","y6c","y6d","y6e","y6f","s6t0","s6t1"],"Sym7":["y7a","y7b","y7c","s7t0","s7t1"]},"moves":{},"route":[]}},{"id":"t66s12e","scene":"t66s12e","kind":"u66s12dg","lab":{"in":"測る量","cv":"入力変換","ad":"A-D 変換","s1":"標本化","s2":"量子化","s3":"符号化","ds":"表示","pc":"コンピュータ"},"viewbox":"36 28 548 614","band":{"want":"ディジタル計器の言葉","ans":"A-D 変換＝標本化 → 量子化 → 符号化。入力抵抗が大きい","full":"ディジタル計器は、測る量を A-D 変換で数字にして表示する。A-D 変換は 標本化 → 量子化 → 符号化。ディジタル電圧計の入力抵抗は大きく、回路から流れ込む電流は小さい。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"ディジタル計器は、測る量を数字にして表示します。","at":{"強調":1.0},"after":[],"emph":["In","Disp"]}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"数字にする所を A-⁠D 変換といいます。標本化 → 量子化 → 符号化の順です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["AD"]},{"text":"A-⁠D 変換器の1つに、二重積分形があります。入力を積分する時間と、基準の電圧で戻す時間で数えます。","at":{"強調":1.0},"after":[],"emph":["AD"]}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"標本化は、一定の周期で値を取り出すことです。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["Smp"]},{"text":"〖速さは、信号の最も高い周波数の2倍以上〗にします。周期の上限は、最高周波数で決まります。","at":{"強調":1.0},"after":[],"emph":["Smp"]}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"量子化は、連続的な値を何段階かの値で近似することです。値に誤差が出ます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":3,"emph":["Qnt"]},{"text":"符号化は、量子化した値を2進の符号にすることです。ディジタルの信号は、増幅しても崩れにくく、雑音に強いです。","at":{"強調":1.0},"after":[],"emph":["Enc","PC"]}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"ディジタル電圧計の入力抵抗は $10\\,\\mathrm{M\\Omega}$ ほどで、大きいです。アナログの電圧計は $20\\,\\mathrm{k\\Omega/V}$ などで、$10\\,\\mathrm{V}$ のレンジなら $200\\,\\mathrm{k\\Omega}$ です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":4,"emph":["In"]},{"text":"入力抵抗が大きいので、回路から流れ込む電流は小さいです。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"ディジタルマルチメータは、スイッチで電圧・電流・抵抗などを切り換えます。レンジを自動で切り換えるオートレンジもあり、コンピュータへ値を送れます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":5,"emph":["Disp","PC"]},{"text":"ディジタル周波数計は、決まった時間のパルスの数を数えます。","at":{},"after":[]},{"text":"〖ディジタルオシロスコープは、標本をためて波形を描きます〗。1回だけの信号も記録できます。FFT は周波数の成分を見る機能です。","at":{"答え":1.0},"after":[],"ans":true}]}],"groups":{"In":["inb","int0","int1","a1","a1:h"],"Conv":["cvb","cvt0","cvt1","a2","a2:h"],"AD":["adb","adt0","adt1","s1b","s1t0","s1t1","sa0","sa0:h","s2b","s2t0","s2t1","sa1","sa1:h","s3b","s3t0","s3t1"],"Smp":["s1b","s1t0","s1t1"],"Qnt":["s2b","s2t0","s2t1"],"Enc":["s3b","s3t0","s3t1"],"Disp":["a3","a3:h","dsb","dst0","dst1"],"PC":["a4","a4:h","pcb","pct0","pct1"]},"moves":{},"route":[]}},{"id":"t66s12x","scene":"t66s12x","kind":"u66s12dg","lab":{"in":"測る量","cv":"入力変換","ad":"A-D 変換","s1":"標本化","s2":"量子化","s3":"符号化","ds":"表示","pc":"コンピュータ"},"viewbox":"36 28 548 614","band":{"want":"誤っている文","known":"標本化・量子化・符号化・入力抵抗の文","ans":"量子化の文"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"求めるのは、誤っている文です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"1つ目の文は、量子化の話です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Qnt"]}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"〖量子化は、何段階かの値で近似すること〗です。近似なので、値に誤差が出ます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["Qnt"]}]},{"cap":null,"eqp":null,"vid":[39],"sents":[{"text":"文は「誤差は出ない」⁠としています。決まりと違うので、誤りです。","at":{"道筋":1.0,"強調":1.0,"答え":1.0},"after":[],"route":3,"emph":["Qnt"],"ans":true}]}],"groups":{"In":["inb","int0","int1","a1","a1:h"],"Conv":["cvb","cvt0","cvt1","a2","a2:h"],"AD":["adb","adt0","adt1","s1b","s1t0","s1t1","sa0","sa0:h","s2b","s2t0","s2t1","sa1","sa1:h","s3b","s3t0","s3t1"],"Smp":["s1b","s1t0","s1t1"],"Qnt":["s2b","s2t0","s2t1"],"Enc":["s3b","s3t0","s3t1"],"Disp":["a3","a3:h","dsb","dst0","dst1"],"PC":["a4","a4:h","pcb","pct0","pct1"]},"moves":{},"route":[]}}],"secs":[{"ex":{"text":"図のように、内部抵抗 $9\\,\\Omega$・最大目盛 $10\\,\\mathrm{mA}$ の電流計に分流器 $R$ を並列につなぎ、$100\\,\\mathrm{mA}$ まで測れるようにします。分流器 $R$ は何 Ω ですか。","fig":{"kind":"u66s1shq","L":{"src":"{E}","a":"","r":"{r}=9 Ω","rs":"{R}","rl":"負荷","i":"{I}=100 mA","ia":"{I}_a=10 mA","is":"{I}_R"},"P":{}},"ch":[{"t":"$0.9\\,\\Omega$","v":0.9,"why":"内部抵抗を倍率 10 で割った（分流器に流すのは 10 倍でなく 9 倍）"},{"t":"$1\\,\\Omega$","v":1,"why":""},{"t":"$9\\,\\Omega$","v":9,"why":"計器の電圧を、分流器に流す $90\\,\\mathrm{mA}$ でなく計器の $10\\,\\mathrm{mA}$ で割った"},{"t":"$81\\,\\Omega$","v":81,"why":"直列につなぐ倍率器の形 $(m-1)r$ にした（分流器は並列）"}],"ans":1}},{"ex":{"text":"図のように、最大目盛 $10\\,\\mathrm{V}$・内部抵抗 $10\\,\\mathrm{k\\Omega}$ の電圧計に倍率器 $R_m$ を直列につなぎ、$50\\,\\mathrm{V}$ まで測れるようにします。倍率器 $R_m$ は何 kΩ ですか。","fig":{"kind":"u66s2mu","L":{"src":"{E}","v":"","rv":"{r}_v=10 kΩ","rm":"{R}_m","rl":"負荷"},"P":{}},"ch":[{"t":"$2.5\\,\\mathrm{k\\Omega}$","v":2.5,"why":"並列につなぐ分流器の形 $\\dfrac{r_v}{m-1}$ にした（倍率器は直列）"},{"t":"$10\\,\\mathrm{k\\Omega}$","v":10,"why":"倍率を使わず、内部抵抗のままにした"},{"t":"$40\\,\\mathrm{k\\Omega}$","v":40,"why":""},{"t":"$50\\,\\mathrm{k\\Omega}$","v":50,"why":"全体の抵抗 $m r_v$ で止めた（計器の分 $10\\,\\mathrm{k\\Omega}$ を引いていない）"}],"ans":2}},{"ex":{"text":"図のように、最大目盛 $5\\,\\mathrm{A}$・内部抵抗 $0.02\\,\\Omega$ の電流計 $A_1$ と、最大目盛 $10\\,\\mathrm{A}$・内部抵抗 $0.008\\,\\Omega$ の電流計 $A_2$ を並列にします。2台とも最大目盛を超えずに測れる電流の最大は何 A ですか。","fig":{"kind":"u66s3paq","L":{"src":"{E}","a1":"","a2":"","r1":"{r}_1=0.02 Ω","r2":"{r}_2=0.008 Ω","rl":"負荷","i":"{I}","i1":"{I}_1","i2":"{I}_2"},"P":{}},"ch":[{"t":"$10\\,\\mathrm{A}$","v":10,"why":"大きい方の計器だけの最大目盛にした"},{"t":"$14\\,\\mathrm{A}$","v":14,"why":""},{"t":"$15\\,\\mathrm{A}$","v":15,"why":"2台とも最大目盛まで振れるとして足した（電流は内部抵抗の逆比に分かれる）"},{"t":"$17.5\\,\\mathrm{A}$","v":17.5,"why":"$A_1$ を最大にした時、$A_2$ が最大目盛を超えるのを確かめていない"}],"ans":1}},{"ex":{"text":"図のブリッジで、$R_1 = 2\\,\\mathrm{k\\Omega}$、$R_2 = 4\\,\\mathrm{k\\Omega}$、$R_4 = 1\\,\\mathrm{k\\Omega}$ です。$4\\,\\mathrm{k\\Omega}$ のすべり抵抗器の接点 c をちょうど真ん中（$R_{ac} = R_{bc} = 2\\,\\mathrm{k\\Omega}$）にした時、検流計が 0 になりました。$R_x$ は何 kΩ ですか。","fig":{"kind":"u66s4br","L":{"src":"{E}","g":"","r1":"{R}_1=2 kΩ","r2":"{R}_2=4 kΩ","r4":"{R}_4=1 kΩ","rx":"{R}_x","rac":"{R}_ac=2 kΩ","rbc":"{R}_bc=2 kΩ"},"P":{}},"ch":[{"t":"$2\\,\\mathrm{k\\Omega}$","v":2,"why":"すべり抵抗器を辺に足していない（$R_1 R_x = R_2 R_4$ にした）"},{"t":"$4\\,\\mathrm{k\\Omega}$","v":4,"why":""},{"t":"$6\\,\\mathrm{k\\Omega}$","v":6,"why":"$R_x + R_{bc}$ で止めた（$R_{bc}$ を引いていない）"},{"t":"$8\\,\\mathrm{k\\Omega}$","v":8,"why":"$R_{bc}$ を引かずに足した"}],"ans":1}},{"ex":{"text":"図の電位差計で、$20\\,\\mathrm{cm}$・$10\\,\\Omega$ のすべり抵抗器に $0.1\\,\\mathrm{A}$ を流します。接点 c を a から $12\\,\\mathrm{cm}$ の所にした時、検流計が 0 になりました。電池の電圧 $E_x$ は何 V ですか。","fig":{"kind":"u66s5pt","L":{"src":"{E}_0","ra":"{R}_ac（12 cm）","rb":"{R}_cb（8 cm）","ex":"{E}_x","g":"","i":"{I}=0.1 A"},"P":{}},"ch":[{"t":"$0.4\\,\\mathrm{V}$","v":0.4,"why":"残りの $8\\,\\mathrm{cm}$ の側の電圧にした"},{"t":"$0.6\\,\\mathrm{V}$","v":0.6,"why":""},{"t":"$1\\,\\mathrm{V}$","v":1,"why":"すべり抵抗器の全体の電圧にした（長さの比で分けていない）"},{"t":"$1.2\\,\\mathrm{V}$","v":1.2,"why":"長さの $12\\,\\mathrm{cm}$ をそのまま $\\Omega$ にした（抵抗に直していない）"}],"ans":1}},{"ex":{"text":"真の値が $31.25\\,\\Omega$ の抵抗を測ると、$31.75\\,\\Omega$ でした。誤差率は何 % ですか。","fig":{"kind":"u66s6ms","L":{"src":"{E}","a":"","v":"","r":"{R}=31.25 Ω"},"P":{}},"ch":[{"t":"$0.016\\,\\%$","v":0.016,"why":"100 を掛けていない（百分率にしていない）"},{"t":"$0.5\\,\\%$","v":0.5,"why":"誤差の $0.5\\,\\Omega$ で止めた（真の値で割っていない）"},{"t":"$1.57\\,\\%$","v":1.57,"why":"測った値の $31.75$ で割った（割るのは真の値）"},{"t":"$1.6\\,\\%$","v":1.6,"why":""}],"ans":3}},{"ex":{"text":"図の電流計の内部抵抗は $0.5\\,\\Omega$ で、$2\\,\\mathrm{A}$ が流れています。電流計の電力損失は何 W ですか。","fig":{"kind":"u66s7ls","L":{"src":"{E}","a":"","v":"","ra":"{r}_a=0.5 Ω","rv":"{r}_v","rl":"負荷","i":"{I}=2 A"},"P":{}},"ch":[{"t":"$1\\,\\mathrm{W}$","v":1,"why":"2乗にしていない（$I r_a$ は電圧）"},{"t":"$2\\,\\mathrm{W}$","v":2,"why":""},{"t":"$4\\,\\mathrm{W}$","v":4,"why":"$I^2$ で止めた（内部抵抗を掛けていない）"},{"t":"$8\\,\\mathrm{W}$","v":8,"why":"$\\dfrac{V^2}{R}$ の形に電流を入れた"}],"ans":1}},{"ex":{"text":"図のように、周期の 4 分の 1 は $6\\,\\mathrm{V}$、残りは $0\\,\\mathrm{V}$ の波形を、整流形の電圧計で測ります。目盛は正弦波の実効値になるように作られています。電圧計の指示は、およそ何 V ですか。","fig":{"kind":"u66s8pq","L":{"ax":"{t}","ay":"{v}［V］","w1":"{v}","t1":"{T}/4","t2":"{T}","y1":"6 V"},"P":{}},"ch":[{"t":"$1.5\\,\\mathrm{V}$","v":1.5,"why":"平均値で止めた（1.11 倍していない）"},{"t":"$1.67\\,\\mathrm{V}$","v":1.67,"why":""},{"t":"$3\\,\\mathrm{V}$","v":3,"why":"実効値（2乗の平均の平方根）を出した。整流形は平均値を 1.11 倍した値を示す"},{"t":"$6.66\\,\\mathrm{V}$","v":6.66,"why":"面積を周期で割っていない（高さを 1.11 倍した）"}],"ans":1}},{"ex":{"text":"図のオシロスコープの画面で、垂直感度は 1 目盛 $5\\,\\mathrm{V}$、掃引時間は 1 目盛 $2\\,\\mathrm{ms}$ です。正弦波の実効値と周波数の組はどれですか。","fig":{"kind":"u66s9os","L":{"sv":"縦 1 目盛＝5 V","sh":"横 1 目盛＝2 ms","w1":"","w2":""},"P":{}},"ch":[{"t":"$14.1\\,\\mathrm{V}$・$10\\,\\mathrm{Hz}$","v":"r10","why":"周期を $10\\,\\mathrm{ms}$ のまま s に直さずに逆数にした"},{"t":"$14.1\\,\\mathrm{V}$・$100\\,\\mathrm{Hz}$","v":"r100","why":""},{"t":"$20\\,\\mathrm{V}$・$100\\,\\mathrm{Hz}$","v":"m100","why":"最大値で止めた（$\\sqrt{2}$ で割っていない）"},{"t":"$28.3\\,\\mathrm{V}$・$100\\,\\mathrm{Hz}$","v":"x100","why":"$\\sqrt{2}$ で割らずに掛けた"}],"ans":1}},{"ex":{"text":"図の二電力計法で、$W_1$ は $600\\,\\mathrm{W}$ を示しました。$W_2$ は逆に振れたので、つなぎ方を入れ替えると $200\\,\\mathrm{W}$ を示しました。三相の負荷の電力は何 W ですか。","fig":{"kind":"u66s10tw","L":{"w1":"{W}_1=600 W","w2":"{W}_2=200 W（逆に振れた）","ld":"三相の負荷","la":"a","lb":"b","lc":"c"},"P":{}},"ch":[{"t":"$400\\,\\mathrm{W}$","v":400,"why":""},{"t":"$600\\,\\mathrm{W}$","v":600,"why":"$W_1$ だけにした（$W_2$ の分を引いていない）"},{"t":"$800\\,\\mathrm{W}$","v":800,"why":"逆に振れた方も足した（引く）"},{"t":"$1200\\,\\mathrm{W}$","v":1200,"why":"3倍した（二電力計法は2台の指示をそのまま足し引きする）"}],"ans":0}},{"ex":{"text":"次の文のうち、誤っているものはどれですか。","fig":{"kind":"u66s11s7","L":{"s1":"可動コイル形","s2":"可動鉄片形","s3":"電流力計形","s4":"整流形","s5":"熱電対形","s6":"静電形","s7":"誘導形"},"P":{}},"ch":[{"t":"可動コイル形は、交流の実効値を示す","v":"mc","why":""},{"t":"可動鉄片形は主に交流で使い、実効値を示す","v":"mi","why":"これは正しい（44-3）"},{"t":"電流力計形は直流にも交流にも使え、主に電力計として使う","v":"dy","why":"これは正しい（44-4）"},{"t":"誘導形は交流専用で、トルクは電力に比例する","v":"id","why":"これは正しい（44-7）"}],"ans":0}},{"ex":{"text":"ディジタル計器についての次の文のうち、誤っているものはどれですか。","fig":{"kind":"u66s12dg","L":{"in":"測る量","cv":"入力変換","ad":"A-D 変換","s1":"標本化","s2":"量子化","s3":"符号化","ds":"表示","pc":"コンピュータ"},"P":{}},"ch":[{"t":"量子化をしても、値に誤差は出ない","v":"qz","why":""},{"t":"標本化の速さは、信号の最も高い周波数の2倍以上にする","v":"sp","why":"これは正しい"},{"t":"符号化では、量子化した値を2進の符号にする","v":"cd","why":"これは正しい"},{"t":"ディジタル電圧計の入力抵抗は大きく、回路から流れ込む電流は小さい","v":"ri","why":"これは正しい"}],"ans":0}}],"past":[]}};
});
