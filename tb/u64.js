/* 単元64「電子理論のつなぎ（3つ）」（textbook/make_tb.py が作る。手で直さない） */
TB_REG(64, function(H){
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
// ---- 64-1 トランジスタの直流の追い方 の図（※ textbook/gen/make_section.py が textbook/gen/data/u64_s1.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U64S1K = {
  bc: {"vars":[],"items":[{"f":"ln","id":"top","pts":[[300,120],[900,120]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"bot","pts":[[300,760],[900,760]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"pw1","pts":[[900,120],[900,432]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"pwp","pts":[[866,432],[934,432]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"pwm","pts":[[883,450],[917,450]],"w":7,"vis":[],"t":"F"},{"f":"ln","id":"pw2","pts":[[900,450],[900,760]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"vcct","k":"vcc","bases":[[946,440,"start",[1,0]],[854,440,"end",[-1,0]]],"need":"vcc","vis":[],"t":"F","x":854,"y":440,"anc":"end"},{"f":"ln","id":"l1","pts":[[300,120],[300,760]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"r1b","pts":[[280,190],[320,190],[320,350],[280,350]],"w":3,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"ln","id":"r2b","pts":[[280,530],[320,530],[320,690],[280,690]],"w":3,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"lb","id":"r1t","k":"r1","bases":[[260,270,"end",[-1,0]],[340,270,"start",[1,0]]],"need":"r1","vis":[],"t":"F","x":340,"y":270,"anc":"start"},{"f":"lb","id":"r2t","k":"r2","bases":[[260,610,"end",[-1,0]],[340,610,"start",[1,0]]],"need":"r2","vis":[],"t":"F","x":340,"y":610,"anc":"start"},{"f":"ln","id":"bw","pts":[[300,440],[470,440]],"w":3,"vis":[],"t":"F"},{"f":"c","id":"bn","cx":300,"cy":440,"r":7,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"vbt","k":"vb","bases":[[270,440,"end",[-1,0]],[276,404,"end",[-1,-1]]],"o":["vbd"],"need":"vb","vis":[],"t":"F","x":270,"y":440,"anc":"end"},{"f":"ln","id":"trc","pts":[[590,440],[589.4,449.14],[587.61,458.12],[584.67,466.79],[580.62,475],[575.53,482.61],[569.5,489.5],[562.61,495.53],[555,500.62],[546.79,504.67],[538.12,507.61],[529.14,509.4],[520,510],[510.86,509.4],[501.88,507.61],[493.21,504.67],[485,500.62],[477.39,495.53],[470.5,489.5],[464.47,482.61],[459.38,475],[455.33,466.79],[452.39,458.12],[450.6,449.14],[450,440],[450.6,430.86],[452.39,421.88],[455.33,413.21],[459.38,405],[464.47,397.39],[470.5,390.5],[477.39,384.47],[485,379.38],[493.21,375.33],[501.88,372.39],[510.86,370.6],[520,370],[529.14,370.6],[538.12,372.39],[546.79,375.33],[555,379.38],[562.61,384.47],[569.5,390.5],[575.53,397.39],[580.62,405],[584.67,413.21],[587.61,421.88],[589.4,430.86],[590,440]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"bb","pts":[[480,394],[480,486]],"w":7,"vis":[],"t":"F"},{"f":"ln","id":"cl","pts":[[480,418],[580,380],[580,330]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"el","pts":[[480,462],[580,500],[580,560]],"w":3,"vis":[],"t":"F"},{"f":"ar","id":"ea","x0":530,"y0":471,"x1":566,"y1":492,"w":3,"vis":[],"t":"F"},{"f":"ln","id":"cw","pts":[[580,120],[580,330]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"rcb","pts":[[560,160],[600,160],[600,300],[560,300]],"w":3,"fill":"w","close":1,"need":"rc","vis":[],"t":"F"},{"f":"lb","id":"rct","k":"rc","bases":[[620,230,"start",[1,0]],[540,230,"end",[-1,0]]],"need":"rc","vis":[],"t":"F","x":540,"y":230,"anc":"end"},{"f":"c","id":"cn","cx":580,"cy":330,"r":7,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"vct","k":"vc","bases":[[610,330,"start",[1,0]],[610,364,"start",[1,1]]],"o":["vcd"],"need":"vc","vis":[],"t":"F","x":610,"y":330,"anc":"start"},{"f":"ln","id":"ew","pts":[[580,560],[580,760]],"w":3,"vis":[],"t":"F"},{"f":"ln","id":"reb","pts":[[560,600],[600,600],[600,720],[560,720]],"w":3,"fill":"w","close":1,"vis":[],"t":"F"},{"f":"lb","id":"ret","k":"re","bases":[[620,660,"start",[1,0]],[540,660,"end",[-1,0]]],"need":"re","vis":[],"t":"F","x":540,"y":660,"anc":"end"},{"f":"c","id":"en","cx":580,"cy":560,"r":7,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"vet","k":"ve","bases":[[610,560,"start",[1,0]],[610,526,"start",[1,-1]]],"o":["ved"],"need":"ve","vis":[],"t":"F","x":610,"y":560,"anc":"start"},{"f":"ar","id":"ica","x0":650,"y0":170,"x1":650,"y1":250,"w":4,"o":["icd"],"need":"ic","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"ict","k":"ic","bases":[[672,210,"start",[1,0]]],"o":["icd"],"need":"ic","vis":[],"t":"F","x":672,"y":210,"anc":"start"},{"f":"ar","id":"iea","x0":650,"y0":610,"x1":650,"y1":690,"w":4,"o":["ied"],"need":"ie","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"iet","k":"ie","bases":[[672,650,"start",[1,0]]],"o":["ied"],"need":"ie","vis":[],"t":"F","x":672,"y":650,"anc":"start"},{"f":"ar","id":"vbea","x0":440,"y0":570,"x1":440,"y1":464,"w":2,"o":["vbed"],"need":"vbe","vis":[],"t":"F"},{"f":"lb","id":"vbet","k":"vbe","bases":[[424,510,"end",[-1,0]]],"o":["vbed"],"need":"vbe","vis":[],"t":"F","x":424,"y":510,"anc":"end"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU64s1bc(d, p, L){ tbFig_Draw(d, p, L, U64S1K.bc); }
// ---- 64-2 静特性のグラフと負荷線 の図（※ textbook/gen/make_section.py が textbook/gen/data/u64_s2.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U64S2K = {
  ic: {"vars":[],"items":[{"f":"ar","id":"gx","x0":220,"y0":700,"x1":1010,"y1":700,"vis":[],"t":"F"},{"f":"ar","id":"gy","x0":220,"y0":700,"x1":220,"y1":110,"vis":[],"t":"F"},{"f":"tx","id":"go","x":206,"y":726,"s":"0","anc":"end","vis":[],"t":"F"},{"f":"lb","id":"axt","k":"ax","bases":[[1010,666,"end",[0,-1]],[1020,700,"start",[1,0]]],"need":"ax","vis":[],"t":"F","x":1010,"y":660,"anc":"end"},{"f":"lb","id":"ayt","k":"ay","bases":[[220,80,"middle",[0,-1]],[236,100,"start",[1,-1]]],"need":"ay","vis":[],"t":"F","x":236,"y":100,"anc":"start"},{"f":"ln","id":"b1","pts":[[220,700],[250,650],[280,628],[365,625.25],[450,622.5],[535,619.75],[620,617],[705,614.25],[790,611.5],[875,608.75],[960,606]],"w":3,"need":"b1","vis":[],"t":"F"},{"f":"lb","id":"b1t","k":"b1","bases":[[976,588,"end",[0,-1]],[976,644,"end",[0,1]]],"need":"b1","vis":[],"t":"F","x":976,"y":568,"anc":"end"},{"f":"ln","id":"b2","pts":[[220,700],[250,560],[280,538],[365,535.25],[450,532.5],[535,529.75],[620,527],[705,524.25],[790,521.5],[875,518.75],[960,516]],"w":3,"need":"b2","vis":[],"t":"F"},{"f":"lb","id":"b2t","k":"b2","bases":[[976,498,"end",[0,-1]],[976,554,"end",[0,1]]],"need":"b2","vis":[],"t":"F","x":976,"y":478,"anc":"end"},{"f":"ln","id":"b3","pts":[[220,700],[250,470],[280,448],[365,445.25],[450,442.5],[535,439.75],[620,437],[705,434.25],[790,431.5],[875,428.75],[960,426]],"w":3,"need":"b3","vis":[],"t":"F"},{"f":"lb","id":"b3t","k":"b3","bases":[[976,408,"end",[0,-1]],[976,464,"end",[0,1]]],"need":"b3","vis":[],"t":"F","x":976,"y":388,"anc":"end"},{"f":"ln","id":"b4","pts":[[220,700],[250,380],[280,358],[365,355.25],[450,352.5],[535,349.75],[620,347],[705,344.25],[790,341.5],[875,338.75],[960,336]],"w":3,"need":"b4","vis":[],"t":"F"},{"f":"lb","id":"b4t","k":"b4","bases":[[976,318,"end",[0,-1]],[976,374,"end",[0,1]]],"need":"b4","vis":[],"t":"F","x":976,"y":298,"anc":"end"},{"f":"ln","id":"b5","pts":[[220,700],[250,290],[280,268],[365,265.25],[450,262.5],[535,259.75],[620,257],[705,254.25],[790,251.5],[875,248.75],[960,246]],"w":3,"need":"b5","vis":[],"t":"F"},{"f":"lb","id":"b5t","k":"b5","bases":[[976,228,"end",[0,-1]],[976,284,"end",[0,1]]],"need":"b5","vis":[],"t":"F","x":976,"y":208,"anc":"end"},{"f":"ln","id":"ll","pts":[[220,230],[880,700]],"w":5,"o":["lld"],"need":"ll","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"llt","k":"ll","bases":[[720,640,"end",[-1,1]],[660,560,"end",[-1,1]]],"o":["lld"],"need":"ll","vis":[],"t":"F","x":731.31,"y":651.31,"anc":"end"},{"f":"c","id":"pa","cx":220,"cy":230,"r":6,"fill":"k","o":["lld"],"need":"icm","vis":[],"t":"F"},{"f":"lb","id":"icmt","k":"icm","bases":[[200,230,"end",[-1,0]]],"o":["lld"],"need":"icm","vis":[],"t":"F","x":200,"y":230,"anc":"end"},{"f":"c","id":"pb","cx":880,"cy":700,"r":6,"fill":"k","o":["lld"],"need":"vcc","vis":[],"t":"F"},{"f":"lb","id":"vcct","k":"vcc","bases":[[880,740,"middle",[0,1]]],"o":["lld"],"need":"vcc","vis":[],"t":"F","x":880,"y":740,"anc":"middle"},{"f":"c","id":"qc","cx":517.7,"cy":442,"r":10,"fill":"k","o":["qd"],"need":"q","vis":[],"t":"F"},{"f":"lb","id":"qt","k":"q","bases":[[531.7,412,"start",[1,-1]],[503.7,412,"end",[-1,-1]]],"o":["qd"],"need":"q","vis":[],"t":"F","x":540.19,"y":403.51,"anc":"start"},{"f":"ln","id":"qv","pts":[[517.7,454],[517.7,700]],"dash":1,"w":2,"o":["qd"],"need":"vq","vis":[],"t":"F"},{"f":"lb","id":"vqt","k":"vq","bases":[[517.7,740,"middle",[0,1]]],"o":["qd"],"need":"vq","vis":[],"t":"F","x":517.7,"y":740,"anc":"middle"},{"f":"ln","id":"qi","pts":[[505.7,442],[220,442]],"dash":1,"w":2,"o":["qd"],"need":"iq","vis":[],"t":"F"},{"f":"lb","id":"iqt","k":"iq","bases":[[200,442,"end",[-1,0]]],"o":["qd"],"need":"iq","vis":[],"t":"F","x":200,"y":442,"anc":"end"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU64s2ic(d, p, L){ tbFig_Draw(d, p, L, U64S2K.ic); }
// ---- 64-3 斜めのローレンツ力 の図（※ textbook/gen/make_section.py が textbook/gen/data/u64_s3.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U64S3K = {
  bl: {"vars":[],"items":[{"f":"ln","id":"mb0","pts":[[120,200],[920,200]],"w":3,"vis":[],"t":"F"},{"f":"ar","id":"mbh0","x0":216,"y0":200,"x1":246,"y1":200,"sel":"mba","var":{"right":{"x0":216,"y0":200,"x1":246,"y1":200},"left":{"x0":248,"y0":200,"x1":218,"y1":200}},"dflt":"right","vis":[],"t":"F"},{"f":"ln","id":"mb1","pts":[[120,310],[920,310]],"w":3,"vis":[],"t":"F"},{"f":"ar","id":"mbh1","x0":216,"y0":310,"x1":246,"y1":310,"sel":"mba","var":{"right":{"x0":216,"y0":310,"x1":246,"y1":310},"left":{"x0":248,"y0":310,"x1":218,"y1":310}},"dflt":"right","vis":[],"t":"F"},{"f":"ln","id":"mb2","pts":[[120,420],[920,420]],"w":3,"vis":[],"t":"F"},{"f":"ar","id":"mbh2","x0":216,"y0":420,"x1":246,"y1":420,"sel":"mba","var":{"right":{"x0":216,"y0":420,"x1":246,"y1":420},"left":{"x0":248,"y0":420,"x1":218,"y1":420}},"dflt":"right","vis":[],"t":"F"},{"f":"ln","id":"mb3","pts":[[120,530],[920,530]],"w":3,"vis":[],"t":"F"},{"f":"ar","id":"mbh3","x0":216,"y0":530,"x1":246,"y1":530,"sel":"mba","var":{"right":{"x0":216,"y0":530,"x1":246,"y1":530},"left":{"x0":248,"y0":530,"x1":218,"y1":530}},"dflt":"right","vis":[],"t":"F"},{"f":"ln","id":"mb4","pts":[[120,640],[920,640]],"w":3,"vis":[],"t":"F"},{"f":"ar","id":"mbh4","x0":216,"y0":640,"x1":246,"y1":640,"sel":"mba","var":{"right":{"x0":216,"y0":640,"x1":246,"y1":640},"left":{"x0":248,"y0":640,"x1":218,"y1":640}},"dflt":"right","vis":[],"t":"F"},{"f":"lb","id":"mbt","k":"mb","bases":[[910,170,"end",[0,-1]],[930,200,"start",[1,0]]],"need":"mb","vis":[],"t":"F","x":910,"y":170,"anc":"end"},{"f":"ln","id":"cd","pts":[[520,590],[520,250]],"w":8,"sel":"ang","var":{"90":{"pts":[[520,590],[520,250]]},"60":{"pts":[[435,567.22],[605,272.78]]},"30":{"pts":[[372.78,505],[667.22,335]]},"0":{"pts":[[350,420],[690,420]]}},"dflt":"90","col":"#e67700","vis":[],"t":"F"},{"f":"ar","id":"ld","x0":470,"y0":590,"x1":470,"y1":250,"two":1,"w":2,"need":"l","sel":"ang","var":{"90":{"x0":470,"y0":590,"x1":470,"y1":250},"60":{"x0":391.7,"y0":542.22,"x1":561.7,"y1":247.78},"30":{"x0":347.78,"y0":461.7,"x1":642.22,"y1":291.7},"0":{"x0":350,"y0":370,"x1":690,"y1":370}},"dflt":"90","vis":[],"t":"F"},{"f":"lb","id":"lt","k":"l","bases":[[440,420,"end",[-1,0]]],"vbases":{"90":[[440,420,"end",[-1,0]]],"60":[[450.72,380,"end",[-0.87,-0.5]]],"30":[[480,350.72,"end",[-0.5,-0.87]]],"0":[[520,340,"end",[0,-1]]]},"need":"l","sel":"ang","var":{"90":{"x":440,"y":420,"anc":"end"},"60":{"x":450.72,"y":380,"anc":"end"},"30":{"x":480,"y":350.72,"anc":"end"},"0":{"x":520,"y":340,"anc":"end"}},"dflt":"90","vis":[],"t":"F","x":440,"y":420,"anc":"end"},{"f":"ar","id":"ia","x0":520,"y0":303.5,"x1":520,"y1":383.5,"w":5,"need":"i","sel":["ang","ia"],"var":{"90|up":{"x0":520,"y0":383.5,"x1":520,"y1":303.5},"90|down":{"x0":520,"y0":303.5,"x1":520,"y1":383.5},"60|up":{"x0":538.25,"y0":388.39,"x1":578.25,"y1":319.11},"60|down":{"x0":578.25,"y0":319.11,"x1":538.25,"y1":388.39},"30|up":{"x0":551.61,"y0":401.75,"x1":620.89,"y1":361.75},"30|down":{"x0":620.89,"y0":361.75,"x1":551.61,"y1":401.75},"0|up":{"x0":556.5,"y0":420,"x1":636.5,"y1":420},"0|down":{"x0":636.5,"y0":420,"x1":556.5,"y1":420}},"dflt":"90|down","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[560,343.5,"start",[1,0]]],"vbases":{"90|up":[[560,343.5,"start",[1,0]]],"90|down":[[560,343.5,"start",[1,0]]],"60|up":[[592.89,373.75,"start",[0.87,0.5]]],"60|down":[[592.89,373.75,"start",[0.87,0.5]]],"30|up":[[606.25,416.39,"start",[0.5,0.87]]],"30|down":[[606.25,416.39,"start",[0.5,0.87]]],"0|up":[[596.5,460,"start",[0,1]]],"0|down":[[596.5,460,"start",[0,1]]]},"need":"i","sel":["ang","ia"],"var":{"90|up":{"x":760,"y":343.5,"anc":"start"},"90|down":{"x":760,"y":343.5,"anc":"start"},"60|up":{"x":694.01,"y":450.61,"anc":"start"},"60|down":{"x":694.01,"y":450.61,"anc":"start"},"30|up":{"x":540.43,"y":454.39,"anc":"start"},"30|down":{"x":540.43,"y":454.39,"anc":"start"},"0|up":{"x":612.5,"y":580,"anc":"start"},"0|down":{"x":612.5,"y":580,"anc":"start"}},"dflt":"90|down","vis":[],"t":"F","x":560,"y":343.5,"anc":"start"},{"f":"c","id":"fc","cx":730,"cy":365,"r":24,"fill":"w","o":["fd"],"vis":[],"t":"F","sel":["ang","fa"],"var":{"90|front":{"cx":730,"cy":365,"sign":"•"},"90|back":{"cx":730,"cy":365,"sign":"×"},"90|":{"cx":730,"cy":365},"60|front":{"cx":730,"cy":365,"sign":"•"},"60|back":{"cx":730,"cy":365,"sign":"×"},"60|":{"cx":730,"cy":365},"30|front":{"cx":730,"cy":365,"sign":"•"},"30|back":{"cx":730,"cy":365,"sign":"×"},"30|":{"cx":730,"cy":365}},"dflt":"90|"},{"f":"lb","id":"ft","k":"f","bases":[[766,365,"start",[1,0]]],"vbases":{"90":[[766,365,"start",[1,0]],[730,405,"middle",[0,1]]],"60":[[766,365,"start",[1,0]],[730,405,"middle",[0,1]]],"30":[[766,365,"start",[1,0]],[730,405,"middle",[0,1]]]},"o":["fd"],"need":"f","sel":"ang","var":{"90":{"x":766,"y":391,"anc":"start"},"60":{"x":766,"y":391,"anc":"start"},"30":{"x":766,"y":391,"anc":"start"}},"dflt":"90","vis":[],"t":"F","x":766,"y":365,"anc":"start"},{"f":"ln","id":"tha","pts":[[442.78,505],[442.71,501.95],[442.51,498.9],[442.18,495.86],[441.71,492.84],[441.12,489.85],[440.39,486.88],[439.54,483.95],[438.55,481.06],[437.45,478.21],[436.22,475.42],[434.87,472.68],[433.4,470]],"w":3,"o":["thd"],"need":"th","sel":"ang","var":{"90":{"pts":[[520,590],[520,590]]},"60":{"pts":[[505,567.22],[504.73,561.12],[503.94,555.07],[502.61,549.11],[500.78,543.28],[498.44,537.64],[495.62,532.22],[492.34,527.07],[488.62,522.23],[484.5,517.73],[480,513.6],[475.15,509.88],[470,506.6]]},"30":{"pts":[[442.78,505],[442.71,501.95],[442.51,498.9],[442.18,495.86],[441.71,492.84],[441.12,489.85],[440.39,486.88],[439.54,483.95],[438.55,481.06],[437.45,478.21],[436.22,475.42],[434.87,472.68],[433.4,470]]},"0":{"pts":[[350,420],[350,420]]}},"dflt":"30","vis":[],"t":"F"},{"f":"lb","id":"tht","k":"th","bases":[[496.78,483,"start",[1,-0.3]],[522.78,539,"start",[1,0.5]]],"vbases":{"90":[[644,568,"start",[1,-0.3]],[670,624,"start",[1,0.5]]],"60":[[559,545.22,"start",[1,-0.3]],[585,601.22,"start",[1,0.5]]],"30":[[496.78,483,"start",[1,-0.3]],[522.78,539,"start",[1,0.5]]],"0":[[474,398,"start",[1,-0.3]],[500,454,"start",[1,0.5]]]},"o":["thd"],"need":"th","sel":"ang","var":{"90":{"x":672.73,"y":559.38,"anc":"start"},"60":{"x":551.01,"y":669.2,"anc":"start"},"30":{"x":537.09,"y":608.77,"anc":"start"},"0":{"x":678.89,"y":498.72,"anc":"start"}},"dflt":"30","vis":[],"t":"F","x":496.78,"y":483,"anc":"start"},{"f":"ln","id":"cmp","pts":[[667.22,335],[667.22,505]],"dash":1,"w":3,"o":["compd"],"need":"comp","sel":"ang","var":{"90":{"pts":[[520,250],[520,590]]},"60":{"pts":[[605,272.78],[605,567.22]]},"30":{"pts":[[667.22,335],[667.22,505]]},"0":{"pts":[[690,420],[690,420]]}},"dflt":"30","vis":[],"t":"F"},{"f":"lb","id":"compt","k":"comp","bases":[[652.22,585,"end",[-1,0]],[687.22,475,"start",[1,0]]],"o":["compd"],"need":"comp","vis":[],"t":"F","x":608.22,"y":601,"anc":"end"},{"f":"ln","id":"vl","pts":[[372.78,505],[372.78,145]],"dash":1,"w":3,"o":["vld"],"need":"vl","sel":"ang","var":{"90":{"pts":[[520,590],[520,230]]},"60":{"pts":[[435,567.22],[435,207.22]]},"30":{"pts":[[372.78,505],[372.78,145]]},"0":{"pts":[[350,420],[350,60]]}},"dflt":"30","vis":[],"t":"F"},{"f":"lb","id":"vlt","k":"vl","bases":[[352.78,165,"end",[-1,0]]],"o":["vld"],"need":"vl","vis":[],"t":"F","x":352.78,"y":165,"anc":"end"},{"f":"ln","id":"tva","pts":[[450.72,460],[446.5,453.38],[441.72,447.15],[436.42,441.36],[430.63,436.06],[424.4,431.28],[417.78,427.06],[410.81,423.43],[403.56,420.43],[396.07,418.07],[388.4,416.37],[380.62,415.34],[372.78,415]],"w":3,"o":["tvd"],"need":"tv","sel":"ang","var":{"90":{"pts":[[520,590],[520,590]]},"60":{"pts":[[480,489.28],[476.56,487.39],[473.04,485.66],[469.44,484.08],[465.78,482.65],[462.06,481.39],[458.29,480.29],[454.48,479.36],[450.63,478.59],[446.75,477.99],[442.84,477.57],[438.93,477.31],[435,477.22]]},"30":{"pts":[[450.72,460],[446.5,453.38],[441.72,447.15],[436.42,441.36],[430.63,436.06],[424.4,431.28],[417.78,427.06],[410.81,423.43],[403.56,420.43],[396.07,418.07],[388.4,416.37],[380.62,415.34],[372.78,415]]},"0":{"pts":[[440,420],[439.23,408.25],[436.93,396.71],[433.15,385.56],[427.94,375],[421.4,365.21],[413.64,356.36],[404.79,348.6],[395,342.06],[384.44,336.85],[373.29,333.07],[361.75,330.77],[350,330]]}},"dflt":"30","vis":[],"t":"F"},{"f":"lb","id":"tvt","k":"tv","bases":[[402.78,385,"start",[1,-1]]],"o":["tvd"],"need":"tv","vis":[],"t":"F","x":402.78,"y":385,"anc":"start"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU64s3bl(d, p, L){ tbFig_Draw(d, p, L, U64S3K.bl); }
var KINDS = {u64s1bc: tbU64s1bc, u64s2ic: tbU64s2ic, u64s3bl: tbU64s3bl};
// 電流の点の通り道（＋極から出る向き）。点の間隔＝base / I（I＝その道の電流の比）
var FLOWK = {
  // 64-1 の図は電流が流れないので載せない,
  // 64-2 の図は電流が流れないので載せない,
  // 64-3 の図は電流が流れないので載せない
};

// 64-1 トランジスタの直流の追い方 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u64_s1.py から作った。手で直さない（データを直して作り直す）。）
function tbU64s1_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU64s1_ratio(a){ var g = a.reduce(function(x, y){ return tbU64s1_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU64s1_par(a, b){ return a * b / (a + b); }
function tbU64s1_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU64s1_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU64s1_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU64s1_Qiex(r){
  var gcd = tbU64s1_gcd, ratio = tbU64s1_ratio, par = tbU64s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var vcc = pick(r, [9,10,12,15,18,20,24]);
    var R1 = pick(r, [1,2,3,4,5,6,8,10,12,15,20,30,40,50]);
    var R2 = pick(r, [1,2,3,4,5,6,8,10,12,15,20,30,40,50]);
    var RE = pick(r, [0.5,1,1.5,2,2.5,3,4,5]);
    var vbe = pick(r, [0.6,0.7]);
    var VB = (vcc * R2 / (R1 + R2));
    var VE = (vcc * R2 / (R1 + R2) - vbe);
    if (!(nice(VB) && VB >= 1.5 && VB <= vcc / 2 && nice(VE / RE) && VE / RE >= 0.2 && VE / RE <= 10)) continue;
    var ok = (VE / RE);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU64s1_three4(ok, [{x: (VE), why: "エミッタの電位で止めた（$R_E$ で割っていない）", w: 0, cut: 1}, {x: ((vcc - vbe) / RE), why: "分圧をせず、電源の電圧から $V_{BE}$ を引いた", w: 1, cut: 1}, {x: (VB / RE), why: "$V_{BE}$ を引いていない", w: 2, cut: 0}, {x: ((VB + vbe) / RE), why: "$V_{BE}$ を足した（エミッタはベースより低い）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "mA", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u64s1iex", text: "図の回路で、$V_{CC} = " + qv(vcc, "V") + "$、$R_1 = " + qv(R1, "kO") + "$、$R_2 = " + qv(R2, "kO") + "$、$R_E = " + qv(RE, "kO") + "$、$V_{BE} = " + qv(vbe, "V") + "$ です。エミッタ電流 $I_E$ は何 mA ですか。ベース電流はとても小さいので、考えないものとします。", fig: {kind: "u64s1bc", L: tbU64s1_fig({"vcc":"{V}_CC","r1":"{R}_1","r2":"{R}_2","rc":"{R}_C","re":"{R}_E","vb":"{V}_B","ve":"{V}_E","vc":"{V}_C","ic":"{I}_C","ie":"{I}_E","vbe":"{V}_BE"}, [["vcc", qf(vcc, "V")], ["r1", qf(R1, "kO")], ["r2", qf(R2, "kO")], ["re", qf(RE, "kO")], ["rc", null], ["ie", "{I}_E=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$V_B = " + fmt(vcc) + " \\times \\dfrac{" + fmt(R2) + "}{" + fmt(R1) + " + " + fmt(R2) + "} = " + qv(VB, "V") + "$　$V_E = " + fmt(VB) + " - " + fmt(vbe) + " = " + qv(VE, "V") + "$", "$I_E = \\dfrac{" + fmt(VE) + "\\,\\mathrm{V}}{" + fmt(RE) + "\\,\\mathrm{k}\\Omega} = " + qv(ok, "mA") + "$"], chk: {form: "u64s1iex", p: {vcc: vcc, R1: R1, R2: R2, RE: RE, vbe: vbe}}};
  }
  throw new Error("u64s1iex：条件に合う数字が見つからない");
}
function tbU64s1_Qvcx(r){
  var gcd = tbU64s1_gcd, ratio = tbU64s1_ratio, par = tbU64s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var vcc = pick(r, [9,10,12,15,18,20,24]);
    var R1 = pick(r, [1,2,3,4,5,6,8,10,12,15,20,30,40,50]);
    var R2 = pick(r, [1,2,3,4,5,6,8,10,12,15,20,30,40,50]);
    var RE = pick(r, [0.5,1,1.5,2,2.5,3,4,5]);
    var RC = pick(r, [1,2,3,4,5,6,8,10]);
    var vbe = pick(r, [0.6,0.7]);
    var VB = (vcc * R2 / (R1 + R2));
    var VE = (vcc * R2 / (R1 + R2) - vbe);
    var IE = ((vcc * R2 / (R1 + R2) - vbe) / RE);
    if (!(nice(VB) && VB >= 1.5 && VB <= vcc / 2 && nice(IE) && IE >= 0.2 && nice(RC * IE) && vcc - RC * IE - VE >= 1 && nice(vcc - RC * IE))) continue;
    var ok = (vcc - RC * IE);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU64s1_three4(ok, [{x: (RC * IE), why: "$R_C$ の電圧で止めた（電源の電圧から引いていない）", w: 0, cut: 1}, {x: (VE), why: "エミッタの電位で止めた", w: 1, cut: 1}, {x: (vcc - RC * VB / RE), why: "$V_{BE}$ を引かずに電流を出した", w: 2, cut: 0}, {x: (vcc - RC * IE - VE), why: "$V_{CE}$ を出した（コレクタの電位は接地から測る）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u64s1vcx", text: "図の回路で、$V_{CC} = " + qv(vcc, "V") + "$、$R_1 = " + qv(R1, "kO") + "$、$R_2 = " + qv(R2, "kO") + "$、$R_C = " + qv(RC, "kO") + "$、$R_E = " + qv(RE, "kO") + "$、$V_{BE} = " + qv(vbe, "V") + "$ です。コレクタの電位 $V_C$ は何 V ですか。ベース電流はとても小さいので、考えないものとします。", fig: {kind: "u64s1bc", L: tbU64s1_fig({"vcc":"{V}_CC","r1":"{R}_1","r2":"{R}_2","rc":"{R}_C","re":"{R}_E","vb":"{V}_B","ve":"{V}_E","vc":"{V}_C","ic":"{I}_C","ie":"{I}_E","vbe":"{V}_BE"}, [["vcc", qf(vcc, "V")], ["r1", qf(R1, "kO")], ["r2", qf(R2, "kO")], ["rc", qf(RC, "kO")], ["re", qf(RE, "kO")], ["vc", "{V}_C=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$V_B = " + qv(VB, "V") + "$　$V_E = " + qv(VE, "V") + "$　$I_C \\fallingdotseq I_E = \\dfrac{" + fmt(VE) + "}{" + fmt(RE) + "} = " + qv(IE, "mA") + "$", "$V_C = " + fmt(vcc) + " - " + fmt(RC) + " \\times " + fmt(IE) + " = " + qv(ok, "V") + "$"], chk: {form: "u64s1vcx", p: {vcc: vcc, R1: R1, R2: R2, RE: RE, RC: RC, vbe: vbe}}};
  }
  throw new Error("u64s1vcx：条件に合う数字が見つからない");
}
function tbU64s1_Qrex(r){
  var gcd = tbU64s1_gcd, ratio = tbU64s1_ratio, par = tbU64s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var vcc = pick(r, [9,10,12,15,18,20,24]);
    var R1 = pick(r, [1,2,3,4,5,6,8,10,12,15,20,30,40,50]);
    var R2 = pick(r, [1,2,3,4,5,6,8,10,12,15,20,30,40,50]);
    var RE = pick(r, [0.5,1,1.5,2,2.5,3,4,5]);
    var vbe = pick(r, [0.6,0.7]);
    var VB = (vcc * R2 / (R1 + R2));
    var VE = (vcc * R2 / (R1 + R2) - vbe);
    var IE = ((vcc * R2 / (R1 + R2) - vbe) / RE);
    if (!(nice(VB) && VB >= 1.5 && VB <= vcc / 2 && nice(IE) && IE >= 0.2 && IE <= 10)) continue;
    var ok = (RE);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU64s1_three4(ok, [{x: (VB / IE), why: "$V_{BE}$ を引いていない", w: 0, cut: 0}, {x: ((vcc - vbe) / IE), why: "分圧をせず、電源の電圧から $V_{BE}$ を引いた", w: 1, cut: 1}, {x: (VE), why: "エミッタの電位で止めた（電流で割っていない）", w: 2, cut: 1}, {x: (VE * IE), why: "割る所をかけた", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "kO", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u64s1rex", text: "図の回路で、$V_{CC} = " + qv(vcc, "V") + "$、$R_1 = " + qv(R1, "kO") + "$、$R_2 = " + qv(R2, "kO") + "$、$V_{BE} = " + qv(vbe, "V") + "$ です。エミッタ電流を $" + qv(IE, "mA") + "$ にするには、$R_E$ を何 kΩ にすればよいですか。ベース電流はとても小さいので、考えないものとします。", fig: {kind: "u64s1bc", L: tbU64s1_fig({"vcc":"{V}_CC","r1":"{R}_1","r2":"{R}_2","rc":"{R}_C","re":"{R}_E","vb":"{V}_B","ve":"{V}_E","vc":"{V}_C","ic":"{I}_C","ie":"{I}_E","vbe":"{V}_BE"}, [["vcc", qf(vcc, "V")], ["r1", qf(R1, "kO")], ["r2", qf(R2, "kO")], ["re", "{R}_E=?"], ["rc", null], ["ie", qf(IE, "mA")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$V_B = " + qv(VB, "V") + "$　$V_E = " + fmt(VB) + " - " + fmt(vbe) + " = " + qv(VE, "V") + "$", "$R_E = \\dfrac{" + fmt(VE) + "\\,\\mathrm{V}}{" + fmt(IE) + "\\,\\mathrm{mA}} = " + qv(ok, "kO") + "$"], chk: {form: "u64s1rex", p: {vcc: vcc, R1: R1, R2: R2, RE: RE, vbe: vbe}}};
  }
  throw new Error("u64s1rex：条件に合う数字が見つからない");
}
// 64-2 静特性のグラフと負荷線 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u64_s2.py から作った。手で直さない（データを直して作り直す）。）
function tbU64s2_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU64s2_ratio(a){ var g = a.reduce(function(x, y){ return tbU64s2_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU64s2_par(a, b){ return a * b / (a + b); }
function tbU64s2_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU64s2_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU64s2_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU64s2_Qicq(r){
  var gcd = tbU64s2_gcd, ratio = tbU64s2_ratio, par = tbU64s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var vcc = pick(r, [6,9,10,12,15]);
    var RL = pick(r, [1,1.5,2,2.5,3,4,5]);
    var vce = pick(r, [1,1.5,2,3,4,4.5,5,6,7.5,8]);
    var Icm = (vcc / RL);
    if (!(vce < vcc - 0.5 && nice(vcc / RL) && nice((vcc - vce) / RL) && (vcc - vce) / RL >= 0.2)) continue;
    var ok = ((vcc - vce) / RL);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU64s2_three4(ok, [{x: (vcc / RL), why: "$V_{CE}$ を引いていない（縦の軸の点のまま）", w: 0, cut: 1}, {x: (vcc - vce), why: "$R_L$ で割っていない（$R_L$ の電圧で止めた）", w: 1, cut: 1}, {x: (vce / RL), why: "$V_{CE}$ を $R_L$ の電圧とした", w: 2, cut: 0}, {x: ((vcc + vce) / RL), why: "$V_{CE}$ を足した", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "mA", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u64s2icq", text: "図の負荷線は、$V_{CC} = " + qv(vcc, "V") + "$、$R_L = " + qv(RL, "kO") + "$ の回路のものです。動作点 P の $V_{CE}$ が $" + qv(vce, "V") + "$ のとき、コレクタ電流 $I_C$ は何 mA ですか。", fig: {kind: "u64s2ic", L: tbU64s2_fig({"ax":"{V}_CE","ay":"{I}_C","b1":null,"b2":null,"b3":null,"b4":null,"b5":null,"ll":"負荷線","vcc":"{V}_CC","icm":"","q":"P","vq":"","iq":""}, [["vcc", qf(vcc, "V")], ["icm", qf(Icm, "mA")], ["vq", qf(vce, "V")], ["iq", "{I}_C=?"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["負荷線：$V_{CC} = R_L I_C + V_{CE}$", "$I_C = \\dfrac{" + fmt(vcc) + " - " + fmt(vce) + "}{" + fmt(RL) + "} = " + qv(ok, "mA") + "$"], chk: {form: "u64s2icq", p: {vcc: vcc, RL: RL, vce: vce}}};
  }
  throw new Error("u64s2icq：条件に合う数字が見つからない");
}
function tbU64s2_Qibq(r){
  var gcd = tbU64s2_gcd, ratio = tbU64s2_ratio, par = tbU64s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var vcc = pick(r, [6,9,10,12,15]);
    var RL = pick(r, [1,1.5,2,2.5,3,4,5]);
    var vce = pick(r, [1,1.5,2,3,4,4.5,5,6]);
    var be = pick(r, [50,80,100,120,150,200,250]);
    var Icm = (vcc / RL);
    var ICq = ((vcc - vce) / RL);
    if (!(vce < vcc - 0.5 && nice(vcc / RL) && nice((vcc - vce) / RL) && nice((vcc - vce) / RL * 1000 / be) && nice(vcc / RL * 1000 / be))) continue;
    var ok = ((vcc - vce) / RL * 1000 / be);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU64s2_three4(ok, [{x: (vcc / RL * 1000 / be), why: "$V_{CE}$ を引かず、縦の軸の点の電流を $\\beta$ で割った", w: 0, cut: 1}, {x: ((vcc - vce) / RL), why: "コレクタ電流で止めた（$\\beta$ で割っていない）", w: 1, cut: 1}, {x: ((vcc - vce) / RL / be), why: "mA を μA に直していない", w: 2, cut: 0}, {x: (vce / RL * 1000 / be), why: "$V_{CE}$ を $R_L$ の電圧とした", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u64s2ibq", text: "図の負荷線は、$V_{CC} = " + qv(vcc, "V") + "$、$R_L = " + qv(RL, "kO") + "$ の回路のものです。動作点 P の $V_{CE}$ が $" + qv(vce, "V") + "$、電流増幅率が $\\beta = " + fmt(be) + "$ のとき、動作点のベース電流は何 μA ですか。", fig: {kind: "u64s2ic", L: tbU64s2_fig({"ax":"{V}_CE","ay":"{I}_C","b1":null,"b2":null,"b3":null,"b4":null,"b5":null,"ll":"負荷線","vcc":"{V}_CC","icm":"","q":"P","vq":"","iq":""}, [["vcc", qf(vcc, "V")], ["icm", qf(Icm, "mA")], ["vq", qf(vce, "V")], ["iq", "{I}_C"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_C = \\dfrac{" + fmt(vcc) + " - " + fmt(vce) + "}{" + fmt(RL) + "} = " + qv(ICq, "mA") + "$", "$I_B = \\dfrac{I_C}{\\beta} = \\dfrac{" + fmt(ICq) + "\\,\\mathrm{mA}}{" + fmt(be) + "} = " + fmt(ok) + "\\,\\mu\\mathrm{A}$"], chk: {form: "u64s2ibq", p: {vcc: vcc, RL: RL, vce: vce, be: be}}};
  }
  throw new Error("u64s2ibq：条件に合う数字が見つからない");
}
function tbU64s2_Qrbq(r){
  var gcd = tbU64s2_gcd, ratio = tbU64s2_ratio, par = tbU64s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var vcc = pick(r, [6,9,10,12,15]);
    var RL = pick(r, [1,1.5,2,2.5,3,4,5]);
    var vce = pick(r, [1.5,2,3,4,4.5,5,6]);
    var be = pick(r, [50,80,100,120,150,200,250]);
    var vbe = pick(r, [0.6,0.7]);
    var Icm = (vcc / RL);
    var ICq = ((vcc - vce) / RL);
    var IB = ((vcc - vce) / RL * 1000 / be);
    if (!(vce < vcc - 0.5 && nice(vcc / RL) && nice(ICq) && nice(IB) && nice(1000 * (vcc - vbe) / IB) && nice((vcc - vbe) / ICq) && nice(1000 * vcc / IB))) continue;
    var ok = (1000 * (vcc - vbe) / IB);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU64s2_three4(ok, [{x: ((vcc - vbe) / ICq), why: "コレクタ電流で割った（$\\beta$ で割ってベース電流にしていない）", w: 0, cut: 1}, {x: (vcc - vbe), why: "$R_B$ の電圧で止めた（電流で割っていない）", w: 1, cut: 1}, {x: (1000 * vcc / IB), why: "$V_{BE}$ を引いていない", w: 2, cut: 0}, {x: (1000 * (vcc - vce) / IB), why: "$V_{CE}$ を引いた（ベースの側は $V_{BE}$）", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "kO", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u64s2rbq", text: "図の負荷線は、$V_{CC} = " + qv(vcc, "V") + "$、$R_L = " + qv(RL, "kO") + "$ の回路のものです。この回路はベースを抵抗 $R_B$ で電源 $V_{CC}$ につないでいます。動作点 P の $V_{CE}$ が $" + qv(vce, "V") + "$、$\\beta = " + fmt(be) + "$、$V_{BE} = " + qv(vbe, "V") + "$ のとき、$R_B$ は何 kΩ ですか。", fig: {kind: "u64s2ic", L: tbU64s2_fig({"ax":"{V}_CE","ay":"{I}_C","b1":null,"b2":null,"b3":null,"b4":null,"b5":null,"ll":"負荷線","vcc":"{V}_CC","icm":"","q":"P","vq":"","iq":""}, [["vcc", qf(vcc, "V")], ["icm", qf(Icm, "mA")], ["vq", qf(vce, "V")], ["iq", "{I}_C"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$I_C = " + qv(ICq, "mA") + "$　$I_B = \\dfrac{" + fmt(ICq) + "\\,\\mathrm{mA}}{" + fmt(be) + "} = " + fmt(IB) + "\\,\\mu\\mathrm{A}$", "$R_B = \\dfrac{" + fmt(vcc) + " - " + fmt(vbe) + "}{" + fmt(IB) + " \\times 10^{-6}} = " + qv(ok, "kO") + "$"], chk: {form: "u64s2rbq", p: {vcc: vcc, RL: RL, vce: vce, be: be, vbe: vbe}}};
  }
  throw new Error("u64s2rbq：条件に合う数字が見つからない");
}
// 64-3 斜めのローレンツ力 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u64_s3.py から作った。手で直さない（データを直して作り直す）。）
function tbU64s3_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU64s3_ratio(a){ var g = a.reduce(function(x, y){ return tbU64s3_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU64s3_par(a, b){ return a * b / (a + b); }
function tbU64s3_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU64s3_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU64s3_three4(ok, cands){ var v = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (isFinite(z.x) && nice(z.x) && x > 0 && distinct([ok].concat(v.map(function(w){ return w.x; }), [x]))) v.push({x: x, why: z.why, w: z.w, cut: z.cut}); });
  for (var a = 0; a < v.length; a++) for (var b = a + 1; b < v.length; b++) for (var c = b + 1; c < v.length; c++) {
    var s = [v[a], v[b], v[c]]; if (s.filter(function(z){ return z.cut; }).length >= 2) return s; }
  return null; }
function tbU64s3_Qfsn(r){
  var gcd = tbU64s3_gcd, ratio = tbU64s3_ratio, par = tbU64s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var q = pick(r, [1,2,3,4,5]);
    var v = pick(r, [2,3,4,5,6,8,10]);
    var B = pick(r, [0.5,1,1.5,2,3]);
    var th = pick(r, [30,90]);
    var s = (th == 30 ? 0.5 : 1);
    if (!(nice(q * v * B * (th == 30 ? 0.5 : 1)) && q * v * B * (th == 30 ? 0.5 : 1) >= 1)) continue;
    var ok = (q * v * B * s);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU64s3_three4(ok, [{x: (q * v * B), why: "$\\sin\\theta$ をかけていない", w: 0, cut: 1}, {x: (v * B * s), why: "電荷をかけていない", w: 1, cut: 1}, {x: (q * B * s), why: "速さをかけていない", w: 2, cut: 1}, {x: (q * v * B / s), why: "$\\sin\\theta$ で割った", w: 3, cut: 0}]);
    if (!_w) continue;
    var _c = num(r, null, "N", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u64s3fsn", text: "図のように、磁束密度 $" + qv(B, "T") + "$ の一様な磁界と $" + fmt(th) + "^\\circ$ の向きに、$" + qv(q, "C") + "$ の電荷が速さ $" + fmt(v) + "\\,\\mathrm{m/s}$ で動いています。電荷に働く力は何 N ですか。ただし $\\sin 30^\\circ = 0.5$ とします。", fig: {kind: "u64s3bl", L: tbU64s3_fig({"mb":"{B}","mba":"right","l":null,"ang":30,"i":"{v}","ia":"up","f":"{F}","fa":"back","th":"{θ}","comp":""}, [["mb", qf(B, "T")], ["ang", fmt(th)], ["th", fmt(th) + "°"], ["i", "{v}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$F = qvB\\sin\\theta$（$\\sin " + fmt(th) + "^\\circ = " + fmt(s) + "$）", "$F = " + fmt(q) + " \\times " + fmt(v) + " \\times " + fmt(B) + " \\times " + fmt(s) + " = " + qv(ok, "N") + "$"], chk: {form: "u64s3fsn", p: {q: q, v: v, B: B, th: th}}};
  }
  throw new Error("u64s3fsn：条件に合う数字が見つからない");
}
function tbU64s3_Qvsn(r){
  var gcd = tbU64s3_gcd, ratio = tbU64s3_ratio, par = tbU64s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var q = pick(r, [1,2,3,4,5]);
    var v = pick(r, [2,3,4,5,6,8,10,12,20]);
    var B = pick(r, [0.5,1,1.5,2,3]);
    var th = pick(r, [30,90]);
    var s = (th == 30 ? 0.5 : 1);
    var Fv = (q * v * B * (th == 30 ? 0.5 : 1));
    if (!(nice(Fv) && Fv >= 1 && nice(Fv / (q * B)) && nice(Fv / B / (th == 30 ? 0.5 : 1)))) continue;
    var ok = (v);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU64s3_three4(ok, [{x: (Fv / (q * B)), why: "$\\sin\\theta$ で割っていない", w: 0, cut: 1}, {x: (Fv / (B * s)), why: "電荷で割っていない", w: 1, cut: 1}, {x: (Fv * s / (q * B)), why: "$\\sin\\theta$ で割らずにかけた", w: 2, cut: 0}, {x: (Fv / (q * s)), why: "磁束密度で割っていない", w: 3, cut: 1}]);
    if (!_w) continue;
    var _c = num(r, null, "1", ok, _w);
    _c.ch.forEach(function(c){ _w.forEach(function(z){ if (!c.ok && c.v === z.x) { c.w = z.w; c.cut = z.cut; } }); });
    return {form: "u64s3vsn", text: "図のように、磁束密度 $" + qv(B, "T") + "$ の一様な磁界と $" + fmt(th) + "^\\circ$ の向きに、$" + qv(q, "C") + "$ の電荷が動いています。電荷に働く力が $" + qv(Fv, "N") + "$ のとき、電荷の速さは何 m/s ですか。ただし $\\sin 30^\\circ = 0.5$ とします。", fig: {kind: "u64s3bl", L: tbU64s3_fig({"mb":"{B}","mba":"right","l":null,"ang":30,"i":"{v}","ia":"up","f":"{F}","fa":"back","th":"{θ}","comp":""}, [["mb", qf(B, "T")], ["ang", fmt(th)], ["th", fmt(th) + "°"], ["i", "{v}=?"], ["f", "{F}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$v = \\dfrac{F}{qB\\sin\\theta}$", "$v = \\dfrac{" + fmt(Fv) + "}{" + fmt(q) + " \\times " + fmt(B) + " \\times " + fmt(s) + "} = " + fmt(ok) + "\\,\\mathrm{m/s}$"], chk: {form: "u64s3vsn", p: {q: q, v: v, B: B, th: th}}};
  }
  throw new Error("u64s3vsn：条件に合う数字が見つからない");
}
function tbU64s3_Qfdr(r){
  var gcd = tbU64s3_gcd, ratio = tbU64s3_ratio, par = tbU64s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var sg = pick(r, [1,2]);
    var u = pick(r, [1,2]);
    var m = pick(r, [1,2]);
    var qn = (['正', '負'][sg - 1]);
    var ia = (['up', 'down'][u - 1]);
    var uw = (['上', '下'][u - 1]);
    var mba = (['right', 'left'][m - 1]);
    var mw = (['右', '左'][m - 1]);
    var z = ((sg == 1 ? 1 : -1) * (u == 1 ? 1 : -1) * (m == 1 ? 1 : -1));
    var a0 = ((sg == 1 ? 1 : -1) * (u == 1 ? 1 : -1) * (m == 1 ? 1 : -1) > 0 ? '紙面の奥' : '紙面の手前');
    var a1 = ((sg == 1 ? 1 : -1) * (u == 1 ? 1 : -1) * (m == 1 ? 1 : -1) > 0 ? '紙面の手前' : '紙面の奥');
    var y1 = (sg == 2 ? '負の電荷は、左手の法則の向きと逆' : '左手の法則で、中指を動く向き、人差し指を磁界に向ける');
    var _c = choices(r, [{t: String(a0), v: String(a0)}, {t: String(a1), v: String(a1), why: String(y1)}, {t: "磁界の向き", v: "b", why: "力は磁界にも動く向きにも垂直"}, {t: "動く向き", v: "v", why: "力は動く向きに垂直"}]);
    return {form: "u64s3fdr", text: "図のように、磁界（" + String(mw) + "向き）と $30^\\circ$ の向きに、" + String(qn) + "の電荷が斜め" + String(uw) + "へ動いています。電荷に働く力の向きはどれですか。", fig: {kind: "u64s3bl", L: tbU64s3_fig({"mb":"{B}","mba":"right","l":null,"ang":30,"i":"{v}","ia":"up","f":"{F}","fa":"back","th":"{θ}","comp":""}, [["mba", String(mba)], ["ia", String(ia)], ["i", "{v}"], ["f", null], ["fa", null], ["th", "30°"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["左手の法則：中指＝正の電荷の動く向き・人差し指＝磁界・親指＝力（負の電荷は逆）", "答えは" + String(a0)], chk: {form: "u64s3fdr", p: {sg: sg, u: u, m: m}}};
  }
  throw new Error("u64s3fdr：条件に合う数字が見つからない");
}
var GEN = {
  // 64-1 トランジスタの直流の追い方
  1: function(r, lv){ return pick(r, lv && {b: [tbU64s1_Qiex, tbU64s1_Qiex, tbU64s1_Qiex], c: [tbU64s1_Qvcx, tbU64s1_Qvcx], a: [tbU64s1_Qrex, tbU64s1_Qrex]}[lv] || [tbU64s1_Qiex, tbU64s1_Qiex, tbU64s1_Qiex, tbU64s1_Qvcx, tbU64s1_Qvcx, tbU64s1_Qrex, tbU64s1_Qrex])(r); },
  // 64-2 静特性のグラフと負荷線
  2: function(r, lv){ return pick(r, lv && {b: [tbU64s2_Qicq, tbU64s2_Qicq, tbU64s2_Qicq], c: [tbU64s2_Qibq, tbU64s2_Qibq], a: [tbU64s2_Qrbq, tbU64s2_Qrbq]}[lv] || [tbU64s2_Qicq, tbU64s2_Qicq, tbU64s2_Qicq, tbU64s2_Qibq, tbU64s2_Qibq, tbU64s2_Qrbq, tbU64s2_Qrbq])(r); },
  // 64-3 斜めのローレンツ力
  3: function(r, lv){ return pick(r, lv && {b: [tbU64s3_Qfsn, tbU64s3_Qfsn, tbU64s3_Qfsn], c: [tbU64s3_Qvsn, tbU64s3_Qvsn], a: [tbU64s3_Qfdr, tbU64s3_Qfdr]}[lv] || [tbU64s3_Qfsn, tbU64s3_Qfsn, tbU64s3_Qfsn, tbU64s3_Qvsn, tbU64s3_Qvsn, tbU64s3_Qfdr, tbU64s3_Qfdr])(r); }
};

return {kinds: KINDS, flowk: FLOWK, gen: GEN, data: {"slides":[{"id":"t64s1e","scene":"t64s1e","kind":"u64s1bc","lab":{"vcc":"{V}_CC","r1":"{R}_1","r2":"{R}_2","rc":"{R}_C","re":"{R}_E","vb":"{V}_B","ve":"{V}_E","vc":"{V}_C","ic":"{I}_C","ie":"{I}_E","vbe":"{V}_BE"},"viewbox":"213 108 735 664","band":{"want":"コレクタの電位 $V_C$","ans":"$V_B$ → $V_E = V_B - V_{BE}$ → $I_E = \\dfrac{V_E}{R_E}$ → $V_C = V_{CC} - R_C I_C$","full":"分圧で V_B。エミッタは V_BE だけ低い。R_E の電流が I_E で、I_C はほぼ同じ。V_C は V_CC から R_C の電圧を引く。"},"narr":{"start":{"co":1,"vbd":0,"ved":0,"ied":0,"icd":0,"vcd":0,"vbed":0},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"直流の電位と電流を、ベースから順に追います。","at":{},"after":[]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"ベース電流はとても小さいので、$R_1$ と $R_2$ の分圧で、ベースの電位が決まります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"move":"vb","emph":["R1","R2","Vb","Vcc"],"eq":[{"cont":false,"items":[["V_B = V_{CC} \\times \\dfrac{R_2}{R_1 + R_2}"]]}],"emphPre":["R1","R2","Vb"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"エミッタは、ベースより $V_{BE}$（約 $0.6\\,\\mathrm{V}$）低くなります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"move":"ve","emph":["Ve","Vbe","Vb"],"eq":[{"cont":false,"items":[["V_E = V_B - V_{BE}"]]}],"emphPre":["Ve","Vbe"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"$R_E$ の電圧が $V_E$ なので、エミッタ電流はオームの法則で出ます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"move":"ie","emph":["Re","Ie","Ve"],"eq":[{"cont":false,"items":[["I_E = \\dfrac{V_E}{R_E}"]]}]},{"text":"ベース電流は小さいので、コレクタ電流はエミッタ電流とほぼ同じです。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["Ic","Ie"],"eq":[{"cont":false,"items":[["I_C \\fallingdotseq I_E"]]}]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"コレクタの電位は、電源の電圧から $R_C$ の電圧を引きます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":4,"move":"vc","emph":["Rc","Vc","Ic","Vcc"],"eq":[{"cont":false,"items":[["V_C = V_{CC} - R_C I_C"]]}],"emphPre":["Rc","Vc"]},{"text":"〖前の電位が分からないと次の電流は出ない〗ので、ベースから順に進みます。","at":{"答え":1.0},"after":[],"ans":true}]}],"groups":{"Vcc":["top","bot","pw1","pwp","pwm","pw2","vcct0","vcct1"],"R1":["l1","r1b","r1t0","r1t1"],"R2":["r2b","r2t0","r2t1"],"Tr":["bw","trc","bb","cl","el","ea","ea:h"],"Vb":["bn","vbt0","vbt1"],"Rc":["cw","rcb","rct0","rct1"],"Vc":["cn","vct0","vct1"],"Re":["ew","reb","ret0","ret1"],"Ve":["en","vet0","vet1"],"Ic":["ica","ica:h","ict0","ict1"],"Ie":["iea","iea:h","iet0","iet1"],"Vbe":["vbea","vbea:h","vbet0","vbet1"]},"moves":{"vb":{"to":{"vbd":1},"dur":0.5},"ve":{"to":{"ved":1,"vbed":1},"dur":0.5},"ie":{"to":{"ied":1},"dur":0.5},"vc":{"to":{"icd":1,"vcd":1},"dur":0.5}},"route":[]}},{"id":"t64s1x","scene":"t64s1x","kind":"u64s1bc","lab":{"vcc":"12 V","r1":"10 kΩ","r2":"2 kΩ","rc":"4 kΩ","re":"1 kΩ","vb":"{V}_B","ve":"{V}_E","vc":"{V}_C","ic":"{I}_C","ie":"{I}_E","vbe":"{V}_BE"},"viewbox":"213 108 735 664","band":{"want":"コレクタの電位 $V_C$","known":"$V_{BE} = 0.6\\,\\mathrm{V}$","ans":"$6.4\\,\\mathrm{V}$"},"narr":{"start":{"co":1,"vbd":1,"ved":1,"ied":1,"icd":1,"vcd":1,"vbed":1},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"求めるのは、コレクタの電位です。","at":{"強調":1.0},"after":[],"emph":["Vc"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"$V_B = 12 \\times \\dfrac{2}{10 + 2}$ $= 2\\,\\mathrm{V}$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["R1","R2","Vb"],"eq":[{"cont":false,"items":[["V_B = 2\\,\\mathrm{V}"]]}]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"$V_E = 2 - 0.6$ $= 1.4\\,\\mathrm{V}$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Ve","Vbe"],"eq":[{"cont":false,"items":[["V_E = 1.4\\,\\mathrm{V}"]]}]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"$I_E = \\dfrac{1.4\\,\\mathrm{V}}{1\\,\\mathrm{k}\\Omega}$ $= 1.4\\,\\mathrm{mA}$ で、$I_C$ もほぼ同じです。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"emph":["Re","Ie","Ic"],"eq":[{"cont":false,"items":[["I_C \\fallingdotseq 1.4\\,\\mathrm{mA}"]]}]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"$R_C$ の電圧は $4 \\times 1.4 = 5.6\\,\\mathrm{V}$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":4,"emph":["Rc","Vc"],"eq":[{"cont":false,"items":[["V_C = 12 - 5.6 = 6.4\\,\\mathrm{V}"]]}],"ans":true}]}],"groups":{"Vcc":["top","bot","pw1","pwp","pwm","pw2","vcct0","vcct1"],"R1":["l1","r1b","r1t0","r1t1"],"R2":["r2b","r2t0","r2t1"],"Tr":["bw","trc","bb","cl","el","ea","ea:h"],"Vb":["bn","vbt0","vbt1"],"Rc":["cw","rcb","rct0","rct1"],"Vc":["cn","vct0","vct1"],"Re":["ew","reb","ret0","ret1"],"Ve":["en","vet0","vet1"],"Ic":["ica","ica:h","ict0","ict1"],"Ie":["iea","iea:h","iet0","iet1"],"Vbe":["vbea","vbea:h","vbet0","vbet1"]},"moves":{},"route":[]}},{"id":"t64s2e","scene":"t64s2e","kind":"u64s2ic","lab":{"ax":"{V}_CE","ay":"{I}_C","b1":"{I}_B=2 μA","b2":"{I}_B=4 μA","b3":"{I}_B=6 μA","b4":"{I}_B=8 μA","b5":"{I}_B=10 μA","ll":"負荷線","vcc":"{V}_CC","icm":"{V}_CC/{R}_L","q":"P","vq":"{V}_CE","iq":"{I}_C"},"viewbox":"14 59 1010 722","band":{"want":"動作点の $I_C$ と $V_{CE}$","ans":"負荷線（$V_{CC} = R_L I_C + V_{CE}$）と $I_B$ の線の交わる点","full":"I_B ごとの線はほぼ横。負荷線は (V_CC, 0) と (0, V_CC/R_L) を結ぶ直線。交わる点が動作点。I_B = I_C/β。"},"narr":{"start":{"co":1,"lld":0,"qd":0},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"トランジスタの $I_C$ と $V_{CE}$ の関係を、ベース電流ごとに描いたグラフです。","at":{"強調":1.0},"after":[],"emph":["Ax"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"$V_{CE}$ が少しあれば、$I_C$ はほぼ $I_B$ の $\\beta$ 倍で決まるので、線はほぼ横です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["B1","B2","B3","B4","B5","Ax","Iq","Vq"],"eq":[{"cont":false,"items":[["I_C = \\beta I_B"]]}]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"コレクタに負荷 $R_L$ をつなぐと、第2法則で次の式になります。","at":{"道筋":1.0,"式":1.0,"強調":1.0},"after":["強調"],"route":2,"eq":[{"cont":false,"items":[["V_{CC} = R_L I_C + V_{CE}"]]}],"emph":["Ax","Iq","Icm","Vcc","Vq"]},{"text":"$I_C = 0$ なら $V_{CE} = V_{CC}$、$V_{CE} = 0$ なら $I_C = \\dfrac{V_{CC}}{R_L}$ です。この2点を結ぶ直線を負荷線といいます。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"ll","emph":["Ll","Vcc","Icm","Ax","Iq","Vq"]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"負荷線と $I_B$ の線の交わる点が動作点です。そこの $I_C$ と $V_{CE}$ が、回路の電流と電圧です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":3,"move":"q","emph":["Q","Vq","Iq","B1","B2","B3","B4","B5","Ax"]},{"text":"〖負荷線が無いと動作点は決まらない〗ので、先に2つの点から負荷線を引きます。","at":{"答え":1.0},"after":[],"ans":true}]}],"groups":{"Ax":["gx","gx:h","gy","gy:h","go","axt0","axt1","ayt0","ayt1"],"B1":["b1","b1t0","b1t1"],"B2":["b2","b2t0","b2t1"],"B3":["b3","b3t0","b3t1"],"B4":["b4","b4t0","b4t1"],"B5":["b5","b5t0","b5t1"],"Ll":["ll","llt0","llt1"],"Icm":["pa","icmt0","icmt1"],"Vcc":["pb","vcct0","vcct1"],"Q":["qc","qt0","qt1"],"Vq":["qv","vqt0","vqt1"],"Iq":["qi","iqt0","iqt1"]},"moves":{"ll":{"to":{"lld":1},"dur":0.8},"q":{"to":{"qd":1},"dur":0.6}},"route":[]}},{"id":"t64s2x","scene":"t64s2x","kind":"u64s2ic","lab":{"ax":"{V}_CE","ay":"{I}_C","b1":"{I}_B=2 μA","b2":"{I}_B=4 μA","b3":"{I}_B=6 μA","b4":"{I}_B=8 μA","b5":"{I}_B=10 μA","ll":"負荷線","vcc":"9 V","icm":"3 mA","q":"P","vq":"4.5 V","iq":"{I}_C"},"viewbox":"14 59 1010 722","band":{"want":"動作点のベース電流","known":"$\\beta = 250$","ans":"$6\\,\\mu\\mathrm{A}$"},"narr":{"start":{"co":1,"lld":1,"qd":1},"steps":[{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"求めるのは、動作点のベース電流です。","at":{"強調":1.0},"after":[],"emph":["Q"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"負荷線は $9\\,\\mathrm{V}$ と $3\\,\\mathrm{mA}$ を結ぶので、$R_L = \\dfrac{9}{3}$ $= 3\\,\\mathrm{k}\\Omega$ です。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Ll","Vcc","Icm"]}]},{"cap":null,"eqp":null,"vid":[5],"sents":[{"text":"動作点の $V_{CE}$ $= 4.5\\,\\mathrm{V}$ なので、$I_C = \\dfrac{9 - 4.5}{3}$ $= 1.5\\,\\mathrm{mA}$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Q","Vq","Iq","Ax"],"eq":[{"cont":false,"items":[["I_C = 1.5\\,\\mathrm{mA}"]]}]}]},{"cap":null,"eqp":null,"vid":[38],"sents":[{"text":"$I_B = \\dfrac{I_C}{\\beta}$ $= \\dfrac{1.5\\,\\mathrm{mA}}{250}$ $= 6\\,\\mu\\mathrm{A}$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"emph":["B3","B1","B2","B4","B5","Ax","Iq"],"eq":[{"cont":false,"items":[["I_B = 6\\,\\mu\\mathrm{A}"]]}],"ans":true}]}],"groups":{"Ax":["gx","gx:h","gy","gy:h","go","axt0","axt1","ayt0","ayt1"],"B1":["b1","b1t0","b1t1"],"B2":["b2","b2t0","b2t1"],"B3":["b3","b3t0","b3t1"],"B4":["b4","b4t0","b4t1"],"B5":["b5","b5t0","b5t1"],"Ll":["ll","llt0","llt1"],"Icm":["pa","icmt0","icmt1"],"Vcc":["pb","vcct0","vcct1"],"Q":["qc","qt0","qt1"],"Vq":["qv","vqt0","vqt1"],"Iq":["qi","iqt0","iqt1"]},"moves":{},"route":[]}},{"id":"t64s3e","scene":"t64s3e","kind":"u64s3bl","lab":{"mb":"{B}","mba":"right","l":null,"ang":30,"i":"{v}","ia":"up","f":"{F}","fa":"back","th":"{θ}","comp":""},"viewbox":"106 48 828 657","band":{"want":"磁界と斜めに動く電荷に働く力","ans":"$F = qvB\\sin\\theta$。負の電荷は向きが逆","full":"21-4 と同じで、磁界に垂直な成分だけが効く。F = qvB sinθ。向きは左手の法則、負の電荷は逆。"},"narr":{"start":{"co":1,"fd":0,"thd":1},"steps":[{"cap":null,"eqp":null,"vid":[31],"sents":[{"text":"磁界と角 $\\theta$ をなす向きに、電荷が動いています。","at":{"強調":1.0},"after":[],"emph":["Mb","I","Th"]}]},{"cap":null,"eqp":null,"vid":[31],"sents":[{"text":"21-4 の斜めの導体と同じで、力に効くのは磁界に垂直な成分だけです。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["Th"],"eq":[{"cont":false,"items":[["v \\sin\\theta"]]}]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"ローレンツ力 $F = qvB$ の $v$ を、垂直な成分に替えます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["F","Mb"],"eq":[{"cont":false,"items":[["F = qvB\\sin\\theta"]]}]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"向きは左手の法則で、正の電荷なら紙面の奥です。負の電荷なら逆の手前です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":3,"move":"f","emph":["F","I","Mb"]},{"text":"〖角が分からないと力の大きさは出ない〗ので、先に $\\sin\\theta$ を決めます。","at":{"答え":1.0},"after":[],"ans":true}]}],"groups":{"Mb":["mb0","mbh0","mbh0:h","mb1","mbh1","mbh1:h","mb2","mbh2","mbh2:h","mb3","mbh3","mbh3:h","mb4","mbh4","mbh4:h","mbt0","mbt1"],"L":["cd","ld","ld:h","ld:h2","lt0","lt1"],"I":["ia","ia:h","it0","it1"],"F":["fc","fc:t","ft0","ft1"],"Th":["tha","tht0","tht1"],"Comp":["cmp","compt0","compt1"],"Vl":["vl","vlt0","vlt1"],"Tv":["tva","tvt0","tvt1"]},"moves":{"f":{"to":{"fd":1},"dur":0.6}},"route":[]}},{"id":"t64s3x","scene":"t64s3x","kind":"u64s3bl","lab":{"mb":"1×10⁻³ T","mba":"right","l":null,"ang":30,"i":"{v}","ia":"up","f":"{F}","fa":"back","th":"30°","comp":""},"viewbox":"106 48 828 657","band":{"want":"電荷の速さ［m/s］","known":"$q = 2 \\times 10^{-6}\\,\\mathrm{C},\\;\\; F = 1 \\times 10^{-8}\\,\\mathrm{N}$","ans":"$10\\,\\mathrm{m/s}$"},"narr":{"start":{"co":1,"fd":1,"thd":1},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"求めるのは、電荷の速さです。","at":{"強調":1.0},"after":[],"emph":["I"]}]},{"cap":null,"eqp":null,"vid":[31],"sents":[{"text":"磁界と $30^\\circ$ なので、$\\sin 30^\\circ$ $= 0.5$ をかけます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"emph":["Th","F"],"eq":[{"cont":false,"items":[["F = qvB \\times 0.5"]]}],"emphPre":["Th"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"$v$ について解きます。","at":{"道筋":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":2,"eq":[{"cont":false,"items":[["2 \\times 10^{-6} \\times 1 \\times 10^{-3}"],["\\times 0.5 = 1 \\times 10^{-9}"],["v = \\dfrac{1 \\times 10^{-8}}{1 \\times 10^{-9}} = 10\\,\\mathrm{m/s}"]]}],"ans":true}]}],"groups":{"Mb":["mb0","mbh0","mbh0:h","mb1","mbh1","mbh1:h","mb2","mbh2","mbh2:h","mb3","mbh3","mbh3:h","mb4","mbh4","mbh4:h","mbt0","mbt1"],"L":["cd","ld","ld:h","ld:h2","lt0","lt1"],"I":["ia","ia:h","it0","it1"],"F":["fc","fc:t","ft0","ft1"],"Th":["tha","tht0","tht1"],"Comp":["cmp","compt0","compt1"],"Vl":["vl","vlt0","vlt1"],"Tv":["tva","tvt0","tvt1"]},"moves":{},"route":[]}}],"secs":[{"ex":{"text":"図の回路で、$V_{CC} = 12\\,\\mathrm{V}$、$R_1 = 10\\,\\mathrm{k}\\Omega$、$R_2 = 2\\,\\mathrm{k}\\Omega$、$R_C = 4\\,\\mathrm{k}\\Omega$、$R_E = 1\\,\\mathrm{k}\\Omega$、$V_{BE} = 0.6\\,\\mathrm{V}$ である。コレクタの電位 $V_C$ は何 V ですか。ベース電流はとても小さいので、考えないものとする。","fig":{"kind":"u64s1bc","L":{"vcc":"12 V","r1":"10 kΩ","r2":"2 kΩ","rc":"4 kΩ","re":"1 kΩ","vb":"{V}_B","ve":"{V}_E","vc":"{V}_C","ic":"{I}_C","ie":"{I}_E","vbe":"{V}_BE"},"P":{}},"ch":[{"t":"$4\\,\\mathrm{V}$","v":"a","why":"$V_{BE}$ を引かず、$V_E = 2\\,\\mathrm{V}$ とした"},{"t":"$6.4\\,\\mathrm{V}$","v":"ok","why":""},{"t":"$5.6\\,\\mathrm{V}$","v":"b","why":"$R_C$ の電圧で止めた（電源の電圧から引いていない）"},{"t":"$5\\,\\mathrm{V}$","v":"c","why":"コレクタとエミッタの間の電圧 $V_{CE}$ を出した"}],"ans":1}},{"ex":{"text":"図は、あるトランジスタの静特性のグラフと負荷線である。負荷線は $V_{CE} = 9\\,\\mathrm{V}$ と $I_C = 3\\,\\mathrm{mA}$ を結び、動作点 P の $V_{CE}$ は $4.5\\,\\mathrm{V}$ である。電流増幅率が $\\beta = 250$ のとき、動作点のベース電流は何 μA ですか。","fig":{"kind":"u64s2ic","L":{"ax":"{V}_CE","ay":"{I}_C","b1":null,"b2":null,"b3":null,"b4":null,"b5":null,"ll":"負荷線","vcc":"9 V","icm":"3 mA","q":"P","vq":"4.5 V","iq":"{I}_C"},"P":{}},"ch":[{"t":"$12\\,\\mu\\mathrm{A}$","v":"a","why":"$V_{CE}$ を引かず、$3\\,\\mathrm{mA}$ を $\\beta$ で割った"},{"t":"$6\\,\\mu\\mathrm{A}$","v":"ok","why":""},{"t":"$1.5\\,\\mu\\mathrm{A}$","v":"b","why":"コレクタ電流で止めた（$\\beta$ で割っていない・mA と μA を取り違えた）"},{"t":"$375\\,\\mu\\mathrm{A}$","v":"c","why":"$\\beta$ をかけた"}],"ans":1}},{"ex":{"text":"図のように、磁束密度 $1 \\times 10^{-3}\\,\\mathrm{T}$ の一様な磁界と $30^\\circ$ の向きに、電荷 $2 \\times 10^{-6}\\,\\mathrm{C}$ が動いている。電荷に働く力が $1 \\times 10^{-8}\\,\\mathrm{N}$ のとき、電荷の速さは何 m/s ですか。ただし $\\sin 30^\\circ = 0.5$ とする。","fig":{"kind":"u64s3bl","L":{"mb":"1×10⁻³ T","mba":"right","l":null,"ang":30,"i":"{v}","ia":"up","f":"{F}","fa":"back","th":"30°","comp":""},"P":{}},"ch":[{"t":"$5\\,\\mathrm{m/s}$","v":"a","why":"$\\sin 30^\\circ$ を入れていない"},{"t":"$10\\,\\mathrm{m/s}$","v":"ok","why":""},{"t":"$2.5\\,\\mathrm{m/s}$","v":"b","why":"$\\sin 30^\\circ$ で割らずにかけた"},{"t":"$5 \\times 10^{-3}\\,\\mathrm{m/s}$","v":"c","why":"磁束密度で割っていない"}],"ans":1}}],"past":[]}};
});
