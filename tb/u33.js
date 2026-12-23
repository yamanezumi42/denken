/* 単元33「共振」（textbook/make_tb.py が作る。手で直さない） */
TB_REG(33, function(H){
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
// ---- 33-1 リアクタンスを比べる の図（※ textbook/gen/make_section.py が textbook/gen/data/u33_s1.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U33S1K = {
  pv: {"vars":[],"items":[{"t":"w","id":"u33s1pvL","pts":[[478,360],[747.97,360]],"vis":[],"dash":0},{"t":"w","id":"u33s1pvw2","pts":[[478,580],[747.97,580]],"vis":[],"dash":0},{"t":"w","id":"u33s1pvw3","pts":[[747.97,360],[1005.21,360]],"vis":[],"dash":0},{"t":"w","id":"u33s1pvw4","pts":[[747.97,580],[1005.21,580]],"vis":[],"dash":0},{"t":"w","id":"u33s1pvw5","pts":[[1005.21,360],[1335.09,360]],"vis":[],"dash":0},{"t":"w","id":"u33s1pvw6","pts":[[1005.21,580],[1335.09,580]],"vis":[],"dash":0},{"t":"w","id":"u33s1pvw7","pts":[[478,360],[478,458]],"vis":[],"dash":0},{"t":"w","id":"u33s1pvw8","pts":[[478,482],[478,580]],"vis":[],"dash":0},{"t":"w","id":"u33s1pvw9","pts":[[747.97,360],[747.97,440]],"vis":[],"dash":0},{"t":"w","id":"u33s1pvw10","pts":[[747.97,500],[747.97,580]],"vis":[],"dash":0},{"t":"w","id":"u33s1pvw11","pts":[[1005.21,360],[1005.21,440]],"vis":[],"dash":0},{"t":"w","id":"u33s1pvw12","pts":[[1005.21,500],[1005.21,580]],"vis":[],"dash":0},{"t":"w","id":"u33s1pvw13","pts":[[1335.09,360],[1335.09,440]],"vis":[],"dash":0},{"t":"w","id":"u33s1pvw14","pts":[[1335.09,500],[1335.09,580]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[],"side":-1,"lab":[517.08,470,"start"],"f":"ac"},{"t":"r","k":"r","x":747.97,"y":470,"dir":"v","vis":[],"lab":[769.32,470,"start"]},{"t":"ind","k":"l","x":1005.21,"y":470,"dir":"v","vis":[],"lab":[1026.55,478,"start"],"f":"ind","cd":1},{"t":"cap","k":"c","x":1335.09,"y":470,"dir":"v","vis":[],"lab":[1307.75,470,"end"],"fh":1,"f":"cap","F":55.7},{"t":"d","id":"u33s1pvj4","x":747.97,"y":360,"vis":[]},{"t":"d","id":"u33s1pvj7","x":747.97,"y":580,"vis":[]},{"t":"d","id":"u33s1pvj8","x":1005.21,"y":360,"vis":[]},{"t":"d","id":"u33s1pvj11","x":1005.21,"y":580,"vis":[]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[445,426.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"ir","x0":730.97,"y0":397.5,"x1":730.97,"y1":437.5,"lab":[713.63,417.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"il","x0":1022.21,"y0":397.5,"x1":1022.21,"y1":437.5,"lab":[1039.55,417.5,"start"],"vis":[],"ax":"v","sd":1,"io":1},{"t":"i","k":"ic","x0":1352.09,"y0":397.5,"x1":1352.09,"y1":437.5,"lab":[1369.43,417.5,"start"],"vis":[],"ax":"v","sd":1,"io":1},{"f":"ln","id":"frmx1","pts":[[582,672],[1382,672],[1382,1332],[582,1332]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":782,"Oy":1002,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:n1","L0:n5",1,[]],["R","r","L0:n1","L0:n5",1,[]],["R","l","L0:n1","L0:n5",0,[]],["R","c","L0:n1","L0:n5",1,[]]]}
};
function tbU33s1pv(d, p, L){ tbFig_Draw(d, p, L, U33S1K.pv); }
// ---- 33-2 直列共振 の図（※ textbook/gen/make_section.py が textbook/gen/data/u33_s2.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U33S2K = {
  sr: {"vars":[],"items":[{"t":"w","id":"u33s2srL","pts":[[478,360],[1281.22,360]],"vis":[],"dash":0},{"t":"w","id":"u33s2srw2","pts":[[478,940],[1281.22,940]],"vis":[],"dash":0},{"t":"w","id":"u33s2srw3","pts":[[478,360],[478,638]],"vis":[],"dash":0},{"t":"w","id":"u33s2srw4","pts":[[478,662],[478,940]],"vis":[],"dash":0},{"t":"w","id":"u33s2srw5","pts":[[1281.22,360],[1281.22,426.67]],"vis":[],"dash":0},{"t":"w","id":"u33s2srw6","pts":[[1281.22,486.67],[1281.22,553.33]],"vis":[],"dash":0},{"t":"w","id":"u33s2srw7","pts":[[1281.22,553.33],[1281.22,620]],"vis":[],"dash":0},{"t":"w","id":"u33s2srw8","pts":[[1281.22,680],[1281.22,746.67]],"vis":[],"dash":0},{"t":"w","id":"u33s2srw9","pts":[[1281.22,746.67],[1281.22,813.33]],"vis":[],"dash":0},{"t":"w","id":"u33s2srw10","pts":[[1281.22,873.33],[1281.22,940]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":638,"xm":478,"ym":662,"vis":[],"side":-1,"lab":[518.06,650,"start"],"f":"ac"},{"t":"r","k":"r","x":1281.22,"y":456.67,"dir":"v","vis":[],"lab":[1303.71,456.67,"start"]},{"t":"v","k":"vr","x":1281.22,"y":456.67,"dir":"v","side":-1,"hi":-1,"vis":[],"elem":"r","lab":[1196.22,456.67,"end"]},{"t":"ind","k":"l","x":1281.22,"y":650,"dir":"v","vis":[],"lab":[1303.71,650,"start"],"f":"ind","cd":1},{"t":"v","k":"vl","x":1281.22,"y":650,"dir":"v","side":-1,"hi":-1,"vis":[],"elem":"l","lab":[1196.22,650,"end"]},{"t":"cap","k":"c","x":1281.22,"y":843.33,"dir":"v","vis":[],"lab":[1309.71,843.33,"start"],"fh":1,"f":"cap","F":74.8},{"t":"v","k":"vc","x":1281.22,"y":843.33,"dir":"v","side":-1,"hi":-1,"vis":[],"elem":"c","lab":[1196.22,843.33,"end"]},{"t":"i","k":"i","x0":461,"y0":626.5,"x1":461,"y1":586.5,"lab":[430,606.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"f":"ln","id":"frmx1","pts":[[533,1024],[1333,1024],[1333,1684],[533,1684]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":733,"Oy":1354,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src","vc","vl","vr"],"bands":"never","pts":[],"net":[["E","src","L0:n1","L0:n3",1,[]],["R","r","L0:n1","L0:n5",1,[]],["R","l","L0:n5","L0:n6",0,[]],["R","c","L0:n6","L0:n3",1,[]]]}
};
function tbU33s2sr(d, p, L){ tbFig_Draw(d, p, L, U33S2K.sr); }
// ---- 33-3 共振周波数 の図（※ textbook/gen/make_section.py が textbook/gen/data/u33_s3.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U33S3K = {
  rg: {"vars":[],"items":[{"t":"w","id":"u33s3rgL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u33s3rgRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u33s3rgw1","pts":[[478,360],[557.25,360]],"vis":[],"dash":0},{"t":"w","id":"u33s3rgw2","pts":[[617.25,360],[731.5,360]],"vis":[],"dash":0},{"t":"w","id":"u33s3rgw3","pts":[[791.5,360],[905.75,360]],"vis":[],"dash":0},{"t":"w","id":"u33s3rgw4","pts":[[965.75,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[770,599.21,null],"f":"ac"},{"t":"r","k":"r","x":587.25,"y":360,"dir":"h","vis":[],"lab":[587.25,313.58,null]},{"t":"ind","k":"l","x":761.5,"y":360,"dir":"h","vis":[],"lab":[761.5,313.58,null],"f":"ind","cd":1},{"t":"cap","k":"c","x":935.75,"y":360,"dir":"h","vis":[],"lab":[895.75,412.42,null],"fh":1,"f":"cap","F":55.9},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"f":"ln","id":"frmx1","pts":[[323,704],[1183,704],[1183,1264],[323,1264]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"xg","t":"F","id":"xgx1","sfx":"x1","X0":443,"W":560,"Y0":1184,"H":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:P","L0:N",1,[]],["R","r","L0:P","L0:n1",1,[]],["R","l","L0:n1","L0:n2",0,[]],["R","c","L0:n2","L0:N",1,[]]]},
  lc: {"vars":[],"items":[{"t":"w","id":"u33s3lcL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u33s3lcRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u33s3lcw1","pts":[[478,360],[615.33,360]],"vis":[],"dash":0},{"t":"w","id":"u33s3lcw2","pts":[[675.33,360],[847.67,360]],"vis":[],"dash":0},{"t":"w","id":"u33s3lcw3","pts":[[907.67,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[770,599.21,null],"f":"ac"},{"t":"ind","k":"l","x":645.33,"y":360,"dir":"h","vis":[],"lab":[645.33,329.03,null],"f":"ind","cd":1},{"t":"cap","k":"c","x":877.67,"y":360,"dir":"h","vis":[],"lab":[877.67,323.03,null],"fh":1,"f":"cap","F":29.3},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","P","N",1,[]],["R","l","P","n1",0,[]],["R","c","n1","N",1,[]]]}
};
function tbU33s3rg(d, p, L){ tbFig_Draw(d, p, L, U33S3K.rg); }
function tbU33s3lc(d, p, L){ tbFig_Draw(d, p, L, U33S3K.lc); }
// ---- 33-4 同相なら共振 の図（※ textbook/gen/make_section.py が textbook/gen/data/u33_s4.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U33S4K = {
  zs: {"vars":[],"items":[{"t":"w","id":"u33s4zsL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u33s4zsRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u33s4zsw1","pts":[[478,360],[557.25,360]],"vis":[],"dash":0},{"t":"w","id":"u33s4zsw2","pts":[[617.25,360],[731.5,360]],"vis":[],"dash":0},{"t":"w","id":"u33s4zsw3","pts":[[791.5,360],[905.75,360]],"vis":[],"dash":0},{"t":"w","id":"u33s4zsw4","pts":[[965.75,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[762,608.85,null],"f":"ac"},{"t":"r","k":"r","x":587.25,"y":360,"dir":"h","vis":[],"lab":[587.25,324.98,null]},{"t":"ind","k":"l","x":761.5,"y":360,"dir":"h","vis":[],"lab":[761.5,324.98,null],"f":"ind","cd":1},{"t":"cap","k":"c","x":935.75,"y":360,"dir":"h","vis":[],"lab":[935.75,318.98,null],"fh":1,"f":"cap","F":36.2},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[444.83,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","P","N",1,[]],["R","r","P","n1",1,[]],["R","l","n1","n2",0,[]],["R","c","n2","N",1,[]]]},
  zn: {"vars":[],"items":[{"t":"w","id":"u33s4znL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u33s4znRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u33s4znw1","pts":[[478,360],[557.25,360]],"vis":[],"dash":0},{"t":"w","id":"u33s4znw2","pts":[[617.25,360],[731.5,360]],"vis":[],"dash":0},{"t":"w","id":"u33s4znw3","pts":[[791.5,360],[905.75,360]],"vis":[],"dash":0},{"t":"w","id":"u33s4znw4","pts":[[965.75,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[762,604.79,null],"f":"ac"},{"t":"r","k":"r","x":587.25,"y":360,"dir":"h","vis":[],"lab":[587.25,329.5,null]},{"t":"ind","k":"l","x":761.5,"y":360,"dir":"h","vis":[],"lab":[761.5,329.5,null],"f":"ind","cd":1},{"t":"cap","k":"c","x":935.75,"y":360,"dir":"h","vis":[],"lab":[935.75,323.5,null],"fh":1,"f":"cap","F":28.4}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","P","N",1,[]],["R","r","P","n1",1,[]],["R","l","n1","n2",0,[]],["R","c","n2","N",1,[]]]},
  zr: {"vars":[],"items":[{"t":"w","id":"u33s4zrL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u33s4zrRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u33s4zrw1","pts":[[478,360],[731.5,360]],"vis":[],"dash":0},{"t":"w","id":"u33s4zrw2","pts":[[791.5,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[762,604.79,null],"f":"ac"},{"t":"r","k":"r","x":761.5,"y":360,"dir":"h","vis":[],"lab":[761.5,329.5,null]}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","P","N",1,[]],["R","r","P","N",1,[]]]},
  lc: {"vars":[],"items":[{"t":"w","id":"u33s4lcL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u33s4lcRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u33s4lcw1","pts":[[478,360],[615.33,360]],"vis":[],"dash":0},{"t":"w","id":"u33s4lcw2","pts":[[675.33,360],[847.67,360]],"vis":[],"dash":0},{"t":"w","id":"u33s4lcw3","pts":[[907.67,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[762,604.04,null],"f":"ac"},{"t":"ind","k":"l","x":645.33,"y":360,"dir":"h","vis":[],"lab":[645.33,330.34,null],"f":"ind","cd":1},{"t":"cap","k":"c","x":877.67,"y":360,"dir":"h","vis":[],"lab":[877.67,324.34,null],"fh":1,"f":"cap","F":27},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445.38,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","P","N",1,[]],["R","l","P","n1",0,[]],["R","c","n1","N",1,[]]]},
  zeq: {"vars":[["a","t",0],["a","t",1]],"items":[{"t":"w","id":"u33s4zeqL","pts":[[478,360],[478,560],[752,560]],"vis":[1],"dash":0},{"t":"w","id":"u33s4zeqRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[1],"dash":0},{"t":"w","id":"u33s4zeqw1","pts":[[478,360],[557.25,360]],"vis":[1],"dash":0},{"t":"w","id":"u33s4zeqw2","pts":[[617.25,360],[731.5,360]],"vis":[1],"dash":0},{"t":"w","id":"u33s4zeqw3","pts":[[791.5,360],[905.75,360]],"vis":[1],"dash":0},{"t":"w","id":"u33s4zeqw4","pts":[[965.75,360],[1045,360]],"vis":[1],"dash":0},{"t":"w","id":"u33s4zeqx1L","pts":[[478,360],[478,560],[752,560]],"vis":[2],"dash":0},{"t":"w","id":"u33s4zeqx1Rw","pts":[[772,560],[1045,560],[1045,360]],"vis":[2],"dash":0},{"t":"w","id":"u33s4zeqx1w1","pts":[[478,360],[731.5,360]],"vis":[2],"dash":0},{"t":"w","id":"u33s4zeqx1w2","pts":[[791.5,360],[1045,360]],"vis":[2],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[1],"side":1,"loop":1,"lab":[762,604.79,null],"f":"ac"},{"t":"r","k":"r","x":587.25,"y":360,"dir":"h","vis":[1],"lab":[587.25,329.5,null]},{"t":"ind","k":"l","x":761.5,"y":360,"dir":"h","vis":[1],"lab":[761.5,329.5,null],"f":"ind","cd":1},{"t":"cap","k":"c","x":935.75,"y":360,"dir":"h","vis":[1],"lab":[935.75,323.5,null],"fh":1,"f":"cap","F":28.4},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[2],"side":1,"loop":1,"lab":[762,604.79,null],"f":"ac","n":"srcx1"},{"t":"r","k":"r","x":761.5,"y":360,"dir":"h","vis":[2],"lab":[761.5,329.5,null],"n":"rx1"}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:P","L0:N",1,[1]],["R","r","L0:P","L0:n1",1,[1]],["R","l","L0:n1","L0:n2",0,[1]],["R","c","L0:n2","L0:N",1,[1]],["E","src","L1:P","L1:N",1,[2]],["R","r","L1:P","L1:N",1,[2]]]}
};
function tbU33s4zs(d, p, L){ tbFig_Draw(d, p, L, U33S4K.zs); }
function tbU33s4zn(d, p, L){ tbFig_Draw(d, p, L, U33S4K.zn); }
function tbU33s4zr(d, p, L){ tbFig_Draw(d, p, L, U33S4K.zr); }
function tbU33s4lc(d, p, L){ tbFig_Draw(d, p, L, U33S4K.lc); }
function tbU33s4zeq(d, p, L){ tbFig_Draw(d, p, L, U33S4K.zeq); }
// ---- 33-5 並列共振 の図（※ textbook/gen/make_section.py が textbook/gen/data/u33_s5.py から作った。手で直さない（データを直して作り直す）。。図の道具＝gen/runtime.js の tbGen_…）
var U33S5K = {
  pv: {"vars":[],"items":[{"t":"w","id":"u33s5pvL","pts":[[478,360],[745.43,360]],"vis":[],"dash":0},{"t":"w","id":"u33s5pvw2","pts":[[478,580],[745.43,580]],"vis":[],"dash":0},{"t":"w","id":"u33s5pvw3","pts":[[745.43,360],[992.08,360]],"vis":[],"dash":0},{"t":"w","id":"u33s5pvw4","pts":[[745.43,580],[992.08,580]],"vis":[],"dash":0},{"t":"w","id":"u33s5pvw5","pts":[[992.08,360],[1269.77,360]],"vis":[],"dash":0},{"t":"w","id":"u33s5pvw6","pts":[[992.08,580],[1269.77,580]],"vis":[],"dash":0},{"t":"w","id":"u33s5pvw7","pts":[[478,360],[478,458]],"vis":[],"dash":0},{"t":"w","id":"u33s5pvw8","pts":[[478,482],[478,580]],"vis":[],"dash":0},{"t":"w","id":"u33s5pvw9","pts":[[745.43,360],[745.43,440]],"vis":[],"dash":0},{"t":"w","id":"u33s5pvw10","pts":[[745.43,500],[745.43,580]],"vis":[],"dash":0},{"t":"w","id":"u33s5pvw11","pts":[[992.08,360],[992.08,440]],"vis":[],"dash":0},{"t":"w","id":"u33s5pvw12","pts":[[992.08,500],[992.08,580]],"vis":[],"dash":0},{"t":"w","id":"u33s5pvw13","pts":[[1269.77,360],[1269.77,440]],"vis":[],"dash":0},{"t":"w","id":"u33s5pvw14","pts":[[1269.77,500],[1269.77,580]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[],"side":-1,"lab":[516.73,470,"start"],"f":"ac"},{"t":"r","k":"r","x":745.43,"y":470,"dir":"v","vis":[],"lab":[766.77,470,"start"]},{"t":"ind","k":"l","x":992.08,"y":470,"dir":"v","vis":[],"lab":[1013.42,478,"start"],"f":"ind","cd":1},{"t":"cap","k":"c","x":1269.77,"y":470,"dir":"v","vis":[],"lab":[1248.43,414,"end"],"fh":1,"f":"cap","F":55.7},{"t":"d","id":"u33s5pvj4","x":745.43,"y":360,"vis":[]},{"t":"d","id":"u33s5pvj7","x":745.43,"y":580,"vis":[]},{"t":"d","id":"u33s5pvj8","x":992.08,"y":360,"vis":[]},{"t":"d","id":"u33s5pvj11","x":992.08,"y":580,"vis":[]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[443.66,426.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"ir","x0":728.43,"y0":397.5,"x1":728.43,"y1":437.5,"lab":[711.08,417.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1},{"t":"i","k":"il","x0":1009.08,"y0":397.5,"x1":1009.08,"y1":437.5,"lab":[1026.42,417.5,"start"],"vis":[],"ax":"v","sd":1,"io":1},{"t":"i","k":"ic","x0":1286.77,"y0":397.5,"x1":1286.77,"y1":437.5,"lab":[1304.12,417.5,"start"],"vis":[],"ax":"v","sd":1,"io":1},{"f":"ln","id":"frmx1","pts":[[490,672],[1290,672],[1290,1332],[490,1332]],"close":1,"noobs":1,"need":"__none__","vis":[],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":690,"Oy":1002,"S":400,"vis":[],"df":{}}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:n1","L0:n5",1,[]],["R","r","L0:n1","L0:n5",1,[]],["R","l","L0:n1","L0:n5",0,[]],["R","c","L0:n1","L0:n5",1,[]]]},
  pr: {"vars":[],"items":[{"t":"w","id":"u33s5prL","pts":[[478,360],[478,560],[752,560]],"vis":[],"dash":0},{"t":"w","id":"u33s5prRw","pts":[[772,560],[1045,560],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u33s5prw1","pts":[[478,360],[731.5,360]],"vis":[],"dash":0},{"t":"w","id":"u33s5prw2","pts":[[791.5,360],[1045,360]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[],"side":1,"loop":1,"lab":[762,605.9,null],"f":"ac"},{"t":"r","k":"r","x":761.5,"y":360,"dir":"h","vis":[],"lab":[761.5,391.73,null]},{"t":"i","k":"ir","x0":684,"y0":343,"x1":724,"y1":343,"lab":[704,312.17,null],"vis":[],"ax":"h","iside":"up","io":1},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445.17,480,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","P","N",1,[]],["R","r","P","N",1,[]]]},
  lcp: {"vars":[],"items":[{"t":"w","id":"u33s5lcpL","pts":[[478,360],[761.5,360]],"vis":[],"dash":0},{"t":"w","id":"u33s5lcpw2","pts":[[478,580],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u33s5lcpw3","pts":[[761.5,360],[1045,360]],"vis":[],"dash":0},{"t":"w","id":"u33s5lcpw4","pts":[[761.5,580],[1045,580]],"vis":[],"dash":0},{"t":"w","id":"u33s5lcpw5","pts":[[478,360],[478,458]],"vis":[],"dash":0},{"t":"w","id":"u33s5lcpw6","pts":[[478,482],[478,580]],"vis":[],"dash":0},{"t":"w","id":"u33s5lcpw7","pts":[[761.5,360],[761.5,440]],"vis":[],"dash":0},{"t":"w","id":"u33s5lcpw8","pts":[[761.5,500],[761.5,580]],"vis":[],"dash":0},{"t":"w","id":"u33s5lcpw9","pts":[[1045,360],[1045,440]],"vis":[],"dash":0},{"t":"w","id":"u33s5lcpw10","pts":[[1045,500],[1045,580]],"vis":[],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[],"side":-1,"lab":[515.62,470,"start"],"f":"ac"},{"t":"ind","k":"l","x":761.5,"y":470,"dir":"v","vis":[],"lab":[781.12,470,"start"],"f":"ind","cd":1},{"t":"cap","k":"c","x":1045,"y":470,"dir":"v","vis":[],"lab":[1025.38,430,"end"],"fh":1,"f":"cap","F":27},{"t":"d","id":"u33s5lcpj4","x":761.5,"y":360,"vis":[]},{"t":"d","id":"u33s5lcpj7","x":761.5,"y":580,"vis":[]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[445.38,426.5,"end"],"vis":[],"ax":"v","sd":-1,"io":1}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","n1","n4",1,[]],["R","l","n1","n4",0,[]],["R","c","n1","n4",1,[]]]},
  peq: {"vars":[["a","t",0],["a","t",1]],"items":[{"t":"w","id":"u33s5peqL","pts":[[478,360],[745.43,360]],"vis":[1],"dash":0},{"t":"w","id":"u33s5peqw2","pts":[[478,580],[745.43,580]],"vis":[1],"dash":0},{"t":"w","id":"u33s5peqw3","pts":[[745.43,360],[992.08,360]],"vis":[1],"dash":0},{"t":"w","id":"u33s5peqw4","pts":[[745.43,580],[992.08,580]],"vis":[1],"dash":0},{"t":"w","id":"u33s5peqw5","pts":[[992.08,360],[1269.77,360]],"vis":[1],"dash":0},{"t":"w","id":"u33s5peqw6","pts":[[992.08,580],[1269.77,580]],"vis":[1],"dash":0},{"t":"w","id":"u33s5peqw7","pts":[[478,360],[478,458]],"vis":[1],"dash":0},{"t":"w","id":"u33s5peqw8","pts":[[478,482],[478,580]],"vis":[1],"dash":0},{"t":"w","id":"u33s5peqw9","pts":[[745.43,360],[745.43,440]],"vis":[1],"dash":0},{"t":"w","id":"u33s5peqw10","pts":[[745.43,500],[745.43,580]],"vis":[1],"dash":0},{"t":"w","id":"u33s5peqw11","pts":[[992.08,360],[992.08,440]],"vis":[1],"dash":0},{"t":"w","id":"u33s5peqw12","pts":[[992.08,500],[992.08,580]],"vis":[1],"dash":0},{"t":"w","id":"u33s5peqw13","pts":[[1269.77,360],[1269.77,440]],"vis":[1],"dash":0},{"t":"w","id":"u33s5peqw14","pts":[[1269.77,500],[1269.77,580]],"vis":[1],"dash":0},{"t":"w","id":"u33s5peqx1L","pts":[[478,360],[478,560],[752,560]],"vis":[2],"dash":0},{"t":"w","id":"u33s5peqx1Rw","pts":[[772,560],[1045,560],[1045,360]],"vis":[2],"dash":0},{"t":"w","id":"u33s5peqx1w1","pts":[[478,360],[731.5,360]],"vis":[2],"dash":0},{"t":"w","id":"u33s5peqx1w2","pts":[[791.5,360],[1045,360]],"vis":[2],"dash":0},{"t":"ac","k":"src","dir":"v","xp":478,"yp":458,"xm":478,"ym":482,"vis":[1],"side":-1,"lab":[516.73,470,"start"],"f":"ac"},{"t":"r","k":"r","x":745.43,"y":470,"dir":"v","vis":[1],"lab":[766.77,470,"start"]},{"t":"ind","k":"l","x":992.08,"y":470,"dir":"v","vis":[1],"lab":[1013.42,478,"start"],"f":"ind","cd":1},{"t":"cap","k":"c","x":1269.77,"y":470,"dir":"v","vis":[1],"lab":[1248.43,414,"end"],"fh":1,"f":"cap","F":55.7},{"t":"d","id":"u33s5peqj4","x":745.43,"y":360,"vis":[1]},{"t":"d","id":"u33s5peqj7","x":745.43,"y":580,"vis":[1]},{"t":"d","id":"u33s5peqj8","x":992.08,"y":360,"vis":[1]},{"t":"d","id":"u33s5peqj11","x":992.08,"y":580,"vis":[1]},{"t":"i","k":"i","x0":461,"y0":446.5,"x1":461,"y1":406.5,"lab":[443.66,426.5,"end"],"vis":[1],"ax":"v","sd":-1,"io":1},{"t":"i","k":"ir","x0":728.43,"y0":397.5,"x1":728.43,"y1":437.5,"lab":[711.08,417.5,"end"],"vis":[1],"ax":"v","sd":-1,"io":1},{"t":"i","k":"il","x0":1009.08,"y0":397.5,"x1":1009.08,"y1":437.5,"lab":[1026.42,417.5,"start"],"vis":[1],"ax":"v","sd":1,"io":1},{"t":"i","k":"ic","x0":1286.77,"y0":397.5,"x1":1286.77,"y1":437.5,"lab":[1304.12,417.5,"start"],"vis":[1],"ax":"v","sd":1,"io":1},{"f":"ln","id":"frmx1","pts":[[490,672],[1290,672],[1290,1332],[490,1332]],"close":1,"noobs":1,"need":"__none__","vis":[1],"t":"F"},{"f":"phasor","t":"F","id":"phx1","sfx":"x1","Ox":690,"Oy":1002,"S":400,"vis":[1],"df":{}},{"t":"ac","k":"src","dir":"h","xp":752,"yp":560,"xm":772,"ym":560,"vis":[2],"side":1,"loop":1,"lab":[762,605.9,null],"f":"ac","n":"srcx1"},{"t":"r","k":"r","x":761.5,"y":360,"dir":"h","vis":[2],"lab":[761.5,409.38,null],"n":"rx1"},{"t":"i","k":"ir","x0":684,"y0":343,"x1":724,"y1":343,"lab":[704,294.52,null],"vis":[2],"ax":"h","iside":"up","io":1,"n":"irx1"},{"t":"i","k":"i","x0":461,"y0":500,"x1":461,"y1":460,"lab":[445,480,"end"],"vis":[2],"ax":"v","sd":-1,"io":1,"n":"ix1"}],"flows":[],"base":110,"von":["src"],"bands":"never","pts":[],"net":[["E","src","L0:L0:n1","L0:L0:n5",1,[1]],["R","r","L0:L0:n1","L0:L0:n5",1,[1]],["R","l","L0:L0:n1","L0:L0:n5",0,[1]],["R","c","L0:L0:n1","L0:L0:n5",1,[1]],["E","src","L1:P","L1:N",1,[2]],["R","r","L1:P","L1:N",1,[2]]]}
};
function tbU33s5pv(d, p, L){ tbFig_Draw(d, p, L, U33S5K.pv); }
function tbU33s5pr(d, p, L){ tbFig_Draw(d, p, L, U33S5K.pr); }
function tbU33s5lcp(d, p, L){ tbFig_Draw(d, p, L, U33S5K.lcp); }
function tbU33s5peq(d, p, L){ tbFig_Draw(d, p, L, U33S5K.peq); }
var KINDS = {u33s1pv: tbU33s1pv, u33s2sr: tbU33s2sr, u33s3rg: tbU33s3rg, u33s3lc: tbU33s3lc, u33s4zs: tbU33s4zs, u33s4zn: tbU33s4zn, u33s4zr: tbU33s4zr, u33s4lc: tbU33s4lc, u33s4zeq: tbU33s4zeq, u33s5pv: tbU33s5pv, u33s5pr: tbU33s5pr, u33s5lcp: tbU33s5lcp, u33s5peq: tbU33s5peq};
// 電流の点の通り道（＋極から出る向き）。点の間隔＝base / I（I＝その道の電流の比）
var FLOWK = {
  // 33-1 の図は電流が流れないので載せない,
  // 33-2 の図は電流が流れないので載せない,
  // 33-3 の図は電流が流れないので載せない,
  // 33-4 の図は電流が流れないので載せない,
  // 33-5 の図は電流が流れないので載せない
};

// 33-1 リアクタンスを比べる の練習（※ textbook/gen/make_section.py が textbook/gen/data/u33_s1.py から作った。手で直さない（データを直して作り直す）。）
function tbU33s1_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU33s1_ratio(a){ var g = a.reduce(function(x, y){ return tbU33s1_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU33s1_par(a, b){ return a * b / (a + b); }
function tbU33s1_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU33s1_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU33s1_Qcmp(r){
  var gcd = tbU33s1_gcd, ratio = tbU33s1_ratio, par = tbU33s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var IL = pick(r, [2,3,4,5,6,8,10,12,15,20]);
    var IC = pick(r, [2,3,4,5,6,8,10,12,15,20]);
    var sg = (IC > IL ? '>' : '<');
    var og = (IC > IL ? '<' : '>');
    var okv = (IC > IL ? 'gt' : 'lt');
    var ngv = (IC > IL ? 'lt' : 'gt');
    var big = (IC > IL ? 'コンデンサ' : 'コイル');
    if (!(IL != IC)) continue;
    var _c = choices(r, [{t: "$X_L " + String(sg) + " X_C$", v: String(okv)}, {t: "$X_L " + String(og) + " X_C$", v: String(ngv), why: "電流が大きい方が、リアクタンスは小さい"}, {t: "$X_L = X_C$", v: "eq", why: "電流が違うので、リアクタンスも違う"}, {t: "電圧が分からないので比べられない", v: "na", why: "並列なので、どちらにも同じ電圧がかかる。電流で比べられる"}]);
    return {form: "u33s1cmp", text: "図のように、抵抗・コイル・コンデンサを並列につなぎ、交流電源につないだ。コイルに $" + fmt(IL) + "\\,\\mathrm{A}$、コンデンサに $" + fmt(IC) + "\\,\\mathrm{A}$ の電流が流れた。誘導性リアクタンス $X_L$ と容量性リアクタンス $X_C$ の関係はどれか。", fig: {kind: "u33s1pv", L: tbU33s1_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","ir":"{I}_R","il":"{I}_L","ic":"{I}_C"}, [["il", "{I}_L=" + qf(IL, "A")], ["ic", "{I}_C=" + qf(IC, "A")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["同じ電圧なので、電流が大きい" + String(big) + "の方が、リアクタンスは小さい", "$X_L " + String(sg) + " X_C$"], chk: {form: "u33s1cmp", p: {IL: IL, IC: IC}}};
  }
  throw new Error("u33s1cmp：条件に合う数字が見つからない");
}
function tbU33s1_Qx(r){
  var gcd = tbU33s1_gcd, ratio = tbU33s1_ratio, par = tbU33s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [12,24,30,48,60,100,120]);
    var IL = pick(r, [2,3,4,5,6,8,10,12,15,20]);
    var IC = pick(r, [2,3,4,5,6,8,10,12,15,20]);
    var k = pick(r, [1,2]);
    var Ik = (k == 1 ? IL : IC);
    var nm = (k == 1 ? '誘導性リアクタンス $X_L$' : '容量性リアクタンス $X_C$');
    var sb = (k == 1 ? 'L' : 'C');
    var Io = (k == 1 ? IC : IL);
    if (!(IL != IC && Number.isInteger(V / IL) && Number.isInteger(V / IC))) continue;
    var ok = (V / Ik);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU33s1_three(ok, [{x: (V / Io), why: "もう一方の電流で割った"}, {x: (V * Ik), why: "電流をかけた。電圧を電流で割る"}, {x: (Ik / V), why: "割る順が逆"}, {x: (V / (IL + IC)), why: "2つの電流を足して割った"}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    return {form: "u33s1x", text: "図のように、抵抗・コイル・コンデンサを並列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。コイルに $" + fmt(IL) + "\\,\\mathrm{A}$、コンデンサに $" + fmt(IC) + "\\,\\mathrm{A}$ の電流が流れた。" + String(nm) + " は何 Ω か。", fig: {kind: "u33s1pv", L: tbU33s1_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","ir":"{I}_R","il":"{I}_L","ic":"{I}_C"}, [["src", "{V}=" + qf(V, "V")], ["il", "{I}_L=" + qf(IL, "A")], ["ic", "{I}_C=" + qf(IC, "A")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["並列なので、どの道にも $" + fmt(V) + "\\,\\mathrm{V}$ がかかる", "$X_" + String(sb) + " = \\dfrac{V}{I_" + String(sb) + "} = \\dfrac{" + fmt(V) + "}{" + fmt(Ik) + "} = " + qv(ok, "O") + "$"], chk: {form: "u33s1x", p: {V: V, IL: IL, IC: IC, k: k}}};
  }
  throw new Error("u33s1x：条件に合う数字が見つからない");
}
function tbU33s1_Qw(r){
  var gcd = tbU33s1_gcd, ratio = tbU33s1_ratio, par = tbU33s1_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var IL = pick(r, [2,3,4,5,6,8,10,12,15,20]);
    var IC = pick(r, [2,3,4,5,6,8,10,12,15,20]);
    var s1 = (IC > IL ? '<' : '>');
    var s2 = (IC > IL ? '>' : '<');
    var okv = (IC > IL ? 'cl' : 'cg');
    var ngv = (IC > IL ? 'cg' : 'cl');
    var big = (IC > IL ? 'コンデンサ' : 'コイル');
    if (!(IL != IC)) continue;
    var _c = choices(r, [{t: "$\\dfrac{1}{\\omega C} " + String(s1) + " \\omega L$", v: String(okv)}, {t: "$\\dfrac{1}{\\omega C} " + String(s2) + " \\omega L$", v: String(ngv), why: "電流が大きい方が、リアクタンスは小さい"}, {t: "$\\omega C " + String(s1) + " \\omega L$", v: "wc", why: "$X_C$ は $\\dfrac{1}{\\omega C}$"}, {t: "$\\dfrac{1}{\\omega C} = \\omega L$", v: "eq", why: "電流が違うので、リアクタンスも違う"}]);
    return {form: "u33s1w", text: "図のように、抵抗・コイル・コンデンサを並列につなぎ、交流電源につないだ。コイルに $" + fmt(IL) + "\\,\\mathrm{A}$、コンデンサに $" + fmt(IC) + "\\,\\mathrm{A}$ の電流が流れた。電源の角周波数を $\\omega$、コイルのインダクタンスを $L$、コンデンサの静電容量を $C$ とする。正しい式はどれか。", fig: {kind: "u33s1pv", L: tbU33s1_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","ir":"{I}_R","il":"{I}_L","ic":"{I}_C"}, [["il", "{I}_L=" + qf(IL, "A")], ["ic", "{I}_C=" + qf(IC, "A")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["同じ電圧なので、電流が大きい" + String(big) + "の方が、リアクタンスは小さい", "$X_C " + String(s1) + " X_L$ より $\\dfrac{1}{\\omega C} " + String(s1) + " \\omega L$"], chk: {form: "u33s1w", p: {IL: IL, IC: IC}}};
  }
  throw new Error("u33s1w：条件に合う数字が見つからない");
}
// 33-2 直列共振 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u33_s2.py から作った。手で直さない（データを直して作り直す）。）
function tbU33s2_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU33s2_ratio(a){ var g = a.reduce(function(x, y){ return tbU33s2_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU33s2_par(a, b){ return a * b / (a + b); }
function tbU33s2_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU33s2_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU33s2_Qi(r){
  var gcd = tbU33s2_gcd, ratio = tbU33s2_ratio, par = tbU33s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [2,3,4,5,6,8,10,12,15,20,25]);
    var X = pick(r, [5,6,8,10,12,15,20,25,30,40,50]);
    var n = pick(r, [1,2,3,4,5,6,8,10]);
    var V = (n * R);
    if (!(V <= 200 && R != X)) continue;
    var ok = (V / R);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU33s2_three(ok, [{x: (V / (R + 2 * X)), why: "全部を数字のまま足した。$X_L$ と $X_C$ は打ち消し合う"}, {x: (V / Math.sqrt(R * R + X * X)), why: "コンデンサを入れずに計算した。$X_L$ と $X_C$ は打ち消し合う"}, {x: (V / X), why: "リアクタンスで割った"}, {x: (R / V), why: "割る順が逆"}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    return {form: "u33s2i", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗、誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイル、容量性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコンデンサを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。流れる電流の大きさは何 A か。", fig: {kind: "u33s2sr", L: tbU33s2_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","vr":"{V}_R","vl":"{V}_L","vc":"{V}_C"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")], ["c", "{X}_C=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$X_L = X_C$ なので打ち消し合い、$Z = R = " + fmt(R) + "\\,\\Omega$", "$I = \\dfrac{" + fmt(V) + "}{" + fmt(R) + "} = " + qv(ok, "A") + "$"], chk: {form: "u33s2i", p: {R: R, X: X, n: n}}};
  }
  throw new Error("u33s2i：条件に合う数字が見つからない");
}
function tbU33s2_Qvl(r){
  var gcd = tbU33s2_gcd, ratio = tbU33s2_ratio, par = tbU33s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [2,3,4,5,6,8,10,12,15,20,25]);
    var X = pick(r, [5,6,8,10,12,15,20,25,30,40,50]);
    var n = pick(r, [1,2,3,4,5]);
    var k = pick(r, [1,2]);
    var V = (n * R);
    var nm = (k == 1 ? 'コイル' : 'コンデンサ');
    var sb = (k == 1 ? 'L' : 'C');
    if (!(V <= 200 && R != X)) continue;
    var ok = (n * X);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU33s2_three(ok, [{x: (V), why: "電源の電圧がそのままかかると考えた"}, {x: (V / 2), why: "コイルとコンデンサで半分ずつ分けた"}, {x: (V * X / (R + 2 * X)), why: "全部を数字のまま足して電流を出した"}, {x: (n * R), why: "抵抗の電圧を答えた"}]);
    if (!_w) continue;
    var _c = num(r, null, "V", ok, _w);
    return {form: "u33s2vl", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗、誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイル、容量性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコンデンサを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。" + String(nm) + "にかかる電圧の大きさは何 V か。", fig: {kind: "u33s2sr", L: tbU33s2_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","vr":"{V}_R","vl":"{V}_L","vc":"{V}_C"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")], ["c", "{X}_C=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["直列共振なので $Z = R$、$I = \\dfrac{" + fmt(V) + "}{" + fmt(R) + "} = " + fmt(n) + "\\,\\mathrm{A}$", "$V_" + String(sb) + " = IX_" + String(sb) + " = " + fmt(n) + " \\times " + fmt(X) + " = " + qv(ok, "V") + "$"], chk: {form: "u33s2vl", p: {R: R, X: X, n: n, k: k}}};
  }
  throw new Error("u33s2vl：条件に合う数字が見つからない");
}
function tbU33s2_Qsum(r){
  var gcd = tbU33s2_gcd, ratio = tbU33s2_ratio, par = tbU33s2_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var I = pick(r, [1,2,3,4,5]);
    var X = pick(r, [5,6,8,10,12,15,20,25,30,40,50]);
    var R = pick(r, [2,3,4,5,6,8,10,12,15,20,25]);
    var a = (I * X);
    var b = (2 * I * X);
    if (!(R != X)) continue;
    var _c = choices(r, [{t: "$0\\,\\mathrm{V}$", v: "0"}, {t: "$" + fmt(b) + "\\,\\mathrm{V}$", v: fmt(b), why: "数字のまま足した。上向きと下向きなので打ち消し合う"}, {t: "$" + fmt(a) + "\\,\\mathrm{V}$", v: fmt(a), why: "片方だけを答えた。2つは打ち消し合う"}, {t: "$" + fmt(a) + "\\sqrt{2}\\,\\mathrm{V}$", v: "s2", why: "直角ではない。同じ直線の上で逆向き"}]);
    return {form: "u33s2sum", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗、誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイル、容量性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコンデンサを直列につなぐと、$" + fmt(I) + "\\,\\mathrm{A}$ の電流が流れた。コイルの電圧とコンデンサの電圧のベクトルの和の大きさはどれか。", fig: {kind: "u33s2sr", L: tbU33s2_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","vr":"{V}_R","vl":"{V}_L","vc":"{V}_C"}, [["i", "{I}=" + qf(I, "A")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")], ["c", "{X}_C=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$V_L = V_C = " + fmt(I) + " \\times " + fmt(X) + " = " + fmt(a) + "\\,\\mathrm{V}$ で、上向きと下向き", "和は $0\\,\\mathrm{V}$（直列共振）"], chk: {form: "u33s2sum", p: {I: I, X: X}}};
  }
  throw new Error("u33s2sum：条件に合う数字が見つからない");
}
// 33-3 共振周波数 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u33_s3.py から作った。手で直さない（データを直して作り直す）。）
function tbU33s3_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU33s3_ratio(a){ var g = a.reduce(function(x, y){ return tbU33s3_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU33s3_par(a, b){ return a * b / (a + b); }
function tbU33s3_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU33s3_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU33s3_Qw(r){
  var gcd = tbU33s3_gcd, ratio = tbU33s3_ratio, par = tbU33s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [1,2,4,5,8,10,16,20,25,40,50]);
    var b = pick(r, [0.1,0.2,0.4,0.5,0.8,1,1.6,2,2.5,4,5,8,10]);
    var q = (Math.round(10 * a * b * 1000) / 1000);
    var m = (Math.sqrt(Math.round(10 * a * b * 1000) / 1000));
    var mm = (Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000)));
    var w = (100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000)));
    var e = (Math.floor(Math.log10(100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000))) + 1e-9));
    var mt = (Math.round(100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000)) / Math.pow(10, Math.floor(Math.log10(100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000))) + 1e-9)) * 1000) / 1000);
    var ab = (Math.round(a * b * 1000) / 1000);
    if (!(Math.abs(m - mm) < 1e-9 && nice(w / Math.pow(10, e)) && mt != mm)) continue;
    var _c = choices(r, [{t: "$" + fmt(mt) + " \\times 10^{" + fmt(e) + "}$", v: fmt(w)}, {t: "$" + fmt(mm) + " \\times 10^{-5}$", v: "inv", why: "$\\sqrt{LC}$ のまま。逆数をとる"}, {t: "$\\dfrac{" + fmt(mt) + " \\times 10^{" + fmt(e) + "}}{2\\pi}$", v: "f", why: "これは共振周波数 $f_0$。$\\omega_0$ は $2\\pi$ で割らない"}, {t: "$" + fmt(mt) + " \\times 10^{" + fmt(e + 1) + "}$", v: fmt(w * 10), why: "10 の指数を間違えた。$\\sqrt{\\;\\;}$ の中の指数は偶数にしてから半分にする"}]);
    return {form: "u33s3w", text: "図のように、インダクタンス $" + fmt(a) + "\\,\\mathrm{mH}$ のコイルと静電容量 $" + fmt(b) + "\\,\\mu\\mathrm{F}$ のコンデンサを直列につなぎ、交流電源につないだ。共振角周波数 $\\omega_0$［rad/s］はどれか。", fig: {kind: "u33s3lc", L: tbU33s3_fig({"src":"{V}","l":"{L}","c":"{C}"}, [["l", "{L}=" + fmt(a) + " mH"], ["c", "{C}=" + fmt(b) + " μF"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$LC = " + fmt(a) + " \\times 10^{-3} \\times " + fmt(b) + " \\times 10^{-6} = " + fmt(ab) + " \\times 10^{-9} = " + fmt(q) + " \\times 10^{-10}$", "$\\sqrt{LC} = " + fmt(mm) + " \\times 10^{-5}$", "$\\omega_0 = \\dfrac{1}{" + fmt(mm) + " \\times 10^{-5}} = " + fmt(mt) + " \\times 10^{" + fmt(e) + "}\\,\\mathrm{rad/s}$"], chk: {form: "u33s3w", p: {a: a, b: b}}};
  }
  throw new Error("u33s3w：条件に合う数字が見つからない");
}
function tbU33s3_Qf(r){
  var gcd = tbU33s3_gcd, ratio = tbU33s3_ratio, par = tbU33s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [1,2,4,5,8,10,16,20,25,40,50]);
    var b = pick(r, [0.1,0.2,0.4,0.5,0.8,1,1.6,2,2.5,4,5,8,10]);
    var q = (Math.round(10 * a * b * 1000) / 1000);
    var m = (Math.sqrt(Math.round(10 * a * b * 1000) / 1000));
    var mm = (Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000)));
    var w = (100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000)));
    var e = (Math.floor(Math.log10(100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000))) + 1e-9));
    var mt = (Math.round(100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000)) / Math.pow(10, Math.floor(Math.log10(100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000))) + 1e-9)) * 1000) / 1000);
    var ab = (Math.round(a * b * 1000) / 1000);
    var h = (100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000)) / 2);
    if (!(Math.abs(m - mm) < 1e-9 && nice(w / Math.pow(10, e)) && mt != mm)) continue;
    var _c = choices(r, [{t: "$\\dfrac{" + fmt(mt) + " \\times 10^{" + fmt(e) + "}}{2\\pi}$", v: fmt(h) + ",-1"}, {t: "$" + fmt(mt) + " \\times 10^{" + fmt(e) + "}$", v: fmt(w) + ",0", why: "これは $\\omega_0$。$f_0$ は $2\\pi$ で割る"}, {t: "$2\\pi \\times " + fmt(mt) + " \\times 10^{" + fmt(e) + "}$", v: fmt(2 * w) + ",1", why: "$2\\pi$ をかけた。$\\omega = 2\\pi f$ なので割る"}, {t: "$\\dfrac{" + fmt(mm) + " \\times 10^{-5}}{2\\pi}$", v: "inv", why: "$\\sqrt{LC}$ のまま。逆数をとる"}]);
    return {form: "u33s3f", text: "図のように、インダクタンス $" + fmt(a) + "\\,\\mathrm{mH}$ のコイルと静電容量 $" + fmt(b) + "\\,\\mu\\mathrm{F}$ のコンデンサを直列につなぎ、交流電源につないだ。共振周波数 $f_0$［Hz］はどれか。", fig: {kind: "u33s3lc", L: tbU33s3_fig({"src":"{V}","l":"{L}","c":"{C}"}, [["l", "{L}=" + fmt(a) + " mH"], ["c", "{C}=" + fmt(b) + " μF"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$\\omega_0 = \\dfrac{1}{\\sqrt{LC}} = \\dfrac{1}{" + fmt(mm) + " \\times 10^{-5}} = " + fmt(mt) + " \\times 10^{" + fmt(e) + "}\\,\\mathrm{rad/s}$", "$f_0 = \\dfrac{\\omega_0}{2\\pi} = \\dfrac{" + fmt(mt) + " \\times 10^{" + fmt(e) + "}}{2\\pi}\\,\\mathrm{Hz}$"], chk: {form: "u33s3f", p: {a: a, b: b}}};
  }
  throw new Error("u33s3f：条件に合う数字が見つからない");
}
function tbU33s3_Qxc(r){
  var gcd = tbU33s3_gcd, ratio = tbU33s3_ratio, par = tbU33s3_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [1,2,4,5,8,10,16,20,25,40,50]);
    var w = pick(r, [100,200,400,500,1000,2000,4000,5000,10000]);
    var X = (w * a / 1000);
    if (!(Number.isInteger(X) && X >= 2 && X <= 500)) continue;
    var ok = (X);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU33s3_three(ok, [{x: (w * a), why: "ミリを直していない。$10^{-3}$ をかける"}, {x: (2 * X), why: "$X_L$ と $X_C$ を足した"}, {x: (w), why: "$\\omega$ のまま。$L$ をかける"}, {x: (X / 2), why: "半分に分けた。共振の時は $X_C = X_L$"}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    return {form: "u33s3xc", text: "インダクタンス $" + fmt(a) + "\\,\\mathrm{mH}$ のコイルとコンデンサを直列につないだ回路が、角周波数 $\\omega = " + fmt(w) + "\\,\\mathrm{rad/s}$ で共振している。コンデンサの容量性リアクタンス $X_C$ は何 Ω か。", fig: {kind: "u33s3lc", L: tbU33s3_fig({"src":"{V}","l":"{L}","c":"{C}"}, [["l", "{L}=" + fmt(a) + " mH"], ["c", "{C}"]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["共振の時は $X_C = X_L = \\omega L$", "$X_C = " + fmt(w) + " \\times " + fmt(a) + " \\times 10^{-3} = " + qv(ok, "O") + "$"], chk: {form: "u33s3xc", p: {a: a, w: w}}};
  }
  throw new Error("u33s3xc：条件に合う数字が見つからない");
}
// 33-4 同相なら共振 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u33_s4.py から作った。手で直さない（データを直して作り直す）。）
function tbU33s4_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU33s4_ratio(a){ var g = a.reduce(function(x, y){ return tbU33s4_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU33s4_par(a, b){ return a * b / (a + b); }
function tbU33s4_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU33s4_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU33s4_Qi(r){
  var gcd = tbU33s4_gcd, ratio = tbU33s4_ratio, par = tbU33s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [2,3,4,5,6,8,10,12,15,20,25]);
    var X = pick(r, [3,4,5,6,8,9,10,12,15,16,20,24,30,40]);
    var n = pick(r, [1,2,3,4,5,6,8,10]);
    var V = (n * R);
    if (!(V <= 200 && R != X)) continue;
    var ok = (V / R);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU33s4_three(ok, [{x: (V / Math.sqrt(R * R + X * X)), why: "コンデンサを入れずに計算した。同相なら $X_C = X_L$ で打ち消し合う"}, {x: (V / (R + 2 * X)), why: "全部を数字のまま足した。$X_L$ と $X_C$ は打ち消し合う"}, {x: (V / X), why: "コイルのリアクタンスで割った"}, {x: (V / (R + X)), why: "抵抗とコイルを数字のまま足した"}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    return {form: "u33s4i", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗、誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイル、コンデンサを直列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだところ、電流と電圧が同相になった。流れる電流の大きさは何 A か。", fig: {kind: "u33s4zs", L: tbU33s4_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["同相なので共振。$X_C = X_L$ で打ち消し合い、$Z = R = " + fmt(R) + "\\,\\Omega$", "$I = \\dfrac{" + fmt(V) + "}{" + fmt(R) + "} = " + qv(ok, "A") + "$"], chk: {form: "u33s4i", p: {R: R, X: X, n: n}}};
  }
  throw new Error("u33s4i：条件に合う数字が見つからない");
}
function tbU33s4_Qxc(r){
  var gcd = tbU33s4_gcd, ratio = tbU33s4_ratio, par = tbU33s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var R = pick(r, [2,3,4,5,6,8,10,12,15,20,25]);
    var X = pick(r, [3,4,5,6,8,9,10,12,15,16,20,24,30,40]);
    var k = pick(r, [1,2]);
    var nm = (k == 1 ? 'コイル' : 'コンデンサ');
    var given = (k == 1 ? '容量性リアクタンス' : '誘導性リアクタンス');
    var ask = (k == 1 ? '誘導性リアクタンス $X_L$' : '容量性リアクタンス $X_C$');
    var sb = (k == 1 ? 'L' : 'C');
    var ot = (k == 1 ? 'コンデンサ' : 'コイル');
    var fl = (k == 1 ? '{X}_L' : '{X}_L=' + X + ' Ω');
    var fc = (k == 1 ? '{X}_C=' + X + ' Ω' : '{X}_C');
    if (!(R != X)) continue;
    var ok = (X);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU33s4_three(ok, [{x: (R), why: "抵抗と等しいと考えた"}, {x: (2 * X), why: "2倍にした。同相なら等しい"}, {x: (Math.sqrt(R * R + X * X)), why: "抵抗と三平方の定理で合わせた"}, {x: (X / 2), why: "半分にした。同相なら等しい"}]);
    if (!_w) continue;
    var _c = num(r, null, "O", ok, _w);
    return {form: "u33s4xc", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗、コイル、コンデンサを直列につなぎ、交流電源につないだ。" + String(ot) + "の" + String(given) + "は $" + fmt(X) + "\\,\\Omega$ である。電流と電圧が同相になった時、" + String(nm) + "の" + String(ask) + " は何 Ω か。", fig: {kind: "u33s4zs", L: tbU33s4_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}"}, [["r", "{R}=" + qf(R, "O")], ["l", String(fl)], ["c", String(fc)]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["同相なら共振していて、$X_L = X_C$", "$X_" + String(sb) + " = " + qv(ok, "O") + "$"], chk: {form: "u33s4xc", p: {R: R, X: X}}};
  }
  throw new Error("u33s4xc：条件に合う数字が見つからない");
}
function tbU33s4_Qw(r){
  var gcd = tbU33s4_gcd, ratio = tbU33s4_ratio, par = tbU33s4_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [1,2,4,5,8,10,16,20,25,40,50]);
    var b = pick(r, [0.1,0.2,0.4,0.5,0.8,1,1.6,2,2.5,4,5,8,10]);
    var q = (Math.round(10 * a * b * 1000) / 1000);
    var m = (Math.sqrt(Math.round(10 * a * b * 1000) / 1000));
    var mm = (Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000)));
    var w = (100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000)));
    var e = (Math.floor(Math.log10(100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000))) + 1e-9));
    var mt = (Math.round(100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000)) / Math.pow(10, Math.floor(Math.log10(100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000))) + 1e-9)) * 1000) / 1000);
    var ab = (Math.round(a * b * 1000) / 1000);
    if (!(Math.abs(m - mm) < 1e-9 && nice(w / Math.pow(10, e)) && mt != mm)) continue;
    var _c = choices(r, [{t: "$" + fmt(mt) + " \\times 10^{" + fmt(e) + "}$", v: fmt(w)}, {t: "$" + fmt(mm) + " \\times 10^{-5}$", v: "inv", why: "$\\sqrt{LC}$ のまま。逆数をとる"}, {t: "$\\dfrac{" + fmt(mt) + " \\times 10^{" + fmt(e) + "}}{2\\pi}$", v: "f", why: "これは周波数 $f_0$。$\\omega_0$ は $2\\pi$ で割らない"}, {t: "$" + fmt(mt) + " \\times 10^{" + fmt(e + 1) + "}$", v: fmt(w * 10), why: "10 の指数を間違えた。$\\sqrt{\\;\\;}$ の中の指数は偶数にしてから半分にする"}]);
    return {form: "u33s4w", text: "図のように、インダクタンス $" + fmt(a) + "\\,\\mathrm{mH}$ のコイルと静電容量 $" + fmt(b) + "\\,\\mu\\mathrm{F}$ のコンデンサを直列につなぎ、交流電源につないだ。電流と電圧が同相になる角周波数 $\\omega_0$［rad/s］はどれか。", fig: {kind: "u33s4lc", L: tbU33s4_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}"}, [["l", "{L}=" + fmt(a) + " mH"], ["c", "{C}=" + fmt(b) + " μF"], ["r", null], ["i", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["同相なので共振。$\\omega_0 = \\dfrac{1}{\\sqrt{LC}}$", "$LC = " + fmt(ab) + " \\times 10^{-9} = " + fmt(q) + " \\times 10^{-10}$、$\\sqrt{LC} = " + fmt(mm) + " \\times 10^{-5}$", "$\\omega_0 = " + fmt(mt) + " \\times 10^{" + fmt(e) + "}\\,\\mathrm{rad/s}$"], chk: {form: "u33s4w", p: {a: a, b: b}}};
  }
  throw new Error("u33s4w：条件に合う数字が見つからない");
}
// 33-5 並列共振 の練習（※ textbook/gen/make_section.py が textbook/gen/data/u33_s5.py から作った。手で直さない（データを直して作り直す）。）
function tbU33s5_gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
function tbU33s5_ratio(a){ var g = a.reduce(function(x, y){ return tbU33s5_gcd(x, y); }); return a.map(function(x){ return fmt(x / g); }).join(" : "); }
function tbU33s5_par(a, b){ return a * b / (a + b); }
function tbU33s5_three(ok, cands){ var out = []; cands.forEach(function(z){ var x = Math.round(z.x * 1000) / 1000;
  if (out.length < 3 && isFinite(z.x) && nice(z.x) && x > 0 &&distinct([ok].concat(out.map(function(w){ return w.x; }), [x]))) out.push({x: x, why: z.why}); });
  return out.length === 3 ? out : null; }
function tbU33s5_fig(base, a){ var o = Object.assign({}, base); a.forEach(function(kv){ if (kv[1] === null) delete o[kv[0]]; else o[kv[0]] = kv[1]; }); return o; }
function tbU33s5_Qview(r){
  var gcd = tbU33s5_gcd, ratio = tbU33s5_ratio, par = tbU33s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var X = pick(r, [2,3,4,5,6,8,10,12,15,20,24,30,40,50,60]);
    var R = pick(r, [2,3,4,5,6,8,10,12,15,20,24,30,40,50,60]);
    if (!(R != X)) continue;
    var _c = choices(r, [{t: "開放（つながっていない）とみなす", v: "open"}, {t: "短絡とみなす", v: "short", why: "電流が流れていないように見えるので、開放とみなす"}, {t: "$" + fmt(X) + "\\,\\Omega$ の抵抗とみなす", v: "x", why: "$I_L$ と $I_C$ は打ち消し合い、和は 0"}, {t: "$" + fmt(X / 2) + "\\,\\Omega$ の抵抗とみなす", v: "half", why: "和分の積で抵抗のようにまとめない。$I_L$ と $I_C$ は打ち消し合う"}]);
    return {form: "u33s5view", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗、誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイル、容量性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコンデンサを並列につなぎ、交流電源につないだ。コイルとコンデンサの部分は、どう見ることができるか。", fig: {kind: "u33s5pv", L: tbU33s5_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","ir":"{I}_R","il":"{I}_L","ic":"{I}_C"}, [["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")], ["c", "{X}_C=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$X_L = X_C$ なので $I_L$ と $I_C$ は打ち消し合い、和は 0（並列共振）", "LC の部分は開放とみなす"], chk: {form: "u33s5view", p: {X: X}}};
  }
  throw new Error("u33s5view：条件に合う数字が見つからない");
}
function tbU33s5_Qi(r){
  var gcd = tbU33s5_gcd, ratio = tbU33s5_ratio, par = tbU33s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [12,24,30,48,60,100,120,200,240]);
    var R = pick(r, [2,3,4,5,6,8,10,12,15,20,24,30,40,50,60]);
    var X = pick(r, [2,3,4,5,6,8,10,12,15,20,24,30,40,50,60]);
    if (!(R != X && Number.isInteger(V / R) && Number.isInteger(V / X))) continue;
    var ok = (V / R);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU33s5_three(ok, [{x: (V / R + 2 * V / X), why: "全部を数字のまま足した。$I_L$ と $I_C$ は打ち消し合う"}, {x: (V / R + V / X), why: "片方だけと $I_R$ を足した。$I_L$ と $I_C$ は打ち消し合う"}, {x: (V / X), why: "コイルの電流を答えた"}, {x: (Math.sqrt(V * V / (R * R) + V * V / (X * X))), why: "片方だけと $I_R$ をベクトルで足した"}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    return {form: "u33s5i", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗、誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイル、容量性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコンデンサを並列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。電源から流れる電流の大きさは何 A か。", fig: {kind: "u33s5pv", L: tbU33s5_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","ir":"{I}_R","il":"{I}_L","ic":"{I}_C"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")], ["c", "{X}_C=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["$X_L = X_C$ なので $I_L$ と $I_C$ は打ち消し合う（並列共振）", "$I = I_R = \\dfrac{" + fmt(V) + "}{" + fmt(R) + "} = " + qv(ok, "A") + "$"], chk: {form: "u33s5i", p: {V: V, R: R, X: X}}};
  }
  throw new Error("u33s5i：条件に合う数字が見つからない");
}
function tbU33s5_Qil(r){
  var gcd = tbU33s5_gcd, ratio = tbU33s5_ratio, par = tbU33s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var V = pick(r, [12,24,30,48,60,100,120,200,240]);
    var R = pick(r, [2,3,4,5,6,8,10,12,15,20,24,30,40,50,60]);
    var X = pick(r, [2,3,4,5,6,8,10,12,15,20,24,30,40,50,60]);
    var k = pick(r, [1,2]);
    var nm = (k == 1 ? 'コイル' : 'コンデンサ');
    var sb = (k == 1 ? 'L' : 'C');
    if (!(R != X && Number.isInteger(V / R) && Number.isInteger(V / X))) continue;
    var ok = (V / X);
    if (!(isFinite(ok) && nice(ok) && ok > 0)) continue;
    ok = Math.round(ok * 1000) / 1000;
    var _w = tbU33s5_three(ok, [{x: (V / R), why: "全体の電流を答えた。コイルとコンデンサにも電流は流れている"}, {x: (2 * V / X), why: "2つの電流を足した"}, {x: (V / R + V / X), why: "抵抗の電流を足した"}, {x: (X / V), why: "割る順が逆"}]);
    if (!_w) continue;
    var _c = num(r, null, "A", ok, _w);
    return {form: "u33s5il", text: "図のように、$" + fmt(R) + "\\,\\Omega$ の抵抗、誘導性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコイル、容量性リアクタンス $" + fmt(X) + "\\,\\Omega$ のコンデンサを並列につなぎ、実効値 $" + fmt(V) + "\\,\\mathrm{V}$ の交流電源につないだ。" + String(nm) + "に流れる電流の大きさは何 A か。", fig: {kind: "u33s5pv", L: tbU33s5_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","ir":"{I}_R","il":"{I}_L","ic":"{I}_C"}, [["src", "{V}=" + qf(V, "V")], ["r", "{R}=" + qf(R, "O")], ["l", "{X}_L=" + qf(X, "O")], ["c", "{X}_C=" + qf(X, "O")]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["並列共振でも、" + String(nm) + "には電流が流れている（外からは見えない）", "$I_" + String(sb) + " = \\dfrac{" + fmt(V) + "}{" + fmt(X) + "} = " + qv(ok, "A") + "$"], chk: {form: "u33s5il", p: {V: V, R: R, X: X, k: k}}};
  }
  throw new Error("u33s5il：条件に合う数字が見つからない");
}
function tbU33s5_Qw(r){
  var gcd = tbU33s5_gcd, ratio = tbU33s5_ratio, par = tbU33s5_par, max = Math.max, min = Math.min, abs = Math.abs;
  for (var _t = 0; _t < 20000; _t++) {
    var a = pick(r, [1,2,4,5,8,10,16,20,25,40,50]);
    var b = pick(r, [0.1,0.2,0.4,0.5,0.8,1,1.6,2,2.5,4,5,8,10]);
    var q = (Math.round(10 * a * b * 1000) / 1000);
    var m = (Math.sqrt(Math.round(10 * a * b * 1000) / 1000));
    var mm = (Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000)));
    var w = (100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000)));
    var e = (Math.floor(Math.log10(100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000))) + 1e-9));
    var mt = (Math.round(100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000)) / Math.pow(10, Math.floor(Math.log10(100000 / Math.round(Math.sqrt(Math.round(10 * a * b * 1000) / 1000))) + 1e-9)) * 1000) / 1000);
    var ab = (Math.round(a * b * 1000) / 1000);
    if (!(Math.abs(m - mm) < 1e-9 && nice(w / Math.pow(10, e)) && mt != mm)) continue;
    var _c = choices(r, [{t: "$" + fmt(mt) + " \\times 10^{" + fmt(e) + "}$", v: fmt(w)}, {t: "$" + fmt(mm) + " \\times 10^{-5}$", v: "inv", why: "$\\sqrt{LC}$ のまま。逆数をとる"}, {t: "$\\dfrac{" + fmt(mt) + " \\times 10^{" + fmt(e) + "}}{2\\pi}$", v: "f", why: "これは周波数 $f_0$。$\\omega_0$ は $2\\pi$ で割らない"}, {t: "$" + fmt(mt) + " \\times 10^{" + fmt(e + 1) + "}$", v: fmt(w * 10), why: "10 の指数を間違えた。$\\sqrt{\\;\\;}$ の中の指数は偶数にしてから半分にする"}]);
    return {form: "u33s5w", text: "図のように、インダクタンス $" + fmt(a) + "\\,\\mathrm{mH}$ のコイルと静電容量 $" + fmt(b) + "\\,\\mu\\mathrm{F}$ のコンデンサを並列につなぎ、交流電源につないだ。電源から流れる電流が 0 になる角周波数 $\\omega_0$［rad/s］はどれか。", fig: {kind: "u33s5lcp", L: tbU33s5_fig({"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","ir":"{I}_R","il":"{I}_L","ic":"{I}_C"}, [["l", "{L}=" + fmt(a) + " mH"], ["c", "{C}=" + fmt(b) + " μF"], ["r", null], ["ir", null], ["il", null], ["ic", null]]), P: {}}, ch: _c.ch, ans: _c.ans, ex: ["電流が 0＝$I_L$ と $I_C$ が打ち消し合う＝共振。$\\omega_0 = \\dfrac{1}{\\sqrt{LC}}$", "$LC = " + fmt(ab) + " \\times 10^{-9} = " + fmt(q) + " \\times 10^{-10}$、$\\sqrt{LC} = " + fmt(mm) + " \\times 10^{-5}$", "$\\omega_0 = " + fmt(mt) + " \\times 10^{" + fmt(e) + "}\\,\\mathrm{rad/s}$"], chk: {form: "u33s5w", p: {a: a, b: b}}};
  }
  throw new Error("u33s5w：条件に合う数字が見つからない");
}
var GEN = {
  // 33-1 リアクタンスを比べる
  1: function(r, lv){ return pick(r, lv && {b: [tbU33s1_Qcmp, tbU33s1_Qcmp, tbU33s1_Qcmp], c: [tbU33s1_Qx, tbU33s1_Qx], a: [tbU33s1_Qw, tbU33s1_Qw, tbU33s1_Qw]}[lv] || [tbU33s1_Qcmp, tbU33s1_Qcmp, tbU33s1_Qcmp, tbU33s1_Qx, tbU33s1_Qx, tbU33s1_Qw, tbU33s1_Qw, tbU33s1_Qw])(r); },
  // 33-2 直列共振
  2: function(r, lv){ return pick(r, lv && {b: [tbU33s2_Qi, tbU33s2_Qi, tbU33s2_Qi], c: [tbU33s2_Qvl, tbU33s2_Qvl, tbU33s2_Qvl], a: [tbU33s2_Qsum, tbU33s2_Qsum]}[lv] || [tbU33s2_Qi, tbU33s2_Qi, tbU33s2_Qi, tbU33s2_Qvl, tbU33s2_Qvl, tbU33s2_Qvl, tbU33s2_Qsum, tbU33s2_Qsum])(r); },
  // 33-3 共振周波数
  3: function(r, lv){ return pick(r, lv && {b: [tbU33s3_Qw, tbU33s3_Qw, tbU33s3_Qw], c: [tbU33s3_Qf, tbU33s3_Qf], a: [tbU33s3_Qxc, tbU33s3_Qxc]}[lv] || [tbU33s3_Qw, tbU33s3_Qw, tbU33s3_Qw, tbU33s3_Qf, tbU33s3_Qf, tbU33s3_Qxc, tbU33s3_Qxc])(r); },
  // 33-4 同相なら共振
  4: function(r, lv){ return pick(r, lv && {b: [tbU33s4_Qi, tbU33s4_Qi, tbU33s4_Qi], c: [tbU33s4_Qxc, tbU33s4_Qxc], a: [tbU33s4_Qw, tbU33s4_Qw]}[lv] || [tbU33s4_Qi, tbU33s4_Qi, tbU33s4_Qi, tbU33s4_Qxc, tbU33s4_Qxc, tbU33s4_Qw, tbU33s4_Qw])(r); },
  // 33-5 並列共振
  5: function(r, lv){ return pick(r, lv && {b: [tbU33s5_Qview, tbU33s5_Qview, tbU33s5_Qi, tbU33s5_Qi, tbU33s5_Qi], c: [tbU33s5_Qil, tbU33s5_Qil], a: [tbU33s5_Qw, tbU33s5_Qw]}[lv] || [tbU33s5_Qview, tbU33s5_Qview, tbU33s5_Qi, tbU33s5_Qi, tbU33s5_Qi, tbU33s5_Qil, tbU33s5_Qil, tbU33s5_Qw, tbU33s5_Qw])(r); }
};

return {kinds: KINDS, flowk: FLOWK, gen: GEN, data: {"slides":[{"id":"t33s1e","scene":"t33s1e","kind":"u33s1pv","lab":{"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","ir":"{I}_R","il":"{I}_L","ic":"{I}_C","ref":true,"a1":"{V}","a1dot":true,"a1l":6,"a1g":0,"a2":"{I}_R","a2dot":true,"a2l":4,"a2g":0,"a2y":-0.04,"a4":"{I}_C","a4dot":true,"a4o":"a2","a4l":5,"a4g":90,"a6":"{I}_L","a6dot":true,"a6o":"a4","a6l":3,"a6g":-90,"a6x":0.03},"viewbox":"447 340 1069 1004","band":{"want":"$X_L$ と $X_C$ のどちらが大きいか","ans":"電流が大きい方が、リアクタンスは小さい","full":"並列回路では、どの道にも同じ電圧 V がかかる。I = V/X なので、電流が大きい方がリアクタンスは小さい。I_C > I_L なら X_C < X_L。X_L = ωL、X_C = 1/(ωC) に直すと 1/(ωC) < ωL。"},"narr":{"start":{"co":1,"a1d":1,"a2d":1,"a4d":0,"a6d":0},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"抵抗・コイル・コンデンサの並列回路です。どの道にも同じ電圧 $V$ がかかります。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["src","R","L","C"]},{"text":"電流は、電圧をリアクタンスで割った大きさです。","at":{"式":1.0,"強調":1.0},"after":["強調"],"eq":[{"cont":false,"items":[["I_L = \\dfrac{V}{X_L}","I_C = \\dfrac{V}{X_C}"]]}],"emph":["Il","Ic","src","C","L"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"ベクトル図では、$I_C$ の矢印が $I_L$ より長くなっています。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":2,"move":"a4","emph":["Ic","A4","Il"]},{"text":"$I_L$ の矢印は短いです。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"a6","emph":["Il","A6"]},{"text":"同じ電圧なので、電流が大きいコンデンサの方が、リアクタンスは小さくなります。","at":{"強調":1.0,"式":1.0},"after":["強調"],"emph":["C","A4","L"],"eq":[{"cont":false,"items":[["X_C < X_L"]]}],"emphPre":["C","A4"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"$X_L = \\omega L$、$X_C = \\dfrac{1}{\\omega C}$ に直します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"emph":["L","C"],"eq":[{"cont":false,"items":[["\\dfrac{1}{\\omega C} < \\omega L"]]}]},{"text":"いきなり $\\omega L$ と $\\dfrac{1}{\\omega C}$ で比べず、まず $X_L$ と $X_C$ で比べると考えやすくなります。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["L","C"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"Ir":["ira","ira:h","irt0","irt1"],"L":["l","lt0","lt1"],"Il":["ila","ila:h","ilt0","ilt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"Ic":["ica","ica:h","ict0","ict1"],"zhi":["u33s1pvL","u33s1pvw3","u33s1pvw5","u33s1pvw7","u33s1pvw9","u33s1pvw11","u33s1pvw13"],"zlo":["u33s1pvw2","u33s1pvw4","u33s1pvw6","u33s1pvw8","u33s1pvw10","u33s1pvw12","u33s1pvw14"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"a4":{"to":{"a4d":1},"dur":0.5},"a6":{"to":{"a6d":1},"dur":0.5}},"route":[]}},{"id":"t33s1x","scene":"t33s1x","kind":"u33s1pv","lab":{"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","ir":"{I}_R","il":"{I}_L","ic":"{I}_C","ref":true,"a1":"{V}","a1dot":true,"a1l":6,"a1g":0,"a2":"{I}_R","a2dot":true,"a2l":4,"a2g":0,"a2y":-0.04,"a4":"5","a4dot":true,"a4o":"a2","a4l":5,"a4g":90,"a6":"3","a6dot":true,"a6o":"a4","a6l":3,"a6g":-90,"a6x":0.03},"viewbox":"447 340 1069 1004","band":{"want":"正しい式","known":"$I_L = 3\\,\\mathrm{A},\\;\\; I_C = 5\\,\\mathrm{A}$","ans":"$\\dfrac{1}{\\omega C} < \\omega L$"},"narr":{"start":{"co":1,"a1d":1,"a2d":1,"a4d":1,"a6d":1},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"求めるのは、$X_L$ と $X_C$ の関係を表す正しい式です。","at":{"強調":1.0},"after":[],"emph":["L","C"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"並列なので、コイルにもコンデンサにも同じ電圧がかかります。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["src","L","C"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"コンデンサの 5 A の方が、コイルの 3 A より大きいです。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":2,"emph":["Ic","Il","A4","A6"]},{"text":"電流が大きい方が、リアクタンスは小さいので、$X_C < X_L$ です。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["C","L"],"eq":[{"cont":false,"items":[["X_C < X_L"]]}]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"$X_L = \\omega L$、$X_C = \\dfrac{1}{\\omega C}$ に直します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"emph":["L","C"],"eq":[{"cont":false,"items":[["\\dfrac{1}{\\omega C} < \\omega L"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"Ir":["ira","ira:h","irt0","irt1"],"L":["l","lt0","lt1"],"Il":["ila","ila:h","ilt0","ilt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"Ic":["ica","ica:h","ict0","ict1"],"zhi":["u33s1pvL","u33s1pvw3","u33s1pvw5","u33s1pvw7","u33s1pvw9","u33s1pvw11","u33s1pvw13"],"zlo":["u33s1pvw2","u33s1pvw4","u33s1pvw6","u33s1pvw8","u33s1pvw10","u33s1pvw12","u33s1pvw14"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{},"route":[]}},{"id":"t33s2e","scene":"t33s2e","kind":"u33s2sr","lab":{"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","vr":"{V}_R","vl":"{V}_L","vc":"{V}_C","ref":true,"a1":"{V}_R","a1dot":true,"a1l":10,"a1g":0,"a2":"{V}_L","a2dot":true,"a2o":"a1","a2l":8,"a2g":90,"a4":"{V}_C","a4dot":true,"a4o":"a2","a4l":8,"a4g":-90,"a4x":0.03,"a3":"{V}","a3dot":true,"a3l":10,"a3g":0,"a3y":-0.04},"viewbox":"192 348 1482 1348","band":{"want":"$X_L = X_C$ の時の直列回路","ans":"$V_L$ と $V_C$ の和は 0。$\\dot{Z} = R$、$V = V_R$（直列共振）","full":"直列なので同じ電流 I。X_L = X_C なら V_L = V_C で、上向きと下向きのベクトルの和は 0。これを直列共振という。インピーダンスは R だけになり、電源の電圧は V_R と等しい。"},"narr":{"start":{"co":1,"a1d":1,"a2d":0,"a4d":0,"a3d":0},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"抵抗・コイル・コンデンサの直列回路です。どれにも同じ電流 $I$ が流れます。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["I","R","L","C"]},{"text":"$X_L$ と $X_C$ が等しい時、$V_L$ と $V_C$ も等しくなります。","at":{"強調":1.0,"式":1.0},"after":["強調"],"emph":["Vl","Vc","C","L","I"],"eq":[{"cont":false,"items":[["V_L = IX_L","V_C = IX_C"]]}],"emphPre":["Vl","Vc","C","L"]},{"text":"$V_L$ は上向きです。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"a2","emph":["A2","Vl"]},{"text":"$V_C$ は下向きで、同じ長さです。ベクトルの和は 0 になります。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"a4","emph":["A2","A4","Vc"]},{"text":"この現象を、直列共振といいます。","at":{"強調":1.0},"after":[],"emph":["L","C"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"インピーダンスも、$X_L$ と $X_C$ が打ち消し合い、$R$ だけになります。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["R","C","L"],"eq":[{"cont":false,"items":[["\\dot{Z} = R + j(X_L - X_C)"],["= R"]]}]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"電源の電圧は、$V_R$ と等しくなります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":3,"move":"a3","emph":["A1","A3","Vr","src"],"eq":[{"cont":false,"items":[["V = V_R"]]}],"emphPre":["A1","A3","Vr"]},{"text":"コイルとコンデンサが打ち消し合う。これが直列共振です。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["L","C"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"Vr":["vrd:e","vrd:f","vrd:a","vrt0","vrt1"],"L":["l","lt0","lt1"],"Vl":["vld:e","vld:f","vld:a","vlt0","vlt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"Vc":["vcd:e","vcd:f","vcd:a","vct0","vct1"],"zhi":["u33s2srL","u33s2srw3","u33s2srw5"],"zlo":["u33s2srw2","u33s2srw4","u33s2srw10"],"zmid":["u33s2srw6","u33s2srw7"],"zmid2":["u33s2srw8","u33s2srw9"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"a2":{"to":{"a2d":1},"dur":0.5},"a4":{"to":{"a4d":1},"dur":0.6},"a3":{"to":{"a3d":1},"dur":0.8}},"route":[]}},{"id":"t33s2x","scene":"t33s2x","kind":"u33s2sr","lab":{"src":"{V}=50 V","r":"{R}=10 Ω","l":"{X}_L=20 Ω","c":"{X}_C=20 Ω","i":["{I}","{I}=5 A"],"vr":"{V}_R","vl":["{V}_L","{V}_L=100 V"],"vc":"{V}_C","ref":true,"a1":"{V}_R","a1dot":true,"a1l":5,"a1g":0,"a2":"{V}_L","a2dot":true,"a2o":"a1","a2l":20,"a2g":90,"a4":"{V}_C","a4dot":true,"a4o":"a2","a4l":20,"a4g":-90,"a4x":0.03,"a3":"{V}","a3dot":true,"a3l":5,"a3g":0,"a3y":-0.04},"viewbox":"192 348 1482 1348","band":{"want":"コイルにかかる電圧 $V_L$","known":"$V = 50\\,\\mathrm{V},\\;\\; R = 10\\,\\Omega,\\;\\; X_L = X_C = 20\\,\\Omega$","ans":"$V_L = 100\\,\\mathrm{V}$"},"narr":{"start":{"co":1,"a1d":1,"a2d":1,"a4d":1,"a3d":1,"iv":0,"vlv":0},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"求めるのは、コイルにかかる電圧 $V_L$ です。","at":{"強調":1.0},"after":[],"emph":["Vl"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"$X_L$ と $X_C$ が等しいので、直列共振です。インピーダンスは $R$ だけです。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["L","C","R"],"eq":[{"cont":false,"items":[["Z = R = 10\\,\\Omega"]]}]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"交流のオームの法則で、電流を出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0},"after":["動き"],"route":2,"emph":["src","I"],"eq":[{"cont":false,"items":[["I = \\dfrac{V}{Z}"],["= \\dfrac{50}{10} = 5\\,\\mathrm{A}"]]}],"move":"i"}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"コイルの電圧は、電流とリアクタンスの積です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":3,"emph":["Vl","A2","I","L"],"eq":[{"cont":false,"items":[["V_L = IX_L"],["= 5 \\times 20 = 100\\,\\mathrm{V}"]]}],"move":"vl","ans":true,"emphPre":["I","L","Vl"]},{"text":"電源の 50 V より大きくなりますが、$V_C$ と打ち消し合うので、電源の電圧は $V_R$ と等しいままです。","at":{"強調":1.0},"after":[],"emph":["A2","A4","A3","Vc","Vr"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"Vr":["vrd:e","vrd:f","vrd:a","vrt0","vrt1"],"L":["l","lt0","lt1"],"Vl":["vld:e","vld:f","vld:a","vlt0","vlt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"Vc":["vcd:e","vcd:f","vcd:a","vct0","vct1"],"zhi":["u33s2srL","u33s2srw3","u33s2srw5"],"zlo":["u33s2srw2","u33s2srw4","u33s2srw10"],"zmid":["u33s2srw6","u33s2srw7"],"zmid2":["u33s2srw8","u33s2srw9"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"i":{"to":{"iv":1},"dur":0.5},"vl":{"to":{"vlv":1},"dur":0.5}},"route":[]}},{"id":"t33s3e","scene":"t33s3e","kind":"u33s3rg","lab":{"src":"{V}","r":"{R}","l":"{L}","c":"{C}","ax":"{ω}","ay":"{X}","c1":"{X}_L","c1s":"lin","c1a":0.5,"c2":"{X}_C","c2s":"inv","c2a":0.5,"x1":"{ω}_0","x1at":0.45},"viewbox":"309 268 888 1008","band":{"want":"共振する角周波数と周波数","ans":"$\\omega_0 = \\dfrac{1}{\\sqrt{LC}}$、$f_0 = \\dfrac{1}{2\\pi\\sqrt{LC}}$","full":"ω を大きくすると X_L は大きく、X_C は小さくなり、どこかで等しくなる。ωL = 1/(ωC) から ω = 1/√(LC)。ω = 2πf を入れて f = 1/(2π√(LC))（共振周波数）。X_L = X_C を覚えれば、式は自分で出せる。"},"narr":{"start":{"co":1,"c1d":0,"c2d":0,"x1d":0},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"角周波数 $\\omega$ を大きくすると、$X_L = \\omega L$ は大きくなります。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":1,"move":"c1","emph":["L","C1"]},{"text":"$X_C = \\dfrac{1}{\\omega C}$ は小さくなります。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"c2","emph":["C","C2"]},{"text":"どこかで、$X_L$ と $X_C$ が等しくなります。","at":{"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"move":"x1","emph":["C1","C2","X1","C","L"],"eq":[{"cont":false,"items":[["\\omega L = \\dfrac{1}{\\omega C}"]]}],"emphPre":["C1","C2","X1"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"両辺に $\\omega C$ をかけて、$\\omega$ を出します。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["X1","C","L"],"eq":[{"cont":false,"items":[["\\omega^2 LC = 1"],["\\omega = \\dfrac{1}{\\sqrt{LC}}"]]}]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"$\\omega = 2\\pi f$ を入れると、周波数が出ます。これを共振周波数といいます。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"emph":["X1","C","L"],"eq":[{"cont":false,"items":[["2\\pi f = \\dfrac{1}{\\sqrt{LC}}"],["f = \\dfrac{1}{2\\pi\\sqrt{LC}}"]]}]},{"text":"右下に 0 を付けて、$\\omega_0$・$f_0$ と書くことが多いです。","at":{"強調":1.0},"after":[],"emph":["X1"]},{"text":"$X_L = X_C$ を覚えておけば、どちらの式も自分で出せます。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["C1","C2"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"I":["ia","ia:h","it0","it1"],"zhi":["u33s3rgL","u33s3rgw1"],"zlo":["u33s3rgRw","u33s3rgw4"],"zmid":["u33s3rgw2"],"zmid2":["u33s3rgw3"],"Ax":["xaxx1","xaxx1:h","xayx1","xayx1:h","xox1","xaxx1t0","xaxx1t1","xayx1t0","xayx1t1"],"C1":["xc1x1","xc1x1t0","xc1x1t1"],"C2":["xc2x1","xc2x1t0","xc2x1t1"],"C3":["xc3x1","xc3x1t0","xc3x1t1"],"X1":["xx1x1","xx1x1t0","xx1x1t1"],"X2":["xx2x1","xx2x1t0","xx2x1t1"],"H11":["xd11x1","xh11x1t0","xh11x1t1"],"H12":["xd12x1","xh12x1t0","xh12x1t1"],"H21":["xd21x1","xh21x1t0","xh21x1t1"],"H22":["xd22x1","xh22x1t0","xh22x1t1"],"H31":["xd31x1","xh31x1t0","xh31x1t1"],"H32":["xd32x1","xh32x1t0","xh32x1t1"]},"moves":{"c1":{"to":{"c1d":1},"dur":0.8},"c2":{"to":{"c2d":1},"dur":0.8},"x1":{"to":{"x1d":1},"dur":0.5}},"route":[]}},{"id":"t33s3x","scene":"t33s3x","kind":"u33s3lc","lab":{"src":"{V}","l":"{L}=25 mH","c":"{C}=0.1 μF"},"viewbox":"447 293 612 339","band":{"want":"共振角周波数 $\\omega_0$","known":"$L = 25\\,\\mathrm{mH},\\;\\; C = 0.1\\,\\mu\\mathrm{F}$","ans":"$\\omega_0 = 2 \\times 10^{4}\\,\\mathrm{rad/s}$"},"narr":{"start":{"co":1},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"求めるのは、共振角周波数 $\\omega_0$ です。","at":{"強調":1.0},"after":[],"emph":["L","C"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"ミリは $10^{-3}$、マイクロは $10^{-6}$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["L","C"],"eq":[{"cont":false,"items":[["LC = 25 \\times 10^{-3} \\times 0.1 \\times 10^{-6}"],["= 2.5 \\times 10^{-9}"]]}]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"$\\sqrt{\\;\\;}$ の中の 10 の指数は、偶数にしてから外します。","at":{"道筋":1.0,"式":1.0},"after":[],"route":2,"eq":[{"cont":false,"items":[["2.5 \\times 10^{-9} = 25 \\times 10^{-10}"],["\\sqrt{25 \\times 10^{-10}} = 5 \\times 10^{-5}"]]}]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"逆数をとります。","at":{"道筋":1.0,"式":1.0,"答え":1.0},"after":["答え"],"route":3,"eq":[{"cont":false,"items":[["\\omega_0 = \\dfrac{1}{5 \\times 10^{-5}}"],["= 0.2 \\times 10^{5} = 2 \\times 10^{4}\\,\\mathrm{rad/s}"]]}],"ans":true}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"L":["l","lt0","lt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"I":["ia","ia:h","it0","it1"],"zhi":["u33s3lcL","u33s3lcw1"],"zlo":["u33s3lcRw","u33s3lcw3"],"zmid":["u33s3lcw2"]},"moves":{},"route":[]}},{"id":"t33s4e","scene":"t33s4e","kind":"u33s4zeq","lab":{"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C"},"viewbox":"464 294 595 340","band":{"want":"電流と電圧が同相の時","ans":"共振している。$L$ と $C$ は無いものとして見られる","full":"同相ならインピーダンスに j の付く成分が無い。X_L − X_C = 0、つまり X_L = X_C で共振している。共振という言葉が無くても、同相とあれば共振と気づく。共振の時は L と C が無いものとして見られる。"},"narr":{"start":{"co":1,"t":0},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"抵抗・コイル・コンデンサの直列回路で、電流と電圧が同相だとします。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["src"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"同相なら、インピーダンスに $j$ の付く成分がありません。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"emph":["L","C","R"],"eq":[{"cont":false,"items":[["\\dot{Z} = R + j(X_L - X_C)"]]}],"emphPre":["L","C"]},{"text":"$X_L - X_C = 0$、つまり $X_L = X_C$ で、共振しています。","at":{"強調":1.0,"式":1.0},"after":[],"emph":["L","C"],"eq":[{"cont":false,"items":[["X_L - X_C = 0"],["X_L = X_C"]]}]},{"text":"問題文に共振という言葉が無くても、同相とあれば共振だと気づきます。","at":{"強調":1.0},"after":[],"emph":["src"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"共振の時は、$L$ と $C$ が無いものとして見られます。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":[],"route":3,"move":"t","emph":["R"],"eq":[{"cont":false,"items":[["\\dot{Z} = R"]]}]},{"text":"共振していない時は、そうは見られません。","at":{"答え":1.0,"強調":1.0},"after":[],"ans":true,"emph":["R"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1","cx1:L","cx1:S","ppx1","pmx1","ex10","ex11"],"R":["r","rt0","rt1","rx1","rx1t0","rx1t1"],"L":["l","lt0","lt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"zhi":["u33s4zeqL","u33s4zeqw1","u33s4zeqx1L","u33s4zeqx1w1"],"zlo":["u33s4zeqRw","u33s4zeqw4","u33s4zeqx1Rw","u33s4zeqx1w2"],"zmid":["u33s4zeqw2"],"zmid2":["u33s4zeqw3"]},"moves":{"t":{"to":{"t":1},"dur":0.8}},"route":[]}},{"id":"t33s4x","scene":"t33s4x","kind":"u33s4zs","lab":{"src":"{V}=60 V","r":"{R}=4 Ω","l":"{X}_L=3 Ω","c":"{X}_C","i":["{I}","{I}=15 A"]},"viewbox":"295 285 764 358","band":{"want":"電流 $I$","known":"$V = 60\\,\\mathrm{V},\\;\\; R = 4\\,\\Omega,\\;\\; X_L = 3\\,\\Omega$、同相","ans":"$I = 15\\,\\mathrm{A}$"},"narr":{"start":{"co":1,"iv":0},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"求めるのは、流れる電流 $I$ です。","at":{"強調":1.0},"after":[],"emph":["I"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"電流と電圧が同相なので、共振しています。$X_C$ は $X_L$ と等しく $3\\,\\Omega$ です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["L","C"],"eq":[{"cont":false,"items":[["X_C = X_L = 3\\,\\Omega"]]}]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"$L$ と $C$ は打ち消し合い、インピーダンスは $R$ だけです。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":2,"emph":["R"],"eq":[{"cont":false,"items":[["Z = R = 4\\,\\Omega"]]}]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"交流のオームの法則です。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":3,"emph":["I","src"],"eq":[{"cont":false,"items":[["I = \\dfrac{V}{Z}"],["= \\dfrac{60}{4} = 15\\,\\mathrm{A}"]]}],"move":"i","ans":true,"emphPre":["src","R","I"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"R":["r","rt0","rt1"],"L":["l","lt0","lt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"I":["ia","ia:h","it0","it1"],"zhi":["u33s4zsL","u33s4zsw1"],"zlo":["u33s4zsRw","u33s4zsw4"],"zmid":["u33s4zsw2"],"zmid2":["u33s4zsw3"]},"moves":{"i":{"to":{"iv":1},"dur":0.5}},"route":[]}},{"id":"t33s5e","scene":"t33s5e","kind":"u33s5peq","lab":{"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","ir":"{I}_R","il":"{I}_L","ic":"{I}_C","ref":true,"a1":"{V}","a1dot":true,"a1l":12,"a1g":0,"a2":"{I}_R","a2dot":true,"a2l":8,"a2g":0,"a2y":-0.04,"a4":"{I}_C","a4dot":true,"a4o":"a2","a4l":6,"a4g":90,"a6":"{I}_L","a6dot":true,"a6o":"a4","a6l":6,"a6g":-90,"a6x":0.03,"a3":"{I}","a3dot":true,"a3l":8,"a3g":0,"a3y":-0.09},"viewbox":"402 245 973 1099","band":{"want":"$X_L = X_C$ の時の並列回路","ans":"$I_L$ と $I_C$ の和は 0。$I = I_R$。LC の部分は開放とみなす（並列共振）","full":"並列なので同じ電圧 V。X_L = X_C なら I_L = I_C で、上向きと下向きのベクトルの和は 0。これを並列共振という。全体の電流は I_R だけ。LC の部分は開放とみなす。式は直列共振と同じで ω0 = 1/√(LC)。"},"narr":{"start":{"co":1,"t":0,"a1d":1,"a2d":1,"a4d":0,"a6d":0,"a3d":0},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"抵抗・コイル・コンデンサの並列回路です。どの道にも同じ電圧 $V$ がかかります。","at":{"道筋":1.0,"強調":1.0},"after":[],"route":1,"emph":["src","R","L","C"]},{"text":"$X_L$ と $X_C$ が等しい時、$I_L$ と $I_C$ も等しくなります。","at":{"強調":1.0,"式":1.0},"after":["強調"],"emph":["Il","Ic","C","L","src"],"eq":[{"cont":false,"items":[["I_L = \\dfrac{V}{X_L}","I_C = \\dfrac{V}{X_C}"]]}],"emphPre":["Il","Ic","C","L"]},{"text":"$I_C$ は上向きです。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"a4","emph":["A4","Ic"]},{"text":"$I_L$ は下向きで、同じ長さです。ベクトルの和は 0 になります。","at":{"動き":1.0,"強調":1.0},"after":[],"move":"a6","emph":["A4","A6","Il"]},{"text":"この現象を、並列共振といいます。","at":{"強調":1.0},"after":[],"emph":["L","C"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"全体の電流は、$I_R$ だけです。","at":{"道筋":1.0,"動き":1.0,"強調":1.0,"式":1.0},"after":["強調"],"route":2,"move":"a3","emph":["A2","A3","I","Ir","R","src"],"eq":[{"cont":false,"items":[["I = I_R = \\dfrac{V}{R}"]]}],"emphPre":["A2","A3","I","Ir"]},{"text":"コイルとコンデンサに、電流が流れていないように見えます。実際には流れています。","at":{"強調":1.0},"after":[],"emph":["Il","Ic"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"並列共振の時は、LC の部分を開放とみなします。","at":{"道筋":1.0,"動き":1.0,"強調":1.0},"after":[],"route":3,"move":"t","emph":["R"]},{"text":"つないで短絡と考えてはいけません。","at":{"強調":1.0},"after":[],"emph":["R"]},{"text":"条件は $X_L = X_C$ なので、式は直列共振と同じです。","at":{"答え":1.0,"式":1.0},"after":[],"ans":true,"eq":[{"cont":false,"items":[["\\omega_0 = \\dfrac{1}{\\sqrt{LC}}"]]}]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1","cx1:L","cx1:S","ppx1","pmx1","ex10","ex11"],"I":["ia","ia:h","it0","it1","ix1a","ix1a:h","ix1t0","ix1t1"],"R":["r","rt0","rt1","rx1","rx1t0","rx1t1"],"Ir":["ira","ira:h","irt0","irt1","irx1a","irx1a:h","irx1t0","irx1t1"],"L":["l","lt0","lt1"],"Il":["ila","ila:h","ilt0","ilt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"Ic":["ica","ica:h","ict0","ict1"],"zhi":["u33s5peqL","u33s5peqw3","u33s5peqw5","u33s5peqw7","u33s5peqw9","u33s5peqw11","u33s5peqw13","u33s5peqx1L","u33s5peqx1w1"],"zlo":["u33s5peqw2","u33s5peqw4","u33s5peqw6","u33s5peqw8","u33s5peqw10","u33s5peqw12","u33s5peqw14","u33s5peqx1Rw","u33s5peqx1w2"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"a4":{"to":{"a4d":1},"dur":0.5},"a6":{"to":{"a6d":1},"dur":0.6},"a3":{"to":{"a3d":1},"dur":0.8},"t":{"to":{"t":1},"dur":0.8}},"route":[]}},{"id":"t33s5x","scene":"t33s5x","kind":"u33s5pv","lab":{"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","i":"{I}","ir":"{I}_R","il":"{I}_L","ic":"{I}_C","ref":true,"a1":"{V}","a1dot":true,"a1l":10,"a1g":0,"a2":"{I}_R","a2dot":true,"a2l":5,"a2g":0,"a2y":-0.04,"a4":"{I}_C","a4dot":true,"a4o":"a2","a4l":10,"a4g":90,"a6":"{I}_L","a6dot":true,"a6o":"a4","a6l":10,"a6g":-90,"a6x":0.03,"a3":"{I}","a3dot":true,"a3l":5,"a3g":0,"a3y":-0.09},"viewbox":"405 340 970 1004","band":{"want":"電源から流れる電流 $I$","known":"$V = 100\\,\\mathrm{V},\\;\\; R = 20\\,\\Omega,\\;\\; X_L = X_C = 10\\,\\Omega$","ans":"$I = 5\\,\\mathrm{A}$"},"narr":{"start":{"co":1,"a1d":1,"a2d":1,"a4d":1,"a6d":1,"a3d":0,"iv":0},"steps":[{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"求めるのは、電源から流れる電流 $I$ です。","at":{"強調":1.0},"after":[],"emph":["I"]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"$X_L$ と $X_C$ が等しいので、$I_L$ と $I_C$ は等しく、打ち消し合います。並列共振です。","at":{"道筋":1.0,"強調":1.0,"式":1.0},"after":[],"route":1,"emph":["L","C","A4","A6","Ic","Il"],"eq":[{"cont":false,"items":[["I_L = I_C = \\dfrac{100}{10} = 10\\,\\mathrm{A}"]]}]}]},{"cap":null,"eqp":null,"vid":[20],"sents":[{"text":"全体の電流は、$I_R$ だけです。","at":{"道筋":1.0,"強調":1.0,"式":1.0,"動き":1.0,"答え":1.0},"after":["動き","答え","強調"],"route":2,"emph":["I","A3","Ir"],"eq":[{"cont":false,"items":[["I = I_R"],["= \\dfrac{100}{20} = 5\\,\\mathrm{A}"]]}],"move":"i","ans":true,"emphPre":["R","Ir","I"]}]}],"groups":{"src":["c:L","c:S","pp","pm","e0","e1"],"I":["ia","ia:h","it0","it1"],"R":["r","rt0","rt1"],"Ir":["ira","ira:h","irt0","irt1"],"L":["l","lt0","lt1"],"Il":["ila","ila:h","ilt0","ilt1"],"C":["c","ct0","ct1","c:b","c:l1","c:l2"],"Ic":["ica","ica:h","ict0","ict1"],"zhi":["u33s5pvL","u33s5pvw3","u33s5pvw5","u33s5pvw7","u33s5pvw9","u33s5pvw11","u33s5pvw13"],"zlo":["u33s5pvw2","u33s5pvw4","u33s5pvw6","u33s5pvw8","u33s5pvw10","u33s5pvw12","u33s5pvw14"],"O":["pox1","po1x1t0","po1x1t1"],"Ref":["prefx1"],"O1":["po1x1t0","po1x1t1"],"Dg1":["pdg1x1"],"A1":["pa1x1","pa1x1:h","pa1x1t0","pa1x1t1","pa1x1t2"],"A2":["pa2x1","pa2x1:h","pa2x1t0","pa2x1t1","pa2x1t2"],"A3":["pa3x1","pa3x1:h","pa3x1t0","pa3x1t1","pa3x1t2"],"A4":["pa4x1","pa4x1:h","pa4x1t0","pa4x1t1","pa4x1t2"],"A5":["pa5x1","pa5x1:h","pa5x1t0","pa5x1t1","pa5x1t2"],"A6":["pa6x1","pa6x1:h","pa6x1t0","pa6x1t1","pa6x1t2"],"A7":["pa7x1","pa7x1:h","pa7x1t0","pa7x1t1","pa7x1t2"],"A8":["pa8x1","pa8x1:h","pa8x1t0","pa8x1t1","pa8x1t2"],"A9":["pa9x1","pa9x1:h","pa9x1t0","pa9x1t1","pa9x1t2"],"G1":["pg1x1","pg1ax1","pg1ax1:h","pg1x1t0","pg1x1t1"],"G2":["pg2x1","pg2ax1","pg2ax1:h","pg2x1t0","pg2x1t1"],"G3":["pg3x1","pg3ax1","pg3ax1:h","pg3x1t0","pg3x1t1"],"Rot":["prAx1","prAhx1","prAhx1:h","prBx1","prBhx1","prBhx1:h","pradvx1t0","pradvx1t1","prlagx1t0","prlagx1t1"],"Pg1":["ppg1x1","ppg2x1"],"C1":["pc1ax1","pc1bx1","pc1xx1t0","pc1xx1t1","pc1yx1t0","pc1yx1t1"],"Ax":["paxx1","paxx1:h","payx1","payx1:h","paxrx1t0","paxrx1t1","paxix1t0","paxix1t1"],"Tx1":["ptx1x1","ptx1x1t0","ptx1x1t1"],"D0":["pd0x1","pd0x1t0","pd0x1t1"],"D90":["pd90x1","pd90x1t0","pd90x1t1"],"D180":["pd180x1","pd180x1t0","pd180x1t1"],"Dm90":["pdm90x1","pdm90x1t0","pdm90x1t1"],"S1":["ps1x1t0","ps1x1t1"],"S2":["ps2x1t0","ps2x1t1"],"S3":["ps3x1t0","ps3x1t1"],"C2":["pc2ax1","pc2bx1","pc2xx1t0","pc2xx1t1","pc2yx1t0","pc2yx1t1"],"Ty1":["pty1x1","pty1x1t0","pty1x1t1"]},"moves":{"i":{"to":{"iv":1,"a3d":1},"dur":0.6}},"route":[]}}],"secs":[{"ex":{"text":"図のように、抵抗・コイル・コンデンサを並列につなぎ、交流電源につないだ。コイルに $3\\,\\mathrm{A}$、コンデンサに $5\\,\\mathrm{A}$ の電流が流れた。電源の角周波数を $\\omega$、コイルのインダクタンスを $L$、コンデンサの静電容量を $C$ とする。正しい式はどれか。","fig":{"kind":"u33s1pv","L":{"src":"{V}","r":"{R}","l":"{X}_L","c":"{X}_C","ir":"{I}_R","il":"{I}_L=3 A","ic":"{I}_C=5 A","ref":true,"a1":"{V}","a1dot":true,"a1l":6,"a1g":0,"a2":"{I}_R","a2dot":true,"a2l":4,"a2g":0,"a2y":-0.04,"a4":"5","a4dot":true,"a4o":"a2","a4l":5,"a4g":90,"a6":"3","a6dot":true,"a6o":"a4","a6l":3,"a6g":-90,"a6x":0.03},"P":{}},"ch":[{"t":"$\\dfrac{1}{\\omega C} > \\omega L$","v":"cg","why":"電流が大きい方が、リアクタンスは小さい"},{"t":"$\\dfrac{1}{\\omega C} < \\omega L$","v":"cl","why":""},{"t":"$\\omega C < \\omega L$","v":"wc","why":"$X_C$ は $\\dfrac{1}{\\omega C}$"},{"t":"$\\dfrac{1}{\\omega C} = \\omega L$","v":"eq","why":"電流が違うので、リアクタンスも違う"}],"ans":1}},{"ex":{"text":"図のように、$10\\,\\Omega$ の抵抗、誘導性リアクタンス $20\\,\\Omega$ のコイル、容量性リアクタンス $20\\,\\Omega$ のコンデンサを直列につなぎ、実効値 $50\\,\\mathrm{V}$ の交流電源につないだ。コイルにかかる電圧の大きさは何 V か。","fig":{"kind":"u33s2sr","L":{"src":"{V}=50 V","r":"{R}=10 Ω","l":"{X}_L=20 Ω","c":"{X}_C=20 Ω","i":"{I}","vr":"{V}_R","vl":"{V}_L","vc":"{V}_C","ref":true,"a1":"{V}_R","a1dot":true,"a1l":5,"a1g":0,"a2":"{V}_L","a2dot":true,"a2o":"a1","a2l":20,"a2g":90,"a4":"{V}_C","a4dot":true,"a4o":"a2","a4l":20,"a4g":-90,"a4x":0.03,"a3":"{V}","a3dot":true,"a3l":5,"a3g":0,"a3y":-0.04},"P":{}},"ch":[{"t":"$20\\,\\mathrm{V}$","v":20,"why":"全部を数字のまま足して電流を出した。$X_L$ と $X_C$ は打ち消し合う"},{"t":"$50\\,\\mathrm{V}$","v":50,"why":"電源の電圧がそのままかかると考えた。電流とリアクタンスの積で出す"},{"t":"$100\\,\\mathrm{V}$","v":100,"why":""},{"t":"$25\\,\\mathrm{V}$","v":25,"why":"コイルとコンデンサで半分ずつ分けた"}],"ans":2}},{"ex":{"text":"図のように、インダクタンス $25\\,\\mathrm{mH}$ のコイルと静電容量 $0.1\\,\\mu\\mathrm{F}$ のコンデンサを直列につなぎ、交流電源につないだ。共振角周波数 $\\omega_0$［rad/s］はどれか。","fig":{"kind":"u33s3lc","L":{"src":"{V}","l":"{L}=25 mH","c":"{C}=0.1 μF"},"P":{}},"ch":[{"t":"$5 \\times 10^{-5}$","v":"inv","why":"$\\sqrt{LC}$ のまま。逆数をとる"},{"t":"$2 \\times 10^{4}$","v":"w","why":""},{"t":"$\\dfrac{2 \\times 10^{4}}{2\\pi}$","v":"f","why":"これは共振周波数 $f_0$。$\\omega_0$ は $2\\pi$ で割らない"},{"t":"$2 \\times 10^{5}$","v":"e","why":"10 の指数を間違えた。$\\sqrt{\\;\\;}$ の中の指数は偶数にしてから半分にする"}],"ans":1}},{"ex":{"text":"図のように、$4\\,\\Omega$ の抵抗、誘導性リアクタンス $3\\,\\Omega$ のコイル、コンデンサを直列につなぎ、実効値 $60\\,\\mathrm{V}$ の交流電源につないだところ、電流と電圧が同相になった。流れる電流の大きさは何 A か。","fig":{"kind":"u33s4zs","L":{"src":"{V}=60 V","r":"{R}=4 Ω","l":"{X}_L=3 Ω","c":"{X}_C","i":"{I}"},"P":{}},"ch":[{"t":"$12\\,\\mathrm{A}$","v":12,"why":"コンデンサを入れずに計算した。同相なら $X_C = X_L$ で打ち消し合う"},{"t":"$15\\,\\mathrm{A}$","v":15,"why":""},{"t":"$6\\,\\mathrm{A}$","v":6,"why":"全部を数字のまま足した。$X_L$ と $X_C$ は打ち消し合う"},{"t":"$20\\,\\mathrm{A}$","v":20,"why":"コイルのリアクタンスで割った"}],"ans":1}},{"ex":{"text":"図のように、$20\\,\\Omega$ の抵抗、誘導性リアクタンス $10\\,\\Omega$ のコイル、容量性リアクタンス $10\\,\\Omega$ のコンデンサを並列につなぎ、実効値 $100\\,\\mathrm{V}$ の交流電源につないだ。電源から流れる電流の大きさは何 A か。","fig":{"kind":"u33s5pv","L":{"src":"{V}=100 V","r":"{R}=20 Ω","l":"{X}_L=10 Ω","c":"{X}_C=10 Ω","i":"{I}","ir":"{I}_R","il":"{I}_L","ic":"{I}_C","ref":true,"a1":"{V}","a1dot":true,"a1l":10,"a1g":0,"a2":"{I}_R","a2dot":true,"a2l":5,"a2g":0,"a2y":-0.04,"a4":"{I}_C","a4dot":true,"a4o":"a2","a4l":10,"a4g":90,"a6":"{I}_L","a6dot":true,"a6o":"a4","a6l":10,"a6g":-90,"a6x":0.03,"a3":"{I}","a3dot":true,"a3l":5,"a3g":0,"a3y":-0.09},"P":{}},"ch":[{"t":"$25\\,\\mathrm{A}$","v":25,"why":"全部を数字のまま足した。$I_L$ と $I_C$ は打ち消し合う"},{"t":"$15\\,\\mathrm{A}$","v":15,"why":"$I_R$ と $I_L$ を数字のまま足した。$I_C$ と打ち消し合う"},{"t":"$5\\,\\mathrm{A}$","v":5,"why":""},{"t":"$10\\,\\mathrm{A}$","v":10,"why":"コイルの電流を答えた"}],"ans":2}}],"past":[]}};
});
