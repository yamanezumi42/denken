/* 単元63「電子理論のつなぎ（2つ）」（textbook/make_tb.py が作る。手で直さない） */
TB_REG(63, function(H){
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
// ---- 63-1 平行な極板の電界から力 の図（※ textbook/gen/make_section.py が textbook/gen/data/u63_s1.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U63S1K = {
  pl: {"vars":[],"items":[{"f":"ln","id":"lpl","pts":[[420,170],[420,740]],"w":9,"vis":[],"t":"F"},{"f":"ln","id":"rpl","pts":[[980,170],[980,740]],"w":9,"vis":[],"t":"F"},{"f":"lb","id":"lpt","k":"lp","bases":[[396,190,"end",[-1,0]],[420,140,"middle",[0,-1]]],"need":"lp","vis":[],"t":"F","x":420,"y":134,"anc":"middle"},{"f":"lb","id":"rpt","k":"rp","bases":[[1004,190,"start",[1,0]],[980,140,"middle",[0,-1]]],"need":"rp","vis":[],"t":"F","x":1004,"y":190,"anc":"start"},{"f":"ln","id":"sw1","pts":[[420,740],[420,880],[688,880]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sw2","pts":[[712,880],[980,880],[980,740]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sbm","pts":[[688,864],[688,896]],"w":7,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sbp","pts":[[712,848],[712,912]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"tx","id":"sbmt","x":660,"y":840,"s":"−","anc":"middle","need":"src","vis":[],"t":"F"},{"f":"tx","id":"sbpt","x":744,"y":834,"s":"+","anc":"middle","need":"src","vis":[],"t":"F"},{"f":"lb","id":"srct","k":"src","bases":[[700,930,"middle",[0,1]],[760,920,"start",[1,1]]],"need":"src","vis":[],"t":"F","x":760,"y":920,"anc":"start"},{"f":"ar","id":"fea0","x0":954,"y0":610,"x1":446,"y1":610,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"ar","id":"fea1","x0":954,"y0":660,"x1":446,"y1":660,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"ar","id":"fea2","x0":954,"y0":710,"x1":446,"y1":710,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"lb","id":"fet","k":"fe","bases":[[700,570,"middle",[0,-1]],[900,570,"middle",[0,-1]],[500,570,"middle",[0,-1]]],"o":["fed"],"need":"fe","vis":[],"t":"F","x":700,"y":570,"anc":"middle"},{"f":"ar","id":"dd","x0":420,"y0":790,"x1":980,"y1":790,"two":1,"w":2,"need":"d","vis":[],"t":"F"},{"f":"lb","id":"dt","k":"d","bases":[[700,824,"middle",[0,1]],[700,756,"middle",[0,-1]]],"need":"d","vis":[],"t":"F","x":700,"y":750,"anc":"middle"},{"f":"c","id":"elc","cx":452,"cy":400,"r":18,"fill":"neg","sign":"−","mv":[["ex",496,0]],"sel":"exto","var":{"0.5":{"mv":[["ex",248,0]]},"0.6":{"mv":[["ex",297.6,0]]},"1":{"mv":[["ex",496,0]]}},"dflt":"1","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"vbases":{"0.5":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"0.6":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"1":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]]},"mv":[["ex",496,0]],"need":"el","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":452,"y":344,"anc":"middle"},"0.6":{"mv":[["ex",297.6,0]],"x":452,"y":344,"anc":"middle"},"1":{"mv":[["ex",496,0]],"x":452,"y":344,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":452,"y":344,"anc":"middle"},{"f":"ar","id":"goa","x0":478,"y0":460,"x1":642,"y1":460,"w":4,"need":"go","gr":"god","vis":[],"t":"F"},{"f":"ar","id":"fa","x0":478,"y0":400,"x1":622,"y1":400,"w":4,"mv":[["ex",496,0]],"need":"f","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]]},"0.6":{"mv":[["ex",297.6,0]]},"1":{"mv":[["ex",496,0]]}},"dflt":"1","gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"ft","k":"f","bases":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"vbases":{"0.5":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"0.6":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"1":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]]},"o":["fd"],"mv":[["ex",496,0]],"need":"f","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":562,"y":360,"anc":"middle"},"0.6":{"mv":[["ex",297.6,0]],"x":562,"y":360,"anc":"middle"},"1":{"mv":[["ex",496,0]],"x":562,"y":360,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":562,"y":360,"anc":"middle"},{"f":"lb","id":"at","k":"a","bases":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"vbases":{"0.5":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"0.6":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"1":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]]},"o":["fd"],"mv":[["ex",496,0]],"need":"a","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":552,"y":444,"anc":"middle"},"0.6":{"mv":[["ex",297.6,0]],"x":552,"y":444,"anc":"middle"},"1":{"mv":[["ex",496,0]],"x":552,"y":444,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":552,"y":444,"anc":"middle"},{"f":"ar","id":"va","x0":994,"y0":400,"x1":1124,"y1":400,"w":4,"need":"v","sel":"exto","var":{"0.5":{"x0":726,"x1":856},"0.6":{"x0":775.6,"x1":905.6},"1":{"x0":994,"x1":1124}},"dflt":"1","gr":"vd","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[1059,364,"middle",[0,-1]],[1138,400,"start",[1,0]],[1059,440,"middle",[0,1]]],"vbases":{"0.5":[[791,364,"middle",[0,-1]],[870,400,"start",[1,0]],[791,440,"middle",[0,1]]],"0.6":[[840.6,364,"middle",[0,-1]],[919.6,400,"start",[1,0]],[840.6,440,"middle",[0,1]]],"1":[[1059,364,"middle",[0,-1]],[1138,400,"start",[1,0]],[1059,440,"middle",[0,1]]]},"o":["vd"],"need":"v","sel":"exto","var":{"0.5":{"x":791,"y":364,"anc":"middle"},"0.6":{"x":840.6,"y":364,"anc":"middle"},"1":{"x":1059,"y":364,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":1059,"y":364,"anc":"middle"},{"f":"lb","id":"wt","k":"w","bases":[[700,130,"middle",[0,-1]],[700,210,"middle",[0,1]]],"need":"w","vis":[],"t":"F","x":700,"y":130,"anc":"middle"},{"f":"ar","id":"xd","x0":452,"y0":270,"x1":948,"y1":270,"two":1,"w":2,"o":["xd"],"need":"x","sel":"exto","var":{"0.5":{"x1":700},"0.6":{"x1":749.6},"1":{"x1":948}},"dflt":"1","vis":[],"t":"F"},{"f":"lb","id":"xt","k":"x","bases":[[700,236,"middle",[0,-1]],[700,304,"middle",[0,1]]],"vbases":{"0.5":[[576,236,"middle",[0,-1]],[576,304,"middle",[0,1]]],"0.6":[[600.8,236,"middle",[0,-1]],[600.8,304,"middle",[0,1]]],"1":[[700,236,"middle",[0,-1]],[700,304,"middle",[0,1]]]},"o":["xd"],"need":"x","sel":"exto","var":{"0.5":{"x":576,"y":236,"anc":"middle"},"0.6":{"x":600.8,"y":236,"anc":"middle"},"1":{"x":700,"y":236,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":700,"y":236,"anc":"middle"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU63s1pl(d, p, L){ tbFig_Draw(d, p, L, U63S1K.pl); }
// ---- 63-2 エネルギーの比から速さ の図（※ textbook/gen/make_section.py が textbook/gen/data/u63_s2.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U63S2K = {
  pl: {"vars":[],"items":[{"f":"ln","id":"lpl","pts":[[420,170],[420,740]],"w":9,"vis":[],"t":"F"},{"f":"ln","id":"rpl","pts":[[980,170],[980,740]],"w":9,"vis":[],"t":"F"},{"f":"lb","id":"lpt","k":"lp","bases":[[396,190,"end",[-1,0]],[420,140,"middle",[0,-1]]],"need":"lp","vis":[],"t":"F","x":396,"y":190,"anc":"end"},{"f":"lb","id":"rpt","k":"rp","bases":[[1004,190,"start",[1,0]],[980,140,"middle",[0,-1]]],"need":"rp","vis":[],"t":"F","x":1004,"y":190,"anc":"start"},{"f":"ln","id":"sw1","pts":[[420,740],[420,880],[688,880]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sw2","pts":[[712,880],[980,880],[980,740]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sbm","pts":[[688,864],[688,896]],"w":7,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sbp","pts":[[712,848],[712,912]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"tx","id":"sbmt","x":660,"y":840,"s":"−","anc":"middle","need":"src","vis":[],"t":"F"},{"f":"tx","id":"sbpt","x":744,"y":834,"s":"+","anc":"middle","need":"src","vis":[],"t":"F"},{"f":"lb","id":"srct","k":"src","bases":[[700,930,"middle",[0,1]],[760,920,"start",[1,1]]],"need":"src","vis":[],"t":"F","x":684,"y":936,"anc":"middle"},{"f":"ar","id":"fea0","x0":954,"y0":610,"x1":446,"y1":610,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"ar","id":"fea1","x0":954,"y0":660,"x1":446,"y1":660,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"ar","id":"fea2","x0":954,"y0":710,"x1":446,"y1":710,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"lb","id":"fet","k":"fe","bases":[[700,570,"middle",[0,-1]],[900,570,"middle",[0,-1]],[500,570,"middle",[0,-1]]],"o":["fed"],"need":"fe","vis":[],"t":"F","x":700,"y":570,"anc":"middle"},{"f":"ar","id":"dd","x0":420,"y0":790,"x1":980,"y1":790,"two":1,"w":2,"need":"d","vis":[],"t":"F"},{"f":"lb","id":"dt","k":"d","bases":[[700,824,"middle",[0,1]],[700,756,"middle",[0,-1]]],"need":"d","vis":[],"t":"F","x":700,"y":824,"anc":"middle"},{"f":"c","id":"elc","cx":452,"cy":400,"r":18,"fill":"neg","sign":"−","mv":[["ex",496,0]],"sel":"exto","var":{"0.5":{"mv":[["ex",248,0]]},"0.6":{"mv":[["ex",297.6,0]]},"1":{"mv":[["ex",496,0]]}},"dflt":"1","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"vbases":{"0.5":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"0.6":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"1":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]]},"mv":[["ex",496,0]],"need":"el","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":452,"y":344,"anc":"middle"},"0.6":{"mv":[["ex",297.6,0]],"x":452,"y":344,"anc":"middle"},"1":{"mv":[["ex",496,0]],"x":452,"y":344,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":452,"y":344,"anc":"middle"},{"f":"ar","id":"goa","x0":478,"y0":460,"x1":642,"y1":460,"w":4,"need":"go","gr":"god","vis":[],"t":"F"},{"f":"ar","id":"fa","x0":478,"y0":400,"x1":622,"y1":400,"w":4,"mv":[["ex",496,0]],"need":"f","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]]},"0.6":{"mv":[["ex",297.6,0]]},"1":{"mv":[["ex",496,0]]}},"dflt":"1","gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"ft","k":"f","bases":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"vbases":{"0.5":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"0.6":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"1":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]]},"o":["fd"],"mv":[["ex",496,0]],"need":"f","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":562,"y":360,"anc":"middle"},"0.6":{"mv":[["ex",297.6,0]],"x":562,"y":360,"anc":"middle"},"1":{"mv":[["ex",496,0]],"x":562,"y":360,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":562,"y":360,"anc":"middle"},{"f":"lb","id":"at","k":"a","bases":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"vbases":{"0.5":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"0.6":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"1":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]]},"o":["fd"],"mv":[["ex",496,0]],"need":"a","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":552,"y":444,"anc":"middle"},"0.6":{"mv":[["ex",297.6,0]],"x":552,"y":444,"anc":"middle"},"1":{"mv":[["ex",496,0]],"x":552,"y":444,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":552,"y":444,"anc":"middle"},{"f":"ar","id":"va","x0":994,"y0":400,"x1":1124,"y1":400,"w":4,"need":"v","sel":"exto","var":{"0.5":{"x0":726,"x1":856},"0.6":{"x0":775.6,"x1":905.6},"1":{"x0":994,"x1":1124}},"dflt":"1","gr":"vd","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[1059,364,"middle",[0,-1]],[1138,400,"start",[1,0]],[1059,440,"middle",[0,1]]],"vbases":{"0.5":[[791,364,"middle",[0,-1]],[870,400,"start",[1,0]],[791,440,"middle",[0,1]]],"0.6":[[840.6,364,"middle",[0,-1]],[919.6,400,"start",[1,0]],[840.6,440,"middle",[0,1]]],"1":[[1059,364,"middle",[0,-1]],[1138,400,"start",[1,0]],[1059,440,"middle",[0,1]]]},"o":["vd"],"need":"v","sel":"exto","var":{"0.5":{"x":791,"y":358,"anc":"middle"},"0.6":{"x":840.6,"y":358,"anc":"middle"},"1":{"x":1059,"y":358,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":1059,"y":364,"anc":"middle"},{"f":"lb","id":"wt","k":"w","bases":[[700,130,"middle",[0,-1]],[700,210,"middle",[0,1]]],"need":"w","vis":[],"t":"F","x":700,"y":130,"anc":"middle"},{"f":"ar","id":"xd","x0":452,"y0":270,"x1":948,"y1":270,"two":1,"w":2,"o":["xd"],"need":"x","sel":"exto","var":{"0.5":{"x1":700},"0.6":{"x1":749.6},"1":{"x1":948}},"dflt":"1","vis":[],"t":"F"},{"f":"lb","id":"xt","k":"x","bases":[[700,236,"middle",[0,-1]],[700,304,"middle",[0,1]]],"vbases":{"0.5":[[576,236,"middle",[0,-1]],[576,304,"middle",[0,1]]],"0.6":[[600.8,236,"middle",[0,-1]],[600.8,304,"middle",[0,1]]],"1":[[700,236,"middle",[0,-1]],[700,304,"middle",[0,1]]]},"o":["xd"],"need":"x","sel":"exto","var":{"0.5":{"x":576,"y":236,"anc":"middle"},"0.6":{"x":600.8,"y":236,"anc":"middle"},"1":{"x":700,"y":236,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":700,"y":236,"anc":"middle"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU63s2pl(d, p, L){ tbFig_Draw(d, p, L, U63S2K.pl); }
// ---- 63-3 円運動から角速度 の図（※ textbook/gen/make_section.py が textbook/gen/data/u63_s3.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U63S3K = {
  bf: {"vars":[],"items":[{"f":"ln","id":"bbox","pts":[[180,90],[1020,90],[1020,810],[180,810]],"w":2,"close":1,"need":"bs","col":"#868e96","vis":[],"t":"F"},{"f":"c","id":"bs0_0","cx":250,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_1","cx":250,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_2","cx":250,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_3","cx":250,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_0","cx":400,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_1","cx":400,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_2","cx":400,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_3","cx":400,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_0","cx":800,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_1","cx":800,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_2","cx":800,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_3","cx":800,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_0","cx":950,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_1","cx":950,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_2","cx":950,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_3","cx":950,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"lb","id":"bt","k":"b","bases":[[184,60,"start",[0,-1]],[164,120,"end",[-1,0]]],"need":"b","vis":[],"t":"F","x":184,"y":60,"anc":"start"},{"f":"c","id":"elc","cx":600,"cy":450,"r":18,"fill":"neg","sign":"−","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[560.4,410.4,"end",[-0.71,-0.71]],[639.6,410.4,"start",[0.71,-0.71]],[560.4,489.6,"end",[-0.71,0.71]],[600,394,"middle",[0,-1]],[544,450,"end",[-1,0]],[536.36,386.36,"end",[-0.71,-0.71]],[663.64,386.36,"start",[0.71,-0.71]],[536.36,513.64,"end",[-0.71,0.71]],[600,360,"middle",[0,-1]],[510,450,"end",[-1,0]]],"need":"el","vis":[],"t":"F","x":616.97,"y":325.55,"anc":"start"},{"f":"ar","id":"va","x0":626,"y0":450,"x1":770,"y1":450,"w":4,"need":"v","sel":"va","var":{"right":{}},"gr":"vd","col":"#1971c2","vis":[],"t":"F"},{"f":"c","id":"vs","cx":664,"cy":406,"r":18,"fill":"w","sign":"•","o":["vd"],"need":"v","sel":"va","var":{"front":{}},"vis":[],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[710,480,"middle",[0,1]],[680,450,"end",[-1,0]],[740,450,"start",[1,0]],[688.79,471.21,"end",[-0.71,0.71]],[731.21,471.21,"start",[0.71,0.71]]],"vbases":{"right":[[710,480,"middle",[0,1]],[680,450,"end",[-1,0]],[740,450,"start",[1,0]],[688.79,471.21,"end",[-0.71,0.71]],[731.21,471.21,"start",[0.71,0.71]]],"front":[[688.04,381.96,"start",[0.71,-0.71]],[688.04,430.04,"start",[0.71,0.71]],[639.96,381.96,"end",[-0.71,-0.71]],[698,406,"start",[1,0]],[664,372,"middle",[0,-1]]]},"o":["vd"],"need":"v","sel":"va","var":{"right":{"x":746,"y":490,"anc":"start"},"front":{"x":762.99,"y":414.49,"anc":"start"}},"vis":[],"t":"F","x":710,"y":480,"anc":"middle"},{"f":"ln","id":"il","pts":[[566,450],[420,450]],"dash":1,"w":3,"o":["id"],"need":"i","sel":"va","var":{"right":{}},"col":"#1971c2","vis":[],"t":"F"},{"f":"ar","id":"ih","x0":430,"y0":450,"x1":404,"y1":450,"w":3,"o":["id"],"need":"i","sel":"va","var":{"right":{}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]],"vbases":{"right":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]]},"o":["id"],"need":"i","sel":"va","var":{"right":{"x":480,"y":480,"anc":"middle"}},"vis":[],"t":"F","x":480,"y":480,"anc":"middle"},{"f":"ar","id":"fl","x0":600,"y0":476,"x1":600,"y1":610,"w":5,"need":"f","sel":["path","fa"],"var":{"|down":{},"line|down":{}},"gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"flt","k":"f","bases":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]],"vbases":{"|down":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]],"line|down":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]]},"o":["fd"],"need":"f","sel":["path","fa"],"var":{"|down":{"x":630,"y":570,"anc":"start"},"line|down":{"x":630,"y":570,"anc":"start"}},"vis":[],"t":"F","x":630,"y":570,"anc":"start"},{"f":"ar","id":"fcr","x0":600,"y0":476,"x1":600,"y1":580,"w":5,"need":"f","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"y0":424,"y1":320}},"gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"fct","k":"f","bases":[[570,540,"end",[-1,0]],[600,510,"middle",[0,-1]],[600,570,"middle",[0,1]],[578.79,518.79,"end",[-0.71,-0.71]],[578.79,561.21,"end",[-0.71,0.71]]],"vbases":{"circle|right|cw":[[570,540,"end",[-1,0]],[600,510,"middle",[0,-1]],[600,570,"middle",[0,1]],[578.79,518.79,"end",[-0.71,-0.71]],[578.79,561.21,"end",[-0.71,0.71]]],"circle|right|ccw":[[570,360,"end",[-1,0]],[600,330,"middle",[0,-1]],[600,390,"middle",[0,1]],[578.79,338.79,"end",[-0.71,-0.71]],[578.79,381.21,"end",[-0.71,0.71]]]},"o":["fd"],"need":"f","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":570,"y":540,"anc":"end"},"circle|right|ccw":{"x":570,"y":360,"anc":"end"}},"vis":[],"t":"F","x":570,"y":540,"anc":"end"},{"f":"ar","id":"fca","x0":600,"y0":424,"x1":600,"y1":320,"w":5,"need":"fc","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"y0":476,"y1":580}},"gr":"fcd","col":"#868e96","vis":[],"t":"F"},{"f":"lb","id":"fct","k":"fc","bases":[[570,360,"end",[-1,0]],[600,330,"middle",[0,-1]],[600,390,"middle",[0,1]],[578.79,338.79,"end",[-0.71,-0.71]],[578.79,381.21,"end",[-0.71,0.71]]],"vbases":{"circle|right|cw":[[570,360,"end",[-1,0]],[600,330,"middle",[0,-1]],[600,390,"middle",[0,1]],[578.79,338.79,"end",[-0.71,-0.71]],[578.79,381.21,"end",[-0.71,0.71]]],"circle|right|ccw":[[570,540,"end",[-1,0]],[600,510,"middle",[0,-1]],[600,570,"middle",[0,1]],[578.79,518.79,"end",[-0.71,-0.71]],[578.79,561.21,"end",[-0.71,0.71]]]},"o":["fcd"],"need":"fc","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":570,"y":360,"anc":"end"},"circle|right|ccw":{"x":570,"y":540,"anc":"end"}},"vis":[],"t":"F","x":570,"y":360,"anc":"end"},{"f":"ln","id":"pc","pts":[[629.84,452.64],[660.17,461.01],[688.44,474.81],[713.68,493.6],[735.02,516.71],[751.74,543.35],[763.27,572.63],[769.2,603.52],[769.34,634.98],[763.68,665.93],[752.41,695.3],[735.93,722.09],[714.79,745.39],[689.72,764.4],[661.58,778.46],[631.32,787.09],[600,790],[568.68,787.09],[538.42,778.46],[510.28,764.4],[485.21,745.39],[464.07,722.09],[447.59,695.3],[436.32,665.93],[430.66,634.98],[430.8,603.52],[436.73,572.63],[448.26,543.35],[464.98,516.71],[486.32,493.6],[511.56,474.81],[539.83,461.01],[570.16,452.64]],"dash":1,"w":3,"o":["pathd"],"sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"pts":[[629.84,447.36],[660.17,438.99],[688.44,425.19],[713.68,406.4],[735.02,383.29],[751.74,356.65],[763.27,327.37],[769.2,296.48],[769.34,265.02],[763.68,234.07],[752.41,204.7],[735.93,177.91],[714.79,154.61],[689.72,135.6],[661.58,121.54],[631.32,112.91],[600,110],[568.68,112.91],[538.42,121.54],[510.28,135.6],[485.21,154.61],[464.07,177.91],[447.59,204.7],[436.32,234.07],[430.66,265.02],[430.8,296.48],[436.73,327.37],[448.26,356.65],[464.98,383.29],[486.32,406.4],[511.56,425.19],[539.83,438.99],[570.16,447.36]]}},"col":"#868e96","vis":[],"t":"F"},{"f":"ln","id":"pct","pts":[[629.84,452.64],[660.17,461.01],[688.44,474.81],[713.68,493.6],[735.02,516.71],[751.74,543.35],[763.27,572.63],[769.2,603.52],[769.34,634.98],[763.68,665.93],[752.41,695.3],[735.93,722.09],[714.79,745.39],[689.72,764.4],[661.58,778.46],[631.32,787.09],[600,790],[568.68,787.09],[538.42,778.46],[510.28,764.4],[485.21,745.39],[464.07,722.09],[447.59,695.3],[436.32,665.93],[430.66,634.98],[430.8,603.52],[436.73,572.63],[448.26,543.35],[464.98,516.71],[486.32,493.6],[511.56,474.81],[539.83,461.01],[570.16,452.64]],"w":6,"noobs":1,"sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"pts":[[629.84,447.36],[660.17,438.99],[688.44,425.19],[713.68,406.4],[735.02,383.29],[751.74,356.65],[763.27,327.37],[769.2,296.48],[769.34,265.02],[763.68,234.07],[752.41,204.7],[735.93,177.91],[714.79,154.61],[689.72,135.6],[661.58,121.54],[631.32,112.91],[600,110],[568.68,112.91],[538.42,121.54],[510.28,135.6],[485.21,154.61],[464.07,177.91],[447.59,204.7],[436.32,234.07],[430.66,265.02],[430.8,296.48],[436.73,327.37],[448.26,356.65],[464.98,383.29],[486.32,406.4],[511.56,425.19],[539.83,438.99],[570.16,447.36]]}},"col":"#e67700","vis":[],"t":"F","tt":"mv"},{"f":"ln","id":"plp","pts":[[630,450],[980,450]],"dash":1,"w":3,"o":["pathd"],"sel":["path","va"],"var":{"line|right":{}},"col":"#868e96","vis":[],"t":"F"},{"f":"ln","id":"plt","pts":[[630,450],[647.5,450],[665,450],[682.5,450],[700,450],[717.5,450],[735,450],[752.5,450],[770,450],[787.5,450],[805,450],[822.5,450],[840,450],[857.5,450],[875,450],[892.5,450],[910,450],[927.5,450],[945,450],[962.5,450],[980,450]],"w":6,"noobs":1,"sel":["path","va"],"var":{"line|right":{}},"col":"#e67700","vis":[],"t":"F","tt":"mv"},{"f":"c","id":"pfr","cx":600,"cy":450,"r":44,"fill":"n","o":["mv"],"sel":["path","va"],"var":{"line|front":{}},"vis":[],"t":"F"},{"f":"c","id":"oc","cx":600,"cy":620,"r":7,"fill":"k","o":["pathd"],"sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"cy":280}},"vis":[],"t":"F"},{"f":"lb","id":"ot","k":"o","bases":[[600,646,"middle",[0,1]],[574,620,"end",[-1,0]],[626,620,"start",[1,0]],[581.62,638.38,"end",[-0.71,0.71]],[618.38,638.38,"start",[0.71,0.71]]],"vbases":{"circle|right|cw":[[600,646,"middle",[0,1]],[574,620,"end",[-1,0]],[626,620,"start",[1,0]],[581.62,638.38,"end",[-0.71,0.71]],[618.38,638.38,"start",[0.71,0.71]]],"circle|right|ccw":[[600,254,"middle",[0,-1]],[626,280,"start",[1,0]],[574,280,"end",[-1,0]],[618.38,261.62,"start",[0.71,-0.71]],[581.62,261.62,"end",[-0.71,-0.71]]]},"o":["pathd"],"need":"o","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":600,"y":658,"anc":"middle"},"circle|right|ccw":{"x":600,"y":242,"anc":"middle"}},"vis":[],"t":"F","x":600,"y":646,"anc":"middle"},{"f":"ar","id":"rra","x0":550,"y0":620,"x1":550,"y1":450,"two":1,"w":2,"o":["rrd"],"need":"rr","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"y0":280}},"vis":[],"t":"F"},{"f":"ln","id":"rre","pts":[[578,450],[536,450]],"dash":1,"w":2,"o":["rrd"],"need":"rr","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{}},"vis":[],"t":"F"},{"f":"lb","id":"rrt","k":"rr","bases":[[524,535,"end",[-1,0]],[550,509,"middle",[0,-1]],[550,561,"middle",[0,1]],[531.62,516.62,"end",[-0.71,-0.71]],[531.62,553.38,"end",[-0.71,0.71]]],"vbases":{"circle|right|cw":[[524,535,"end",[-1,0]],[550,509,"middle",[0,-1]],[550,561,"middle",[0,1]],[531.62,516.62,"end",[-0.71,-0.71]],[531.62,553.38,"end",[-0.71,0.71]]],"circle|right|ccw":[[524,365,"end",[-1,0]],[550,339,"middle",[0,-1]],[550,391,"middle",[0,1]],[531.62,346.62,"end",[-0.71,-0.71]],[531.62,383.38,"end",[-0.71,0.71]]]},"o":["rrd"],"need":"rr","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":524,"y":535,"anc":"end"},"circle|right|ccw":{"x":524,"y":365,"anc":"end"}},"vis":[],"t":"F","x":524,"y":535,"anc":"end"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU63s3bf(d, p, L){ tbFig_Draw(d, p, L, U63S3K.bf); }
// ---- 63-4 キャリアに働く力（ホール効果） の図（※ textbook/gen/make_section.py が textbook/gen/data/u63_s4.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U63S4K = {
  hl: {"vars":[],"items":[{"f":"ln","id":"slab","pts":[[240,300],[900,300],[900,560],[240,560]],"w":3,"fill":"#f1f3f5","close":1,"vis":[],"t":"F"},{"f":"lb","id":"sbt","k":"sb","bases":[[890,600,"end",[0,1]],[240,600,"start",[0,1]]],"need":"sb","vis":[],"t":"F","x":890,"y":600,"anc":"end"},{"f":"ln","id":"wl","pts":[[110,430],[240,430]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"wr","pts":[[900,430],[1030,430]],"w":3,"vis":[],"t":"F"},{"f":"ar","id":"ia","x0":120,"y0":430,"x1":220,"y1":430,"w":5,"need":"i","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[170,394,"middle",[0,-1]],[170,470,"middle",[0,1]]],"need":"i","vis":[],"t":"F","x":170,"y":394,"anc":"middle"},{"f":"ln","id":"e1l","pts":[[470,300],[670,300]],"w":12,"vis":[],"t":"F"},{"f":"lb","id":"e1t","k":"e1","bases":[[570,264,"middle",[0,-1]],[700,270,"start",[1,-1]]],"need":"e1","vis":[],"t":"F","x":570,"y":264,"anc":"middle"},{"f":"ln","id":"e2l","pts":[[470,560],[670,560]],"w":12,"vis":[],"t":"F"},{"f":"lb","id":"e2t","k":"e2","bases":[[570,604,"middle",[0,1]],[700,596,"start",[1,1]]],"need":"e2","vis":[],"t":"F","x":570,"y":604,"anc":"middle"},{"f":"c","id":"bs0","cx":320,"cy":360,"r":13,"fill":"w","sign":"•","need":"bs","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1","cx":820,"cy":360,"r":13,"fill":"w","sign":"•","need":"bs","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2","cx":320,"cy":500,"r":13,"fill":"w","sign":"•","need":"bs","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3","cx":820,"cy":500,"r":13,"fill":"w","sign":"•","need":"bs","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"lb","id":"bt","k":"b","bases":[[220,280,"end",[-1,-1]],[920,280,"start",[1,-1]]],"need":"b","vis":[],"t":"F","x":220,"y":280,"anc":"end"},{"f":"c","id":"car","cx":570,"cy":430,"r":20,"fill":"w","sign":"+","need":"car","sel":"car","var":{"hole":{},"elec":{"sign":"−"}},"vis":[],"t":"F"},{"f":"ar","id":"va","x0":598,"y0":430,"x1":740,"y1":430,"w":4,"o":["vd"],"need":"v","sel":"car","var":{"hole":{},"elec":{"x0":542,"x1":400}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[680,466,"middle",[0,1]],[680,400,"middle",[0,-1]]],"vbases":{"hole":[[680,466,"middle",[0,1]],[680,400,"middle",[0,-1]]],"elec":[[460,466,"middle",[0,1]],[460,400,"middle",[0,-1]]]},"o":["vd"],"need":"v","sel":"car","var":{"hole":{"x":680,"y":466,"anc":"middle"},"elec":{"x":460,"y":466,"anc":"middle"}},"vis":[],"t":"F","x":680,"y":466,"anc":"middle"},{"f":"ar","id":"fa","x0":570,"y0":402,"x1":570,"y1":320,"w":5,"o":["fd"],"need":"f","sel":"side","var":{"up":{},"down":{"y0":458,"y1":540}},"col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"ft","k":"f","bases":[[596,350,"start",[1,0]],[544,350,"end",[-1,0]]],"vbases":{"up":[[596,350,"start",[1,0]],[544,350,"end",[-1,0]]],"down":[[596,510,"start",[1,0]],[544,510,"end",[-1,0]]]},"o":["fd"],"need":"f","sel":"side","var":{"up":{"x":596,"y":350,"anc":"start"},"down":{"x":596,"y":510,"anc":"start"}},"vis":[],"t":"F","x":596,"y":350,"anc":"start"},{"f":"c","id":"q0","cx":330,"cy":326,"r":11,"fill":"w","sign":"+","o":["qd"],"need":"q","sel":["side","car"],"var":{"up|hole":{},"up|elec":{"sign":"−"},"down|hole":{"cy":534},"down|elec":{"cy":534,"sign":"−"}},"vis":[],"t":"F"},{"f":"c","id":"q1","cx":420,"cy":326,"r":11,"fill":"w","sign":"+","o":["qd"],"need":"q","sel":["side","car"],"var":{"up|hole":{},"up|elec":{"sign":"−"},"down|hole":{"cy":534},"down|elec":{"cy":534,"sign":"−"}},"vis":[],"t":"F"},{"f":"c","id":"q2","cx":720,"cy":326,"r":11,"fill":"w","sign":"+","o":["qd"],"need":"q","sel":["side","car"],"var":{"up|hole":{},"up|elec":{"sign":"−"},"down|hole":{"cy":534},"down|elec":{"cy":534,"sign":"−"}},"vis":[],"t":"F"},{"f":"c","id":"q3","cx":800,"cy":326,"r":11,"fill":"w","sign":"+","o":["qd"],"need":"q","sel":["side","car"],"var":{"up|hole":{},"up|elec":{"sign":"−"},"down|hole":{"cy":534},"down|elec":{"cy":534,"sign":"−"}},"vis":[],"t":"F"},{"f":"c","id":"q4","cx":860,"cy":326,"r":11,"fill":"w","sign":"+","o":["qd"],"need":"q","sel":["side","car"],"var":{"up|hole":{},"up|elec":{"sign":"−"},"down|hole":{"cy":534},"down|elec":{"cy":534,"sign":"−"}},"vis":[],"t":"F"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU63s4hl(d, p, L){ tbFig_Draw(d, p, L, U63S4K.hl); }
// ---- 63-5 空乏層の幅から静電容量 の図（※ textbook/gen/make_section.py が textbook/gen/data/u63_s5.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U63S5K = {
  pn: {"vars":[],"items":[{"f":"ln","id":"pbx","pts":[[300,300],[600,300],[600,500],[300,500]],"w":1,"fill":"pos","close":1,"vis":[],"t":"F"},{"f":"ln","id":"nbx","pts":[[600,300],[900,300],[900,500],[600,500]],"w":1,"fill":"neg","close":1,"vis":[],"t":"F"},{"f":"ln","id":"dln","pts":[[578,300],[622,300],[622,500],[578,500]],"w":1,"fill":"#dee2e6","close":1,"no":["dlw"],"need":"dl","vis":[],"t":"F"},{"f":"ln","id":"dlw","pts":[[520,300],[680,300],[680,500],[520,500]],"w":1,"fill":"#dee2e6","close":1,"o":["dlw"],"need":"dl","vis":[],"t":"F"},{"f":"ln","id":"box","pts":[[300,300],[900,300],[900,500],[300,500]],"w":3,"close":1,"vis":[],"t":"F"},{"f":"ln","id":"jn","pts":[[600,300],[600,500]],"dash":1,"w":2,"vis":[],"t":"F"},{"f":"lb","id":"pt","k":"p","bases":[[450,266,"middle",[0,-1]]],"need":"p","vis":[],"t":"F","x":450,"y":266,"anc":"middle"},{"f":"lb","id":"nt","k":"n","bases":[[750,266,"middle",[0,-1]]],"need":"n","vis":[],"t":"F","x":750,"y":266,"anc":"middle"},{"f":"lb","id":"dlt","k":"dl","bases":[[600,536,"middle",[0,1]]],"o":["dld"],"need":"dl","vis":[],"t":"F","x":600,"y":536,"anc":"middle"},{"f":"c","id":"ho0","cx":340,"cy":340,"r":11,"fill":"w","mv":[["cmv",70,0]],"sel":"pol","var":{"fwd":{},"":{}},"vis":[],"t":"F"},{"f":"c","id":"el0","cx":860,"cy":460,"r":10,"fill":"k","mv":[["cmv",-70,0]],"sel":"pol","var":{"fwd":{},"":{}},"vis":[],"t":"F"},{"f":"c","id":"hr0","cx":340,"cy":340,"r":11,"fill":"w","mv":[["cmv",-30,0]],"sel":"pol","var":{"rev":{}},"vis":[],"t":"F"},{"f":"c","id":"er0","cx":860,"cy":460,"r":10,"fill":"k","mv":[["cmv",30,0]],"sel":"pol","var":{"rev":{}},"vis":[],"t":"F"},{"f":"c","id":"ho1","cx":420,"cy":380,"r":11,"fill":"w","mv":[["cmv",70,0]],"sel":"pol","var":{"fwd":{},"":{}},"vis":[],"t":"F"},{"f":"c","id":"el1","cx":780,"cy":420,"r":10,"fill":"k","mv":[["cmv",-70,0]],"sel":"pol","var":{"fwd":{},"":{}},"vis":[],"t":"F"},{"f":"c","id":"hr1","cx":420,"cy":380,"r":11,"fill":"w","mv":[["cmv",-30,0]],"sel":"pol","var":{"rev":{}},"vis":[],"t":"F"},{"f":"c","id":"er1","cx":780,"cy":420,"r":10,"fill":"k","mv":[["cmv",30,0]],"sel":"pol","var":{"rev":{}},"vis":[],"t":"F"},{"f":"c","id":"ho2","cx":360,"cy":450,"r":11,"fill":"w","mv":[["cmv",70,0]],"sel":"pol","var":{"fwd":{},"":{}},"vis":[],"t":"F"},{"f":"c","id":"el2","cx":840,"cy":350,"r":10,"fill":"k","mv":[["cmv",-70,0]],"sel":"pol","var":{"fwd":{},"":{}},"vis":[],"t":"F"},{"f":"c","id":"hr2","cx":360,"cy":450,"r":11,"fill":"w","mv":[["cmv",-30,0]],"sel":"pol","var":{"rev":{}},"vis":[],"t":"F"},{"f":"c","id":"er2","cx":840,"cy":350,"r":10,"fill":"k","mv":[["cmv",30,0]],"sel":"pol","var":{"rev":{}},"vis":[],"t":"F"},{"f":"c","id":"ho3","cx":470,"cy":330,"r":11,"fill":"w","mv":[["cmv",70,0]],"sel":"pol","var":{"fwd":{},"":{}},"vis":[],"t":"F"},{"f":"c","id":"el3","cx":730,"cy":470,"r":10,"fill":"k","mv":[["cmv",-70,0]],"sel":"pol","var":{"fwd":{},"":{}},"vis":[],"t":"F"},{"f":"c","id":"hr3","cx":470,"cy":330,"r":11,"fill":"w","mv":[["cmv",-30,0]],"sel":"pol","var":{"rev":{}},"vis":[],"t":"F"},{"f":"c","id":"er3","cx":730,"cy":470,"r":10,"fill":"k","mv":[["cmv",30,0]],"sel":"pol","var":{"rev":{}},"vis":[],"t":"F"},{"f":"c","id":"ho4","cx":500,"cy":440,"r":11,"fill":"w","mv":[["cmv",70,0]],"sel":"pol","var":{"fwd":{},"":{}},"vis":[],"t":"F"},{"f":"c","id":"el4","cx":700,"cy":360,"r":10,"fill":"k","mv":[["cmv",-70,0]],"sel":"pol","var":{"fwd":{},"":{}},"vis":[],"t":"F"},{"f":"c","id":"hr4","cx":500,"cy":440,"r":11,"fill":"w","mv":[["cmv",-30,0]],"sel":"pol","var":{"rev":{}},"vis":[],"t":"F"},{"f":"c","id":"er4","cx":700,"cy":360,"r":10,"fill":"k","mv":[["cmv",30,0]],"sel":"pol","var":{"rev":{}},"vis":[],"t":"F"},{"f":"c","id":"ho5","cx":430,"cy":470,"r":11,"fill":"w","mv":[["cmv",70,0]],"sel":"pol","var":{"fwd":{},"":{}},"vis":[],"t":"F"},{"f":"c","id":"el5","cx":770,"cy":330,"r":10,"fill":"k","mv":[["cmv",-70,0]],"sel":"pol","var":{"fwd":{},"":{}},"vis":[],"t":"F"},{"f":"c","id":"hr5","cx":430,"cy":470,"r":11,"fill":"w","mv":[["cmv",-30,0]],"sel":"pol","var":{"rev":{}},"vis":[],"t":"F"},{"f":"c","id":"er5","cx":770,"cy":330,"r":10,"fill":"k","mv":[["cmv",30,0]],"sel":"pol","var":{"rev":{}},"vis":[],"t":"F"},{"f":"lb","id":"tat","k":"ta","bases":[[280,400,"end",[-1,0]]],"need":"ta","vis":[],"t":"F","x":280,"y":400,"anc":"end"},{"f":"lb","id":"tkt","k":"tk","bases":[[920,400,"start",[1,0]]],"need":"tk","vis":[],"t":"F","x":920,"y":400,"anc":"start"},{"f":"ln","id":"syw1","pts":[[470,170],[574,170]],"w":3,"o":["symd"],"need":"sym","vis":[],"t":"F"},{"f":"ln","id":"syw2","pts":[[626,170],[730,170]],"w":3,"o":["symd"],"need":"sym","vis":[],"t":"F"},{"f":"ln","id":"syt","pts":[[574,144],[574,196],[626,170]],"w":3,"fill":"w","close":1,"o":["symd"],"need":"sym","vis":[],"t":"F"},{"f":"ln","id":"syk","pts":[[626,144],[626,196]],"w":5,"o":["symd"],"need":"sym","vis":[],"t":"F"},{"f":"lb","id":"at","k":"a","bases":[[452,170,"end",[-1,0]]],"o":["symd"],"need":"a","vis":[],"t":"F","x":452,"y":170,"anc":"end"},{"f":"lb","id":"kt","k":"k","bases":[[748,170,"start",[1,0]]],"o":["symd"],"need":"k","vis":[],"t":"F","x":748,"y":170,"anc":"start"},{"f":"ln","id":"wl","pts":[[300,400],[240,400],[240,640],[586,640]],"w":3,"o":["srcd"],"need":"pol","vis":[],"t":"F"},{"f":"ln","id":"wr","pts":[[614,640],[960,640],[960,400],[900,400]],"w":3,"o":["srcd"],"need":"pol","vis":[],"t":"F"},{"f":"ln","id":"bm","pts":[[588,624],[588,656]],"w":7,"o":["srcd"],"need":"pol","sel":"pol","var":{"fwd":{"pts":[[612,624],[612,656]]},"rev":{"pts":[[588,624],[588,656]]}},"vis":[],"t":"F"},{"f":"ln","id":"bp","pts":[[612,608],[612,672]],"w":3,"o":["srcd"],"need":"pol","sel":"pol","var":{"fwd":{"pts":[[588,608],[588,672]]},"rev":{"pts":[[612,608],[612,672]]}},"vis":[],"t":"F"},{"f":"tx","id":"bpt","x":640,"y":596,"s":"+","anc":"middle","o":["srcd"],"sel":"pol","var":{"fwd":{"x":560},"rev":{"x":640}},"vis":[],"t":"F"},{"f":"lb","id":"srct","k":"src","bases":[[600,690,"middle",[0,1]]],"o":["srcd"],"need":"src","vis":[],"t":"F","x":600,"y":702,"anc":"middle"},{"f":"ar","id":"ia","x0":510,"y0":640,"x1":410,"y1":640,"w":4,"o":["id"],"need":"i","sel":"pol","var":{"fwd":{}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[460,680,"middle",[0,1]],[460,600,"middle",[0,-1]]],"o":["id"],"need":"i","vis":[],"t":"F","x":460,"y":680,"anc":"middle"},{"f":"ln","id":"lt0","pts":[[620,290],[626.96,290.05],[630.53,288.57],[629.3,284.9],[624.67,279.69],[620.05,274.49],[618.82,270.82],[622.39,269.34],[629.35,269.39],[636.31,269.44],[639.88,267.95],[638.65,264.29],[634.02,259.08],[629.4,253.88],[628.17,250.21],[631.74,248.72],[638.7,248.78],[645.66,248.83],[649.23,247.34],[648,243.68],[643.38,238.47],[638.75,233.27],[637.52,229.6],[641.09,228.11],[648.05,228.17],[655.01,228.22],[658.58,226.73],[657.35,223.07],[652.73,217.86],[648.1,212.65],[646.87,208.99],[650.44,207.5],[657.4,207.55],[664.36,207.61],[667.93,206.12],[666.7,202.45],[662.08,197.25],[657.45,192.04],[656.22,188.38],[659.79,186.89],[666.75,186.94]],"w":3,"o":["ltd"],"need":"lt","col":"#e67700","vis":[],"t":"F"},{"f":"ar","id":"lt0h","x0":666.75,"y0":186.94,"x1":675,"y1":168.76,"o":["ltd"],"need":"lt","col":"#e67700","vis":[],"t":"F"},{"f":"ln","id":"lt1","pts":[[600,290],[606.36,287.02],[609,284.05],[606.36,281.07],[600,278.1],[593.64,275.12],[591,272.15],[593.64,269.18],[600,266.2],[606.36,263.23],[609,260.25],[606.36,257.27],[600,254.3],[593.64,251.32],[591,248.35],[593.64,245.38],[600,242.4],[606.36,239.43],[609,236.45],[606.36,233.47],[600,230.5],[593.64,227.53],[591,224.55],[593.64,221.57],[600,218.6],[606.36,215.62],[609,212.65],[606.36,209.68],[600,206.7],[593.64,203.72],[591,200.75],[593.64,197.78],[600,194.8],[606.36,191.82],[609,188.85],[606.36,185.88],[600,182.9],[593.64,179.93],[591,176.95],[593.64,173.97],[600,171]],"w":3,"o":["ltd"],"need":"lt","col":"#e67700","vis":[],"t":"F"},{"f":"ar","id":"lt1h","x0":600,"y0":171,"x1":600,"y1":150,"o":["ltd"],"need":"lt","col":"#e67700","vis":[],"t":"F"},{"f":"ln","id":"lt2","pts":[[580,290],[584.63,284.79],[585.86,281.13],[582.29,279.64],[575.33,279.69],[568.36,279.75],[564.79,278.26],[566.02,274.59],[570.65,269.39],[575.28,264.18],[576.51,260.52],[572.94,259.03],[565.98,259.08],[559.01,259.14],[555.44,257.65],[556.67,253.98],[561.3,248.78],[565.93,243.57],[567.16,239.91],[563.59,238.42],[556.62,238.47],[549.66,238.52],[546.09,237.04],[547.32,233.37],[551.95,228.17],[556.58,222.96],[557.81,219.29],[554.24,217.81],[547.27,217.86],[540.31,217.91],[536.74,216.43],[537.97,212.76],[542.6,207.55],[547.23,202.35],[548.46,198.68],[544.89,197.2],[537.92,197.25],[530.96,197.3],[527.39,195.81],[528.62,192.15],[533.25,186.94]],"w":3,"o":["ltd"],"need":"lt","col":"#e67700","vis":[],"t":"F"},{"f":"ar","id":"lt2h","x0":533.25,"y0":186.94,"x1":525,"y1":168.76,"o":["ltd"],"need":"lt","col":"#e67700","vis":[],"t":"F"},{"f":"lb","id":"ltt","k":"lt","bases":[[720,160,"start",[1,-1]],[480,160,"end",[-1,-1]]],"o":["ltd"],"need":"lt","vis":[],"t":"F","x":720,"y":160,"anc":"start"},{"f":"ln","id":"rcs","pts":[[600,378],[605.29,392.72],[620.92,393.2],[608.56,402.78],[612.93,417.8],[600,409],[587.07,417.8],[591.44,402.78],[579.08,393.2],[594.71,392.72]],"w":2,"fill":"#ffd43b","close":1,"o":["rcd"],"need":"rc","vis":[],"t":"F"},{"f":"lb","id":"rct","k":"rc","bases":[[600,584,"middle",[0,1]],[700,540,"start",[1,1]],[500,540,"end",[-1,1]]],"o":["rcd"],"need":"rc","vis":[],"t":"F","x":600,"y":584,"anc":"middle"},{"f":"ln","id":"cpl0","pts":[[520,310],[520,490]],"w":8,"o":["cpd"],"need":"cp","vis":[],"t":"F"},{"f":"ln","id":"cpl1","pts":[[680,310],[680,490]],"w":8,"o":["cpd"],"need":"cp","vis":[],"t":"F"},{"f":"lb","id":"cpt","k":"cp","bases":[[600,270,"middle",[0,-1]],[710,270,"start",[1,-1]]],"o":["cpd"],"need":"cp","vis":[],"t":"F","x":600,"y":270,"anc":"middle"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU63s5pn(d, p, L){ tbFig_Draw(d, p, L, U63S5K.pn); }
// ---- 63-6 ベース電流から各電流 の図（※ textbook/gen/make_section.py が textbook/gen/data/u63_s6.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U63S6K = {
  trc: {"vars":[],"items":[{"f":"ln","id":"bxe","pts":[[260,300],[440,300],[440,460],[260,460]],"w":3,"fill":"w","close":1,"sel":"l1","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l1t","k":"l1","bases":[[350,380,"middle",[0,0]]],"need":"l1","vis":[],"t":"F","x":350,"y":380,"anc":"middle"},{"f":"ln","id":"bxb","pts":[[440,300],[580,300],[580,460],[440,460]],"w":3,"fill":"w","close":1,"sel":"l2","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l2t","k":"l2","bases":[[510,380,"middle",[0,0]]],"need":"l2","vis":[],"t":"F","x":510,"y":380,"anc":"middle"},{"f":"ln","id":"bxc","pts":[[580,300],[760,300],[760,460],[580,460]],"w":3,"fill":"w","close":1,"sel":"l3","var":{"p":{"fill":"pos"},"n":{"fill":"neg"},"?":{}},"dflt":"?","vis":[],"t":"F"},{"f":"lb","id":"l3t","k":"l3","bases":[[670,380,"middle",[0,0]]],"need":"l3","vis":[],"t":"F","x":670,"y":380,"anc":"middle"},{"f":"ln","id":"d1n","pts":[[432,303],[448,303],[448,457],[432,457]],"w":1,"fill":"gray","close":1,"noobs":1,"no":["dl1w"],"vis":[],"t":"F"},{"f":"ln","id":"d1w","pts":[[410,303],[470,303],[470,457],[410,457]],"w":1,"fill":"gray","close":1,"noobs":1,"o":["dl1w"],"vis":[],"t":"F"},{"f":"ln","id":"d2n","pts":[[572,303],[588,303],[588,457],[572,457]],"w":1,"fill":"gray","close":1,"noobs":1,"no":["dl2w"],"vis":[],"t":"F"},{"f":"ln","id":"d2w","pts":[[550,303],[610,303],[610,457],[550,457]],"w":1,"fill":"gray","close":1,"noobs":1,"o":["dl2w"],"vis":[],"t":"F"},{"f":"ln","id":"le","pts":[[260,380],[80,380],[80,520]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lc","pts":[[760,380],[940,380],[940,520]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"lb","pts":[[510,460],[510,520]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"rail","pts":[[80,760],[940,760]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"cwe","pts":[[80,520],[80,760]],"w":3,"sel":"gnd","var":{"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"bue","pts":[[80,520],[80,626]],"w":3,"sel":"gnd","var":{"base":{}},"vis":[],"t":"F"},{"f":"ln","id":"bde","pts":[[80,654],[80,760]],"w":3,"sel":"gnd","var":{"base":{}},"vis":[],"t":"F"},{"f":"ln","id":"cwb","pts":[[510,520],[510,760]],"w":3,"sel":"gnd","var":{"base":{}},"vis":[],"t":"F"},{"f":"ln","id":"bub","pts":[[510,520],[510,626]],"w":3,"sel":"gnd","var":{"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"bdb","pts":[[510,654],[510,760]],"w":3,"sel":"gnd","var":{"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"buc","pts":[[940,520],[940,626]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"bdc","pts":[[940,654],[940,760]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{}},"vis":[],"t":"F"},{"f":"ln","id":"b1t","pts":[[64,628],[96,628]],"w":5,"sel":["gnd","pol1"],"var":{"base|+b":{},"base|+e":{"pts":[[48,628],[112,628]]},"base|+c":{},"base|?":{"pts":[[56,628],[104,628]]},"emitter|+b":{"pts":[[478,628],[542,628]]},"emitter|+e":{"pts":[[494,628],[526,628]]},"emitter|+c":{"pts":[[494,628],[526,628]]},"emitter|?":{"pts":[[486,628],[534,628]]}},"vis":[],"t":"F"},{"f":"ln","id":"b1b","pts":[[48,652],[112,652]],"w":5,"sel":["gnd","pol1"],"var":{"base|+b":{},"base|+e":{"pts":[[64,652],[96,652]]},"base|+c":{},"base|?":{"pts":[[56,652],[104,652]]},"emitter|+b":{"pts":[[494,652],[526,652]]},"emitter|+e":{"pts":[[478,652],[542,652]]},"emitter|+c":{"pts":[[478,652],[542,652]]},"emitter|?":{"pts":[[486,652],[534,652]]}},"vis":[],"t":"F"},{"f":"ln","id":"b2t","pts":[[924,628],[956,628]],"w":5,"sel":["gnd","pol2"],"var":{"base|+b":{},"base|+e":{},"base|+c":{"pts":[[908,628],[972,628]]},"base|?":{"pts":[[916,628],[964,628]]},"emitter|+b":{},"emitter|+e":{},"emitter|+c":{"pts":[[908,628],[972,628]]},"emitter|?":{"pts":[[916,628],[964,628]]}},"vis":[],"t":"F"},{"f":"ln","id":"b2b","pts":[[908,652],[972,652]],"w":5,"sel":["gnd","pol2"],"var":{"base|+b":{},"base|+e":{},"base|+c":{"pts":[[924,652],[956,652]]},"base|?":{"pts":[[916,652],[964,652]]},"emitter|+b":{},"emitter|+e":{},"emitter|+c":{"pts":[[924,652],[956,652]]},"emitter|?":{"pts":[[916,652],[964,652]]}},"vis":[],"t":"F"},{"f":"lb","id":"vebt","k":"veb","bases":[[130,640,"start",[1,0]],[50,710,"start",[0,1]]],"need":"veb","vis":[],"t":"F","x":130,"y":640,"anc":"start"},{"f":"lb","id":"vcbt","k":"vcb","bases":[[890,640,"end",[-1,0]]],"need":"vcb","vis":[],"t":"F","x":890,"y":640,"anc":"end"},{"f":"lb","id":"vbet","k":"vbe","bases":[[560,640,"start",[1,0]]],"need":"vbe","vis":[],"t":"F","x":560,"y":640,"anc":"start"},{"f":"lb","id":"vcet","k":"vce","bases":[[890,640,"end",[-1,0]]],"need":"vce","vis":[],"t":"F","x":890,"y":640,"anc":"end"},{"f":"ln","id":"gs","pts":[[510,760],[510,790]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[80,760],[80,790]]}},"vis":[],"t":"F"},{"f":"ln","id":"g0","pts":[[470,790],[550,790]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[40,790],[120,790]]}},"vis":[],"t":"F"},{"f":"ln","id":"g1","pts":[[484,802],[536,802]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[54,802],[106,802]]}},"vis":[],"t":"F"},{"f":"ln","id":"g2","pts":[[498,814],[522,814]],"w":3,"sel":"gnd","var":{"base":{},"emitter":{"pts":[[68,814],[92,814]]}},"vis":[],"t":"F"},{"f":"lb","id":"int","k":"in","bases":[[80,870,"middle",[0,1]]],"vbases":{"base":[[80,870,"middle",[0,1]]],"emitter":[[510,870,"middle",[0,1]]]},"need":"in","sel":"gnd","var":{"base":{"x":80,"y":870,"anc":"middle"},"emitter":{"x":510,"y":870,"anc":"middle"}},"vis":[],"t":"F","x":80,"y":870,"anc":"middle"},{"f":"lb","id":"outt","k":"out","bases":[[940,870,"middle",[0,1]]],"need":"out","vis":[],"t":"F","x":940,"y":870,"anc":"middle"},{"f":"c","id":"ca0","cx":290,"cy":330,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca1","cx":330,"cy":432,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca2","cx":380,"cy":330,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca3","cx":410,"cy":432,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"ca4","cx":290,"cy":432,"r":10,"fill":"k","mv":[["elm",370,0]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"c","id":"cb","cx":335,"cy":330,"r":10,"fill":"k","mv":[["elm",160,110]],"need":"el","sel":"ty","var":{"npn":{"fill":"k"},"pnp":{"fill":"w"}},"dflt":"npn","vis":[],"t":"F"},{"f":"ar","id":"ela","x0":300,"y0":270,"x1":700,"y1":270,"w":3,"o":["elm"],"need":"el","col":"#868e96","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[500,236,"middle",[0,-1]]],"need":"el","vis":[],"t":"F","x":500,"y":236,"anc":"middle"},{"f":"ar","id":"aie","x0":220,"y0":380,"x1":150,"y1":380,"w":4,"o":["ied"],"need":"ie","sel":"ty","var":{"npn":{},"pnp":{"x0":150,"y0":380,"x1":220,"y1":380}},"dflt":"npn","col":"#1971c2","vis":[],"t":"F"},{"f":"ar","id":"aic","x0":880,"y0":380,"x1":810,"y1":380,"w":4,"o":["icd"],"need":"ic","sel":"ty","var":{"npn":{},"pnp":{"x0":810,"y0":380,"x1":880,"y1":380}},"dflt":"npn","col":"#1971c2","vis":[],"t":"F"},{"f":"ar","id":"aib","x0":510,"y0":515,"x1":510,"y1":475,"w":4,"o":["ibd"],"need":"ib","sel":"ty","var":{"npn":{},"pnp":{"x0":510,"y0":475,"x1":510,"y1":515}},"dflt":"npn","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iet","k":"ie","bases":[[246,340,"end",[-1,-1]],[246,424,"end",[-1,1]]],"o":["ied"],"need":"ie","vis":[],"t":"F","x":246,"y":340,"anc":"end"},{"f":"lb","id":"ict","k":"ic","bases":[[774,340,"start",[1,-1]],[774,424,"start",[1,1]]],"o":["icd"],"need":"ic","vis":[],"t":"F","x":774,"y":340,"anc":"start"},{"f":"lb","id":"ibt","k":"ib","bases":[[534,500,"start",[1,0]],[486,500,"end",[-1,0]]],"o":["ibd"],"need":"ib","vis":[],"t":"F","x":534,"y":500,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU63s6trc(d, p, L){ tbFig_Draw(d, p, L, U63S6K.trc); }
// ---- 63-7 2段のオペアンプ の図（※ textbook/gen/make_section.py が textbook/gen/data/u63_s7.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U63S7K = {
  op: {"vars":[],"items":[{"f":"ln","id":"a2","pts":[[200,320],[100,320],[100,466]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"bvp","pts":[[70,472],[130,472]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"bvm","pts":[[85,488],[115,488]],"w":7,"vis":[],"t":"F"},{"f":"ln","id":"a3","pts":[[100,494],[100,630]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"gas","pts":[[100,630],[100,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"ga0","pts":[[64,660],[136,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"ga1","pts":[[76,670],[124,670]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"ga2","pts":[[88,680],[112,680]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"vint","k":"vin","bases":[[54,480,"end",[-1,0]]],"need":"vin","vis":[],"t":"F","x":54,"y":480,"anc":"end"},{"f":"ln","id":"ri1","pts":[[200,302],[320,302],[320,338],[200,338]],"w":3,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"ln","id":"wa1","pts":[[320,320],[440,320]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"tri1","pts":[[440,260],[440,540],[680,400]],"w":4,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"tx","id":"inf1","x":580,"y":400,"s":"∞","anc":"middle","vis":[],"t":"F"},{"f":"tx","id":"sm1","x":454,"y":360.73,"s":"－","anc":"start","vis":[],"t":"F","fb":[0,-52],"fo":[0,1.05],"fcl":[0,999999672],"fcf":[67,-0.42,"hi"],"_fd":[0,32.73]},{"f":"tx","id":"sp1","x":454,"y":439.27,"s":"＋","anc":"start","vis":[],"t":"F","fb":[0,52],"fo":[0,-1.05],"fcl":[-1000000472,0],"fcf":[-67,0.42,"lo"],"_fd":[0,-32.73]},{"f":"ln","id":"pg1","pts":[[440,480],[380,480],[380,630]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"gp1s","pts":[[380,630],[380,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"gp10","pts":[[344,660],[416,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"gp11","pts":[[356,670],[404,670]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"gp12","pts":[[368,680],[392,680]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"fa1","pts":[[380,320],[380,180],[460,180]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"rf1","pts":[[460,162],[580,162],[580,198],[460,198]],"w":3,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"ln","id":"fb1","pts":[[580,180],[760,180],[760,400]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"fd1","cx":380,"cy":320,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"ln","id":"ot1","pts":[[680,400],[760,400]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"od1","cx":760,"cy":400,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"r1t","k":"r1","bases":[[260,280,"middle",[0,-1]],[260,366,"middle",[0,1]]],"need":"r1","vis":[],"t":"F","x":244,"y":250,"anc":"middle"},{"f":"lb","id":"r2t","k":"r2","bases":[[520,140,"middle",[0,-1]],[520,226,"middle",[0,1]]],"need":"r2","vis":[],"t":"F","x":520,"y":110,"anc":"middle"},{"f":"ln","id":"mid","pts":[[760,400],[760,320],[820,320]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"v1t","k":"v1","bases":[[780,440,"start",[1,1]],[740,440,"end",[-1,1]]],"o":["v1d"],"need":"v1","vis":[],"t":"F","x":780,"y":440,"anc":"start"},{"f":"ln","id":"ri2","pts":[[820,302],[940,302],[940,338],[820,338]],"w":3,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"ln","id":"wa2","pts":[[940,320],[1060,320]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"tri2","pts":[[1060,260],[1060,540],[1300,400]],"w":4,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"tx","id":"inf2","x":1200,"y":400,"s":"∞","anc":"middle","vis":[],"t":"F"},{"f":"tx","id":"sm2","x":1074,"y":360.73,"s":"－","anc":"start","vis":[],"t":"F","fb":[0,-52],"fo":[0,1.05],"fcl":[0,999999672],"fcf":[67,-0.42,"hi"],"_fd":[0,32.73]},{"f":"tx","id":"sp2","x":1074,"y":439.27,"s":"＋","anc":"start","vis":[],"t":"F","fb":[0,52],"fo":[0,-1.05],"fcl":[-1000000472,0],"fcf":[-67,0.42,"lo"],"_fd":[0,-32.73]},{"f":"ln","id":"pg2","pts":[[1060,480],[1000,480],[1000,630]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"gp2s","pts":[[1000,630],[1000,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"gp20","pts":[[964,660],[1036,660]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"gp21","pts":[[976,670],[1024,670]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"gp22","pts":[[988,680],[1012,680]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"fa2","pts":[[1000,320],[1000,180],[1080,180]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"rf2","pts":[[1080,162],[1200,162],[1200,198],[1080,198]],"w":3,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"ln","id":"fb2","pts":[[1200,180],[1380,180],[1380,400]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"fd2","cx":1000,"cy":320,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"ln","id":"ot2","pts":[[1300,400],[1380,400]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"od2","cx":1380,"cy":400,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"r3t","k":"r3","bases":[[880,280,"middle",[0,-1]],[880,366,"middle",[0,1]]],"need":"r3","vis":[],"t":"F","x":880,"y":116,"anc":"middle"},{"f":"lb","id":"r4t","k":"r4","bases":[[1140,140,"middle",[0,-1]],[1140,226,"middle",[0,1]]],"need":"r4","vis":[],"t":"F","x":1140,"y":110,"anc":"middle"},{"f":"ln","id":"out","pts":[[1380,400],[1460,400]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"dto","cx":1460,"cy":400,"r":6,"fill":"k","vis":[],"t":"F"},{"f":"ln","id":"vog","pts":[[1460,630],[1460,660]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog0","pts":[[1424,660],[1496,660]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog1","pts":[[1436,670],[1484,670]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ln","id":"vog2","pts":[[1448,680],[1472,680]],"w":3,"need":"vout","vis":[],"t":"F"},{"f":"ar","id":"voa","x0":1460,"y0":616,"x1":1460,"y1":420,"w":3,"need":"vout","vis":[],"t":"F"},{"f":"lb","id":"voutt","k":"vout","bases":[[1480,540,"start",[1,0]],[1440,540,"end",[-1,0]]],"need":"vout","vis":[],"t":"F","x":1440,"y":540,"anc":"end"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU63s7op(d, p, L){ tbFig_Draw(d, p, L, U63S7K.op); }
// ---- 63-8 文の正誤（電子理論） の図（※ textbook/gen/make_section.py が textbook/gen/data/u63_s8.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U63S8K = {
  rt: {"vars":[],"items":[{"f":"ar","id":"gx","x0":260,"y0":600,"x1":860,"y1":600,"vis":[],"t":"F"},{"f":"ar","id":"gy","x0":260,"y0":600,"x1":260,"y1":180,"vis":[],"t":"F"},{"f":"tx","id":"go","x":246,"y":626,"s":"0","anc":"end","vis":[],"t":"F"},{"f":"lb","id":"axt","k":"ax","bases":[[870,600,"start",[1,0]],[820,640,"end",[0,1]]],"need":"ax","vis":[],"t":"F","x":820,"y":640,"anc":"end"},{"f":"lb","id":"ayt","k":"ay","bases":[[260,150,"middle",[0,-1]],[276,170,"start",[1,-1]]],"need":"ay","vis":[],"t":"F","x":276,"y":170,"anc":"start"},{"f":"ln","id":"g1","pts":[[300,450],[348,436],[396,422],[444,408],[492,394],[540,380],[588,366],[636,352],[684,338],[732,324],[780,310]],"w":5,"need":"g1","col":"#c92a2a","vis":[],"t":"F","tt":"g1d"},{"f":"lb","id":"g1t","k":"g1","bases":[[796,310,"start",[1,0]],[780,276,"middle",[0,-1]]],"o":["g1d"],"need":"g1","vis":[],"t":"F","x":796,"y":310,"anc":"start"},{"f":"ln","id":"g2","pts":[[300,240],[324,284.57],[348,322.94],[372,355.96],[396,384.38],[420,408.84],[444,429.9],[468,448.02],[492,463.62],[516,477.04],[540,488.6],[564,498.54],[588,507.1],[612,514.47],[636,520.81],[660,526.27],[684,530.97],[708,535.01],[732,538.49],[756,541.49],[780,544.07]],"w":5,"need":"g2","col":"#1971c2","vis":[],"t":"F","tt":"g2d"},{"f":"lb","id":"g2t","k":"g2","bases":[[796,544.07,"start",[1,0]],[780,578.07,"middle",[0,1]]],"o":["g2d"],"need":"g2","vis":[],"t":"F","x":796,"y":544.07,"anc":"start"},{"f":"ar","id":"upa","x0":360,"y0":680,"x1":760,"y1":680,"w":3,"o":["upd"],"need":"up","col":"#e67700","vis":[],"t":"F"},{"f":"lb","id":"upt","k":"up","bases":[[560,716,"middle",[0,1]]],"o":["upd"],"need":"up","vis":[],"t":"F","x":560,"y":716,"anc":"middle"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU63s8rt(d, p, L){ tbFig_Draw(d, p, L, U63S8K.rt); }
var KINDS = {u63s1pl: tbU63s1pl, u63s2pl: tbU63s2pl, u63s3bf: tbU63s3bf, u63s4hl: tbU63s4hl, u63s5pn: tbU63s5pn, u63s6trc: tbU63s6trc, u63s7op: tbU63s7op, u63s8rt: tbU63s8rt};
// 電流の点の通り道（＋極から出る向き）。点の間隔＝base / I（I＝その道の電流の比）
var FLOWK = {
  // 63-1 の図は電流が流れないので載せない,
  // 63-2 の図は電流が流れないので載せない,
  // 63-3 の図は電流が流れないので載せない,
  // 63-4 の図は電流が流れないので載せない,
  // 63-5 の図は電流が流れないので載せない,
  // 63-6 の図は電流が流れないので載せない,
  // 63-7 の図は電流が流れないので載せない,
  // 63-8 の図は電流が流れないので載せない
};

// 63-1 平行な極板の電界から力 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u63_s1.py から作った。手で直さない（データを直して作り直す）。）
function tbU63s1_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU63s1_ratio(a){ var g = a.reduce(function(x, y){ return tbU63s1_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU63s1_par(a, b){ return a * b / (a + b); }
function tbU63s1_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU63s1_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU63s1_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU63s1_Qfrc(r){
  var gcd = tbU63s1_gcd, ratio = tbU63s1_ratio, par = tbU63s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var q = pick(r, [1,2,3,4,5,6,8,10]);
    var V = pick(r, [10,20,30,40,50,60,80,100,120,150,200,300,400,500]);
    var d = pick(r, [1,2,4,5,8,10,20]);
    var E = (V * 1000 / d);
    if (!(nice(q * V / d) && q * V / d >= 0.5 && q * V / d <= 500)) continue;
    var ok = (q * V / d);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s1_three4(ok, [{x: (q * V / 1000), why: "電界を出さず、電圧に電荷をかけた（電界が抜けた）", w: 0, cut: 1}, {x: (V * 1000 / d), why: "電界で止めた（電荷をかけていない）", w: 1, cut: 1}, {x: (q * V / d / 1000), why: "mm を m に直さずに割った", w: 2, cut: 0}, {x: (q * V * d / 1000000), why: "電界を、電圧に間隔をかけて出した", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "N", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s1frc", text: "図のように、間隔 $" + fmt(d) + "\\,\\mathrm{mm}$ の平行な極板に $" + qv(V, "V") + "$ を加え、$" + fmt(q) + "\\,\\mathrm{mC}$ の電荷を置きました。電荷に働く力は何 N ですか。", fig: {kind: "u63s1pl", L: tbU63s1_fig({"src":"{V}","lp":"－","rp":"＋","el":"e"}, [["src", "{V}=" + qf(V, "V")], ["d", "{d}=" + fmt(d) + " mm"], ["el", "{q}"], ["f", "{F}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$E = \\dfrac{" + fmt(V) + "}{" + fmt(d) + " \\times 10^{-3}} = " + fmt(E) + "\\,\\mathrm{V/m}$", "$F = qE = " + fmt(q) + " \\times 10^{-3} \\times " + fmt(E) + " = " + qv(ok, "N") + "$"], chk: {form: "u63s1frc", p: {q: q, V: V, d: d}}};
  }
  throw new Error("u63s1frc：条件に合う数字が見つからない");
}
function tbU63s1_Qvin(r){
  var gcd = tbU63s1_gcd, ratio = tbU63s1_ratio, par = tbU63s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var q = pick(r, [1,2,3,4,5,6,8,10]);
    var V = pick(r, [10,20,30,40,50,60,80,100,120,150,200,300,400,500]);
    var d = pick(r, [1,2,4,5,8,10,20]);
    var Fv = (q * V / d);
    var E = (V * 1000 / d);
    if (!(nice(Fv) && Fv >= 0.5 && Fv <= 500)) continue;
    var ok = (V);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s1_three4(ok, [{x: (1000 * Fv / q), why: "電界で止めた（間隔をかけていない）", w: 0, cut: 1}, {x: (Fv * d), why: "電荷で割っていない（力から電界に直していない）", w: 1, cut: 1}, {x: (Fv * d / q / 1000), why: "mm を m に直したが、mC を C に直していない", w: 2, cut: 0}, {x: (Fv * q / d), why: "割る所をかけた（電界を力 × 電荷とした）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s1vin", text: "図のように、間隔 $" + fmt(d) + "\\,\\mathrm{mm}$ の平行な極板に電圧を加え、$" + fmt(q) + "\\,\\mathrm{mC}$ の電荷を置いたところ、電荷に $" + qv(Fv, "N") + "$ の力が働きました。加えた電圧は何 V ですか。", fig: {kind: "u63s1pl", L: tbU63s1_fig({"src":"{V}","lp":"－","rp":"＋","el":"e"}, [["src", "{V}=?"], ["d", "{d}=" + fmt(d) + " mm"], ["el", "{q}"], ["f", "{F}=" + qf(Fv, "N")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$E = \\dfrac{F}{q} = \\dfrac{" + fmt(Fv) + "}{" + fmt(q) + " \\times 10^{-3}} = " + fmt(E) + "\\,\\mathrm{V/m}$", "$V = Ed = " + fmt(E) + " \\times " + fmt(d) + " \\times 10^{-3} = " + qv(ok, "V") + "$"], chk: {form: "u63s1vin", p: {q: q, V: V, d: d}}};
  }
  throw new Error("u63s1vin：条件に合う数字が見つからない");
}
function tbU63s1_Qdbl(r){
  var gcd = tbU63s1_gcd, ratio = tbU63s1_ratio, par = tbU63s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var j = pick(r, [1,2,3,4]);
    var k = pick(r, [2,3,4]);
    if (!(j != k && nice(j / k))) continue;
    var ok = (j / k);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s1_three4(ok, [{x: (j), why: "間隔の変化が抜けた（電圧の倍だけ）", w: 0, cut: 1}, {x: (1 / k), why: "電圧の変化が抜けた（間隔の倍だけ）", w: 1, cut: 1}, {x: (j * k), why: "間隔をかけた（電界は間隔で割る）", w: 2, cut: 0}, {x: (k / j), why: "比を逆にした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "X", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s1dbl", text: "図のように、平行な極板の間に電子を置きました。電圧を $" + fmt(j) + "$ 倍、極板の間隔を $" + fmt(k) + "$ 倍にすると、電子に働く力は何倍になりますか。", fig: {kind: "u63s1pl", L: tbU63s1_fig({"src":"{V}","lp":"－","rp":"＋","el":"e"}, [["d", "{d}"], ["f", "{F}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$F = eE = \\dfrac{eV}{d}$", "$\\dfrac{" + fmt(j) + "}{" + fmt(k) + "} = " + qv(ok, "X") + "$"], chk: {form: "u63s1dbl", p: {j: j, k: k}}};
  }
  throw new Error("u63s1dbl：条件に合う数字が見つからない");
}
// 63-2 エネルギーの比から速さ の練習（※ textbook/gen/make_section.py が textbook/gen/data/u63_s2.py から作った。手で直さない（データを直して作り直す）。）
function tbU63s2_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU63s2_ratio(a){ var g = a.reduce(function(x, y){ return tbU63s2_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU63s2_par(a, b){ return a * b / (a + b); }
function tbU63s2_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU63s2_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU63s2_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU63s2_Qrto(r){
  var gcd = tbU63s2_gcd, ratio = tbU63s2_ratio, par = tbU63s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var v1 = pick(r, [2,3,4,6,8,9,10,12,16,18,20,24]);
    var W1 = pick(r, [25,50,100,200,400,900]);
    var k = pick(r, [4,9,16,0.25]);
    var W2 = (W1 * k);
    if (!(nice(W2) && W2 >= 25 && nice(v1 * Math.sqrt(k)) && nice(v1 / Math.sqrt(k)) && v1 * Math.sqrt(k) <= 100)) continue;
    var ok = (v1 * Math.sqrt(k));
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s2_three4(ok, [{x: (v1), why: "速さの比をかけていない（エネルギーが変わっても同じとした）", w: 0, cut: 1}, {x: (Math.sqrt(k)), why: "速さの比で止めた（初めの速さをかけていない）", w: 1, cut: 1}, {x: (v1 * k), why: "√ をとらず、エネルギーの比をそのままかけた", w: 2, cut: 0}, {x: (v1 / Math.sqrt(k)), why: "比を逆にした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s2rto", text: "真空中で、運動エネルギーが $" + fmt(W1) + "\\,\\mathrm{eV}$ の電子の速さが $" + fmt(v1) + " \\times 10^{6}\\,\\mathrm{m/s}$ でした。運動エネルギーが $" + fmt(W2) + "\\,\\mathrm{eV}$ の時の速さを $\\square \\times 10^{6}\\,\\mathrm{m/s}$ と書くと、$\\square$ はいくつですか。", fig: {kind: "u63s2pl", L: tbU63s2_fig({"src":"{V}","lp":"－","rp":"＋","el":"e","go":1}, [["v", "{v}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["速さはエネルギーの √ に比例　$\\sqrt{\\dfrac{" + fmt(W2) + "}{" + fmt(W1) + "}}$ 倍", "$v_2 = " + fmt(v1) + " \\times \\sqrt{\\dfrac{" + fmt(W2) + "}{" + fmt(W1) + "}} = " + fmt(ok) + " \\times 10^{6}\\,\\mathrm{m/s}$"], chk: {form: "u63s2rto", p: {v1: v1, W1: W1, k: k}}};
  }
  throw new Error("u63s2rto：条件に合う数字が見つからない");
}
function tbU63s2_Qkev(r){
  var gcd = tbU63s2_gcd, ratio = tbU63s2_ratio, par = tbU63s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var W1 = pick(r, [25,50,100,200,400]);
    var n = pick(r, [2,3,4,0.5]);
    if (!(nice(W1 * n * n) && nice(W1 / n / n) && W1 * n * n != n * n)) continue;
    var ok = (W1 * n * n);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s2_three4(ok, [{x: (n * n), why: "エネルギーの倍で止めた（初めのエネルギーをかけていない）", w: 0, cut: 1}, {x: (W1), why: "倍をかけていない（エネルギーは変わらないとした）", w: 1, cut: 1}, {x: (W1 * n), why: "速さと同じ倍にした（2乗が抜けた）", w: 2, cut: 0}, {x: (W1 / n / n), why: "2乗で割った（逆）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s2kev", text: "真空中で、運動エネルギーが $" + fmt(W1) + "\\,\\mathrm{eV}$ の電子の速さを $" + fmt(n) + "$ 倍にしたいです。運動エネルギーを何 eV にすればよいですか。", fig: {kind: "u63s2pl", L: tbU63s2_fig({"src":"{V}","lp":"－","rp":"＋","el":"e","go":1}, [["v", "{v}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["エネルギーは速さの2乗に比例（$\\dfrac{1}{2}mv^2$）", "$W_2 = " + fmt(W1) + " \\times " + fmt(n) + "^2 = " + fmt(ok) + "\\,\\mathrm{eV}$"], chk: {form: "u63s2kev", p: {W1: W1, n: n}}};
  }
  throw new Error("u63s2kev：条件に合う数字が見つからない");
}
function tbU63s2_Qvlt(r){
  var gcd = tbU63s2_gcd, ratio = tbU63s2_ratio, par = tbU63s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [4,9,16,25,0.25]);
    if (!(nice(1 / Math.sqrt(k)))) continue;
    var ok = (Math.sqrt(k));
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s2_three4(ok, [{x: (k), why: "エネルギーの倍で止めた（速さに直していない）", w: 0, cut: 1}, {x: (1), why: "電圧の倍を入れていない（速さは変わらないとした）", w: 1, cut: 1}, {x: (k * k), why: "2乗した（エネルギーと速さが逆）", w: 2, cut: 0}, {x: (1 / Math.sqrt(k)), why: "比を逆にした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "X", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s2vlt", text: "初め止まっていた電子を電圧 $V$ で加速しました。加える電圧を $" + fmt(k) + "$ 倍にすると、電子の速さは何倍になりますか。", fig: {kind: "u63s2pl", L: tbU63s2_fig({"src":"{V}","lp":"－","rp":"＋","el":"e","go":1}, [["src", "{V}"], ["v", "{v}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["電子が受け取るエネルギー $eV$ も $" + fmt(k) + "$ 倍", "$v = \\sqrt{\\dfrac{2eV}{m}}$ なので $\\sqrt{" + fmt(k) + "} = " + qv(ok, "X") + "$"], chk: {form: "u63s2vlt", p: {k: k}}};
  }
  throw new Error("u63s2vlt：条件に合う数字が見つからない");
}
// 63-3 円運動から角速度 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u63_s3.py から作った。手で直さない（データを直して作り直す）。）
function tbU63s3_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU63s3_ratio(a){ var g = a.reduce(function(x, y){ return tbU63s3_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU63s3_par(a, b){ return a * b / (a + b); }
function tbU63s3_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU63s3_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU63s3_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU63s3_Qomg(r){
  var gcd = tbU63s3_gcd, ratio = tbU63s3_ratio, par = tbU63s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var m = pick(r, [1,2,3,4,5,6,8,10]);
    var q = pick(r, [1,2,3,4,5]);
    var B = pick(r, [1,2,3,4,5,6]);
    var v = pick(r, [2,3,4,5,6]);
    var R0 = (m * v / (q * B));
    if (!(nice(R0) && nice(q * B / m) && nice(m / (q * B)) && q * B / m != 1)) continue;
    var ok = (q * B / m);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s3_three4(ok, [{x: (R0), why: "半径で止めた", w: 0, cut: 1}, {x: (v), why: "半径で割っていない（速さのまま）", w: 1, cut: 1}, {x: (m / (q * B)), why: "逆数にした（半径を速さで割った）", w: 2, cut: 0}, {x: (v * R0), why: "速さと半径をかけた", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s3omg", text: "図のように、質量 $" + fmt(m) + "\\,\\mathrm{kg}$、電荷の大きさ $" + fmt(q) + "\\,\\mathrm{C}$ の電荷が、磁束密度 $" + fmt(B) + "\\,\\mathrm{T}$ の一様な磁界に垂直に、速さ $" + fmt(v) + "\\,\\mathrm{m/s}$ で入り、円運動をしました。角速度は何 rad/s ですか。", fig: {kind: "u63s3bf", L: tbU63s3_fig({"b":"{B}","bs":"front","el":"e","v":"{v}","va":"right","path":"circle","pa":"ccw","o":"","rr":"{r}"}, [["el", "{q}=" + fmt(q) + " C"], ["b", "{B}=" + fmt(B) + " T"], ["v", "{v}=" + fmt(v) + " m/s"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$r = \\dfrac{mv}{qB} = \\dfrac{" + fmt(m) + " \\times " + fmt(v) + "}{" + fmt(q) + " \\times " + fmt(B) + "} = " + fmt(R0) + "\\,\\mathrm{m}$", "$T = \\dfrac{2\\pi r}{v}$、$\\omega = \\dfrac{2\\pi}{T} = \\dfrac{v}{r} = \\dfrac{" + fmt(v) + "}{" + fmt(R0) + "} = " + fmt(ok) + "\\,\\mathrm{rad/s}$"], chk: {form: "u63s3omg", p: {m: m, q: q, B: B, v: v}}};
  }
  throw new Error("u63s3omg：条件に合う数字が見つからない");
}
function tbU63s3_Qbin(r){
  var gcd = tbU63s3_gcd, ratio = tbU63s3_ratio, par = tbU63s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var m = pick(r, [1,2,3,4,5,6,8,10]);
    var q = pick(r, [1,2,3,4,5]);
    var om = pick(r, [2,3,4,5,6,8,10,12]);
    if (!(nice(m * om / q) && nice(om / q) && m * om / q <= 100 && m != q && m != 1)) continue;
    var ok = (m * om / q);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s3_three4(ok, [{x: (m * om), why: "電荷で割っていない", w: 0, cut: 1}, {x: (om / q), why: "質量をかけていない", w: 1, cut: 1}, {x: (om * q / m), why: "分母と分子が逆", w: 2, cut: 0}, {x: (om), why: "角速度のまま", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "T", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s3bin", text: "質量 $" + fmt(m) + "\\,\\mathrm{kg}$、電荷の大きさ $" + fmt(q) + "\\,\\mathrm{C}$ の電荷を一様な磁界に垂直に入れると、角速度 $" + fmt(om) + "\\,\\mathrm{rad/s}$ の円運動をしました。磁束密度は何 T ですか。", fig: {kind: "u63s3bf", L: tbU63s3_fig({"b":"{B}","bs":"front","el":"e","v":"{v}","va":"right","path":"circle","pa":"ccw","o":"","rr":"{r}"}, [["el", "{q}=" + fmt(q) + " C"], ["b", "{B}=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$T = \\dfrac{2\\pi m}{qB}$、$\\omega = \\dfrac{2\\pi}{T} = \\dfrac{qB}{m}$", "$B = \\dfrac{m\\omega}{q} = \\dfrac{" + fmt(m) + " \\times " + fmt(om) + "}{" + fmt(q) + "} = " + qv(ok, "T") + "$"], chk: {form: "u63s3bin", p: {m: m, q: q, om: om}}};
  }
  throw new Error("u63s3bin：条件に合う数字が見つからない");
}
function tbU63s3_Qwdep(r){
  var gcd = tbU63s3_gcd, ratio = tbU63s3_ratio, par = tbU63s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [2,4,5,10]);
    var s = pick(r, [1,2,3]);
    var wt = (['速さ', '質量', '磁束密度'][s - 1]);
    var yk = (s == 1 ? '速さが大きいと半径も同じ割合で大きくなり、角速度は変わらない' : '質量は分母（比例と反比例を取り違えた）');
    var yi = (s == 1 ? '速さは約分されて消える（$\\omega = \\dfrac{v}{r}$ の $r$ も変わる）' : '磁束密度は分子（比例と反比例を取り違えた）');
    var ok = (s == 1 ? 1 : (s == 3 ? k : 1 / k));
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s3_three4(ok, [{x: (1), why: String(wt) + "は $\\omega = \\dfrac{qB}{m}$ に入っている（変わらないとした）", w: 0, cut: 1}, {x: (k), why: String(yk), w: 1, cut: 1}, {x: (1 / k), why: String(yi), w: 2, cut: 1}, {x: (k * k), why: "2乗した。$\\omega$ は1乗に比例・反比例する", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "X", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s3wdep", text: "磁界に垂直に入った電子が、円運動をしています。ほかは変えずに" + String(wt) + "だけを $" + fmt(k) + "$ 倍にすると、角速度は何倍になりますか。", fig: {kind: "u63s3bf", L: tbU63s3_fig({"b":"{B}","bs":"front","el":"e","v":"{v}","va":"right","path":"circle","pa":"ccw","o":"","rr":"{r}"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\omega = \\dfrac{2\\pi}{T} = \\dfrac{eB}{m}$（速さは入っていない）", String(wt) + "を $" + fmt(k) + "$ 倍にすると $" + qv(ok, "X") + "$"], chk: {form: "u63s3wdep", p: {k: k, s: s}}};
  }
  throw new Error("u63s3wdep：条件に合う数字が見つからない");
}
// 63-4 キャリアに働く力（ホール効果） の練習（※ textbook/gen/make_section.py が textbook/gen/data/u63_s4.py から作った。手で直さない（データを直して作り直す）。）
function tbU63s4_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU63s4_ratio(a){ var g = a.reduce(function(x, y){ return tbU63s4_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU63s4_par(a, b){ return a * b / (a + b); }
function tbU63s4_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU63s4_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU63s4_Qsid(r){
  var gcd = tbU63s4_gcd, ratio = tbU63s4_ratio, par = tbU63s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var c = pick(r, [1,2]);
    var k = pick(r, [1,2]);
    var nm = (['p形', 'n形'][c - 1]);
    var ca = (['正孔', '自由電子'][c - 1]);
    var cr = (['hole', 'elec'][c - 1]);
    var bb = (['front', 'back'][k - 1]);
    var bw = (['手前向き（・）', '奥向き（×）'][k - 1]);
    var sdn = (k == 1 ? 'down' : 'up');
    var a0 = (k == 1 ? '電極②（下）の側' : '電極①（上）の側');
    var a1 = (k == 1 ? '電極①（上）の側' : '電極②（下）の側');
    var y1 = (c == 1 ? '左手の法則で、親指の向きを逆に読んだ' : '自由電子は電流と逆に動くが、負の電荷なので、力の向きは正孔と同じ');
    var _c = choices(r, [{t: String(a0), v: String(a0)}, {t: String(a1), v: String(a1), why: String(y1)}, {t: "どちらにも寄らない", v: "no", why: "磁界と垂直に動く電荷には、ローレンツ力が働く"}, {t: "紙面の手前か奥", v: "fr", why: "力は電流にも磁界にも垂直。紙面の上で上か下"}]);
    return {form: "u63s4sid", text: "図のように、" + String(nm) + "半導体の板に右向きの電流を流し、紙面の" + String(bw) + "の磁界を加えました。多数キャリアの" + String(ca) + "が寄るのは、どちらの電極の側ですか。", fig: {kind: "u63s4hl", L: tbU63s4_fig({"i":"{I}","b":"{B}","bs":"front","car":"hole","side":"down","e1":"①","e2":"②","sb":"p形","v":"{v}","f":"{F}"}, [["sb", String(nm)], ["car", String(cr)], ["bs", String(bb)], ["side", String(sdn)], ["v", null], ["f", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["左手の法則：中指＝電流（右）・人差し指＝磁界・親指＝力", String(ca) + "は" + String(a0) + "に寄る（正孔も自由電子も同じ側）"], chk: {form: "u63s4sid", p: {c: c, k: k}}};
  }
  throw new Error("u63s4sid：条件に合う数字が見つからない");
}
function tbU63s4_Qsgn(r){
  var gcd = tbU63s4_gcd, ratio = tbU63s4_ratio, par = tbU63s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var c = pick(r, [1,2]);
    var k = pick(r, [1,2]);
    var nm = (['p形', 'n形'][c - 1]);
    var cr = (['hole', 'elec'][c - 1]);
    var bb = (['front', 'back'][k - 1]);
    var bw = (['手前向き（・）', '奥向き（×）'][k - 1]);
    var sdn = (k == 1 ? 'down' : 'up');
    var sd = (k == 1 ? 2 : 1);
    var ps = ((c == 1) == (k == 1) ? 2 : 1);
    var a0 = ('電極' + ['①', '②'][((c == 1) == (k == 1) ? 2 : 1) - 1] + 'が正（電位が高い）');
    var a1 = ('電極' + ['②', '①'][((c == 1) == (k == 1) ? 2 : 1) - 1] + 'が正（電位が高い）');
    var y1 = (c == 1 ? '正孔が寄った側に正の電荷がたまる' : '自由電子が寄った側は負になる。正になるのは反対の電極');
    var _c = choices(r, [{t: String(a0), v: String(a0)}, {t: String(a1), v: String(a1), why: String(y1)}, {t: "①と②は同じ電位", v: "eq", why: "キャリアが片側に寄るので、電位の差ができる"}, {t: "p形と n形のどちらでも同じ電極が正", v: "same", why: "たまる電荷の符号がキャリアで逆"}]);
    return {form: "u63s4sgn", text: "図のように、" + String(nm) + "半導体の板に右向きの電流を流し、紙面の" + String(bw) + "の磁界を加えました。電極①と②のどちらが正（電位が高い）になりますか。", fig: {kind: "u63s4hl", L: tbU63s4_fig({"i":"{I}","b":"{B}","bs":"front","car":"hole","side":"down","e1":"①","e2":"②","sb":"p形","v":"{v}","f":"{F}"}, [["sb", String(nm)], ["car", String(cr)], ["bs", String(bb)], ["side", String(sdn)], ["v", null], ["f", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["寄る側は" + String(nm) + "でも同じ。たまる電荷は多数キャリアと同じ符号", String(a0)], chk: {form: "u63s4sgn", p: {c: c, k: k}}};
  }
  throw new Error("u63s4sgn：条件に合う数字が見つからない");
}
function tbU63s4_Qpnd(r){
  var gcd = tbU63s4_gcd, ratio = tbU63s4_ratio, par = tbU63s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [1,2]);
    var bb = (['front', 'back'][k - 1]);
    var bw = (['手前向き（・）', '奥向き（×）'][k - 1]);
    var a0 = (k == 1 ? 'p形は②が正、n形は①が正' : 'p形は①が正、n形は②が正');
    var a1 = (k == 1 ? 'p形は①が正、n形は②が正' : 'p形は②が正、n形は①が正');
    var a2 = (k == 1 ? 'p形も n形も②が正' : 'p形も n形も①が正');
    var a3 = (k == 1 ? 'p形も n形も①が正' : 'p形も n形も②が正');
    var _c = choices(r, [{t: String(a0), v: String(a0)}, {t: String(a1), v: String(a1), why: "力の向き（左手の法則）を逆に読んだ"}, {t: String(a2), v: String(a2), why: "寄る側は同じだが、たまる電荷の符号は p形（正孔）と n形（自由電子）で逆"}, {t: String(a3), v: String(a3), why: "力の向きも、電荷の符号の違いも逆"}]);
    return {form: "u63s4pnd", text: "図の板が p形の時と n形の時で、同じ右向きの電流と、紙面の" + String(bw) + "の磁界を加えました。電極①と②のどちらが正になりますか。正しい組はどれですか。", fig: {kind: "u63s4hl", L: tbU63s4_fig({"i":"{I}","b":"{B}","bs":"front","car":"hole","side":"down","e1":"①","e2":"②","sb":"p形","v":"{v}","f":"{F}"}, [["sb", ""], ["bs", String(bb)], ["car", null], ["v", null], ["f", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["寄る側は p形も n形も同じ（左手の法則）", "たまる電荷の符号が逆なので、正になる電極は逆　" + String(a0)], chk: {form: "u63s4pnd", p: {k: k}}};
  }
  throw new Error("u63s4pnd：条件に合う数字が見つからない");
}
// 63-5 空乏層の幅から静電容量 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u63_s5.py から作った。手で直さない（データを直して作り直す）。）
function tbU63s5_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU63s5_ratio(a){ var g = a.reduce(function(x, y){ return tbU63s5_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU63s5_par(a, b){ return a * b / (a + b); }
function tbU63s5_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU63s5_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU63s5_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU63s5_Qcap(r){
  var gcd = tbU63s5_gcd, ratio = tbU63s5_ratio, par = tbU63s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [1,2,3,4]);
    var k = pick(r, [2,3,4,5]);
    if (!(a != k && nice(a / k) && nice(k / a))) continue;
    var ok = (a / k);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s5_three4(ok, [{x: (a), why: "幅の変化が抜けた（面積の倍だけ）", w: 0, cut: 1}, {x: (1 / k), why: "面積の変化が抜けた（幅の倍だけ）", w: 1, cut: 1}, {x: (a * k), why: "幅をかけた（幅は分母）", w: 2, cut: 0}, {x: (k / a), why: "比を逆にした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "X", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s5cap", text: "可変容量ダイオードの空乏層を、平行な極板のコンデンサと見ます。接合の面積を $" + fmt(a) + "$ 倍、空乏層の幅を $" + fmt(k) + "$ 倍にすると、静電容量は何倍になりますか。", fig: {kind: "u63s5pn", L: tbU63s5_fig({"p":"p形","n":"n形","dl":"空乏層","sym":1,"a":"A","k":"K","src":"{V}","pol":"rev"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$C = \\dfrac{\\varepsilon S}{d}$（面積に比例・幅に反比例）", "$\\dfrac{" + fmt(a) + "}{" + fmt(k) + "} = " + qv(ok, "X") + "$"], chk: {form: "u63s5cap", p: {a: a, k: k}}};
  }
  throw new Error("u63s5cap：条件に合う数字が見つからない");
}
function tbU63s5_Quod(r){
  var gcd = tbU63s5_gcd, ratio = tbU63s5_ratio, par = tbU63s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var s = pick(r, [1,2]);
    var c0 = (s == 1 ? '幅は広くなり、静電容量は小さくなる' : '幅は狭くなり、静電容量は大きくなる');
    var c1 = (s == 1 ? '幅は広くなり、静電容量は大きくなる' : '幅は狭くなり、静電容量は小さくなる');
    var y1 = ('静電容量は幅に反比例する（$C = \\dfrac{\\varepsilon S}{d}$）');
    var c2 = (s == 1 ? '幅は狭くなり、静電容量は大きくなる' : '幅は広くなり、静電容量は小さくなる');
    var y2 = (s == 1 ? '逆方向の電圧を大きくすると、空乏層は広がる' : '逆方向の電圧を小さくすると、空乏層は狭くなる');
    var c3 = (s == 1 ? '幅は狭くなり、静電容量は小さくなる' : '幅は広くなり、静電容量は大きくなる');
    var y3 = (s == 1 ? '幅の向きも容量の向きも逆' : '幅の向きも容量の向きも逆');
    var dw = (['大きく', '小さく'][s - 1]);
    var _c = choices(r, [{t: String(c0), v: "own"}, {t: String(c1), v: "w1", why: String(y1)}, {t: String(c2), v: "w2", why: String(y2)}, {t: String(c3), v: "w3", why: String(y3)}]);
    return {form: "u63s5uod", text: "可変容量ダイオードに加える逆方向の電圧を" + String(dw) + "しました。空乏層の幅と静電容量はどうなりますか。", fig: {kind: "u63s5pn", L: tbU63s5_fig({"p":"p形","n":"n形","dl":"空乏層","sym":1,"a":"A","k":"K","src":"{V}","pol":"rev"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["逆方向の電圧を大きくすると空乏層が広がる（41-4）", "$C = \\dfrac{\\varepsilon S}{d}$ なので、幅が広いほど小さい（17-1）"], chk: {form: "u63s5uod", p: {s: s}}};
  }
  throw new Error("u63s5uod：条件に合う数字が見つからない");
}
function tbU63s5_Qpfc(r){
  var gcd = tbU63s5_gcd, ratio = tbU63s5_ratio, par = tbU63s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var c1 = pick(r, [10,12,20,24,30,36,40,60,100]);
    var d1 = pick(r, [1,2,3,4]);
    var d2 = pick(r, [1,2,3,4,6,8]);
    if (!(d1 != d2 && nice(c1 * d1 / d2) && nice(c1 * d2 / d1) && nice(d1 / d2))) continue;
    var ok = (c1 * d1 / d2);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s5_three4(ok, [{x: (c1), why: "幅の変化が抜けた（容量は変わらないとした）", w: 0, cut: 1}, {x: (d1 / d2), why: "倍で止めた（初めの容量をかけていない）", w: 1, cut: 1}, {x: (c1 * d2 / d1), why: "幅に比例とした（幅は分母）", w: 2, cut: 0}, {x: (c1 * d1 * d1 / d2 / d2), why: "2乗した", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s5pfc", text: "可変容量ダイオードの空乏層の幅が $" + fmt(d1) + "\\,\\mu\\mathrm{m}$ の時、静電容量は $" + fmt(c1) + "\\,\\mathrm{pF}$ でした。逆方向の電圧を変えて幅を $" + fmt(d2) + "\\,\\mu\\mathrm{m}$ にすると、静電容量は何 pF ですか。", fig: {kind: "u63s5pn", L: tbU63s5_fig({"p":"p形","n":"n形","dl":"空乏層","sym":1,"a":"A","k":"K","src":"{V}","pol":"rev"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$C = \\dfrac{\\varepsilon S}{d}$ で、幅に反比例", "$C_2 = " + fmt(c1) + " \\times \\dfrac{" + fmt(d1) + "}{" + fmt(d2) + "} = " + fmt(ok) + "\\,\\mathrm{pF}$"], chk: {form: "u63s5pfc", p: {c1: c1, d1: d1, d2: d2}}};
  }
  throw new Error("u63s5pfc：条件に合う数字が見つからない");
}
// 63-6 ベース電流から各電流 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u63_s6.py から作った。手で直さない（データを直して作り直す）。）
function tbU63s6_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU63s6_ratio(a){ var g = a.reduce(function(x, y){ return tbU63s6_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU63s6_par(a, b){ return a * b / (a + b); }
function tbU63s6_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU63s6_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU63s6_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU63s6_Qiec(r){
  var gcd = tbU63s6_gcd, ratio = tbU63s6_ratio, par = tbU63s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var be = pick(r, [50,60,80,100,120,150,200]);
    var ib = pick(r, [5,10,20,25,30,40,50]);
    var IC = (be * ib / 1000);
    if (!(nice((be + 1) * ib / 1000) && nice(be * ib / 1000))) continue;
    var ok = ((be + 1) * ib / 1000);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s6_three4(ok, [{x: (be * ib / 1000), why: "コレクタ電流で止めた（ベース電流を足していない）", w: 0, cut: 1}, {x: (ib / 1000), why: "$\\beta$ をかけていない（ベース電流のまま）", w: 1, cut: 1}, {x: ((be - 1) * ib / 1000), why: "ベース電流を引いた。$I_E = I_C + I_B$", w: 2, cut: 0}, {x: ((be + 1) * ib), why: "μA を mA に直していない", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "mA", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s6iec", text: "図のエミッタ接地のトランジスタで、電流増幅率 $\\beta = " + fmt(be) + "$、ベース電流 $I_B = " + fmt(ib) + "\\,\\mu\\mathrm{A}$ です。エミッタ電流 $I_E$ は何 mA ですか。", fig: {kind: "u63s6trc", L: tbU63s6_fig({"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"emitter","pol1":"+b","pol2":"+c","vbe":"{V}_BE","vce":"{V}_CE","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"}, [["ib", "{I}_B=" + fmt(ib) + " μA"], ["ie", "{I}_E=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_C = \\beta I_B = " + fmt(be) + " \\times " + fmt(ib) + "\\,\\mu\\mathrm{A} = " + qv(IC, "mA") + "$", "$I_E = I_C + I_B = " + fmt(IC) + " + \\dfrac{" + fmt(ib) + "}{1000} = " + qv(ok, "mA") + "$"], chk: {form: "u63s6iec", p: {be: be, ib: ib}}};
  }
  throw new Error("u63s6iec：条件に合う数字が見つからない");
}
function tbU63s6_Qabt(r){
  var gcd = tbU63s6_gcd, ratio = tbU63s6_ratio, par = tbU63s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var al = pick(r, [0.95,0.96,0.98,0.99,0.975,0.995]);
    var ib = pick(r, [5,10,20,25,30,40,50]);
    var BT = (al / (1 - al));
    if (!(nice(BT) && Math.abs(BT - Math.round(BT)) < 1e-6 && nice(BT * ib / 1000) && nice(al * ib / 1000))) continue;
    var ok = (Math.round(BT) * ib / 1000);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s6_three4(ok, [{x: (ib / 1000), why: "$\\beta$ をかけていない（ベース電流のまま）", w: 0, cut: 1}, {x: (Math.round(BT) * ib / 1000 + ib / 1000), why: "エミッタ電流を出した（コレクタ電流を聞いている）", w: 1, cut: 0}, {x: (al * ib / 1000), why: "$\\alpha$ のまま、$\\beta$ に直していない", w: 2, cut: 1}, {x: (Math.round(BT) * ib), why: "μA を mA に直していない", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "mA", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s6abt", text: "ベース接地の電流増幅率が $\\alpha = " + fmt(al) + "$ のトランジスタを、図のようにエミッタ接地で使います。ベース電流が $" + fmt(ib) + "\\,\\mu\\mathrm{A}$ の時、コレクタ電流 $I_C$ は何 mA ですか。", fig: {kind: "u63s6trc", L: tbU63s6_fig({"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"emitter","pol1":"+b","pol2":"+c","vbe":"{V}_BE","vce":"{V}_CE","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"}, [["ib", "{I}_B=" + fmt(ib) + " μA"], ["ic", "{I}_C=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\beta = \\dfrac{\\alpha}{1 - \\alpha} = \\dfrac{" + fmt(al) + "}{1 - " + fmt(al) + "} = " + fmt(BT) + "$", "$I_C = \\beta I_B = " + fmt(BT) + " \\times " + fmt(ib) + "\\,\\mu\\mathrm{A} = " + qv(ok, "mA") + "$"], chk: {form: "u63s6abt", p: {al: al, ib: ib}}};
  }
  throw new Error("u63s6abt：条件に合う数字が見つからない");
}
function tbU63s6_Qibk(r){
  var gcd = tbU63s6_gcd, ratio = tbU63s6_ratio, par = tbU63s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var be = pick(r, [49,59,79,99,119,149,199]);
    var ie = pick(r, [1,2,3,4,5,6,8,10]);
    if (!(nice(ie / (be + 1)) && nice(ie * be / (be + 1)))) continue;
    var ok = (ie / (be + 1));
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s6_three4(ok, [{x: (ie), why: "エミッタ電流のまま", w: 0, cut: 1}, {x: (ie * be / (be + 1)), why: "コレクタ電流で止めた", w: 1, cut: 1}, {x: (ie / (be + 1) * 1000), why: "mA を μA に直した数のまま mA と書いた", w: 2, cut: 0}, {x: (ie / (be - 1)), why: "$I_E = I_C - I_B$ とした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "mA", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s6ibk", text: "図のエミッタ接地のトランジスタで、電流増幅率 $\\beta = " + fmt(be) + "$、エミッタ電流 $I_E = " + qv(ie, "mA") + "$ です。ベース電流 $I_B$ は何 mA ですか。", fig: {kind: "u63s6trc", L: tbU63s6_fig({"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"emitter","pol1":"+b","pol2":"+c","vbe":"{V}_BE","vce":"{V}_CE","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"}, [["ie", "{I}_E=" + qf(ie, "mA")], ["ib", "{I}_B=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_E = I_C + I_B = (\\beta + 1) I_B$", "$I_B = \\dfrac{" + fmt(ie) + "}{" + fmt(be) + " + 1} = " + qv(ok, "mA") + "$"], chk: {form: "u63s6ibk", p: {be: be, ie: ie}}};
  }
  throw new Error("u63s6ibk：条件に合う数字が見つからない");
}
// 63-7 2段のオペアンプ の練習（※ textbook/gen/make_section.py が textbook/gen/data/u63_s7.py から作った。手で直さない（データを直して作り直す）。）
function tbU63s7_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU63s7_ratio(a){ var g = a.reduce(function(x, y){ return tbU63s7_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU63s7_par(a, b){ return a * b / (a + b); }
function tbU63s7_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU63s7_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU63s7_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU63s7_Qout2(r){
  var gcd = tbU63s7_gcd, ratio = tbU63s7_ratio, par = tbU63s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var vi = pick(r, [0.1,0.2,0.3,0.5,1,2]);
    var R1 = pick(r, [1,2,4,5,10,20,25,30,40,50,60,90,100]);
    var R2 = pick(r, [1,2,4,5,10,20,25,30,40,50,60,90,100]);
    var R3 = pick(r, [1,2,4,5,10,20,25,30,40,50,60,90,100]);
    var R4 = pick(r, [1,2,4,5,10,20,25,30,40,50,60,90,100]);
    var A1 = (R2 / R1);
    var A2 = (R4 / R3);
    var V1 = (vi * R2 / R1);
    if (!(R2 > R1 && R4 > R3 && nice(R2 / R1) && nice(R4 / R3) && nice(vi * R2 / R1 * R4 / R3) && vi * R2 / R1 * R4 / R3 <= 15 && R2 / R1 != R4 / R3)) continue;
    var ok = (vi * R2 / R1 * R4 / R3);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s7_three4(ok, [{x: (vi * R2 / R1), why: "前の段の出力（の大きさ）で止めた", w: 0, cut: 1}, {x: (vi * R4 / R3), why: "後の段だけで計算した（前の段の増幅が抜けた）", w: 1, cut: 1}, {x: (vi * (R2 / R1 + R4 / R3)), why: "2つの増幅度を足した（かける）", w: 2, cut: 0}, {x: (vi * R1 / R2 * R3 / R4), why: "抵抗の比を逆にした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s7out2", text: "図のように、反転増幅回路を2段につなぎました。$V_{in} = " + qv(vi, "V") + "$、$R_1 = " + qv(R1, "kO") + "$、$R_2 = " + qv(R2, "kO") + "$、$R_3 = " + qv(R3, "kO") + "$、$R_4 = " + qv(R4, "kO") + "$ のとき、出力の電圧 $V_{out}$ は何 V ですか。オペアンプは理想オペアンプとします。", fig: {kind: "u63s7op", L: tbU63s7_fig({"vin":"{V}_in","r1":"{R}_1","r2":"{R}_2","r3":"{R}_3","r4":"{R}_4","v1":"{V}_1","vout":"{V}_out"}, [["vin", qf(vi, "V")], ["r1", qf(R1, "kO")], ["r2", qf(R2, "kO")], ["r3", qf(R3, "kO")], ["r4", qf(R4, "kO")], ["vout", "{V}_out"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$V_1 = -\\dfrac{" + fmt(R2) + "}{" + fmt(R1) + "} \\times " + fmt(vi) + " = -" + fmt(V1) + "\\,\\mathrm{V}$", "$V_{out} = -\\dfrac{" + fmt(R4) + "}{" + fmt(R3) + "} \\times (-" + fmt(V1) + ") = " + qv(ok, "V") + "$"], chk: {form: "u63s7out2", p: {vi: vi, R1: R1, R2: R2, R3: R3, R4: R4}}};
  }
  throw new Error("u63s7out2：条件に合う数字が見つからない");
}
function tbU63s7_Qgain2(r){
  var gcd = tbU63s7_gcd, ratio = tbU63s7_ratio, par = tbU63s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R1 = pick(r, [1,2,4,5,10,20,25,30,40,50,60,90,100]);
    var R2 = pick(r, [1,2,4,5,10,20,25,30,40,50,60,90,100]);
    var R3 = pick(r, [1,2,4,5,10,20,25,30,40,50,60,90,100]);
    var R4 = pick(r, [1,2,4,5,10,20,25,30,40,50,60,90,100]);
    var A1 = (R2 / R1);
    var A2 = (R4 / R3);
    if (!(R2 > R1 && R4 > R3 && nice(R2 / R1) && nice(R4 / R3) && R2 / R1 * R4 / R3 <= 200 && R2 / R1 != R4 / R3)) continue;
    var ok = (R2 / R1 * R4 / R3);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s7_three4(ok, [{x: (R2 / R1), why: "前の段の増幅度で止めた", w: 0, cut: 1}, {x: (R4 / R3), why: "後の段の増幅度だけ", w: 1, cut: 1}, {x: (R2 / R1 + R4 / R3), why: "2つの増幅度を足した（かける）", w: 2, cut: 0}, {x: (R1 / R2 * R3 / R4), why: "抵抗の比を逆にした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "X", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s7gain2", text: "図のように、反転増幅回路を2段につなぎました。$R_1 = " + qv(R1, "kO") + "$、$R_2 = " + qv(R2, "kO") + "$、$R_3 = " + qv(R3, "kO") + "$、$R_4 = " + qv(R4, "kO") + "$ のとき、全体の電圧増幅度 $\\dfrac{V_{out}}{V_{in}}$ はいくつですか。", fig: {kind: "u63s7op", L: tbU63s7_fig({"vin":"{V}_in","r1":"{R}_1","r2":"{R}_2","r3":"{R}_3","r4":"{R}_4","v1":"{V}_1","vout":"{V}_out"}, [["r1", qf(R1, "kO")], ["r2", qf(R2, "kO")], ["r3", qf(R3, "kO")], ["r4", qf(R4, "kO")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["前の段 $-\\dfrac{" + fmt(R2) + "}{" + fmt(R1) + "} = -" + fmt(A1) + "$、後の段 $-\\dfrac{" + fmt(R4) + "}{" + fmt(R3) + "} = -" + fmt(A2) + "$", "全体＝積 $(-" + fmt(A1) + ") \\times (-" + fmt(A2) + ") = " + qv(ok, "X") + "$"], chk: {form: "u63s7gain2", p: {R1: R1, R2: R2, R3: R3, R4: R4}}};
  }
  throw new Error("u63s7gain2：条件に合う数字が見つからない");
}
function tbU63s7_Qrin2(r){
  var gcd = tbU63s7_gcd, ratio = tbU63s7_ratio, par = tbU63s7_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var vi = pick(r, [0.1,0.2,0.3,0.5,1,2]);
    var R1 = pick(r, [1,2,4,5,10,20,25,30,40,50,60,90,100]);
    var R2 = pick(r, [1,2,4,5,10,20,25,30,40,50,60,90,100]);
    var R3 = pick(r, [1,2,4,5,10,20,25,30,40,50,60,90,100]);
    var R4 = pick(r, [1,2,4,5,10,20,25,30,40,50,60,90,100]);
    var V1 = (vi * R2 / R1);
    var VO = (vi * R2 / R1 * R4 / R3);
    if (!(R2 > R1 && R4 > R3 && nice(R2 / R1) && nice(vi * R2 / R1) && nice(vi * R2 / R1 * R4 / R3) && vi * R2 / R1 * R4 / R3 <= 15 && nice(R3 * VO / vi) && nice(R4 / R3) && R2 / R1 != R4 / R3)) continue;
    var ok = (R4);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU63s7_three4(ok, [{x: (R3 * VO / vi), why: "前の段の増幅を入れていない（入力をそのまま後の段に入れた）", w: 0, cut: 1}, {x: (VO / V1), why: "後の段の増幅度で止めた（$R_3$ をかけていない）", w: 1, cut: 1}, {x: (R3 * V1 / VO), why: "比を逆にした", w: 2, cut: 0}, {x: (VO * R1 / (vi * R2) / R3), why: "$R_3$ で割った（かける）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "kO", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u63s7rin2", text: "図のように、反転増幅回路を2段につなぎました。$V_{in} = " + qv(vi, "V") + "$、$R_1 = " + qv(R1, "kO") + "$、$R_2 = " + qv(R2, "kO") + "$、$R_3 = " + qv(R3, "kO") + "$ で、出力の電圧が $" + qv(VO, "V") + "$ でした。$R_4$ は何 kΩ ですか。オペアンプは理想オペアンプとします。", fig: {kind: "u63s7op", L: tbU63s7_fig({"vin":"{V}_in","r1":"{R}_1","r2":"{R}_2","r3":"{R}_3","r4":"{R}_4","v1":"{V}_1","vout":"{V}_out"}, [["vin", qf(vi, "V")], ["r1", qf(R1, "kO")], ["r2", qf(R2, "kO")], ["r3", qf(R3, "kO")], ["r4", "{R}_4=?"], ["vout", qf(VO, "V")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$V_1 = -\\dfrac{" + fmt(R2) + "}{" + fmt(R1) + "} \\times " + fmt(vi) + " = -" + fmt(V1) + "\\,\\mathrm{V}$", "$\\dfrac{R_4}{R_3} = \\dfrac{" + fmt(VO) + "}{" + fmt(V1) + "}$ より $R_4 = " + fmt(R3) + " \\times \\dfrac{" + fmt(VO) + "}{" + fmt(V1) + "} = " + qv(ok, "kO") + "$"], chk: {form: "u63s7rin2", p: {vi: vi, R1: R1, R2: R2, R3: R3, R4: R4}}};
  }
  throw new Error("u63s7rin2：条件に合う数字が見つからない");
}
// 63-8 文の正誤（電子理論） の練習（※ textbook/gen/make_section.py が textbook/gen/data/u63_s8.py から作った。手で直さない（データを直して作り直す）。）
function tbU63s8_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU63s8_ratio(a){ var g = a.reduce(function(x, y){ return tbU63s8_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU63s8_par(a, b){ return a * b / (a + b); }
function tbU63s8_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU63s8_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU63s8_Qfls(r){
  var gcd = tbU63s8_gcd, ratio = tbU63s8_ratio, par = tbU63s8_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var f = pick(r, [0,1,2,3,4,5,6,7,8,9,10,11]);
    var t1 = pick(r, [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]);
    var t2 = pick(r, [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]);
    var t3 = pick(r, [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]);
    var SF = (["真性半導体は、温度が上がると抵抗率が大きくなる", "真性半導体に5価の元素を混ぜると、p形半導体になる", "n形半導体の多数キャリアは正孔である", "不純物半導体の導電率は、真性半導体より小さい", "ダイオードに逆方向の電圧を加えると、空乏層は狭くなる", "定電圧ダイオードは、順方向の電圧で起きる降伏現象を使う", "発光ダイオードは、逆方向の電圧を加えて光らせる", "ベース接地の電流増幅率 α は、およそ 50〜200 である", "理想オペアンプの入力インピーダンスは 0 である", "理想オペアンプの出力インピーダンスは無限大である", "理想オペアンプは、直流の入力では使えない", "非反転増幅回路の電圧増幅度は、1 より小さくなることがある"][f]);
    var WF = (["半導体は温度が上がると抵抗率が小さくなる（41-6）", "5価は n形。p形は3価（41-2）", "n形の多数キャリアは自由電子（41-3）", "キャリアが多いので、真性半導体より大きい（41-6）", "逆方向では空乏層が広がる（41-4）", "降伏現象は逆方向の電圧で起きる（41-5）", "順方向の電圧で、接合面の再結合で光る（41-7）", "α はほぼ 1。50〜200 は β（42-4・42-5）", "入力インピーダンスは無限大（43-1）", "出力インピーダンスは 0（43-1）", "どんな周波数でも使える。直流も増幅できる（43-1）", "$1 + \\dfrac{R_2}{R_1}$ で、いつも 1 より大きい（43-4）"][f]);
    var S1 = (["真性半導体に3価の元素を混ぜると、p形半導体になる", "真性半導体に5価の元素を混ぜると、n形半導体になる", "n形半導体の多数キャリアは自由電子である", "p形半導体の少数キャリアは自由電子である", "半導体は、温度が上がると抵抗率が小さくなる", "不純物半導体の導電率は、金属より小さく、真性半導体より大きい", "ダイオードに順方向の電圧を加えると、空乏層は狭くなる", "可変容量ダイオードは、逆方向の電圧を加えて使う", "定電圧ダイオードは、逆方向の電圧で起きる降伏現象を使う", "発光ダイオードは、順方向の電圧を加えて光らせる", "トランジスタのエミッタ電流は、コレクタ電流とベース電流の和である", "ベース接地の電流増幅率 α は、ほぼ 1 である", "理想オペアンプの入力インピーダンスは無限大である", "理想オペアンプの出力インピーダンスは 0 である", "反転増幅回路では、入力と出力の符号が逆になる", "磁界と平行に動く電子には、ローレンツ力が働かない"][t1]);
    var S2 = (["真性半導体に3価の元素を混ぜると、p形半導体になる", "真性半導体に5価の元素を混ぜると、n形半導体になる", "n形半導体の多数キャリアは自由電子である", "p形半導体の少数キャリアは自由電子である", "半導体は、温度が上がると抵抗率が小さくなる", "不純物半導体の導電率は、金属より小さく、真性半導体より大きい", "ダイオードに順方向の電圧を加えると、空乏層は狭くなる", "可変容量ダイオードは、逆方向の電圧を加えて使う", "定電圧ダイオードは、逆方向の電圧で起きる降伏現象を使う", "発光ダイオードは、順方向の電圧を加えて光らせる", "トランジスタのエミッタ電流は、コレクタ電流とベース電流の和である", "ベース接地の電流増幅率 α は、ほぼ 1 である", "理想オペアンプの入力インピーダンスは無限大である", "理想オペアンプの出力インピーダンスは 0 である", "反転増幅回路では、入力と出力の符号が逆になる", "磁界と平行に動く電子には、ローレンツ力が働かない"][t2]);
    var S3 = (["真性半導体に3価の元素を混ぜると、p形半導体になる", "真性半導体に5価の元素を混ぜると、n形半導体になる", "n形半導体の多数キャリアは自由電子である", "p形半導体の少数キャリアは自由電子である", "半導体は、温度が上がると抵抗率が小さくなる", "不純物半導体の導電率は、金属より小さく、真性半導体より大きい", "ダイオードに順方向の電圧を加えると、空乏層は狭くなる", "可変容量ダイオードは、逆方向の電圧を加えて使う", "定電圧ダイオードは、逆方向の電圧で起きる降伏現象を使う", "発光ダイオードは、順方向の電圧を加えて光らせる", "トランジスタのエミッタ電流は、コレクタ電流とベース電流の和である", "ベース接地の電流増幅率 α は、ほぼ 1 である", "理想オペアンプの入力インピーダンスは無限大である", "理想オペアンプの出力インピーダンスは 0 である", "反転増幅回路では、入力と出力の符号が逆になる", "磁界と平行に動く電子には、ローレンツ力が働かない"][t3]);
    var W1 = (["正しい文（41-2）", "正しい文（41-2）", "正しい文（41-3）", "正しい文（41-3）", "正しい文（41-6）", "正しい文（41-6）", "正しい文（41-4）", "正しい文（41-7）", "正しい文（41-5）", "正しい文（41-7）", "正しい文（42-4）", "正しい文（42-4）", "正しい文（43-1）", "正しい文（43-1）", "正しい文（43-3）", "正しい文（40-6）"][t1]);
    var W2 = (["正しい文（41-2）", "正しい文（41-2）", "正しい文（41-3）", "正しい文（41-3）", "正しい文（41-6）", "正しい文（41-6）", "正しい文（41-4）", "正しい文（41-7）", "正しい文（41-5）", "正しい文（41-7）", "正しい文（42-4）", "正しい文（42-4）", "正しい文（43-1）", "正しい文（43-1）", "正しい文（43-3）", "正しい文（40-6）"][t2]);
    var W3 = (["正しい文（41-2）", "正しい文（41-2）", "正しい文（41-3）", "正しい文（41-3）", "正しい文（41-6）", "正しい文（41-6）", "正しい文（41-4）", "正しい文（41-7）", "正しい文（41-5）", "正しい文（41-7）", "正しい文（42-4）", "正しい文（42-4）", "正しい文（43-1）", "正しい文（43-1）", "正しい文（43-3）", "正しい文（40-6）"][t3]);
    if (!(t1 < t2 && t2 < t3)) continue;
    var _c = choices(r, [{t: String(SF), v: "f" + fmt(f)}, {t: String(S1), v: "t" + fmt(t1), why: String(W1)}, {t: String(S2), v: "t" + fmt(t2), why: String(W2)}, {t: String(S3), v: "t" + fmt(t3), why: String(W3)}]);
    return {form: "u63s8fls", text: "次のうち、誤っているものはどれですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["文を1つずつ、習った決まりと照らす", "誤り：" + String(WF)], chk: {form: "u63s8fls", p: {f: f, t1: t1, t2: t2, t3: t3}}};
  }
  throw new Error("u63s8fls：条件に合う数字が見つからない");
}
function tbU63s8_Qtru(r){
  var gcd = tbU63s8_gcd, ratio = tbU63s8_ratio, par = tbU63s8_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var t = pick(r, [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]);
    var f1 = pick(r, [0,1,2,3,4,5,6,7,8,9,10,11]);
    var f2 = pick(r, [0,1,2,3,4,5,6,7,8,9,10,11]);
    var f3 = pick(r, [0,1,2,3,4,5,6,7,8,9,10,11]);
    var ST = (["真性半導体に3価の元素を混ぜると、p形半導体になる", "真性半導体に5価の元素を混ぜると、n形半導体になる", "n形半導体の多数キャリアは自由電子である", "p形半導体の少数キャリアは自由電子である", "半導体は、温度が上がると抵抗率が小さくなる", "不純物半導体の導電率は、金属より小さく、真性半導体より大きい", "ダイオードに順方向の電圧を加えると、空乏層は狭くなる", "可変容量ダイオードは、逆方向の電圧を加えて使う", "定電圧ダイオードは、逆方向の電圧で起きる降伏現象を使う", "発光ダイオードは、順方向の電圧を加えて光らせる", "トランジスタのエミッタ電流は、コレクタ電流とベース電流の和である", "ベース接地の電流増幅率 α は、ほぼ 1 である", "理想オペアンプの入力インピーダンスは無限大である", "理想オペアンプの出力インピーダンスは 0 である", "反転増幅回路では、入力と出力の符号が逆になる", "磁界と平行に動く電子には、ローレンツ力が働かない"][t]);
    var WT = (["正しい文（41-2）", "正しい文（41-2）", "正しい文（41-3）", "正しい文（41-3）", "正しい文（41-6）", "正しい文（41-6）", "正しい文（41-4）", "正しい文（41-7）", "正しい文（41-5）", "正しい文（41-7）", "正しい文（42-4）", "正しい文（42-4）", "正しい文（43-1）", "正しい文（43-1）", "正しい文（43-3）", "正しい文（40-6）"][t]);
    var F1 = (["真性半導体は、温度が上がると抵抗率が大きくなる", "真性半導体に5価の元素を混ぜると、p形半導体になる", "n形半導体の多数キャリアは正孔である", "不純物半導体の導電率は、真性半導体より小さい", "ダイオードに逆方向の電圧を加えると、空乏層は狭くなる", "定電圧ダイオードは、順方向の電圧で起きる降伏現象を使う", "発光ダイオードは、逆方向の電圧を加えて光らせる", "ベース接地の電流増幅率 α は、およそ 50〜200 である", "理想オペアンプの入力インピーダンスは 0 である", "理想オペアンプの出力インピーダンスは無限大である", "理想オペアンプは、直流の入力では使えない", "非反転増幅回路の電圧増幅度は、1 より小さくなることがある"][f1]);
    var F2 = (["真性半導体は、温度が上がると抵抗率が大きくなる", "真性半導体に5価の元素を混ぜると、p形半導体になる", "n形半導体の多数キャリアは正孔である", "不純物半導体の導電率は、真性半導体より小さい", "ダイオードに逆方向の電圧を加えると、空乏層は狭くなる", "定電圧ダイオードは、順方向の電圧で起きる降伏現象を使う", "発光ダイオードは、逆方向の電圧を加えて光らせる", "ベース接地の電流増幅率 α は、およそ 50〜200 である", "理想オペアンプの入力インピーダンスは 0 である", "理想オペアンプの出力インピーダンスは無限大である", "理想オペアンプは、直流の入力では使えない", "非反転増幅回路の電圧増幅度は、1 より小さくなることがある"][f2]);
    var F3 = (["真性半導体は、温度が上がると抵抗率が大きくなる", "真性半導体に5価の元素を混ぜると、p形半導体になる", "n形半導体の多数キャリアは正孔である", "不純物半導体の導電率は、真性半導体より小さい", "ダイオードに逆方向の電圧を加えると、空乏層は狭くなる", "定電圧ダイオードは、順方向の電圧で起きる降伏現象を使う", "発光ダイオードは、逆方向の電圧を加えて光らせる", "ベース接地の電流増幅率 α は、およそ 50〜200 である", "理想オペアンプの入力インピーダンスは 0 である", "理想オペアンプの出力インピーダンスは無限大である", "理想オペアンプは、直流の入力では使えない", "非反転増幅回路の電圧増幅度は、1 より小さくなることがある"][f3]);
    var X1 = (["半導体は温度が上がると抵抗率が小さくなる（41-6）", "5価は n形。p形は3価（41-2）", "n形の多数キャリアは自由電子（41-3）", "キャリアが多いので、真性半導体より大きい（41-6）", "逆方向では空乏層が広がる（41-4）", "降伏現象は逆方向の電圧で起きる（41-5）", "順方向の電圧で、接合面の再結合で光る（41-7）", "α はほぼ 1。50〜200 は β（42-4・42-5）", "入力インピーダンスは無限大（43-1）", "出力インピーダンスは 0（43-1）", "どんな周波数でも使える。直流も増幅できる（43-1）", "$1 + \\dfrac{R_2}{R_1}$ で、いつも 1 より大きい（43-4）"][f1]);
    var X2 = (["半導体は温度が上がると抵抗率が小さくなる（41-6）", "5価は n形。p形は3価（41-2）", "n形の多数キャリアは自由電子（41-3）", "キャリアが多いので、真性半導体より大きい（41-6）", "逆方向では空乏層が広がる（41-4）", "降伏現象は逆方向の電圧で起きる（41-5）", "順方向の電圧で、接合面の再結合で光る（41-7）", "α はほぼ 1。50〜200 は β（42-4・42-5）", "入力インピーダンスは無限大（43-1）", "出力インピーダンスは 0（43-1）", "どんな周波数でも使える。直流も増幅できる（43-1）", "$1 + \\dfrac{R_2}{R_1}$ で、いつも 1 より大きい（43-4）"][f2]);
    var X3 = (["半導体は温度が上がると抵抗率が小さくなる（41-6）", "5価は n形。p形は3価（41-2）", "n形の多数キャリアは自由電子（41-3）", "キャリアが多いので、真性半導体より大きい（41-6）", "逆方向では空乏層が広がる（41-4）", "降伏現象は逆方向の電圧で起きる（41-5）", "順方向の電圧で、接合面の再結合で光る（41-7）", "α はほぼ 1。50〜200 は β（42-4・42-5）", "入力インピーダンスは無限大（43-1）", "出力インピーダンスは 0（43-1）", "どんな周波数でも使える。直流も増幅できる（43-1）", "$1 + \\dfrac{R_2}{R_1}$ で、いつも 1 より大きい（43-4）"][f3]);
    if (!(f1 < f2 && f2 < f3)) continue;
    var _c = choices(r, [{t: String(ST), v: "t" + fmt(t)}, {t: String(F1), v: "f" + fmt(f1), why: String(X1)}, {t: String(F2), v: "f" + fmt(f2), why: String(X2)}, {t: String(F3), v: "f" + fmt(f3), why: String(X3)}]);
    return {form: "u63s8tru", text: "次のうち、正しいものはどれですか。", fig: null, ch: _c.ch, ans: _c.ans, ex: ["文を1つずつ、習った決まりと照らす", String(WT)], chk: {form: "u63s8tru", p: {t: t, f1: f1, f2: f2, f3: f3}}};
  }
  throw new Error("u63s8tru：条件に合う数字が見つからない");
}
function tbU63s8_Qblk(r){
  var gcd = tbU63s8_gcd, ratio = tbU63s8_ratio, par = tbU63s8_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [0,1,2,3]);
    var QT = (["次の文の □ に入る語の組はどれですか。\n真性半導体に、価電子が □(ア) 個の元素を混ぜると □(イ) 形半導体になり、混ぜた不純物を □(ウ) という。（ホウ素の場合）", "次の文の □ に入る語の組はどれですか。\n真性半導体に、価電子が □(ア) 個の元素を混ぜると □(イ) 形半導体になり、混ぜた不純物を □(ウ) という。（リンの場合）", "次の文の □ に入る語の組はどれですか。\n(ア) 可変容量ダイオードは □ 方向の電圧を加えて使う。\n(イ) 定電圧ダイオードは □ 方向の電圧を加えて使う。\n(ウ) 発光ダイオードは □ 方向の電圧を加えて使う。", "次の文の □ に入る語の組はどれですか。\n理想オペアンプの入力インピーダンスは □(ア) で、出力インピーダンスは □(イ) である。電圧増幅度は □(ウ) である。"][k]);
    var C = (["(ア) 3　(イ) p　(ウ) アクセプタ", "(ア) 5　(イ) n　(ウ) ドナー", "(ア) 逆　(イ) 逆　(ウ) 順", "(ア) 無限大　(イ) 0　(ウ) 無限大"][k]);
    var W1 = (["(ア) 5　(イ) n　(ウ) ドナー", "(ア) 3　(イ) p　(ウ) アクセプタ", "(ア) 順　(イ) 逆　(ウ) 順", "(ア) 0　(イ) 無限大　(ウ) 無限大"][k]);
    var R1 = (["ホウ素は3価。5価はリン・ヒ素（41-2）", "リンは5価。3価はホウ素（41-2）", "空乏層の幅を変えるのは逆方向（41-7）", "入力は無限大・出力は 0（43-1）"][k]);
    var W2 = (["(ア) 3　(イ) p　(ウ) ドナー", "(ア) 5　(イ) n　(ウ) アクセプタ", "(ア) 逆　(イ) 順　(ウ) 順", "(ア) 無限大　(イ) 無限大　(ウ) 無限大"][k]);
    var R2 = (["電子を受け入れる不純物はアクセプタ（41-3）", "電子を出す不純物はドナー（41-3）", "降伏現象は逆方向（41-5）", "出力インピーダンスは 0（43-1）"][k]);
    var W3 = (["(ア) 3　(イ) n　(ウ) アクセプタ", "(ア) 5　(イ) p　(ウ) ドナー", "(ア) 逆　(イ) 逆　(ウ) 逆", "(ア) 無限大　(イ) 0　(ウ) 1"][k]);
    var R3 = (["3価を混ぜると p形（41-2）", "5価を混ぜると n形（41-2）", "発光は順方向の再結合（41-7）", "電圧増幅度は無限大（43-1）"][k]);
    var _c = choices(r, [{t: String(C), v: "ok"}, {t: String(W1), v: "w1", why: String(R1)}, {t: String(W2), v: "w2", why: String(R2)}, {t: String(W3), v: "w3", why: String(R3)}]);
    return {form: "u63s8blk", text: String(QT), fig: null, ch: _c.ch, ans: _c.ans, ex: ["1つずつ、習った決まりと照らす", "答え " + String(C)], chk: {form: "u63s8blk", p: {k: k}}};
  }
  throw new Error("u63s8blk：条件に合う数字が見つからない");
}
var GEN = {
  // 63-1 平行な極板の電界から力
  1: function(r, lv){ return pick(r, lv && {b: [tbU63s1_Qfrc, tbU63s1_Qfrc, tbU63s1_Qfrc], c: [tbU63s1_Qvin, tbU63s1_Qvin], a: [tbU63s1_Qdbl, tbU63s1_Qdbl]}[lv] || [tbU63s1_Qfrc, tbU63s1_Qfrc, tbU63s1_Qfrc, tbU63s1_Qvin, tbU63s1_Qvin, tbU63s1_Qdbl, tbU63s1_Qdbl])(r); },
  // 63-2 エネルギーの比から速さ
  2: function(r, lv){ return pick(r, lv && {b: [tbU63s2_Qrto, tbU63s2_Qrto, tbU63s2_Qrto], c: [tbU63s2_Qkev, tbU63s2_Qkev], a: [tbU63s2_Qvlt, tbU63s2_Qvlt]}[lv] || [tbU63s2_Qrto, tbU63s2_Qrto, tbU63s2_Qrto, tbU63s2_Qkev, tbU63s2_Qkev, tbU63s2_Qvlt, tbU63s2_Qvlt])(r); },
  // 63-3 円運動から角速度
  3: function(r, lv){ return pick(r, lv && {b: [tbU63s3_Qomg, tbU63s3_Qomg, tbU63s3_Qomg], c: [tbU63s3_Qbin, tbU63s3_Qbin], a: [tbU63s3_Qwdep, tbU63s3_Qwdep]}[lv] || [tbU63s3_Qomg, tbU63s3_Qomg, tbU63s3_Qomg, tbU63s3_Qbin, tbU63s3_Qbin, tbU63s3_Qwdep, tbU63s3_Qwdep])(r); },
  // 63-4 キャリアに働く力（ホール効果）
  4: function(r, lv){ return pick(r, lv && {b: [tbU63s4_Qsid, tbU63s4_Qsid, tbU63s4_Qsid], c: [tbU63s4_Qsgn, tbU63s4_Qsgn], a: [tbU63s4_Qpnd, tbU63s4_Qpnd]}[lv] || [tbU63s4_Qsid, tbU63s4_Qsid, tbU63s4_Qsid, tbU63s4_Qsgn, tbU63s4_Qsgn, tbU63s4_Qpnd, tbU63s4_Qpnd])(r); },
  // 63-5 空乏層の幅から静電容量
  5: function(r, lv){ return pick(r, lv && {b: [tbU63s5_Qcap, tbU63s5_Qcap, tbU63s5_Qcap], c: [tbU63s5_Quod, tbU63s5_Quod], a: [tbU63s5_Qpfc, tbU63s5_Qpfc]}[lv] || [tbU63s5_Qcap, tbU63s5_Qcap, tbU63s5_Qcap, tbU63s5_Quod, tbU63s5_Quod, tbU63s5_Qpfc, tbU63s5_Qpfc])(r); },
  // 63-6 ベース電流から各電流
  6: function(r, lv){ return pick(r, lv && {b: [tbU63s6_Qiec, tbU63s6_Qiec, tbU63s6_Qiec], c: [tbU63s6_Qabt, tbU63s6_Qabt], a: [tbU63s6_Qibk, tbU63s6_Qibk]}[lv] || [tbU63s6_Qiec, tbU63s6_Qiec, tbU63s6_Qiec, tbU63s6_Qabt, tbU63s6_Qabt, tbU63s6_Qibk, tbU63s6_Qibk])(r); },
  // 63-7 2段のオペアンプ
  7: function(r, lv){ return pick(r, lv && {b: [tbU63s7_Qout2, tbU63s7_Qout2, tbU63s7_Qout2], c: [tbU63s7_Qgain2, tbU63s7_Qgain2], a: [tbU63s7_Qrin2, tbU63s7_Qrin2]}[lv] || [tbU63s7_Qout2, tbU63s7_Qout2, tbU63s7_Qout2, tbU63s7_Qgain2, tbU63s7_Qgain2, tbU63s7_Qrin2, tbU63s7_Qrin2])(r); },
  // 63-8 文の正誤（電子理論）
  8: function(r, lv){ return pick(r, lv && {b: [tbU63s8_Qfls, tbU63s8_Qfls, tbU63s8_Qfls], c: [tbU63s8_Qtru, tbU63s8_Qtru], a: [tbU63s8_Qblk, tbU63s8_Qblk]}[lv] || [tbU63s8_Qfls, tbU63s8_Qfls, tbU63s8_Qfls, tbU63s8_Qtru, tbU63s8_Qtru, tbU63s8_Qblk, tbU63s8_Qblk])(r); }
};

return {kinds: KINDS, flowk: FLOWK, gen: GEN, data: {"slides":[{"id":"t63s1e","scene":"t63s1e","kind":"u63s1pl","lab":{"src":"{V}","lp":"－","rp":"＋","el":"e","d":"{d}","fe":"{E}","f":"{F}"},"viewbox":"381 93 757 868","band":{"want":"極板の間の電子に働く力","ans":"$F = eE = \\dfrac{eV}{d}$","full":"平行な極板の間の電界は E = V/d（15-6）。電荷に働く力は F = qE（40-3）。電界を出してから電荷をかける。"},"narr":{"start":{"co":1,"fed":0,"fd":0},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"求めるのは、極板の間の電子に働く力です。","at":{"強調":1.0},"after":[],"emph":["El"]}]},{"cap":null,"eqp":null,"vid":[15],"sents":[{"text":"平行な極板の間の電界は、電圧を間隔で割ります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"move":"fe","emph":["Src","D","Fe"],"eq":[{"cont":false,"items":[["E = \\dfrac{V}{d}"]]}]},{"text":"間隔が mm の時は、m に直してから割ります。","at":{"強調":1.0},"after":[],"emph":["D"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"電界の中の電荷には、電荷と電界をかけた力が働きます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"move":"f","emph":["Fe","F","Src"],"eq":[{"cont":false,"items":[["F = eE = \\dfrac{eV}{d}"]]}],"emphPre":["Fe","F"]},{"text":"〖電界が分からないと力は出ない〗ので、先に電界を出します。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["F"]}]}],"groups":{"Lp":["lpl","lpt0","lpt1"],"Rp":["rpl","rpt0","rpt1"],"Src":["sw1","sw2","sbm","sbp","sbmt","sbpt","srct0","srct1"],"Fe":["fea0","fea0:h","fea1","fea1:h","fea2","fea2:h","fet0","fet1"],"D":["dd","dd:h","dd:h2","dt0","dt1"],"El":["elc","elc:t","elt0","elt1"],"Go":["goa","goa:h"],"F":["fa","fa:h","ft0","ft1"],"A":["at0","at1"],"V":["va","va:h","vt0","vt1"],"W":["wt0","wt1"],"X":["xd","xd:h","xd:h2","xt0","xt1"]},"moves":{"fe":{"to":{"fed":1},"dur":0.6},"f":{"to":{"fd":1},"dur":0.6}},"route":[]}},{"id":"t63s1x","scene":"t63s1x","kind":"u63s1pl","lab":{"src":"{V}=200 V","lp":"－","rp":"＋","el":"e","d":"{d}=4 mm","fe":"{E}","f":"{F}"},"viewbox":"381 93 757 868","band":{"want":"電子に働く力［N］","known":"$V = 200\\,\\mathrm{V},\\;\\; d = 4\\,\\mathrm{mm}$","ans":"$8 \\times 10^{-15}\\,\\mathrm{N}$"},"narr":{"start":{"co":1,"fed":1,"fd":1},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"求めるのは、電子に働く力です。","at":{"強調":1.0},"after":[],"emph":["F"]}]},{"cap":null,"eqp":null,"vid":[15],"sents":[{"text":"間隔 $4\\,\\mathrm{mm}$ を $4 \\times 10^{-3}\\,\\mathrm{m}$ に直して、電圧を割ります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Src","D","Fe"],"eq":[{"cont":false,"items":[["E = \\dfrac{200}{4 \\times 10^{-3}}"],["= 5 \\times 10^{4}\\,\\mathrm{V/m}"]]}]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"この電界に、電子の電荷 $1.6 \\times 10^{-19}\\,\\mathrm{C}$ をかけます。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["Fe","F"],"eq":[{"cont":false,"items":[["F = 1.6 \\times 10^{-19} \\times 5 \\times 10^{4}"],["= 8 \\times 10^{-15}\\,\\mathrm{N}"]]}],"ans":true}]}],"groups":{"Lp":["lpl","lpt0","lpt1"],"Rp":["rpl","rpt0","rpt1"],"Src":["sw1","sw2","sbm","sbp","sbmt","sbpt","srct0","srct1"],"Fe":["fea0","fea0:h","fea1","fea1:h","fea2","fea2:h","fet0","fet1"],"D":["dd","dd:h","dd:h2","dt0","dt1"],"El":["elc","elc:t","elt0","elt1"],"Go":["goa","goa:h"],"F":["fa","fa:h","ft0","ft1"],"A":["at0","at1"],"V":["va","va:h","vt0","vt1"],"W":["wt0","wt1"],"X":["xd","xd:h","xd:h2","xt0","xt1"]},"moves":{},"route":[]}},{"id":"t63s2e","scene":"t63s2e","kind":"u63s2pl","lab":{"src":"{V}","lp":"－","rp":"＋","el":"e","go":1,"v":"{v}","w":"{eV}=½{m}{v}²"},"viewbox":"332 88 806 890","band":{"want":"エネルギーが k 倍の時の速さ","ans":"速さは $\\sqrt{k}$ 倍","full":"eV = ½mv² から v = √(2eV/m)。速さは電圧（エネルギー）の √ に比例するので、エネルギーが k 倍なら速さは √k 倍。"},"narr":{"start":{"co":1,"god":1,"ex":0,"vd":0},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"電子が受け取ったエネルギーは、すべて運動エネルギーになります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"move":"go","emph":["El","W","Src"],"eq":[{"cont":false,"items":[["eV = \\dfrac{1}{2}mv^2"]]}],"emphPre":["El","W"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"速さについて解きます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"move":"v","emph":["V","Src"],"eq":[{"cont":false,"items":[["v = \\sqrt{\\dfrac{2eV}{m}}"]]}],"emphPre":["V"]},{"text":"〖速さはエネルギーの √ に比例〗します。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"エネルギーが $k$ 倍なら、速さは $\\sqrt{k}$ 倍です。$e$ や $m$ の数は要りません。","at":{"道筋":1.0,"式":1.0,"答え":1.0,"強調":1.0},"after":["答え","強調"],"route":3,"eq":[{"cont":false,"items":[["\\dfrac{v_2}{v_1} = \\sqrt{\\dfrac{W_2}{W_1}}"]]}],"ans":true,"emph":["V"]}]}],"groups":{"Lp":["lpl","lpt0","lpt1"],"Rp":["rpl","rpt0","rpt1"],"Src":["sw1","sw2","sbm","sbp","sbmt","sbpt","srct0","srct1"],"Fe":["fea0","fea0:h","fea1","fea1:h","fea2","fea2:h","fet0","fet1"],"D":["dd","dd:h","dd:h2","dt0","dt1"],"El":["elc","elc:t","elt0","elt1"],"Go":["goa","goa:h"],"F":["fa","fa:h","ft0","ft1"],"A":["at0","at1"],"V":["va","va:h","vt0","vt1"],"W":["wt0","wt1"],"X":["xd","xd:h","xd:h2","xt0","xt1"]},"moves":{"go":{"to":{"ex":1},"dur":1.0},"v":{"to":{"vd":1},"dur":0.6}},"route":[]}},{"id":"t63s2x","scene":"t63s2x","kind":"u63s2pl","lab":{"src":"{V}","lp":"－","rp":"＋","el":"e","go":1,"v":"{v}"},"viewbox":"332 88 806 890","band":{"want":"100 eV の時の速さ","known":"$400\\,\\mathrm{eV}$ の時 $1.2 \\times 10^{7}\\,\\mathrm{m/s}$","ans":"$6 \\times 10^{6}\\,\\mathrm{m/s}$"},"narr":{"start":{"co":1,"god":1,"ex":1,"vd":1},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"求めるのは、$100\\,\\mathrm{eV}$ の時の速さです。","at":{"強調":1.0},"after":[],"emph":["V"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"エネルギーは $\\dfrac{100}{400} = \\dfrac{1}{4}$ 倍です。","at":{"道筋":1.0},"after":[],"route":1}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"速さはエネルギーの √ に比例するので、$\\sqrt{\\dfrac{1}{4}} = \\dfrac{1}{2}$ 倍です。","at":{"道筋":1.0,"式":1.0},"after":[],"route":2,"eq":[{"cont":false,"items":[["\\dfrac{v_2}{v_1} = \\sqrt{\\dfrac{1}{4}} = \\dfrac{1}{2}"]]}]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"$1.2 \\times 10^{7}$ の半分です。","at":{"道筋":1.0,"式":1.0,"答え":1.0,"強調":1.0},"after":["答え","強調"],"route":3,"eq":[{"cont":false,"items":[["v_2 = 6 \\times 10^{6}\\,\\mathrm{m/s}"]]}],"ans":true,"emph":["V"]}]}],"groups":{"Lp":["lpl","lpt0","lpt1"],"Rp":["rpl","rpt0","rpt1"],"Src":["sw1","sw2","sbm","sbp","sbmt","sbpt","srct0","srct1"],"Fe":["fea0","fea0:h","fea1","fea1:h","fea2","fea2:h","fet0","fet1"],"D":["dd","dd:h","dd:h2","dt0","dt1"],"El":["elc","elc:t","elt0","elt1"],"Go":["goa","goa:h"],"F":["fa","fa:h","ft0","ft1"],"A":["at0","at1"],"V":["va","va:h","vt0","vt1"],"W":["wt0","wt1"],"X":["xd","xd:h","xd:h2","xt0","xt1"]},"moves":{},"route":[]}},{"id":"t63s3e","scene":"t63s3e","kind":"u63s3bf","lab":{"b":"{B}","bs":"front","el":"e","v":"{v}","va":"right","path":"circle","pa":"ccw","o":"","rr":"{r}"},"viewbox":"166 21 868 801","band":{"want":"円運動の角速度 $\\omega$","ans":"$\\omega = \\dfrac{2\\pi}{T} = \\dfrac{eB}{m}$","full":"半径 r = mv/(eB)、1周の時間 T = 2πm/(eB)。1周で 2π rad 回るので ω = 2π/T = eB/m。"},"narr":{"start":{"co":1,"vd":1,"pathd":1,"rrd":1,"mv":0},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"求めるのは、円運動の角速度です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"ローレンツ力と遠心力のつり合いから、半径は次の式です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"emph":["Rr","B"],"eq":[{"cont":false,"items":[["r = \\dfrac{mv}{eB}"]]}],"emphPre":["Rr"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"1周の長さ $2\\pi r$ を速さで割ると、1周の時間です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"move":"mv","emph":["Path","B"],"eq":[{"cont":false,"items":[["T = \\dfrac{2\\pi r}{v} = \\dfrac{2\\pi m}{eB}"]]}],"emphPre":["Path"]}]},{"cap":null,"eqp":null,"vid":[27],"sents":[{"text":"1周で $2\\pi\\,\\mathrm{rad}$ 回るので、角速度は $2\\pi$ を1周の時間で割ります。","at":{"道筋":1.0,"式":1.0,"強調":1.0},"after":["強調"],"route":3,"eq":[{"cont":false,"items":[["\\omega = \\dfrac{2\\pi}{T} = \\dfrac{eB}{m}"]]}],"emph":["B"]},{"text":"〖1周の時間が分からないと角速度は出ない〗ので、半径 → 時間 → 角速度の順に進みます。","at":{"答え":1.0},"after":[],"ans":true}]}],"groups":{"B":["bbox","bs0_0","bs0_0:t","bs0_1","bs0_1:t","bs0_2","bs0_2:t","bs0_3","bs0_3:t","bs1_0","bs1_0:t","bs1_1","bs1_1:t","bs1_2","bs1_2:t","bs1_3","bs1_3:t","bs2_0","bs2_0:t","bs2_1","bs2_1:t","bs2_2","bs2_2:t","bs2_3","bs2_3:t","bs3_0","bs3_0:t","bs3_1","bs3_1:t","bs3_2","bs3_2:t","bs3_3","bs3_3:t","bt0","bt1"],"El":["elc","elc:t","elt0","elt1"],"V":["va","va:h","vs","vs:t","vt0","vt1"],"I":["il","ih","ih:h","it0","it1"],"F":["fl","fl:h","flt0","flt1","fcr","fcr:h","fct0","fct1"],"Fc":["fca","fca:h","fct0","fct1"],"Path":["pc","pct","plp","plt","pfr"],"O":["oc","ot0","ot1"],"Rr":["rra","rra:h","rra:h2","rre","rrt0","rrt1"]},"moves":{"mv":{"to":{"mv":1},"dur":2.0}},"route":[]}},{"id":"t63s3x","scene":"t63s3x","kind":"u63s3bf","lab":{"b":"{B}","bs":"front","el":"e","v":"{v}","va":"right","path":"circle","pa":"ccw","o":"","rr":"{r}"},"viewbox":"166 21 868 801","band":{"want":"角速度 $\\omega$","known":"質量 $m$・電荷の大きさ $e$・磁束密度 $B$","ans":"$\\dfrac{eB}{m}$"},"narr":{"start":{"co":1,"vd":1,"pathd":1,"rrd":1,"mv":0},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"求めるのは、電子の角速度です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"半径は $r = \\dfrac{mv}{eB}$ です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Rr","B"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"1周の時間は、$2\\pi r$ を $v$ で割って $v$ が約分されます。","at":{"道筋":1.0,"動き":1.0,"式":1.0,"強調":1.0},"after":["強調"],"route":2,"move":"mv","eq":[{"cont":false,"items":[["T = \\dfrac{2\\pi m}{eB}"]]}],"emph":["B"]}]},{"cap":null,"eqp":null,"vid":[27],"sents":[{"text":"$2\\pi$ を $T$ で割ると、$2\\pi$ も約分されます。","at":{"道筋":1.0,"式":1.0,"答え":1.0,"強調":1.0},"after":["答え","強調"],"route":3,"eq":[{"cont":false,"items":[["\\omega = \\dfrac{2\\pi}{T} = \\dfrac{eB}{m}"]]}],"ans":true,"emph":["B"]}]}],"groups":{"B":["bbox","bs0_0","bs0_0:t","bs0_1","bs0_1:t","bs0_2","bs0_2:t","bs0_3","bs0_3:t","bs1_0","bs1_0:t","bs1_1","bs1_1:t","bs1_2","bs1_2:t","bs1_3","bs1_3:t","bs2_0","bs2_0:t","bs2_1","bs2_1:t","bs2_2","bs2_2:t","bs2_3","bs2_3:t","bs3_0","bs3_0:t","bs3_1","bs3_1:t","bs3_2","bs3_2:t","bs3_3","bs3_3:t","bt0","bt1"],"El":["elc","elc:t","elt0","elt1"],"V":["va","va:h","vs","vs:t","vt0","vt1"],"I":["il","ih","ih:h","it0","it1"],"F":["fl","fl:h","flt0","flt1","fcr","fcr:h","fct0","fct1"],"Fc":["fca","fca:h","fct0","fct1"],"Path":["pc","pct","plp","plt","pfr"],"O":["oc","ot0","ot1"],"Rr":["rra","rra:h","rra:h2","rre","rrt0","rrt1"]},"moves":{"mv":{"to":{"mv":1},"dur":2.0}},"route":[]}},{"id":"t63s4e","scene":"t63s4e","kind":"u63s4hl","lab":{"i":"{I}","b":"{B}","bs":"front","car":"hole","side":"down","e1":"①","e2":"②","sb":"p形","v":"{v}","f":"{F}","q":1},"viewbox":"96 224 948 419","band":{"want":"キャリアが寄る側と、正になる電極","ans":"左手の法則で力の向き → その側にキャリアと同じ符号の電荷がたまる","full":"左手の法則（中指＝電流・人差し指＝磁界・親指＝力）でキャリアに働く力の向きを出す。p形も n形も同じ側に寄る。寄った側にキャリアと同じ符号の電荷がたまるので、正になる電極は p形と n形で逆。"},"narr":{"start":{"co":1,"vd":0,"fd":0,"qd":0},"steps":[{"cap":null,"eqp":null,"vid":[37],"sents":[{"text":"半導体の板に電流を流し、紙面の手前向きの磁界を加えます。","at":{"強調":1.0},"after":[],"emph":["I","B"]}]},{"cap":null,"eqp":null,"vid":[37],"sents":[{"text":"p形の多数キャリアは正孔です。正の電荷なので、電流と同じ向きに動きます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"v","emph":["Car","V"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"動く電荷には、ローレンツ力が働きます。向きは左手の法則で、中指を電流、人差し指を磁界に向けると、親指は下を向きます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":2,"move":"f","emph":["F","I","B"]},{"text":"n形の自由電子は電流と逆に動きますが、負の電荷なので、力の向きは同じく下です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[37],"sents":[{"text":"正孔が下の縁に寄り、電極②⁠の側に正の電荷がたまります。これをホール効果といいます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":3,"move":"q","emph":["Q","E2"]},{"text":"n形なら下の縁に自由電子がたまり、②⁠が負になります。寄る側は同じで、正になる電極が逆です。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["E1","E2"]}]}],"groups":{"Sb":["slab","sbt0","sbt1"],"I":["wl","wr","ia","ia:h","it0","it1"],"E1":["e1l","e1t0","e1t1"],"E2":["e2l","e2t0","e2t1"],"B":["bs0","bs0:t","bs1","bs1:t","bs2","bs2:t","bs3","bs3:t","bt0","bt1"],"Car":["car","car:t"],"V":["va","va:h","vt0","vt1"],"F":["fa","fa:h","ft0","ft1"],"Q":["q0","q0:t","q1","q1:t","q2","q2:t","q3","q3:t","q4","q4:t"]},"moves":{"v":{"to":{"vd":1},"dur":0.6},"f":{"to":{"fd":1},"dur":0.6},"q":{"to":{"qd":1},"dur":0.8}},"route":[]}},{"id":"t63s4x","scene":"t63s4x","kind":"u63s4hl","lab":{"i":"{I}","b":"{B}","bs":"front","car":"hole","side":"down","e1":"①","e2":"②","sb":"p形","v":"{v}","f":"{F}","q":1},"viewbox":"96 224 948 419","band":{"want":"正孔が寄る電極","ans":"電極②（下）"},"narr":{"start":{"co":1,"vd":1,"fd":0,"qd":0},"steps":[{"cap":null,"eqp":null,"vid":[37],"sents":[{"text":"求めるのは、正孔が寄る電極です。","at":{"強調":1.0},"after":[],"emph":["Car","E1","E2"]}]},{"cap":null,"eqp":null,"vid":[37],"sents":[{"text":"p形なので、キャリアは正孔です。電流と同じ右向きに動きます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Car","V"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"左手の中指を右（電流）、人差し指を手前（磁界）に向けると、親指は下です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":2,"move":"f","emph":["F","I","B"]},{"text":"正孔は下の縁、電極②⁠の側に寄ります。","at":{"動き":1.0,"答え":1.0,"強調":1.0},"after":[],"move":"q","ans":true,"emph":["Q","E2"]}]}],"groups":{"Sb":["slab","sbt0","sbt1"],"I":["wl","wr","ia","ia:h","it0","it1"],"E1":["e1l","e1t0","e1t1"],"E2":["e2l","e2t0","e2t1"],"B":["bs0","bs0:t","bs1","bs1:t","bs2","bs2:t","bs3","bs3:t","bt0","bt1"],"Car":["car","car:t"],"V":["va","va:h","vt0","vt1"],"F":["fa","fa:h","ft0","ft1"],"Q":["q0","q0:t","q1","q1:t","q2","q2:t","q3","q3:t","q4","q4:t"]},"moves":{"f":{"to":{"fd":1},"dur":0.6},"q":{"to":{"qd":1},"dur":0.8}},"route":[]}},{"id":"t63s5e","scene":"t63s5e","kind":"u63s5pn","lab":{"p":"p形","n":"n形","dl":"空乏層","sym":1,"a":"A","k":"K","src":"{V}","pol":"rev"},"viewbox":"226 132 748 604","band":{"want":"逆方向の電圧を大きくした時の静電容量","ans":"空乏層が広がり、静電容量は小さくなる（$C = \\dfrac{\\varepsilon S}{d}$）","full":"逆方向の電圧を大きくすると空乏層が広がる。空乏層をコンデンサと見ると、幅 d が大きいほど C = εS/d は小さい。"},"narr":{"start":{"co":1,"dlw":0.3,"cmv":0,"srcd":1,"symd":1,"dld":1},"steps":[{"cap":null,"eqp":null,"vid":[37],"sents":[{"text":"n の側に＋⁠をつなぐ逆方向では、キャリアが外側へ離れて、空乏層が広がります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"rev","emph":["Src","Dl"]}]},{"cap":null,"eqp":null,"vid":[37],"sents":[{"text":"空乏層は電気が流れにくいので、左右の p形と n形を極板としたコンデンサと見られます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["Dl","P","N"]}]},{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"平行な極板のコンデンサの静電容量は、極板の間隔に反比例します。","at":{"道筋":1.0,"式":1.0},"after":[],"route":3,"eq":[{"cont":false,"items":[["C = \\dfrac{\\varepsilon S}{d}"]]}]},{"text":"〖幅が分からないと容量の大きさは決まらない〗ので、先に空乏層の幅を見ます。広がると、静電容量は小さくなります。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["Dl"]}]}],"groups":{"P":["pbx","pt0","pt1","ho0","hr0","ho1","hr1","ho2","hr2","ho3","hr3","ho4","hr4","ho5","hr5"],"N":["nbx","nt0","nt1","el0","er0","el1","er1","el2","er2","el3","er3","el4","er4","el5","er5"],"Dl":["dln","dlw","dlt0","dlt1"],"Box":["box","jn"],"Ta":["tat0","tat1"],"Tk":["tkt0","tkt1"],"Sym":["syw1","syw2","syt","syk"],"A":["at0","at1"],"K":["kt0","kt1"],"Src":["wl","wr","bm","bp","bpt","srct0","srct1"],"I":["ia","ia:h","it0","it1"],"Lt":["lt0","lt0h","lt0h:h","lt1","lt1h","lt1h:h","lt2","lt2h","lt2h:h","ltt0","ltt1"],"Rc":["rcs","rct0","rct1"],"Cp":["cpl0","cpl1","cpt0","cpt1"]},"moves":{"rev":{"to":{"cmv":1,"dlw":1},"dur":1.2}},"route":[]}},{"id":"t63s5x","scene":"t63s5x","kind":"u63s5pn","lab":{"p":"p形","n":"n形","dl":"空乏層","sym":1,"a":"A","k":"K","src":"{V}","pol":"rev"},"viewbox":"226 132 748 604","band":{"want":"幅が 2 倍の時の静電容量","ans":"$\\dfrac{1}{2}$ 倍"},"narr":{"start":{"co":1,"dlw":0.5,"cmv":1,"srcd":1,"symd":1,"dld":1},"steps":[{"cap":null,"eqp":null,"vid":[37],"sents":[{"text":"求めるのは、空乏層の幅が $2$ 倍になった時の静電容量です。","at":{"強調":1.0},"after":[],"emph":["Dl"]}]},{"cap":null,"eqp":null,"vid":[37],"sents":[{"text":"逆方向の電圧を大きくして、空乏層の幅が $2$ 倍になりました。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"rev","emph":["Dl"]}]},{"cap":null,"eqp":null,"vid":[17],"sents":[{"text":"$C = \\dfrac{\\varepsilon S}{d}$ で、$d$ が $2$ 倍なので、$C$ は $\\dfrac{1}{2}$ 倍です。","at":{"道筋":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"eq":[{"cont":false,"items":[["C' = \\dfrac{\\varepsilon S}{2d} = \\dfrac{1}{2}C"]]}],"ans":true}]}],"groups":{"P":["pbx","pt0","pt1","ho0","hr0","ho1","hr1","ho2","hr2","ho3","hr3","ho4","hr4","ho5","hr5"],"N":["nbx","nt0","nt1","el0","er0","el1","er1","el2","er2","el3","er3","el4","er4","el5","er5"],"Dl":["dln","dlw","dlt0","dlt1"],"Box":["box","jn"],"Ta":["tat0","tat1"],"Tk":["tkt0","tkt1"],"Sym":["syw1","syw2","syt","syk"],"A":["at0","at1"],"K":["kt0","kt1"],"Src":["wl","wr","bm","bp","bpt","srct0","srct1"],"I":["ia","ia:h","it0","it1"],"Lt":["lt0","lt0h","lt0h:h","lt1","lt1h","lt1h:h","lt2","lt2h","lt2h:h","ltt0","ltt1"],"Rc":["rcs","rct0","rct1"],"Cp":["cpl0","cpl1","cpt0","cpt1"]},"moves":{"rev":{"to":{"dlw":1},"dur":1.0}},"route":[]}},{"id":"t63s6e","scene":"t63s6e","kind":"u63s6trc","lab":{"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"emitter","pol1":"+b","pol2":"+c","vbe":"{V}_BE","vce":"{V}_CE","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"},"viewbox":"19 258 982 653","band":{"want":"ベース電流から、コレクタ電流とエミッタ電流","ans":"$I_C = \\beta I_B$、$I_E = I_C + I_B$","full":"I_C = βI_B（42-5）。I_E = I_C + I_B（42-4）。α が与えられた時は先に β = α/(1 − α)。"},"narr":{"start":{"co":1,"ied":0,"icd":0,"ibd":1},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"コレクタ電流は、ベース電流の $\\beta$ 倍です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"move":"ic","emph":["Ic","Ib"],"eq":[{"cont":false,"items":[["I_C = \\beta I_B"]]}]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"エミッタ電流は、コレクタ電流とベース電流の和です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"move":"ie","emph":["Ie","Ic","Ib"],"eq":[{"cont":false,"items":[["I_E = I_C + I_B = (\\beta + 1) I_B"]]}]},{"text":"〖コレクタ電流が分からないとエミッタ電流は出ない〗ので、先にコレクタ電流を出します。","at":{"答え":1.0},"after":[],"ans":true}]}],"groups":{"L1":["bxe","l1t0","l1t1"],"L2":["bxb","l2t0","l2t1"],"L3":["bxc","l3t0","l3t1"],"Dl1":["d1n","d1w"],"Dl2":["d2n","d2w"],"Ie":["le","bue","bde","bub","bdb","buc","bdc","aie","aie:h","iet0","iet1"],"Ic":["lc","aic","aic:h","ict0","ict1"],"Ib":["lb","aib","aib:h","ibt0","ibt1"],"G":["rail","cwe","cwb","gs","g0","g1","g2"],"Bat1":["b1t","b1b"],"Bat2":["b2t","b2b"],"Veb":["vebt0","vebt1"],"Vcb":["vcbt0","vcbt1"],"Vbe":["vbet0","vbet1"],"Vce":["vcet0","vcet1"],"In":["int0","int1"],"Out":["outt0","outt1"],"El":["ca0","ca1","ca2","ca3","ca4","cb","ela","ela:h","elt0","elt1"]},"moves":{"ic":{"to":{"icd":1},"dur":0.6},"ie":{"to":{"ied":1},"dur":0.6}},"route":[]}},{"id":"t63s6x","scene":"t63s6x","kind":"u63s6trc","lab":{"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"emitter","pol1":"+b","pol2":"+c","vbe":"{V}_BE","vce":"{V}_CE","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"},"viewbox":"19 258 982 653","band":{"want":"エミッタ電流［mA］","known":"$\\beta = 100,\\;\\; I_B = 20\\,\\mu\\mathrm{A}$","ans":"$2.02\\,\\mathrm{mA}$"},"narr":{"start":{"co":1,"ied":1,"icd":1,"ibd":1},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"求めるのは、エミッタ電流です。","at":{"強調":1.0},"after":[],"emph":["Ie"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"$I_C = 100 \\times 20\\,\\mu\\mathrm{A}$ $= 2000\\,\\mu\\mathrm{A}$ $= 2\\,\\mathrm{mA}$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Ic","Ib"],"eq":[{"cont":false,"items":[["I_C = \\beta I_B = 2\\,\\mathrm{mA}"]]}]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"ベース電流 $20\\,\\mu\\mathrm{A}$ $= 0.02\\,\\mathrm{mA}$ を足します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"emph":["Ie"],"eq":[{"cont":false,"items":[["I_E = 2 + 0.02 = 2.02\\,\\mathrm{mA}"]]}],"ans":true}]}],"groups":{"L1":["bxe","l1t0","l1t1"],"L2":["bxb","l2t0","l2t1"],"L3":["bxc","l3t0","l3t1"],"Dl1":["d1n","d1w"],"Dl2":["d2n","d2w"],"Ie":["le","bue","bde","bub","bdb","buc","bdc","aie","aie:h","iet0","iet1"],"Ic":["lc","aic","aic:h","ict0","ict1"],"Ib":["lb","aib","aib:h","ibt0","ibt1"],"G":["rail","cwe","cwb","gs","g0","g1","g2"],"Bat1":["b1t","b1b"],"Bat2":["b2t","b2b"],"Veb":["vebt0","vebt1"],"Vcb":["vcbt0","vcbt1"],"Vbe":["vbet0","vbet1"],"Vce":["vcet0","vcet1"],"In":["int0","int1"],"Out":["outt0","outt1"],"El":["ca0","ca1","ca2","ca3","ca4","cb","ela","ela:h","elt0","elt1"]},"moves":{},"route":[]}},{"id":"t63s7e","scene":"t63s7e","kind":"u63s7op","lab":{"vin":"{V}_in","r1":"{R}_1","r2":"{R}_2","r3":"{R}_3","r4":"{R}_4","v1":"{V}_1","vout":"{V}_out"},"viewbox":"-181 49 1691 643","band":{"want":"2段の反転増幅の出力","ans":"$V_{out} = \\dfrac{R_2}{R_1} \\cdot \\dfrac{R_4}{R_3} V_{in}$（反転が2回なので符号は正）","full":"前の段の出力 V1 = −(R2/R1)Vin が後の段の入力。Vout = −(R4/R3)V1。全体の増幅度は積で、符号は正。"},"narr":{"start":{"co":1,"v1d":0},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"前の段は反転増幅です。出力は入力の $\\dfrac{R_2}{R_1}$ 倍で、符号が逆になります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"move":"v1","emph":["S1","R1","R2","V1","Vin"],"eq":[{"cont":false,"items":[["V_1 = -\\dfrac{R_2}{R_1} V_{in}"]]}],"emphPre":["S1","R1","R2","V1"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"前の段の出力 $V_1$ が、後の段の入力です。後の段も反転増幅です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["V1","S2","R3","R4","Vout"],"eq":[{"cont":false,"items":[["V_{out} = -\\dfrac{R_4}{R_3} V_1"]]}],"emphPre":["V1","S2","R3","R4"]},{"text":"〖前の段の出力が分からないと後の段は出ない〗ので、順に進みます。反転が2回なので、符号は正に戻ります。","at":{"答え":1.0,"強調":1.0,"式":1.0},"after":["強調"],"ans":true,"emph":["Vout","R1","R2","R3","R4","Vin"],"eq":[{"cont":false,"items":[["V_{out} = \\dfrac{R_2}{R_1} \\cdot \\dfrac{R_4}{R_3} V_{in}"]]}],"emphPre":["Vout"]}]}],"groups":{"Vin":["a2","bvp","bvm","a3","gas","ga0","ga1","ga2","vint0","vint1"],"R1":["ri1","wa1","r1t0","r1t1"],"S1":["tri1","inf1","sm1","sp1","pg1","gp1s","gp10","gp11","gp12","ot1","od1"],"R2":["fa1","rf1","fb1","fd1","r2t0","r2t1"],"V1":["mid","v1t0","v1t1"],"R3":["ri2","wa2","r3t0","r3t1"],"S2":["tri2","inf2","sm2","sp2","pg2","gp2s","gp20","gp21","gp22","ot2","od2"],"R4":["fa2","rf2","fb2","fd2","r4t0","r4t1"],"Vout":["out","dto","vog","vog0","vog1","vog2","voa","voa:h","voutt0","voutt1"]},"moves":{"v1":{"to":{"v1d":1},"dur":0.6}},"route":[]}},{"id":"t63s7x","scene":"t63s7x","kind":"u63s7op","lab":{"vin":"0.5 V","r1":"20 kΩ","r2":"100 kΩ","r3":"30 kΩ","r4":"90 kΩ","v1":"{V}_1","vout":"{V}_out"},"viewbox":"-181 49 1691 643","band":{"want":"出力の電圧 $V_{out}$","known":"$V_{in} = 0.5\\,\\mathrm{V}$","ans":"$7.5\\,\\mathrm{V}$"},"narr":{"start":{"co":1,"v1d":1},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"求めるのは、出力の電圧です。","at":{"強調":1.0},"after":[],"emph":["Vout"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"前の段の増幅度は $-\\dfrac{100}{20} = -5$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["S1","R1","R2","V1"],"eq":[{"cont":false,"items":[["V_1 = -5 \\times 0.5 = -2.5\\,\\mathrm{V}"]]}]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"後の段の増幅度は $-\\dfrac{90}{30} = -3$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"route":2,"emph":["Vout"],"eq":[{"cont":false,"items":[["V_{out} = -3 \\times (-2.5)"],["= 7.5\\,\\mathrm{V}"]]}],"ans":true,"emphPre":["S2","R3","R4","Vout"]}]}],"groups":{"Vin":["a2","bvp","bvm","a3","gas","ga0","ga1","ga2","vint0","vint1"],"R1":["ri1","wa1","r1t0","r1t1"],"S1":["tri1","inf1","sm1","sp1","pg1","gp1s","gp10","gp11","gp12","ot1","od1"],"R2":["fa1","rf1","fb1","fd1","r2t0","r2t1"],"V1":["mid","v1t0","v1t1"],"R3":["ri2","wa2","r3t0","r3t1"],"S2":["tri2","inf2","sm2","sp2","pg2","gp2s","gp20","gp21","gp22","ot2","od2"],"R4":["fa2","rf2","fb2","fd2","r4t0","r4t1"],"Vout":["out","dto","vog","vog0","vog1","vog2","voa","voa:h","voutt0","voutt1"]},"moves":{},"route":[]}},{"id":"t63s8e","scene":"t63s8e","kind":"u63s8rt","lab":{"ax":"温度","ay":"抵抗率","g1":"金属","g2":"半導体","up":"温度が上がる"},"viewbox":"212 137 698 611","band":{"want":"文が正しいか、誤っているか","ans":"文を1つずつ、どの節の決まりかを思い出して照らす","full":"文を1つずつ、どの節の決まりかを思い出して照らす。半導体は価数・キャリア・向き・温度、オペアンプはインピーダンスで見る。"},"narr":{"start":{"co":1,"g1d":1,"g2d":0,"upd":1},"steps":[{"cap":null,"eqp":null,"vid":[37],"sents":[{"text":"文の正誤は、文を1つずつ、習った決まりと照らします。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[37],"sents":[{"text":"半導体の文なら、価数・キャリア・電圧の向き・温度のどれの話かを見ます。","at":{"道筋":1.0},"after":[],"route":1}]},{"cap":null,"eqp":null,"vid":[37],"sents":[{"text":"温度の文なら、このグラフと照らします。半導体は、温度が上がると抵抗率が小さくなります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"答え":1.0},"after":[],"route":2,"move":"g2","emph":["G2","Up"],"ans":true}]}],"groups":{"Ax":["gx","gx:h","gy","gy:h","go","axt0","axt1","ayt0","ayt1"],"G1":["g1","g1t0","g1t1"],"G2":["g2","g2t0","g2t1"],"Up":["upa","upa:h","upt0","upt1"]},"moves":{"g2":{"to":{"g2d":1},"dur":1.0}},"route":[]}},{"id":"t63s8x","scene":"t63s8x","kind":"u63s8rt","lab":{"ax":"温度","ay":"抵抗率","g1":"金属","g2":"半導体","up":"温度が上がる"},"viewbox":"212 137 698 611","band":{"want":"誤っている文","ans":"(2)（真性半導体は温度が上がると抵抗率が小さくなる）"},"narr":{"start":{"co":1,"g1d":1,"g2d":1,"upd":1},"steps":[{"cap":null,"eqp":null,"vid":[37],"sents":[{"text":"誤っている文を、1つ選びます。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[37],"sents":[{"text":"(1) 3価の元素を混ぜると p形です。正しい文です。","at":{"道筋":1.0},"after":[],"route":1},{"text":"(3) 可変容量ダイオードは、逆方向の電圧で空乏層の幅を変えて使います。正しい文です。","at":{},"after":[]},{"text":"(4) 理想オペアンプの出力インピーダンスは 0 です。正しい文です。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[37],"sents":[{"text":"(2) 半導体は、温度が上がると抵抗率が小さくなります。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["G2","Up"]},{"text":"「大きくなる」のは金属です。(2) が誤りです。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["G1"]}]}],"groups":{"Ax":["gx","gx:h","gy","gy:h","go","axt0","axt1","ayt0","ayt1"],"G1":["g1","g1t0","g1t1"],"G2":["g2","g2t0","g2t1"],"Up":["upa","upa:h","upt0","upt1"]},"moves":{},"route":[]}}],"secs":[{"ex":{"text":"図のように、間隔 $4\\,\\mathrm{mm}$ の平行な極板に $200\\,\\mathrm{V}$ を加えた。極板の間の電子に働く力は何 N ですか。ただし、電子の電荷の大きさを $1.6 \\times 10^{-19}\\,\\mathrm{C}$ とする。","fig":{"kind":"u63s1pl","L":{"src":"{V}=200 V","lp":"－","rp":"＋","el":"e","d":"{d}=4 mm","f":"{F}"},"P":{}},"ch":[{"t":"$3.2 \\times 10^{-17}\\,\\mathrm{N}$","v":"w1","why":"電界を出さず、電圧に電荷をかけた（電界が抜けた）"},{"t":"$8 \\times 10^{-15}\\,\\mathrm{N}$","v":"ok","why":""},{"t":"$5 \\times 10^{4}\\,\\mathrm{N}$","v":"w2","why":"電界で止めた（電荷をかけていない）"},{"t":"$8 \\times 10^{-18}\\,\\mathrm{N}$","v":"w3","why":"mm を m に直さずに割った"}],"ans":1}},{"ex":{"text":"真空中で、運動エネルギーが $400\\,\\mathrm{eV}$ の電子の速さが $1.2 \\times 10^{7}\\,\\mathrm{m/s}$ であった。運動エネルギーが $100\\,\\mathrm{eV}$ の時の速さは何 m/s ですか。","fig":{"kind":"u63s2pl","L":{"src":"{V}","lp":"－","rp":"＋","el":"e","go":1,"v":"{v}"},"P":{}},"ch":[{"t":"$3 \\times 10^{6}\\,\\mathrm{m/s}$","v":"w1","why":"√ をとらず、エネルギーと同じ $\\dfrac{1}{4}$ 倍にした"},{"t":"$6 \\times 10^{6}\\,\\mathrm{m/s}$","v":"ok","why":""},{"t":"$2.4 \\times 10^{7}\\,\\mathrm{m/s}$","v":"w2","why":"比を逆にした（$\\sqrt{4}$ 倍）"},{"t":"$4.8 \\times 10^{7}\\,\\mathrm{m/s}$","v":"w3","why":"√ をとらず、比も逆（4 倍）"}],"ans":1}},{"ex":{"text":"図のように、一様な磁界（磁束密度 $B$）に垂直に、電子（質量 $m$・電荷の大きさ $e$）を速さ $v$ で入れたところ、円運動をした。この円運動の角速度 $\\omega$ はどれですか。","fig":{"kind":"u63s3bf","L":{"b":"{B}","bs":"front","el":"e","v":"{v}","va":"right","path":"circle","pa":"ccw","o":"","rr":"{r}"},"P":{}},"ch":[{"t":"$\\dfrac{2\\pi m}{eB}$","v":"t","why":"1周の時間で止めた（$2\\pi$ を割っていない）"},{"t":"$\\dfrac{eB}{m}$","v":"ok","why":""},{"t":"$\\dfrac{mv}{eB}$","v":"r","why":"半径で止めた"},{"t":"$\\dfrac{eB}{2\\pi m}$","v":"f","why":"$2\\pi$ で割った（1秒に回る回数＝周波数）"}],"ans":1}},{"ex":{"text":"図のように、p形半導体の板に右向きの電流を流し、紙面の手前向き（・）の磁界を加えた。正孔が寄るのは、どちらの電極の側ですか。","fig":{"kind":"u63s4hl","L":{"i":"{I}","b":"{B}","bs":"front","car":"hole","side":"down","e1":"①","e2":"②","sb":"p形","v":"{v}","f":"{F}"},"P":{}},"ch":[{"t":"電極①（上）の側","v":"e1","why":"力の向きを逆にした。左手の法則で親指は下"},{"t":"電極②（下）の側","v":"ok","why":""},{"t":"どちらにも寄らない","v":"no","why":"動く電荷が磁界と垂直に動くと、ローレンツ力が働く"},{"t":"紙面の手前","v":"fr","why":"力は電流にも磁界にも垂直。紙面の上で上か下"}],"ans":1}},{"ex":{"text":"図のような可変容量ダイオードに加える逆方向の電圧を大きくしたところ、空乏層の幅が $2$ 倍になった。静電容量は何倍になりますか。","fig":{"kind":"u63s5pn","L":{"p":"p形","n":"n形","dl":"空乏層","sym":1,"a":"A","k":"K","src":"{V}","pol":"rev"},"P":{}},"ch":[{"t":"$2$ 倍","v":"x2","why":"幅に比例とした。$C = \\dfrac{\\varepsilon S}{d}$ で幅は分母"},{"t":"$\\dfrac{1}{2}$ 倍","v":"ok","why":""},{"t":"$1$ 倍（変わらない）","v":"x1","why":"幅の変化を入れていない"},{"t":"$\\dfrac{1}{4}$ 倍","v":"d4","why":"2乗した。$C$ は幅に反比例（1乗）"}],"ans":1}},{"ex":{"text":"図のエミッタ接地のトランジスタで、電流増幅率 $\\beta = 100$、ベース電流 $I_B = 20\\,\\mu\\mathrm{A}$ である。エミッタ電流 $I_E$ は何 mA ですか。","fig":{"kind":"u63s6trc","L":{"ty":"npn","l1":"n","l2":"p","l3":"n","gnd":"emitter","pol1":"+b","pol2":"+c","vbe":"{V}_BE","vce":"{V}_CE","ie":"{I}_E","ic":"{I}_C","ib":"{I}_B","in":"入力","out":"出力"},"P":{}},"ch":[{"t":"$2\\,\\mathrm{mA}$","v":"c","why":"コレクタ電流で止めた（ベース電流を足していない）"},{"t":"$2.02\\,\\mathrm{mA}$","v":"ok","why":""},{"t":"$0.02\\,\\mathrm{mA}$","v":"b","why":"$\\beta$ をかけていない（ベース電流のまま）"},{"t":"$1.98\\,\\mathrm{mA}$","v":"m","why":"ベース電流を引いた。$I_E = I_C + I_B$"}],"ans":1}},{"ex":{"text":"図のように、反転増幅回路を2段につないだ。$V_{in} = 0.5\\,\\mathrm{V}$、$R_1 = 20\\,\\mathrm{k}\\Omega$、$R_2 = 100\\,\\mathrm{k}\\Omega$、$R_3 = 30\\,\\mathrm{k}\\Omega$、$R_4 = 90\\,\\mathrm{k}\\Omega$ のとき、出力の電圧 $V_{out}$ は何 V ですか。オペアンプは理想オペアンプとする。","fig":{"kind":"u63s7op","L":{"vin":"0.5 V","r1":"20 kΩ","r2":"100 kΩ","r3":"30 kΩ","r4":"90 kΩ","v1":"{V}_1","vout":"{V}_out"},"P":{}},"ch":[{"t":"$-2.5\\,\\mathrm{V}$","v":"c1","why":"前の段の出力で止めた"},{"t":"$7.5\\,\\mathrm{V}$","v":"ok","why":""},{"t":"$-7.5\\,\\mathrm{V}$","v":"sg","why":"符号の反転を1回しか数えていない（反転が2回なので正）"},{"t":"$-1.5\\,\\mathrm{V}$","v":"c2","why":"後の段だけで計算した（前の段の増幅が抜けた）"}],"ans":1}},{"ex":{"text":"次のうち、誤っているものはどれですか。","fig":{"kind":"u63s8rt","L":{"ax":"温度","ay":"抵抗率","g1":"金属","g2":"半導体","up":"温度が上がる"},"P":{}},"ch":[{"t":"真性半導体に3価の元素を混ぜると、p形半導体になる","v":"t0","why":"正しい文（41-2）"},{"t":"真性半導体は、温度が上がると抵抗率が大きくなる","v":"f0","why":""},{"t":"可変容量ダイオードは、逆方向の電圧を加えて使う","v":"t7","why":"正しい文（41-7）"},{"t":"理想オペアンプの出力インピーダンスは 0 である","v":"t13","why":"正しい文（43-1）"}],"ans":1}}],"past":[]}};
});
