/* 単元57「交流のつなぎ（2つ）」（textbook/make_tb.py が作る。手で直さない） */
TB_REG(57, function(H){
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
// ---- 57-1 電流から Z、三平方を逆に の図（※ textbook/gen/make_section.py が textbook/gen/data/u57_s1.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U57S1K = {
  zt: {"vars":[],"items":[{"t":"w","id":"u57s1ztL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u57s1ztRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u57s1ztw1","pts":[[478,360],[615.33,360]],"vis":[],"dash":0},{"t":"w","id":"u57s1ztw2","pts":[[675.33,360],[847.67,360]],"vis":[],"dash":0},{"t":"w","id":"u57s1ztw3","pts":[[907.67,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[762,608.92,null],"f":"ac"},{"t":"r","k":"r","x":645.33,"y":360,"dir":"h","vis":[],"lab":[645.33,310.14,null]},{"t":"ind","k":"l","x":877.67,"y":360,"dir":"h","vis":[],"lab":[877.67,310.14,null],"f":"ind","cd":1},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"f":"ln","id":"frmx1","pts":[[229.5,704],[1029.5,704],[1029.5,1364],[229.5,1364]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":429.5,"Oy":1034,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:P","L0:N",1,[]],["R","r","L0:P","L0:n1",1,[]],["R","l","L0:n1","L0:N",0,[]]]}
};
function tbU57s1zt(d, p, L){ tbFig_Draw(d, p, L, U57S1K.zt); }
// ---- 57-2 周波数が変わった後の電流 の図（※ textbook/gen/make_section.py が textbook/gen/data/u57_s2.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U57S2K = {
  zc: {"vars":[],"items":[{"t":"w","id":"u57s2zcL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u57s2zcRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u57s2zcw1","pts":[[478,360],[615.33,360]],"vis":[],"dash":0},{"t":"w","id":"u57s2zcw2","pts":[[675.33,360],[847.67,360]],"vis":[],"dash":0},{"t":"w","id":"u57s2zcw3","pts":[[907.67,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[762,608.92,null],"f":"ac"},{"t":"r","k":"r","x":645.33,"y":360,"dir":"h","vis":[],"lab":[645.33,309.92,null]},{"t":"cap","k":"c","x":877.67,"y":360,"dir":"h","vis":[],"lab":[877.67,303.92,null],"fh":1,"f":"cap","F":62.2},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"f":"ln","id":"frmx1","pts":[[228,704],[1028,704],[1028,1364],[228,1364]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":428,"Oy":1034,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:P","L0:N",1,[]],["R","r","L0:P","L0:n1",1,[]],["R","c","L0:n1","L0:N",1,[]]]},
  zl: {"vars":[],"items":[{"t":"w","id":"u57s2zlL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u57s2zlRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u57s2zlw1","pts":[[478,360],[615.33,360]],"vis":[],"dash":0},{"t":"w","id":"u57s2zlw2","pts":[[675.33,360],[847.67,360]],"vis":[],"dash":0},{"t":"w","id":"u57s2zlw3","pts":[[907.67,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[762,604.04,null],"f":"ac"},{"t":"r","k":"r","x":645.33,"y":360,"dir":"h","vis":[],"lab":[645.33,310.08,null]},{"t":"ind","k":"l","x":877.67,"y":360,"dir":"h","vis":[],"lab":[877.67,310.08,null],"f":"ind","cd":1},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"f":"ln","id":"frmx1","pts":[[228.5,704],[1028.5,704],[1028.5,1364],[228.5,1364]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":428.5,"Oy":1034,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:P","L0:N",1,[]],["R","r","L0:P","L0:n1",1,[]],["R","l","L0:n1","L0:N",0,[]]]}
};
function tbU57s2zc(d, p, L){ tbFig_Draw(d, p, L, U57S2K.zc); }
function tbU57s2zl(d, p, L){ tbFig_Draw(d, p, L, U57S2K.zl); }
// ---- 57-3 力率から三角形の辺 の図（※ textbook/gen/make_section.py が textbook/gen/data/u57_s3.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U57S3K = {
  zt: {"vars":[],"items":[{"t":"w","id":"u57s3ztL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u57s3ztRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u57s3ztw1","pts":[[478,360],[615.33,360]],"vis":[],"dash":0},{"t":"w","id":"u57s3ztw2","pts":[[675.33,360],[847.67,360]],"vis":[],"dash":0},{"t":"w","id":"u57s3ztw3","pts":[[907.67,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[762,608.5,null],"f":"ac"},{"t":"r","k":"r","x":645.33,"y":360,"dir":"h","vis":[],"lab":[645.33,310.14,null]},{"t":"ind","k":"l","x":877.67,"y":360,"dir":"h","vis":[],"lab":[877.67,310.14,null],"f":"ind","cd":1},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"f":"ln","id":"frmx1","pts":[[286,704],[1086,704],[1086,1364],[286,1364]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":486,"Oy":1034,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:P","L0:N",1,[]],["R","r","L0:P","L0:n1",1,[]],["R","l","L0:n1","L0:N",0,[]]]}
};
function tbU57s3zt(d, p, L){ tbFig_Draw(d, p, L, U57S3K.zt); }
// ---- 57-4 位相差からリアクタンス の図（※ textbook/gen/make_section.py が textbook/gen/data/u57_s4.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U57S4K = {
  zt: {"vars":[],"items":[{"t":"w","id":"u57s4ztL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u57s4ztRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u57s4ztw1","pts":[[478,360],[615.33,360]],"vis":[],"dash":0},{"t":"w","id":"u57s4ztw2","pts":[[675.33,360],[847.67,360]],"vis":[],"dash":0},{"t":"w","id":"u57s4ztw3","pts":[[907.67,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[770,599.9,null],"f":"ac"},{"t":"r","k":"r","x":645.33,"y":360,"dir":"h","vis":[],"lab":[645.33,309.95,null]},{"t":"cap","k":"c","x":877.67,"y":360,"dir":"h","vis":[],"lab":[877.67,303.95,null],"fh":1,"f":"cap","F":62.2},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"f":"ln","id":"frmx1","pts":[[330.5,704],[1130.5,704],[1130.5,1364],[330.5,1364]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":530.5,"Oy":1034,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:P","L0:N",1,[]],["R","r","L0:P","L0:n1",1,[]],["R","c","L0:n1","L0:N",1,[]]]}
};
function tbU57s4zt(d, p, L){ tbFig_Draw(d, p, L, U57S4K.zt); }
// ---- 57-5 無効電力から抵抗 の図（※ textbook/gen/make_section.py が textbook/gen/data/u57_s5.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U57S5K = {
  zs: {"vars":[],"items":[{"t":"w","id":"u57s5zsL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u57s5zsRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u57s5zsw1","pts":[[478,360],[615.33,360]],"vis":[],"dash":0},{"t":"w","id":"u57s5zsw2","pts":[[675.33,360],[847.67,360]],"vis":[],"dash":0},{"t":"w","id":"u57s5zsw3","pts":[[907.67,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[762,608.92,null],"f":"ac"},{"t":"r","k":"r","x":645.33,"y":360,"dir":"h","vis":[],"lab":[645.33,310.14,null]},{"t":"ind","k":"l","x":877.67,"y":360,"dir":"h","vis":[],"lab":[877.67,310.14,null],"f":"ind","cd":1},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"f":"ln","id":"frmx1","pts":[[229.5,704],[1029.5,704],[1029.5,1364],[229.5,1364]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":429.5,"Oy":1034,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:P","L0:N",1,[]],["R","r","L0:P","L0:n1",1,[]],["R","l","L0:n1","L0:N",0,[]]]}
};
function tbU57s5zs(d, p, L){ tbFig_Draw(d, p, L, U57S5K.zs); }
// ---- 57-6 電流から抵抗の電力 の図（※ textbook/gen/make_section.py が textbook/gen/data/u57_s6.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U57S6K = {
  zt: {"vars":[],"items":[{"t":"w","id":"u57s6ztL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u57s6ztRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u57s6ztw1","pts":[[478,360],[615.33,360]],"vis":[],"dash":0},{"t":"w","id":"u57s6ztw2","pts":[[675.33,360],[847.67,360]],"vis":[],"dash":0},{"t":"w","id":"u57s6ztw3","pts":[[907.67,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[762,608.5,null],"f":"ac"},{"t":"r","k":"r","x":645.33,"y":360,"dir":"h","vis":[],"lab":[645.33,310.14,null]},{"t":"ind","k":"l","x":877.67,"y":360,"dir":"h","vis":[],"lab":[877.67,310.14,null],"f":"ind","cd":1},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"f":"ln","id":"frmx1","pts":[[246.5,704],[1046.5,704],[1046.5,1364],[246.5,1364]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":446.5,"Oy":1034,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:P","L0:N",1,[]],["R","r","L0:P","L0:n1",1,[]],["R","l","L0:n1","L0:N",0,[]]]}
};
function tbU57s6zt(d, p, L){ tbFig_Draw(d, p, L, U57S6K.zt); }
// ---- 57-7 共振の時のコイルの電圧 の図（※ textbook/gen/make_section.py が textbook/gen/data/u57_s7.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U57S7K = {
  sr: {"vars":[],"items":[{"t":"w","id":"u57s7srL","pts":[[478,360],[1046.41,360]],"vis":[],"dash":0},{"t":"w","id":"u57s7srw2","pts":[[478,850],[1046.41,850]],"vis":[],"dash":0},{"t":"w","id":"u57s7srw3","pts":[[478,360],[478,593]],"vis":[],"dash":0},{"t":"w","id":"u57s7srw4","pts":[[478,617],[478,850]],"vis":[],"dash":0},{"t":"w","id":"u57s7srw5","pts":[[1046.41,360],[1046.41,411.67]],"vis":[],"dash":0},{"t":"w","id":"u57s7srw6","pts":[[1046.41,471.67],[1046.41,523.33]],"vis":[],"dash":0},{"t":"w","id":"u57s7srw7","pts":[[1046.41,523.33],[1046.41,575]],"vis":[],"dash":0},{"t":"w","id":"u57s7srw8","pts":[[1046.41,635],[1046.41,686.67]],"vis":[],"dash":0},{"t":"w","id":"u57s7srw9","pts":[[1046.41,686.67],[1046.41,738.33]],"vis":[],"dash":0},{"t":"w","id":"u57s7srw10","pts":[[1046.41,798.33],[1046.41,850]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":593,"xm":478,"ym":617,"vis":[],"side":-1,"lab":[517.06,605,"start"],"f":"ac"},{"t":"r","k":"r","x":1046.41,"y":441.67,"dir":"v","vis":[],"lab":[1025.35,441.67,"end"]},{"t":"ind","k":"l","x":1046.41,"y":605,"dir":"v","vis":[],"lab":[1067.47,605,"start"],"f":"ind","cd":1},{"t":"v","k":"vl","x":1046.41,"y":605,"dir":"v","side":-1,"hi":-1,"vis":[],"elem":"l","lab":[961.41,605,"end"]},{"t":"cap","k":"c","x":1046.41,"y":768.33,"dir":"v","vis":[],"lab":[1019.35,768.33,"end"],"fh":1,"f":"cap","F":51},{"t":"i","k":"i","x0":461,"y0":581.5,"x1":461,"y1":541.5,"lab":[443.94,561.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src","vl"],"bands":"never","pts":[],"net":[["E","src","n1","n3",1,[]],["R","r","n1","n5",1,[]],["R","l","n5","n6",0,[]],["R","c","n6","n3",1,[]]]}
};
function tbU57s7sr(d, p, L){ tbFig_Draw(d, p, L, U57S7K.sr); }
// ---- 57-8 電流が最大・最小なら共振 の図（※ textbook/gen/make_section.py が textbook/gen/data/u57_s8.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U57S8K = {
  sr: {"vars":[],"items":[{"t":"w","id":"u57s8srL","pts":[[478,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u57s8srw2","pts":[[478,800],[1045,800]],"vis":[],"dash":0},{"t":"w","id":"u57s8srw3","pts":[[478,360],[478,568]],"vis":[],"dash":0},{"t":"w","id":"u57s8srw4","pts":[[478,592],[478,800]],"vis":[],"dash":0},{"t":"w","id":"u57s8srw5","pts":[[1045,360],[1045,403.33]],"vis":[],"dash":0},{"t":"w","id":"u57s8srw6","pts":[[1045,463.33],[1045,506.67]],"vis":[],"dash":0},{"t":"w","id":"u57s8srw7","pts":[[1045,506.67],[1045,550]],"vis":[],"dash":0},{"t":"w","id":"u57s8srw8","pts":[[1045,610],[1045,653.33]],"vis":[],"dash":0},{"t":"w","id":"u57s8srw9","pts":[[1045,653.33],[1045,696.67]],"vis":[],"dash":0},{"t":"w","id":"u57s8srw10","pts":[[1045,756.67],[1045,800]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":568,"xm":478,"ym":592,"vis":[],"side":-1,"lab":[515.93,580,"start"],"f":"ac"},{"t":"r","k":"r","x":1045,"y":433.33,"dir":"v","vis":[],"lab":[1025.07,433.33,"end"]},{"t":"ind","k":"l","x":1045,"y":580,"dir":"v","vis":[],"lab":[1025.07,580,"end"],"f":"ind","cd":1},{"t":"cap","k":"c","x":1045,"y":726.67,"dir":"v","vis":[],"lab":[1019.07,726.67,"end"],"fh":1,"f":"cap","F":32.2},{"t":"i","k":"i","x0":461,"y0":556.5,"x1":461,"y1":516.5,"lab":[445.07,536.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n3",1,[]],["R","r","n1","n5",1,[]],["R","l","n5","n6",0,[]],["R","c","n6","n3",1,[]]]},
  pr: {"vars":[],"items":[{"t":"w","id":"u57s8prL","pts":[[478,360],[684.23,360]],"vis":[],"dash":0},{"t":"w","id":"u57s8prw2","pts":[[478,580],[684.23,580]],"vis":[],"dash":0},{"t":"w","id":"u57s8prw3","pts":[[684.23,360],[970.54,360]],"vis":[],"dash":0},{"t":"w","id":"u57s8prw4","pts":[[684.23,580],[970.54,580]],"vis":[],"dash":0},{"t":"w","id":"u57s8prw5","pts":[[970.54,360],[1390.88,360]],"vis":[],"dash":0},{"t":"w","id":"u57s8prw6","pts":[[970.54,580],[1390.88,580]],"vis":[],"dash":0},{"t":"w","id":"u57s8prw7","pts":[[478,360],[478,458]],"vis":[],"dash":0},{"t":"w","id":"u57s8prw8","pts":[[478,482],[478,580]],"vis":[],"dash":0},{"t":"w","id":"u57s8prw9","pts":[[684.23,360],[684.23,440]],"vis":[],"dash":0},{"t":"w","id":"u57s8prw10","pts":[[684.23,500],[684.23,580]],"vis":[],"dash":0},{"t":"w","id":"u57s8prw11","pts":[[970.54,360],[970.54,440]],"vis":[],"dash":0},{"t":"w","id":"u57s8prw12","pts":[[970.54,500],[970.54,580]],"vis":[],"dash":0},{"t":"w","id":"u57s8prw13","pts":[[1390.88,360],[1390.88,440]],"vis":[],"dash":0},{"t":"w","id":"u57s8prw14","pts":[[1390.88,500],[1390.88,580]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[],"side":-1,"lab":[515.62,470,"start"],"f":"ac"},{"t":"r","k":"r","x":684.23,"y":470,"dir":"v","vis":[],"lab":[703.85,470,"start"]},{"t":"ind","k":"l","x":970.54,"y":470,"dir":"v","vis":[],"lab":[990.16,470,"start"],"f":"ind","cd":1},{"t":"cap","k":"c","x":1390.88,"y":470,"dir":"v","vis":[],"lab":[1365.26,470,"end"],"fh":1,"f":"cap","F":27},{"t":"d","id":"u57s8prj4","x":684.23,"y":360,"vis":[]},{"t":"d","id":"u57s8prj7","x":684.23,"y":580,"vis":[]},{"t":"d","id":"u57s8prj8","x":970.54,"y":360,"vis":[]},{"t":"d","id":"u57s8prj11","x":970.54,"y":580,"vis":[]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[445.38,426.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n5",1,[]],["R","r","n1","n5",1,[]],["R","l","n1","n5",0,[]],["R","c","n1","n5",1,[]]]}
};
function tbU57s8sr(d, p, L){ tbFig_Draw(d, p, L, U57S8K.sr); }
function tbU57s8pr(d, p, L){ tbFig_Draw(d, p, L, U57S8K.pr); }
// ---- 57-9 合成した C で共振 の図（※ textbook/gen/make_section.py が textbook/gen/data/u57_s9.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U57S9K = {
  lc: {"vars":[],"items":[{"t":"w","id":"u57s9lcL","pts":[[478,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u57s9lcw2","pts":[[478,800],[1045,800]],"vis":[],"dash":0},{"t":"w","id":"u57s9lcw3","pts":[[478,360],[478,568]],"vis":[],"dash":0},{"t":"w","id":"u57s9lcw4","pts":[[478,592],[478,800]],"vis":[],"dash":0},{"t":"w","id":"u57s9lcw5","pts":[[1045,360],[1045,403.33]],"vis":[],"dash":0},{"t":"w","id":"u57s9lcw6","pts":[[1045,463.33],[1045,506.67]],"vis":[],"dash":0},{"t":"w","id":"u57s9lcw7","pts":[[1045,506.67],[1045,550]],"vis":[],"dash":0},{"t":"w","id":"u57s9lcw8","pts":[[1045,610],[1045,653.33]],"vis":[],"dash":0},{"t":"w","id":"u57s9lcw9","pts":[[1045,653.33],[1045,696.67]],"vis":[],"dash":0},{"t":"w","id":"u57s9lcw10","pts":[[1045,756.67],[1045,800]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":568,"xm":478,"ym":592,"vis":[],"side":-1,"lab":[515.96,580,"start"],"f":"ac"},{"t":"ind","k":"l","x":1045,"y":433.33,"dir":"v","vis":[],"lab":[1025.04,433.33,"end"],"f":"ind","cd":1},{"t":"cap","k":"c1","x":1045,"y":580,"dir":"v","vis":[],"lab":[1019.04,580,"end"],"fh":1,"f":"cap","F":32.7},{"t":"cap","k":"c2","x":1045,"y":726.67,"dir":"v","vis":[],"lab":[1019.04,726.67,"end"],"fh":1,"f":"cap","F":32.7},{"t":"i","k":"i","x0":461,"y0":556.5,"x1":461,"y1":516.5,"lab":[445.04,536.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n3",1,[]],["R","l","n1","n5",0,[]],["R","c1","n5","n6",1,[]],["R","c2","n6","n3",1,[]]]}
};
function tbU57s9lc(d, p, L){ tbFig_Draw(d, p, L, U57S9K.lc); }
// ---- 57-10 電流を同相の分と遅れ分に分ける の図（※ textbook/gen/make_section.py が textbook/gen/data/u57_s10.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U57S10K = {
  ph: {"vars":[],"items":[{"f":"ln","id":"frm","pts":[[100,100],[900,100],[900,760],[100,760]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"ph","sfx":"","Ox":300,"Oy":430,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU57s10ph(d, p, L){ tbFig_Draw(d, p, L, U57S10K.ph); }
// ---- 57-11 周波数の違う物は2乗で足す の図（※ textbook/gen/make_section.py が textbook/gen/data/u57_s11.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U57S11K = {
  rr: {"vars":[],"items":[{"t":"w","id":"u57s11rrL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u57s11rrRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u57s11rrw1","pts":[[478,360],[731.5,360]],"vis":[],"dash":0},{"t":"w","id":"u57s11rrw2","pts":[[791.5,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[762,599.21,null],"f":"ac"},{"t":"r","k":"r","x":761.5,"y":360,"dir":"h","vis":[],"lab":[761.5,329.03,null]},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","P","N",1,[]],["R","r","P","N",1,[]]]}
};
function tbU57s11rr(d, p, L){ tbFig_Draw(d, p, L, U57S11K.rr); }
// ---- 57-12 文の正誤 の図（※ textbook/gen/make_section.py が textbook/gen/data/u57_s12.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U57S12K = {
  sr: {"vars":[],"items":[{"t":"w","id":"u57s12srL","pts":[[478,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u57s12srw2","pts":[[478,800],[1045,800]],"vis":[],"dash":0},{"t":"w","id":"u57s12srw3","pts":[[478,360],[478,568]],"vis":[],"dash":0},{"t":"w","id":"u57s12srw4","pts":[[478,592],[478,800]],"vis":[],"dash":0},{"t":"w","id":"u57s12srw5","pts":[[1045,360],[1045,403.33]],"vis":[],"dash":0},{"t":"w","id":"u57s12srw6","pts":[[1045,463.33],[1045,506.67]],"vis":[],"dash":0},{"t":"w","id":"u57s12srw7","pts":[[1045,506.67],[1045,550]],"vis":[],"dash":0},{"t":"w","id":"u57s12srw8","pts":[[1045,610],[1045,653.33]],"vis":[],"dash":0},{"t":"w","id":"u57s12srw9","pts":[[1045,653.33],[1045,696.67]],"vis":[],"dash":0},{"t":"w","id":"u57s12srw10","pts":[[1045,756.67],[1045,800]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":568,"xm":478,"ym":592,"vis":[],"side":-1,"lab":[516.04,580,"start"],"f":"ac"},{"t":"r","k":"r","x":1045,"y":433.33,"dir":"v","vis":[],"lab":[1065.04,433.33,"start"]},{"t":"ind","k":"l","x":1045,"y":580,"dir":"v","vis":[],"lab":[1065.04,580,"start"],"f":"ind","cd":1},{"t":"cap","k":"c","x":1045,"y":726.67,"dir":"v","vis":[],"lab":[1018.96,726.67,"end"],"fh":1,"f":"cap","F":34},{"t":"i","k":"i","x0":461,"y0":556.5,"x1":461,"y1":516.5,"lab":[444.96,536.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n3",1,[]],["R","r","n1","n5",1,[]],["R","l","n5","n6",0,[]],["R","c","n6","n3",1,[]]]}
};
function tbU57s12sr(d, p, L){ tbFig_Draw(d, p, L, U57S12K.sr); }
// ---- 57-13 周波数がとても高い・低い時 の図（※ textbook/gen/make_section.py が textbook/gen/data/u57_s13.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U57S13K = {
  hp: {"vars":[],"items":[{"t":"w","id":"u57s13hpL","pts":[[478,360],[612.46,360]],"vis":[],"dash":0},{"t":"w","id":"u57s13hpw2","pts":[[672.46,360],[806.93,360]],"vis":[],"dash":0},{"t":"w","id":"u57s13hpw3","pts":[[478,580],[806.93,580]],"vis":[],"dash":0},{"t":"w","id":"u57s13hpw4","pts":[[806.93,360],[1090.43,360]],"vis":[],"dash":0},{"t":"w","id":"u57s13hpw5","pts":[[806.93,580],[1090.43,580]],"vis":[],"dash":0},{"t":"w","id":"u57s13hpw6","pts":[[478,360],[478,458]],"vis":[],"dash":0},{"t":"w","id":"u57s13hpw7","pts":[[478,482],[478,580]],"vis":[],"dash":0},{"t":"w","id":"u57s13hpw8","pts":[[806.93,360],[806.93,440]],"vis":[],"dash":0},{"t":"w","id":"u57s13hpw9","pts":[[806.93,500],[806.93,580]],"vis":[],"dash":0},{"t":"w","id":"u57s13hpw10","pts":[[1090.43,360],[1090.43,440]],"vis":[],"dash":0},{"t":"w","id":"u57s13hpw11","pts":[[1090.43,500],[1090.43,580]],"vis":[],"dash":0},{"t":"r","k":"r1","x":642.46,"y":360,"dir":"h","vis":[],"lab":[642.46,326.04,null]},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[],"side":-1,"lab":[516.06,470,"start"],"f":"ac"},{"t":"cap","k":"c","x":806.93,"y":470,"dir":"v","vis":[],"lab":[832.99,470,"start"],"fh":1,"f":"cap","F":34.4},{"t":"r","k":"r2","x":1090.43,"y":470,"dir":"v","vis":[],"lab":[1070.36,470,"end"]},{"t":"d","id":"u57s13hpj6","x":806.93,"y":360,"vis":[]},{"t":"d","id":"u57s13hpj9","x":806.93,"y":580,"vis":[]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[444.94,426.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["R","r1","n1","n2",1,[]],["E","src","n1","n4",1,[]],["R","c","n2","n4",1,[]],["R","r2","n2","n4",1,[]]]}
};
function tbU57s13hp(d, p, L){ tbFig_Draw(d, p, L, U57S13K.hp); }
var KINDS = {u57s1zt: tbU57s1zt, u57s2zc: tbU57s2zc, u57s2zl: tbU57s2zl, u57s3zt: tbU57s3zt, u57s4zt: tbU57s4zt, u57s5zs: tbU57s5zs, u57s6zt: tbU57s6zt, u57s7sr: tbU57s7sr, u57s8sr: tbU57s8sr, u57s8pr: tbU57s8pr, u57s9lc: tbU57s9lc, u57s10ph: tbU57s10ph, u57s11rr: tbU57s11rr, u57s12sr: tbU57s12sr, u57s13hp: tbU57s13hp};
// 電流の点の通り道（＋極から出る向き）。点の間隔＝base / I（I＝その道の電流の比）
var FLOWK = {
  // 57-1 の図は電流が流れないので載せない,
  // 57-2 の図は電流が流れないので載せない,
  // 57-3 の図は電流が流れないので載せない,
  // 57-4 の図は電流が流れないので載せない,
  // 57-5 の図は電流が流れないので載せない,
  // 57-6 の図は電流が流れないので載せない,
  // 57-7 の図は電流が流れないので載せない,
  // 57-8 の図は電流が流れないので載せない,
  // 57-9 の図は電流が流れないので載せない,
  // 57-10 の図は電流が流れないので載せない,
  // 57-11 の図は電流が流れないので載せない,
  // 57-12 の図は電流が流れないので載せない,
  // 57-13 の図は電流が流れないので載せない
};

// 57-1 電流から Z、三平方を逆に の練習（※ textbook/gen/make_section.py が textbook/gen/data/u57_s1.py から作った。手で直さない（データを直して作り直す）。）
function tbU57s1_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU57s1_ratio(a){ var g = a.reduce(function(x, y){ return tbU57s1_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU57s1_par(a, b){ return a * b / (a + b); }
function tbU57s1_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU57s1_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU57s1_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU57s1_Qx(r){
  var gcd = tbU57s1_gcd, ratio = tbU57s1_ratio, par = tbU57s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var X = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var I = pick(r, [2,4,5,8,10,20]);
    var Z = (Math.sqrt(R * R + X * X));
    var V = (I * Math.sqrt(R * R + X * X));
    if (!(R != X && Math.abs(Math.sqrt(R * R + X * X) - Math.round(Math.sqrt(R * R + X * X))) < 1e-9 && V <= 200)) continue;
    var ok = (X);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s1_three4(ok, [{x: (Z), why: "インピーダンス $Z$ で止めた（三角形の斜めの辺）", w: 0, cut: 1}, {x: (Z * Z - R * R), why: "$Z^2 - R^2$ のまま（$\\sqrt{\\;\\;}$ をとる）", w: 1, cut: 1}, {x: (Z - R), why: "$Z$ から $R$ を数字のまま引いた（三平方の定理で出す）", w: 2, cut: 0}, {x: (V / R), why: "電源の電圧を抵抗で割った（$Z$ は電圧を電流で割る）", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s1x", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗とコイルを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだところ、$" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れました。コイルの誘導性リアクタンス $X_L$ は何 Ω ですか。", fig: {kind: "u57s1zt", L: tbU57s1_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{R}","a2":"{X}_L","a3":"{Z}"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L"], ["i", "{I}=" + qf(I, "A")], ["a1l", fmt(R)], ["a1g", 0], ["a2o", "a1"], ["a2l", fmt(X)], ["a2g", 90], ["a3l", fmt(Z)], ["a3g", fmt(Math.atan2(X, R) * 180 / Math.PI)], ["a1", fmt(R)], ["a2", "{X}_L"], ["a3", "{Z}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Z = \\dfrac{" + fmt(V) + "}{" + fmt(I) + "} = " + qv(Z, "O") + "$", "$X_L = \\sqrt{" + fmt(Z) + "^2 - " + fmt(R) + "^2} = " + qv(ok, "O") + "$"], chk: {form: "u57s1x", p: {V: V, I: I, R: R}}};
  }
  throw new Error("u57s1x：条件に合う数字が見つからない");
}
function tbU57s1_Qrr(r){
  var gcd = tbU57s1_gcd, ratio = tbU57s1_ratio, par = tbU57s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var X = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var I = pick(r, [2,4,5,8,10,20]);
    var Z = (Math.sqrt(R * R + X * X));
    var V = (I * Math.sqrt(R * R + X * X));
    if (!(R != X && Math.abs(Math.sqrt(R * R + X * X) - Math.round(Math.sqrt(R * R + X * X))) < 1e-9 && V <= 200)) continue;
    var ok = (R);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s1_three4(ok, [{x: (Z), why: "インピーダンス $Z$ で止めた（三角形の斜めの辺）", w: 0, cut: 1}, {x: (Z * Z - X * X), why: "$Z^2 - X_L^2$ のまま（$\\sqrt{\\;\\;}$ をとる）", w: 1, cut: 1}, {x: (Z - X), why: "$Z$ から $X_L$ を数字のまま引いた（三平方の定理で出す）", w: 2, cut: 0}, {x: (V / X), why: "電源の電圧をリアクタンスで割った（$Z$ は電圧を電流で割る）", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s1rr", text: "図のように、抵抗 $R$ と誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイルを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだところ、$" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れました。抵抗 $R$ は何 Ω ですか。", fig: {kind: "u57s1zt", L: tbU57s1_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{R}","a2":"{X}_L","a3":"{Z}"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}"], ["l", "{X}_L=" + qf(X, "O")], ["i", "{I}=" + qf(I, "A")], ["a1l", fmt(R)], ["a1g", 0], ["a2o", "a1"], ["a2l", fmt(X)], ["a2g", 90], ["a3l", fmt(Z)], ["a3g", fmt(Math.atan2(X, R) * 180 / Math.PI)], ["a1", "{R}"], ["a2", fmt(X)], ["a3", "{Z}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Z = \\dfrac{" + fmt(V) + "}{" + fmt(I) + "} = " + qv(Z, "O") + "$", "$R = \\sqrt{" + fmt(Z) + "^2 - " + fmt(X) + "^2} = " + qv(ok, "O") + "$"], chk: {form: "u57s1rr", p: {V: V, I: I, X: X}}};
  }
  throw new Error("u57s1rr：条件に合う数字が見つからない");
}
function tbU57s1_Qvv(r){
  var gcd = tbU57s1_gcd, ratio = tbU57s1_ratio, par = tbU57s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var X = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var I = pick(r, [2,3,4,5,6,8,10]);
    var Z = (Math.sqrt(R * R + X * X));
    var V = (I * Math.sqrt(R * R + X * X));
    if (!(R != X && Math.abs(Math.sqrt(R * R + X * X) - Math.round(Math.sqrt(R * R + X * X))) < 1e-9 && V <= 200)) continue;
    var ok = (V);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s1_three4(ok, [{x: (I * (R + X)), why: "$R$ と $X_L$ を数字のまま足した（三平方の定理で $Z$）", w: 0, cut: 0}, {x: (I * R), why: "抵抗の電圧で止めた（全体は $Z$ を掛ける）", w: 1, cut: 1}, {x: (I * X), why: "コイルの電圧で止めた（全体は $Z$ を掛ける）", w: 2, cut: 1}, {x: (Z), why: "$Z$ を出して、電流を掛けていない", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s1vv", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイルを直列につなぎ、交流電源につないだところ、$" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れました。電源の電圧（実効値）$V$ は何 V ですか。", fig: {kind: "u57s1zt", L: tbU57s1_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{R}","a2":"{X}_L","a3":"{Z}"}, [["src", "{V}"], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")], ["i", "{I}=" + qf(I, "A")], ["a1l", fmt(R)], ["a1g", 0], ["a2o", "a1"], ["a2l", fmt(X)], ["a2g", 90], ["a3l", fmt(Z)], ["a3g", fmt(Math.atan2(X, R) * 180 / Math.PI)], ["a1", fmt(R)], ["a2", fmt(X)], ["a3", "{Z}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Z = \\sqrt{" + fmt(R) + "^2 + " + fmt(X) + "^2} = " + qv(Z, "O") + "$", "$V = " + fmt(I) + " \\times " + fmt(Z) + " = " + qv(ok, "V") + "$"], chk: {form: "u57s1vv", p: {I: I, R: R, X: X}}};
  }
  throw new Error("u57s1vv：条件に合う数字が見つからない");
}
// 57-2 周波数が変わった後の電流 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u57_s2.py から作った。手で直さない（データを直して作り直す）。）
function tbU57s2_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU57s2_ratio(a){ var g = a.reduce(function(x, y){ return tbU57s2_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU57s2_par(a, b){ return a * b / (a + b); }
function tbU57s2_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU57s2_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU57s2_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU57s2_Qci(r){
  var gcd = tbU57s2_gcd, ratio = tbU57s2_ratio, par = tbU57s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var X2 = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var k = pick(r, [2,3,4]);
    var f1 = pick(r, [50,60]);
    var n = pick(r, [1,2,3,4,5,6,8,10]);
    var X1 = (X2 * k);
    var Z2 = (Math.sqrt(R * R + X2 * X2));
    var V = (n * Math.sqrt(R * R + X2 * X2));
    var I = (n);
    if (!(R != X2 && Math.abs(Math.sqrt(R * R + X2 * X2) - Math.round(Math.sqrt(R * R + X2 * X2))) < 1e-9 && V <= 200 && X2 * k <= 80)) continue;
    var ok = (I);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s2_three4(ok, [{x: (V / Math.sqrt(R * R + X1 * X1)), why: "$X_C$ を直していない（周波数を変える前のまま）", w: 0, cut: 1}, {x: (V / Math.sqrt(R * R + X1 * X1 * k * k)), why: "周波数を上げて $X_C$ も大きくした（$X_C$ は周波数に反比例）", w: 1, cut: 0}, {x: (V / (R + X2)), why: "$R$ と $X_C$ を数字のまま足した（三平方の定理で $Z$）", w: 2, cut: 0}, {x: (V / X2), why: "抵抗を入れずに、直した $X_C$ だけで割った", w: 3, cut: 1}, {x: (Z2), why: "インピーダンス $Z$ で止めた（電源の電圧を $Z$ で割る）", w: 4, cut: 1}, {x: (V / R), why: "リアクタンスを入れず、抵抗だけで割った", w: 5, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s2ci", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗とコンデンサを直列につないだ回路があります。周波数 $" + fmt(f1) + "\\,\\mathrm{Hz}$ の時、コンデンサの容量性リアクタンスは $" + fmt(X1) + "\\,\\Omega$ でした。この回路を、実効値 $" + fmt(V) + "\\,\\mathrm{V}$・周波数 $" + fmt(f1 * k) + "\\,\\mathrm{Hz}$ の交流電源につなぐと、電流 $I$ は何 A ですか。", fig: {kind: "u57s2zc", L: tbU57s2_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","a1":"{R}","a2":"{X}_C","a3":"{Z}"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["a1", fmt(R)], ["a1l", fmt(R)], ["a2l", fmt(X2)], ["a3l", fmt(Z2)], ["a3g", fmt(-Math.atan2(X2, R) * 180 / Math.PI)]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["周波数が $" + fmt(k) + "$ 倍なので $X_C = \\dfrac{" + fmt(X1) + "}{" + fmt(k) + "} = " + qv(X2, "O") + "$", "$Z = \\sqrt{" + fmt(R) + "^2 + " + fmt(X2) + "^2} = " + qv(Z2, "O") + "$　$I = \\dfrac{" + fmt(V) + "}{" + fmt(Z2) + "} = " + qv(ok, "A") + "$"], chk: {form: "u57s2ci", p: {R: R, X1: X1, k: k, f1: f1, V: V}}};
  }
  throw new Error("u57s2ci：条件に合う数字が見つからない");
}
function tbU57s2_Qli(r){
  var gcd = tbU57s2_gcd, ratio = tbU57s2_ratio, par = tbU57s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var X2 = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var k = pick(r, [2,3,4]);
    var f1 = pick(r, [50,60,120,240]);
    var n = pick(r, [1,2,3,4,5,6,8,10]);
    var X1 = (X2 * k);
    var Z2 = (Math.sqrt(R * R + X2 * X2));
    var V = (n * Math.sqrt(R * R + X2 * X2));
    var I = (n);
    if (!(R != X2 && Math.abs(Math.sqrt(R * R + X2 * X2) - Math.round(Math.sqrt(R * R + X2 * X2))) < 1e-9 && V <= 200 && X2 * k <= 80 && f1 % k == 0)) continue;
    var ok = (I);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s2_three4(ok, [{x: (V / Math.sqrt(R * R + X1 * X1)), why: "$X_L$ を直していない（周波数を変える前のまま）", w: 0, cut: 1}, {x: (V / Math.sqrt(R * R + X1 * X1 * k * k)), why: "周波数を下げて $X_L$ を大きくした（$X_L$ は周波数に比例）", w: 1, cut: 0}, {x: (V / (R + X2)), why: "$R$ と $X_L$ を数字のまま足した（三平方の定理で $Z$）", w: 2, cut: 0}, {x: (V / X2), why: "抵抗を入れずに、直した $X_L$ だけで割った", w: 3, cut: 1}, {x: (Z2), why: "インピーダンス $Z$ で止めた（電源の電圧を $Z$ で割る）", w: 4, cut: 1}, {x: (V / R), why: "リアクタンスを入れず、抵抗だけで割った", w: 5, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s2li", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗とコイルを直列につないだ回路があります。周波数 $" + fmt(f1) + "\\,\\mathrm{Hz}$ の時、コイルの誘導性リアクタンスは $" + fmt(X1) + "\\,\\Omega$ でした。この回路を、実効値 $" + fmt(V) + "\\,\\mathrm{V}$・周波数 $" + fmt(f1 / k) + "\\,\\mathrm{Hz}$ の交流電源につなぐと、電流 $I$ は何 A ですか。", fig: {kind: "u57s2zl", L: tbU57s2_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","a1":"{R}","a2":"{X}_C","a3":"{Z}"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L"], ["i", "{I}"], ["a1", fmt(R)], ["a1l", fmt(R)], ["a1g", 0], ["a2", "{X}_L"], ["a2o", "a1"], ["a2l", fmt(X2)], ["a2g", 90], ["a3", "{Z}"], ["a3l", fmt(Z2)], ["a3g", fmt(Math.atan2(X2, R) * 180 / Math.PI)], ["c", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["周波数が $\\dfrac{1}{" + fmt(k) + "}$ 倍なので $X_L = \\dfrac{" + fmt(X1) + "}{" + fmt(k) + "} = " + qv(X2, "O") + "$", "$Z = \\sqrt{" + fmt(R) + "^2 + " + fmt(X2) + "^2} = " + qv(Z2, "O") + "$　$I = \\dfrac{" + fmt(V) + "}{" + fmt(Z2) + "} = " + qv(ok, "A") + "$"], chk: {form: "u57s2li", p: {R: R, X1: X1, k: k, f1: f1, V: V}}};
  }
  throw new Error("u57s2li：条件に合う数字が見つからない");
}
function tbU57s2_Qkf(r){
  var gcd = tbU57s2_gcd, ratio = tbU57s2_ratio, par = tbU57s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var X2 = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var k = pick(r, [2,3,4]);
    var n = pick(r, [1,2,3,4,5,10]);
    var X1 = (X2 * k);
    var Z2 = (Math.sqrt(R * R + X2 * X2));
    var Z1 = (Math.sqrt(R * R + X2 * X2 * k * k));
    var V = (n * Math.sqrt(R * R + X2 * X2));
    var I = (n);
    if (!(R != X2 && Math.abs(Math.sqrt(R * R + X2 * X2) - Math.round(Math.sqrt(R * R + X2 * X2))) < 1e-9 && V <= 200 && X2 * k <= 80 && nice(X1 / Z2) && X2 != k)) continue;
    var ok = (k);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s2_three4(ok, [{x: (1 / k), why: "比を逆にした（$X_C$ は周波数に反比例＝$X_C$ を小さくするには周波数を上げる）", w: 0, cut: 0}, {x: (X1 / Z2), why: "$Z$ を出して止め、$X_C$ の比の代わりに使った（三平方の定理で $X_C$ を出す）", w: 1, cut: 1}, {x: (X2), why: "変えた後の $X_C$ を出して止めた（周波数の比は $X_C$ の比）", w: 2, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "X", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s2kf", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗とコンデンサを直列につないだ回路があります。今の周波数では、コンデンサの容量性リアクタンスは $" + fmt(X1) + "\\,\\Omega$ です。実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の電源で、電流を $" + fmt(I) + "\\,\\mathrm{A}$ にするには、周波数を何倍にすればよいですか。", fig: {kind: "u57s2zc", L: tbU57s2_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","a1":"{R}","a2":"{X}_C","a3":"{Z}"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["i", "{I}=" + qf(I, "A")], ["a1", fmt(R)], ["a1l", fmt(R)], ["a2l", fmt(X2)], ["a3l", fmt(Z2)], ["a3g", fmt(-Math.atan2(X2, R) * 180 / Math.PI)]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Z = \\dfrac{" + fmt(V) + "}{" + fmt(I) + "} = " + qv(Z2, "O") + "$　$X_C = \\sqrt{" + fmt(Z2) + "^2 - " + fmt(R) + "^2} = " + qv(X2, "O") + "$", "$X_C$ は周波数に反比例　$\\dfrac{" + fmt(X1) + "}{" + fmt(X2) + "} = " + qv(ok, "X") + "$"], chk: {form: "u57s2kf", p: {R: R, X1: X1, V: V, I: I}}};
  }
  throw new Error("u57s2kf：条件に合う数字が見つからない");
}
// 57-3 力率から三角形の辺 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u57_s3.py から作った。手で直さない（データを直して作り直す）。）
function tbU57s3_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU57s3_ratio(a){ var g = a.reduce(function(x, y){ return tbU57s3_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU57s3_par(a, b){ return a * b / (a + b); }
function tbU57s3_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU57s3_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU57s3_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU57s3_Qxpf(r){
  var gcd = tbU57s3_gcd, ratio = tbU57s3_ratio, par = tbU57s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var m = pick(r, [1,2,3,4,5,6,8]);
    var pf = pick(r, [0.6,0.8]);
    var Z = (5 * m);
    var R = (5 * m * pf);
    var X = (5 * m * Math.sqrt(1 - pf * pf));
    if (!(nice(R) && nice(X) && R >= 3)) continue;
    var ok = (X);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s3_three4(ok, [{x: (Z), why: "インピーダンス $Z$ で止めた（三角形の斜めの辺）", w: 0, cut: 1}, {x: (Z * Z - R * R), why: "$Z^2 - R^2$ のまま（$\\sqrt{\\;\\;}$ をとる）", w: 1, cut: 1}, {x: (R * pf), why: "$R$ に力率を掛けた（力率は $R$ を $Z$ で割った値）", w: 2, cut: 0}, {x: (Z - R), why: "$Z$ から $R$ を数字のまま引いた（三平方の定理で出す）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s3xpf", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗とコイルを直列につないだ回路の力率は $" + fmt(pf) + "$ でした。コイルの誘導性リアクタンス $X_L$ は何 Ω ですか。", fig: {kind: "u57s3zt", L: tbU57s3_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{R}","a2":"{X}_L","a3":"{Z}"}, [["a1l", fmt(R)], ["a1g", 0], ["a2o", "a1"], ["a2l", fmt(X)], ["a2g", 90], ["a3l", fmt(Z)], ["a3g", fmt(Math.acos(pf) * 180 / Math.PI)], ["g1", "θ"], ["g1f", 0], ["g1t", fmt(Math.acos(pf) * 180 / Math.PI)], ["r", "{R}=" + qf(R, "O")], ["a1", fmt(R)], ["a2", "{X}_L"], ["a3", "{Z}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Z = \\dfrac{" + fmt(R) + "}{" + fmt(pf) + "} = " + qv(Z, "O") + "$", "$X_L = \\sqrt{" + fmt(Z) + "^2 - " + fmt(R) + "^2} = " + qv(ok, "O") + "$"], chk: {form: "u57s3xpf", p: {m: m, pf: pf}}};
  }
  throw new Error("u57s3xpf：条件に合う数字が見つからない");
}
function tbU57s3_Qcos(r){
  var gcd = tbU57s3_gcd, ratio = tbU57s3_ratio, par = tbU57s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var m = pick(r, [1,2,3,4,5,6,8]);
    var pf = pick(r, [0.6,0.8]);
    var Z = (5 * m);
    var R = (5 * m * pf);
    var X = (5 * m * Math.sqrt(1 - pf * pf));
    if (!(nice(R) && nice(X) && R >= 3)) continue;
    var ok = (pf);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s3_three4(ok, [{x: (X / Z), why: "$\\dfrac{X_L}{Z}$ にした（力率は $\\dfrac{R}{Z}$）", w: 0, cut: 0}, {x: (R / X), why: "$Z$ を出さずに $X_L$ で割った（三平方の定理で $Z$ を出す）", w: 1, cut: 1}, {x: (R / (R + X)), why: "$Z$ を数字のまま足して出した（三平方の定理で $Z$）", w: 2, cut: 1}, {x: (Z), why: "インピーダンス $Z$ で止めた（力率は $R$ を $Z$ で割る）", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s3cos", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と、誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイルを直列につないだ回路があります。この回路の力率はいくらですか。", fig: {kind: "u57s3zt", L: tbU57s3_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{R}","a2":"{X}_L","a3":"{Z}"}, [["a1l", fmt(R)], ["a1g", 0], ["a2o", "a1"], ["a2l", fmt(X)], ["a2g", 90], ["a3l", fmt(Z)], ["a3g", fmt(Math.acos(pf) * 180 / Math.PI)], ["g1", "θ"], ["g1f", 0], ["g1t", fmt(Math.acos(pf) * 180 / Math.PI)], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")], ["a1", fmt(R)], ["a2", fmt(X)], ["a3", "{Z}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Z = \\sqrt{" + fmt(R) + "^2 + " + fmt(X) + "^2} = " + qv(Z, "O") + "$", "$\\cos\\theta = \\dfrac{" + fmt(R) + "}{" + fmt(Z) + "} = " + fmt(ok) + "$"], chk: {form: "u57s3cos", p: {m: m, pf: pf}}};
  }
  throw new Error("u57s3cos：条件に合う数字が見つからない");
}
function tbU57s3_Qvpf(r){
  var gcd = tbU57s3_gcd, ratio = tbU57s3_ratio, par = tbU57s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var m = pick(r, [1,2,3,4,5,6,8]);
    var pf = pick(r, [0.6,0.8]);
    var I = pick(r, [2,4,5,10]);
    var Z = (5 * m);
    var R = (5 * m * pf);
    var X = (5 * m * Math.sqrt(1 - pf * pf));
    var V = (I * 5 * m);
    if (!(nice(R) && nice(X) && V <= 200)) continue;
    var ok = (X);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s3_three4(ok, [{x: (Z), why: "インピーダンス $Z$ で止めた（三角形の斜めの辺）", w: 0, cut: 1}, {x: (R), why: "$Z$ に力率を掛けて $R$ を出して止めた（$X_L$ は残りの辺）", w: 1, cut: 1}, {x: (Z * (1 - pf)), why: "$Z$ に $(1 - \\cos\\theta)$ を掛けた（三平方の定理で残りの辺）", w: 2, cut: 0}, {x: (Z / pf), why: "$Z$ を力率で割った（力率を掛けると $R$）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s3vpf", text: "図のように、抵抗とコイルを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだところ、$" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れ、回路の力率は $" + fmt(pf) + "$ でした。コイルの誘導性リアクタンス $X_L$ は何 Ω ですか。", fig: {kind: "u57s3zt", L: tbU57s3_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{R}","a2":"{X}_L","a3":"{Z}"}, [["a1l", fmt(R)], ["a1g", 0], ["a2o", "a1"], ["a2l", fmt(X)], ["a2g", 90], ["a3l", fmt(Z)], ["a3g", fmt(Math.acos(pf) * 180 / Math.PI)], ["g1", "θ"], ["g1f", 0], ["g1t", fmt(Math.acos(pf) * 180 / Math.PI)], ["src", "{V}=" + qf(V, "V")], ["i", "{I}=" + qf(I, "A")], ["a1", "{R}"], ["a2", "{X}_L"], ["a3", "{Z}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Z = \\dfrac{" + fmt(V) + "}{" + fmt(I) + "} = " + qv(Z, "O") + "$　$R = " + fmt(Z) + " \\times " + fmt(pf) + " = " + qv(R, "O") + "$", "$X_L = \\sqrt{" + fmt(Z) + "^2 - " + fmt(R) + "^2} = " + qv(ok, "O") + "$"], chk: {form: "u57s3vpf", p: {m: m, pf: pf}}};
  }
  throw new Error("u57s3vpf：条件に合う数字が見つからない");
}
// 57-4 位相差からリアクタンス の練習（※ textbook/gen/make_section.py が textbook/gen/data/u57_s4.py から作った。手で直さない（データを直して作り直す）。）
function tbU57s4_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU57s4_ratio(a){ var g = a.reduce(function(x, y){ return tbU57s4_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU57s4_par(a, b){ return a * b / (a + b); }
function tbU57s4_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU57s4_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU57s4_Qdeg60(r){
  var gcd = tbU57s4_gcd, ratio = tbU57s4_ratio, par = tbU57s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [2,3,4,5,6,8,10,12,15,20]);
    var _c = choices(r, [{t: "$" + fmt(R) + "\\sqrt{3}\\,\\Omega$", v: "ok"}, {t: "$\\dfrac{" + fmt(R) + "}{\\sqrt{3}}\\,\\Omega$", v: "inv", why: "辺の比を逆にした（60° の向かいの辺が $\\sqrt{3}$）"}, {t: "$" + fmt(2 * R) + "\\,\\Omega$", v: "z", why: "斜めの辺 $Z$ で止めた"}, {t: "$" + fmt(R) + "\\,\\Omega$", v: "r", why: "$X_C = R$ とした（それは $45^\\circ$ の時）"}]);
    return {form: "u57s4deg60", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗とコンデンサを直列につないで交流電源につなぐと、電流は電圧より $60^\\circ$ 進みました。コンデンサの容量性リアクタンス $X_C$ はどれですか。", fig: {kind: "u57s4zt", L: tbU57s4_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","a1":"{R}","a2":"{X}_C","a3":"{Z}"}, [["r", "{R}=" + qf(R, "O")], ["a1", fmt(R)], ["a1l", fmt(R)], ["a2l", fmt(R * Math.sqrt(3))], ["a3l", fmt(2 * R)], ["a3g", -60], ["g1", "60°"], ["g1f", -60], ["g1t", 0]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$60^\\circ$ の三角形の辺の比は $1 : \\sqrt{3} : 2$", "$X_C = " + fmt(R) + " \\times \\sqrt{3} = " + fmt(R) + "\\sqrt{3}\\,\\Omega$"], chk: {form: "u57s4deg60", p: {R: R}}};
  }
  throw new Error("u57s4deg60：条件に合う数字が見つからない");
}
function tbU57s4_Qphase(r){
  var gcd = tbU57s4_gcd, ratio = tbU57s4_ratio, par = tbU57s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [2,3,4,5,6,8,10,12,15,20]);
    var k = pick(r, [1,2]);
    var D = ([45, 60, 30][k]);
    var DW = ([45, 30, 60][k]);
    var XL = (R * [1, Math.sqrt(3), 1 / Math.sqrt(3)][k]);
    var XT = (k == 1 ? fmt(R) + '\\sqrt{3}' : '\\dfrac{' + fmt(R) + '}{\\sqrt{3}}');
    var ND = (-[45, 60, 30][k]);
    var _c = choices(r, [{t: "$" + fmt(D) + "^\\circ$", v: fmt(D)}, {t: "$" + fmt(DW) + "^\\circ$", v: fmt(DW), why: "辺の比を逆に読んだ（角の向かいの辺が $X_C$）"}, {t: "$90^\\circ$", v: "90", why: "コンデンサだけの時の進み（抵抗があるので $90^\\circ$ より小さい）"}, {t: "$45^\\circ$", v: "45", why: "$X_C = R$ の時の角（辺の比で読む）"}]);
    return {form: "u57s4phase", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と、容量性リアクタンス $" + String(XT) + "\\,\\Omega$ のコンデンサを直列につないで交流電源につなぎました。電流は電圧よりどれだけ進みますか。", fig: {kind: "u57s4zt", L: tbU57s4_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","a1":"{R}","a2":"{X}_C","a3":"{Z}"}, [["r", "{R}=" + qf(R, "O")], ["a1", fmt(R)], ["a1l", fmt(R)], ["a2", "{X}_C"], ["a2l", fmt(XL)], ["a3", "{Z}"], ["a3g", fmt(ND)], ["g1", "θ"], ["g1f", fmt(ND)], ["g1t", 0]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["三角形の辺の比 $R : X_C$ で角を読む", "$\\theta = " + fmt(D) + "^\\circ$"], chk: {form: "u57s4phase", p: {k: k}}};
  }
  throw new Error("u57s4phase：条件に合う数字が見つからない");
}
function tbU57s4_Qcap(r){
  var gcd = tbU57s4_gcd, ratio = tbU57s4_ratio, par = tbU57s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [2,4,5,10,20,25,50]);
    var w = pick(r, [100,200,400,500,1000,2000]);
    var C = (1000000 / (w * R));
    if (!(Number.isInteger(C) && C >= 5 && C <= 2000 && C != R && C != w * R)) continue;
    var _c = choices(r, [{t: "$" + fmt(C) + "\\,\\mu\\mathrm{F}$", v: fmt(C)}, {t: "$" + fmt(R) + "\\,\\mu\\mathrm{F}$", v: fmt(R) + "x", why: "容量性リアクタンス $X_C$ を出して止めた（$C = \\dfrac{1}{\\omega X_C}$）"}, {t: "$" + fmt(w * R) + "\\,\\mu\\mathrm{F}$", v: fmt(w * R) + "x", why: "$\\omega X_C$ を答えた（その逆数が $C$）"}, {t: "$" + fmt(Math.round(C / Math.sqrt(2) * 100) / 100) + "\\,\\mu\\mathrm{F}$", v: "z", why: "斜めの辺 $Z$ を $X_C$ に使った"}]);
    return {form: "u57s4cap", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗とコンデンサを直列につなぎ、角周波数 $" + fmt(w) + "\\,\\mathrm{rad/s}$ の交流電源につなぐと、電流は電圧より $45^\\circ$ 進みました。コンデンサの静電容量 $C$ は何 μF ですか。", fig: {kind: "u57s4zt", L: tbU57s4_fig({"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","a1":"{R}","a2":"{X}_C","a3":"{Z}"}, [["r", "{R}=" + qf(R, "O")], ["a1", fmt(R)], ["a1l", fmt(R)], ["a2l", fmt(R)], ["a3l", fmt(R * Math.sqrt(2))], ["a3g", -45], ["g1", "45°"], ["g1f", -45], ["g1t", 0]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$45^\\circ$ なので $X_C = R = " + qv(R, "O") + "$", "$C = \\dfrac{1}{\\omega X_C} = \\dfrac{1}{" + fmt(w) + " \\times " + fmt(R) + "} = " + fmt(C) + " \\times 10^{-6}\\,\\mathrm{F} = " + fmt(C) + "\\,\\mu\\mathrm{F}$"], chk: {form: "u57s4cap", p: {R: R, w: w}}};
  }
  throw new Error("u57s4cap：条件に合う数字が見つからない");
}
// 57-5 無効電力から抵抗 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u57_s5.py から作った。手で直さない（データを直して作り直す）。）
function tbU57s5_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU57s5_ratio(a){ var g = a.reduce(function(x, y){ return tbU57s5_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU57s5_par(a, b){ return a * b / (a + b); }
function tbU57s5_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU57s5_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU57s5_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU57s5_Qrq(r){
  var gcd = tbU57s5_gcd, ratio = tbU57s5_ratio, par = tbU57s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [50,100,200]);
    var I = pick(r, [2,4,5,10,20]);
    var pq = pick(r, [0,1]);
    var S = (V * I);
    var P = (V * I * [0.8, 0.6][pq]);
    var Q = (V * I * [0.6, 0.8][pq]);
    if (!(nice(P / (I * I)) && nice(Q / (I * I)) && P / (I * I) >= 1)) continue;
    var ok = (P / (I * I));
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s5_three4(ok, [{x: (Q / (I * I)), why: "$Q$ を $I^2$ で割った（それはコイルの $X_L$）", w: 0, cut: 0}, {x: (S / (I * I)), why: "$S$ を $I^2$ で割った（それはインピーダンス $Z$）", w: 1, cut: 1}, {x: (P / I), why: "$P$ を $I$ で1回だけ割った（$P = I^2R$）", w: 2, cut: 1}, {x: ((S - Q) / (I * I)), why: "$S$ から $Q$ を数字のまま引いた（電力の三角形で $P$）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s5rq", text: "図のように、抵抗とコイルを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだところ、$" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れ、無効電力は $" + fmt(Q) + "\\,\\mathrm{var}$ でした。抵抗 $R$ は何 Ω ですか。", fig: {kind: "u57s5zs", L: tbU57s5_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{P}","a2":"{Q}","a3":"{S}"}, [["a1l", fmt(P)], ["a1g", 0], ["a2o", "a1"], ["a2l", fmt(Q)], ["a2g", 90], ["a3l", fmt(S)], ["a3g", fmt(Math.atan2(Q, P) * 180 / Math.PI)], ["g1", "θ"], ["g1f", 0], ["g1t", fmt(Math.atan2(Q, P) * 180 / Math.PI)], ["src", "{V}=" + qf(V, "V")], ["i", "{I}=" + qf(I, "A")], ["a1", "{P}"], ["a2", fmt(Q)], ["a3", "{S}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$S = " + fmt(V) + " \\times " + fmt(I) + " = " + fmt(S) + "\\,\\mathrm{V \\cdot A}$　$P = \\sqrt{" + fmt(S) + "^2 - " + fmt(Q) + "^2} = " + qv(P, "W") + "$", "$R = \\dfrac{" + fmt(P) + "}{" + fmt(I) + "^2} = " + qv(ok, "O") + "$"], chk: {form: "u57s5rq", p: {V: V, I: I, pq: pq}}};
  }
  throw new Error("u57s5rq：条件に合う数字が見つからない");
}
function tbU57s5_Qxp(r){
  var gcd = tbU57s5_gcd, ratio = tbU57s5_ratio, par = tbU57s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [50,100,200]);
    var I = pick(r, [2,4,5,10,20]);
    var pq = pick(r, [0,1]);
    var S = (V * I);
    var P = (V * I * [0.8, 0.6][pq]);
    var Q = (V * I * [0.6, 0.8][pq]);
    if (!(nice(P / (I * I)) && nice(Q / (I * I)) && P / (I * I) >= 1)) continue;
    var ok = (Q / (I * I));
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s5_three4(ok, [{x: (P / (I * I)), why: "$P$ を $I^2$ で割った（それは抵抗 $R$）", w: 0, cut: 0}, {x: (S / (I * I)), why: "$S$ を $I^2$ で割った（それはインピーダンス $Z$）", w: 1, cut: 1}, {x: (Q / I), why: "$Q$ を $I$ で1回だけ割った（$Q = I^2X_L$）", w: 2, cut: 1}, {x: ((S - P) / (I * I)), why: "$S$ から $P$ を数字のまま引いた（電力の三角形で $Q$）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s5xp", text: "図のように、抵抗とコイルを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだところ、$" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れ、有効電力は $" + fmt(P) + "\\,\\mathrm{W}$ でした。コイルの誘導性リアクタンス $X_L$ は何 Ω ですか。", fig: {kind: "u57s5zs", L: tbU57s5_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{P}","a2":"{Q}","a3":"{S}"}, [["a1l", fmt(P)], ["a1g", 0], ["a2o", "a1"], ["a2l", fmt(Q)], ["a2g", 90], ["a3l", fmt(S)], ["a3g", fmt(Math.atan2(Q, P) * 180 / Math.PI)], ["g1", "θ"], ["g1f", 0], ["g1t", fmt(Math.atan2(Q, P) * 180 / Math.PI)], ["src", "{V}=" + qf(V, "V")], ["i", "{I}=" + qf(I, "A")], ["a1", fmt(P)], ["a2", "{Q}"], ["a3", "{S}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$S = " + fmt(V) + " \\times " + fmt(I) + " = " + fmt(S) + "\\,\\mathrm{V \\cdot A}$　$Q = \\sqrt{" + fmt(S) + "^2 - " + fmt(P) + "^2} = " + fmt(Q) + "\\,\\mathrm{var}$", "$X_L = \\dfrac{" + fmt(Q) + "}{" + fmt(I) + "^2} = " + qv(ok, "O") + "$"], chk: {form: "u57s5xp", p: {V: V, I: I, pq: pq}}};
  }
  throw new Error("u57s5xp：条件に合う数字が見つからない");
}
function tbU57s5_Qipq(r){
  var gcd = tbU57s5_gcd, ratio = tbU57s5_ratio, par = tbU57s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [50,100,200]);
    var I = pick(r, [2,4,5,10,20]);
    var pq = pick(r, [0,1]);
    var S = (V * I);
    var P = (V * I * [0.8, 0.6][pq]);
    var Q = (V * I * [0.6, 0.8][pq]);
    if (!(nice(P / (I * I)) && nice(Q / (I * I)) && P / (I * I) >= 1)) continue;
    var ok = (I);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s5_three4(ok, [{x: ((P + Q) / V), why: "$P$ と $Q$ を数字のまま足した（電力の三角形で $S$）", w: 0, cut: 0}, {x: (P / V), why: "有効電力だけを電圧で割った（電流は $S$ を割る）", w: 1, cut: 1}, {x: (Q / V), why: "無効電力だけを電圧で割った（電流は $S$ を割る）", w: 2, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s5ipq", text: "図のように、抵抗とコイルを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだところ、有効電力は $" + fmt(P) + "\\,\\mathrm{W}$、無効電力は $" + fmt(Q) + "\\,\\mathrm{var}$ でした。電流 $I$ は何 A ですか。", fig: {kind: "u57s5zs", L: tbU57s5_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{P}","a2":"{Q}","a3":"{S}"}, [["a1l", fmt(P)], ["a1g", 0], ["a2o", "a1"], ["a2l", fmt(Q)], ["a2g", 90], ["a3l", fmt(S)], ["a3g", fmt(Math.atan2(Q, P) * 180 / Math.PI)], ["g1", "θ"], ["g1f", 0], ["g1t", fmt(Math.atan2(Q, P) * 180 / Math.PI)], ["src", "{V}=" + qf(V, "V")], ["a1", fmt(P)], ["a2", fmt(Q)], ["a3", "{S}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$S = \\sqrt{" + fmt(P) + "^2 + " + fmt(Q) + "^2} = " + fmt(S) + "\\,\\mathrm{V \\cdot A}$", "$I = \\dfrac{" + fmt(S) + "}{" + fmt(V) + "} = " + qv(ok, "A") + "$"], chk: {form: "u57s5ipq", p: {V: V, I: I, pq: pq}}};
  }
  throw new Error("u57s5ipq：条件に合う数字が見つからない");
}
// 57-6 電流から抵抗の電力 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u57_s6.py から作った。手で直さない（データを直して作り直す）。）
function tbU57s6_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU57s6_ratio(a){ var g = a.reduce(function(x, y){ return tbU57s6_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU57s6_par(a, b){ return a * b / (a + b); }
function tbU57s6_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU57s6_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU57s6_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU57s6_Qpi(r){
  var gcd = tbU57s6_gcd, ratio = tbU57s6_ratio, par = tbU57s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var X = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var I = pick(r, [2,3,4,5,6,8,10]);
    var Z = (Math.sqrt(R * R + X * X));
    var V = (I * Math.sqrt(R * R + X * X));
    if (!(R != X && Math.abs(Math.sqrt(R * R + X * X) - Math.round(Math.sqrt(R * R + X * X))) < 1e-9 && V <= 200)) continue;
    var ok = (I * I * R);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s6_three4(ok, [{x: (V * I), why: "電圧と電流を掛けた（それは皮相電力 $S$）", w: 0, cut: 1}, {x: (V * V / R), why: "電源の電圧で $\\dfrac{V^2}{R}$ とした（抵抗の電圧は電源の電圧と違う）", w: 1, cut: 0}, {x: (I * R), why: "$I$ を1回しか掛けていない（$P = I^2R$）", w: 2, cut: 1}, {x: (I * I * X), why: "コイルの $I^2X_L$ を出した（それは無効電力）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s6pi", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗とコイルを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだところ、$" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れました。回路の有効電力 $P$ は何 W ですか。", fig: {kind: "u57s6zt", L: tbU57s6_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{R}","a2":"{X}_L","a3":"{Z}"}, [["a1l", fmt(R)], ["a1g", 0], ["a2o", "a1"], ["a2l", fmt(X)], ["a2g", 90], ["a3l", fmt(Z)], ["a3g", fmt(Math.atan2(X, R) * 180 / Math.PI)], ["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["i", "{I}=" + qf(I, "A")], ["a1", fmt(R)], ["a2", "{X}_L"], ["a3", "{Z}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["有効電力は抵抗だけで消費する", "$P = " + fmt(I) + "^2 \\times " + fmt(R) + " = " + qv(ok, "W") + "$"], chk: {form: "u57s6pi", p: {R: R, X: X, I: I}}};
  }
  throw new Error("u57s6pi：条件に合う数字が見つからない");
}
function tbU57s6_Qpz(r){
  var gcd = tbU57s6_gcd, ratio = tbU57s6_ratio, par = tbU57s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var X = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var I = pick(r, [2,3,4,5,6,8,10]);
    var Z = (Math.sqrt(R * R + X * X));
    var V = (I * Math.sqrt(R * R + X * X));
    if (!(R != X && Math.abs(Math.sqrt(R * R + X * X) - Math.round(Math.sqrt(R * R + X * X))) < 1e-9 && V <= 200)) continue;
    var ok = (I * I * R);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s6_three4(ok, [{x: (V * V / R), why: "電源の電圧で $\\dfrac{V^2}{R}$ とした（抵抗の電圧は電源の電圧と違う）", w: 0, cut: 0}, {x: (V * I), why: "電流を出して、電圧と掛けた（それは皮相電力 $S$）", w: 1, cut: 1}, {x: (I * R), why: "電流を出して、$I$ を1回しか掛けていない（$P = I^2R$）", w: 2, cut: 1}, {x: (V * V / (R + X)), why: "$R$ と $X_L$ を数字のまま足して $\\dfrac{V^2}{R + X_L}$ とした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s6pz", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗と、誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイルを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につなぎました。回路の有効電力 $P$ は何 W ですか。", fig: {kind: "u57s6zt", L: tbU57s6_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{R}","a2":"{X}_L","a3":"{Z}"}, [["a1l", fmt(R)], ["a1g", 0], ["a2o", "a1"], ["a2l", fmt(X)], ["a2g", 90], ["a3l", fmt(Z)], ["a3g", fmt(Math.atan2(X, R) * 180 / Math.PI)], ["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")], ["a1", fmt(R)], ["a2", fmt(X)], ["a3", "{Z}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Z = \\sqrt{" + fmt(R) + "^2 + " + fmt(X) + "^2} = " + qv(Z, "O") + "$　$I = \\dfrac{" + fmt(V) + "}{" + fmt(Z) + "} = " + qv(I, "A") + "$", "$P = " + fmt(I) + "^2 \\times " + fmt(R) + " = " + qv(ok, "W") + "$"], chk: {form: "u57s6pz", p: {R: R, X: X, I: I}}};
  }
  throw new Error("u57s6pz：条件に合う数字が見つからない");
}
function tbU57s6_Qxi(r){
  var gcd = tbU57s6_gcd, ratio = tbU57s6_ratio, par = tbU57s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var X = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var I = pick(r, [2,3,4,5,6,8,10]);
    var Z = (Math.sqrt(R * R + X * X));
    var V = (I * Math.sqrt(R * R + X * X));
    var P = (I * I * R);
    if (!(R != X && Math.abs(Math.sqrt(R * R + X * X) - Math.round(Math.sqrt(R * R + X * X))) < 1e-9 && V <= 200)) continue;
    var ok = (X);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s6_three4(ok, [{x: (Z), why: "インピーダンス $Z$ で止めた（三角形の斜めの辺）", w: 0, cut: 1}, {x: (Z * Z - R * R), why: "$Z^2 - R^2$ のまま（$\\sqrt{\\;\\;}$ をとる）", w: 1, cut: 1}, {x: (Z - R), why: "$Z$ から $R$ を数字のまま引いた（三平方の定理で出す）", w: 2, cut: 0}, {x: (V * V / P), why: "$\\dfrac{V^2}{P}$ を $X_L$ とした（それは $\\dfrac{Z^2}{R}$）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s6xi", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗とコイルを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだところ、回路の有効電力は $" + fmt(P) + "\\,\\mathrm{W}$ でした。コイルの誘導性リアクタンス $X_L$ は何 Ω ですか。", fig: {kind: "u57s6zt", L: tbU57s6_fig({"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{R}","a2":"{X}_L","a3":"{Z}"}, [["a1l", fmt(R)], ["a1g", 0], ["a2o", "a1"], ["a2l", fmt(X)], ["a2g", 90], ["a3l", fmt(Z)], ["a3g", fmt(Math.atan2(X, R) * 180 / Math.PI)], ["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["a1", fmt(R)], ["a2", "{X}_L"], ["a3", "{Z}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I^2 = \\dfrac{" + fmt(P) + "}{" + fmt(R) + "}$ より $I = " + qv(I, "A") + "$　$Z = \\dfrac{" + fmt(V) + "}{" + fmt(I) + "} = " + qv(Z, "O") + "$", "$X_L = \\sqrt{" + fmt(Z) + "^2 - " + fmt(R) + "^2} = " + qv(ok, "O") + "$"], chk: {form: "u57s6xi", p: {R: R, X: X, I: I}}};
  }
  throw new Error("u57s6xi：条件に合う数字が見つからない");
}
// 57-7 共振の時のコイルの電圧 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u57_s7.py から作った。手で直さない（データを直して作り直す）。）
function tbU57s7_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU57s7_ratio(a){ var g = a.reduce(function(x, y){ return tbU57s7_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU57s7_par(a, b){ return a * b / (a + b); }
function tbU57s7_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU57s7_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU57s7_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU57s7_Qvl(r){
  var gcd = tbU57s7_gcd, ratio = tbU57s7_ratio, par = tbU57s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [1,2,5,10,20,50,100]);
    var R = pick(r, [0.5,1,2,4,5,10,20]);
    var X = pick(r, [10,20,40,50,100,200]);
    var I = (V / R);
    var VL = (V / R * X);
    if (!(nice(I) && VL <= 2000 && VL > V && X != V / R)) continue;
    var ok = (VL);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s7_three4(ok, [{x: (V), why: "電源の電圧と同じとした（コイルの電圧は $IX_L$）", w: 0, cut: 1}, {x: (X), why: "電流を出さず、$X_L$ の数のまま（$V_L = IX_L$）", w: 1, cut: 1}, {x: (I), why: "電流を出して止めた", w: 2, cut: 1}, {x: (V * X), why: "電流を出さず、電源の電圧に $X_L$ を掛けた", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s7vl", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗とコイルとコンデンサを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないで、共振させました。この時、コイルの誘導性リアクタンスは $" + fmt(X) + "\\,\\Omega$ でした。コイルの電圧 $V_L$ は何 V ですか。", fig: {kind: "u57s7sr", L: tbU57s7_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","vl":"{V}_L"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["共振なので $Z = R$　$I = \\dfrac{" + fmt(V) + "}{" + fmt(R) + "} = " + qv(I, "A") + "$", "$V_L = " + fmt(I) + " \\times " + fmt(X) + " = " + qv(ok, "V") + "$"], chk: {form: "u57s7vl", p: {V: V, R: R, X: X}}};
  }
  throw new Error("u57s7vl：条件に合う数字が見つからない");
}
function tbU57s7_Qxl(r){
  var gcd = tbU57s7_gcd, ratio = tbU57s7_ratio, par = tbU57s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [1,2,5,10,20,50,100]);
    var R = pick(r, [0.5,1,2,4,5,10,20]);
    var X = pick(r, [10,20,40,50,100,200]);
    var I = (V / R);
    var VL = (V / R * X);
    if (!(nice(I) && VL <= 2000 && VL > V && X != V / R && VL != X && nice(VL / V))) continue;
    var ok = (X);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s7_three4(ok, [{x: (VL / V), why: "電流を出さず、電圧の比で止めた（$X_L = \\dfrac{V_L}{I}$）", w: 0, cut: 1}, {x: (VL), why: "電流で割っていない", w: 1, cut: 1}, {x: (VL * I), why: "電流で割らずに掛けた", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s7xl", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗とコイルとコンデンサを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないで、共振させたところ、コイルの電圧は $" + fmt(VL) + "\\,\\mathrm{V}$ でした。この時のコイルの誘導性リアクタンス $X_L$ は何 Ω ですか。", fig: {kind: "u57s7sr", L: tbU57s7_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","vl":"{V}_L"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["vl", "{V}_L=" + qf(VL, "V")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["共振なので $Z = R$　$I = \\dfrac{" + fmt(V) + "}{" + fmt(R) + "} = " + qv(I, "A") + "$", "$X_L = \\dfrac{" + fmt(VL) + "}{" + fmt(I) + "} = " + qv(ok, "O") + "$"], chk: {form: "u57s7xl", p: {V: V, R: R, VL: VL}}};
  }
  throw new Error("u57s7xl：条件に合う数字が見つからない");
}
function tbU57s7_Qlw(r){
  var gcd = tbU57s7_gcd, ratio = tbU57s7_ratio, par = tbU57s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [1,2,5,10,20,50,100]);
    var R = pick(r, [0.5,1,2,4,5,10,20]);
    var X = pick(r, [10,20,40,50,100,200]);
    var w = pick(r, [1000,2000,5000,10000]);
    var I = (V / R);
    var VL = (V / R * X);
    var L = (X / w * 1000);
    if (!(nice(I) && VL <= 2000 && VL > V && nice(L) && L >= 1 && nice(VL / w * 1000) && L != VL / w * 1000 && X != L)) continue;
    var ok = (L);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s7_three4(ok, [{x: (X), why: "リアクタンス $X_L$ で止めた（$L = \\dfrac{X_L}{\\omega}$）", w: 0, cut: 1}, {x: (VL / w * 1000), why: "電流を出さず、$V_L$ を $\\omega$ で割った", w: 1, cut: 1}, {x: (X * w / 1000), why: "$\\omega$ で割らずに掛けた", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ c.t = "$" + fmt(c.v) + "\\,\\mathrm{mH}" + "$"; });
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s7lw", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗とコイルとコンデンサを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源の角周波数を変えると、$" + fmt(w) + "\\,\\mathrm{rad/s}$ で共振し、コイルの電圧は $" + fmt(VL) + "\\,\\mathrm{V}$ でした。コイルのインダクタンス $L$ は何 mH ですか。", fig: {kind: "u57s7sr", L: tbU57s7_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","vl":"{V}_L"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["vl", "{V}_L=" + qf(VL, "V")], ["l", "{L}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["共振なので $I = \\dfrac{" + fmt(V) + "}{" + fmt(R) + "} = " + qv(I, "A") + "$　$X_L = \\dfrac{" + fmt(VL) + "}{" + fmt(I) + "} = " + qv(X, "O") + "$", "$L = \\dfrac{X_L}{\\omega} = \\dfrac{" + fmt(X) + "}{" + fmt(w) + "}\\,\\mathrm{H} = " + fmt(ok) + "\\,\\mathrm{mH}" + "$"], chk: {form: "u57s7lw", p: {V: V, R: R, VL: VL, w: w}}};
  }
  throw new Error("u57s7lw：条件に合う数字が見つからない");
}
// 57-8 電流が最大・最小なら共振 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u57_s8.py から作った。手で直さない（データを直して作り直す）。）
function tbU57s8_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU57s8_ratio(a){ var g = a.reduce(function(x, y){ return tbU57s8_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU57s8_par(a, b){ return a * b / (a + b); }
function tbU57s8_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU57s8_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU57s8_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU57s8_Qrat(r){
  var gcd = tbU57s8_gcd, ratio = tbU57s8_ratio, par = tbU57s8_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var w = pick(r, [100,200,250,500,1000,2000]);
    var L = pick(r, [10,20,40,50,100,200,400,500]);
    var R = pick(r, [2,4,5,10,20,25,50]);
    var C = (1000000000 / (w * w * L));
    var X = (w * L / 1000);
    if (!(nice(C) && C >= 1 && C <= 1000 && Number.isInteger(X) && nice(X / R) && X / R > 1 && X != w)) continue;
    var ok = (X / R);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s8_three4(ok, [{x: (1), why: "共振なら電圧も同じとした（同じなのは $X_L$ と $X_C$）", w: 0, cut: 0}, {x: (R / X), why: "比を逆にした（$\\dfrac{X_L}{R}$）", w: 1, cut: 0}, {x: (X), why: "$X_L$ を出して止めた（抵抗で割る）", w: 2, cut: 1}, {x: (w), why: "共振の $\\omega$ を出して止めた（$X_L = \\omega L$）", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "X", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s8rat", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗、$" + fmt(L) + "\\,\\mathrm{mH}$ のコイル、$" + fmt(C) + "\\,\\mu\\mathrm{F}$ のコンデンサを直列につなぎ、交流電源の周波数を変えて、電流が最大になるようにしました。コイルの電圧は、抵抗の電圧の何倍ですか。", fig: {kind: "u57s8sr", L: tbU57s8_fig({"src":"{V}","r":"{R}","l":"{L}","c":"{C}","i":"{I}"}, [["r", "{R}=" + qf(R, "O")], ["l", "{L}=" + fmt(L) + " mH"], ["c", "{C}=" + fmt(C) + " μF"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["電流が最大＝共振　$\\omega = \\dfrac{1}{\\sqrt{LC}} = " + fmt(w) + "\\,\\mathrm{rad/s}$　$X_L = " + fmt(w) + " \\times " + fmt(L / 1000) + " = " + qv(X, "O") + "$", "$\\dfrac{V_L}{V_R} = \\dfrac{" + fmt(X) + "}{" + fmt(R) + "} = " + qv(ok, "X") + "$"], chk: {form: "u57s8rat", p: {L: L, C: C, R: R}}};
  }
  throw new Error("u57s8rat：条件に合う数字が見つからない");
}
function tbU57s8_Qcap(r){
  var gcd = tbU57s8_gcd, ratio = tbU57s8_ratio, par = tbU57s8_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var w = pick(r, [100,200,250,500,1000,2000]);
    var L = pick(r, [10,20,40,50,100,200,400,500]);
    var R = pick(r, [10,20,50,100]);
    var C = (1000000000 / (w * w * L));
    var X = (w * L / 1000);
    var CW = (1000000000 / (w * L));
    if (!(nice(C) && C >= 1 && C <= 1000 && Number.isInteger(X) && nice(CW) && X != C && CW != C && nice(C / 1000))) continue;
    var ok = (C);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s8_three4(ok, [{x: (X), why: "$X_L$ を出して止めた（$X_C = X_L$ から $C$ を出す）", w: 0, cut: 1}, {x: (CW), why: "$\\dfrac{1}{X_L}$ を $C$ とした（もう一度 $\\omega$ で割る）", w: 1, cut: 1}, {x: (C / 1000), why: "$\\mathrm{mH}$ を $\\mathrm{H}$ に直していない", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "uF", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s8cap", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗、$" + fmt(L) + "\\,\\mathrm{mH}$ のコイル、コンデンサを並列につなぎ、角周波数 $" + fmt(w) + "\\,\\mathrm{rad/s}$ の交流電源につなぎました。電源の電流が最小になるのは、静電容量 $C$ が何 μF の時ですか。", fig: {kind: "u57s8pr", L: tbU57s8_fig({"src":"{V}","r":"{R}","l":"{L}","c":"{C}","i":"{I}"}, [["r", "{R}=" + qf(R, "O")], ["l", "{L}=" + fmt(L) + " mH"], ["c", "{C}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["電源の電流が最小＝並列共振　$X_C = X_L = " + fmt(w) + " \\times " + fmt(L / 1000) + " = " + qv(X, "O") + "$", "$C = \\dfrac{1}{\\omega X_C} = \\dfrac{1}{" + fmt(w) + " \\times " + fmt(X) + "}\\,\\mathrm{F} = " + qv(ok, "uF") + "$"], chk: {form: "u57s8cap", p: {w: w, L: L}}};
  }
  throw new Error("u57s8cap：条件に合う数字が見つからない");
}
function tbU57s8_Qpw(r){
  var gcd = tbU57s8_gcd, ratio = tbU57s8_ratio, par = tbU57s8_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var w = pick(r, [100,200,250,500,1000,2000]);
    var L = pick(r, [10,20,40,50,100,200,400,500]);
    var R = pick(r, [2,4,5,10,20,25,50]);
    var V = pick(r, [10,20,50,100]);
    var C = (1000000000 / (w * w * L));
    var X = (w * L / 1000);
    var P = (V * V / R);
    if (!(nice(C) && C >= 1 && C <= 1000 && Number.isInteger(X) && nice(P) && nice(V * V / X) && X != R && V / R != V * V / X)) continue;
    var ok = (P);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s8_three4(ok, [{x: (V / R), why: "電流を出して止めた（$P = I^2R$）", w: 0, cut: 1}, {x: (V), why: "電流を1回しか掛けていない（$I^2R$）", w: 1, cut: 1}, {x: (V * V / X), why: "$X_L$ で割った（共振ではインピーダンスは $R$ だけ）", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s8pw", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗、$" + fmt(L) + "\\,\\mathrm{mH}$ のコイル、$" + fmt(C) + "\\,\\mu\\mathrm{F}$ のコンデンサを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源の周波数を変えて、電流が最大になるようにしました。この時の消費電力は何 W ですか。", fig: {kind: "u57s8sr", L: tbU57s8_fig({"src":"{V}","r":"{R}","l":"{L}","c":"{C}","i":"{I}"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{L}=" + fmt(L) + " mH"], ["c", "{C}=" + fmt(C) + " μF"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["電流が最大＝共振　$Z = R$　$I = \\dfrac{" + fmt(V) + "}{" + fmt(R) + "} = " + qv(V / R, "A") + "$", "$P = I^2R = " + fmt(V / R) + "^2 \\times " + fmt(R) + " = " + qv(ok, "W") + "$"], chk: {form: "u57s8pw", p: {V: V, R: R, w: w, L: L}}};
  }
  throw new Error("u57s8pw：条件に合う数字が見つからない");
}
// 57-9 合成した C で共振 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u57_s9.py から作った。手で直さない（データを直して作り直す）。）
function tbU57s9_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU57s9_ratio(a){ var g = a.reduce(function(x, y){ return tbU57s9_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU57s9_par(a, b){ return a * b / (a + b); }
function tbU57s9_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU57s9_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU57s9_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU57s9_Qws(r){
  var gcd = tbU57s9_gcd, ratio = tbU57s9_ratio, par = tbU57s9_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var w = pick(r, [100,200,250,500,1000,2000,2500,5000,10000]);
    var L = pick(r, [1,2,4,5,10,20,40,50,100,200,500]);
    var C = (1000000000 / (w * w * L));
    var CC = (2000000000 / (w * w * L));
    if (!(nice(C) && nice(CC) && C >= 0.1 && C <= 500 && C != w / 2)) continue;
    var ok = (w);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s9_three4(ok, [{x: (w / 2), why: "直列を並列の式で足した（$2C$）", w: 0, cut: 0}, {x: (w * w), why: "$\\sqrt{\\;\\;}$ をとっていない", w: 1, cut: 1}, {x: (C), why: "合成した $C_0$［μF］で止めた（共振の式に入れる）", w: 2, cut: 1}, {x: (w / Math.sqrt(2)), why: "コンデンサを合成していない（1つ分の $C$）", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s9ws", text: "図のように、$" + fmt(L) + "\\,\\mathrm{mH}$ のコイルと、$" + fmt(CC) + "\\,\\mu\\mathrm{F}$ のコンデンサ2つを直列につなぎました。共振の角周波数は何 rad/s ですか。", fig: {kind: "u57s9lc", L: tbU57s9_fig({"src":"{V}","l":"{L}","c1":"{C}","c2":"{C}","i":"{I}"}, [["l", "{L}=" + fmt(L) + " mH"], ["c1", "{C}=" + fmt(CC) + " μF"], ["c2", "{C}=" + fmt(CC) + " μF"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["同じ $C$ の直列なので $C_0 = \\dfrac{" + fmt(CC) + "}{2} = " + fmt(C) + "\\,\\mu\\mathrm{F}$", "$\\omega = \\dfrac{1}{\\sqrt{" + fmt(L) + " \\times 10^{-3} \\times " + fmt(C) + " \\times 10^{-6}}} = " + fmt(ok) + "\\,\\mathrm{rad/s}$"], chk: {form: "u57s9ws", p: {L: L, CC: CC}}};
  }
  throw new Error("u57s9ws：条件に合う数字が見つからない");
}
function tbU57s9_Qcinv(r){
  var gcd = tbU57s9_gcd, ratio = tbU57s9_ratio, par = tbU57s9_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var w = pick(r, [100,200,250,500,1000,2000,2500,5000,10000]);
    var L = pick(r, [1,2,4,5,10,20,40,50,100,200,500]);
    var C = (1000000000 / (w * w * L));
    var CC = (2000000000 / (w * w * L));
    var X = (w * L / 1000);
    if (!(nice(C) && nice(CC) && C >= 0.1 && C <= 500 && nice(X) && X != CC && X != C && nice(C / 2))) continue;
    var ok = (CC);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s9_three4(ok, [{x: (C), why: "合成した $C_0$ で止めた（1つ分は和分の積を逆に）", w: 0, cut: 1}, {x: (X), why: "$X_L$ を出して止めた", w: 1, cut: 1}, {x: (C / 2), why: "直列を並列の式で考えた（$C_0 = 2C$）", w: 2, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "uF", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s9cinv", text: "図のように、$" + fmt(L) + "\\,\\mathrm{mH}$ のコイルと、同じ静電容量 $C$ のコンデンサ2つを直列につなぐと、$" + fmt(w) + "\\,\\mathrm{rad/s}$ で共振しました。コンデンサ1つの静電容量 $C$ は何 μF ですか。", fig: {kind: "u57s9lc", L: tbU57s9_fig({"src":"{V}","l":"{L}","c1":"{C}","c2":"{C}","i":"{I}"}, [["l", "{L}=" + fmt(L) + " mH"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$C_0 = \\dfrac{1}{\\omega^2 L} = \\dfrac{1}{" + fmt(w) + "^2 \\times " + fmt(L) + " \\times 10^{-3}}\\,\\mathrm{F} = " + fmt(C) + "\\,\\mu\\mathrm{F}$", "同じ $C$ の直列なので $C = 2C_0 = " + qv(ok, "uF") + "$"], chk: {form: "u57s9cinv", p: {w: w, L: L}}};
  }
  throw new Error("u57s9cinv：条件に合う数字が見つからない");
}
function tbU57s9_Qcmp(r){
  var gcd = tbU57s9_gcd, ratio = tbU57s9_ratio, par = tbU57s9_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var n = pick(r, [2,3,4]);
    var m = pick(r, [1,2]);
    var A = (1);
    var B = (1 / Math.sqrt(n * m));
    var AB = (Math.sqrt((1 / 1 + 1 / m) / (1 + n)));
    if (!(Math.abs(A - AB) > 1e-9 && Math.abs(B - AB) > 1e-9)) continue;
    var _c = choices(r, [{t: "$f_B < f_{AB} < f_A$", v: "ok"}, {t: "$f_A < f_{AB} < f_B$", v: "rev", why: "大小を逆にした（$L$ や $C$ が大きいほど共振周波数は低い）"}, {t: "$f_{AB} < f_B < f_A$", v: "ser", why: "つなぐとさらに低くなるとした（コンデンサの直列で合成の $C$ は小さくなる）"}, {t: "$f_B < f_A < f_{AB}$", v: "hi", why: "つないだ回路をいちばん高くした"}]);
    return {form: "u57s9cmp", text: "コイル $L$ とコンデンサ $C$ の直列の回路 A、コイル $" + fmt(n) + "L$ とコンデンサ $" + fmt(m == 1 ? '' : m) + "C$ の直列の回路 B があります。共振周波数をそれぞれ $f_A$、$f_B$、A と B をさらに直列につないだ回路の共振周波数を $f_{AB}$ とします。大小の関係はどれですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["$f = \\dfrac{1}{2\\pi\\sqrt{LC}}$ なので、$LC$ が大きいほど低い　A：$LC$、B：$" + fmt(n * m) + "LC$", "A と B の直列：$L$ は $" + fmt(1 + n) + "L$、$C$ は和分の積 $" + fmt(m / (1 + m)) + "C$　積は $" + fmt((1 + n) * m / (1 + m)) + "LC$　$f_B < f_{AB} < f_A$"], chk: {form: "u57s9cmp", p: {n: n, m: m}}};
  }
  throw new Error("u57s9cmp：条件に合う数字が見つからない");
}
// 57-10 電流を同相の分と遅れ分に分ける の練習（※ textbook/gen/make_section.py が textbook/gen/data/u57_s10.py から作った。手で直さない（データを直して作り直す）。）
function tbU57s10_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU57s10_ratio(a){ var g = a.reduce(function(x, y){ return tbU57s10_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU57s10_par(a, b){ return a * b / (a + b); }
function tbU57s10_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU57s10_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU57s10_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU57s10_Qlag(r){
  var gcd = tbU57s10_gcd, ratio = tbU57s10_ratio, par = tbU57s10_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I = pick(r, [5,10,20,25,30,40,50,60,80,100]);
    var pf = pick(r, [0.6,0.8]);
    var sn = (Math.sqrt(1 - pf * pf));
    if (!(true)) continue;
    var ok = (I * Math.sqrt(1 - pf * pf));
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s10_three4(ok, [{x: (I * pf), why: "$\\cos\\theta$ を掛けた（それは同相の分）", w: 0, cut: 0}, {x: (I), why: "分けていない", w: 1, cut: 1}, {x: (Math.sqrt(1 - pf * pf)), why: "$\\sin\\theta$ を出して止めた（$I$ を掛ける）", w: 2, cut: 1}, {x: (I * (1 - pf * pf)), why: "$\\sqrt{\\;\\;}$ をとっていない（$\\sin\\theta = \\sqrt{1 - \\cos^2\\theta}$）", w: 3, cut: 1}, {x: (I * (1 - pf)), why: "$\\sin\\theta = 1 - \\cos\\theta$ とした", w: 4, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s10lag", text: "力率 $" + fmt(pf) + "$（遅れ）の負荷に、$" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れています。電流の遅れ分（電圧より $90^\\circ$ 遅れた分）は何 A ですか。", fig: {kind: "u57s10ph", L: tbU57s10_fig({"ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":"{I}\\cos θ","a2l":4,"a2g":0,"a2y":-0.04,"a4":"{I}\\sin θ","a4o":"a2","a4l":3,"a4g":-90,"a3":"{I}","a3dot":true,"a3l":5,"a3g":-36.87,"g1":"θ","g1f":0,"g1t":-36.87}, [["a3", "{I}=" + qf(I, "A")], ["a3g", fmt(-Math.acos(pf) * 180 / Math.PI)], ["g1t", fmt(-Math.acos(pf) * 180 / Math.PI)], ["a2l", fmt(4 * pf / 0.8)], ["a4l", fmt(5 * Math.sqrt(1 - pf * pf))]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\sin\\theta = \\sqrt{1 - " + fmt(pf) + "^2} = " + fmt(sn) + "$", "$I\\sin\\theta = " + fmt(I) + " \\times " + fmt(sn) + " = " + qv(ok, "A") + "$"], chk: {form: "u57s10lag", p: {I: I, pf: pf}}};
  }
  throw new Error("u57s10lag：条件に合う数字が見つからない");
}
function tbU57s10_Qinp(r){
  var gcd = tbU57s10_gcd, ratio = tbU57s10_ratio, par = tbU57s10_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [100,200,400]);
    var I = pick(r, [5,10,20,25,30,40,50,60,80,100]);
    var pf = pick(r, [0.6,0.8]);
    var S = (V * I);
    var P = (V * I * pf);
    if (!(S <= 40000 && P != I * pf)) continue;
    var ok = (I * pf);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s10_three4(ok, [{x: (I * Math.sqrt(1 - pf * pf)), why: "$\\sin\\theta$ を掛けた（それは遅れ分）", w: 0, cut: 0}, {x: (I), why: "電流を出して止めた（分けていない）", w: 1, cut: 1}, {x: (I / pf), why: "力率で割った（同相の分は $I\\cos\\theta$）", w: 2, cut: 0}, {x: (P / 1000), why: "有効電力［kW］で止めた（電圧で割る）", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s10inp", text: "力率 $" + fmt(pf) + "$（遅れ）の負荷に、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の電圧を加えると、皮相電力は $" + fmt(S) + "\\,\\mathrm{V \\cdot A}$ でした。電流の同相の分（電圧と同じ向きの分）は何 A ですか。", fig: {kind: "u57s10ph", L: tbU57s10_fig({"ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":"{I}\\cos θ","a2l":4,"a2g":0,"a2y":-0.04,"a4":"{I}\\sin θ","a4o":"a2","a4l":3,"a4g":-90,"a3":"{I}","a3dot":true,"a3l":5,"a3g":-36.87,"g1":"θ","g1f":0,"g1t":-36.87}, [["a1", "{V}=" + qf(V, "V")], ["a3g", fmt(-Math.acos(pf) * 180 / Math.PI)], ["g1t", fmt(-Math.acos(pf) * 180 / Math.PI)], ["a2l", fmt(4 * pf / 0.8)], ["a4l", fmt(5 * Math.sqrt(1 - pf * pf))]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I = \\dfrac{" + fmt(S) + "}{" + fmt(V) + "} = " + qv(I, "A") + "$", "$I\\cos\\theta = " + fmt(I) + " \\times " + fmt(pf) + " = " + qv(ok, "A") + "$"], chk: {form: "u57s10inp", p: {V: V, I: I, pf: pf}}};
  }
  throw new Error("u57s10inp：条件に合う数字が見つからない");
}
function tbU57s10_Qtot(r){
  var gcd = tbU57s10_gcd, ratio = tbU57s10_ratio, par = tbU57s10_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I = pick(r, [5,10,20,25,30,40,50,60,80,100]);
    var pf = pick(r, [0.6,0.8]);
    var IR = pick(r, [5,6,7,8,9,10,12,14,15,16,18,20,24,25,30,32,35,36,40,45,48,50,56,60,64,70,75,80]);
    var Ip = (I * pf);
    var Iq = (I * Math.sqrt(1 - pf * pf));
    var T = (Math.sqrt((I * pf + IR) * (I * pf + IR) + I * I * (1 - pf * pf)));
    if (!(Math.abs(T - Math.round(T)) < 1e-9 && I != IR)) continue;
    var ok = (T);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s10_three4(ok, [{x: (I + IR), why: "数字のまま足した（抵抗の電流は同相の分にだけ足す）", w: 0, cut: 0}, {x: (I * pf + IR), why: "同相の分の和で止めた（遅れ分と三平方の定理）", w: 1, cut: 1}, {x: (Math.sqrt(I * I + IR * IR)), why: "負荷の電流を分けずに、抵抗の電流と直角に足した", w: 2, cut: 0}, {x: (I * Math.sqrt(1 - pf * pf)), why: "遅れ分を出して止めた", w: 3, cut: 1}, {x: (I * pf), why: "同相の分を出して止めた（抵抗の電流を足す）", w: 4, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s10tot", text: "力率 $" + fmt(pf) + "$（遅れ）の負荷に $" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れています。この負荷に抵抗を並列につなぐと、抵抗に $" + fmt(IR) + "\\,\\mathrm{A}$ 流れました。電源から流れる電流は何 A ですか。", fig: {kind: "u57s10ph", L: tbU57s10_fig({"ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":"{I}\\cos θ","a2l":4,"a2g":0,"a2y":-0.04,"a4":"{I}\\sin θ","a4o":"a2","a4l":3,"a4g":-90,"a3":"{I}","a3dot":true,"a3l":5,"a3g":-36.87,"g1":"θ","g1f":0,"g1t":-36.87}, [["a3", "{I}=" + qf(I, "A")], ["a3g", fmt(-Math.acos(pf) * 180 / Math.PI)], ["g1t", fmt(-Math.acos(pf) * 180 / Math.PI)], ["a2l", fmt(4 * pf / 0.8)], ["a4l", fmt(5 * Math.sqrt(1 - pf * pf))]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["同相の分 $" + fmt(I) + " \\times " + fmt(pf) + " = " + qv(Ip, "A") + "$、遅れ分 $" + fmt(I) + " \\times " + fmt(Math.sqrt(1 - pf * pf)) + " = " + qv(Iq, "A") + "$", "$\\sqrt{(" + fmt(Ip) + " + " + fmt(IR) + ")^2 + " + fmt(Iq) + "^2} = " + qv(ok, "A") + "$"], chk: {form: "u57s10tot", p: {I: I, pf: pf, IR: IR}}};
  }
  throw new Error("u57s10tot：条件に合う数字が見つからない");
}
// 57-11 周波数の違う物は2乗で足す の練習（※ textbook/gen/make_section.py が textbook/gen/data/u57_s11.py から作った。手で直さない（データを直して作り直す）。）
function tbU57s11_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU57s11_ratio(a){ var g = a.reduce(function(x, y){ return tbU57s11_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU57s11_par(a, b){ return a * b / (a + b); }
function tbU57s11_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU57s11_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU57s11_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU57s11_Qpw(r){
  var gcd = tbU57s11_gcd, ratio = tbU57s11_ratio, par = tbU57s11_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [2,4,5,10,20,50]);
    var a = pick(r, [2,4,6,8,10,20]);
    var b = pick(r, [1,2,3,4,5]);
    var n = pick(r, [2,3,5]);
    var P1 = (a * a / 2 * R);
    var P3 = (b * b / 2 * R);
    if (!(b < a && a * a / 2 * R + b * b / 2 * R <= 20000)) continue;
    var ok = (P1 + P3);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s11_three4(ok, [{x: (P1), why: "$\\omega t$ の電流の分だけを出した（もう1つも足す）", w: 0, cut: 1}, {x: ((a * a + b * b) * R), why: "最大値のまま2乗した（実効値は $\\sqrt{2}$ で割る）", w: 1, cut: 1}, {x: ((a + b) * (a + b) / 2 * R), why: "数字のまま足してから実効値にした（2乗して足す）", w: 2, cut: 0}, {x: (P3), why: "$" + fmt(n) + "\\omega t$ の電流の分だけを出した", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s11pw", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗に、電流 $i = " + fmt(a) + "\\sin\\omega t + " + fmt(b) + "\\sin " + fmt(n) + "\\omega t$［A］が流れています。抵抗の消費電力は何 W ですか。", fig: {kind: "u57s11rr", L: tbU57s11_fig({"src":"{i}","r":"{R}"}, [["r", "{R}=" + qf(R, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\dfrac{" + fmt(a) + "^2}{2} \\times " + fmt(R) + " = " + qv(P1, "W") + "$、$\\dfrac{" + fmt(b) + "^2}{2} \\times " + fmt(R) + " = " + qv(P3, "W") + "$", "$P = " + fmt(P1) + " + " + fmt(P3) + " = " + qv(ok, "W") + "$"], chk: {form: "u57s11pw", p: {R: R, a: a, b: b, n: n}}};
  }
  throw new Error("u57s11pw：条件に合う数字が見つからない");
}
function tbU57s11_Qdc(r){
  var gcd = tbU57s11_gcd, ratio = tbU57s11_ratio, par = tbU57s11_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I0 = pick(r, [3,5,6,8,9,12,15,20,24]);
    var Ia = pick(r, [3,4,5,6,8,9,12,15,16,20]);
    var T = (Math.sqrt(I0 * I0 + Ia * Ia));
    var Ia2 = (Ia * Math.sqrt(2));
    if (!(Math.abs(T - Math.round(T)) < 1e-9 && I0 != Ia)) continue;
    var ok = (T);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s11_three4(ok, [{x: (I0 + Ia), why: "数字のまま足した（周波数が違う物は2乗して足す）", w: 0, cut: 0}, {x: (Ia), why: "交流の分だけを出した（直流の分も2乗して足す）", w: 1, cut: 1}, {x: (I0), why: "直流の分だけを出した", w: 2, cut: 1}, {x: (I0 * I0 + Ia * Ia), why: "2乗して足したまま（$\\sqrt{\\;\\;}$ をとる）", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s11dc", text: "電流 $i = " + fmt(I0) + " + " + fmt(Ia) + "\\sqrt{2}\\sin\\omega t$［A］の実効値は何 A ですか。", fig: {kind: "u57s11rr", L: tbU57s11_fig({"src":"{i}","r":"{R}"}, [["r", "{R}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["交流の分の実効値は $\\dfrac{" + fmt(Ia) + "\\sqrt{2}}{\\sqrt{2}} = " + fmt(Ia) + "\\,\\mathrm{A}$", "$I = \\sqrt{" + fmt(I0) + "^2 + " + fmt(Ia) + "^2} = " + qv(ok, "A") + "$"], chk: {form: "u57s11dc", p: {I0: I0, Ia: Ia}}};
  }
  throw new Error("u57s11dc：条件に合う数字が見つからない");
}
function tbU57s11_Qvi(r){
  var gcd = tbU57s11_gcd, ratio = tbU57s11_ratio, par = tbU57s11_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V1 = pick(r, [100,200]);
    var V3 = pick(r, [10,20,30,40]);
    var I1 = pick(r, [2,4,5,10]);
    var I3 = pick(r, [1,2,3]);
    var p1 = pick(r, [0,1]);
    var p3 = pick(r, [0,1]);
    var c1 = ([1, 0.5][p1]);
    var c3 = ([1, 0.5][p3]);
    var P1 = (V1 * I1 * [1, 0.5][p1]);
    var P3 = (V3 * I3 * [1, 0.5][p3]);
    var d1 = (['', ' - \\dfrac{\\pi}{3}'][p1]);
    var d3 = (['', ' - \\dfrac{\\pi}{3}'][p3]);
    if (!(p1 + p3 >= 1 && V3 * I3 != V1 * I1)) continue;
    var ok = (P1 + P3);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s11_three4(ok, [{x: (P1), why: "$\\omega t$ の組だけを出した（$3\\omega t$ の組も足す）", w: 0, cut: 1}, {x: (V1 * I1 + V3 * I3), why: "$\\cos\\theta$ を掛けていない", w: 1, cut: 0}, {x: (P3), why: "$3\\omega t$ の組だけを出した", w: 2, cut: 1}, {x: ((V1 + V3) * (I1 + I3)), why: "周波数の違う組も掛けて足した（同じ周波数どうしだけ）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "W", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s11vi", text: "電圧 $v = " + fmt(V1) + "\\sqrt{2}\\sin\\omega t + " + fmt(V3) + "\\sqrt{2}\\sin 3\\omega t$［V］を負荷に加えると、電流 $i = " + fmt(I1) + "\\sqrt{2}\\sin(\\omega t" + String(d1) + ") + " + fmt(I3) + "\\sqrt{2}\\sin(3\\omega t" + String(d3) + ")$［A］が流れました。負荷の消費電力は何 W ですか。", fig: {kind: "u57s11rr", L: tbU57s11_fig({"src":"{i}","r":"{R}"}, [["r", "{R}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["同じ周波数どうしの $VI\\cos\\theta$：$" + fmt(V1) + " \\times " + fmt(I1) + " \\times " + fmt(c1) + " = " + qv(P1, "W") + "$、$" + fmt(V3) + " \\times " + fmt(I3) + " \\times " + fmt(c3) + " = " + qv(P3, "W") + "$", "$P = " + fmt(P1) + " + " + fmt(P3) + " = " + qv(ok, "W") + "$"], chk: {form: "u57s11vi", p: {V1: V1, V3: V3, I1: I1, I3: I3, p1: p1, p3: p3}}};
  }
  throw new Error("u57s11vi：条件に合う数字が見つからない");
}
// 57-12 文の正誤 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u57_s12.py から作った。手で直さない（データを直して作り直す）。）
function tbU57s12_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU57s12_ratio(a){ var g = a.reduce(function(x, y){ return tbU57s12_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU57s12_par(a, b){ return a * b / (a + b); }
function tbU57s12_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU57s12_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU57s12_Qng(r){
  var gcd = tbU57s12_gcd, ratio = tbU57s12_ratio, par = tbU57s12_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [0,1,2,3,4]);
    var FT = (['力率は、皮相電力を有効電力で割った値である。', 'コイルに流れる電流は、電圧より $90^\\circ$ 進む。', 'RLC 直列回路の共振では、インピーダンスが最大になる。', '正弦波交流の実効値は、最大値の $\\sqrt{2}$ 倍である。', 'コンデンサの容量性リアクタンスは、周波数に比例する。'][k]);
    var FW = (['力率は $\\dfrac{P}{S}$（有効電力を皮相電力で割る）', 'コイルの電流は $90^\\circ$ 遅れる', '直列共振では $Z = R$ で最小', '実効値は最大値の $\\dfrac{1}{\\sqrt{2}}$ 倍', '容量性リアクタンスは周波数に反比例'][k]);
    var T1 = (['RLC 直列回路の共振では、電圧と電流は同相になる。', '正弦波交流の平均値は、最大値の約 $0.637$ 倍である。', '$\\omega L > \\dfrac{1}{\\omega C}$ のとき、RLC 直列回路の電流は電圧より遅れる。', 'コイルの誘導性リアクタンスは、周波数に比例する。', '正弦波交流の実効値は、最大値の $\\dfrac{1}{\\sqrt{2}}$ 倍である。', 'コンデンサの容量性リアクタンスは、周波数に反比例する。', '回路の消費電力は、抵抗だけで消費する電力である。'][[0, 1, 1, 0, 0][k]]);
    var T2 = (['RLC 直列回路の共振では、電圧と電流は同相になる。', '正弦波交流の平均値は、最大値の約 $0.637$ 倍である。', '$\\omega L > \\dfrac{1}{\\omega C}$ のとき、RLC 直列回路の電流は電圧より遅れる。', 'コイルの誘導性リアクタンスは、周波数に比例する。', '正弦波交流の実効値は、最大値の $\\dfrac{1}{\\sqrt{2}}$ 倍である。', 'コンデンサの容量性リアクタンスは、周波数に反比例する。', '回路の消費電力は、抵抗だけで消費する電力である。'][[3, 2, 3, 2, 1][k]]);
    var T3 = (['RLC 直列回路の共振では、電圧と電流は同相になる。', '正弦波交流の平均値は、最大値の約 $0.637$ 倍である。', '$\\omega L > \\dfrac{1}{\\omega C}$ のとき、RLC 直列回路の電流は電圧より遅れる。', 'コイルの誘導性リアクタンスは、周波数に比例する。', '正弦波交流の実効値は、最大値の $\\dfrac{1}{\\sqrt{2}}$ 倍である。', 'コンデンサの容量性リアクタンスは、周波数に反比例する。', '回路の消費電力は、抵抗だけで消費する電力である。'][[5, 6, 4, 5, 4][k]]);
    var _c = choices(r, [{t: String(FT), v: "ok"}, {t: String(T1), v: "t1", why: "正しい文（教えた事と同じ）"}, {t: String(T2), v: "t2", why: "正しい文（教えた事と同じ）"}, {t: String(T3), v: "t3", why: "正しい文（教えた事と同じ）"}]);
    return {form: "u57s12ng", text: "交流の回路について、次のうち誤っているものはどれですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["1つずつ、教えた事と照らす", "誤り：正しくは " + String(FW)], chk: {form: "u57s12ng", p: {k: k}}};
  }
  throw new Error("u57s12ng：条件に合う数字が見つからない");
}
function tbU57s12_Qtr(r){
  var gcd = tbU57s12_gcd, ratio = tbU57s12_ratio, par = tbU57s12_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [0,1,2,3,4]);
    var TT = (['RLC 直列回路の共振では、電圧と電流は同相になる。', '正弦波交流の平均値は、最大値の約 $0.637$ 倍である。', '$\\omega L > \\dfrac{1}{\\omega C}$ のとき、RLC 直列回路の電流は電圧より遅れる。', 'コイルの誘導性リアクタンスは、周波数に比例する。', '正弦波交流の実効値は、最大値の $\\dfrac{1}{\\sqrt{2}}$ 倍である。', 'コンデンサの容量性リアクタンスは、周波数に反比例する。', '回路の消費電力は、抵抗だけで消費する電力である。'][k]);
    var F1 = (['力率は、皮相電力を有効電力で割った値である。', 'コイルに流れる電流は、電圧より $90^\\circ$ 進む。', 'RLC 直列回路の共振では、インピーダンスが最大になる。', '正弦波交流の実効値は、最大値の $\\sqrt{2}$ 倍である。', 'コンデンサの容量性リアクタンスは、周波数に比例する。'][[0, 0, 0, 0, 1][k]]);
    var F2 = (['力率は、皮相電力を有効電力で割った値である。', 'コイルに流れる電流は、電圧より $90^\\circ$ 進む。', 'RLC 直列回路の共振では、インピーダンスが最大になる。', '正弦波交流の実効値は、最大値の $\\sqrt{2}$ 倍である。', 'コンデンサの容量性リアクタンスは、周波数に比例する。'][[1, 2, 3, 2, 2][k]]);
    var F3 = (['力率は、皮相電力を有効電力で割った値である。', 'コイルに流れる電流は、電圧より $90^\\circ$ 進む。', 'RLC 直列回路の共振では、インピーダンスが最大になる。', '正弦波交流の実効値は、最大値の $\\sqrt{2}$ 倍である。', 'コンデンサの容量性リアクタンスは、周波数に比例する。'][[3, 4, 4, 3, 4][k]]);
    var W1 = (['力率は $\\dfrac{P}{S}$（有効電力を皮相電力で割る）', 'コイルの電流は $90^\\circ$ 遅れる', '直列共振では $Z = R$ で最小', '実効値は最大値の $\\dfrac{1}{\\sqrt{2}}$ 倍', '容量性リアクタンスは周波数に反比例'][[0, 0, 0, 0, 1][k]]);
    var W2 = (['力率は $\\dfrac{P}{S}$（有効電力を皮相電力で割る）', 'コイルの電流は $90^\\circ$ 遅れる', '直列共振では $Z = R$ で最小', '実効値は最大値の $\\dfrac{1}{\\sqrt{2}}$ 倍', '容量性リアクタンスは周波数に反比例'][[1, 2, 3, 2, 2][k]]);
    var W3 = (['力率は $\\dfrac{P}{S}$（有効電力を皮相電力で割る）', 'コイルの電流は $90^\\circ$ 遅れる', '直列共振では $Z = R$ で最小', '実効値は最大値の $\\dfrac{1}{\\sqrt{2}}$ 倍', '容量性リアクタンスは周波数に反比例'][[3, 4, 4, 3, 4][k]]);
    var _c = choices(r, [{t: String(TT), v: "ok"}, {t: String(F1), v: "f1", why: "誤り：正しくは " + String(W1)}, {t: String(F2), v: "f2", why: "誤り：正しくは " + String(W2)}, {t: String(F3), v: "f3", why: "誤り：正しくは " + String(W3)}]);
    return {form: "u57s12tr", text: "交流の回路について、次のうち正しいものはどれですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["1つずつ、教えた事と照らす", "正しい：" + String(TT)], chk: {form: "u57s12tr", p: {k: k}}};
  }
  throw new Error("u57s12tr：条件に合う数字が見つからない");
}
function tbU57s12_Qfill(r){
  var gcd = tbU57s12_gcd, ratio = tbU57s12_ratio, par = tbU57s12_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var L = pick(r, [10,20,50,100]);
    var C = pick(r, [10,20,50,100]);
    var w = pick(r, [100,200,500,1000]);
    var XL = (w * L / 1000);
    var XC = (1000000 / (w * C));
    var A = (w * L / 1000 > 1000000 / (w * C) ? 'lag' : 'lead');
    var AW = (w * L / 1000 > 1000000 / (w * C) ? '遅れる' : '進む');
    var BW = (w * L / 1000 > 1000000 / (w * C) ? '進む' : '遅れる');
    var B = (w * L / 1000 > 1000000 / (w * C) ? 'lead' : 'lag');
    if (!(nice(XL) && nice(XC) && XL != XC && XL >= 1 && XC >= 1 && XL <= 1000 && XC <= 1000)) continue;
    var _c = choices(r, [{t: "（ア）" + String(AW) + "（イ）最小", v: String(A) + ",min"}, {t: "（ア）" + String(BW) + "（イ）最小", v: String(B) + ",min", why: "$X_L$ と $X_C$ の大小を逆に読んだ（$X_L$ が大きければ遅れる）"}, {t: "（ア）" + String(AW) + "（イ）最大", v: String(A) + ",max", why: "直列共振では $Z = R$ で最小"}, {t: "（ア）" + String(BW) + "（イ）最大", v: String(B) + ",max", why: "大小も、共振の時の $Z$ も逆"}]);
    return {form: "u57s12fill", text: "$" + fmt(L) + "\\,\\mathrm{mH}$ のコイルと $" + fmt(C) + "\\,\\mu\\mathrm{F}$ のコンデンサと抵抗を直列につなぎ、角周波数 $" + fmt(w) + "\\,\\mathrm{rad/s}$ の交流電源につなぐと、電流は電圧より（ア）。周波数を変えて共振させると、インピーダンスは（イ）になる。（ア）（イ）の組はどれですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["$X_L = " + fmt(w) + " \\times " + fmt(L / 1000) + " = " + qv(XL, "O") + "$、$X_C = \\dfrac{1}{" + fmt(w) + " \\times " + fmt(C) + " \\times 10^{-6}} = " + qv(XC, "O") + "$", "（ア）" + String(AW) + "（イ）最小"], chk: {form: "u57s12fill", p: {L: L, C: C, w: w}}};
  }
  throw new Error("u57s12fill：条件に合う数字が見つからない");
}
// 57-13 周波数がとても高い・低い時 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u57_s13.py から作った。手で直さない（データを直して作り直す）。）
function tbU57s13_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU57s13_ratio(a){ var g = a.reduce(function(x, y){ return tbU57s13_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU57s13_par(a, b){ return a * b / (a + b); }
function tbU57s13_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU57s13_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU57s13_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU57s13_Qhi(r){
  var gcd = tbU57s13_gcd, ratio = tbU57s13_ratio, par = tbU57s13_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [20,50,100,200]);
    var R1 = pick(r, [5,10,20,25,30,40,50]);
    var R2 = pick(r, [5,10,20,25,30,40,50]);
    var IH = (V / R1);
    var IL = (V / (R1 + R2));
    if (!(R1 != R2 && nice(IH) && nice(IL) && nice(V / R2) && IH != R1)) continue;
    var ok = (IH);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s13_three4(ok, [{x: (IL), why: "コンデンサを切れた線と読んだ（それは周波数がとても低い時）", w: 0, cut: 0}, {x: (V / R2), why: "$R_2$ だけで割った（$R_2$ は導線で飛ばされる）", w: 1, cut: 1}, {x: (R1), why: "残る抵抗で止めた（電圧を割る）", w: 2, cut: 1}, {x: (V / (R1 * R2 / (R1 + R2))), why: "$R_1$ と $R_2$ を並列とした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s13hi", text: "図のように、$" + fmt(R1) + "\\,\\Omega$ の抵抗 $R_1$ の先に、コンデンサと $" + fmt(R2) + "\\,\\Omega$ の抵抗 $R_2$ の並列をつなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につなぎました。電源の周波数がとても高い時、電流は何 A ですか。", fig: {kind: "u57s13hp", L: tbU57s13_fig({"src":"{V}","r1":"{R}_1","c":"{C}","r2":"{R}_2","i":"{I}"}, [["src", "{V}=" + qf(V, "V")], ["r1", "{R}_1=" + qf(R1, "O")], ["r2", "{R}_2=" + qf(R2, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["とても高い＝コンデンサは導線。$R_2$ は飛ばされる", "$I = \\dfrac{" + fmt(V) + "}{" + fmt(R1) + "} = " + qv(ok, "A") + "$"], chk: {form: "u57s13hi", p: {V: V, R1: R1, R2: R2}}};
  }
  throw new Error("u57s13hi：条件に合う数字が見つからない");
}
function tbU57s13_Qlo(r){
  var gcd = tbU57s13_gcd, ratio = tbU57s13_ratio, par = tbU57s13_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [20,50,100,200]);
    var R1 = pick(r, [5,10,20,25,30,40,50]);
    var R2 = pick(r, [5,10,20,25,30,40,50]);
    var IH = (V / R1);
    var IL = (V / (R1 + R2));
    if (!(R1 != R2 && nice(IH) && nice(IL) && nice(V / R2) && IL != R1 + R2)) continue;
    var ok = (IL);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s13_three4(ok, [{x: (IH), why: "コンデンサを導線と読んだ（それは周波数がとても高い時）", w: 0, cut: 0}, {x: (R1 + R2), why: "合成の抵抗で止めた（電圧を割る）", w: 1, cut: 1}, {x: (V / R2), why: "$R_2$ だけで割った（$R_1$ も直列に残る）", w: 2, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s13lo", text: "図のように、$" + fmt(R1) + "\\,\\Omega$ の抵抗 $R_1$ の先に、コンデンサと $" + fmt(R2) + "\\,\\Omega$ の抵抗 $R_2$ の並列をつなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につなぎました。電源の周波数がとても低い時、電流は何 A ですか。", fig: {kind: "u57s13hp", L: tbU57s13_fig({"src":"{V}","r1":"{R}_1","c":"{C}","r2":"{R}_2","i":"{I}"}, [["src", "{V}=" + qf(V, "V")], ["r1", "{R}_1=" + qf(R1, "O")], ["r2", "{R}_2=" + qf(R2, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["とても低い＝コンデンサは切れた線。電流は $R_1$ と $R_2$ を通る", "$I = \\dfrac{" + fmt(V) + "}{" + fmt(R1) + " + " + fmt(R2) + "} = " + qv(ok, "A") + "$"], chk: {form: "u57s13lo", p: {V: V, R1: R1, R2: R2}}};
  }
  throw new Error("u57s13lo：条件に合う数字が見つからない");
}
function tbU57s13_Qrat(r){
  var gcd = tbU57s13_gcd, ratio = tbU57s13_ratio, par = tbU57s13_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [20,50,100,200]);
    var R1 = pick(r, [5,10,20,25,30,40,50]);
    var R2 = pick(r, [5,10,20,25,30,40,50]);
    var IH = (V / R1);
    var IL = (V / (R1 + R2));
    if (!(R1 != R2 && nice(IH) && nice(IL) && nice((R1 + R2) / R1) && nice(R1 / (R1 + R2)) && nice(R2 / R1) && IH != (R1 + R2) / R1 && IL != (R1 + R2) / R1)) continue;
    var ok = ((R1 + R2) / R1);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU57s13_three4(ok, [{x: (R1 / (R1 + R2)), why: "比を逆にした（高い時の電流のほうが大きい）", w: 0, cut: 0}, {x: (IH), why: "高い時の電流を出して止めた", w: 1, cut: 1}, {x: (IL), why: "低い時の電流を出して止めた", w: 2, cut: 1}, {x: (R2 / R1), why: "低い時の抵抗を $R_2$ だけとした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "X", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u57s13rat", text: "図のように、$" + fmt(R1) + "\\,\\Omega$ の抵抗 $R_1$ の先に、コンデンサと $" + fmt(R2) + "\\,\\Omega$ の抵抗 $R_2$ の並列をつなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につなぎました。周波数がとても高い時の電流は、とても低い時の電流の何倍ですか。", fig: {kind: "u57s13hp", L: tbU57s13_fig({"src":"{V}","r1":"{R}_1","c":"{C}","r2":"{R}_2","i":"{I}"}, [["src", "{V}=" + qf(V, "V")], ["r1", "{R}_1=" + qf(R1, "O")], ["r2", "{R}_2=" + qf(R2, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["高い時 $\\dfrac{" + fmt(V) + "}{" + fmt(R1) + "} = " + qv(IH, "A") + "$、低い時 $\\dfrac{" + fmt(V) + "}{" + fmt(R1) + " + " + fmt(R2) + "} = " + qv(IL, "A") + "$", "$\\dfrac{" + fmt(IH) + "}{" + fmt(IL) + "} = " + qv(ok, "X") + "$"], chk: {form: "u57s13rat", p: {V: V, R1: R1, R2: R2}}};
  }
  throw new Error("u57s13rat：条件に合う数字が見つからない");
}
var GEN = {
  // 57-1 電流から Z、三平方を逆に
  1: function(r, lv){ return pick(r, lv && {b: [tbU57s1_Qx, tbU57s1_Qx, tbU57s1_Qx], c: [tbU57s1_Qrr, tbU57s1_Qrr], a: [tbU57s1_Qvv, tbU57s1_Qvv]}[lv] || [tbU57s1_Qx, tbU57s1_Qx, tbU57s1_Qx, tbU57s1_Qrr, tbU57s1_Qrr, tbU57s1_Qvv, tbU57s1_Qvv])(r); },
  // 57-2 周波数が変わった後の電流
  2: function(r, lv){ return pick(r, lv && {b: [tbU57s2_Qci, tbU57s2_Qci, tbU57s2_Qci], c: [tbU57s2_Qli, tbU57s2_Qli], a: [tbU57s2_Qkf, tbU57s2_Qkf]}[lv] || [tbU57s2_Qci, tbU57s2_Qci, tbU57s2_Qci, tbU57s2_Qli, tbU57s2_Qli, tbU57s2_Qkf, tbU57s2_Qkf])(r); },
  // 57-3 力率から三角形の辺
  3: function(r, lv){ return pick(r, lv && {b: [tbU57s3_Qxpf, tbU57s3_Qxpf, tbU57s3_Qxpf], c: [tbU57s3_Qcos, tbU57s3_Qcos], a: [tbU57s3_Qvpf, tbU57s3_Qvpf]}[lv] || [tbU57s3_Qxpf, tbU57s3_Qxpf, tbU57s3_Qxpf, tbU57s3_Qcos, tbU57s3_Qcos, tbU57s3_Qvpf, tbU57s3_Qvpf])(r); },
  // 57-4 位相差からリアクタンス
  4: function(r, lv){ return pick(r, lv && {b: [tbU57s4_Qdeg60, tbU57s4_Qdeg60, tbU57s4_Qdeg60], c: [tbU57s4_Qphase, tbU57s4_Qphase], a: [tbU57s4_Qcap, tbU57s4_Qcap]}[lv] || [tbU57s4_Qdeg60, tbU57s4_Qdeg60, tbU57s4_Qdeg60, tbU57s4_Qphase, tbU57s4_Qphase, tbU57s4_Qcap, tbU57s4_Qcap])(r); },
  // 57-5 無効電力から抵抗
  5: function(r, lv){ return pick(r, lv && {b: [tbU57s5_Qrq, tbU57s5_Qrq, tbU57s5_Qrq], c: [tbU57s5_Qxp, tbU57s5_Qxp], a: [tbU57s5_Qipq, tbU57s5_Qipq]}[lv] || [tbU57s5_Qrq, tbU57s5_Qrq, tbU57s5_Qrq, tbU57s5_Qxp, tbU57s5_Qxp, tbU57s5_Qipq, tbU57s5_Qipq])(r); },
  // 57-6 電流から抵抗の電力
  6: function(r, lv){ return pick(r, lv && {b: [tbU57s6_Qpi, tbU57s6_Qpi, tbU57s6_Qpi], c: [tbU57s6_Qpz, tbU57s6_Qpz], a: [tbU57s6_Qxi, tbU57s6_Qxi]}[lv] || [tbU57s6_Qpi, tbU57s6_Qpi, tbU57s6_Qpi, tbU57s6_Qpz, tbU57s6_Qpz, tbU57s6_Qxi, tbU57s6_Qxi])(r); },
  // 57-7 共振の時のコイルの電圧
  7: function(r, lv){ return pick(r, lv && {b: [tbU57s7_Qvl, tbU57s7_Qvl, tbU57s7_Qvl], c: [tbU57s7_Qxl, tbU57s7_Qxl], a: [tbU57s7_Qlw, tbU57s7_Qlw]}[lv] || [tbU57s7_Qvl, tbU57s7_Qvl, tbU57s7_Qvl, tbU57s7_Qxl, tbU57s7_Qxl, tbU57s7_Qlw, tbU57s7_Qlw])(r); },
  // 57-8 電流が最大・最小なら共振
  8: function(r, lv){ return pick(r, lv && {b: [tbU57s8_Qrat, tbU57s8_Qrat, tbU57s8_Qrat], c: [tbU57s8_Qcap, tbU57s8_Qcap], a: [tbU57s8_Qpw, tbU57s8_Qpw]}[lv] || [tbU57s8_Qrat, tbU57s8_Qrat, tbU57s8_Qrat, tbU57s8_Qcap, tbU57s8_Qcap, tbU57s8_Qpw, tbU57s8_Qpw])(r); },
  // 57-9 合成した C で共振
  9: function(r, lv){ return pick(r, lv && {b: [tbU57s9_Qws, tbU57s9_Qws, tbU57s9_Qws], c: [tbU57s9_Qcinv, tbU57s9_Qcinv], a: [tbU57s9_Qcmp, tbU57s9_Qcmp]}[lv] || [tbU57s9_Qws, tbU57s9_Qws, tbU57s9_Qws, tbU57s9_Qcinv, tbU57s9_Qcinv, tbU57s9_Qcmp, tbU57s9_Qcmp])(r); },
  // 57-10 電流を同相の分と遅れ分に分ける
  10: function(r, lv){ return pick(r, lv && {b: [tbU57s10_Qlag, tbU57s10_Qlag, tbU57s10_Qlag], c: [tbU57s10_Qinp, tbU57s10_Qinp], a: [tbU57s10_Qtot, tbU57s10_Qtot]}[lv] || [tbU57s10_Qlag, tbU57s10_Qlag, tbU57s10_Qlag, tbU57s10_Qinp, tbU57s10_Qinp, tbU57s10_Qtot, tbU57s10_Qtot])(r); },
  // 57-11 周波数の違う物は2乗で足す
  11: function(r, lv){ return pick(r, lv && {b: [tbU57s11_Qpw, tbU57s11_Qpw, tbU57s11_Qpw], c: [tbU57s11_Qdc, tbU57s11_Qdc], a: [tbU57s11_Qvi, tbU57s11_Qvi]}[lv] || [tbU57s11_Qpw, tbU57s11_Qpw, tbU57s11_Qpw, tbU57s11_Qdc, tbU57s11_Qdc, tbU57s11_Qvi, tbU57s11_Qvi])(r); },
  // 57-12 文の正誤
  12: function(r, lv){ return pick(r, lv && {b: [tbU57s12_Qng, tbU57s12_Qng, tbU57s12_Qng], c: [tbU57s12_Qtr, tbU57s12_Qtr], a: [tbU57s12_Qfill, tbU57s12_Qfill]}[lv] || [tbU57s12_Qng, tbU57s12_Qng, tbU57s12_Qng, tbU57s12_Qtr, tbU57s12_Qtr, tbU57s12_Qfill, tbU57s12_Qfill])(r); },
  // 57-13 周波数がとても高い・低い時
  13: function(r, lv){ return pick(r, lv && {b: [tbU57s13_Qhi, tbU57s13_Qhi, tbU57s13_Qhi], c: [tbU57s13_Qlo, tbU57s13_Qlo], a: [tbU57s13_Qrat, tbU57s13_Qrat]}[lv] || [tbU57s13_Qhi, tbU57s13_Qhi, tbU57s13_Qhi, tbU57s13_Qlo, tbU57s13_Qlo, tbU57s13_Qrat, tbU57s13_Qrat])(r); }
};

return {kinds: KINDS, flowk: FLOWK, gen: GEN, data: {"slides":[{"id":"t57s1e","scene":"t57s1e","kind":"u57s1zt","lab":{"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{R}","a1l":4,"a1g":0,"a2":"{X}_L","a2o":"a1","a2l":3,"a2g":90,"a3":"{Z}","a3l":5,"a3g":36.87},"viewbox":"198 261 861 1115","band":{"want":"電流が分かった時のリアクタンス $X_L$","ans":"$Z = \\dfrac{V}{I}$ を出して、$X_L = \\sqrt{Z^2 - R^2}$","full":"電源の電圧を電流で割るとインピーダンスの大きさ Z。Z は三角形の斜めの辺なので、三平方の定理を逆に使って X_L = √(Z² − R²)。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"電流が分かった時の、コイルのリアクタンスを求めます。","at":{"強調":1.0},"after":[],"emph":["L"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"電源の電圧を電流で割ると、インピーダンスの大きさです。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"emph":["src","I","A3"],"eq":[{"cont":false,"items":[["Z = \\dfrac{V}{I}"]]}],"emphPre":["src","I"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"〖$Z$ は三角形の斜めの辺〗です。この値を、次の三平方の定理に使います。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["A3"]},{"text":"三平方の定理を逆に使って、残りの辺を出します。","at":{"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"emph":["A1","A2","A3","R","L"],"eq":[{"cont":false,"items":[["X_L = \\sqrt{Z^2 - R^2}"]]}],"ans":true,"emphPre":["A1","A2","A3"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u57s1ztL","u57s1ztw1"],"zlo":["u57s1ztRw","u57s1ztw3"],"zmid":["u57s1ztw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{},"route":[]}},{"id":"t57s1x","scene":"t57s1x","kind":"u57s1zt","lab":{"src":"{V}=100 V","r":"{R}=4 Ω","l":"{X}_L","i":"{I}=20 A","a1":"4","a1l":4,"a1g":0,"a2":["{X}_L","{X}_L=3"],"a2o":"a1","a2l":3,"a2g":90,"a3":["{Z}","{Z}=5"],"a3l":5,"a3g":36.87},"viewbox":"198 261 861 1115","band":{"want":"コイルの誘導性リアクタンス $X_L$","known":"$V = 100\\,\\mathrm{V},\\;\\; I = 20\\,\\mathrm{A},\\;\\; R = 4\\,\\Omega$","ans":"$X_L = 3\\,\\Omega$"},"narr":{"start":{"co":1,"a3v":0,"a2v":0},"steps":[{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"求めるのは、コイルの誘導性リアクタンスで、$X_L$ と書きます。","at":{"強調":1.0},"after":[],"emph":["L","A2"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"交流のオームの法則です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き"],"route":1,"emph":["src","I","A3"],"eq":[{"cont":false,"items":[["Z = \\dfrac{100}{20}"],["= 5\\,\\Omega"]]}],"move":"z"},{"text":"〖この $5\\,\\Omega$ を、三角形の斜めの辺に使います〗。","at":{"強調":1.0},"after":[],"emph":["A3"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"三平方の定理を逆に使います。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":2,"emph":["A2","L"],"eq":[{"cont":false,"items":[["X_L = \\sqrt{5^2 - 4^2}"],["= \\sqrt{9} = 3\\,\\Omega"]]}],"move":"x","ans":true,"emphPre":["A1","A2","A3","L"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u57s1ztL","u57s1ztw1"],"zlo":["u57s1ztRw","u57s1ztw3"],"zmid":["u57s1ztw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"z":{"to":{"a3v":1},"dur":0.5},"x":{"to":{"a2v":1},"dur":0.5}},"route":[]}},{"id":"t57s2e","scene":"t57s2e","kind":"u57s2zc","lab":{"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","a1":"{R}","a1l":6,"a1g":0,"a2":"{X}_C","a2o":"a1","a2l":8,"a2g":-90,"a3":"{Z}","a3l":10,"a3g":-53.13},"viewbox":"196 254 863 1122","band":{"want":"周波数を変えた後の電流","ans":"$X_C$ を周波数の比で直し、$Z = \\sqrt{R^2 + X_C^2}$、$I = \\dfrac{V}{Z}$","full":"周波数を n 倍にすると、X_C は 1/n 倍、X_L は n 倍。抵抗は変わらない。直したリアクタンスで三平方の定理を使い、電源の電圧を割る。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"周波数を変えた後の電流を求めます。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"容量性リアクタンスは、〖周波数に反比例〗します。周波数を 2 倍にすると、$X_C$ は半分です。抵抗は変わりません。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["C","A2"],"eq":[{"cont":false,"items":[["X_C = \\dfrac{1}{2\\pi f C}"]]}]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"〖直した $X_C$ を、三角形の辺に使います〗。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["A1","A2","A3","C","R"],"eq":[{"cont":false,"items":[["Z = \\sqrt{R^2 + X_C^2}"]]}],"emphPre":["A1","A2","A3","C"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"電源の電圧を $Z$ で割ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"emph":["src","I","A3"],"eq":[{"cont":false,"items":[["I = \\dfrac{V}{Z}"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"I":["ia","ia:h","it0","it1"],"zhi":["u57s2zcL","u57s2zcw1"],"zlo":["u57s2zcRw","u57s2zcw3"],"zmid":["u57s2zcw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{},"route":[]}},{"id":"t57s2x","scene":"t57s2x","kind":"u57s2zc","lab":{"src":"{V}=100 V","r":"{R}=6 Ω","c":"{X}_C","i":["{I}","{I}=10 A"],"a1":"6","a1l":6,"a1g":0,"a2":["{X}_C","{X}_C=8"],"a2o":"a1","a2l":8,"a2g":-90,"a3":["{Z}","{Z}=10"],"a3l":10,"a3g":-53.13},"viewbox":"196 254 863 1122","band":{"want":"$100\\,\\mathrm{Hz}$ の時の電流 $I$","known":"$R = 6\\,\\Omega,\\;\\; 50\\,\\mathrm{Hz}$ の時 $X_C = 16\\,\\Omega,\\;\\; V = 100\\,\\mathrm{V}$","ans":"$I = 10\\,\\mathrm{A}$"},"narr":{"start":{"co":1,"a2v":0,"a3v":0,"iv":0},"steps":[{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"求めるのは、$100\\,\\mathrm{Hz}$ の時の電流です。","at":{"強調":1.0},"after":[],"emph":["I"]}]},{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"周波数が 2 倍なので、容量性リアクタンスは半分です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き"],"route":1,"emph":["C","A2"],"eq":[{"cont":false,"items":[["X_C = 16 \\times \\dfrac{50}{100}"],["= 8\\,\\Omega"]]}],"move":"x"},{"text":"〖この $8\\,\\Omega$ を三角形の辺に使います〗。","at":{"強調":1.0},"after":[],"emph":["A2"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"三平方の定理です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き"],"route":2,"emph":["A1","A2","A3"],"eq":[{"cont":false,"items":[["Z = \\sqrt{6^2 + 8^2}"],["= 10\\,\\Omega"]]}],"move":"z"}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"交流のオームの法則です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":3,"emph":["I"],"eq":[{"cont":false,"items":[["I = \\dfrac{100}{10}"],["= 10\\,\\mathrm{A}"]]}],"move":"i","ans":true,"emphPre":["src","I"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"I":["ia","ia:h","it0","it1"],"zhi":["u57s2zcL","u57s2zcw1"],"zlo":["u57s2zcRw","u57s2zcw3"],"zmid":["u57s2zcw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"x":{"to":{"a2v":1},"dur":0.5},"z":{"to":{"a3v":1},"dur":0.5},"i":{"to":{"iv":1},"dur":0.5}},"route":[]}},{"id":"t57s3e","scene":"t57s3e","kind":"u57s3zt","lab":{"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{R}","a1l":8,"a1g":0,"a2":"{X}_L","a2o":"a1","a2l":6,"a2g":90,"a3":"{Z}","a3l":10,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87},"viewbox":"271 261 828 1115","band":{"want":"力率が分かった時のリアクタンス $X_L$","ans":"$Z = \\dfrac{R}{\\cos\\theta}$ を出して、$X_L = \\sqrt{Z^2 - R^2}$","full":"力率 cosθ はインピーダンスの三角形の R/Z。R を力率で割ると Z。Z は斜めの辺なので、三平方の定理で X_L = √(Z² − R²)。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"力率が分かった時の、コイルのリアクタンスを求めます。","at":{"強調":1.0},"after":[],"emph":["L"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"力率は、インピーダンスの三角形の辺の比で、$\\dfrac{R}{Z}$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["G1","A1","A3","R"],"eq":[{"cont":false,"items":[["\\cos\\theta = \\dfrac{R}{Z}"]]}]},{"text":"$R$ を力率で割ると $Z$ です。","at":{"強調":1.0,"式":1.0},"after":["強調"],"emph":["A3","R","A1"],"eq":[{"cont":false,"items":[["Z = \\dfrac{R}{\\cos\\theta}"]]}],"emphPre":["R","A1","A3"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"〖$Z$ は斜めの辺〗なので、三平方の定理で残りの辺を出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":2,"emph":["A1","A2","A3","R","L"],"eq":[{"cont":false,"items":[["X_L = \\sqrt{Z^2 - R^2}"]]}],"ans":true,"emphPre":["A1","A2","A3"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u57s3ztL","u57s3ztw1"],"zlo":["u57s3ztRw","u57s3ztw3"],"zmid":["u57s3ztw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{},"route":[]}},{"id":"t57s3x","scene":"t57s3x","kind":"u57s3zt","lab":{"src":"{V}","r":"{R}=8 Ω","l":"{X}_L","i":"{I}","a1":"8","a1l":8,"a1g":0,"a2":["{X}_L","{X}_L=6"],"a2o":"a1","a2l":6,"a2g":90,"a3":["{Z}","{Z}=10"],"a3l":10,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87},"viewbox":"271 261 828 1115","band":{"want":"コイルの誘導性リアクタンス $X_L$","known":"$R = 8\\,\\Omega,\\;\\; \\cos\\theta = 0.8$","ans":"$X_L = 6\\,\\Omega$"},"narr":{"start":{"co":1,"a3v":0,"a2v":0},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"求めるのは、コイルの誘導性リアクタンスで、$X_L$ と書きます。","at":{"強調":1.0},"after":[],"emph":["L","A2"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"力率は $\\dfrac{R}{Z}$ なので、$R$ を力率で割ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き"],"route":1,"emph":["G1","A1","A3","R"],"eq":[{"cont":false,"items":[["Z = \\dfrac{8}{0.8}"],["= 10\\,\\Omega"]]}],"move":"z"},{"text":"〖この $10\\,\\Omega$ を、三角形の斜めの辺に使います〗。","at":{"強調":1.0},"after":[],"emph":["A3"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"三平方の定理です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":2,"emph":["A2","L"],"eq":[{"cont":false,"items":[["X_L = \\sqrt{10^2 - 8^2}"],["= 6\\,\\Omega"]]}],"move":"x","ans":true,"emphPre":["A1","A2","A3","L"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u57s3ztL","u57s3ztw1"],"zlo":["u57s3ztRw","u57s3ztw3"],"zmid":["u57s3ztw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"z":{"to":{"a3v":1},"dur":0.5},"x":{"to":{"a2v":1},"dur":0.5}},"route":[]}},{"id":"t57s4e","scene":"t57s4e","kind":"u57s4zt","lab":{"src":"{V}","r":"{R}","c":"{X}_C","i":"{I}","a1":"{R}","a1l":10,"a1g":0,"a2":"{X}_C","a2o":"a1","a2l":17.32,"a2g":-90,"a3":"{Z}","a3l":20,"a3g":-60,"g1":"θ","g1f":-60,"g1t":0},"viewbox":"316 254 828 1122","band":{"want":"位相差が分かった時の容量性リアクタンス $X_C$","ans":"角で辺の比が決まる（60° なら $X_C = \\sqrt{3}R$）","full":"三角形の角 θ が電圧と電流の位相差。60° なら辺の比 1:√3:2 で X_C = √3R。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"電流の進みが分かった時の、容量性リアクタンスを求めます。","at":{"強調":1.0},"after":[],"emph":["C"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"電流を基準にした三角形の角 $\\theta$ が、電圧と電流の位相差です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["G1","A1","A2","A3"]}]},{"cap":null,"eqp":null,"vid":[16,18],"sents":[{"text":"〖角が決まると、辺の比が決まります〗。$60^\\circ$ なら $1 : \\sqrt{3} : 2$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":2,"emph":["A1","A2","A3","R","C"],"eq":[{"cont":false,"items":[["X_C = \\sqrt{3}R"]]}],"ans":true,"emphPre":["A1","A2","A3"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"I":["ia","ia:h","it0","it1"],"zhi":["u57s4ztL","u57s4ztw1"],"zlo":["u57s4ztRw","u57s4ztw3"],"zmid":["u57s4ztw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{},"route":[]}},{"id":"t57s4x","scene":"t57s4x","kind":"u57s4zt","lab":{"src":"{V}","r":"{R}=10 Ω","c":"{X}_C","i":"{I}","a1":"10","a1l":10,"a1g":0,"a2":["{X}_C","{X}_C=10√3"],"a2o":"a1","a2l":17.32,"a2g":-90,"a3":"{Z}","a3l":20,"a3g":-60,"g1":"60°","g1f":-60,"g1t":0},"viewbox":"316 254 828 1122","band":{"want":"容量性リアクタンス $X_C$","known":"$R = 10\\,\\Omega,\\;\\;$ 電流は電圧より $60^\\circ$ 進み","ans":"$X_C = 10\\sqrt{3}\\,\\Omega$"},"narr":{"start":{"co":1,"a2v":0},"steps":[{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"求めるのは、容量性リアクタンス $X_C$ です。","at":{"強調":1.0},"after":[],"emph":["C","A2"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"電流は電圧より $60^\\circ$ 進みなので、三角形の角は $60^\\circ$ です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["G1"]},{"text":"〖この角で、三角形の辺の比が決まります〗。","at":{"強調":1.0},"after":[],"emph":["A1","A2","A3"]}]},{"cap":null,"eqp":null,"vid":[16,18],"sents":[{"text":"$60^\\circ$ の三角形の辺の比は $1 : \\sqrt{3} : 2$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":2,"emph":["A2","C"],"eq":[{"cont":false,"items":[["X_C = 10 \\times \\sqrt{3}"],["= 10\\sqrt{3}\\,\\Omega"]]}],"move":"x","ans":true,"emphPre":["A1","A2","C"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"I":["ia","ia:h","it0","it1"],"zhi":["u57s4ztL","u57s4ztw1"],"zlo":["u57s4ztRw","u57s4ztw3"],"zmid":["u57s4ztw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"x":{"to":{"a2v":1},"dur":0.5}},"route":[]}},{"id":"t57s5e","scene":"t57s5e","kind":"u57s5zs","lab":{"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{P}","a1l":4,"a1g":0,"a2":"{Q}","a2o":"a1","a2l":3,"a2g":90,"a3":"{S}","a3l":5,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87},"viewbox":"198 261 861 1115","band":{"want":"無効電力が分かった時の抵抗 $R$","ans":"$S = VI$、$P = \\sqrt{S^2 - Q^2}$、$R = \\dfrac{P}{I^2}$","full":"電圧と電流を掛けて皮相電力 S。電力の三角形で P = √(S² − Q²)。有効電力は抵抗だけで消費するので R = P/I²。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"無効電力が分かった時の抵抗を求めます。","at":{"強調":1.0},"after":[],"emph":["R"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"電圧と電流を掛けると、皮相電力です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["src","I","A3"],"eq":[{"cont":false,"items":[["S = VI"]]}]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"電力の三角形で、残りの辺の有効電力を出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["A1","A2","A3"],"eq":[{"cont":false,"items":[["P = \\sqrt{S^2 - Q^2}"]]}]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"〖有効電力は抵抗だけで消費する〗ので、$I^2$ で割ると抵抗です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"emph":["R","A1","I"],"eq":[{"cont":false,"items":[["R = \\dfrac{P}{I^2}"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u57s5zsL","u57s5zsw1"],"zlo":["u57s5zsRw","u57s5zsw3"],"zmid":["u57s5zsw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{},"route":[]}},{"id":"t57s5x","scene":"t57s5x","kind":"u57s5zs","lab":{"src":"{V}=200 V","r":"{R}","l":"{X}_L","i":"{I}=10 A","a1":["{P}","{P}=1600"],"a1l":4,"a1g":0,"a2":"1200","a2o":"a1","a2l":3,"a2g":90,"a3":["{S}","{S}=2000"],"a3l":5,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87},"viewbox":"198 261 861 1115","band":{"want":"抵抗 $R$","known":"$V = 200\\,\\mathrm{V},\\;\\; I = 10\\,\\mathrm{A},\\;\\; Q = 1200\\,\\mathrm{var}$","ans":"$R = 16\\,\\Omega$"},"narr":{"start":{"co":1,"a3v":0,"a1v":0},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"求めるのは、抵抗 $R$ です。","at":{"強調":1.0},"after":[],"emph":["R"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"電圧と電流を掛けます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き"],"route":1,"emph":["src","I","A3"],"eq":[{"cont":false,"items":[["S = 200 \\times 10"],["= 2000\\,\\mathrm{V \\cdot A}"]]}],"move":"s"}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"電力の三角形です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き"],"route":2,"emph":["A1","A2","A3"],"eq":[{"cont":false,"items":[["P = \\sqrt{2000^2 - 1200^2}"],["= 1600\\,\\mathrm{W}"]]}],"move":"p"},{"text":"〖この $1600\\,\\mathrm{W}$ は、抵抗だけで消費する電力〗です。","at":{"強調":1.0},"after":[],"emph":["R","A1"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"$I^2$ で割ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["R","I"],"eq":[{"cont":false,"items":[["R = \\dfrac{1600}{10^2}"],["= 16\\,\\Omega"]]}],"ans":true,"emphPre":["R","I"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u57s5zsL","u57s5zsw1"],"zlo":["u57s5zsRw","u57s5zsw3"],"zmid":["u57s5zsw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"s":{"to":{"a3v":1},"dur":0.5},"p":{"to":{"a1v":1},"dur":0.5}},"route":[]}},{"id":"t57s6e","scene":"t57s6e","kind":"u57s6zt","lab":{"src":"{V}","r":"{R}","l":"{X}_L","i":"{I}","a1":"{R}","a1l":4,"a1g":0,"a2":"{X}_L","a2o":"a1","a2l":3,"a2g":90,"a3":"{Z}","a3l":5,"a3g":36.87},"viewbox":"232 261 828 1115","band":{"want":"回路の有効電力（消費電力）$P$","ans":"$P = I^2R$（抵抗だけ）","full":"電流は I = V/Z。消費電力は抵抗だけで消費するので P = I²R。コイルは電力を消費しない。V²/R は使えない（抵抗の電圧は電源の電圧と違う）。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"回路の消費電力を求めます。","at":{"強調":1.0},"after":[],"emph":["R"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"電流は、電源の電圧をインピーダンスで割ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["src","I","A3"],"eq":[{"cont":false,"items":[["I = \\dfrac{V}{Z}"]]}]}]},{"cap":null,"eqp":null,"vid":[21,22],"sents":[{"text":"〖消費電力は、抵抗だけで消費します〗。コイルは消費しません。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["R","I","A1"],"eq":[{"cont":false,"items":[["P = I^2R"]]}],"emphPre":["R","I"]},{"text":"電源の電圧を抵抗で割る $\\dfrac{V^2}{R}$ は使えません。抵抗の電圧は、電源の電圧と違うからです。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["src","R","A1"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u57s6ztL","u57s6ztw1"],"zlo":["u57s6ztRw","u57s6ztw3"],"zmid":["u57s6ztw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{},"route":[]}},{"id":"t57s6x","scene":"t57s6x","kind":"u57s6zt","lab":{"src":"{V}=100 V","r":"{R}=10 Ω","l":"{X}_L","i":"{I}=5 A","a1":"{R}","a1l":4,"a1g":0,"a2":"{X}_L","a2o":"a1","a2l":3,"a2g":90,"a3":"{Z}","a3l":5,"a3g":36.87},"viewbox":"232 261 828 1115","band":{"want":"回路の有効電力 $P$","known":"$V = 100\\,\\mathrm{V},\\;\\; R = 10\\,\\Omega,\\;\\; I = 5\\,\\mathrm{A}$","ans":"$P = 250\\,\\mathrm{W}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"求めるのは、回路の有効電力です。","at":{"強調":1.0},"after":[],"emph":["R"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"電流は $5\\,\\mathrm{A}$ と分かっています。〖この電流を $I^2R$ に使います〗。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["I","R","A1"]}]},{"cap":null,"eqp":null,"vid":[21,22],"sents":[{"text":"有効電力は、抵抗だけで消費します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":2,"emph":["R"],"eq":[{"cont":false,"items":[["P = 5^2 \\times 10"],["= 250\\,\\mathrm{W}"]]}],"ans":true,"emphPre":["R","I"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u57s6ztL","u57s6ztw1"],"zlo":["u57s6ztRw","u57s6ztw3"],"zmid":["u57s6ztw2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{},"route":[]}},{"id":"t57s7e","scene":"t57s7e","kind":"u57s7sr","lab":{"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","vl":"{V}_L"},"viewbox":"268 348 1076 514","band":{"want":"共振の時のコイルの電圧 $V_L$","ans":"$I = \\dfrac{V}{R}$、$V_L = IX_L$","full":"直列共振では X_L と X_C が打ち消し合い、Z = R。電流は V/R。コイルの電圧は I X_L で、電源の電圧より大きくなることがある。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"共振の時の、コイルの電圧を求めます。","at":{"強調":1.0},"after":[],"emph":["Vl"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"直列共振では、$X_L$ と $X_C$ が打ち消し合います。インピーダンスは $R$ だけです。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["L","C","R"],"eq":[{"cont":false,"items":[["Z = R"]]}]}]},{"cap":null,"eqp":null,"vid":[18,20],"sents":[{"text":"電流は、電源の電圧を $R$ で割ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["src","I","R"],"eq":[{"cont":false,"items":[["I = \\dfrac{V}{R}"]]}]},{"text":"〖この電流を、コイルの電圧に使います〗。","at":{"強調":1.0},"after":[],"emph":["I"]}]},{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"コイルの電圧は、電流とリアクタンスの積です。電源の電圧より大きくなることがあります。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":3,"emph":["L","Vl","I"],"eq":[{"cont":false,"items":[["V_L = IX_L"]]}],"ans":true,"emphPre":["L","Vl"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"Vl":["vld:e","vld:f","vld:a","vlt0","vlt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"zhi":["u57s7srL","u57s7srw3","u57s7srw5"],"zlo":["u57s7srw2","u57s7srw4","u57s7srw10"],"zmid":["u57s7srw6","u57s7srw7"],"zmid2":["u57s7srw8","u57s7srw9"]},"moves":{},"route":[]}},{"id":"t57s7x","scene":"t57s7x","kind":"u57s7sr","lab":{"src":"{V}=1 V","r":"{R}=0.5 Ω","l":"{X}_L=100 Ω","c":"{X}_C","i":["{I}","{I}=2 A"],"vl":["{V}_L","{V}_L=200 V"]},"viewbox":"268 348 1076 514","band":{"want":"コイルの電圧 $V_L$","known":"共振・$V = 1\\,\\mathrm{V},\\;\\; R = 0.5\\,\\Omega,\\;\\; X_L = 100\\,\\Omega$","ans":"$V_L = 200\\,\\mathrm{V}$"},"narr":{"start":{"co":1,"iv":0,"vlv":0},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"求めるのは、共振の時のコイルの電圧です。","at":{"強調":1.0},"after":[],"emph":["Vl"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"共振なので、インピーダンスは $R$ だけです。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["R"],"eq":[{"cont":false,"items":[["Z = 0.5\\,\\Omega"]]}]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"電流です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き"],"route":2,"emph":["src","I"],"eq":[{"cont":false,"items":[["I = \\dfrac{1}{0.5}"],["= 2\\,\\mathrm{A}"]]}],"move":"i"},{"text":"〖この $2\\,\\mathrm{A}$ を、コイルの電圧に使います〗。","at":{"強調":1.0},"after":[],"emph":["I"]}]},{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"コイルの電圧です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":3,"emph":["Vl"],"eq":[{"cont":false,"items":[["V_L = 2 \\times 100"],["= 200\\,\\mathrm{V}"]]}],"move":"v","ans":true,"emphPre":["L","Vl"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"Vl":["vld:e","vld:f","vld:a","vlt0","vlt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"zhi":["u57s7srL","u57s7srw3","u57s7srw5"],"zlo":["u57s7srw2","u57s7srw4","u57s7srw10"],"zmid":["u57s7srw6","u57s7srw7"],"zmid2":["u57s7srw8","u57s7srw9"]},"moves":{"i":{"to":{"iv":1},"dur":0.5},"v":{"to":{"vlv":1},"dur":0.5}},"route":[]}},{"id":"t57s8e","scene":"t57s8e","kind":"u57s8sr","lab":{"src":"{V}","r":"{R}","l":"{L}","c":"{C}","i":"{I}"},"viewbox":"416 348 678 464","band":{"want":"「電流が最大」の読み方","ans":"直列で電流が最大＝共振（$Z = R$）。並列で電源の電流が最小＝共振","full":"直列では X_L と X_C が打ち消し合う時に Z が最小（R だけ）で電流が最大。並列では L と C の電流が打ち消し合う時に電源の電流が最小。どちらも共振なので、ω = 1/√(LC) が使える。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"問題文に「電流が最大」とある時の読み方です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"直列では、$X_L$ と $X_C$ が打ち消し合う時に、インピーダンスが $R$ だけになって最小です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["L","C","R"]},{"text":"インピーダンスが最小なので、〖電流が最大〗です。これは直列共振です。","at":{"強調":1.0},"after":[],"emph":["I"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"並列なら、$L$ と $C$ の電流が打ち消し合う時に、〖電源の電流が最小〗です。これは並列共振です。","at":{"強調":1.0},"after":[],"emph":["L","C"]},{"text":"共振と分かれば、共振の式が使えます。","at":{"道筋":1.0,"式":1.0,"答え":1.0,"強調":1.0},"after":["答え","強調"],"route":2,"eq":[{"cont":false,"items":[["\\omega = \\dfrac{1}{\\sqrt{LC}}"]]}],"ans":true,"emph":["C","L"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"zhi":["u57s8srL","u57s8srw3","u57s8srw5"],"zlo":["u57s8srw2","u57s8srw4","u57s8srw10"],"zmid":["u57s8srw6","u57s8srw7"],"zmid2":["u57s8srw8","u57s8srw9"]},"moves":{},"route":[]}},{"id":"t57s8x","scene":"t57s8x","kind":"u57s8sr","lab":{"src":"{V}","r":"{R}=5 Ω","l":"{L}=200 mH","c":"{C}=20 μF","i":"{I}"},"viewbox":"416 348 678 464","band":{"want":"電流が最大の時の $\\dfrac{V_L}{V_R}$","known":"$R = 5\\,\\Omega,\\;\\; L = 200\\,\\mathrm{mH},\\;\\; C = 20\\,\\mu\\mathrm{F}$","ans":"$20$ 倍"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"求めるのは、電流が最大の時の、コイルの電圧と抵抗の電圧の比です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"直列で電流が最大なので、〖共振〗です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["L","C","I"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"共振の角周波数です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["L","C"],"eq":[{"cont":false,"items":[["\\omega = \\dfrac{1}{\\sqrt{0.2 \\times 20 \\times 10^{-6}}}"],["= \\dfrac{1}{2 \\times 10^{-3}} = 500\\,\\mathrm{rad/s}"]]}]},{"text":"〖この $\\omega$ で、コイルのリアクタンスを出します〗。","at":{"式":1.0,"強調":1.0},"after":["強調"],"eq":[{"cont":false,"items":[["X_L = 500 \\times 0.2"],["= 100\\,\\Omega"]]}],"emph":["L"]}]},{"cap":null,"eqp":null,"vid":[18],"sents":[{"text":"同じ電流が流れるので、電圧の比はリアクタンスと抵抗の比です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"emph":["L","R"],"eq":[{"cont":false,"items":[["\\dfrac{V_L}{V_R} = \\dfrac{100}{5}"],["= 20"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"zhi":["u57s8srL","u57s8srw3","u57s8srw5"],"zlo":["u57s8srw2","u57s8srw4","u57s8srw10"],"zmid":["u57s8srw6","u57s8srw7"],"zmid2":["u57s8srw8","u57s8srw9"]},"moves":{},"route":[]}},{"id":"t57s9e","scene":"t57s9e","kind":"u57s9lc","lab":{"src":"{V}","l":"{L}","c1":"{C}","c2":"{C}","i":"{I}"},"viewbox":"416 348 678 464","band":{"want":"コンデンサが2つの時の共振の角周波数","ans":"直列の C は和分の積で合成して、$\\omega = \\dfrac{1}{\\sqrt{LC_0}}$","full":"コンデンサの直列は和分の積（同じ C が2つなら C/2）。合成した C_0 を共振の式 ω = 1/√(LC_0) に入れる。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"コンデンサが2つの時の、共振の角周波数を求めます。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"コンデンサの直列は、和分の積です。同じ $C$ が2つなら半分です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["C1","C2"],"eq":[{"cont":false,"items":[["C_0 = \\dfrac{C}{2}"]]}]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"〖合成した $C_0$ を、共振の式に入れます〗。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["L","C1","C2"],"eq":[{"cont":false,"items":[["\\omega = \\dfrac{1}{\\sqrt{LC_0}}"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"L":["l","lt0","lt1"],"C1":["c1","c1t0","c1t1","c1:b","c1:l1","c1:l2"],"C2":["c2","c2t0","c2t1","c2:b","c2:l1","c2:l2"],"zhi":["u57s9lcL","u57s9lcw3","u57s9lcw5"],"zlo":["u57s9lcw2","u57s9lcw4","u57s9lcw10"],"zmid":["u57s9lcw6","u57s9lcw7"],"zmid2":["u57s9lcw8","u57s9lcw9"]},"moves":{},"route":[]}},{"id":"t57s9x","scene":"t57s9x","kind":"u57s9lc","lab":{"src":"{V}","l":"{L}=10 mH","c1":"{C}=2 μF","c2":"{C}=2 μF","i":"{I}"},"viewbox":"416 348 678 464","band":{"want":"共振の角周波数 $\\omega$","known":"$L = 10\\,\\mathrm{mH},\\;\\; C = 2\\,\\mu\\mathrm{F}$ が2つ直列","ans":"$\\omega = 1 \\times 10^4\\,\\mathrm{rad/s}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"求めるのは、共振の角周波数です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"同じ $2\\,\\mu\\mathrm{F}$ が2つの直列なので、半分です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["C1","C2"],"eq":[{"cont":false,"items":[["C_0 = \\dfrac{2}{2}"],["= 1\\,\\mu\\mathrm{F}"]]}]},{"text":"〖この $1\\,\\mu\\mathrm{F}$ を、共振の式に入れます〗。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"共振の式です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["L","C1","C2"],"eq":[{"cont":false,"items":[["\\omega"],["= \\dfrac{1}{\\sqrt{10 \\times 10^{-3} \\times 1 \\times 10^{-6}}}"],["= \\dfrac{1}{10^{-4}} = 1 \\times 10^4\\,\\mathrm{rad/s}"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"L":["l","lt0","lt1"],"C1":["c1","c1t0","c1t1","c1:b","c1:l1","c1:l2"],"C2":["c2","c2t0","c2t1","c2:b","c2:l1","c2:l2"],"zhi":["u57s9lcL","u57s9lcw3","u57s9lcw5"],"zlo":["u57s9lcw2","u57s9lcw4","u57s9lcw10"],"zmid":["u57s9lcw6","u57s9lcw7"],"zmid2":["u57s9lcw8","u57s9lcw9"]},"moves":{},"route":[]}},{"id":"t57s10e","scene":"t57s10e","kind":"u57s10ph","lab":{"ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":"{I}\\cos θ","a2l":4,"a2g":0,"a2y":-0.04,"a4":"{I}\\sin θ","a4o":"a2","a4l":3,"a4g":-90,"a3":"{I}","a3dot":true,"a3l":5,"a3g":-36.87,"g1":"θ","g1f":0,"g1t":-36.87},"viewbox":"86 88 828 684","band":{"want":"負荷の電流を2つに分ける","ans":"同相の分 $I\\cos\\theta$、遅れ分 $I\\sin\\theta$","full":"電圧を基準にすると、誘導性の負荷の電流は右下がり。右向きの分が I cosθ（同相の分）、下向きの分が I sinθ（遅れ分）。sinθ = √(1 − cos²θ)。抵抗を並列に足すと、同相の分にだけ足される。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"負荷の電流を、2つに分けます。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"力率 $\\cos\\theta$ から $\\sin\\theta$ を出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["G1"],"eq":[{"cont":false,"items":[["\\sin\\theta = \\sqrt{1 - \\cos^2\\theta}"]]}]}]},{"cap":null,"eqp":null,"vid":[19,21],"sents":[{"text":"電圧を基準にすると、誘導性の負荷の電流は右下がりです。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["A3"]},{"text":"右向きの分が、電圧と同じ向きの電流です。下向きの分が、遅れの電流です。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["A2","A4"],"eq":[{"cont":false,"items":[["I\\cos\\theta","I\\sin\\theta"]]}]}]},{"cap":null,"eqp":null,"vid":[19],"sents":[{"text":"抵抗を並列に足すと、抵抗の電流は電圧と同じ向きです。〖右向きの分にだけ足されます〗。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":3,"emph":["A2"]},{"text":"電源の電流は、三平方の定理です。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["A2","A4"]}]}],"groups":{"O":["po","po1t0","po1t1"],"Ref":["pref"],"O1":["po1t0","po1t1"],"Dg1":["pdg1"],"A1":["pa1","pa1:h","pa1t0","pa1t1","pa1t2"],"A2":["pa2","pa2:h","pa2t0","pa2t1","pa2t2"],"A3":["pa3","pa3:h","pa3t0","pa3t1","pa3t2"],"A4":["pa4","pa4:h","pa4t0","pa4t1","pa4t2"],"A5":["pa5","pa5:h","pa5t0","pa5t1","pa5t2"],"A6":["pa6","pa6:h","pa6t0","pa6t1","pa6t2"],"A7":["pa7","pa7:h","pa7t0","pa7t1","pa7t2"],"A8":["pa8","pa8:h","pa8t0","pa8t1","pa8t2"],"A9":["pa9","pa9:h","pa9t0","pa9t1","pa9t2"],"G1":["pg1","pg1a","pg1a:h","pg1t0","pg1t1"],"G2":["pg2","pg2a","pg2a:h","pg2t0","pg2t1"],"G3":["pg3","pg3a","pg3a:h","pg3t0","pg3t1"],"Rot":["prA","prAh","prAh:h","prB","prBh","prBh:h","pradvt0","pradvt1","prlagt0","prlagt1"],"Pg1":["ppg1","ppg2"],"C1":["pc1a","pc1b","pc1xt0","pc1xt1","pc1yt0","pc1yt1"],"Ax":["pax","pax:h","pay","pay:h","paxrt0","paxrt1","paxit0","paxit1"],"Tx1":["ptx1","ptx1t0","ptx1t1"],"D0":["pd0","pd0t0","pd0t1"],"D90":["pd90","pd90t0","pd90t1"],"D180":["pd180","pd180t0","pd180t1"],"Dm90":["pdm90","pdm90t0","pdm90t1"],"S1":["ps1t0","ps1t1"],"S2":["ps2t0","ps2t1"],"S3":["ps3t0","ps3t1"],"C2":["pc2a","pc2b","pc2xt0","pc2xt1","pc2yt0","pc2yt1"],"Ty1":["pty1","pty1t0","pty1t1"]},"moves":{},"route":[]}},{"id":"t57s10x","scene":"t57s10x","kind":"u57s10ph","lab":{"ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":["{I}\\cos θ","24"],"a2l":4,"a2g":0,"a2y":-0.04,"a4":["{I}\\sin θ","18"],"a4o":"a2","a4l":3,"a4g":-90,"a3":"{I}=30 A","a3dot":true,"a3l":5,"a3g":-36.87,"g1":"θ","g1f":0,"g1t":-36.87},"viewbox":"86 88 828 684","band":{"want":"同相の分と遅れ分","known":"$I = 30\\,\\mathrm{A},\\;\\; \\cos\\theta = 0.8$（遅れ）","ans":"同相の分 $24\\,\\mathrm{A}$、遅れ分 $18\\,\\mathrm{A}$"},"narr":{"start":{"co":1,"a2v":0,"a4v":0},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"求めるのは、$30\\,\\mathrm{A}$ の電流の同相の分と遅れ分です。","at":{"強調":1.0},"after":[],"emph":["A3"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"$\\sin\\theta$ を出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["G1"],"eq":[{"cont":false,"items":[["\\sin\\theta = \\sqrt{1 - 0.8^2}"],["= 0.6"]]}]}]},{"cap":null,"eqp":null,"vid":[19,21],"sents":[{"text":"右向きの分です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き"],"route":2,"emph":["A2"],"eq":[{"cont":false,"items":[["30 \\times 0.8"],["= 24\\,\\mathrm{A}"]]}],"move":"p"},{"text":"下向きの分です。","at":{"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え"],"emph":["A4"],"eq":[{"cont":false,"items":[["30 \\times 0.6"],["= 18\\,\\mathrm{A}"]]}],"move":"q","ans":true}]}],"groups":{"O":["po","po1t0","po1t1"],"Ref":["pref"],"O1":["po1t0","po1t1"],"Dg1":["pdg1"],"A1":["pa1","pa1:h","pa1t0","pa1t1","pa1t2"],"A2":["pa2","pa2:h","pa2t0","pa2t1","pa2t2"],"A3":["pa3","pa3:h","pa3t0","pa3t1","pa3t2"],"A4":["pa4","pa4:h","pa4t0","pa4t1","pa4t2"],"A5":["pa5","pa5:h","pa5t0","pa5t1","pa5t2"],"A6":["pa6","pa6:h","pa6t0","pa6t1","pa6t2"],"A7":["pa7","pa7:h","pa7t0","pa7t1","pa7t2"],"A8":["pa8","pa8:h","pa8t0","pa8t1","pa8t2"],"A9":["pa9","pa9:h","pa9t0","pa9t1","pa9t2"],"G1":["pg1","pg1a","pg1a:h","pg1t0","pg1t1"],"G2":["pg2","pg2a","pg2a:h","pg2t0","pg2t1"],"G3":["pg3","pg3a","pg3a:h","pg3t0","pg3t1"],"Rot":["prA","prAh","prAh:h","prB","prBh","prBh:h","pradvt0","pradvt1","prlagt0","prlagt1"],"Pg1":["ppg1","ppg2"],"C1":["pc1a","pc1b","pc1xt0","pc1xt1","pc1yt0","pc1yt1"],"Ax":["pax","pax:h","pay","pay:h","paxrt0","paxrt1","paxit0","paxit1"],"Tx1":["ptx1","ptx1t0","ptx1t1"],"D0":["pd0","pd0t0","pd0t1"],"D90":["pd90","pd90t0","pd90t1"],"D180":["pd180","pd180t0","pd180t1"],"Dm90":["pdm90","pdm90t0","pdm90t1"],"S1":["ps1t0","ps1t1"],"S2":["ps2t0","ps2t1"],"S3":["ps3t0","ps3t1"],"C2":["pc2a","pc2b","pc2xt0","pc2xt1","pc2yt0","pc2yt1"],"Ty1":["pty1","pty1t0","pty1t1"]},"moves":{"p":{"to":{"a2v":1},"dur":0.5},"q":{"to":{"a4v":1},"dur":0.5}},"route":[]}},{"id":"t57s11e","scene":"t57s11e","kind":"u57s11rr","lab":{"src":"{i}","r":"{R}"},"viewbox":"447 299 612 333","band":{"want":"周波数の違う電流が流れる時の電力と実効値","ans":"電力はそれぞれの和。実効値は $I = \\sqrt{I_1^2 + I_3^2}$","full":"周波数の違う電流どうしは、電力をそれぞれ出して足す。実効値は2乗して足して √。直流と交流が重なった時も同じ。数字のまま足さない。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[15],"sents":[{"text":"周波数の違う電流が、同じ抵抗に流れる時を考えます。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[15],"sents":[{"text":"それぞれの電流の、実効値を出します。最大値を $\\sqrt{2}$ で割ります。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["src"]}]},{"cap":null,"eqp":null,"vid":[21,22],"sents":[{"text":"〖周波数の違う電流どうしは、電力をそれぞれ出して足します〗。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["R"],"eq":[{"cont":false,"items":[["P = I_1^2R + I_3^2R"]]}]}]},{"cap":null,"eqp":null,"vid":[15],"sents":[{"text":"実効値は、同じ電力になる直流の大きさです。だから2乗して足して、$\\sqrt{\\;\\;}$ をとります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"emph":["src","R"],"eq":[{"cont":false,"items":[["I = \\sqrt{I_1^2 + I_3^2}"]]}]},{"text":"直流と交流が重なった時も同じです。数字のまま足しません。","at":{"答え":1.0},"after":[],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u57s11rrL","u57s11rrw1"],"zlo":["u57s11rrRw","u57s11rrw2"]},"moves":{},"route":[]}},{"id":"t57s11x","scene":"t57s11x","kind":"u57s11rr","lab":{"src":"{i}","r":"{R}=5 Ω"},"viewbox":"447 299 612 333","band":{"want":"消費電力 $P$","known":"$R = 5\\,\\Omega,\\;\\; i = 6\\sin\\omega t + 2\\sin 3\\omega t$","ans":"$P = 100\\,\\mathrm{W}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[15],"sents":[{"text":"求めるのは、抵抗の消費電力です。","at":{"強調":1.0},"after":[],"emph":["R"]}]},{"cap":null,"eqp":null,"vid":[15],"sents":[{"text":"最大値を $\\sqrt{2}$ で割ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["src"],"eq":[{"cont":false,"items":[["I_1 = \\dfrac{6}{\\sqrt{2}}","I_3 = \\dfrac{2}{\\sqrt{2}}"]]}]}]},{"cap":null,"eqp":null,"vid":[21,22],"sents":[{"text":"〖電力をそれぞれ出して足します〗。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["R"],"eq":[{"cont":false,"items":[["P = \\dfrac{6^2}{2} \\times 5 + \\dfrac{2^2}{2} \\times 5"],["= 90 + 10 = 100\\,\\mathrm{W}"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"I":["ia","ia:h","it0","it1"],"zhi":["u57s11rrL","u57s11rrw1"],"zlo":["u57s11rrRw","u57s11rrw2"]},"moves":{},"route":[]}},{"id":"t57s12e","scene":"t57s12e","kind":"u57s12sr","lab":{"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}"},"viewbox":"415 348 708 464","band":{"want":"文の正誤の確かめ方","ans":"1つずつ、教えた事と照らす","full":"力率は P/S。コイルの電流は遅れ、コンデンサの電流は進む。直列共振は Z = R で最小。実効値は最大値の 1/√2 倍。X_L は周波数に比例、X_C は反比例。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"文の正誤の問題は、1つずつ教えた事と照らします。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"力率は、有効電力を皮相電力で割った値です。逆にしません。","at":{"道筋":1.0,"式":1.0},"after":[],"route":1,"eq":[{"cont":false,"items":[["\\cos\\theta = \\dfrac{P}{S}"]]}]},{"text":"実効値は、最大値の $\\dfrac{1}{\\sqrt{2}}$ 倍です。","at":{"式":1.0,"強調":1.0},"after":["強調"],"eq":[{"cont":false,"items":[["V = \\dfrac{V_m}{\\sqrt{2}}"]]}],"emph":["src"]}]},{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"コイルの電流は遅れ、コンデンサの電流は進みます。","at":{"強調":1.0},"after":[],"emph":["L","C"]},{"text":"$X_L$ は周波数に比例し、$X_C$ は反比例します。","at":{"強調":1.0},"after":[],"emph":["L","C"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"〖$X_L$ と $X_C$ の大小〗から、遅れか進みかを読みます。$X_L$ が大きければ遅れます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["L","C","I"]},{"text":"直列共振では $Z = R$ で、インピーダンスは最小です。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["R"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"zhi":["u57s12srL","u57s12srw3","u57s12srw5"],"zlo":["u57s12srw2","u57s12srw4","u57s12srw10"],"zmid":["u57s12srw6","u57s12srw7"],"zmid2":["u57s12srw8","u57s12srw9"]},"moves":{},"route":[]}},{"id":"t57s12x","scene":"t57s12x","kind":"u57s12sr","lab":{"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}"},"viewbox":"415 348 708 464","band":{"want":"誤っている文","known":"力率・共振・平均値・遅れの4つの文","ans":"「力率は、皮相電力を有効電力で割った値」"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"4つの文から、誤っているものを選びます。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"共振では、電圧と電流は同相です。正しい文です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["L","C"]},{"text":"平均値は、最大値の約 0.637 倍です。正しい文です。","at":{},"after":[]},{"text":"$\\omega L > \\dfrac{1}{\\omega C}$ なら、電流は遅れます。正しい文です。","at":{"強調":1.0},"after":[],"emph":["L","C","I"]}]},{"cap":null,"eqp":null,"vid":[21],"sents":[{"text":"力率は〖有効電力を皮相電力で割った値〗です。だから「皮相電力を有効電力で割った」は誤りです。","at":{"道筋":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"eq":[{"cont":false,"items":[["\\cos\\theta = \\dfrac{P}{S}"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"zhi":["u57s12srL","u57s12srw3","u57s12srw5"],"zlo":["u57s12srw2","u57s12srw4","u57s12srw10"],"zmid":["u57s12srw6","u57s12srw7"],"zmid2":["u57s12srw8","u57s12srw9"]},"moves":{},"route":[]}},{"id":"t57s13e","scene":"t57s13e","kind":"u57s13hp","lab":{"src":"{V}","r1":"{R}_1","c":"{C}","r2":"{R}_2","i":"{I}"},"viewbox":"415 293 724 307","band":{"want":"周波数がとても高い・低い時のコンデンサ","ans":"とても高い＝導線、とても低い＝切れた線","full":"X_C = 1/(ωC)。周波数がとても高いと X_C は 0 に近く、コンデンサは導線と同じ。とても低いと X_C はとても大きく、切れた線と同じ。読み替えれば、直流と同じに解ける。"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"周波数がとても高い時と、とても低い時のコンデンサを見ます。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"容量性リアクタンスは、周波数に反比例します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["C"],"eq":[{"cont":false,"items":[["X_C = \\dfrac{1}{\\omega C}"]]}]}]},{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"〖周波数がとても高いと、$X_C$ は 0 に近い〗です。コンデンサは導線と同じです。並列の $R_2$ は飛ばされます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["C","R2"]},{"text":"〖とても低いと、$X_C$ はとても大きい〗です。コンデンサは切れた線と同じです。電流は $R_2$ を通ります。","at":{"強調":1.0},"after":[],"emph":["C","R2"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"読み替えた回路は、直流と同じに解けます。","at":{"道筋":1.0,"強調":1.0,"答え":1.0},"after":[],"route":3,"emph":["R1","R2","src"],"ans":true}]}],"groups":{"R1":["r1","r1t0","r1t1"],"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"R2":["r2","r2t0","r2t1"],"zhi":["u57s13hpL","u57s13hpw6"],"zmid":["u57s13hpw2","u57s13hpw4","u57s13hpw8","u57s13hpw10"],"zlo":["u57s13hpw3","u57s13hpw5","u57s13hpw7","u57s13hpw9","u57s13hpw11"]},"moves":{},"route":[]}},{"id":"t57s13x","scene":"t57s13x","kind":"u57s13hp","lab":{"src":"{V}=100 V","r1":"{R}_1=20 Ω","c":"{C}","r2":"{R}_2=30 Ω","i":"{I}"},"viewbox":"415 293 724 307","band":{"want":"周波数がとても高い時の電流 $I$","known":"$V = 100\\,\\mathrm{V},\\;\\; R_1 = 20\\,\\Omega,\\;\\; R_2 = 30\\,\\Omega$","ans":"$I = 5\\,\\mathrm{A}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"求めるのは、周波数がとても高い時の電流です。","at":{"強調":1.0},"after":[],"emph":["I"]}]},{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"とても高いので、$X_C$ は 0 に近く、コンデンサは導線です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["C"]},{"text":"〖$R_2$ は導線で飛ばされます〗。残るのは $R_1$ だけです。","at":{"強調":1.0},"after":[],"emph":["R2","R1"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"オームの法則です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["src","R1","I"],"eq":[{"cont":false,"items":[["I = \\dfrac{100}{20}"],["= 5\\,\\mathrm{A}"]]}],"ans":true}]}],"groups":{"R1":["r1","r1t0","r1t1"],"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"R2":["r2","r2t0","r2t1"],"zhi":["u57s13hpL","u57s13hpw6"],"zmid":["u57s13hpw2","u57s13hpw4","u57s13hpw8","u57s13hpw10"],"zlo":["u57s13hpw3","u57s13hpw5","u57s13hpw7","u57s13hpw9","u57s13hpw11"]},"moves":{},"route":[]}}],"secs":[{"ex":{"text":"図のように、$4\\,\\Omega$ の抵抗とコイルを直列につなぎ、実効値 $100\\,\\mathrm{V}$ の交流電源につないだところ、$20\\,\\mathrm{A}$ の電流が流れました。コイルの誘導性リアクタンス $X_L$ は何 Ω ですか。","fig":{"kind":"u57s1zt","L":{"src":"{V}=100 V","r":"{R}=4 Ω","l":"{X}_L","i":"{I}=20 A","a1":"4","a1l":4,"a1g":0,"a2":"{X}_L","a2o":"a1","a2l":3,"a2g":90,"a3":"{Z}","a3l":5,"a3g":36.87},"P":{}},"ch":[{"t":"$5\\,\\Omega$","v":5,"why":"インピーダンス $Z$ で止めた（三角形の斜めの辺）"},{"t":"$3\\,\\Omega$","v":3,"why":""},{"t":"$1\\,\\Omega$","v":1,"why":"$Z$ から $R$ を数字のまま引いた（三平方の定理で出す）"},{"t":"$9\\,\\Omega$","v":9,"why":"$Z^2 - R^2$ のまま（$\\sqrt{\\;\\;}$ をとる）"}],"ans":1}},{"ex":{"text":"図のように、$6\\,\\Omega$ の抵抗とコンデンサを直列につないだ回路があります。周波数 $50\\,\\mathrm{Hz}$ の時、コンデンサの容量性リアクタンスは $16\\,\\Omega$ でした。この回路を、実効値 $100\\,\\mathrm{V}$・周波数 $100\\,\\mathrm{Hz}$ の交流電源につなぐと、電流 $I$ は何 A ですか。","fig":{"kind":"u57s2zc","L":{"src":"{V}=100 V","r":"{R}=6 Ω","c":"{X}_C","i":"{I}","a1":"6","a1l":6,"a1g":0,"a2":"{X}_C","a2o":"a1","a2l":8,"a2g":-90,"a3":"{Z}","a3l":10,"a3g":-53.13},"P":{}},"ch":[{"t":"$3.07\\,\\mathrm{A}$","v":3.07,"why":"周波数が 2 倍なので $X_C$ も 2 倍にした（$X_C$ は周波数に反比例）"},{"t":"$5.85\\,\\mathrm{A}$","v":5.85,"why":"$X_C$ を $16\\,\\Omega$ のまま使った（周波数で直していない）"},{"t":"$7.14\\,\\mathrm{A}$","v":7.14,"why":"$R$ と $X_C$ を数字のまま足した（三平方の定理で $Z$）"},{"t":"$10\\,\\mathrm{A}$","v":10,"why":""}],"ans":3}},{"ex":{"text":"図のように、$8\\,\\Omega$ の抵抗とコイルを直列につないだ回路の力率は $0.8$ でした。コイルの誘導性リアクタンス $X_L$ は何 Ω ですか。","fig":{"kind":"u57s3zt","L":{"src":"{V}","r":"{R}=8 Ω","l":"{X}_L","i":"{I}","a1":"8","a1l":8,"a1g":0,"a2":"{X}_L","a2o":"a1","a2l":6,"a2g":90,"a3":"{Z}","a3l":10,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87},"P":{}},"ch":[{"t":"$10\\,\\Omega$","v":10,"why":"インピーダンス $Z$ で止めた（三角形の斜めの辺）"},{"t":"$6.4\\,\\Omega$","v":6.4,"why":"$R$ に力率を掛けた（力率は $R$ を $Z$ で割った値）"},{"t":"$6\\,\\Omega$","v":6,"why":""},{"t":"$2\\,\\Omega$","v":2,"why":"$Z$ から $R$ を数字のまま引いた（三平方の定理で出す）"}],"ans":2}},{"ex":{"text":"図のように、$10\\,\\Omega$ の抵抗とコンデンサを直列につないで交流電源につなぐと、電流は電圧より $60^\\circ$ 進みました。コンデンサの容量性リアクタンス $X_C$ は何 Ω ですか。","fig":{"kind":"u57s4zt","L":{"src":"{V}","r":"{R}=10 Ω","c":"{X}_C","i":"{I}","a1":"10","a1l":10,"a1g":0,"a2":"{X}_C","a2o":"a1","a2l":17.32,"a2g":-90,"a3":"{Z}","a3l":20,"a3g":-60,"g1":"60°","g1f":-60,"g1t":0},"P":{}},"ch":[{"t":"$\\dfrac{10}{\\sqrt{3}}\\,\\Omega$","v":5.77,"why":"辺の比を逆にした（60° の向かいの辺が $\\sqrt{3}$）"},{"t":"$20\\,\\Omega$","v":20,"why":"斜めの辺 $Z$ で止めた"},{"t":"$10\\sqrt{3}\\,\\Omega$","v":17.32,"why":""},{"t":"$10\\,\\Omega$","v":10,"why":"$X_C = R$ とした（それは $45^\\circ$ の時）"}],"ans":2}},{"ex":{"text":"図のように、抵抗とコイルを直列につなぎ、実効値 $200\\,\\mathrm{V}$ の交流電源につないだところ、$10\\,\\mathrm{A}$ の電流が流れ、無効電力は $1200\\,\\mathrm{var}$ でした。抵抗 $R$ は何 Ω ですか。","fig":{"kind":"u57s5zs","L":{"src":"{V}=200 V","r":"{R}","l":"{X}_L","i":"{I}=10 A","a1":"{P}","a1l":4,"a1g":0,"a2":"1200","a2o":"a1","a2l":3,"a2g":90,"a3":"{S}","a3l":5,"a3g":36.87,"g1":"θ","g1f":0,"g1t":36.87},"P":{}},"ch":[{"t":"$12\\,\\Omega$","v":12,"why":"$Q$ を $I^2$ で割った（それはコイルの $X_L$）"},{"t":"$16\\,\\Omega$","v":16,"why":""},{"t":"$20\\,\\Omega$","v":20,"why":"$S$ を $I^2$ で割った（それはインピーダンス $Z$）"},{"t":"$160\\,\\Omega$","v":160,"why":"$P$ を $I$ で1回だけ割った（$P = I^2R$）"}],"ans":1}},{"ex":{"text":"図のように、$10\\,\\Omega$ の抵抗とコイルを直列につなぎ、実効値 $100\\,\\mathrm{V}$ の交流電源につないだところ、$5\\,\\mathrm{A}$ の電流が流れました。回路の有効電力 $P$ は何 W ですか。","fig":{"kind":"u57s6zt","L":{"src":"{V}=100 V","r":"{R}=10 Ω","l":"{X}_L","i":"{I}=5 A","a1":"{R}","a1l":4,"a1g":0,"a2":"{X}_L","a2o":"a1","a2l":3,"a2g":90,"a3":"{Z}","a3l":5,"a3g":36.87},"P":{}},"ch":[{"t":"$500\\,\\mathrm{W}$","v":500,"why":"電圧と電流を掛けた（それは皮相電力 $S$）"},{"t":"$1000\\,\\mathrm{W}$","v":1000,"why":"電源の電圧で $\\dfrac{V^2}{R}$ とした（抵抗の電圧は電源の電圧と違う）"},{"t":"$250\\,\\mathrm{W}$","v":250,"why":""},{"t":"$50\\,\\mathrm{W}$","v":50,"why":"$I$ を1回しか掛けていない（$P = I^2R$）"}],"ans":2}},{"ex":{"text":"図のように、$0.5\\,\\Omega$ の抵抗とコイルとコンデンサを直列につなぎ、実効値 $1\\,\\mathrm{V}$ の交流電源につないで、共振させました。この時、コイルの誘導性リアクタンスは $100\\,\\Omega$ でした。コイルの電圧 $V_L$ は何 V ですか。","fig":{"kind":"u57s7sr","L":{"src":"{V}=1 V","r":"{R}=0.5 Ω","l":"{X}_L=100 Ω","c":"{X}_C","i":"{I}","vl":"{V}_L"},"P":{}},"ch":[{"t":"$1\\,\\mathrm{V}$","v":1,"why":"電源の電圧と同じとした（コイルの電圧は $IX_L$）"},{"t":"$100\\,\\mathrm{V}$","v":100,"why":"電流を出さず、$X_L$ の数のまま（$V_L = IX_L$）"},{"t":"$200\\,\\mathrm{V}$","v":200,"why":""},{"t":"$2\\,\\mathrm{V}$","v":2,"why":"電流を出して止めた"}],"ans":2}},{"ex":{"text":"図のように、$5\\,\\Omega$ の抵抗、$200\\,\\mathrm{mH}$ のコイル、$20\\,\\mu\\mathrm{F}$ のコンデンサを直列につなぎ、交流電源の周波数を変えて、電流が最大になるようにしました。コイルの電圧は、抵抗の電圧の何倍ですか。","fig":{"kind":"u57s8sr","L":{"src":"{V}","r":"{R}=5 Ω","l":"{L}=200 mH","c":"{C}=20 μF","i":"{I}"},"P":{}},"ch":[{"t":"$1$ 倍","v":1,"why":"共振なら電圧も同じとした（同じなのは $X_L$ と $X_C$）"},{"t":"$0.05$ 倍","v":0.05,"why":"比を逆にした（$\\dfrac{X_L}{R}$）"},{"t":"$20$ 倍","v":20,"why":""},{"t":"$100$ 倍","v":100,"why":"$X_L$ を出して止めた（抵抗で割る）"}],"ans":2}},{"ex":{"text":"図のように、$10\\,\\mathrm{mH}$ のコイルと、$2\\,\\mu\\mathrm{F}$ のコンデンサ2つを直列につなぎました。共振の角周波数は何 rad/s ですか。","fig":{"kind":"u57s9lc","L":{"src":"{V}","l":"{L}=10 mH","c1":"{C}=2 μF","c2":"{C}=2 μF","i":"{I}"},"P":{}},"ch":[{"t":"$7.07 \\times 10^3$","v":7071,"why":"コンデンサを合成していない（1つ分の $2\\,\\mu\\mathrm{F}$）"},{"t":"$5 \\times 10^3$","v":5000,"why":"直列を並列の式で足した（$4\\,\\mu\\mathrm{F}$）"},{"t":"$1 \\times 10^4$","v":10000,"why":""},{"t":"$1 \\times 10^8$","v":100000000,"why":"$\\sqrt{\\;\\;}$ をとっていない"}],"ans":2}},{"ex":{"text":"力率 $0.8$（遅れ）の負荷に、$30\\,\\mathrm{A}$ の電流が流れています。電圧と同じ向きの分（同相の分）の電流は何 A ですか。","fig":{"kind":"u57s10ph","L":{"ref":true,"a1":"{V}","a1dot":true,"a1l":5,"a1g":0,"a2":"{I}\\cos θ","a2l":4,"a2g":0,"a2y":-0.04,"a4":"{I}\\sin θ","a4o":"a2","a4l":3,"a4g":-90,"a3":"{I}=30 A","a3dot":true,"a3l":5,"a3g":-36.87,"g1":"θ","g1f":0,"g1t":-36.87},"P":{}},"ch":[{"t":"$18\\,\\mathrm{A}$","v":18,"why":"$\\sin\\theta$ を掛けた（それは遅れ分）"},{"t":"$30\\,\\mathrm{A}$","v":30,"why":"分けていない"},{"t":"$24\\,\\mathrm{A}$","v":24,"why":""},{"t":"$37.5\\,\\mathrm{A}$","v":37.5,"why":"力率で割った（同相の分は $I\\cos\\theta$）"}],"ans":2}},{"ex":{"text":"図のように、$5\\,\\Omega$ の抵抗に、電流 $i = 6\\sin\\omega t + 2\\sin 3\\omega t$［A］が流れています。抵抗の消費電力は何 W ですか。","fig":{"kind":"u57s11rr","L":{"src":"{i}","r":"{R}=5 Ω"},"P":{}},"ch":[{"t":"$90\\,\\mathrm{W}$","v":90,"why":"$\\omega t$ の電流の分だけを出した（$3\\omega t$ の分も足す）"},{"t":"$200\\,\\mathrm{W}$","v":200,"why":"最大値のまま2乗した（実効値は $\\sqrt{2}$ で割る）"},{"t":"$100\\,\\mathrm{W}$","v":100,"why":""},{"t":"$160\\,\\mathrm{W}$","v":160,"why":"数字のまま足してから実効値にした（周波数が違うので、2乗して足す）"}],"ans":2}},{"ex":{"text":"交流の回路について、次のうち誤っているものはどれですか。","fig":{"kind":"u57s12sr","L":{"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}"},"P":{}},"ch":[{"t":"RLC 直列回路の共振では、電圧と電流は同相になる。","v":1,"why":"正しい（共振では同相）"},{"t":"正弦波交流の平均値は、最大値の約 $0.637$ 倍である。","v":2,"why":"正しい（平均値は最大値の約 0.637 倍）"},{"t":"力率は、皮相電力を有効電力で割った値である。","v":3,"why":""},{"t":"$\\omega L > \\dfrac{1}{\\omega C}$ のとき、RLC 直列回路の電流は電圧より遅れる。","v":4,"why":"正しい（$X_L$ が大きければ遅れる）"}],"ans":2}},{"ex":{"text":"図のように、$20\\,\\Omega$ の抵抗 $R_1$ の先に、コンデンサと $30\\,\\Omega$ の抵抗 $R_2$ の並列をつなぎ、実効値 $100\\,\\mathrm{V}$ の交流電源につなぎました。電源の周波数がとても高い時、電流は何 A ですか。","fig":{"kind":"u57s13hp","L":{"src":"{V}=100 V","r1":"{R}_1=20 Ω","c":"{C}","r2":"{R}_2=30 Ω","i":"{I}"},"P":{}},"ch":[{"t":"$2\\,\\mathrm{A}$","v":2,"why":"コンデンサを切れた線と読んだ（それは周波数がとても低い時）"},{"t":"$3.33\\,\\mathrm{A}$","v":3.33,"why":"$R_2$ だけで割った（$R_2$ は導線で飛ばされる）"},{"t":"$5\\,\\mathrm{A}$","v":5,"why":""},{"t":"$0\\,\\mathrm{A}$","v":0,"why":"電流が流れないとした（コンデンサは導線と同じ）"}],"ans":2}}],"past":[]}};
});
