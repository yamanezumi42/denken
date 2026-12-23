/* 単元40「電子の運動」（textbook/make_tb.py が作る。手で直さない） */
TB_REG(40, function(H){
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
// ---- 40-1 電子ボルト の図（※ textbook/gen/make_section.py が textbook/gen/data/u40_s1.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U40S1K = {
  pl: {"vars":[],"items":[{"f":"ln","id":"lpl","pts":[[420,170],[420,740]],"w":9,"vis":[],"t":"F"},{"f":"ln","id":"rpl","pts":[[980,170],[980,740]],"w":9,"vis":[],"t":"F"},{"f":"lb","id":"lpt","k":"lp","bases":[[396,190,"end",[-1,0]],[420,140,"middle",[0,-1]]],"need":"lp","vis":[],"t":"F","x":420,"y":134,"anc":"middle"},{"f":"lb","id":"rpt","k":"rp","bases":[[1004,190,"start",[1,0]],[980,140,"middle",[0,-1]]],"need":"rp","vis":[],"t":"F","x":1004,"y":190,"anc":"start"},{"f":"ln","id":"sw1","pts":[[420,740],[420,880],[688,880]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sw2","pts":[[712,880],[980,880],[980,740]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sbm","pts":[[688,864],[688,896]],"w":7,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sbp","pts":[[712,848],[712,912]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"tx","id":"sbmt","x":660,"y":840,"s":"−","anc":"middle","need":"src","vis":[],"t":"F"},{"f":"tx","id":"sbpt","x":744,"y":834,"s":"+","anc":"middle","need":"src","vis":[],"t":"F"},{"f":"lb","id":"srct","k":"src","bases":[[700,930,"middle",[0,1]],[760,920,"start",[1,1]]],"need":"src","vis":[],"t":"F","x":760,"y":920,"anc":"start"},{"f":"ar","id":"fea0","x0":954,"y0":610,"x1":446,"y1":610,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"ar","id":"fea1","x0":954,"y0":660,"x1":446,"y1":660,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"ar","id":"fea2","x0":954,"y0":710,"x1":446,"y1":710,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"lb","id":"fet","k":"fe","bases":[[700,570,"middle",[0,-1]],[900,570,"middle",[0,-1]],[500,570,"middle",[0,-1]]],"o":["fed"],"need":"fe","vis":[],"t":"F","x":700,"y":570,"anc":"middle"},{"f":"ar","id":"dd","x0":420,"y0":790,"x1":980,"y1":790,"two":1,"w":2,"need":"d","vis":[],"t":"F"},{"f":"lb","id":"dt","k":"d","bases":[[700,824,"middle",[0,1]],[700,756,"middle",[0,-1]]],"need":"d","vis":[],"t":"F","x":700,"y":824,"anc":"middle"},{"f":"c","id":"elc","cx":452,"cy":400,"r":18,"fill":"neg","sign":"−","mv":[["ex",496,0]],"sel":"exto","var":{"0.5":{"mv":[["ex",248,0]]},"0.6":{"mv":[["ex",297.6,0]]},"1":{"mv":[["ex",496,0]]}},"dflt":"1","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"vbases":{"0.5":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"0.6":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"1":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]]},"mv":[["ex",496,0]],"need":"el","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":508,"y":344,"anc":"middle"},"0.6":{"mv":[["ex",297.6,0]],"x":508,"y":344,"anc":"middle"},"1":{"mv":[["ex",496,0]],"x":409.47,"y":374.04,"anc":"end"}},"dflt":"1","vis":[],"t":"F","x":452,"y":344,"anc":"middle"},{"f":"ar","id":"goa","x0":478,"y0":460,"x1":642,"y1":460,"w":4,"need":"go","gr":"god","vis":[],"t":"F"},{"f":"ar","id":"fa","x0":478,"y0":400,"x1":622,"y1":400,"w":4,"mv":[["ex",496,0]],"need":"f","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]]},"0.6":{"mv":[["ex",297.6,0]]},"1":{"mv":[["ex",496,0]]}},"dflt":"1","gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"ft","k":"f","bases":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"vbases":{"0.5":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"0.6":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"1":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]]},"o":["fd"],"mv":[["ex",496,0]],"need":"f","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":562,"y":360,"anc":"middle"},"0.6":{"mv":[["ex",297.6,0]],"x":562,"y":360,"anc":"middle"},"1":{"mv":[["ex",496,0]],"x":562,"y":360,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":562,"y":360,"anc":"middle"},{"f":"lb","id":"at","k":"a","bases":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"vbases":{"0.5":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"0.6":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"1":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]]},"o":["fd"],"mv":[["ex",496,0]],"need":"a","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":552,"y":444,"anc":"middle"},"0.6":{"mv":[["ex",297.6,0]],"x":552,"y":444,"anc":"middle"},"1":{"mv":[["ex",496,0]],"x":552,"y":444,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":552,"y":444,"anc":"middle"},{"f":"ar","id":"va","x0":994,"y0":400,"x1":1124,"y1":400,"w":4,"need":"v","sel":"exto","var":{"0.5":{"x0":726,"x1":856},"0.6":{"x0":775.6,"x1":905.6},"1":{"x0":994,"x1":1124}},"dflt":"1","gr":"vd","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[1059,364,"middle",[0,-1]],[1138,400,"start",[1,0]],[1059,440,"middle",[0,1]]],"vbases":{"0.5":[[791,364,"middle",[0,-1]],[870,400,"start",[1,0]],[791,440,"middle",[0,1]]],"0.6":[[840.6,364,"middle",[0,-1]],[919.6,400,"start",[1,0]],[840.6,440,"middle",[0,1]]],"1":[[1059,364,"middle",[0,-1]],[1138,400,"start",[1,0]],[1059,440,"middle",[0,1]]]},"o":["vd"],"need":"v","sel":"exto","var":{"0.5":{"x":791,"y":364,"anc":"middle"},"0.6":{"x":840.6,"y":364,"anc":"middle"},"1":{"x":1059,"y":364,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":1059,"y":364,"anc":"middle"},{"f":"lb","id":"wt","k":"w","bases":[[700,130,"middle",[0,-1]],[700,210,"middle",[0,1]]],"need":"w","vis":[],"t":"F","x":700,"y":130,"anc":"middle"},{"f":"ar","id":"xd","x0":452,"y0":270,"x1":948,"y1":270,"two":1,"w":2,"o":["xd"],"need":"x","sel":"exto","var":{"0.5":{"x1":700},"0.6":{"x1":749.6},"1":{"x1":948}},"dflt":"1","vis":[],"t":"F"},{"f":"lb","id":"xt","k":"x","bases":[[700,236,"middle",[0,-1]],[700,304,"middle",[0,1]]],"vbases":{"0.5":[[576,236,"middle",[0,-1]],[576,304,"middle",[0,1]]],"0.6":[[600.8,236,"middle",[0,-1]],[600.8,304,"middle",[0,1]]],"1":[[700,236,"middle",[0,-1]],[700,304,"middle",[0,1]]]},"o":["xd"],"need":"x","sel":"exto","var":{"0.5":{"x":576,"y":236,"anc":"middle"},"0.6":{"x":600.8,"y":236,"anc":"middle"},"1":{"x":700,"y":236,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":700,"y":236,"anc":"middle"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU40s1pl(d, p, L){ tbFig_Draw(d, p, L, U40S1K.pl); }
// ---- 40-2 加速した電子の速さ の図（※ textbook/gen/make_section.py が textbook/gen/data/u40_s2.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U40S2K = {
  pl: {"vars":[],"items":[{"f":"ln","id":"lpl","pts":[[420,170],[420,740]],"w":9,"vis":[],"t":"F"},{"f":"ln","id":"rpl","pts":[[980,170],[980,740]],"w":9,"vis":[],"t":"F"},{"f":"lb","id":"lpt","k":"lp","bases":[[396,190,"end",[-1,0]],[420,140,"middle",[0,-1]]],"need":"lp","vis":[],"t":"F","x":396,"y":190,"anc":"end"},{"f":"lb","id":"rpt","k":"rp","bases":[[1004,190,"start",[1,0]],[980,140,"middle",[0,-1]]],"need":"rp","vis":[],"t":"F","x":1004,"y":190,"anc":"start"},{"f":"ln","id":"sw1","pts":[[420,740],[420,880],[688,880]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sw2","pts":[[712,880],[980,880],[980,740]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sbm","pts":[[688,864],[688,896]],"w":7,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sbp","pts":[[712,848],[712,912]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"tx","id":"sbmt","x":660,"y":840,"s":"−","anc":"middle","need":"src","vis":[],"t":"F"},{"f":"tx","id":"sbpt","x":744,"y":834,"s":"+","anc":"middle","need":"src","vis":[],"t":"F"},{"f":"lb","id":"srct","k":"src","bases":[[700,930,"middle",[0,1]],[760,920,"start",[1,1]]],"need":"src","vis":[],"t":"F","x":684,"y":936,"anc":"middle"},{"f":"ar","id":"fea0","x0":954,"y0":610,"x1":446,"y1":610,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"ar","id":"fea1","x0":954,"y0":660,"x1":446,"y1":660,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"ar","id":"fea2","x0":954,"y0":710,"x1":446,"y1":710,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"lb","id":"fet","k":"fe","bases":[[700,570,"middle",[0,-1]],[900,570,"middle",[0,-1]],[500,570,"middle",[0,-1]]],"o":["fed"],"need":"fe","vis":[],"t":"F","x":700,"y":570,"anc":"middle"},{"f":"ar","id":"dd","x0":420,"y0":790,"x1":980,"y1":790,"two":1,"w":2,"need":"d","vis":[],"t":"F"},{"f":"lb","id":"dt","k":"d","bases":[[700,824,"middle",[0,1]],[700,756,"middle",[0,-1]]],"need":"d","vis":[],"t":"F","x":700,"y":824,"anc":"middle"},{"f":"c","id":"elc","cx":452,"cy":400,"r":18,"fill":"neg","sign":"−","mv":[["ex",496,0]],"sel":"exto","var":{"0.5":{"mv":[["ex",248,0]]},"0.6":{"mv":[["ex",297.6,0]]},"1":{"mv":[["ex",496,0]]}},"dflt":"1","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"vbases":{"0.5":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"0.6":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"1":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]]},"mv":[["ex",496,0]],"need":"el","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":452,"y":344,"anc":"middle"},"0.6":{"mv":[["ex",297.6,0]],"x":452,"y":344,"anc":"middle"},"1":{"mv":[["ex",496,0]],"x":452,"y":344,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":452,"y":344,"anc":"middle"},{"f":"ar","id":"goa","x0":478,"y0":460,"x1":642,"y1":460,"w":4,"need":"go","gr":"god","vis":[],"t":"F"},{"f":"ar","id":"fa","x0":478,"y0":400,"x1":622,"y1":400,"w":4,"mv":[["ex",496,0]],"need":"f","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]]},"0.6":{"mv":[["ex",297.6,0]]},"1":{"mv":[["ex",496,0]]}},"dflt":"1","gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"ft","k":"f","bases":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"vbases":{"0.5":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"0.6":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"1":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]]},"o":["fd"],"mv":[["ex",496,0]],"need":"f","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":562,"y":360,"anc":"middle"},"0.6":{"mv":[["ex",297.6,0]],"x":562,"y":360,"anc":"middle"},"1":{"mv":[["ex",496,0]],"x":562,"y":360,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":562,"y":360,"anc":"middle"},{"f":"lb","id":"at","k":"a","bases":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"vbases":{"0.5":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"0.6":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"1":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]]},"o":["fd"],"mv":[["ex",496,0]],"need":"a","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":552,"y":444,"anc":"middle"},"0.6":{"mv":[["ex",297.6,0]],"x":552,"y":444,"anc":"middle"},"1":{"mv":[["ex",496,0]],"x":552,"y":444,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":552,"y":444,"anc":"middle"},{"f":"ar","id":"va","x0":994,"y0":400,"x1":1124,"y1":400,"w":4,"need":"v","sel":"exto","var":{"0.5":{"x0":726,"x1":856},"0.6":{"x0":775.6,"x1":905.6},"1":{"x0":994,"x1":1124}},"dflt":"1","gr":"vd","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[1059,364,"middle",[0,-1]],[1138,400,"start",[1,0]],[1059,440,"middle",[0,1]]],"vbases":{"0.5":[[791,364,"middle",[0,-1]],[870,400,"start",[1,0]],[791,440,"middle",[0,1]]],"0.6":[[840.6,364,"middle",[0,-1]],[919.6,400,"start",[1,0]],[840.6,440,"middle",[0,1]]],"1":[[1059,364,"middle",[0,-1]],[1138,400,"start",[1,0]],[1059,440,"middle",[0,1]]]},"o":["vd"],"need":"v","sel":"exto","var":{"0.5":{"x":799,"y":358,"anc":"middle"},"0.6":{"x":848.6,"y":358,"anc":"middle"},"1":{"x":1067,"y":358,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":1059,"y":364,"anc":"middle"},{"f":"lb","id":"wt","k":"w","bases":[[700,130,"middle",[0,-1]],[700,210,"middle",[0,1]]],"need":"w","vis":[],"t":"F","x":700,"y":130,"anc":"middle"},{"f":"ar","id":"xd","x0":452,"y0":270,"x1":948,"y1":270,"two":1,"w":2,"o":["xd"],"need":"x","sel":"exto","var":{"0.5":{"x1":700},"0.6":{"x1":749.6},"1":{"x1":948}},"dflt":"1","vis":[],"t":"F"},{"f":"lb","id":"xt","k":"x","bases":[[700,236,"middle",[0,-1]],[700,304,"middle",[0,1]]],"vbases":{"0.5":[[576,236,"middle",[0,-1]],[576,304,"middle",[0,1]]],"0.6":[[600.8,236,"middle",[0,-1]],[600.8,304,"middle",[0,1]]],"1":[[700,236,"middle",[0,-1]],[700,304,"middle",[0,1]]]},"o":["xd"],"need":"x","sel":"exto","var":{"0.5":{"x":576,"y":236,"anc":"middle"},"0.6":{"x":600.8,"y":236,"anc":"middle"},"1":{"x":700,"y":236,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":700,"y":236,"anc":"middle"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]},
  ke: {"vars":[],"items":[{"f":"ln","id":"box","pts":[[542,300],[546.66,300.61],[551,302.41],[554.73,305.27],[557.59,309],[559.39,313.34],[560,318],[560,402],[559.39,406.66],[557.59,411],[554.73,414.73],[551,417.59],[546.66,419.39],[542,420],[398,420],[393.34,419.39],[389,417.59],[385.27,414.73],[382.41,411],[380.61,406.66],[380,402],[380,318],[380.61,313.34],[382.41,309],[385.27,305.27],[389,302.41],[393.34,300.61],[398,300]],"w":4,"fill":"gray","close":1,"vis":[],"t":"F"},{"f":"ln","id":"gnd","pts":[[300,424],[900,424]],"w":3,"vis":[],"t":"F"},{"f":"lb","id":"mt","k":"m","bases":[[470,266,"middle",[0,-1]],[470,360,"middle",[0,0]]],"need":"m","vis":[],"t":"F","x":470,"y":266,"anc":"middle"},{"f":"ar","id":"va","x0":580,"y0":360,"x1":760,"y1":360,"w":4,"need":"v","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[670,324,"middle",[0,-1]],[774,360,"start",[1,0]]],"need":"v","vis":[],"t":"F","x":670,"y":324,"anc":"middle"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU40s2pl(d, p, L){ tbFig_Draw(d, p, L, U40S2K.pl); }
function tbU40s2ke(d, p, L){ tbFig_Draw(d, p, L, U40S2K.ke); }
// ---- 40-3 電界の中の運動 の図（※ textbook/gen/make_section.py が textbook/gen/data/u40_s3.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U40S3K = {
  sd: {"vars":[],"items":[{"f":"ln","id":"lpl","pts":[[420,170],[420,740]],"w":9,"vis":[],"t":"F"},{"f":"ln","id":"rpl","pts":[[980,170],[980,740]],"w":9,"vis":[],"t":"F"},{"f":"lb","id":"lpt","k":"lp","bases":[[396,190,"end",[-1,0]],[420,140,"middle",[0,-1]]],"need":"lp","vis":[],"t":"F","x":496,"y":140,"anc":"middle"},{"f":"lb","id":"rpt","k":"rp","bases":[[1004,190,"start",[1,0]],[980,140,"middle",[0,-1]]],"need":"rp","vis":[],"t":"F","x":1004,"y":190,"anc":"start"},{"f":"ln","id":"sw1","pts":[[420,740],[420,880],[688,880]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sw2","pts":[[712,880],[980,880],[980,740]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sbm","pts":[[688,864],[688,896]],"w":7,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sbp","pts":[[712,848],[712,912]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"tx","id":"sbmt","x":660,"y":840,"s":"−","anc":"middle","need":"src","vis":[],"t":"F"},{"f":"tx","id":"sbpt","x":744,"y":834,"s":"+","anc":"middle","need":"src","vis":[],"t":"F"},{"f":"lb","id":"srct","k":"src","bases":[[700,930,"middle",[0,1]],[760,920,"start",[1,1]]],"need":"src","vis":[],"t":"F","x":700,"y":942,"anc":"middle"},{"f":"ar","id":"fea0","x0":954,"y0":610,"x1":446,"y1":610,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"ar","id":"fea1","x0":954,"y0":660,"x1":446,"y1":660,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"ar","id":"fea2","x0":954,"y0":710,"x1":446,"y1":710,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"lb","id":"fet","k":"fe","bases":[[700,570,"middle",[0,-1]],[900,570,"middle",[0,-1]],[500,570,"middle",[0,-1]]],"o":["fed"],"need":"fe","vis":[],"t":"F","x":700,"y":540,"anc":"middle"},{"f":"ar","id":"dd","x0":420,"y0":790,"x1":980,"y1":790,"two":1,"w":2,"need":"d","vis":[],"t":"F"},{"f":"lb","id":"dt","k":"d","bases":[[700,824,"middle",[0,1]],[700,756,"middle",[0,-1]]],"need":"d","vis":[],"t":"F","x":674,"y":956,"anc":"middle"},{"f":"c","id":"elc","cx":452,"cy":400,"r":18,"fill":"neg","sign":"−","mv":[["ex",496,0]],"sel":"exto","var":{"0.5":{"mv":[["ex",248,0]]},"0.6":{"mv":[["ex",297.6,0]]},"1":{"mv":[["ex",496,0]]}},"dflt":"1","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"vbases":{"0.5":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"0.6":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"1":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]]},"mv":[["ex",496,0]],"need":"el","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":392.5,"y":337.27,"anc":"end"},"0.6":{"mv":[["ex",297.6,0]],"x":392.5,"y":337.27,"anc":"end"},"1":{"mv":[["ex",496,0]],"x":405.23,"y":369.8,"anc":"end"}},"dflt":"1","vis":[],"t":"F","x":452,"y":344,"anc":"middle"},{"f":"ar","id":"goa","x0":478,"y0":460,"x1":642,"y1":460,"w":4,"need":"go","gr":"god","vis":[],"t":"F"},{"f":"ar","id":"fa","x0":478,"y0":400,"x1":622,"y1":400,"w":4,"mv":[["ex",496,0]],"need":"f","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]]},"0.6":{"mv":[["ex",297.6,0]]},"1":{"mv":[["ex",496,0]]}},"dflt":"1","gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"ft","k":"f","bases":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"vbases":{"0.5":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"0.6":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"1":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]]},"o":["fd"],"mv":[["ex",496,0]],"need":"f","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":716.85,"y":297.77,"anc":"start"},"0.6":{"mv":[["ex",297.6,0]],"x":677.25,"y":207.26,"anc":"start"},"1":{"mv":[["ex",496,0]],"x":677.25,"y":207.26,"anc":"start"}},"dflt":"1","vis":[],"t":"F","x":562,"y":360,"anc":"middle"},{"f":"lb","id":"at","k":"a","bases":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"vbases":{"0.5":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"0.6":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"1":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]]},"o":["fd"],"mv":[["ex",496,0]],"need":"a","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":788.74,"y":489.25,"anc":"start"},"0.6":{"mv":[["ex",297.6,0]],"x":788.74,"y":489.25,"anc":"start"},"1":{"mv":[["ex",496,0]],"x":788.74,"y":489.25,"anc":"start"}},"dflt":"1","vis":[],"t":"F","x":552,"y":444,"anc":"middle"},{"f":"ar","id":"va","x0":994,"y0":400,"x1":1124,"y1":400,"w":4,"need":"v","sel":"exto","var":{"0.5":{"x0":726,"x1":856},"0.6":{"x0":775.6,"x1":905.6},"1":{"x0":994,"x1":1124}},"dflt":"1","gr":"vd","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[1059,364,"middle",[0,-1]],[1138,400,"start",[1,0]],[1059,440,"middle",[0,1]]],"vbases":{"0.5":[[791,364,"middle",[0,-1]],[870,400,"start",[1,0]],[791,440,"middle",[0,1]]],"0.6":[[840.6,364,"middle",[0,-1]],[919.6,400,"start",[1,0]],[840.6,440,"middle",[0,1]]],"1":[[1059,364,"middle",[0,-1]],[1138,400,"start",[1,0]],[1059,440,"middle",[0,1]]]},"o":["vd"],"need":"v","sel":"exto","var":{"0.5":{"x":791,"y":364,"anc":"middle"},"0.6":{"x":840.6,"y":364,"anc":"middle"},"1":{"x":1059,"y":364,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":1059,"y":364,"anc":"middle"},{"f":"lb","id":"wt","k":"w","bases":[[700,130,"middle",[0,-1]],[700,210,"middle",[0,1]]],"need":"w","vis":[],"t":"F","x":700,"y":130,"anc":"middle"},{"f":"ar","id":"xd","x0":452,"y0":270,"x1":948,"y1":270,"two":1,"w":2,"o":["xd"],"need":"x","sel":"exto","var":{"0.5":{"x1":700},"0.6":{"x1":749.6},"1":{"x1":948}},"dflt":"1","vis":[],"t":"F"},{"f":"lb","id":"xt","k":"x","bases":[[700,236,"middle",[0,-1]],[700,304,"middle",[0,1]]],"vbases":{"0.5":[[576,236,"middle",[0,-1]],[576,304,"middle",[0,1]]],"0.6":[[600.8,236,"middle",[0,-1]],[600.8,304,"middle",[0,1]]],"1":[[700,236,"middle",[0,-1]],[700,304,"middle",[0,1]]]},"o":["xd"],"need":"x","sel":"exto","var":{"0.5":{"x":632,"y":206,"anc":"middle"},"0.6":{"x":626.8,"y":110,"anc":"middle"},"1":{"x":700,"y":334,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":700,"y":236,"anc":"middle"},{"f":"ar","id":"axx1","x0":1609,"y0":617,"x1":2119,"y1":617,"vis":[],"t":"F"},{"f":"ar","id":"ayx1","x0":1609,"y0":617,"x1":1609,"y1":357,"vis":[],"t":"F"},{"f":"tx","id":"ox1","x":1595,"y":643,"s":"0","anc":"end","vis":[],"t":"F"},{"f":"tx","id":"atx1","x":2131,"y":617,"s":"{t}","anc":"start","vis":[],"t":"F"},{"f":"lb","id":"ytx1","k":"y","bases":[[1593,367,"end",[-1,-1]],[1625,357,"start",[1,-1]]],"need":"y","vis":[],"t":"F","x":1625,"y":357,"anc":"start","n":"yx1"},{"f":"ln","id":"cvx1","pts":[[1609,617],[2069,408]],"w":5,"need":"cv","vis":[],"t":"F","tt":"tt"},{"f":"ln","id":"arfx1","pts":[[1609,617],[1894.2,487.42],[1894.2,617]],"w":1,"fill":"area","close":1,"o":["ard"],"need":"ar","vis":[],"t":"F"},{"f":"lb","id":"artx1","k":"ar","bases":[[1808.64,580.72,"middle",[0,0]],[1954.2,578.13,"start",[1,0]],[1751.6,687,"middle",[0,1]]],"o":["ard"],"need":"ar","vis":[],"t":"F","x":1954.2,"y":552.13,"anc":"start","n":"arx1"},{"f":"ln","id":"t1lx1","pts":[[1894.2,617],[1894.2,487.42]],"dash":1,"w":2,"o":["t1d"],"need":"t1","vis":[],"t":"F"},{"f":"lb","id":"t1tx1","k":"t1","bases":[[1894.2,649,"middle",[0,1]]],"o":["t1d"],"need":"t1","vis":[],"t":"F","x":1894.2,"y":709,"anc":"middle","n":"t1x1"},{"f":"ln","id":"v1lx1","pts":[[1609,487.42],[1894.2,487.42]],"dash":1,"w":2,"o":["t1d"],"need":"v1","vis":[],"t":"F"},{"f":"lb","id":"v1tx1","k":"v1","bases":[[1595,487.42,"end",[-1,0]],[1625,459.42,"start",[1,-1]]],"o":["t1d"],"need":"v1","vis":[],"t":"F","x":1671.67,"y":412.75,"anc":"start","n":"v1x1"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]},
  pl: {"vars":[],"items":[{"f":"ln","id":"lpl","pts":[[420,170],[420,740]],"w":9,"vis":[],"t":"F"},{"f":"ln","id":"rpl","pts":[[980,170],[980,740]],"w":9,"vis":[],"t":"F"},{"f":"lb","id":"lpt","k":"lp","bases":[[396,190,"end",[-1,0]],[420,140,"middle",[0,-1]]],"need":"lp","vis":[],"t":"F","x":396,"y":190,"anc":"end"},{"f":"lb","id":"rpt","k":"rp","bases":[[1004,190,"start",[1,0]],[980,140,"middle",[0,-1]]],"need":"rp","vis":[],"t":"F","x":1004,"y":190,"anc":"start"},{"f":"ln","id":"sw1","pts":[[420,740],[420,880],[688,880]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sw2","pts":[[712,880],[980,880],[980,740]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sbm","pts":[[688,864],[688,896]],"w":7,"need":"src","vis":[],"t":"F"},{"f":"ln","id":"sbp","pts":[[712,848],[712,912]],"w":3,"need":"src","vis":[],"t":"F"},{"f":"tx","id":"sbmt","x":660,"y":840,"s":"−","anc":"middle","need":"src","vis":[],"t":"F"},{"f":"tx","id":"sbpt","x":744,"y":834,"s":"+","anc":"middle","need":"src","vis":[],"t":"F"},{"f":"lb","id":"srct","k":"src","bases":[[700,930,"middle",[0,1]],[760,920,"start",[1,1]]],"need":"src","vis":[],"t":"F","x":700,"y":930,"anc":"middle"},{"f":"ar","id":"fea0","x0":954,"y0":610,"x1":446,"y1":610,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"ar","id":"fea1","x0":954,"y0":660,"x1":446,"y1":660,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"ar","id":"fea2","x0":954,"y0":710,"x1":446,"y1":710,"w":2,"o":["fed"],"need":"fe","col":"#868e96","vis":[],"t":"F"},{"f":"lb","id":"fet","k":"fe","bases":[[700,570,"middle",[0,-1]],[900,570,"middle",[0,-1]],[500,570,"middle",[0,-1]]],"o":["fed"],"need":"fe","vis":[],"t":"F","x":700,"y":570,"anc":"middle"},{"f":"ar","id":"dd","x0":420,"y0":790,"x1":980,"y1":790,"two":1,"w":2,"need":"d","vis":[],"t":"F"},{"f":"lb","id":"dt","k":"d","bases":[[700,824,"middle",[0,1]],[700,756,"middle",[0,-1]]],"need":"d","vis":[],"t":"F","x":700,"y":750,"anc":"middle"},{"f":"c","id":"elc","cx":452,"cy":400,"r":18,"fill":"neg","sign":"−","mv":[["ex",496,0]],"sel":"exto","var":{"0.5":{"mv":[["ex",248,0]]},"0.6":{"mv":[["ex",297.6,0]]},"1":{"mv":[["ex",496,0]]}},"dflt":"1","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"vbases":{"0.5":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"0.6":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]],"1":[[452,344,"middle",[0,-1]],[442,350,"end",[-1,-1]],[452,458,"middle",[0,1]]]},"mv":[["ex",496,0]],"need":"el","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":492,"y":344,"anc":"middle"},"0.6":{"mv":[["ex",297.6,0]],"x":492,"y":344,"anc":"middle"},"1":{"mv":[["ex",496,0]],"x":409.47,"y":374.04,"anc":"end"}},"dflt":"1","vis":[],"t":"F","x":452,"y":344,"anc":"middle"},{"f":"ar","id":"goa","x0":478,"y0":460,"x1":642,"y1":460,"w":4,"need":"go","gr":"god","vis":[],"t":"F"},{"f":"ar","id":"fa","x0":478,"y0":400,"x1":622,"y1":400,"w":4,"mv":[["ex",496,0]],"need":"f","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]]},"0.6":{"mv":[["ex",297.6,0]]},"1":{"mv":[["ex",496,0]]}},"dflt":"1","gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"ft","k":"f","bases":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"vbases":{"0.5":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"0.6":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]],"1":[[562,360,"middle",[0,-1]],[632,360,"start",[1,-1]],[636,400,"start",[1,0]]]},"o":["fd"],"mv":[["ex",496,0]],"need":"f","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":562,"y":228,"anc":"middle"},"0.6":{"mv":[["ex",297.6,0]],"x":562,"y":228,"anc":"middle"},"1":{"mv":[["ex",496,0]],"x":570,"y":360,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":562,"y":360,"anc":"middle"},{"f":"lb","id":"at","k":"a","bases":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"vbases":{"0.5":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"0.6":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]],"1":[[552,444,"middle",[0,1]],[636,444,"start",[1,1]],[552,500,"middle",[0,1]]]},"o":["fd"],"mv":[["ex",496,0]],"need":"a","sel":"exto","var":{"0.5":{"mv":[["ex",248,0]],"x":552,"y":500,"anc":"middle"},"0.6":{"mv":[["ex",297.6,0]],"x":552,"y":500,"anc":"middle"},"1":{"mv":[["ex",496,0]],"x":655.8,"y":441.17,"anc":"start"}},"dflt":"1","vis":[],"t":"F","x":552,"y":444,"anc":"middle"},{"f":"ar","id":"va","x0":994,"y0":400,"x1":1124,"y1":400,"w":4,"need":"v","sel":"exto","var":{"0.5":{"x0":726,"x1":856},"0.6":{"x0":775.6,"x1":905.6},"1":{"x0":994,"x1":1124}},"dflt":"1","gr":"vd","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[1059,364,"middle",[0,-1]],[1138,400,"start",[1,0]],[1059,440,"middle",[0,1]]],"vbases":{"0.5":[[791,364,"middle",[0,-1]],[870,400,"start",[1,0]],[791,440,"middle",[0,1]]],"0.6":[[840.6,364,"middle",[0,-1]],[919.6,400,"start",[1,0]],[840.6,440,"middle",[0,1]]],"1":[[1059,364,"middle",[0,-1]],[1138,400,"start",[1,0]],[1059,440,"middle",[0,1]]]},"o":["vd"],"need":"v","sel":"exto","var":{"0.5":{"x":791,"y":364,"anc":"middle"},"0.6":{"x":840.6,"y":364,"anc":"middle"},"1":{"x":1059,"y":364,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":1059,"y":364,"anc":"middle"},{"f":"lb","id":"wt","k":"w","bases":[[700,130,"middle",[0,-1]],[700,210,"middle",[0,1]]],"need":"w","vis":[],"t":"F","x":700,"y":130,"anc":"middle"},{"f":"ar","id":"xd","x0":452,"y0":270,"x1":948,"y1":270,"two":1,"w":2,"o":["xd"],"need":"x","sel":"exto","var":{"0.5":{"x1":700},"0.6":{"x1":749.6},"1":{"x1":948}},"dflt":"1","vis":[],"t":"F"},{"f":"lb","id":"xt","k":"x","bases":[[700,236,"middle",[0,-1]],[700,304,"middle",[0,1]]],"vbases":{"0.5":[[576,236,"middle",[0,-1]],[576,304,"middle",[0,1]]],"0.6":[[600.8,236,"middle",[0,-1]],[600.8,304,"middle",[0,1]]],"1":[[700,236,"middle",[0,-1]],[700,304,"middle",[0,1]]]},"o":["xd"],"need":"x","sel":"exto","var":{"0.5":{"x":576,"y":170,"anc":"middle"},"0.6":{"x":616.8,"y":310,"anc":"middle"},"1":{"x":700,"y":230,"anc":"middle"}},"dflt":"1","vis":[],"t":"F","x":700,"y":236,"anc":"middle"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU40s3sd(d, p, L){ tbFig_Draw(d, p, L, U40S3K.sd); }
function tbU40s3pl(d, p, L){ tbFig_Draw(d, p, L, U40S3K.pl); }
// ---- 40-4 ローレンツ力 の図（※ textbook/gen/make_section.py が textbook/gen/data/u40_s4.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U40S4K = {
  sd: {"vars":[],"items":[{"f":"ln","id":"bbox","pts":[[180,90],[1020,90],[1020,810],[180,810]],"w":2,"close":1,"need":"bs","col":"#868e96","vis":[],"t":"F"},{"f":"c","id":"bs0_0","cx":250,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_1","cx":250,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_2","cx":250,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_3","cx":250,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_0","cx":400,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_1","cx":400,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_2","cx":400,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_3","cx":400,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_0","cx":800,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_1","cx":800,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_2","cx":800,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_3","cx":800,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_0","cx":950,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_1","cx":950,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_2","cx":950,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_3","cx":950,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"lb","id":"bt","k":"b","bases":[[184,60,"start",[0,-1]],[164,120,"end",[-1,0]]],"need":"b","vis":[],"t":"F","x":184,"y":30,"anc":"start"},{"f":"c","id":"elc","cx":600,"cy":450,"r":18,"fill":"neg","sign":"−","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[560.4,410.4,"end",[-0.71,-0.71]],[639.6,410.4,"start",[0.71,-0.71]],[560.4,489.6,"end",[-0.71,0.71]],[600,394,"middle",[0,-1]],[544,450,"end",[-1,0]],[536.36,386.36,"end",[-0.71,-0.71]],[663.64,386.36,"start",[0.71,-0.71]],[536.36,513.64,"end",[-0.71,0.71]],[600,360,"middle",[0,-1]],[510,450,"end",[-1,0]]],"need":"el","vis":[],"t":"F","x":570.3,"y":383.53,"anc":"end"},{"f":"ar","id":"va","x0":626,"y0":450,"x1":770,"y1":450,"w":4,"need":"v","sel":"va","var":{"right":{},"up":{"x0":600,"y0":424,"x1":600,"y1":280},"left":{"x0":574,"x1":430},"down":{"x0":600,"y0":476,"x1":600,"y1":620}},"gr":"vd","col":"#1971c2","vis":[],"t":"F"},{"f":"c","id":"vs","cx":664,"cy":406,"r":18,"fill":"w","sign":"•","o":["vd"],"need":"v","sel":"va","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[710,480,"middle",[0,1]],[680,450,"end",[-1,0]],[740,450,"start",[1,0]],[688.79,471.21,"end",[-0.71,0.71]],[731.21,471.21,"start",[0.71,0.71]]],"vbases":{"right":[[710,480,"middle",[0,1]],[680,450,"end",[-1,0]],[740,450,"start",[1,0]],[688.79,471.21,"end",[-0.71,0.71]],[731.21,471.21,"start",[0.71,0.71]]],"up":[[630,340,"start",[1,0]],[600,370,"middle",[0,1]],[600,310,"middle",[0,-1]],[621.21,361.21,"start",[0.71,0.71]],[621.21,318.79,"start",[0.71,-0.71]]],"left":[[490,420,"middle",[0,-1]],[520,450,"start",[1,0]],[460,450,"end",[-1,0]],[511.21,428.79,"start",[0.71,-0.71]],[468.79,428.79,"end",[-0.71,-0.71]]],"down":[[570,560,"end",[-1,0]],[600,530,"middle",[0,-1]],[600,590,"middle",[0,1]],[578.79,538.79,"end",[-0.71,-0.71]],[578.79,581.21,"end",[-0.71,0.71]]],"front":[[688.04,381.96,"start",[0.71,-0.71]],[688.04,430.04,"start",[0.71,0.71]],[639.96,381.96,"end",[-0.71,-0.71]],[698,406,"start",[1,0]],[664,372,"middle",[0,-1]]],"back":[[688.04,381.96,"start",[0.71,-0.71]],[688.04,430.04,"start",[0.71,0.71]],[639.96,381.96,"end",[-0.71,-0.71]],[698,406,"start",[1,0]],[664,372,"middle",[0,-1]]]},"o":["vd"],"need":"v","sel":"va","var":{"right":{"x":710,"y":524,"anc":"middle"},"up":{"x":630,"y":340,"anc":"start"},"left":{"x":490,"y":376,"anc":"middle"},"down":{"x":570,"y":560,"anc":"end"},"front":{"x":692.28,"y":377.72,"anc":"start"},"back":{"x":692.28,"y":377.72,"anc":"start"}},"vis":[],"t":"F","x":710,"y":480,"anc":"middle"},{"f":"ln","id":"il","pts":[[566,450],[420,450]],"dash":1,"w":3,"o":["id"],"need":"i","sel":"va","var":{"right":{},"up":{"pts":[[600,484],[600,630]]},"left":{"pts":[[634,450],[780,450]]},"down":{"pts":[[600,416],[600,270]]}},"col":"#1971c2","vis":[],"t":"F"},{"f":"ar","id":"ih","x0":430,"y0":450,"x1":404,"y1":450,"w":3,"o":["id"],"need":"i","sel":"va","var":{"right":{},"up":{"x0":600,"y0":620,"x1":600,"y1":646},"left":{"x0":770,"x1":796},"down":{"x0":600,"y0":280,"x1":600,"y1":254}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]],"vbases":{"right":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]],"up":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]],"left":[[720,420,"middle",[0,-1]],[750,450,"start",[1,0]],[690,450,"end",[-1,0]],[741.21,428.79,"start",[0.71,-0.71]],[698.79,428.79,"end",[-0.71,-0.71]]],"down":[[570,330,"end",[-1,0]],[600,300,"middle",[0,-1]],[600,360,"middle",[0,1]],[578.79,308.79,"end",[-0.71,-0.71]],[578.79,351.21,"end",[-0.71,0.71]]]},"o":["id"],"need":"i","sel":"va","var":{"right":{"x":384,"y":450,"anc":"end"},"up":{"x":630,"y":646,"anc":"start"},"left":{"x":816,"y":450,"anc":"start"},"down":{"x":570,"y":274,"anc":"end"}},"vis":[],"t":"F","x":480,"y":480,"anc":"middle"},{"f":"ar","id":"fl","x0":626,"y0":450,"x1":760,"y1":450,"w":5,"need":"f","sel":"fa","var":{"right":{},"up":{"x0":600,"y0":424,"x1":600,"y1":290},"left":{"x0":574,"x1":440},"down":{"x0":600,"y0":476,"x1":600,"y1":610}},"gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"flt","k":"f","bases":[[720,420,"middle",[0,-1]],[750,450,"start",[1,0]],[690,450,"end",[-1,0]],[741.21,428.79,"start",[0.71,-0.71]],[698.79,428.79,"end",[-0.71,-0.71]]],"vbases":{"right":[[720,420,"middle",[0,-1]],[750,450,"start",[1,0]],[690,450,"end",[-1,0]],[741.21,428.79,"start",[0.71,-0.71]],[698.79,428.79,"end",[-0.71,-0.71]]],"up":[[570,330,"end",[-1,0]],[600,300,"middle",[0,-1]],[600,360,"middle",[0,1]],[578.79,308.79,"end",[-0.71,-0.71]],[578.79,351.21,"end",[-0.71,0.71]]],"left":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]],"down":[[570,650,"end",[-1,0]],[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]]},"o":["fd"],"need":"f","sel":"fa","var":{"right":{"x":684,"y":526,"anc":"end"},"up":{"x":656,"y":240,"anc":"middle"},"left":{"x":480,"y":524,"anc":"middle"},"down":{"x":570,"y":658,"anc":"end"}},"vis":[],"t":"F","x":720,"y":420,"anc":"middle"},{"f":"c","id":"ox1","cx":1575,"cy":421.5,"r":7,"fill":"k","vis":[],"t":"F"},{"f":"lb","id":"handtx1","k":"hand","bases":[[1235,151.5,"start",[-1,-1]]],"need":"hand","vis":[],"t":"F","x":1235,"y":151.5,"anc":"start","n":"handx1"},{"f":"ar","id":"fa1x1","x0":1575,"y0":411.5,"x1":1575,"y1":201.5,"w":5,"need":"f1","sel":"f1a","var":{"up":{"x0":1575,"y0":411.5,"x1":1575,"y1":201.5},"down":{"x0":1575,"y0":431.5,"x1":1575,"y1":641.5}},"dflt":"up","gr":"f1d","vis":[],"t":"F"},{"f":"lb","id":"f1tx1","k":"f1","bases":[[1575,165.5,"middle",[0,-1]],[1599,177.5,"start",[1,-1]]],"vbases":{"up":[[1575,165.5,"middle",[0,-1]],[1599,177.5,"start",[1,-1]]],"down":[[1575,677.5,"middle",[0,1]],[1599,617.5,"start",[1,-1]]]},"need":"f1","sel":"f1a","var":{"up":{"x":1599,"y":177.5,"anc":"start"},"down":{"x":1599,"y":617.5,"anc":"start"}},"dflt":"up","vis":[],"t":"F","x":1575,"y":165.5,"anc":"middle","n":"f1x1"},{"f":"lb","id":"fn1tx1","k":"fn1","bases":[[1575,205.5,"middle",[0,1]],[1575,125.5,"middle",[0,-1]]],"vbases":{"up":[[1575,205.5,"middle",[0,1]],[1575,125.5,"middle",[0,-1]]],"down":[[1575,717.5,"middle",[0,1]],[1575,637.5,"middle",[0,-1]]]},"need":"fn1","sel":"f1a","var":{"up":{"x":1575,"y":65.5,"anc":"middle"},"down":{"x":1575,"y":717.5,"anc":"middle"}},"dflt":"up","vis":[],"t":"F","x":1575,"y":205.5,"anc":"middle","n":"fn1x1"},{"f":"ar","id":"fa2x1","x0":1568.8,"y0":427.7,"x1":1457.2,"y1":539.3,"w":5,"need":"f2","sel":"f2a","var":{"front":{"x0":1568.8,"y0":427.7,"x1":1457.2,"y1":539.3},"back":{"x0":1581.2,"y0":415.3,"x1":1692.8,"y1":303.7}},"dflt":"front","gr":"f2d","vis":[],"t":"F"},{"f":"lb","id":"f2tx1","k":"f2","bases":[[1438.6,561.62,"end",[-0.62,0.62]],[1481.2,515.3,"start",[1,-1]]],"vbases":{"front":[[1438.6,561.62,"end",[-0.62,0.62]],[1481.2,515.3,"start",[1,-1]]],"back":[[1711.4,281.38,"start",[0.62,-0.62]],[1716.8,279.7,"start",[1,-1]]]},"need":"f2","sel":"f2a","var":{"front":{"x":1415.97,"y":547.48,"anc":"end"},"back":{"x":1734.03,"y":295.52,"anc":"start"}},"dflt":"front","vis":[],"t":"F","x":1438.6,"y":561.62,"anc":"end","n":"f2x1"},{"f":"lb","id":"fn2tx1","k":"fn2","bases":[[1438.6,601.62,"end",[-0.62,1]],[1438.6,521.62,"end",[-0.62,-1]]],"vbases":{"front":[[1438.6,601.62,"end",[-0.62,1]],[1438.6,521.62,"end",[-0.62,-1]]],"back":[[1711.4,321.38,"start",[0.62,1]],[1711.4,241.38,"start",[0.62,-1]]]},"need":"fn2","sel":"f2a","var":{"front":{"x":1475.66,"y":648.13,"anc":"end"},"back":{"x":1709.02,"y":393.45,"anc":"start"}},"dflt":"front","vis":[],"t":"F","x":1438.6,"y":601.62,"anc":"end","n":"fn2x1"},{"f":"c","id":"fs2frontx1","cx":1441.08,"cy":555.42,"r":16,"fill":"w","sign":"•","need":"f2","sel":"f2a","var":{"front":{}},"vis":[],"t":"F"},{"f":"c","id":"fs2backx1","cx":1708.92,"cy":287.58,"r":16,"fill":"w","sign":"×","need":"f2","sel":"f2a","var":{"back":{}},"vis":[],"t":"F"},{"f":"ar","id":"fa3x1","x0":1565,"y0":421.5,"x1":1335,"y1":421.5,"w":5,"need":"f3","sel":"f3a","var":{"left":{"x0":1565,"y0":421.5,"x1":1335,"y1":421.5}},"dflt":"left","gr":"f3d","vis":[],"t":"F"},{"f":"lb","id":"f3tx1","k":"f3","bases":[[1305,421.5,"end",[-1,0]],[1359,397.5,"start",[1,-1]]],"vbases":{"left":[[1305,421.5,"end",[-1,0]],[1359,397.5,"start",[1,-1]]]},"need":"f3","sel":"f3a","var":{"left":{"x":1361.83,"y":357.9,"anc":"start"}},"dflt":"left","vis":[],"t":"F","x":1305,"y":421.5,"anc":"end","n":"f3x1"},{"f":"lb","id":"fn3tx1","k":"fn3","bases":[[1305,461.5,"end",[-1,1]],[1305,381.5,"end",[-1,-1]]],"vbases":{"left":[[1305,461.5,"end",[-1,1]],[1305,381.5,"end",[-1,-1]]]},"need":"fn3","sel":"f3a","var":{"left":{"x":1293.69,"y":450.19,"anc":"end"}},"dflt":"left","vis":[],"t":"F","x":1305,"y":461.5,"anc":"end","n":"fn3x1"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]},
  bf: {"vars":[],"items":[{"f":"ln","id":"bbox","pts":[[180,90],[1020,90],[1020,810],[180,810]],"w":2,"close":1,"need":"bs","col":"#868e96","vis":[],"t":"F"},{"f":"c","id":"bs0_0","cx":250,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_1","cx":250,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_2","cx":250,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_3","cx":250,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_0","cx":400,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_1","cx":400,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_2","cx":400,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_3","cx":400,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_0","cx":800,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_1","cx":800,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_2","cx":800,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_3","cx":800,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_0","cx":950,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_1","cx":950,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_2","cx":950,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_3","cx":950,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"lb","id":"bt","k":"b","bases":[[184,60,"start",[0,-1]],[164,120,"end",[-1,0]]],"need":"b","vis":[],"t":"F","x":184,"y":60,"anc":"start"},{"f":"c","id":"elc","cx":600,"cy":450,"r":18,"fill":"neg","sign":"−","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[560.4,410.4,"end",[-0.71,-0.71]],[639.6,410.4,"start",[0.71,-0.71]],[560.4,489.6,"end",[-0.71,0.71]],[600,394,"middle",[0,-1]],[544,450,"end",[-1,0]],[536.36,386.36,"end",[-0.71,-0.71]],[663.64,386.36,"start",[0.71,-0.71]],[536.36,513.64,"end",[-0.71,0.71]],[600,360,"middle",[0,-1]],[510,450,"end",[-1,0]]],"need":"el","vis":[],"t":"F","x":560.4,"y":410.4,"anc":"end"},{"f":"ar","id":"va","x0":626,"y0":450,"x1":770,"y1":450,"w":4,"need":"v","sel":"va","var":{"right":{},"up":{"x0":600,"y0":424,"x1":600,"y1":280},"left":{"x0":574,"x1":430},"down":{"x0":600,"y0":476,"x1":600,"y1":620}},"gr":"vd","col":"#1971c2","vis":[],"t":"F"},{"f":"c","id":"vs","cx":664,"cy":406,"r":18,"fill":"w","sign":"•","o":["vd"],"need":"v","sel":"va","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[710,480,"middle",[0,1]],[680,450,"end",[-1,0]],[740,450,"start",[1,0]],[688.79,471.21,"end",[-0.71,0.71]],[731.21,471.21,"start",[0.71,0.71]]],"vbases":{"right":[[710,480,"middle",[0,1]],[680,450,"end",[-1,0]],[740,450,"start",[1,0]],[688.79,471.21,"end",[-0.71,0.71]],[731.21,471.21,"start",[0.71,0.71]]],"up":[[630,340,"start",[1,0]],[600,370,"middle",[0,1]],[600,310,"middle",[0,-1]],[621.21,361.21,"start",[0.71,0.71]],[621.21,318.79,"start",[0.71,-0.71]]],"left":[[490,420,"middle",[0,-1]],[520,450,"start",[1,0]],[460,450,"end",[-1,0]],[511.21,428.79,"start",[0.71,-0.71]],[468.79,428.79,"end",[-0.71,-0.71]]],"down":[[570,560,"end",[-1,0]],[600,530,"middle",[0,-1]],[600,590,"middle",[0,1]],[578.79,538.79,"end",[-0.71,-0.71]],[578.79,581.21,"end",[-0.71,0.71]]],"front":[[688.04,381.96,"start",[0.71,-0.71]],[688.04,430.04,"start",[0.71,0.71]],[639.96,381.96,"end",[-0.71,-0.71]],[698,406,"start",[1,0]],[664,372,"middle",[0,-1]]],"back":[[688.04,381.96,"start",[0.71,-0.71]],[688.04,430.04,"start",[0.71,0.71]],[639.96,381.96,"end",[-0.71,-0.71]],[698,406,"start",[1,0]],[664,372,"middle",[0,-1]]]},"o":["vd"],"need":"v","sel":"va","var":{"right":{"x":710,"y":486,"anc":"middle"},"up":{"x":630,"y":340,"anc":"start"},"left":{"x":490,"y":414,"anc":"middle"},"down":{"x":570,"y":560,"anc":"end"},"front":{"x":688.04,"y":381.96,"anc":"start"},"back":{"x":688.04,"y":381.96,"anc":"start"}},"vis":[],"t":"F","x":710,"y":480,"anc":"middle"},{"f":"ln","id":"il","pts":[[566,450],[420,450]],"dash":1,"w":3,"o":["id"],"need":"i","sel":"va","var":{"right":{},"up":{"pts":[[600,484],[600,630]]},"left":{"pts":[[634,450],[780,450]]},"down":{"pts":[[600,416],[600,270]]}},"col":"#1971c2","vis":[],"t":"F"},{"f":"ar","id":"ih","x0":430,"y0":450,"x1":404,"y1":450,"w":3,"o":["id"],"need":"i","sel":"va","var":{"right":{},"up":{"x0":600,"y0":620,"x1":600,"y1":646},"left":{"x0":770,"x1":796},"down":{"x0":600,"y0":280,"x1":600,"y1":254}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]],"vbases":{"right":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]],"up":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]],"left":[[720,420,"middle",[0,-1]],[750,450,"start",[1,0]],[690,450,"end",[-1,0]],[741.21,428.79,"start",[0.71,-0.71]],[698.79,428.79,"end",[-0.71,-0.71]]],"down":[[570,330,"end",[-1,0]],[600,300,"middle",[0,-1]],[600,360,"middle",[0,1]],[578.79,308.79,"end",[-0.71,-0.71]],[578.79,351.21,"end",[-0.71,0.71]]]},"o":["id"],"need":"i","sel":"va","var":{"right":{"x":480,"y":486,"anc":"middle"},"up":{"x":630,"y":570,"anc":"start"},"left":{"x":720,"y":414,"anc":"middle"},"down":{"x":570,"y":330,"anc":"end"}},"vis":[],"t":"F","x":480,"y":480,"anc":"middle"},{"f":"ar","id":"fl","x0":626,"y0":450,"x1":760,"y1":450,"w":5,"need":"f","sel":"fa","var":{"right":{},"up":{"x0":600,"y0":424,"x1":600,"y1":290},"left":{"x0":574,"x1":440},"down":{"x0":600,"y0":476,"x1":600,"y1":610}},"gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"flt","k":"f","bases":[[720,420,"middle",[0,-1]],[750,450,"start",[1,0]],[690,450,"end",[-1,0]],[741.21,428.79,"start",[0.71,-0.71]],[698.79,428.79,"end",[-0.71,-0.71]]],"vbases":{"right":[[720,420,"middle",[0,-1]],[750,450,"start",[1,0]],[690,450,"end",[-1,0]],[741.21,428.79,"start",[0.71,-0.71]],[698.79,428.79,"end",[-0.71,-0.71]]],"up":[[570,330,"end",[-1,0]],[600,300,"middle",[0,-1]],[600,360,"middle",[0,1]],[578.79,308.79,"end",[-0.71,-0.71]],[578.79,351.21,"end",[-0.71,0.71]]],"left":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]],"down":[[570,650,"end",[-1,0]],[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]]},"o":["fd"],"need":"f","sel":"fa","var":{"right":{"x":750,"y":490,"anc":"start"},"up":{"x":570,"y":274,"anc":"end"},"left":{"x":450,"y":410,"anc":"end"},"down":{"x":570,"y":650,"anc":"end"}},"vis":[],"t":"F","x":720,"y":420,"anc":"middle"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU40s4sd(d, p, L){ tbFig_Draw(d, p, L, U40S4K.sd); }
function tbU40s4bf(d, p, L){ tbFig_Draw(d, p, L, U40S4K.bf); }
// ---- 40-5 磁界の中の円運動 の図（※ textbook/gen/make_section.py が textbook/gen/data/u40_s5.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U40S5K = {
  bf: {"vars":[],"items":[{"f":"ln","id":"bbox","pts":[[180,90],[1020,90],[1020,810],[180,810]],"w":2,"close":1,"need":"bs","col":"#868e96","vis":[],"t":"F"},{"f":"c","id":"bs0_0","cx":250,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_1","cx":250,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_2","cx":250,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_3","cx":250,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_0","cx":400,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_1","cx":400,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_2","cx":400,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_3","cx":400,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_0","cx":800,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_1","cx":800,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_2","cx":800,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_3","cx":800,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_0","cx":950,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_1","cx":950,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_2","cx":950,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_3","cx":950,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"lb","id":"bt","k":"b","bases":[[184,60,"start",[0,-1]],[164,120,"end",[-1,0]]],"need":"b","vis":[],"t":"F","x":184,"y":60,"anc":"start"},{"f":"c","id":"elc","cx":600,"cy":450,"r":18,"fill":"neg","sign":"−","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[560.4,410.4,"end",[-0.71,-0.71]],[639.6,410.4,"start",[0.71,-0.71]],[560.4,489.6,"end",[-0.71,0.71]],[600,394,"middle",[0,-1]],[544,450,"end",[-1,0]],[536.36,386.36,"end",[-0.71,-0.71]],[663.64,386.36,"start",[0.71,-0.71]],[536.36,513.64,"end",[-0.71,0.71]],[600,360,"middle",[0,-1]],[510,450,"end",[-1,0]]],"need":"el","vis":[],"t":"F","x":560.4,"y":410.4,"anc":"end"},{"f":"ar","id":"va","x0":626,"y0":450,"x1":770,"y1":450,"w":4,"need":"v","gr":"vd","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[710,480,"middle",[0,1]],[680,450,"end",[-1,0]],[740,450,"start",[1,0]],[688.79,471.21,"end",[-0.71,0.71]],[731.21,471.21,"start",[0.71,0.71]]],"o":["vd"],"need":"v","vis":[],"t":"F","x":746,"y":490,"anc":"start"},{"f":"ln","id":"il","pts":[[566,450],[420,450]],"dash":1,"w":3,"o":["id"],"need":"i","col":"#1971c2","vis":[],"t":"F"},{"f":"ar","id":"ih","x0":430,"y0":450,"x1":404,"y1":450,"w":3,"o":["id"],"need":"i","col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]],"o":["id"],"need":"i","vis":[],"t":"F","x":480,"y":480,"anc":"middle"},{"f":"ar","id":"fl","x0":600,"y0":476,"x1":600,"y1":610,"w":5,"need":"f","sel":"path","var":{"":{}},"gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"flt","k":"f","bases":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]],"vbases":{"":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]]},"o":["fd"],"need":"f","sel":"path","var":{"":{"x":630,"y":570,"anc":"start"}},"vis":[],"t":"F","x":630,"y":570,"anc":"start"},{"f":"ar","id":"fcr","x0":600,"y0":476,"x1":600,"y1":580,"w":5,"need":"f","sel":"path","var":{"circle":{}},"gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"fct","k":"f","bases":[[570,540,"end",[-1,0]],[600,510,"middle",[0,-1]],[600,570,"middle",[0,1]],[578.79,518.79,"end",[-0.71,-0.71]],[578.79,561.21,"end",[-0.71,0.71]]],"vbases":{"circle":[[570,540,"end",[-1,0]],[600,510,"middle",[0,-1]],[600,570,"middle",[0,1]],[578.79,518.79,"end",[-0.71,-0.71]],[578.79,561.21,"end",[-0.71,0.71]]]},"o":["fd"],"need":"f","sel":"path","var":{"circle":{"x":600,"y":660,"anc":"middle"}},"vis":[],"t":"F","x":570,"y":540,"anc":"end"},{"f":"ar","id":"fca","x0":600,"y0":424,"x1":600,"y1":320,"w":5,"need":"fc","sel":"path","var":{"circle":{}},"gr":"fcd","col":"#868e96","vis":[],"t":"F"},{"f":"lb","id":"fct","k":"fc","bases":[[570,360,"end",[-1,0]],[600,330,"middle",[0,-1]],[600,390,"middle",[0,1]],[578.79,338.79,"end",[-0.71,-0.71]],[578.79,381.21,"end",[-0.71,0.71]]],"vbases":{"circle":[[570,360,"end",[-1,0]],[600,330,"middle",[0,-1]],[600,390,"middle",[0,1]],[578.79,338.79,"end",[-0.71,-0.71]],[578.79,381.21,"end",[-0.71,0.71]]]},"o":["fcd"],"need":"fc","sel":"path","var":{"circle":{"x":570,"y":360,"anc":"end"}},"vis":[],"t":"F","x":570,"y":360,"anc":"end"},{"f":"ln","id":"pc","pts":[[629.84,452.64],[660.17,461.01],[688.44,474.81],[713.68,493.6],[735.02,516.71],[751.74,543.35],[763.27,572.63],[769.2,603.52],[769.34,634.98],[763.68,665.93],[752.41,695.3],[735.93,722.09],[714.79,745.39],[689.72,764.4],[661.58,778.46],[631.32,787.09],[600,790],[568.68,787.09],[538.42,778.46],[510.28,764.4],[485.21,745.39],[464.07,722.09],[447.59,695.3],[436.32,665.93],[430.66,634.98],[430.8,603.52],[436.73,572.63],[448.26,543.35],[464.98,516.71],[486.32,493.6],[511.56,474.81],[539.83,461.01],[570.16,452.64]],"dash":1,"w":3,"o":["pathd"],"sel":"path","var":{"circle":{}},"col":"#868e96","vis":[],"t":"F"},{"f":"ln","id":"pct","pts":[[629.84,452.64],[660.17,461.01],[688.44,474.81],[713.68,493.6],[735.02,516.71],[751.74,543.35],[763.27,572.63],[769.2,603.52],[769.34,634.98],[763.68,665.93],[752.41,695.3],[735.93,722.09],[714.79,745.39],[689.72,764.4],[661.58,778.46],[631.32,787.09],[600,790],[568.68,787.09],[538.42,778.46],[510.28,764.4],[485.21,745.39],[464.07,722.09],[447.59,695.3],[436.32,665.93],[430.66,634.98],[430.8,603.52],[436.73,572.63],[448.26,543.35],[464.98,516.71],[486.32,493.6],[511.56,474.81],[539.83,461.01],[570.16,452.64]],"w":6,"noobs":1,"sel":"path","var":{"circle":{}},"col":"#e67700","vis":[],"t":"F","tt":"mv"},{"f":"c","id":"oc","cx":600,"cy":620,"r":7,"fill":"k","o":["pathd"],"sel":"path","var":{"circle":{}},"vis":[],"t":"F"},{"f":"lb","id":"ot","k":"o","bases":[[600,646,"middle",[0,1]],[574,620,"end",[-1,0]],[626,620,"start",[1,0]],[581.62,638.38,"end",[-0.71,0.71]],[618.38,638.38,"start",[0.71,0.71]]],"vbases":{"circle":[[600,646,"middle",[0,1]],[574,620,"end",[-1,0]],[626,620,"start",[1,0]],[581.62,638.38,"end",[-0.71,0.71]],[618.38,638.38,"start",[0.71,0.71]]]},"o":["pathd"],"need":"o","sel":"path","var":{"circle":{"x":574,"y":612,"anc":"end"}},"vis":[],"t":"F","x":600,"y":646,"anc":"middle"},{"f":"ar","id":"rra","x0":550,"y0":620,"x1":550,"y1":450,"two":1,"w":2,"o":["rrd"],"need":"rr","sel":"path","var":{"circle":{}},"vis":[],"t":"F"},{"f":"ln","id":"rre","pts":[[578,450],[536,450]],"dash":1,"w":2,"o":["rrd"],"need":"rr","sel":"path","var":{"circle":{}},"vis":[],"t":"F"},{"f":"lb","id":"rrt","k":"rr","bases":[[524,535,"end",[-1,0]],[550,509,"middle",[0,-1]],[550,561,"middle",[0,1]],[531.62,516.62,"end",[-0.71,-0.71]],[531.62,553.38,"end",[-0.71,0.71]]],"vbases":{"circle":[[524,535,"end",[-1,0]],[550,509,"middle",[0,-1]],[550,561,"middle",[0,1]],[531.62,516.62,"end",[-0.71,-0.71]],[531.62,553.38,"end",[-0.71,0.71]]]},"o":["rrd"],"need":"rr","sel":"path","var":{"circle":{"x":524,"y":535,"anc":"end"}},"vis":[],"t":"F","x":524,"y":535,"anc":"end"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU40s5bf(d, p, L){ tbFig_Draw(d, p, L, U40S5K.bf); }
// ---- 40-6 1周の時間 の図（※ textbook/gen/make_section.py が textbook/gen/data/u40_s6.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U40S6K = {
  bf: {"vars":[],"items":[{"f":"ln","id":"bbox","pts":[[180,90],[1020,90],[1020,810],[180,810]],"w":2,"close":1,"need":"bs","col":"#868e96","vis":[],"t":"F"},{"f":"c","id":"bs0_0","cx":250,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_1","cx":250,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_2","cx":250,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_3","cx":250,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_0","cx":400,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_1","cx":400,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_2","cx":400,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_3","cx":400,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_0","cx":800,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_1","cx":800,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_2","cx":800,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_3","cx":800,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_0","cx":950,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_1","cx":950,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_2","cx":950,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_3","cx":950,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"lb","id":"bt","k":"b","bases":[[184,60,"start",[0,-1]],[164,120,"end",[-1,0]]],"need":"b","vis":[],"t":"F","x":184,"y":60,"anc":"start"},{"f":"c","id":"elc","cx":600,"cy":450,"r":18,"fill":"neg","sign":"−","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[560.4,410.4,"end",[-0.71,-0.71]],[639.6,410.4,"start",[0.71,-0.71]],[560.4,489.6,"end",[-0.71,0.71]],[600,394,"middle",[0,-1]],[544,450,"end",[-1,0]],[536.36,386.36,"end",[-0.71,-0.71]],[663.64,386.36,"start",[0.71,-0.71]],[536.36,513.64,"end",[-0.71,0.71]],[600,360,"middle",[0,-1]],[510,450,"end",[-1,0]]],"need":"el","vis":[],"t":"F","x":616.97,"y":325.55,"anc":"start"},{"f":"ar","id":"va","x0":626,"y0":450,"x1":770,"y1":450,"w":4,"need":"v","sel":"va","var":{"right":{}},"gr":"vd","col":"#1971c2","vis":[],"t":"F"},{"f":"c","id":"vs","cx":664,"cy":406,"r":18,"fill":"w","sign":"•","o":["vd"],"need":"v","sel":"va","var":{"front":{}},"vis":[],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[710,480,"middle",[0,1]],[680,450,"end",[-1,0]],[740,450,"start",[1,0]],[688.79,471.21,"end",[-0.71,0.71]],[731.21,471.21,"start",[0.71,0.71]]],"vbases":{"right":[[710,480,"middle",[0,1]],[680,450,"end",[-1,0]],[740,450,"start",[1,0]],[688.79,471.21,"end",[-0.71,0.71]],[731.21,471.21,"start",[0.71,0.71]]],"front":[[688.04,381.96,"start",[0.71,-0.71]],[688.04,430.04,"start",[0.71,0.71]],[639.96,381.96,"end",[-0.71,-0.71]],[698,406,"start",[1,0]],[664,372,"middle",[0,-1]]]},"o":["vd"],"need":"v","sel":"va","var":{"right":{"x":746,"y":490,"anc":"start"},"front":{"x":762.99,"y":414.49,"anc":"start"}},"vis":[],"t":"F","x":710,"y":480,"anc":"middle"},{"f":"ln","id":"il","pts":[[566,450],[420,450]],"dash":1,"w":3,"o":["id"],"need":"i","sel":"va","var":{"right":{}},"col":"#1971c2","vis":[],"t":"F"},{"f":"ar","id":"ih","x0":430,"y0":450,"x1":404,"y1":450,"w":3,"o":["id"],"need":"i","sel":"va","var":{"right":{}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]],"vbases":{"right":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]]},"o":["id"],"need":"i","sel":"va","var":{"right":{"x":480,"y":480,"anc":"middle"}},"vis":[],"t":"F","x":480,"y":480,"anc":"middle"},{"f":"ar","id":"fl","x0":600,"y0":476,"x1":600,"y1":610,"w":5,"need":"f","sel":["path","fa"],"var":{"|down":{},"line|down":{}},"gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"flt","k":"f","bases":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]],"vbases":{"|down":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]],"line|down":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]]},"o":["fd"],"need":"f","sel":["path","fa"],"var":{"|down":{"x":630,"y":570,"anc":"start"},"line|down":{"x":630,"y":570,"anc":"start"}},"vis":[],"t":"F","x":630,"y":570,"anc":"start"},{"f":"ar","id":"fcr","x0":600,"y0":476,"x1":600,"y1":580,"w":5,"need":"f","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"y0":424,"y1":320}},"gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"fct","k":"f","bases":[[570,540,"end",[-1,0]],[600,510,"middle",[0,-1]],[600,570,"middle",[0,1]],[578.79,518.79,"end",[-0.71,-0.71]],[578.79,561.21,"end",[-0.71,0.71]]],"vbases":{"circle|right|cw":[[570,540,"end",[-1,0]],[600,510,"middle",[0,-1]],[600,570,"middle",[0,1]],[578.79,518.79,"end",[-0.71,-0.71]],[578.79,561.21,"end",[-0.71,0.71]]],"circle|right|ccw":[[570,360,"end",[-1,0]],[600,330,"middle",[0,-1]],[600,390,"middle",[0,1]],[578.79,338.79,"end",[-0.71,-0.71]],[578.79,381.21,"end",[-0.71,0.71]]]},"o":["fd"],"need":"f","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":570,"y":540,"anc":"end"},"circle|right|ccw":{"x":570,"y":360,"anc":"end"}},"vis":[],"t":"F","x":570,"y":540,"anc":"end"},{"f":"ar","id":"fca","x0":600,"y0":424,"x1":600,"y1":320,"w":5,"need":"fc","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"y0":476,"y1":580}},"gr":"fcd","col":"#868e96","vis":[],"t":"F"},{"f":"lb","id":"fct","k":"fc","bases":[[570,360,"end",[-1,0]],[600,330,"middle",[0,-1]],[600,390,"middle",[0,1]],[578.79,338.79,"end",[-0.71,-0.71]],[578.79,381.21,"end",[-0.71,0.71]]],"vbases":{"circle|right|cw":[[570,360,"end",[-1,0]],[600,330,"middle",[0,-1]],[600,390,"middle",[0,1]],[578.79,338.79,"end",[-0.71,-0.71]],[578.79,381.21,"end",[-0.71,0.71]]],"circle|right|ccw":[[570,540,"end",[-1,0]],[600,510,"middle",[0,-1]],[600,570,"middle",[0,1]],[578.79,518.79,"end",[-0.71,-0.71]],[578.79,561.21,"end",[-0.71,0.71]]]},"o":["fcd"],"need":"fc","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":570,"y":360,"anc":"end"},"circle|right|ccw":{"x":570,"y":540,"anc":"end"}},"vis":[],"t":"F","x":570,"y":360,"anc":"end"},{"f":"ln","id":"pc","pts":[[629.84,452.64],[660.17,461.01],[688.44,474.81],[713.68,493.6],[735.02,516.71],[751.74,543.35],[763.27,572.63],[769.2,603.52],[769.34,634.98],[763.68,665.93],[752.41,695.3],[735.93,722.09],[714.79,745.39],[689.72,764.4],[661.58,778.46],[631.32,787.09],[600,790],[568.68,787.09],[538.42,778.46],[510.28,764.4],[485.21,745.39],[464.07,722.09],[447.59,695.3],[436.32,665.93],[430.66,634.98],[430.8,603.52],[436.73,572.63],[448.26,543.35],[464.98,516.71],[486.32,493.6],[511.56,474.81],[539.83,461.01],[570.16,452.64]],"dash":1,"w":3,"o":["pathd"],"sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"pts":[[629.84,447.36],[660.17,438.99],[688.44,425.19],[713.68,406.4],[735.02,383.29],[751.74,356.65],[763.27,327.37],[769.2,296.48],[769.34,265.02],[763.68,234.07],[752.41,204.7],[735.93,177.91],[714.79,154.61],[689.72,135.6],[661.58,121.54],[631.32,112.91],[600,110],[568.68,112.91],[538.42,121.54],[510.28,135.6],[485.21,154.61],[464.07,177.91],[447.59,204.7],[436.32,234.07],[430.66,265.02],[430.8,296.48],[436.73,327.37],[448.26,356.65],[464.98,383.29],[486.32,406.4],[511.56,425.19],[539.83,438.99],[570.16,447.36]]}},"col":"#868e96","vis":[],"t":"F"},{"f":"ln","id":"pct","pts":[[629.84,452.64],[660.17,461.01],[688.44,474.81],[713.68,493.6],[735.02,516.71],[751.74,543.35],[763.27,572.63],[769.2,603.52],[769.34,634.98],[763.68,665.93],[752.41,695.3],[735.93,722.09],[714.79,745.39],[689.72,764.4],[661.58,778.46],[631.32,787.09],[600,790],[568.68,787.09],[538.42,778.46],[510.28,764.4],[485.21,745.39],[464.07,722.09],[447.59,695.3],[436.32,665.93],[430.66,634.98],[430.8,603.52],[436.73,572.63],[448.26,543.35],[464.98,516.71],[486.32,493.6],[511.56,474.81],[539.83,461.01],[570.16,452.64]],"w":6,"noobs":1,"sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"pts":[[629.84,447.36],[660.17,438.99],[688.44,425.19],[713.68,406.4],[735.02,383.29],[751.74,356.65],[763.27,327.37],[769.2,296.48],[769.34,265.02],[763.68,234.07],[752.41,204.7],[735.93,177.91],[714.79,154.61],[689.72,135.6],[661.58,121.54],[631.32,112.91],[600,110],[568.68,112.91],[538.42,121.54],[510.28,135.6],[485.21,154.61],[464.07,177.91],[447.59,204.7],[436.32,234.07],[430.66,265.02],[430.8,296.48],[436.73,327.37],[448.26,356.65],[464.98,383.29],[486.32,406.4],[511.56,425.19],[539.83,438.99],[570.16,447.36]]}},"col":"#e67700","vis":[],"t":"F","tt":"mv"},{"f":"ln","id":"plp","pts":[[630,450],[980,450]],"dash":1,"w":3,"o":["pathd"],"sel":["path","va"],"var":{"line|right":{}},"col":"#868e96","vis":[],"t":"F"},{"f":"ln","id":"plt","pts":[[630,450],[647.5,450],[665,450],[682.5,450],[700,450],[717.5,450],[735,450],[752.5,450],[770,450],[787.5,450],[805,450],[822.5,450],[840,450],[857.5,450],[875,450],[892.5,450],[910,450],[927.5,450],[945,450],[962.5,450],[980,450]],"w":6,"noobs":1,"sel":["path","va"],"var":{"line|right":{}},"col":"#e67700","vis":[],"t":"F","tt":"mv"},{"f":"ln","id":"pfr","o":["mv"],"sel":["path","va"],"var":{"line|front":{}},"vis":[],"t":"F","pts":[[644,450],[643.62,455.74],[642.5,461.39],[640.65,466.84],[638.11,472],[634.91,476.79],[631.11,481.11],[626.79,484.91],[622,488.11],[616.84,490.65],[611.39,492.5],[605.74,493.62],[600,494],[594.26,493.62],[588.61,492.5],[583.16,490.65],[578,488.11],[573.21,484.91],[568.89,481.11],[565.09,476.79],[561.89,472],[559.35,466.84],[557.5,461.39],[556.38,455.74],[556,450],[556.38,444.26],[557.5,438.61],[559.35,433.16],[561.89,428],[565.09,423.21],[568.89,418.89],[573.21,415.09],[578,411.89],[583.16,409.35],[588.61,407.5],[594.26,406.38],[600,406],[605.74,406.38],[611.39,407.5],[616.84,409.35],[622,411.89],[626.79,415.09],[631.11,418.89],[634.91,423.21],[638.11,428],[640.65,433.16],[642.5,438.61],[643.62,444.26],[644,450]],"close":1},{"f":"c","id":"oc","cx":600,"cy":620,"r":7,"fill":"k","o":["pathd"],"sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"cy":280}},"vis":[],"t":"F"},{"f":"lb","id":"ot","k":"o","bases":[[600,646,"middle",[0,1]],[574,620,"end",[-1,0]],[626,620,"start",[1,0]],[581.62,638.38,"end",[-0.71,0.71]],[618.38,638.38,"start",[0.71,0.71]]],"vbases":{"circle|right|cw":[[600,646,"middle",[0,1]],[574,620,"end",[-1,0]],[626,620,"start",[1,0]],[581.62,638.38,"end",[-0.71,0.71]],[618.38,638.38,"start",[0.71,0.71]]],"circle|right|ccw":[[600,254,"middle",[0,-1]],[626,280,"start",[1,0]],[574,280,"end",[-1,0]],[618.38,261.62,"start",[0.71,-0.71]],[581.62,261.62,"end",[-0.71,-0.71]]]},"o":["pathd"],"need":"o","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":600,"y":658,"anc":"middle"},"circle|right|ccw":{"x":600,"y":242,"anc":"middle"}},"vis":[],"t":"F","x":600,"y":646,"anc":"middle"},{"f":"ar","id":"rra","x0":550,"y0":620,"x1":550,"y1":450,"two":1,"w":2,"o":["rrd"],"need":"rr","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"y0":280}},"vis":[],"t":"F"},{"f":"ln","id":"rre","pts":[[578,450],[536,450]],"dash":1,"w":2,"o":["rrd"],"need":"rr","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{}},"vis":[],"t":"F"},{"f":"lb","id":"rrt","k":"rr","bases":[[524,535,"end",[-1,0]],[550,509,"middle",[0,-1]],[550,561,"middle",[0,1]],[531.62,516.62,"end",[-0.71,-0.71]],[531.62,553.38,"end",[-0.71,0.71]]],"vbases":{"circle|right|cw":[[524,535,"end",[-1,0]],[550,509,"middle",[0,-1]],[550,561,"middle",[0,1]],[531.62,516.62,"end",[-0.71,-0.71]],[531.62,553.38,"end",[-0.71,0.71]]],"circle|right|ccw":[[524,365,"end",[-1,0]],[550,339,"middle",[0,-1]],[550,391,"middle",[0,1]],[531.62,346.62,"end",[-0.71,-0.71]],[531.62,383.38,"end",[-0.71,0.71]]]},"o":["rrd"],"need":"rr","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":524,"y":535,"anc":"end"},"circle|right|ccw":{"x":524,"y":365,"anc":"end"}},"vis":[],"t":"F","x":524,"y":535,"anc":"end"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]},
  bc: {"vars":[],"items":[{"f":"ln","id":"bbox","pts":[[180,90],[1020,90],[1020,810],[180,810]],"w":2,"close":1,"need":"bs","col":"#868e96","vis":[],"t":"F"},{"f":"c","id":"bs0_0","cx":250,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_1","cx":250,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_2","cx":250,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs0_3","cx":250,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_0","cx":400,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_1","cx":400,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_2","cx":400,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs1_3","cx":400,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_0","cx":800,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_1","cx":800,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_2","cx":800,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs2_3","cx":800,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_0","cx":950,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_1","cx":950,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_2","cx":950,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"c","id":"bs3_3","cx":950,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[],"t":"F"},{"f":"lb","id":"bt","k":"b","bases":[[184,60,"start",[0,-1]],[164,120,"end",[-1,0]]],"need":"b","vis":[],"t":"F","x":184,"y":60,"anc":"start"},{"f":"c","id":"elc","cx":600,"cy":450,"r":18,"fill":"neg","sign":"−","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[560.4,410.4,"end",[-0.71,-0.71]],[639.6,410.4,"start",[0.71,-0.71]],[560.4,489.6,"end",[-0.71,0.71]],[600,394,"middle",[0,-1]],[544,450,"end",[-1,0]],[536.36,386.36,"end",[-0.71,-0.71]],[663.64,386.36,"start",[0.71,-0.71]],[536.36,513.64,"end",[-0.71,0.71]],[600,360,"middle",[0,-1]],[510,450,"end",[-1,0]]],"need":"el","vis":[],"t":"F","x":616.97,"y":325.55,"anc":"start"},{"f":"ar","id":"va","x0":626,"y0":450,"x1":770,"y1":450,"w":4,"need":"v","sel":"va","var":{"right":{}},"gr":"vd","col":"#1971c2","vis":[],"t":"F"},{"f":"c","id":"vs","cx":664,"cy":406,"r":18,"fill":"w","sign":"•","o":["vd"],"need":"v","sel":"va","var":{"front":{}},"vis":[],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[710,480,"middle",[0,1]],[680,450,"end",[-1,0]],[740,450,"start",[1,0]],[688.79,471.21,"end",[-0.71,0.71]],[731.21,471.21,"start",[0.71,0.71]]],"vbases":{"right":[[710,480,"middle",[0,1]],[680,450,"end",[-1,0]],[740,450,"start",[1,0]],[688.79,471.21,"end",[-0.71,0.71]],[731.21,471.21,"start",[0.71,0.71]]],"front":[[688.04,381.96,"start",[0.71,-0.71]],[688.04,430.04,"start",[0.71,0.71]],[639.96,381.96,"end",[-0.71,-0.71]],[698,406,"start",[1,0]],[664,372,"middle",[0,-1]]]},"o":["vd"],"need":"v","sel":"va","var":{"right":{"x":746,"y":490,"anc":"start"},"front":{"x":762.99,"y":414.49,"anc":"start"}},"vis":[],"t":"F","x":710,"y":480,"anc":"middle"},{"f":"ln","id":"il","pts":[[566,450],[420,450]],"dash":1,"w":3,"o":["id"],"need":"i","sel":"va","var":{"right":{}},"col":"#1971c2","vis":[],"t":"F"},{"f":"ar","id":"ih","x0":430,"y0":450,"x1":404,"y1":450,"w":3,"o":["id"],"need":"i","sel":"va","var":{"right":{}},"col":"#1971c2","vis":[],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]],"vbases":{"right":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]]},"o":["id"],"need":"i","sel":"va","var":{"right":{"x":480,"y":480,"anc":"middle"}},"vis":[],"t":"F","x":480,"y":480,"anc":"middle"},{"f":"ar","id":"fl","x0":600,"y0":476,"x1":600,"y1":610,"w":5,"need":"f","sel":["path","fa"],"var":{"|down":{},"line|down":{}},"gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"flt","k":"f","bases":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]],"vbases":{"|down":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]],"line|down":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]]},"o":["fd"],"need":"f","sel":["path","fa"],"var":{"|down":{"x":630,"y":570,"anc":"start"},"line|down":{"x":630,"y":570,"anc":"start"}},"vis":[],"t":"F","x":630,"y":570,"anc":"start"},{"f":"ar","id":"fcr","x0":600,"y0":476,"x1":600,"y1":580,"w":5,"need":"f","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"y0":424,"y1":320}},"gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"fct","k":"f","bases":[[570,540,"end",[-1,0]],[600,510,"middle",[0,-1]],[600,570,"middle",[0,1]],[578.79,518.79,"end",[-0.71,-0.71]],[578.79,561.21,"end",[-0.71,0.71]]],"vbases":{"circle|right|cw":[[570,540,"end",[-1,0]],[600,510,"middle",[0,-1]],[600,570,"middle",[0,1]],[578.79,518.79,"end",[-0.71,-0.71]],[578.79,561.21,"end",[-0.71,0.71]]],"circle|right|ccw":[[570,360,"end",[-1,0]],[600,330,"middle",[0,-1]],[600,390,"middle",[0,1]],[578.79,338.79,"end",[-0.71,-0.71]],[578.79,381.21,"end",[-0.71,0.71]]]},"o":["fd"],"need":"f","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":570,"y":540,"anc":"end"},"circle|right|ccw":{"x":570,"y":360,"anc":"end"}},"vis":[],"t":"F","x":570,"y":540,"anc":"end"},{"f":"ar","id":"fca","x0":600,"y0":424,"x1":600,"y1":320,"w":5,"need":"fc","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"y0":476,"y1":580}},"gr":"fcd","col":"#868e96","vis":[],"t":"F"},{"f":"lb","id":"fct","k":"fc","bases":[[570,360,"end",[-1,0]],[600,330,"middle",[0,-1]],[600,390,"middle",[0,1]],[578.79,338.79,"end",[-0.71,-0.71]],[578.79,381.21,"end",[-0.71,0.71]]],"vbases":{"circle|right|cw":[[570,360,"end",[-1,0]],[600,330,"middle",[0,-1]],[600,390,"middle",[0,1]],[578.79,338.79,"end",[-0.71,-0.71]],[578.79,381.21,"end",[-0.71,0.71]]],"circle|right|ccw":[[570,540,"end",[-1,0]],[600,510,"middle",[0,-1]],[600,570,"middle",[0,1]],[578.79,518.79,"end",[-0.71,-0.71]],[578.79,561.21,"end",[-0.71,0.71]]]},"o":["fcd"],"need":"fc","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":570,"y":360,"anc":"end"},"circle|right|ccw":{"x":570,"y":540,"anc":"end"}},"vis":[],"t":"F","x":570,"y":360,"anc":"end"},{"f":"ln","id":"pc","pts":[[629.84,452.64],[660.17,461.01],[688.44,474.81],[713.68,493.6],[735.02,516.71],[751.74,543.35],[763.27,572.63],[769.2,603.52],[769.34,634.98],[763.68,665.93],[752.41,695.3],[735.93,722.09],[714.79,745.39],[689.72,764.4],[661.58,778.46],[631.32,787.09],[600,790],[568.68,787.09],[538.42,778.46],[510.28,764.4],[485.21,745.39],[464.07,722.09],[447.59,695.3],[436.32,665.93],[430.66,634.98],[430.8,603.52],[436.73,572.63],[448.26,543.35],[464.98,516.71],[486.32,493.6],[511.56,474.81],[539.83,461.01],[570.16,452.64]],"dash":1,"w":3,"o":["pathd"],"sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"pts":[[629.84,447.36],[660.17,438.99],[688.44,425.19],[713.68,406.4],[735.02,383.29],[751.74,356.65],[763.27,327.37],[769.2,296.48],[769.34,265.02],[763.68,234.07],[752.41,204.7],[735.93,177.91],[714.79,154.61],[689.72,135.6],[661.58,121.54],[631.32,112.91],[600,110],[568.68,112.91],[538.42,121.54],[510.28,135.6],[485.21,154.61],[464.07,177.91],[447.59,204.7],[436.32,234.07],[430.66,265.02],[430.8,296.48],[436.73,327.37],[448.26,356.65],[464.98,383.29],[486.32,406.4],[511.56,425.19],[539.83,438.99],[570.16,447.36]]}},"col":"#868e96","vis":[],"t":"F"},{"f":"ln","id":"pct","pts":[[629.84,452.64],[660.17,461.01],[688.44,474.81],[713.68,493.6],[735.02,516.71],[751.74,543.35],[763.27,572.63],[769.2,603.52],[769.34,634.98],[763.68,665.93],[752.41,695.3],[735.93,722.09],[714.79,745.39],[689.72,764.4],[661.58,778.46],[631.32,787.09],[600,790],[568.68,787.09],[538.42,778.46],[510.28,764.4],[485.21,745.39],[464.07,722.09],[447.59,695.3],[436.32,665.93],[430.66,634.98],[430.8,603.52],[436.73,572.63],[448.26,543.35],[464.98,516.71],[486.32,493.6],[511.56,474.81],[539.83,461.01],[570.16,452.64]],"w":6,"noobs":1,"sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"pts":[[629.84,447.36],[660.17,438.99],[688.44,425.19],[713.68,406.4],[735.02,383.29],[751.74,356.65],[763.27,327.37],[769.2,296.48],[769.34,265.02],[763.68,234.07],[752.41,204.7],[735.93,177.91],[714.79,154.61],[689.72,135.6],[661.58,121.54],[631.32,112.91],[600,110],[568.68,112.91],[538.42,121.54],[510.28,135.6],[485.21,154.61],[464.07,177.91],[447.59,204.7],[436.32,234.07],[430.66,265.02],[430.8,296.48],[436.73,327.37],[448.26,356.65],[464.98,383.29],[486.32,406.4],[511.56,425.19],[539.83,438.99],[570.16,447.36]]}},"col":"#e67700","vis":[],"t":"F","tt":"mv"},{"f":"ln","id":"plp","pts":[[630,450],[980,450]],"dash":1,"w":3,"o":["pathd"],"sel":["path","va"],"var":{"line|right":{}},"col":"#868e96","vis":[],"t":"F"},{"f":"ln","id":"plt","pts":[[630,450],[647.5,450],[665,450],[682.5,450],[700,450],[717.5,450],[735,450],[752.5,450],[770,450],[787.5,450],[805,450],[822.5,450],[840,450],[857.5,450],[875,450],[892.5,450],[910,450],[927.5,450],[945,450],[962.5,450],[980,450]],"w":6,"noobs":1,"sel":["path","va"],"var":{"line|right":{}},"col":"#e67700","vis":[],"t":"F","tt":"mv"},{"f":"ln","id":"pfr","o":["mv"],"sel":["path","va"],"var":{"line|front":{}},"vis":[],"t":"F","pts":[[644,450],[643.62,455.74],[642.5,461.39],[640.65,466.84],[638.11,472],[634.91,476.79],[631.11,481.11],[626.79,484.91],[622,488.11],[616.84,490.65],[611.39,492.5],[605.74,493.62],[600,494],[594.26,493.62],[588.61,492.5],[583.16,490.65],[578,488.11],[573.21,484.91],[568.89,481.11],[565.09,476.79],[561.89,472],[559.35,466.84],[557.5,461.39],[556.38,455.74],[556,450],[556.38,444.26],[557.5,438.61],[559.35,433.16],[561.89,428],[565.09,423.21],[568.89,418.89],[573.21,415.09],[578,411.89],[583.16,409.35],[588.61,407.5],[594.26,406.38],[600,406],[605.74,406.38],[611.39,407.5],[616.84,409.35],[622,411.89],[626.79,415.09],[631.11,418.89],[634.91,423.21],[638.11,428],[640.65,433.16],[642.5,438.61],[643.62,444.26],[644,450]],"close":1},{"f":"c","id":"oc","cx":600,"cy":620,"r":7,"fill":"k","o":["pathd"],"sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"cy":280}},"vis":[],"t":"F"},{"f":"lb","id":"ot","k":"o","bases":[[600,646,"middle",[0,1]],[574,620,"end",[-1,0]],[626,620,"start",[1,0]],[581.62,638.38,"end",[-0.71,0.71]],[618.38,638.38,"start",[0.71,0.71]]],"vbases":{"circle|right|cw":[[600,646,"middle",[0,1]],[574,620,"end",[-1,0]],[626,620,"start",[1,0]],[581.62,638.38,"end",[-0.71,0.71]],[618.38,638.38,"start",[0.71,0.71]]],"circle|right|ccw":[[600,254,"middle",[0,-1]],[626,280,"start",[1,0]],[574,280,"end",[-1,0]],[618.38,261.62,"start",[0.71,-0.71]],[581.62,261.62,"end",[-0.71,-0.71]]]},"o":["pathd"],"need":"o","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":600,"y":658,"anc":"middle"},"circle|right|ccw":{"x":600,"y":242,"anc":"middle"}},"vis":[],"t":"F","x":600,"y":646,"anc":"middle"},{"f":"ar","id":"rra","x0":550,"y0":620,"x1":550,"y1":450,"two":1,"w":2,"o":["rrd"],"need":"rr","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"y0":280}},"vis":[],"t":"F"},{"f":"ln","id":"rre","pts":[[578,450],[536,450]],"dash":1,"w":2,"o":["rrd"],"need":"rr","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{}},"vis":[],"t":"F"},{"f":"lb","id":"rrt","k":"rr","bases":[[524,535,"end",[-1,0]],[550,509,"middle",[0,-1]],[550,561,"middle",[0,1]],[531.62,516.62,"end",[-0.71,-0.71]],[531.62,553.38,"end",[-0.71,0.71]]],"vbases":{"circle|right|cw":[[524,535,"end",[-1,0]],[550,509,"middle",[0,-1]],[550,561,"middle",[0,1]],[531.62,516.62,"end",[-0.71,-0.71]],[531.62,553.38,"end",[-0.71,0.71]]],"circle|right|ccw":[[524,365,"end",[-1,0]],[550,339,"middle",[0,-1]],[550,391,"middle",[0,1]],[531.62,346.62,"end",[-0.71,-0.71]],[531.62,383.38,"end",[-0.71,0.71]]]},"o":["rrd"],"need":"rr","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":524,"y":535,"anc":"end"},"circle|right|ccw":{"x":524,"y":365,"anc":"end"}},"vis":[],"t":"F","x":524,"y":535,"anc":"end"}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]},
  bl: {"vars":[],"items":[{"f":"ln","id":"bbox","pts":[[180,90],[1020,90],[1020,810],[180,810]],"w":2,"close":1,"need":"bs","col":"#868e96","vis":[],"t":"F"},{"f":"c","id":"bs0_0","cx":250,"cy":170,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"c","id":"bs0_1","cx":250,"cy":370,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"c","id":"bs0_2","cx":250,"cy":560,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"c","id":"bs0_3","cx":250,"cy":740,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"c","id":"bs1_0","cx":400,"cy":170,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"c","id":"bs1_1","cx":400,"cy":370,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"c","id":"bs1_2","cx":400,"cy":560,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"c","id":"bs1_3","cx":400,"cy":740,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"c","id":"bs2_0","cx":800,"cy":170,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"c","id":"bs2_1","cx":800,"cy":370,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"c","id":"bs2_2","cx":800,"cy":560,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"c","id":"bs2_3","cx":800,"cy":740,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"c","id":"bs3_0","cx":950,"cy":170,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"c","id":"bs3_1","cx":950,"cy":370,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"c","id":"bs3_2","cx":950,"cy":560,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"c","id":"bs3_3","cx":950,"cy":740,"r":13,"fill":"w","sign":"•","vis":[],"t":"F"},{"f":"lb","id":"bt","k":"b","bases":[[184,60,"start",[0,-1]],[164,120,"end",[-1,0]]],"need":"b","vis":[],"t":"F","x":184,"y":60,"anc":"start"},{"f":"c","id":"elc","cx":600,"cy":450,"r":18,"fill":"neg","sign":"−","vis":[],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[560.4,410.4,"end",[-0.71,-0.71]],[639.6,410.4,"start",[0.71,-0.71]],[560.4,489.6,"end",[-0.71,0.71]],[600,394,"middle",[0,-1]],[544,450,"end",[-1,0]],[536.36,386.36,"end",[-0.71,-0.71]],[663.64,386.36,"start",[0.71,-0.71]],[536.36,513.64,"end",[-0.71,0.71]],[600,360,"middle",[0,-1]],[510,450,"end",[-1,0]]],"need":"el","vis":[],"t":"F","x":551.92,"y":401.92,"anc":"end"},{"f":"c","id":"vs","cx":664,"cy":406,"r":18,"fill":"w","sign":"•","o":["vd"],"need":"v","vis":[],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[688.04,381.96,"start",[0.71,-0.71]],[688.04,430.04,"start",[0.71,0.71]],[639.96,381.96,"end",[-0.71,-0.71]],[698,406,"start",[1,0]],[664,372,"middle",[0,-1]]],"o":["vd"],"need":"v","vis":[],"t":"F","x":736.12,"y":413.07,"anc":"start"},{"f":"ar","id":"fl","x0":626,"y0":450,"x1":760,"y1":450,"w":5,"need":"f","sel":"fa","var":{"right":{},"up":{"x0":600,"y0":424,"x1":600,"y1":290},"left":{"x0":574,"x1":440},"down":{"x0":600,"y0":476,"x1":600,"y1":610}},"gr":"fd","col":"#c92a2a","vis":[],"t":"F"},{"f":"lb","id":"flt","k":"f","bases":[[720,420,"middle",[0,-1]],[750,450,"start",[1,0]],[690,450,"end",[-1,0]],[741.21,428.79,"start",[0.71,-0.71]],[698.79,428.79,"end",[-0.71,-0.71]]],"vbases":{"right":[[720,420,"middle",[0,-1]],[750,450,"start",[1,0]],[690,450,"end",[-1,0]],[741.21,428.79,"start",[0.71,-0.71]],[698.79,428.79,"end",[-0.71,-0.71]]],"up":[[570,330,"end",[-1,0]],[600,300,"middle",[0,-1]],[600,360,"middle",[0,1]],[578.79,308.79,"end",[-0.71,-0.71]],[578.79,351.21,"end",[-0.71,0.71]]],"left":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]],"down":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]]},"o":["fd"],"need":"f","sel":"fa","var":{"right":{"x":720,"y":420,"anc":"middle"},"up":{"x":570,"y":330,"anc":"end"},"left":{"x":480,"y":480,"anc":"middle"},"down":{"x":630,"y":570,"anc":"start"}},"vis":[],"t":"F","x":720,"y":420,"anc":"middle"},{"f":"ln","id":"pfr","o":["mv"],"vis":[],"t":"F","pts":[[644,450],[643.62,455.74],[642.5,461.39],[640.65,466.84],[638.11,472],[634.91,476.79],[631.11,481.11],[626.79,484.91],[622,488.11],[616.84,490.65],[611.39,492.5],[605.74,493.62],[600,494],[594.26,493.62],[588.61,492.5],[583.16,490.65],[578,488.11],[573.21,484.91],[568.89,481.11],[565.09,476.79],[561.89,472],[559.35,466.84],[557.5,461.39],[556.38,455.74],[556,450],[556.38,444.26],[557.5,438.61],[559.35,433.16],[561.89,428],[565.09,423.21],[568.89,418.89],[573.21,415.09],[578,411.89],[583.16,409.35],[588.61,407.5],[594.26,406.38],[600,406],[605.74,406.38],[611.39,407.5],[616.84,409.35],[622,411.89],[626.79,415.09],[631.11,418.89],[634.91,423.21],[638.11,428],[640.65,433.16],[642.5,438.61],[643.62,444.26],[644,450]],"close":1}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]},
  bsw: {"vars":[["a","t",0],["a","t",1]],"items":[{"f":"ln","id":"bbox","pts":[[180,90],[1020,90],[1020,810],[180,810]],"w":2,"close":1,"need":"bs","col":"#868e96","vis":[1],"t":"F"},{"f":"c","id":"bs0_0","cx":250,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"c","id":"bs0_1","cx":250,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"c","id":"bs0_2","cx":250,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"c","id":"bs0_3","cx":250,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"c","id":"bs1_0","cx":400,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"c","id":"bs1_1","cx":400,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"c","id":"bs1_2","cx":400,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"c","id":"bs1_3","cx":400,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"c","id":"bs2_0","cx":800,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"c","id":"bs2_1","cx":800,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"c","id":"bs2_2","cx":800,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"c","id":"bs2_3","cx":800,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"c","id":"bs3_0","cx":950,"cy":170,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"c","id":"bs3_1","cx":950,"cy":370,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"c","id":"bs3_2","cx":950,"cy":560,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"c","id":"bs3_3","cx":950,"cy":740,"r":13,"fill":"w","sign":"•","sel":"bs","var":{"front":{},"back":{"sign":"×"}},"vis":[1],"t":"F"},{"f":"lb","id":"bt","k":"b","bases":[[184,60,"start",[0,-1]],[164,120,"end",[-1,0]]],"need":"b","vis":[1],"t":"F","x":184,"y":60,"anc":"start"},{"f":"c","id":"elc","cx":600,"cy":450,"r":18,"fill":"neg","sign":"−","vis":[1],"t":"F"},{"f":"lb","id":"elt","k":"el","bases":[[560.4,410.4,"end",[-0.71,-0.71]],[639.6,410.4,"start",[0.71,-0.71]],[560.4,489.6,"end",[-0.71,0.71]],[600,394,"middle",[0,-1]],[544,450,"end",[-1,0]],[536.36,386.36,"end",[-0.71,-0.71]],[663.64,386.36,"start",[0.71,-0.71]],[536.36,513.64,"end",[-0.71,0.71]],[600,360,"middle",[0,-1]],[510,450,"end",[-1,0]]],"need":"el","vis":[1],"t":"F","x":616.97,"y":325.55,"anc":"start"},{"f":"ar","id":"va","x0":626,"y0":450,"x1":770,"y1":450,"w":4,"need":"v","sel":"va","var":{"right":{}},"gr":"vd","col":"#1971c2","vis":[1],"t":"F"},{"f":"c","id":"vs","cx":664,"cy":406,"r":18,"fill":"w","sign":"•","o":["vd"],"need":"v","sel":"va","var":{"front":{}},"vis":[1],"t":"F"},{"f":"lb","id":"vt","k":"v","bases":[[710,480,"middle",[0,1]],[680,450,"end",[-1,0]],[740,450,"start",[1,0]],[688.79,471.21,"end",[-0.71,0.71]],[731.21,471.21,"start",[0.71,0.71]]],"vbases":{"right":[[710,480,"middle",[0,1]],[680,450,"end",[-1,0]],[740,450,"start",[1,0]],[688.79,471.21,"end",[-0.71,0.71]],[731.21,471.21,"start",[0.71,0.71]]],"front":[[688.04,381.96,"start",[0.71,-0.71]],[688.04,430.04,"start",[0.71,0.71]],[639.96,381.96,"end",[-0.71,-0.71]],[698,406,"start",[1,0]],[664,372,"middle",[0,-1]]]},"o":["vd"],"need":"v","sel":"va","var":{"right":{"x":746,"y":490,"anc":"start"},"front":{"x":762.99,"y":414.49,"anc":"start"}},"vis":[1],"t":"F","x":710,"y":480,"anc":"middle"},{"f":"ln","id":"il","pts":[[566,450],[420,450]],"dash":1,"w":3,"o":["id"],"need":"i","sel":"va","var":{"right":{}},"col":"#1971c2","vis":[1],"t":"F"},{"f":"ar","id":"ih","x0":430,"y0":450,"x1":404,"y1":450,"w":3,"o":["id"],"need":"i","sel":"va","var":{"right":{}},"col":"#1971c2","vis":[1],"t":"F"},{"f":"lb","id":"it","k":"i","bases":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]],"vbases":{"right":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]]},"o":["id"],"need":"i","sel":"va","var":{"right":{"x":480,"y":480,"anc":"middle"}},"vis":[1],"t":"F","x":480,"y":480,"anc":"middle"},{"f":"ar","id":"fl","x0":600,"y0":476,"x1":600,"y1":610,"w":5,"need":"f","sel":["path","fa"],"var":{"|down":{},"line|down":{}},"gr":"fd","col":"#c92a2a","vis":[1],"t":"F"},{"f":"lb","id":"flt","k":"f","bases":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]],"vbases":{"|down":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]],"line|down":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]]},"o":["fd"],"need":"f","sel":["path","fa"],"var":{"|down":{"x":630,"y":570,"anc":"start"},"line|down":{"x":630,"y":570,"anc":"start"}},"vis":[1],"t":"F","x":630,"y":570,"anc":"start"},{"f":"ar","id":"fcr","x0":600,"y0":476,"x1":600,"y1":580,"w":5,"need":"f","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"y0":424,"y1":320}},"gr":"fd","col":"#c92a2a","vis":[1],"t":"F"},{"f":"lb","id":"fct","k":"f","bases":[[570,540,"end",[-1,0]],[600,510,"middle",[0,-1]],[600,570,"middle",[0,1]],[578.79,518.79,"end",[-0.71,-0.71]],[578.79,561.21,"end",[-0.71,0.71]]],"vbases":{"circle|right|cw":[[570,540,"end",[-1,0]],[600,510,"middle",[0,-1]],[600,570,"middle",[0,1]],[578.79,518.79,"end",[-0.71,-0.71]],[578.79,561.21,"end",[-0.71,0.71]]],"circle|right|ccw":[[570,360,"end",[-1,0]],[600,330,"middle",[0,-1]],[600,390,"middle",[0,1]],[578.79,338.79,"end",[-0.71,-0.71]],[578.79,381.21,"end",[-0.71,0.71]]]},"o":["fd"],"need":"f","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":570,"y":540,"anc":"end"},"circle|right|ccw":{"x":570,"y":360,"anc":"end"}},"vis":[1],"t":"F","x":570,"y":540,"anc":"end"},{"f":"ar","id":"fca","x0":600,"y0":424,"x1":600,"y1":320,"w":5,"need":"fc","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"y0":476,"y1":580}},"gr":"fcd","col":"#868e96","vis":[1],"t":"F"},{"f":"lb","id":"fct","k":"fc","bases":[[570,360,"end",[-1,0]],[600,330,"middle",[0,-1]],[600,390,"middle",[0,1]],[578.79,338.79,"end",[-0.71,-0.71]],[578.79,381.21,"end",[-0.71,0.71]]],"vbases":{"circle|right|cw":[[570,360,"end",[-1,0]],[600,330,"middle",[0,-1]],[600,390,"middle",[0,1]],[578.79,338.79,"end",[-0.71,-0.71]],[578.79,381.21,"end",[-0.71,0.71]]],"circle|right|ccw":[[570,540,"end",[-1,0]],[600,510,"middle",[0,-1]],[600,570,"middle",[0,1]],[578.79,518.79,"end",[-0.71,-0.71]],[578.79,561.21,"end",[-0.71,0.71]]]},"o":["fcd"],"need":"fc","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":570,"y":360,"anc":"end"},"circle|right|ccw":{"x":570,"y":540,"anc":"end"}},"vis":[1],"t":"F","x":570,"y":360,"anc":"end"},{"f":"ln","id":"pc","pts":[[629.84,452.64],[660.17,461.01],[688.44,474.81],[713.68,493.6],[735.02,516.71],[751.74,543.35],[763.27,572.63],[769.2,603.52],[769.34,634.98],[763.68,665.93],[752.41,695.3],[735.93,722.09],[714.79,745.39],[689.72,764.4],[661.58,778.46],[631.32,787.09],[600,790],[568.68,787.09],[538.42,778.46],[510.28,764.4],[485.21,745.39],[464.07,722.09],[447.59,695.3],[436.32,665.93],[430.66,634.98],[430.8,603.52],[436.73,572.63],[448.26,543.35],[464.98,516.71],[486.32,493.6],[511.56,474.81],[539.83,461.01],[570.16,452.64]],"dash":1,"w":3,"o":["pathd"],"sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"pts":[[629.84,447.36],[660.17,438.99],[688.44,425.19],[713.68,406.4],[735.02,383.29],[751.74,356.65],[763.27,327.37],[769.2,296.48],[769.34,265.02],[763.68,234.07],[752.41,204.7],[735.93,177.91],[714.79,154.61],[689.72,135.6],[661.58,121.54],[631.32,112.91],[600,110],[568.68,112.91],[538.42,121.54],[510.28,135.6],[485.21,154.61],[464.07,177.91],[447.59,204.7],[436.32,234.07],[430.66,265.02],[430.8,296.48],[436.73,327.37],[448.26,356.65],[464.98,383.29],[486.32,406.4],[511.56,425.19],[539.83,438.99],[570.16,447.36]]}},"col":"#868e96","vis":[1],"t":"F"},{"f":"ln","id":"pct","pts":[[629.84,452.64],[660.17,461.01],[688.44,474.81],[713.68,493.6],[735.02,516.71],[751.74,543.35],[763.27,572.63],[769.2,603.52],[769.34,634.98],[763.68,665.93],[752.41,695.3],[735.93,722.09],[714.79,745.39],[689.72,764.4],[661.58,778.46],[631.32,787.09],[600,790],[568.68,787.09],[538.42,778.46],[510.28,764.4],[485.21,745.39],[464.07,722.09],[447.59,695.3],[436.32,665.93],[430.66,634.98],[430.8,603.52],[436.73,572.63],[448.26,543.35],[464.98,516.71],[486.32,493.6],[511.56,474.81],[539.83,461.01],[570.16,452.64]],"w":6,"noobs":1,"sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"pts":[[629.84,447.36],[660.17,438.99],[688.44,425.19],[713.68,406.4],[735.02,383.29],[751.74,356.65],[763.27,327.37],[769.2,296.48],[769.34,265.02],[763.68,234.07],[752.41,204.7],[735.93,177.91],[714.79,154.61],[689.72,135.6],[661.58,121.54],[631.32,112.91],[600,110],[568.68,112.91],[538.42,121.54],[510.28,135.6],[485.21,154.61],[464.07,177.91],[447.59,204.7],[436.32,234.07],[430.66,265.02],[430.8,296.48],[436.73,327.37],[448.26,356.65],[464.98,383.29],[486.32,406.4],[511.56,425.19],[539.83,438.99],[570.16,447.36]]}},"col":"#e67700","vis":[1],"t":"F","tt":"mv"},{"f":"ln","id":"plp","pts":[[630,450],[980,450]],"dash":1,"w":3,"o":["pathd"],"sel":["path","va"],"var":{"line|right":{}},"col":"#868e96","vis":[1],"t":"F"},{"f":"ln","id":"plt","pts":[[630,450],[647.5,450],[665,450],[682.5,450],[700,450],[717.5,450],[735,450],[752.5,450],[770,450],[787.5,450],[805,450],[822.5,450],[840,450],[857.5,450],[875,450],[892.5,450],[910,450],[927.5,450],[945,450],[962.5,450],[980,450]],"w":6,"noobs":1,"sel":["path","va"],"var":{"line|right":{}},"col":"#e67700","vis":[1],"t":"F","tt":"mv"},{"f":"ln","id":"pfr","o":["mv"],"sel":["path","va"],"var":{"line|front":{}},"vis":[1],"t":"F","pts":[[644,450],[643.62,455.74],[642.5,461.39],[640.65,466.84],[638.11,472],[634.91,476.79],[631.11,481.11],[626.79,484.91],[622,488.11],[616.84,490.65],[611.39,492.5],[605.74,493.62],[600,494],[594.26,493.62],[588.61,492.5],[583.16,490.65],[578,488.11],[573.21,484.91],[568.89,481.11],[565.09,476.79],[561.89,472],[559.35,466.84],[557.5,461.39],[556.38,455.74],[556,450],[556.38,444.26],[557.5,438.61],[559.35,433.16],[561.89,428],[565.09,423.21],[568.89,418.89],[573.21,415.09],[578,411.89],[583.16,409.35],[588.61,407.5],[594.26,406.38],[600,406],[605.74,406.38],[611.39,407.5],[616.84,409.35],[622,411.89],[626.79,415.09],[631.11,418.89],[634.91,423.21],[638.11,428],[640.65,433.16],[642.5,438.61],[643.62,444.26],[644,450]],"close":1},{"f":"c","id":"oc","cx":600,"cy":620,"r":7,"fill":"k","o":["pathd"],"sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"cy":280}},"vis":[1],"t":"F"},{"f":"lb","id":"ot","k":"o","bases":[[600,646,"middle",[0,1]],[574,620,"end",[-1,0]],[626,620,"start",[1,0]],[581.62,638.38,"end",[-0.71,0.71]],[618.38,638.38,"start",[0.71,0.71]]],"vbases":{"circle|right|cw":[[600,646,"middle",[0,1]],[574,620,"end",[-1,0]],[626,620,"start",[1,0]],[581.62,638.38,"end",[-0.71,0.71]],[618.38,638.38,"start",[0.71,0.71]]],"circle|right|ccw":[[600,254,"middle",[0,-1]],[626,280,"start",[1,0]],[574,280,"end",[-1,0]],[618.38,261.62,"start",[0.71,-0.71]],[581.62,261.62,"end",[-0.71,-0.71]]]},"o":["pathd"],"need":"o","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":600,"y":658,"anc":"middle"},"circle|right|ccw":{"x":600,"y":242,"anc":"middle"}},"vis":[1],"t":"F","x":600,"y":646,"anc":"middle"},{"f":"ar","id":"rra","x0":550,"y0":620,"x1":550,"y1":450,"two":1,"w":2,"o":["rrd"],"need":"rr","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{"y0":280}},"vis":[1],"t":"F"},{"f":"ln","id":"rre","pts":[[578,450],[536,450]],"dash":1,"w":2,"o":["rrd"],"need":"rr","sel":["path","va","pa"],"var":{"circle|right|cw":{},"circle|right|ccw":{}},"vis":[1],"t":"F"},{"f":"lb","id":"rrt","k":"rr","bases":[[524,535,"end",[-1,0]],[550,509,"middle",[0,-1]],[550,561,"middle",[0,1]],[531.62,516.62,"end",[-0.71,-0.71]],[531.62,553.38,"end",[-0.71,0.71]]],"vbases":{"circle|right|cw":[[524,535,"end",[-1,0]],[550,509,"middle",[0,-1]],[550,561,"middle",[0,1]],[531.62,516.62,"end",[-0.71,-0.71]],[531.62,553.38,"end",[-0.71,0.71]]],"circle|right|ccw":[[524,365,"end",[-1,0]],[550,339,"middle",[0,-1]],[550,391,"middle",[0,1]],[531.62,346.62,"end",[-0.71,-0.71]],[531.62,383.38,"end",[-0.71,0.71]]]},"o":["rrd"],"need":"rr","sel":["path","va","pa"],"var":{"circle|right|cw":{"x":524,"y":535,"anc":"end"},"circle|right|ccw":{"x":524,"y":365,"anc":"end"}},"vis":[1],"t":"F","x":524,"y":535,"anc":"end"},{"f":"ln","id":"bboxx1","pts":[[180,90],[1020,90],[1020,810],[180,810]],"w":2,"close":1,"need":"bs","col":"#868e96","vis":[2],"t":"F"},{"f":"c","id":"bs0_0x1","cx":250,"cy":170,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"c","id":"bs0_1x1","cx":250,"cy":370,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"c","id":"bs0_2x1","cx":250,"cy":560,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"c","id":"bs0_3x1","cx":250,"cy":740,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"c","id":"bs1_0x1","cx":400,"cy":170,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"c","id":"bs1_1x1","cx":400,"cy":370,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"c","id":"bs1_2x1","cx":400,"cy":560,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"c","id":"bs1_3x1","cx":400,"cy":740,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"c","id":"bs2_0x1","cx":800,"cy":170,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"c","id":"bs2_1x1","cx":800,"cy":370,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"c","id":"bs2_2x1","cx":800,"cy":560,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"c","id":"bs2_3x1","cx":800,"cy":740,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"c","id":"bs3_0x1","cx":950,"cy":170,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"c","id":"bs3_1x1","cx":950,"cy":370,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"c","id":"bs3_2x1","cx":950,"cy":560,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"c","id":"bs3_3x1","cx":950,"cy":740,"r":13,"fill":"w","sign":"•","vis":[2],"t":"F"},{"f":"lb","id":"btx1","k":"b","bases":[[184,60,"start",[0,-1]],[164,120,"end",[-1,0]]],"need":"b","vis":[2],"t":"F","x":184,"y":60,"anc":"start","n":"bx1"},{"f":"c","id":"elcx1","cx":600,"cy":450,"r":18,"fill":"neg","sign":"−","vis":[2],"t":"F"},{"f":"lb","id":"eltx1","k":"el","bases":[[560.4,410.4,"end",[-0.71,-0.71]],[639.6,410.4,"start",[0.71,-0.71]],[560.4,489.6,"end",[-0.71,0.71]],[600,394,"middle",[0,-1]],[544,450,"end",[-1,0]],[536.36,386.36,"end",[-0.71,-0.71]],[663.64,386.36,"start",[0.71,-0.71]],[536.36,513.64,"end",[-0.71,0.71]],[600,360,"middle",[0,-1]],[510,450,"end",[-1,0]]],"need":"el","vis":[2],"t":"F","x":551.92,"y":401.92,"anc":"end","n":"elx1"},{"f":"c","id":"vsx1","cx":664,"cy":406,"r":18,"fill":"w","sign":"•","o":["vd"],"need":"v","vis":[2],"t":"F"},{"f":"lb","id":"vtx1","k":"v","bases":[[688.04,381.96,"start",[0.71,-0.71]],[688.04,430.04,"start",[0.71,0.71]],[639.96,381.96,"end",[-0.71,-0.71]],[698,406,"start",[1,0]],[664,372,"middle",[0,-1]]],"o":["vd"],"need":"v","vis":[2],"t":"F","x":736.12,"y":413.07,"anc":"start","n":"vx1"},{"f":"ar","id":"flx1","x0":626,"y0":450,"x1":760,"y1":450,"w":5,"need":"f","sel":"fa","var":{"right":{},"up":{"x0":600,"y0":424,"x1":600,"y1":290},"left":{"x0":574,"x1":440},"down":{"x0":600,"y0":476,"x1":600,"y1":610}},"gr":"fd","col":"#c92a2a","vis":[2],"t":"F"},{"f":"lb","id":"fltx1","k":"f","bases":[[720,420,"middle",[0,-1]],[750,450,"start",[1,0]],[690,450,"end",[-1,0]],[741.21,428.79,"start",[0.71,-0.71]],[698.79,428.79,"end",[-0.71,-0.71]]],"vbases":{"right":[[720,420,"middle",[0,-1]],[750,450,"start",[1,0]],[690,450,"end",[-1,0]],[741.21,428.79,"start",[0.71,-0.71]],[698.79,428.79,"end",[-0.71,-0.71]]],"up":[[570,330,"end",[-1,0]],[600,300,"middle",[0,-1]],[600,360,"middle",[0,1]],[578.79,308.79,"end",[-0.71,-0.71]],[578.79,351.21,"end",[-0.71,0.71]]],"left":[[480,480,"middle",[0,1]],[450,450,"end",[-1,0]],[510,450,"start",[1,0]],[458.79,471.21,"end",[-0.71,0.71]],[501.21,471.21,"start",[0.71,0.71]]],"down":[[630,570,"start",[1,0]],[600,600,"middle",[0,1]],[600,540,"middle",[0,-1]],[621.21,591.21,"start",[0.71,0.71]],[621.21,548.79,"start",[0.71,-0.71]]]},"o":["fd"],"need":"f","sel":"fa","var":{"right":{"x":720,"y":420,"anc":"middle"},"up":{"x":570,"y":330,"anc":"end"},"left":{"x":480,"y":480,"anc":"middle"},"down":{"x":630,"y":570,"anc":"start"}},"vis":[2],"t":"F","x":720,"y":420,"anc":"middle","n":"fx1"},{"f":"ln","id":"pfrx1","o":["mv"],"vis":[2],"t":"F","pts":[[644,450],[643.62,455.74],[642.5,461.39],[640.65,466.84],[638.11,472],[634.91,476.79],[631.11,481.11],[626.79,484.91],[622,488.11],[616.84,490.65],[611.39,492.5],[605.74,493.62],[600,494],[594.26,493.62],[588.61,492.5],[583.16,490.65],[578,488.11],[573.21,484.91],[568.89,481.11],[565.09,476.79],[561.89,472],[559.35,466.84],[557.5,461.39],[556.38,455.74],[556,450],[556.38,444.26],[557.5,438.61],[559.35,433.16],[561.89,428],[565.09,423.21],[568.89,418.89],[573.21,415.09],[578,411.89],[583.16,409.35],[588.61,407.5],[594.26,406.38],[600,406],[605.74,406.38],[611.39,407.5],[616.84,409.35],[622,411.89],[626.79,415.09],[631.11,418.89],[634.91,423.21],[638.11,428],[640.65,433.16],[642.5,438.61],[643.62,444.26],[644,450]],"close":1}],"flows":[],"base":110,"von":[],"bands":"never","pts":[],"net":[]}
};
function tbU40s6bf(d, p, L){ tbFig_Draw(d, p, L, U40S6K.bf); }
function tbU40s6bc(d, p, L){ tbFig_Draw(d, p, L, U40S6K.bc); }
function tbU40s6bl(d, p, L){ tbFig_Draw(d, p, L, U40S6K.bl); }
function tbU40s6bsw(d, p, L){ tbFig_Draw(d, p, L, U40S6K.bsw); }
var KINDS = {u40s1pl: tbU40s1pl, u40s2pl: tbU40s2pl, u40s2ke: tbU40s2ke, u40s3sd: tbU40s3sd, u40s3pl: tbU40s3pl, u40s4sd: tbU40s4sd, u40s4bf: tbU40s4bf, u40s5bf: tbU40s5bf, u40s6bf: tbU40s6bf, u40s6bc: tbU40s6bc, u40s6bl: tbU40s6bl, u40s6bsw: tbU40s6bsw};
// 電流の点の通り道（＋極から出る向き）。点の間隔＝base / I（I＝その道の電流の比）
var FLOWK = {
  // 40-1 の図は電流が流れないので載せない,
  // 40-2 の図は電流が流れないので載せない,
  // 40-3 の図は電流が流れないので載せない,
  // 40-4 の図は電流が流れないので載せない,
  // 40-5 の図は電流が流れないので載せない,
  // 40-6 の図は電流が流れないので載せない
};

// 40-1 電子ボルト の練習（※ textbook/gen/make_section.py が textbook/gen/data/u40_s1.py から作った。手で直さない（データを直して作り直す）。）
function tbU40s1_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU40s1_ratio(a){ var g = a.reduce(function(x, y){ return tbU40s1_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU40s1_par(a, b){ return a * b / (a + b); }
function tbU40s1_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU40s1_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU40s1_Qdef(r){
  var gcd = tbU40s1_gcd, ratio = tbU40s1_ratio, par = tbU40s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var _c = choices(r, [{t: "1個の電子を $1\\,\\mathrm{V}$ の電圧で加速した時に、電子が受け取る", v: "own"}, {t: "$1\\,\\mathrm{C}$ の電荷を $1\\,\\mathrm{V}$ の電圧で動かした時に、電荷が受け取る", v: "c", why: "それは $1\\,\\mathrm{J}$。電子ボルトは電子1個"}, {t: "1個の電子を $1\\,\\mathrm{A}$ の電流で動かした時に、電子が受け取る", v: "a", why: "電流ではなく電圧で加速する"}, {t: "1個の電子が持っている電荷", v: "q", why: "それは電荷 $\\mathrm{C}$。電子ボルトはエネルギー"}]);
    return {form: "u40s1def", text: "$1$ 電子ボルト（$1\\,\\mathrm{eV}$）は、□ のエネルギーである。", fig: {kind: "u40s1pl", L: tbU40s1_fig({"src":"{V}","lp":"－","rp":"＋","el":"e"}, [["go", 1]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$1\\,\\mathrm{eV}$＝1個の電子を $1\\,\\mathrm{V}$ で加速した時のエネルギー", "$1\\,\\mathrm{eV} = 1.6 \\times 10^{-19}\\,\\mathrm{J}$"], chk: {form: "u40s1def", p: {}}};
  }
  throw new Error("u40s1def：条件に合う数字が見つからない");
}
function tbU40s1_Qwqv(r){
  var gcd = tbU40s1_gcd, ratio = tbU40s1_ratio, par = tbU40s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var Q = pick(r, [2,3,4,5,6,8,10]);
    var V = pick(r, [2,3,4,5,6,10,12,20,50]);
    var W = (Q * V);
    var s = (Q + V);
    if (!(Q != V && distinct([Q * V, Q + V, Q, V]))) continue;
    var _c = choices(r, [{t: "$" + fmt(W) + "\\,\\mathrm{J}$", v: fmt(W)}, {t: "$" + fmt(s) + "\\,\\mathrm{J}$", v: fmt(s), why: "足した。$W = QV$ は電荷と電圧をかける"}, {t: "$" + fmt(V) + "\\,\\mathrm{J}$", v: fmt(V), why: "電荷をかけていない"}, {t: "$" + fmt(Q) + "\\,\\mathrm{J}$", v: fmt(Q), why: "電圧をかけていない"}]);
    return {form: "u40s1wqv", text: "図のように、$" + fmt(Q) + "\\,\\mathrm{C}$ の電荷が $" + fmt(V) + "\\,\\mathrm{V}$ の電圧で動いた。電荷が受け取るエネルギーは何 J か。", fig: {kind: "u40s1pl", L: tbU40s1_fig({"src":"{V}","lp":"－","rp":"＋","el":"e"}, [["src", "{V}=" + fmt(V) + " V"], ["el", "{Q}=" + fmt(Q) + " C"], ["go", 1], ["w", "{W}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$W = QV$", "$W = " + fmt(Q) + " \\times " + fmt(V) + " = " + fmt(W) + "\\,\\mathrm{J}$"], chk: {form: "u40s1wqv", p: {Q: Q, V: V}}};
  }
  throw new Error("u40s1wqv：条件に合う数字が見つからない");
}
function tbU40s1_Qej(r){
  var gcd = tbU40s1_gcd, ratio = tbU40s1_ratio, par = tbU40s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [1,2,3,4,5,10,20,30,40,50,100,200,300,500,1000]);
    var n = (16 * V);
    var g = (Math.floor(Math.log10(16 * V) + 1e-9));
    var mt = (16 * V / Math.pow(10, Math.floor(Math.log10(16 * V) + 1e-9)));
    var ex = (Math.floor(Math.log10(16 * V) + 1e-9) - 20);
    var nx = (20 - Math.floor(Math.log10(16 * V) + 1e-9));
    if (!(nice(mt) && V != 1)) continue;
    var _c = choices(r, [{t: "$" + fmt(mt) + " \\times 10^{" + fmt(ex) + "}\\,\\mathrm{J}$", v: fmt(mt) + "e" + fmt(ex)}, {t: "$" + fmt(mt) + " \\times 10^{" + fmt(nx) + "}\\,\\mathrm{J}$", v: fmt(mt) + "e" + fmt(nx), why: "指数の符号が逆。電子の電荷は $10^{-19}$"}, {t: "$" + fmt(V) + " \\times 10^{-19}\\,\\mathrm{J}$", v: fmt(V) + "e-19", why: "$1.6$ をかけていない"}, {t: "$1.6 \\times 10^{-19}\\,\\mathrm{J}$", v: "1.6e-19", why: "これは $1\\,\\mathrm{V}$ の時。電圧をかける"}]);
    return {form: "u40s1ej", text: "図のように、1個の電子を $" + fmt(V) + "\\,\\mathrm{V}$ の電圧で加速した。電子が受け取るエネルギーは何 J か。ただし、電子の電荷の大きさを $1.6 \\times 10^{-19}\\,\\mathrm{C}$ とする。", fig: {kind: "u40s1pl", L: tbU40s1_fig({"src":"{V}","lp":"－","rp":"＋","el":"e"}, [["src", "{V}=" + fmt(V) + " V"], ["go", 1], ["w", "{W}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$W = QV = 1.6 \\times 10^{-19} \\times " + fmt(V) + "$", "$W = " + fmt(mt) + " \\times 10^{" + fmt(ex) + "}\\,\\mathrm{J}$"], chk: {form: "u40s1ej", p: {V: V}}};
  }
  throw new Error("u40s1ej：条件に合う数字が見つからない");
}
// 40-2 加速した電子の速さ の練習（※ textbook/gen/make_section.py が textbook/gen/data/u40_s2.py から作った。手で直さない（データを直して作り直す）。）
function tbU40s2_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU40s2_ratio(a){ var g = a.reduce(function(x, y){ return tbU40s2_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU40s2_par(a, b){ return a * b / (a + b); }
function tbU40s2_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU40s2_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU40s2_Qeq(r){
  var gcd = tbU40s2_gcd, ratio = tbU40s2_ratio, par = tbU40s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var _c = choices(r, [{t: "$\\sqrt{\\dfrac{2eV}{m}}$", v: "own"}, {t: "$\\dfrac{2eV}{m}$", v: "sq", why: "これは $v^2$。ルートをとる"}, {t: "$\\sqrt{\\dfrac{eV}{2m}}$", v: "half", why: "$\\dfrac{2}{m}$ をかける。2 は分子"}, {t: "$\\sqrt{\\dfrac{2mV}{e}}$", v: "inv", why: "$m$ と $e$ が逆。$eV = \\dfrac{1}{2}mv^2$ を $v$ について解く"}]);
    return {form: "u40s2eq", text: "止まっていた電子（質量 $m$・電荷の大きさ $e$）を電圧 $V$ で加速した。加速した後の速さ $v$ を表す式はどれか。", fig: {kind: "u40s2pl", L: tbU40s2_fig({}, [["src", "{V}"], ["lp", "－"], ["rp", "＋"], ["el", "e"], ["go", 1], ["w", "{e}{V}"], ["v", "{v}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$eV = \\dfrac{1}{2}mv^2$ より $v^2 = \\dfrac{2eV}{m}$", "$v = \\sqrt{\\dfrac{2eV}{m}}$"], chk: {form: "u40s2eq", p: {}}};
  }
  throw new Error("u40s2eq：条件に合う数字が見つからない");
}
function tbU40s2_Qke(r){
  var gcd = tbU40s2_gcd, ratio = tbU40s2_ratio, par = tbU40s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var m = pick(r, [1,2,3,4,5,6,8,10]);
    var v = pick(r, [2,3,4,5,6,8,10]);
    var W = (m * v * v / 2);
    var A = (m * v * v);
    var B = (m * v / 2);
    var C = (m * v);
    if (!(nice(W) && distinct([W, A, B, C]))) continue;
    var _c = choices(r, [{t: "$" + fmt(W) + "\\,\\mathrm{J}$", v: fmt(W)}, {t: "$" + fmt(A) + "\\,\\mathrm{J}$", v: fmt(A), why: "$\\dfrac{1}{2}$ をかけていない"}, {t: "$" + fmt(B) + "\\,\\mathrm{J}$", v: fmt(B), why: "速さを2乗していない"}, {t: "$" + fmt(C) + "\\,\\mathrm{J}$", v: fmt(C), why: "$\\dfrac{1}{2}$ も2乗も抜けている"}]);
    return {form: "u40s2ke", text: "図のように、質量 $" + fmt(m) + "\\,\\mathrm{kg}$ の物体が速さ $" + fmt(v) + "\\,\\mathrm{m/s}$ で動いている。この物体の運動エネルギーは何 J か。", fig: {kind: "u40s2ke", L: tbU40s2_fig({}, [["m", "{m}=" + fmt(m) + " kg"], ["v", "{v}=" + fmt(v) + " m/s"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["運動エネルギーは $\\dfrac{1}{2}mv^2$", "$\\dfrac{1}{2} \\times " + fmt(m) + " \\times " + fmt(v) + "^2 = " + fmt(W) + "\\,\\mathrm{J}$"], chk: {form: "u40s2ke", p: {m: m, v: v}}};
  }
  throw new Error("u40s2ke：条件に合う数字が見つからない");
}
function tbU40s2_Qrel(r){
  var gcd = tbU40s2_gcd, ratio = tbU40s2_ratio, par = tbU40s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [2,3,4,5]);
    var s = pick(r, [1,2]);
    var n = (k * k);
    var cn = (s == 1 ? '$' + (k * k) + '$ 倍' : '$\\dfrac{1}{' + (k * k) + '}$ 倍');
    var wt = (s == 1 ? '電圧' : '電子の質量');
    var c0 = (s == 1 ? '$' + k + '$ 倍' : '$\\dfrac{1}{' + k + '}$ 倍');
    var v0 = (s == 1 ? 'x' + k : 'd' + k);
    var c1 = (s == 1 ? '$' + (k * k) + '$ 倍' : '$\\dfrac{1}{' + (k * k) + '}$ 倍');
    var v1 = (s == 1 ? 'x' + (k * k) : 'd' + (k * k));
    var c2 = (s == 1 ? '$\\dfrac{1}{' + k + '}$ 倍' : '$' + k + '$ 倍');
    var v2 = (s == 1 ? 'd' + k : 'x' + k);
    var y2 = (s == 1 ? '電圧が大きいほど、速さは大きい' : '質量が大きいほど、速さは小さい');
    var _c = choices(r, [{t: String(c0), v: String(v0)}, {t: String(c1), v: String(v1), why: "2乗のまま。速さの式はルートの中に入っている"}, {t: String(c2), v: String(v2), why: String(y2)}, {t: "$1$ 倍（変わらない）", v: "x1", why: "$v = \\sqrt{\\dfrac{2eV}{m}}$ なので、電圧も質量も速さに関係する"}]);
    return {form: "u40s2rel", text: "止まっていた電子を電圧で加速した。" + String(wt) + "を $" + fmt(n) + "$ 倍にすると、加速した後の速さは何倍になるか。", fig: {kind: "u40s2pl", L: tbU40s2_fig({}, [["src", "{V}"], ["lp", "－"], ["rp", "＋"], ["el", "e"], ["go", 1], ["w", "{e}{V}"], ["v", "{v}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$v = \\sqrt{\\dfrac{2eV}{m}}$", "ルートの中が " + String(cn) + "になるので、速さは " + String(c0)], chk: {form: "u40s2rel", p: {k: k, s: s}}};
  }
  throw new Error("u40s2rel：条件に合う数字が見つからない");
}
// 40-3 電界の中の運動 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u40_s3.py から作った。手で直さない（データを直して作り直す）。）
function tbU40s3_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU40s3_ratio(a){ var g = a.reduce(function(x, y){ return tbU40s3_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU40s3_par(a, b){ return a * b / (a + b); }
function tbU40s3_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU40s3_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU40s3_Qa(r){
  var gcd = tbU40s3_gcd, ratio = tbU40s3_ratio, par = tbU40s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var q = pick(r, [1,2,3,4,5,6]);
    var E = pick(r, [2,4,5,6,8,10,12,15,20]);
    var m = pick(r, [1,2,3,4,5,8,10]);
    var A = (q * E / m);
    var B = (q * E);
    var C = (m / (q * E));
    var D = (q * E * m);
    if (!(nice(A) && nice(C) && distinct([A, B, C, D]) && m != 1)) continue;
    var _c = choices(r, [{t: "$" + fmt(A) + "\\,\\mathrm{m/s}^2$", v: fmt(A)}, {t: "$" + fmt(B) + "\\,\\mathrm{m/s}^2$", v: fmt(B), why: "これは力 $F = qE$。質量で割る"}, {t: "$" + fmt(C) + "\\,\\mathrm{m/s}^2$", v: fmt(C), why: "割る順が逆。$a = \\dfrac{F}{m}$"}, {t: "$" + fmt(D) + "\\,\\mathrm{m/s}^2$", v: fmt(D), why: "質量をかけた。$ma = F$ なので質量で割る"}]);
    return {form: "u40s3a", text: "図のように、強さ $" + fmt(E) + "\\,\\mathrm{V/m}$ の一様な電界の中に、質量 $" + fmt(m) + "\\,\\mathrm{kg}$、電荷 $" + fmt(q) + "\\,\\mathrm{C}$ の電荷を置いた。電荷の加速度の大きさは何 $\\mathrm{m/s}^2$ か。", fig: {kind: "u40s3pl", L: tbU40s3_fig({"src":"","lp":"－","rp":"＋","el":"e","fe":"{E}"}, [["el", "{q}=" + fmt(q) + " C"], ["fe", "{E}=" + fmt(E) + " V/m"], ["f", "{F}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$F = qE = " + fmt(q) + " \\times " + fmt(E) + " = " + fmt(B) + "\\,\\mathrm{N}$", "$a = \\dfrac{F}{m} = \\dfrac{" + fmt(B) + "}{" + fmt(m) + "} = " + fmt(A) + "\\,\\mathrm{m/s}^2$"], chk: {form: "u40s3a", p: {q: q, E: E, m: m}}};
  }
  throw new Error("u40s3a：条件に合う数字が見つからない");
}
function tbU40s3_Qx(r){
  var gcd = tbU40s3_gcd, ratio = tbU40s3_ratio, par = tbU40s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [2,3,4,5,6,8,10]);
    var t = pick(r, [2,3,4,5,6]);
    var X = (a * t * t / 2);
    var B = (a * t * t);
    var C = (a * t);
    var D = (a * t / 2);
    if (!(nice(X) && distinct([X, B, C, D]))) continue;
    var _c = choices(r, [{t: "$" + fmt(X) + "\\,\\mathrm{m}$", v: fmt(X)}, {t: "$" + fmt(B) + "\\,\\mathrm{m}$", v: fmt(B), why: "$\\dfrac{1}{2}$ をかけていない。三角形の面積"}, {t: "$" + fmt(C) + "\\,\\mathrm{m}$", v: fmt(C), why: "これは $t$ 秒後の速さ $at$"}, {t: "$" + fmt(D) + "\\,\\mathrm{m}$", v: fmt(D), why: "時間を2乗していない"}]);
    return {form: "u40s3x", text: "止まっていた電荷が、加速度 $" + fmt(a) + "\\,\\mathrm{m/s}^2$ で動き出した。$" + fmt(t) + "\\,\\mathrm{s}$ の間に進む距離は何 m か。", fig: {kind: "u40s3pl", L: tbU40s3_fig({"src":"","lp":"－","rp":"＋","el":"e","fe":"{E}"}, [["a", "{a}=" + fmt(a) + " m/s²"], ["x", "{x}"], ["exto", 0.6], ["f", ""]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$x = \\dfrac{1}{2}at^2$", "$x = \\dfrac{1}{2} \\times " + fmt(a) + " \\times " + fmt(t) + "^2 = " + fmt(X) + "\\,\\mathrm{m}$"], chk: {form: "u40s3x", p: {a: a, t: t}}};
  }
  throw new Error("u40s3x：条件に合う数字が見つからない");
}
function tbU40s3_Qt(r){
  var gcd = tbU40s3_gcd, ratio = tbU40s3_ratio, par = tbU40s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [2,4,6,8,10]);
    var t = pick(r, [1,2,3,4,5]);
    var X = (a * t * t / 2);
    var B = (a * t * t / 2 / a);
    var C = (a * t * t / a);
    var D = (a * t);
    if (!(nice(X) && nice(B) && distinct([t, B, C, D]))) continue;
    var _c = choices(r, [{t: "$" + fmt(t) + "\\,\\mathrm{s}$", v: fmt(t)}, {t: "$" + fmt(B) + "\\,\\mathrm{s}$", v: fmt(B), why: "これは $t^2$ の半分。$t^2 = \\dfrac{2x}{a}$ のルートをとる"}, {t: "$" + fmt(C) + "\\,\\mathrm{s}$", v: fmt(C), why: "これは $t^2$。ルートをとる"}, {t: "$" + fmt(D) + "\\,\\mathrm{s}$", v: fmt(D), why: "これは $t$ 秒後の速さ $at$ の数。時間は $t^2 = \\dfrac{2x}{a}$ から出す"}]);
    return {form: "u40s3t", text: "止まっていた電荷が、加速度 $" + fmt(a) + "\\,\\mathrm{m/s}^2$ で動き出した。$" + fmt(X) + "\\,\\mathrm{m}$ 進むのにかかる時間は何 s か。", fig: {kind: "u40s3pl", L: tbU40s3_fig({"src":"","lp":"－","rp":"＋","el":"e","fe":"{E}"}, [["a", "{a}=" + fmt(a) + " m/s²"], ["x", "{x}=" + fmt(X) + " m"], ["exto", 0.6], ["f", ""]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$" + fmt(X) + " = \\dfrac{1}{2} \\times " + fmt(a) + " \\times t^2$ より $t^2 = \\dfrac{2 \\times " + fmt(X) + "}{" + fmt(a) + "} = " + fmt(C) + "$", "$t = \\sqrt{" + fmt(C) + "} = " + fmt(t) + "\\,\\mathrm{s}$"], chk: {form: "u40s3t", p: {a: a, t: t}}};
  }
  throw new Error("u40s3t：条件に合う数字が見つからない");
}
// 40-4 ローレンツ力 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u40_s4.py から作った。手で直さない（データを直して作り直す）。）
function tbU40s4_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU40s4_ratio(a){ var g = a.reduce(function(x, y){ return tbU40s4_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU40s4_par(a, b){ return a * b / (a + b); }
function tbU40s4_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU40s4_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU40s4_Qname(r){
  var gcd = tbU40s4_gcd, ratio = tbU40s4_ratio, par = tbU40s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var _c = choices(r, [{t: "ローレンツ力", v: "own"}, {t: "起電力", v: "emf", why: "起電力は電源の電圧のこと"}, {t: "電界の強さ", v: "e", why: "電界の強さは、1 C の電荷に働く力の大きさ。単位は $\\mathrm{V/m}$"}, {t: "誘導起電力", v: "ind", why: "誘導起電力は、磁束が変わる時にできる電圧"}]);
    return {form: "u40s4name", text: "磁界の中を動く電子に働く力を、□ という。", fig: {kind: "u40s4bf", L: tbU40s4_fig({"b":"{B}","bs":"back","el":"e","v":"{v}","va":"right"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["磁界の中を動く電子に働く力", "ローレンツ力という"], chk: {form: "u40s4name", p: {}}};
  }
  throw new Error("u40s4name：条件に合う数字が見つからない");
}
function tbU40s4_Qcur(r){
  var gcd = tbU40s4_gcd, ratio = tbU40s4_ratio, par = tbU40s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var vd = pick(r, [0,1,2,3]);
    var vt = (['右', '上', '左', '下'][vd]);
    var it = (['右', '上', '左', '下'][(vd + 2) % 4]);
    var ik = (['right','up','left','down'][(vd + 2) % 4]);
    var vk = (['right','up','left','down'][vd]);
    var pt = (['右', '上', '左', '下'][(vd + 1) % 4]);
    var pk = (['right','up','left','down'][(vd + 1) % 4]);
    var qt = (['右', '上', '左', '下'][(vd + 3) % 4]);
    var qk = (['right','up','left','down'][(vd + 3) % 4]);
    var va = (['right','up','left','down'][vd]);
    var _c = choices(r, [{t: String(it), v: String(it)}, {t: String(vt), v: String(vt), why: "電子は負の電荷なので、電流は電子と逆向き"}, {t: String(pt), v: String(pt), why: "電流は、電子の動く向きと同じ線の上で逆向き"}, {t: String(qt), v: String(qt), why: "電流は、電子の動く向きと同じ線の上で逆向き"}]);
    return {form: "u40s4cur", text: "図のように、電子が" + String(vt) + "向きに動いている。この動きを電流と見なす時、電流の向きはどれか。", fig: {kind: "u40s4bf", L: tbU40s4_fig({"b":"{B}","bs":"back","el":"e","v":"{v}","va":"right"}, [["va", String(va)], ["b", null], ["bs", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["電子は負の電荷", "電流は電子と逆向きなので、" + String(it) + "向き"], chk: {form: "u40s4cur", p: {vd: vd}}};
  }
  throw new Error("u40s4cur：条件に合う数字が見つからない");
}
function tbU40s4_Qdir(r){
  var gcd = tbU40s4_gcd, ratio = tbU40s4_ratio, par = tbU40s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var vd = pick(r, [0,1,2,3]);
    var bz = pick(r, [0,1]);
    var fv = ((vd + (bz == 1 ? 1 : 3)) % 4);
    var ft = (['右', '上', '左', '下'][(vd + (bz == 1 ? 1 : 3)) % 4]);
    var fk = (['right','up','left','down'][(vd + (bz == 1 ? 1 : 3)) % 4]);
    var ot = (['右', '上', '左', '下'][(vd + (bz == 1 ? 3 : 1)) % 4]);
    var ok2 = (['right','up','left','down'][(vd + (bz == 1 ? 3 : 1)) % 4]);
    var vt = (['右', '上', '左', '下'][vd]);
    var vk = (['right','up','left','down'][vd]);
    var wt = (['右', '上', '左', '下'][(vd + 2) % 4]);
    var wk = (['right','up','left','down'][(vd + 2) % 4]);
    var bn = (bz == 1 ? '手前向き' : '奥向き');
    var bsv = (bz == 1 ? 'front' : 'back');
    var it = (['右', '上', '左', '下'][(vd + 2) % 4]);
    var va = (['right','up','left','down'][vd]);
    var fa = (['right','up','left','down'][(vd + (bz == 1 ? 1 : 3)) % 4]);
    var _c = choices(r, [{t: String(ft), v: String(ft)}, {t: String(ot), v: String(ot), why: "電子の動く向きをそのまま電流の向きにした。電流は電子と逆"}, {t: String(vt), v: String(vt), why: "力は、電子の動く向きと直角に働く"}, {t: String(wt), v: String(wt), why: "力は、電子の動く向きと直角に働く"}]);
    return {form: "u40s4dir", text: "図のように、" + String(bn) + "の一様な磁界の中を、電子が" + String(vt) + "向きに動いている。電子に働く力の向きはどれか。", fig: {kind: "u40s4bf", L: tbU40s4_fig({"b":"{B}","bs":"back","el":"e","v":"{v}","va":"right"}, [["bs", String(bsv)], ["va", String(va)]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["電子が" + String(vt) + "へ動くので、電流は" + String(it) + "向き", "中指を" + String(it) + "、人差し指を" + String(bn) + "に向けると、親指は" + String(ft) + "。力は" + String(ft) + "向き"], chk: {form: "u40s4dir", p: {vd: vd, bz: bz}}};
  }
  throw new Error("u40s4dir：条件に合う数字が見つからない");
}
// 40-5 磁界の中の円運動 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u40_s5.py から作った。手で直さない（データを直して作り直す）。）
function tbU40s5_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU40s5_ratio(a){ var g = a.reduce(function(x, y){ return tbU40s5_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU40s5_par(a, b){ return a * b / (a + b); }
function tbU40s5_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU40s5_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU40s5_Qf(r){
  var gcd = tbU40s5_gcd, ratio = tbU40s5_ratio, par = tbU40s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var B = pick(r, [1,2,3,4,5]);
    var q = pick(r, [1,2,3,4,5]);
    var v = pick(r, [2,3,4,5,6,8,10]);
    var X = (B * q * v);
    var Y = (B * q);
    var Z = (B * v);
    var W = (B * q * v * v);
    if (!(distinct([X, Y, Z, W]) && q != 1)) continue;
    var _c = choices(r, [{t: "$" + fmt(X) + "\\,\\mathrm{N}$", v: fmt(X)}, {t: "$" + fmt(Y) + "\\,\\mathrm{N}$", v: fmt(Y), why: "速さをかけていない。$F = Bqv$"}, {t: "$" + fmt(Z) + "\\,\\mathrm{N}$", v: fmt(Z), why: "電荷をかけていない。$F = Bqv$"}, {t: "$" + fmt(W) + "\\,\\mathrm{N}$", v: fmt(W), why: "速さを2乗した。それは遠心力の分子 $mv^2$ の形"}]);
    return {form: "u40s5f", text: "磁束密度 $" + fmt(B) + "\\,\\mathrm{T}$ の一様な磁界に垂直に、電荷の大きさ $" + fmt(q) + "\\,\\mathrm{C}$ の電荷が速さ $" + fmt(v) + "\\,\\mathrm{m/s}$ で入った。電荷に働くローレンツ力の大きさは何 N か。", fig: {kind: "u40s5bf", L: tbU40s5_fig({"b":"{B}","bs":"back","el":"e","v":"{v}","va":"right","path":"circle","pa":"cw","o":"","rr":"{r}"}, [["el", "{q}=" + fmt(q) + " C"], ["b", "{B}=" + fmt(B) + " T"], ["v", "{v}=" + fmt(v) + " m/s"], ["f", "{F}"], ["fa", "down"], ["path", null], ["rr", null], ["o", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$F = Bqv$", "$F = " + fmt(B) + " \\times " + fmt(q) + " \\times " + fmt(v) + " = " + fmt(X) + "\\,\\mathrm{N}$"], chk: {form: "u40s5f", p: {B: B, q: q, v: v}}};
  }
  throw new Error("u40s5f：条件に合う数字が見つからない");
}
function tbU40s5_Qr(r){
  var gcd = tbU40s5_gcd, ratio = tbU40s5_ratio, par = tbU40s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var m = pick(r, [1,2,3,4,5,6,8,10]);
    var v = pick(r, [2,3,4,5,6,8,10,12]);
    var q = pick(r, [1,2,3,4,5]);
    var B = pick(r, [1,2,3,4,5]);
    var R = (m * v / (q * B));
    var I = (q * B / (m * v));
    var W = (m * v * v / (q * B));
    var N = (m / (q * B));
    if (!(nice(R) && nice(I) && nice(W) && nice(N) && R >= 0.1 && distinct([R, I, W, N]))) continue;
    var _c = choices(r, [{t: "$" + fmt(R) + "\\,\\mathrm{m}$", v: fmt(R)}, {t: "$" + fmt(I) + "\\,\\mathrm{m}$", v: fmt(I), why: "分母と分子が逆。$r = \\dfrac{mv}{qB}$"}, {t: "$" + fmt(W) + "\\,\\mathrm{m}$", v: fmt(W), why: "$v$ を約分していない"}, {t: "$" + fmt(N) + "\\,\\mathrm{m}$", v: fmt(N), why: "速さをかけていない"}]);
    return {form: "u40s5r", text: "図のように、質量 $" + fmt(m) + "\\,\\mathrm{kg}$、電荷の大きさ $" + fmt(q) + "\\,\\mathrm{C}$ の電荷が、磁束密度 $" + fmt(B) + "\\,\\mathrm{T}$ の一様な磁界に垂直に、速さ $" + fmt(v) + "\\,\\mathrm{m/s}$ で入り、円運動をした。円の半径は何 m か。", fig: {kind: "u40s5bf", L: tbU40s5_fig({"b":"{B}","bs":"back","el":"e","v":"{v}","va":"right","path":"circle","pa":"cw","o":"","rr":"{r}"}, [["el", "{q}=" + fmt(q) + " C"], ["b", "{B}=" + fmt(B) + " T"], ["v", "{v}=" + fmt(v) + " m/s"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$Bqv = \\dfrac{mv^2}{r}$ より $r = \\dfrac{mv}{qB}$", "$r = \\dfrac{" + fmt(m) + " \\times " + fmt(v) + "}{" + fmt(q) + " \\times " + fmt(B) + "} = " + fmt(R) + "\\,\\mathrm{m}$"], chk: {form: "u40s5r", p: {m: m, v: v, q: q, B: B}}};
  }
  throw new Error("u40s5r：条件に合う数字が見つからない");
}
function tbU40s5_Qrel(r){
  var gcd = tbU40s5_gcd, ratio = tbU40s5_ratio, par = tbU40s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [2,3,4,5]);
    var s = pick(r, [1,2,3,4]);
    var wt = (['磁束密度', '速さ', '質量', '電荷の大きさ'][s - 1]);
    var c0 = ((s == 2 || s == 3) ? '$' + k + '$ 倍' : '$\\dfrac{1}{' + k + '}$ 倍');
    var v0 = ((s == 2 || s == 3) ? 'x' + k : 'd' + k);
    var c1 = ((s == 2 || s == 3) ? '$\\dfrac{1}{' + k + '}$ 倍' : '$' + k + '$ 倍');
    var v1 = ((s == 2 || s == 3) ? 'd' + k : 'x' + k);
    var c2 = ((s == 2 || s == 3) ? '$' + (k * k) + '$ 倍' : '$\\dfrac{1}{' + (k * k) + '}$ 倍');
    var v2 = ((s == 2 || s == 3) ? 'x' + (k * k) : 'd' + (k * k));
    var _c = choices(r, [{t: String(c0), v: String(v0)}, {t: String(c1), v: String(v1), why: "$r = \\dfrac{mv}{qB}$ の分母と分子を取り違えた"}, {t: String(c2), v: String(v2), why: "2乗した。$r$ はそれぞれの1乗に比例・反比例する"}, {t: "$1$ 倍（変わらない）", v: "x1", why: "$r = \\dfrac{mv}{qB}$ には $m$・$v$・$q$・$B$ がすべて入っている"}]);
    return {form: "u40s5rel", text: "磁界に垂直に入った電荷が、円運動をしている。ほかは変えずに" + String(wt) + "だけを $" + fmt(k) + "$ 倍にすると、円の半径は何倍になるか。", fig: {kind: "u40s5bf", L: tbU40s5_fig({"b":"{B}","bs":"back","el":"e","v":"{v}","va":"right","path":"circle","pa":"cw","o":"","rr":"{r}"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$r = \\dfrac{mv}{qB}$", String(wt) + "が $" + fmt(k) + "$ 倍なので、半径は " + String(c0)], chk: {form: "u40s5rel", p: {k: k, s: s}}};
  }
  throw new Error("u40s5rel：条件に合う数字が見つからない");
}
// 40-6 1周の時間 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u40_s6.py から作った。手で直さない（データを直して作り直す）。）
function tbU40s6_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU40s6_ratio(a){ var g = a.reduce(function(x, y){ return tbU40s6_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU40s6_par(a, b){ return a * b / (a + b); }
function tbU40s6_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU40s6_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU40s6_Qpar(r){
  var gcd = tbU40s6_gcd, ratio = tbU40s6_ratio, par = tbU40s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var _c = choices(r, [{t: "そのままの速さでまっすぐ進む（等速直線運動）", v: "own"}, {t: "円運動をする", v: "circ", why: "磁界と平行に動くと、ローレンツ力は働かない"}, {t: "だんだん速くなる", v: "acc", why: "力が働かないので、速さは変わらない"}, {t: "すぐに止まる", v: "stop", why: "力が働かないので、速さは変わらない"}]);
    return {form: "u40s6par", text: "一様な磁界の中で、電子を磁界の向きと平行に動かした。電子の動きはどれか。", fig: {kind: "u40s6bf", L: tbU40s6_fig({"b":"{B}","bs":"back","el":"e","v":"{v}","va":"right","path":"circle","pa":"cw","o":"","rr":"{r}"}, [["bs", "front"], ["va", "front"], ["path", "line"], ["rr", null], ["o", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["磁界と平行に動く電子には、ローレンツ力が働かない", "そのままの速さでまっすぐ進む（等速直線運動）"], chk: {form: "u40s6par", p: {}}};
  }
  throw new Error("u40s6par：条件に合う数字が見つからない");
}
function tbU40s6_Qt(r){
  var gcd = tbU40s6_gcd, ratio = tbU40s6_ratio, par = tbU40s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var m = pick(r, [1,2,3,4,5,6,8,10]);
    var q = pick(r, [1,2,3,4,5]);
    var B = pick(r, [1,2,3,4,5]);
    var v = pick(r, [2,3,4,5,6]);
    var c = (2 * m / (q * B));
    var h = (m / (q * B));
    var i = (2 * q * B / m);
    var w = (2 * m * v / (q * B));
    if (!(nice(c) && nice(h) && nice(i) && nice(w) && distinct([c, h, i, w]))) continue;
    var _c = choices(r, [{t: "$" + fmt(c) + "\\pi\\,\\mathrm{s}$", v: fmt(c) + "pi"}, {t: "$" + fmt(h) + "\\pi\\,\\mathrm{s}$", v: fmt(h) + "pi", why: "これは半周の時間。1周は $2\\pi r$"}, {t: "$" + fmt(i) + "\\pi\\,\\mathrm{s}$", v: fmt(i) + "pi", why: "分母と分子が逆。$T = \\dfrac{2\\pi m}{qB}$"}, {t: "$" + fmt(w) + "\\pi\\,\\mathrm{s}$", v: fmt(w) + "pi", why: "これは1周の長さ $2\\pi r$。速さで割る"}]);
    return {form: "u40s6t", text: "図のように、質量 $" + fmt(m) + "\\,\\mathrm{kg}$、電荷の大きさ $" + fmt(q) + "\\,\\mathrm{C}$ の電荷が、磁束密度 $" + fmt(B) + "\\,\\mathrm{T}$ の一様な磁界に垂直に、速さ $" + fmt(v) + "\\,\\mathrm{m/s}$ で入り、円運動をした。1周する時間は何 s か。", fig: {kind: "u40s6bf", L: tbU40s6_fig({"b":"{B}","bs":"back","el":"e","v":"{v}","va":"right","path":"circle","pa":"cw","o":"","rr":"{r}"}, [["el", "{q}=" + fmt(q) + " C"], ["b", "{B}=" + fmt(B) + " T"], ["v", "{v}=" + fmt(v) + " m/s"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$T = \\dfrac{2\\pi r}{v} = \\dfrac{2\\pi m}{qB}$", "$T = \\dfrac{2\\pi \\times " + fmt(m) + "}{" + fmt(q) + " \\times " + fmt(B) + "} = " + fmt(c) + "\\pi\\,\\mathrm{s}$"], chk: {form: "u40s6t", p: {m: m, q: q, B: B, v: v}}};
  }
  throw new Error("u40s6t：条件に合う数字が見つからない");
}
function tbU40s6_Qdep(r){
  var gcd = tbU40s6_gcd, ratio = tbU40s6_ratio, par = tbU40s6_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var k = pick(r, [2,3,4]);
    var s = pick(r, [1,2,3]);
    var wt = (['速さ', '質量', '磁束密度'][s - 1]);
    var c0 = (s == 1 ? '$1$ 倍（変わらない）' : (s == 2 ? '$' + k + '$ 倍' : '$\\dfrac{1}{' + k + '}$ 倍'));
    var v0 = (s == 1 ? 'x1' : (s == 2 ? 'x' + k : 'd' + k));
    var c1 = (s == 1 ? '$' + k + '$ 倍' : '$1$ 倍（変わらない）');
    var v1 = (s == 1 ? 'x' + k : 'x1');
    var y1 = (s == 1 ? '速さは約分されて消える。1周の長さも速さも同じ割合で変わる' : wt + 'は $T = \\dfrac{2\\pi m}{eB}$ に入っている');
    var c2 = (s == 3 ? '$' + k + '$ 倍' : '$\\dfrac{1}{' + k + '}$ 倍');
    var v2 = (s == 3 ? 'x' + k : 'd' + k);
    var y2 = (s == 1 ? '速さが大きいと、1周の長さ $2\\pi r$ も同じ割合で大きくなる' : '$T = \\dfrac{2\\pi m}{eB}$ の分母と分子を取り違えた');
    var c3 = ('$' + (k * k) + '$ 倍');
    var v3 = ('x' + (k * k));
    var _c = choices(r, [{t: String(c0), v: String(v0)}, {t: String(c1), v: String(v1), why: String(y1)}, {t: String(c2), v: String(v2), why: String(y2)}, {t: String(c3), v: String(v3), why: "2乗した。$T$ は1乗に比例・反比例する"}]);
    return {form: "u40s6dep", text: "磁界に垂直に入った電子が、円運動をしている。ほかは変えずに" + String(wt) + "だけを $" + fmt(k) + "$ 倍にすると、1周の時間は何倍になるか。", fig: {kind: "u40s6bf", L: tbU40s6_fig({"b":"{B}","bs":"back","el":"e","v":"{v}","va":"right","path":"circle","pa":"cw","o":"","rr":"{r}"}, []), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$T = \\dfrac{2\\pi m}{eB}$（速さは入っていない）", String(wt) + "を $" + fmt(k) + "$ 倍にすると、1周の時間は " + String(c0)], chk: {form: "u40s6dep", p: {k: k, s: s}}};
  }
  throw new Error("u40s6dep：条件に合う数字が見つからない");
}
var GEN = {
  // 40-1 電子ボルト
  1: function(r, lv){ return pick(r, lv && {b: [tbU40s1_Qdef], c: [tbU40s1_Qwqv, tbU40s1_Qwqv], a: [tbU40s1_Qej, tbU40s1_Qej, tbU40s1_Qej]}[lv] || [tbU40s1_Qdef, tbU40s1_Qwqv, tbU40s1_Qwqv, tbU40s1_Qej, tbU40s1_Qej, tbU40s1_Qej])(r); },
  // 40-2 加速した電子の速さ
  2: function(r, lv){ return pick(r, lv && {b: [tbU40s2_Qeq], c: [tbU40s2_Qke, tbU40s2_Qke], a: [tbU40s2_Qrel, tbU40s2_Qrel, tbU40s2_Qrel]}[lv] || [tbU40s2_Qeq, tbU40s2_Qke, tbU40s2_Qke, tbU40s2_Qrel, tbU40s2_Qrel, tbU40s2_Qrel])(r); },
  // 40-3 電界の中の運動
  3: function(r, lv){ return pick(r, lv && {b: [tbU40s3_Qa, tbU40s3_Qa, tbU40s3_Qa], c: [tbU40s3_Qx, tbU40s3_Qx, tbU40s3_Qx], a: [tbU40s3_Qt, tbU40s3_Qt]}[lv] || [tbU40s3_Qa, tbU40s3_Qa, tbU40s3_Qa, tbU40s3_Qx, tbU40s3_Qx, tbU40s3_Qx, tbU40s3_Qt, tbU40s3_Qt])(r); },
  // 40-4 ローレンツ力
  4: function(r, lv){ return pick(r, lv && {b: [tbU40s4_Qname], c: [tbU40s4_Qcur, tbU40s4_Qcur], a: [tbU40s4_Qdir, tbU40s4_Qdir, tbU40s4_Qdir, tbU40s4_Qdir]}[lv] || [tbU40s4_Qname, tbU40s4_Qcur, tbU40s4_Qcur, tbU40s4_Qdir, tbU40s4_Qdir, tbU40s4_Qdir, tbU40s4_Qdir])(r); },
  // 40-5 磁界の中の円運動
  5: function(r, lv){ return pick(r, lv && {b: [tbU40s5_Qf, tbU40s5_Qf], c: [tbU40s5_Qr, tbU40s5_Qr, tbU40s5_Qr], a: [tbU40s5_Qrel, tbU40s5_Qrel, tbU40s5_Qrel]}[lv] || [tbU40s5_Qf, tbU40s5_Qf, tbU40s5_Qr, tbU40s5_Qr, tbU40s5_Qr, tbU40s5_Qrel, tbU40s5_Qrel, tbU40s5_Qrel])(r); },
  // 40-6 1周の時間
  6: function(r, lv){ return pick(r, lv && {b: [tbU40s6_Qpar, tbU40s6_Qpar], c: [tbU40s6_Qt, tbU40s6_Qt, tbU40s6_Qt], a: [tbU40s6_Qdep, tbU40s6_Qdep, tbU40s6_Qdep]}[lv] || [tbU40s6_Qpar, tbU40s6_Qpar, tbU40s6_Qt, tbU40s6_Qt, tbU40s6_Qt, tbU40s6_Qdep, tbU40s6_Qdep, tbU40s6_Qdep])(r); }
};

return {kinds: KINDS, flowk: FLOWK, gen: GEN, data: {"slides":[{"id":"t40s1e","scene":"t40s1e","kind":"u40s1pl","lab":{"src":"{V}","lp":"－","rp":"＋","el":"e","go":1,"w":"{W}={Q}{V}"},"viewbox":"270 88 868 873","band":{"want":"1 eV は何 J か","ans":"$1\\,\\mathrm{eV} = 1.6 \\times 10^{-19}\\,\\mathrm{J}$","full":"電荷 Q が電圧 V で動くと、エネルギー W = QV を受け取る。電子の電荷の大きさは 1.6×10^{-19} C。1個の電子を 1 V で加速した時のエネルギーが 1 eV。"},"narr":{"start":{"co":1,"god":0,"ex":0},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"電圧 $V$ の電源に、2枚の極板をつなぎます。－極の側の極板に電子があります。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["Src","El"]},{"text":"電子は負の電荷なので、＋極の側の極板に引きつけられて進みます。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"go","emph":["El","Go"]},{"text":"電荷 $Q$ が電圧 $V$ で動くと、エネルギー $W$ を受け取ります。","at":{"強調":1.0,"式":1.0},"after":["強調"],"emph":["W","Src"],"eq":[{"cont":false,"items":[["W = QV"]]}],"emphPre":["Src","W"]},{"text":"単位は $\\mathrm{C} \\times \\mathrm{V} = \\mathrm{J}$ です。電荷も電圧も、大きいほどエネルギーは大きくなります。","at":{"強調":1.0},"after":[],"emph":["W"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"電子の電荷の大きさは $e = 1.6 \\times 10^{-19}\\,\\mathrm{C}$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["El"],"eq":[{"cont":false,"items":[["e = 1.6 \\times 10^{-19}\\,\\mathrm{C}"]]}]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"1個の電子を $1\\,\\mathrm{V}$ の電圧で加速した時に受け取るエネルギーを、$1$ 電子ボルト（$\\mathrm{eV}$）といいます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":3,"emph":["El","W"]},{"text":"$W = QV$ に $Q = 1.6 \\times 10^{-19}$、$V = 1$ を入れます。","at":{"強調":1.0,"式":1.0,"答え":1.0},"after":["答え","強調"],"emph":["W","Src"],"eq":[{"cont":false,"items":[["1\\,\\mathrm{eV} = 1.6 \\times 10^{-19}\\,\\mathrm{J}"]]}],"ans":true,"emphPre":["Src","W"]}]}],"groups":{"Lp":["lpl","lpt0","lpt1"],"Rp":["rpl","rpt0","rpt1"],"Src":["sw1","sw2","sbm","sbp","sbmt","sbpt","srct0","srct1"],"Fe":["fea0","fea0:h","fea1","fea1:h","fea2","fea2:h","fet0","fet1"],"D":["dd","dd:h","dd:h2","dt0","dt1"],"El":["elc","elc:t","elt0","elt1"],"Go":["goa","goa:h"],"F":["fa","fa:h","ft0","ft1"],"A":["at0","at1"],"V":["va","va:h","vt0","vt1"],"W":["wt0","wt1"],"X":["xd","xd:h","xd:h2","xt0","xt1"]},"moves":{"go":{"to":{"god":1,"ex":1},"dur":1.2}},"route":[]}},{"id":"t40s1x","scene":"t40s1x","kind":"u40s1pl","lab":{"src":"{V}=100 V","lp":"－","rp":"＋","el":"e","go":1,"w":"{W}"},"viewbox":"270 88 868 873","band":{"want":"電子が受け取るエネルギー［J］","known":"$V = 100\\,\\mathrm{V}$","ans":"$1.6 \\times 10^{-17}\\,\\mathrm{J}$"},"narr":{"start":{"co":1,"god":1,"ex":1},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"求めるのは、電子が受け取るエネルギーです。","at":{"強調":1.0},"after":[],"emph":["W"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"電荷が電圧で動いた時のエネルギーは $W = QV$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["W","Src"],"eq":[{"cont":false,"items":[["W = QV"]]}]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"電子の電荷 $1.6 \\times 10^{-19}\\,\\mathrm{C}$ と、電圧 $100\\,\\mathrm{V}$ を入れます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["El","Src","W"],"eq":[{"cont":false,"items":[["W = 1.6 \\times 10^{-19} \\times 100"]]}],"emphPre":["El","Src"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"$100 = 10^{2}$ なので、指数は $-19 + 2 = -17$ です。","at":{"道筋":1.0,"式":1.0,"答え":1.0,"強調":1.0},"after":["答え","強調"],"route":3,"eq":[{"cont":false,"items":[["W = 1.6 \\times 10^{-17}\\,\\mathrm{J}"]]}],"ans":true,"emph":["W"]}]}],"groups":{"Lp":["lpl","lpt0","lpt1"],"Rp":["rpl","rpt0","rpt1"],"Src":["sw1","sw2","sbm","sbp","sbmt","sbpt","srct0","srct1"],"Fe":["fea0","fea0:h","fea1","fea1:h","fea2","fea2:h","fet0","fet1"],"D":["dd","dd:h","dd:h2","dt0","dt1"],"El":["elc","elc:t","elt0","elt1"],"Go":["goa","goa:h"],"F":["fa","fa:h","ft0","ft1"],"A":["at0","at1"],"V":["va","va:h","vt0","vt1"],"W":["wt0","wt1"],"X":["xd","xd:h","xd:h2","xt0","xt1"]},"moves":{},"route":[]}},{"id":"t40s2e","scene":"t40s2e","kind":"u40s2pl","lab":{"src":"{V}","lp":"－","rp":"＋","el":"e","go":1,"w":"{e}{V}","v":"{v}"},"viewbox":"332 88 823 890","band":{"want":"加速した電子の速さ $v$","ans":"$v = \\sqrt{\\dfrac{2eV}{m}}$","full":"電子が受け取ったエネルギー eV が、すべて運動エネルギー ½mv² に変わる。eV = ½mv² を v について解く。"},"narr":{"start":{"co":1,"god":0,"ex":0,"vd":0},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"電子を電圧 $V$ で加速します。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"go","emph":["El","Src"]},{"text":"電子の電荷の大きさを $e$ とすると、受け取るエネルギーは $eV$ です。","at":{"強調":1.0,"式":1.0},"after":["強調"],"emph":["W","Src"],"eq":[{"cont":false,"items":[["W = eV"]]}],"emphPre":["Src"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"動いている物は、運動エネルギーを持ちます。質量を $m$、速さを $v$ とすると $\\dfrac{1}{2}mv^2$ です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":2,"move":"v","emph":["V"]},{"text":"受け取ったエネルギーが、すべて運動エネルギーに変わると考えます。","at":{"式":1.0,"強調":1.0},"after":["強調"],"eq":[{"cont":false,"items":[["eV = \\dfrac{1}{2}mv^2"]]}],"emph":["W","V","Src"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"両辺に $\\dfrac{2}{m}$ をかけます。","at":{"道筋":1.0,"式":1.0,"強調":1.0},"after":["強調"],"route":3,"eq":[{"cont":false,"items":[["v^2 = \\dfrac{2eV}{m}"]]}],"emph":["Src"]},{"text":"ルートをとります。速さなので＋⁠の方です。","at":{"式":1.0,"強調":1.0},"after":["強調"],"eq":[{"cont":false,"items":[["v = \\sqrt{\\dfrac{2eV}{m}}"]]}],"emph":["V","Src"]},{"text":"速さは電圧の $\\sqrt{\\;\\;}$ に比例し、質量の $\\sqrt{\\;\\;}$ に反比例します。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["V","Src"]}]}],"groups":{"Lp":["lpl","lpt0","lpt1"],"Rp":["rpl","rpt0","rpt1"],"Src":["sw1","sw2","sbm","sbp","sbmt","sbpt","srct0","srct1"],"Fe":["fea0","fea0:h","fea1","fea1:h","fea2","fea2:h","fet0","fet1"],"D":["dd","dd:h","dd:h2","dt0","dt1"],"El":["elc","elc:t","elt0","elt1"],"Go":["goa","goa:h"],"F":["fa","fa:h","ft0","ft1"],"A":["at0","at1"],"V":["va","va:h","vt0","vt1"],"W":["wt0","wt1"],"X":["xd","xd:h","xd:h2","xt0","xt1"]},"moves":{"go":{"to":{"god":1,"ex":1},"dur":1.2},"v":{"to":{"vd":1},"dur":0.5}},"route":[]}},{"id":"t40s2x","scene":"t40s2x","kind":"u40s2pl","lab":{"src":"{V}","lp":"－","rp":"＋","el":"e","go":1,"w":"{e}{V}","v":"{v}"},"viewbox":"332 88 823 890","band":{"want":"電圧を 4 倍にした時の速さ","known":"$v = \\sqrt{\\dfrac{2eV}{m}}$","ans":"$2$ 倍"},"narr":{"start":{"co":1,"god":1,"ex":1,"vd":1},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"求めるのは、電圧を $4$ 倍にした時に速さが何倍になるかです。","at":{"強調":1.0},"after":[],"emph":["V"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"加速した電子の速さは、この式です。","at":{"道筋":1.0,"式":1.0,"強調":1.0},"after":["強調"],"route":1,"eq":[{"cont":false,"items":[["v = \\sqrt{\\dfrac{2eV}{m}}"]]}],"emph":["V","Src"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"$V$ を $4V$ にすると、ルートの中が $4$ 倍になります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Src"],"eq":[{"cont":false,"items":[["\\sqrt{\\dfrac{2e \\times 4V}{m}} = \\sqrt{4} \\times \\sqrt{\\dfrac{2eV}{m}}"]]}]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"$\\sqrt{4} = 2$ なので、速さは $2$ 倍です。","at":{"道筋":1.0,"答え":1.0,"強調":1.0},"after":[],"route":3,"ans":true,"emph":["V"]}]}],"groups":{"Lp":["lpl","lpt0","lpt1"],"Rp":["rpl","rpt0","rpt1"],"Src":["sw1","sw2","sbm","sbp","sbmt","sbpt","srct0","srct1"],"Fe":["fea0","fea0:h","fea1","fea1:h","fea2","fea2:h","fet0","fet1"],"D":["dd","dd:h","dd:h2","dt0","dt1"],"El":["elc","elc:t","elt0","elt1"],"Go":["goa","goa:h"],"F":["fa","fa:h","ft0","ft1"],"A":["at0","at1"],"V":["va","va:h","vt0","vt1"],"W":["wt0","wt1"],"X":["xd","xd:h","xd:h2","xt0","xt1"]},"moves":{},"route":[]}},{"id":"t40s3e","scene":"t40s3e","kind":"u40s3sd","lab":{"src":"","lp":"－","rp":"＋","el":"e","fe":"{E}","f":"{F}={q}{E}","a":"{a}","x":"{x}","exto":0.6,"y":"{v}","cv":"ramp","t1":"{t}","v1":"{a}{t}","ar":"{x}"},"viewbox":"262 43 1916 980","band":{"want":"電界の中で、止まっていた電荷が $t$ 秒で進む距離","ans":"$x = \\dfrac{1}{2}at^2$、$a = \\dfrac{qE}{m}$","full":"力 F = qE。運動方程式 ma = F から a = qE/m。止まっていた物が一定の加速度で動くと v = at、進んだ距離は速さと時間のグラフの三角形の面積 x = ½at²。"},"narr":{"start":{"co":1,"fed":1,"fd":0,"ex":0,"xd":0,"tt":0,"t1d":0,"ard":0},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"電界 $E$ の中に、電荷 $q$ を置きます。電荷には力が働きます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"move":"f","emph":["Fe","F"],"eq":[{"cont":false,"items":[["F = qE"]]}]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"運動方程式は、質量 $m$ と加速度 $a$ をかけた物が力になる、という式です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["F","A"],"eq":[{"cont":false,"items":[["ma = F"]]}]},{"text":"$F = qE$ を入れて、$a$ について解きます。","at":{"強調":1.0,"式":1.0},"after":["強調"],"emph":["A","Fe","F"],"eq":[{"cont":false,"items":[["a = \\dfrac{qE}{m}"]]}],"emphPre":["Fe","F"]},{"text":"加速度は、1秒あたりに速さが増える量です。止まっていた物は、$t$ 秒後に $v = at$ の速さになります。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["G","V1"],"eq":[{"cont":false,"items":[["v = at"]]}]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"電荷が動き出すと、速さは時間に比例して増えます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":3,"move":"go","emph":["El","G"]},{"text":"進んだ距離は、速さと時間のグラフの、この三角形の面積です。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"ar","emph":["Ar","X"]},{"text":"横 $t$、高さ $at$ の三角形なので、面積は $\\dfrac{1}{2} \\times t \\times at$ です。","at":{"式":1.0,"答え":1.0,"強調":1.0},"after":["答え","強調"],"eq":[{"cont":false,"items":[["x = \\dfrac{1}{2}at^2"]]}],"ans":true,"emph":["Ar","T1","V1"]}]}],"groups":{"Lp":["lpl","lpt0","lpt1"],"Rp":["rpl","rpt0","rpt1"],"Src":["sw1","sw2","sbm","sbp","sbmt","sbpt","srct0","srct1"],"Fe":["fea0","fea0:h","fea1","fea1:h","fea2","fea2:h","fet0","fet1"],"D":["dd","dd:h","dd:h2","dt0","dt1"],"El":["elc","elc:t","elt0","elt1"],"Go":["goa","goa:h"],"F":["fa","fa:h","ft0","ft1"],"A":["at0","at1"],"V":["va","va:h","vt0","vt1"],"W":["wt0","wt1"],"X":["xd","xd:h","xd:h2","xt0","xt1"],"Ax":["axx1","axx1:h","ayx1","ayx1:h","ox1","atx1"],"G":["ytx10","ytx11","cvx1"],"Ar":["arfx1","artx10","artx11"],"T1":["t1lx1","t1tx10","t1tx11"],"V1":["v1lx1","v1tx10","v1tx11"]},"moves":{"f":{"to":{"fd":1},"dur":0.5},"go":{"to":{"ex":1,"xd":1,"tt":1,"fd":0},"dur":1.5},"t1":{"to":{"t1d":1},"dur":0.5},"ar":{"to":{"ard":1},"dur":0.6}},"route":[]}},{"id":"t40s3x","scene":"t40s3x","kind":"u40s3pl","lab":{"src":"","lp":"－","rp":"＋","el":"{q}","fe":"{E}","f":"{F}={q}{E}","a":"{a}","d":"{d}","x":"{d}/2","exto":0.5},"viewbox":"279 128 1055 844","band":{"want":"真ん中まで進む時間 $t$","known":"間隔 $d$・電界 $E$・質量 $m$・電荷 $q$","ans":"$t = \\sqrt{\\dfrac{md}{qE}}$"},"narr":{"start":{"co":1,"fed":1,"fd":1,"ex":1,"xd":1},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"求めるのは、止まっていた電荷が極板の間の真ん中まで進む時間です。","at":{"強調":1.0},"after":[],"emph":["El","X"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"力は $F = qE$、運動方程式 $ma = F$ から加速度を出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["F","A","Fe"],"eq":[{"cont":false,"items":[["a = \\dfrac{qE}{m}"]]}]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"時間と加速度を使って距離を表す式は $\\dfrac{1}{2}at^2$ です。進む距離は $\\dfrac{d}{2}$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["X","D"],"eq":[{"cont":false,"items":[["\\dfrac{1}{2}at^2 = \\dfrac{d}{2}"]]}]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"両辺に $2$ をかけて $at^2 = d$。$a$ を入れます。","at":{"道筋":1.0,"式":1.0,"強調":1.0},"after":["強調"],"route":3,"eq":[{"cont":false,"items":[["t^2 = \\dfrac{d}{a} = \\dfrac{md}{qE}"]]}],"emph":["Fe"]},{"text":"ルートをとります。","at":{"式":1.0,"答え":1.0,"強調":1.0},"after":["答え","強調"],"eq":[{"cont":false,"items":[["t = \\sqrt{\\dfrac{md}{qE}}"]]}],"ans":true,"emph":["Fe"]}]}],"groups":{"Lp":["lpl","lpt0","lpt1"],"Rp":["rpl","rpt0","rpt1"],"Src":["sw1","sw2","sbm","sbp","sbmt","sbpt","srct0","srct1"],"Fe":["fea0","fea0:h","fea1","fea1:h","fea2","fea2:h","fet0","fet1"],"D":["dd","dd:h","dd:h2","dt0","dt1"],"El":["elc","elc:t","elt0","elt1"],"Go":["goa","goa:h"],"F":["fa","fa:h","ft0","ft1"],"A":["at0","at1"],"V":["va","va:h","vt0","vt1"],"W":["wt0","wt1"],"X":["xd","xd:h","xd:h2","xt0","xt1"]},"moves":{},"route":[]}},{"id":"t40s4e","scene":"t40s4e","kind":"u40s4sd","lab":{"b":"{B}","bs":"back","el":"e","v":"{v}","va":"right","hand":"左手","fn1":"親指","fn2":"人差し指","fn3":"中指","f1":"力","f2":"磁界","f3":"電流","i":"電流","f":"{F}","fa":"down","f3a":"left","f2a":"back","f1a":"down"},"viewbox":"166 -38 1924 860","band":{"want":"磁界の中を動く電子に働く力の向き","ans":"電流を電子と逆向きにして、フレミングの左手の法則","full":"電子は負の電荷なので、電流は電子の動く向きと逆。中指を電流、人差し指を磁界に向けると、親指が力の向き。この力をローレンツ力という。"},"narr":{"start":{"co":1,"vd":1,"id":0,"fd":0,"f1d":0,"f2d":0,"f3d":0},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"奥向きの磁界の中を、電子が右へ動いています。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["B","El","V"]},{"text":"電子は負の電荷なので、電流は電子と逆向きです。電子が右へ動く時、電流は左へ流れていると見なします。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"i","emph":["I"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"左手の中指を、電流の向きの左に向けます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":2,"move":"f3","emph":["F3","I"]},{"text":"人差し指を、磁界の向きの奥に向けます。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"f2","emph":["F2","B"]},{"text":"親指は下を向きます。電子には下向きの力が働きます。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"f1","emph":["F1","F"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"磁界の中を動く電子に働く、この力をローレンツ力といいます。","at":{"道筋":1.0,"強調":1.0,"答え":1.0},"after":[],"route":3,"emph":["F"],"ans":true}]}],"groups":{"B":["bbox","bs0_0","bs0_0:t","bs0_1","bs0_1:t","bs0_2","bs0_2:t","bs0_3","bs0_3:t","bs1_0","bs1_0:t","bs1_1","bs1_1:t","bs1_2","bs1_2:t","bs1_3","bs1_3:t","bs2_0","bs2_0:t","bs2_1","bs2_1:t","bs2_2","bs2_2:t","bs2_3","bs2_3:t","bs3_0","bs3_0:t","bs3_1","bs3_1:t","bs3_2","bs3_2:t","bs3_3","bs3_3:t","bt0","bt1"],"El":["elc","elc:t","elt0","elt1"],"V":["va","va:h","vs","vs:t","vt0","vt1"],"I":["il","ih","ih:h","it0","it1"],"F":["fl","fl:h","flt0","flt1"],"Hand":["handtx10","handtx11"],"F1":["fa1x1","fa1x1:h","f1tx10","f1tx11","fn1tx10","fn1tx11"],"F2":["fa2x1","fa2x1:h","f2tx10","f2tx11","fn2tx10","fn2tx11","fs2frontx1","fs2frontx1:t","fs2backx1","fs2backx1:t"],"F3":["fa3x1","fa3x1:h","f3tx10","f3tx11","fn3tx10","fn3tx11"]},"moves":{"i":{"to":{"id":1},"dur":0.5},"f3":{"to":{"f3d":1},"dur":0.5},"f2":{"to":{"f2d":1},"dur":0.5},"f1":{"to":{"f1d":1,"fd":1},"dur":0.6}},"route":[]}},{"id":"t40s4x","scene":"t40s4x","kind":"u40s4sd","lab":{"b":"{B}","bs":"front","el":"e","v":"{v}","va":"right","hand":"左手","fn1":"親指","fn2":"人差し指","fn3":"中指","f1":"力","f2":"磁界","f3":"電流","i":"電流","f":"{F}","fa":"up","f3a":"left","f2a":"front","f1a":"up"},"viewbox":"166 -38 1924 860","band":{"want":"電子に働く力の向き","known":"電子は右へ・磁界は手前向き","ans":"上"},"narr":{"start":{"co":1,"vd":1,"id":0,"fd":0,"f1d":0,"f2d":0,"f3d":0},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"求めるのは、手前向きの磁界の中を右へ動く電子に働く力の向きです。","at":{"強調":1.0},"after":[],"emph":["B","El","V"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"電子が右へ動くので、電流は左です。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"i","emph":["I"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"中指を左に向けます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":2,"move":"f3","emph":["F3"]},{"text":"人差し指を、磁界の向きの手前に向けます。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"f2","emph":["F2","B"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"親指は上を向きます。力は上向きです。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"答え":1.0},"after":[],"route":3,"move":"f1","emph":["F1","F"],"ans":true}]}],"groups":{"B":["bbox","bs0_0","bs0_0:t","bs0_1","bs0_1:t","bs0_2","bs0_2:t","bs0_3","bs0_3:t","bs1_0","bs1_0:t","bs1_1","bs1_1:t","bs1_2","bs1_2:t","bs1_3","bs1_3:t","bs2_0","bs2_0:t","bs2_1","bs2_1:t","bs2_2","bs2_2:t","bs2_3","bs2_3:t","bs3_0","bs3_0:t","bs3_1","bs3_1:t","bs3_2","bs3_2:t","bs3_3","bs3_3:t","bt0","bt1"],"El":["elc","elc:t","elt0","elt1"],"V":["va","va:h","vs","vs:t","vt0","vt1"],"I":["il","ih","ih:h","it0","it1"],"F":["fl","fl:h","flt0","flt1"],"Hand":["handtx10","handtx11"],"F1":["fa1x1","fa1x1:h","f1tx10","f1tx11","fn1tx10","fn1tx11"],"F2":["fa2x1","fa2x1:h","f2tx10","f2tx11","fn2tx10","fn2tx11","fs2frontx1","fs2frontx1:t","fs2backx1","fs2backx1:t"],"F3":["fa3x1","fa3x1:h","f3tx10","f3tx11","fn3tx10","fn3tx11"]},"moves":{"i":{"to":{"id":1},"dur":0.5},"f3":{"to":{"f3d":1},"dur":0.5},"f2":{"to":{"f2d":1},"dur":0.5},"f1":{"to":{"f1d":1,"fd":1},"dur":0.6}},"route":[]}},{"id":"t40s5e","scene":"t40s5e","kind":"u40s5bf","lab":{"b":"{B}","bs":"back","el":"e","v":"{v}","va":"right","path":"circle","pa":"cw","o":"","f":"{F}={B}{e}{v}","fc":"{m}{v}²/{r}","rr":"{r}"},"viewbox":"166 21 868 801","band":{"want":"円の半径 $r$","ans":"$r = \\dfrac{mv}{eB}$","full":"ローレンツ力は常に円の中心を向き、電子は一定の速さで円運動をする。ローレンツ力 Bev と遠心力 mv²/r がつり合う。"},"narr":{"start":{"co":1,"vd":1,"fd":0,"pathd":0,"mv":0,"fcd":0,"rrd":0},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"奥向きの磁界の中を、電子が右へ動いています。ローレンツ力は下向きです。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"f","emph":["El","F"]},{"text":"電子の向きが変わると、力の向きも変わり、いつも内側を向きます。電子は円を描いて回ります。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"mv","emph":["Path","F"]},{"text":"進む向きには力が働かないので、速さは一定です。これを等速円運動といいます。","at":{"強調":1.0},"after":[],"emph":["V"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"ローレンツ力の大きさは $F = Bev$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["F","B"],"eq":[{"cont":false,"items":[["F = Bev"]]}]},{"text":"回る電子には、外側へ向く遠心力 $\\dfrac{mv^2}{r}$ が働きます。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"fc","emph":["Fc"]},{"text":"2つの力がつり合います。","at":{"式":1.0,"強調":1.0},"after":["強調"],"eq":[{"cont":false,"items":[["Bev = \\dfrac{mv^2}{r}"]]}],"emph":["F","Fc","B"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"$r$ について解き、$v$ を約分します。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":3,"move":"rr","emph":["Rr","B"],"eq":[{"cont":false,"items":[["r = \\dfrac{mv^2}{Bev} = \\dfrac{mv}{eB}"]]}],"emphPre":["Rr"]},{"text":"$B$・$e$ が大きいほど半径は小さく、$m$・$v$ が大きいほど半径は大きくなります。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["Rr","B"]}]}],"groups":{"B":["bbox","bs0_0","bs0_0:t","bs0_1","bs0_1:t","bs0_2","bs0_2:t","bs0_3","bs0_3:t","bs1_0","bs1_0:t","bs1_1","bs1_1:t","bs1_2","bs1_2:t","bs1_3","bs1_3:t","bs2_0","bs2_0:t","bs2_1","bs2_1:t","bs2_2","bs2_2:t","bs2_3","bs2_3:t","bs3_0","bs3_0:t","bs3_1","bs3_1:t","bs3_2","bs3_2:t","bs3_3","bs3_3:t","bt0","bt1"],"El":["elc","elc:t","elt0","elt1"],"V":["va","va:h","vt0","vt1"],"I":["il","ih","ih:h","it0","it1"],"F":["fl","fl:h","flt0","flt1","fcr","fcr:h","fct0","fct1"],"Fc":["fca","fca:h","fct0","fct1"],"Path":["pc","pct"],"O":["oc","ot0","ot1"],"Rr":["rra","rra:h","rra:h2","rre","rrt0","rrt1"]},"moves":{"f":{"to":{"fd":1},"dur":0.5},"mv":{"to":{"pathd":1,"mv":1},"dur":2.0},"fc":{"to":{"fcd":1},"dur":0.5},"rr":{"to":{"rrd":1},"dur":0.5}},"route":[]}},{"id":"t40s5x","scene":"t40s5x","kind":"u40s5bf","lab":{"b":"{B}=3 T","bs":"back","el":"{q}=2 C","v":"{v}=6 m/s","va":"right","path":"circle","pa":"cw","o":"","f":"{F}","fc":"遠心力","rr":"{r}"},"viewbox":"166 21 868 801","band":{"want":"円の半径 $r$","known":"$m = 4\\,\\mathrm{kg},\\;\\; q = 2\\,\\mathrm{C},\\;\\; v = 6\\,\\mathrm{m/s},\\;\\; B = 3\\,\\mathrm{T}$","ans":"$4\\,\\mathrm{m}$"},"narr":{"start":{"co":1,"vd":1,"fd":1,"pathd":1,"mv":0,"fcd":1,"rrd":1},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"求めるのは、円の半径です。","at":{"強調":1.0},"after":[],"emph":["Rr"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"電荷の大きさが $q$ の時は、$e$ を $q$ に替えます。ローレンツ力と遠心力がつり合います。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":1,"emph":["F","Fc","B"],"eq":[{"cont":false,"items":[["Bqv = \\dfrac{mv^2}{r}"]]}],"emphPre":["F","Fc"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"$r$ について解きます。","at":{"道筋":1.0,"式":1.0,"強調":1.0},"after":["強調"],"route":2,"eq":[{"cont":false,"items":[["r = \\dfrac{mv}{qB}"]]}],"emph":["Rr","B"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"数を入れます。","at":{"道筋":1.0,"式":1.0,"答え":1.0,"強調":1.0},"after":["答え","強調"],"route":3,"eq":[{"cont":false,"items":[["r = \\dfrac{4 \\times 6}{2 \\times 3} = 4\\,\\mathrm{m}"]]}],"ans":true,"emph":["Rr"]}]}],"groups":{"B":["bbox","bs0_0","bs0_0:t","bs0_1","bs0_1:t","bs0_2","bs0_2:t","bs0_3","bs0_3:t","bs1_0","bs1_0:t","bs1_1","bs1_1:t","bs1_2","bs1_2:t","bs1_3","bs1_3:t","bs2_0","bs2_0:t","bs2_1","bs2_1:t","bs2_2","bs2_2:t","bs2_3","bs2_3:t","bs3_0","bs3_0:t","bs3_1","bs3_1:t","bs3_2","bs3_2:t","bs3_3","bs3_3:t","bt0","bt1"],"El":["elc","elc:t","elt0","elt1"],"V":["va","va:h","vt0","vt1"],"I":["il","ih","ih:h","it0","it1"],"F":["fl","fl:h","flt0","flt1","fcr","fcr:h","fct0","fct1"],"Fc":["fca","fca:h","fct0","fct1"],"Path":["pc","pct"],"O":["oc","ot0","ot1"],"Rr":["rra","rra:h","rra:h2","rre","rrt0","rrt1"]},"moves":{},"route":[]}},{"id":"t40s6e","scene":"t40s6e","kind":"u40s6bsw","lab":{"b":"{B}","bs":"back","el":"e","v":"{v}","va":"right","path":"circle","pa":"cw","o":"","rr":"{r}"},"viewbox":"166 21 868 801","band":{"want":"1周の時間 $T$","ans":"$T = \\dfrac{2\\pi m}{eB}$。磁界と平行なら、まっすぐ進む","full":"1周の長さ 2πr を速さ v で割る。r = mv/(eB) を入れると v が消え、T = 2πm/(eB)。磁界と平行に動く時は力が働かず、等速直線運動。"},"narr":{"start":{"co":1,"t":0,"vd":1,"pathd":1,"rrd":1,"mv":0,"fd":0},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"電子は一定の速さ $v$ で円を回ります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"mv","emph":["Path","V"]},{"text":"1周の長さは $2\\pi r$ なので、1周の時間は長さを速さで割ります。","at":{"式":1.0,"強調":1.0},"after":["強調"],"eq":[{"cont":false,"items":[["T = \\dfrac{2\\pi r}{v}"]]}],"emph":["Path","Rr"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"問題に $r$ が無い時は、40-5 の $r = \\dfrac{mv}{eB}$ を入れます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Rr","B"],"eq":[{"cont":false,"items":[["T = \\dfrac{2\\pi}{v} \\times \\dfrac{mv}{eB}"]]}]},{"text":"$v$ が約分されます。1周の時間は、速さに関係しません。","at":{"式":1.0,"強調":1.0},"after":["強調"],"eq":[{"cont":false,"items":[["T = \\dfrac{2\\pi m}{eB}"]]}],"emph":["V","B"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"電子を磁界と平行に動かすと、ローレンツ力は働きません。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":3,"move":"sw","emph":["B","El"]},{"text":"電子は、そのままの速さでまっすぐ進みます。これを等速直線運動といいます。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["V","Path"]}]}],"groups":{"B":["bbox","bs0_0","bs0_0:t","bs0_1","bs0_1:t","bs0_2","bs0_2:t","bs0_3","bs0_3:t","bs1_0","bs1_0:t","bs1_1","bs1_1:t","bs1_2","bs1_2:t","bs1_3","bs1_3:t","bs2_0","bs2_0:t","bs2_1","bs2_1:t","bs2_2","bs2_2:t","bs2_3","bs2_3:t","bs3_0","bs3_0:t","bs3_1","bs3_1:t","bs3_2","bs3_2:t","bs3_3","bs3_3:t","bt0","bt1","bboxx1","bs0_0x1","bs0_0x1:t","bs0_1x1","bs0_1x1:t","bs0_2x1","bs0_2x1:t","bs0_3x1","bs0_3x1:t","bs1_0x1","bs1_0x1:t","bs1_1x1","bs1_1x1:t","bs1_2x1","bs1_2x1:t","bs1_3x1","bs1_3x1:t","bs2_0x1","bs2_0x1:t","bs2_1x1","bs2_1x1:t","bs2_2x1","bs2_2x1:t","bs2_3x1","bs2_3x1:t","bs3_0x1","bs3_0x1:t","bs3_1x1","bs3_1x1:t","bs3_2x1","bs3_2x1:t","bs3_3x1","bs3_3x1:t","btx10","btx11"],"El":["elc","elc:t","elt0","elt1","elcx1","elcx1:t","eltx10","eltx11"],"V":["va","va:h","vs","vs:t","vt0","vt1","vsx1","vsx1:t","vtx10","vtx11"],"I":["il","ih","ih:h","it0","it1"],"F":["fl","fl:h","flt0","flt1","fcr","fcr:h","fct0","fct1","flx1","flx1:h","fltx10","fltx11"],"Fc":["fca","fca:h","fct0","fct1"],"Path":["pc","pct","plp","plt","pfr","pfrx1"],"O":["oc","ot0","ot1"],"Rr":["rra","rra:h","rra:h2","rre","rrt0","rrt1"]},"moves":{"mv":{"to":{"mv":1},"dur":2.0},"sw":{"to":{"t":1},"dur":0.8}},"route":[]}},{"id":"t40s6x","scene":"t40s6x","kind":"u40s6bf","lab":{"b":"{B}","bs":"front","el":"e","v":"{v}","va":"right","path":"circle","pa":"ccw","o":"","rr":"{r}"},"viewbox":"166 21 868 801","band":{"want":"元の位置に戻るまでの時間","known":"質量 $m$・電荷の大きさ $e$・磁束密度 $B$・速さ $v$","ans":"$\\dfrac{2\\pi m}{eB}$"},"narr":{"start":{"co":1,"vd":1,"pathd":1,"rrd":1,"mv":0},"steps":[{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"求めるのは、電子が1周して元の位置に戻るまでの時間です。","at":{"強調":1.0},"after":[],"emph":["Path"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"一定の速さで1周するので、1周の長さ $2\\pi r$ を速さで割ります。","at":{"道筋":1.0,"動き":1.0,"式":1.0,"強調":1.0},"after":["強調"],"route":1,"move":"mv","eq":[{"cont":false,"items":[["T = \\dfrac{2\\pi r}{v}"]]}],"emph":["Path","Rr"]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"ローレンツ力と遠心力のつり合いから $r = \\dfrac{mv}{eB}$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["Rr","B"],"eq":[{"cont":false,"items":[["T = \\dfrac{2\\pi}{v} \\times \\dfrac{mv}{eB}"]]}]}]},{"cap":null,"eqp":null,"vid":[36],"sents":[{"text":"$v$ を約分します。","at":{"道筋":1.0,"式":1.0,"答え":1.0,"強調":1.0},"after":["答え","強調"],"route":3,"eq":[{"cont":false,"items":[["T = \\dfrac{2\\pi m}{eB}"]]}],"ans":true,"emph":["B"]}]}],"groups":{"B":["bbox","bs0_0","bs0_0:t","bs0_1","bs0_1:t","bs0_2","bs0_2:t","bs0_3","bs0_3:t","bs1_0","bs1_0:t","bs1_1","bs1_1:t","bs1_2","bs1_2:t","bs1_3","bs1_3:t","bs2_0","bs2_0:t","bs2_1","bs2_1:t","bs2_2","bs2_2:t","bs2_3","bs2_3:t","bs3_0","bs3_0:t","bs3_1","bs3_1:t","bs3_2","bs3_2:t","bs3_3","bs3_3:t","bt0","bt1"],"El":["elc","elc:t","elt0","elt1"],"V":["va","va:h","vs","vs:t","vt0","vt1"],"I":["il","ih","ih:h","it0","it1"],"F":["fl","fl:h","flt0","flt1","fcr","fcr:h","fct0","fct1"],"Fc":["fca","fca:h","fct0","fct1"],"Path":["pc","pct","plp","plt","pfr"],"O":["oc","ot0","ot1"],"Rr":["rra","rra:h","rra:h2","rre","rrt0","rrt1"]},"moves":{"mv":{"to":{"mv":1},"dur":2.0}},"route":[]}}],"secs":[{"ex":{"text":"図のように、1個の電子を $100\\,\\mathrm{V}$ の電圧で加速した。電子が受け取るエネルギーは何 J か。ただし、電子の電荷の大きさを $1.6 \\times 10^{-19}\\,\\mathrm{C}$ とする。","fig":{"kind":"u40s1pl","L":{"src":"{V}=100 V","lp":"－","rp":"＋","el":"e","go":1},"P":{}},"ch":[{"t":"$1.6 \\times 10^{-21}\\,\\mathrm{J}$","v":"d","why":"$100$ で割った。$W = QV$ は電荷に電圧をかける"},{"t":"$1.6 \\times 10^{-17}\\,\\mathrm{J}$","v":"ok","why":""},{"t":"$100\\,\\mathrm{J}$","v":"v","why":"これは電子ボルトの数。J に直すには電子の電荷をかける"},{"t":"$1.6 \\times 10^{-19}\\,\\mathrm{J}$","v":"one","why":"これは $1\\,\\mathrm{V}$ の時。電圧の $100$ をかける"}],"ans":1}},{"ex":{"text":"図のように、止まっていた電子を電圧 $V$ で加速したところ、速さが $v$ になった。電圧を $4$ 倍にすると、速さは何倍になるか。","fig":{"kind":"u40s2pl","L":{"src":"{V}","lp":"－","rp":"＋","el":"e","go":1,"w":"{e}{V}","v":"{v}"},"P":{}},"ch":[{"t":"$4$ 倍","v":"x4","why":"速さは電圧の $\\sqrt{\\;\\;}$ に比例する。$\\sqrt{4} = 2$"},{"t":"$2$ 倍","v":"x2","why":""},{"t":"$16$ 倍","v":"x16","why":"2乗した。速さは電圧の $\\sqrt{\\;\\;}$ に比例する"},{"t":"$\\dfrac{1}{2}$ 倍","v":"d2","why":"電圧が大きいほど、速さは大きい"}],"ans":1}},{"ex":{"text":"図のように、間隔 $d$ の平行な極板の間に、強さ $E$ の一様な電界がある。質量 $m$、電荷 $q$ の電荷を極板から静かに放した。電荷が極板の間の真ん中まで進む時間 $t$ を表す式はどれか。","fig":{"kind":"u40s3pl","L":{"src":"","lp":"－","rp":"＋","el":"{q}","fe":"{E}","d":"{d}","x":"{d}/2","exto":0.5},"P":{}},"ch":[{"t":"$\\sqrt{\\dfrac{2md}{qE}}$","v":"full","why":"これは $d$ まで進む時間。進むのは $\\dfrac{d}{2}$"},{"t":"$\\sqrt{\\dfrac{md}{qE}}$","v":"ok","why":""},{"t":"$\\sqrt{\\dfrac{qE}{md}}$","v":"inv","why":"分母と分子が逆。$a = \\dfrac{qE}{m}$"},{"t":"$\\dfrac{md}{qE}$","v":"sq","why":"これは $t^2$。ルートをとる"}],"ans":1}},{"ex":{"text":"図のように、紙面の裏から表へ向かう一様な磁界の中を、電子が右向きに動いている。電子に働く力の向きはどれか。","fig":{"kind":"u40s4bf","L":{"b":"{B}","bs":"front","el":"e","v":"{v}","va":"right"},"P":{}},"ch":[{"t":"下","v":"down","why":"電子の動く向きをそのまま電流の向きにした。電流は電子と逆"},{"t":"上","v":"up","why":""},{"t":"右","v":"right","why":"力は、電子の動く向きと直角に働く"},{"t":"左","v":"left","why":"力は、電子の動く向きと直角に働く"}],"ans":1}},{"ex":{"text":"図のように、質量 $4\\,\\mathrm{kg}$、電荷の大きさ $2\\,\\mathrm{C}$ の電荷が、磁束密度 $3\\,\\mathrm{T}$ の一様な磁界に垂直に、速さ $6\\,\\mathrm{m/s}$ で入り、円運動をした。円の半径は何 m か。","fig":{"kind":"u40s5bf","L":{"b":"{B}=3 T","bs":"back","el":"{q}=2 C","v":"{v}=6 m/s","va":"right","path":"circle","pa":"cw","o":"","rr":"{r}"},"P":{}},"ch":[{"t":"$0.25\\,\\mathrm{m}$","v":"inv","why":"分母と分子が逆。$r = \\dfrac{mv}{qB}$"},{"t":"$4\\,\\mathrm{m}$","v":"ok","why":""},{"t":"$24\\,\\mathrm{m}$","v":"v2","why":"$v$ を約分していない。$\\dfrac{mv^2}{qvB}$ の $v$ を1つ消す"},{"t":"$\\dfrac{2}{3}\\,\\mathrm{m}$","v":"nov","why":"速さをかけていない"}],"ans":1}},{"ex":{"text":"図のように、一様な磁界（磁束密度 $B$）に垂直に、電子（質量 $m$・電荷の大きさ $e$）を速さ $v$ で入れたところ、円運動をした。電子が元の位置に戻るまでの時間はどれか。","fig":{"kind":"u40s6bf","L":{"b":"{B}","bs":"front","el":"e","v":"{v}","va":"right","path":"circle","pa":"ccw","o":"","rr":"{r}"},"P":{}},"ch":[{"t":"$\\dfrac{2\\pi mv}{eB}$","v":"c","why":"これは1周の長さ $2\\pi r$。速さで割る"},{"t":"$\\dfrac{2\\pi m}{eB}$","v":"ok","why":""},{"t":"$\\dfrac{2\\pi eB}{m}$","v":"inv","why":"分母と分子が逆"},{"t":"$\\dfrac{\\pi m}{eB}$","v":"half","why":"これは半周の時間"}],"ans":1}}],"past":[]}};
});
