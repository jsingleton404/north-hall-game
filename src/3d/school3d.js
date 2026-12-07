// North Hall 3D school. Builds a walkable first-person school from the 2D map graph.
// The game calls School3D.open({...}) and gets callbacks when the player talks, arrives or leaves.
import * as THREE from 'three';

const CELL = 4, X0 = 160, Y0 = 120, X1 = 1120, Y1 = 960;
const GW = Math.ceil((X1 - X0) / CELL), GH = Math.ceil((Y1 - Y0) / CELL);
const CORRIDOR_R = 16, DOOR_R = 12, HEIGHT = 34, EYE = 17, PLAYER_R = 4;
const WALK = 78, SPRINT = 1.6, TALK_RANGE = 26;

let state = null;

function supported() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); }
  catch { return false; }
}

// ---------- map -> walkable grid ----------
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return Math.hypot(ax + dx * t - px, ay + dy * t - py);
}
function buildGrid(map) {
  const type = new Int16Array(GW * GH), doorways = [];
  const inRect = (x, y, [cx, cy, w, h], pad = 1) => Math.abs(x - cx) <= w / 2 - pad && Math.abs(y - cy) <= h / 2 - pad;
  // Door passages run from the corridor node to where the line first meets the room's outline.
  const entries = map.rects.map((r, i) => {
    const [dx, dy] = map.nodes[map.doors[i]], [cx, cy] = map.centers[i];
    for (let k = 0; k <= 400; k++) { const t = k / 400, x = dx + (cx - dx) * t, y = dy + (cy - dy) * t; if (inRect(x, y, r)) return { from: [dx, dy], to: [cx, cy], x, y }; }
    return { from: [dx, dy], to: [cx, cy], x: dx, y: dy };
  });
  // Priority: corridors, then door passages, then rooms. Some room outlines on the
  // original map overlap corridor ends, so corridors must win to keep every door reachable.
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    const x = X0 + (gx + .5) * CELL, y = Y0 + (gy + .5) * CELL;
    let t = 0;
    for (const [a, b] of map.joins) { const [ax, ay] = map.nodes[a], [bx, by] = map.nodes[b]; if (segDist(x, y, ax, ay, bx, by) <= CORRIDOR_R) { t = 1; break; } }
    if (!t) for (const d of entries) if (segDist(x, y, d.from[0], d.from[1], d.x, d.y) <= DOOR_R) { t = 1; break; }
    if (!t) {
      let best = -1, bestD = Infinity;
      map.rects.forEach((r, i) => { if (inRect(x, y, r)) { const d = Math.hypot(x - r[0], y - r[1]); if (d < bestD) { bestD = d; best = i; } } });
      if (best >= 0) t = 2 + best;
    }
    type[gy * GW + gx] = t;
  }
  // Each doorway is where the passage first reaches a cell of its own room.
  const at = (x, y) => { const gx = Math.floor((x - X0) / CELL), gy = Math.floor((y - Y0) / CELL); return gx < 0 || gy < 0 || gx >= GW || gy >= GH ? 0 : type[gy * GW + gx]; };
  entries.forEach((e, i) => {
    let p = null;
    for (let k = 0; k <= 600; k++) { const t = k / 600, x = e.from[0] + (e.to[0] - e.from[0]) * t, y = e.from[1] + (e.to[1] - e.from[1]) * t; if (at(x, y) === 2 + i) { p = [x, y]; break; } }
    // A corridor can run straight through a room (the cafeteria), so the passage never
    // meets the room's own floor. Use the room cell nearest the entry point instead.
    let approach = null;
    if (!p) {
      // Pick the room-floor cell nearest the entry that borders open corridor, and walk in from that side.
      let bd = Infinity; p = [e.x, e.y];
      const open = (gx, gy) => [0, 1, 2, 3].every(k => { const ax = gx + (k % 2 ? 0 : k - 1), ay = gy + (k % 2 ? k - 2 : 0); return ax >= 0 && ay >= 0 && ax < GW && ay < GH && type[ay * GW + ax] === 1; });
      for (let gy = 1; gy < GH - 1; gy++) for (let gx = 1; gx < GW - 1; gx++) if (type[gy * GW + gx] === 2 + i) {
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          // The neighbour three cells out must be corridor with corridor all round it, so a player can stand there.
          const cx = gx - ox, cy = gy - oy, sx = gx - 3 * ox, sy = gy - 3 * oy;
          if (type[cy * GW + cx] !== 1 || sx < 1 || sy < 1 || sx >= GW - 1 || sy >= GH - 1 || !open(sx, sy)) continue;
          // ...and the opening must be wider than one cell, or the player's shoulders catch the frame.
          const side = (ax, ay) => type[(ay + ox) * GW + ax + oy] > 0 && type[(ay - ox) * GW + ax - oy] > 0;
          if (!side(gx, gy) || !side(cx, cy)) continue;
          const x = X0 + (gx + .5) * CELL, y = Y0 + (gy + .5) * CELL, d = Math.hypot(x - e.x, y - e.y);
          if (d < bd) { bd = d; p = [x + ox * CELL, y + oy * CELL]; approach = [X0 + (sx + .5) * CELL, Y0 + (sy + .5) * CELL]; }
        }
      }
    }
    doorways[i] = { x: p[0], y: p[1], from: e.from, to: e.to, approach };
  });
  return { type, doorways };
}
function cellType(grid, x, y) {
  const gx = Math.floor((x - X0) / CELL), gy = Math.floor((y - Y0) / CELL);
  if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) return 0;
  return grid.type[gy * GW + gx];
}
// Moving between a corridor and a room is only allowed through that room's doorway.
function transitionOk(grid, a, b, x, y) {
  if (a === b) return true;
  if (!a || !b) return false;
  const room = a >= 2 ? a - 2 : b - 2, other = a >= 2 ? b : a;
  if (other !== 1) return false;
  const d = grid.doorways[room];
  return Math.hypot(x - d.x, y - d.y) <= DOOR_R + 3;
}

// ---------- textures ----------
function canvasTexture(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
const lockerTexture = () => canvasTexture(128, 256, (c, w, h) => {
  c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);                  // upper wall
  c.fillStyle = '#d8cdb0'; c.fillRect(0, 70, w, 6);                  // trim
  const top = 82; c.fillStyle = '#2f5f8f'; c.fillRect(0, top, w, h - top);
  for (let i = 0; i < 2; i++) {
    const x = i * 64; c.strokeStyle = '#1d3e60'; c.lineWidth = 3; c.strokeRect(x + 2, top + 2, 60, h - top - 8);
    c.fillStyle = '#244c74'; for (let v = 0; v < 4; v++) c.fillRect(x + 14, top + 12 + v * 7, 34, 3);
    c.fillStyle = '#c9d3dc'; c.fillRect(x + 48, top + 70, 5, 16);
    c.fillStyle = '#e9edf0'; c.fillRect(x + 14, top + 44, 16, 8);
  }
  c.fillStyle = '#3d3a36'; c.fillRect(0, h - 8, w, 8);                // base board
}, true);
const floorTexture = () => canvasTexture(128, 128, (c, w, h) => {
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? '#e8e1cf' : '#d7cfb8'; c.fillRect(x * 32, y * 32, 32, 32); }
  c.globalAlpha = .08; c.fillStyle = '#000'; for (let i = 0; i < 300; i++) c.fillRect(Math.random() * w, Math.random() * h, 1, 1);
}, true);
const ceilingTexture = () => canvasTexture(128, 128, (c, w, h) => {
  c.fillStyle = '#f1efe8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9d6cc'; c.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 32); c.lineTo(w, i * 32); c.stroke(); }
  c.fillStyle = '#fffbea'; c.fillRect(36, 36, 56, 24); c.fillStyle = '#ffffff'; c.fillRect(40, 40, 48, 16);
}, true);
function signTexture(text, highlight) {
  return canvasTexture(512, 128, (c, w, h) => {
    c.fillStyle = highlight ? '#f2c14e' : '#234544'; c.beginPath(); c.roundRect ? c.roundRect(6, 6, w - 12, h - 12, 18) : c.rect(6, 6, w - 12, h - 12); c.fill();
    c.strokeStyle = highlight ? '#7a5a12' : '#fff4d8'; c.lineWidth = 5; c.stroke();
    c.fillStyle = highlight ? '#2b2410' : '#fff4d8'; c.font = 'bold 56px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let size = 56; while (c.measureText(text).width > w - 50 && size > 24) { size -= 2; c.font = `bold ${size}px Georgia, serif`; }
    c.fillText(text, w / 2, h / 2 + 2);
  });
}
function nameTexture(text) {
  return canvasTexture(256, 64, (c, w, h) => {
    c.fillStyle = '#102826cc'; c.beginPath(); c.roundRect ? c.roundRect(4, 8, w - 8, h - 16, 20) : c.rect(4, 8, w - 8, h - 16); c.fill();
    c.fillStyle = '#fff4d8'; c.font = 'bold 30px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 1);
  });
}

// ---------- geometry ----------
function wallGeometry(grid, map) {
  const groups = new Map(); // material key -> arrays
  const push = (key, quad) => { if (!groups.has(key)) groups.set(key, []); groups.get(key).push(quad); };
  const T = (gx, gy) => (gx < 0 || gy < 0 || gx >= GW || gy >= GH) ? 0 : grid.type[gy * GW + gx];
  const needsWall = (t, u, mx, my) => t > 0 && (u === 0 || (u !== t && !transitionOk(grid, t, u, mx, my)));
  // Horizontal boundaries (faces pointing ±z), merged into runs along x.
  for (let gy = 0; gy <= GH; gy++) for (const dir of [1, -1]) {
    let run = null;
    const flush = () => { if (run) { push(run.key, { x0: run.x0, x1: run.x1, y: run.y, axis: 'x', n: dir }); run = null; } };
    for (let gx = 0; gx <= GW; gx++) {
      const t = dir === 1 ? T(gx, gy) : T(gx, gy - 1), u = dir === 1 ? T(gx, gy - 1) : T(gx, gy);
      const y = Y0 + gy * CELL, mx = X0 + (gx + .5) * CELL;
      const wall = gx < GW && needsWall(t, u, mx, y), key = wall ? (t === 1 ? 'lockers' : 'room' + (t - 2)) : null;
      if (wall && run && run.key === key) run.x1 = X0 + (gx + 1) * CELL;
      else { flush(); if (wall) run = { key, x0: X0 + gx * CELL, x1: X0 + (gx + 1) * CELL, y }; }
    }
    flush();
  }
  // Vertical boundaries (faces pointing ±x), merged into runs along z.
  for (let gx = 0; gx <= GW; gx++) for (const dir of [1, -1]) {
    let run = null;
    const flush = () => { if (run) { push(run.key, { x0: run.y0, x1: run.y1, y: run.x, axis: 'z', n: dir }); run = null; } };
    for (let gy = 0; gy <= GH; gy++) {
      const t = dir === 1 ? T(gx, gy) : T(gx - 1, gy), u = dir === 1 ? T(gx - 1, gy) : T(gx, gy);
      const x = X0 + gx * CELL, my = Y0 + (gy + .5) * CELL;
      const wall = gy < GH && needsWall(t, u, x, my), key = wall ? (t === 1 ? 'lockers' : 'room' + (t - 2)) : null;
      if (wall && run && run.key === key) run.y1 = Y0 + (gy + 1) * CELL;
      else { flush(); if (wall) run = { key, y0: Y0 + gy * CELL, y1: Y0 + (gy + 1) * CELL, x }; }
    }
    flush();
  }
  const meshes = [];
  const lockerMat = new THREE.MeshLambertMaterial({ map: lockerTexture() });
  for (const [key, quads] of groups) {
    const pos = [], uv = [], nor = [];
    for (const q of quads) {
      const len = q.x1 - q.x0, u1 = key === 'lockers' ? len / 28 : len / 20;
      // Corners: a (start bottom), b (end bottom), c (end top), d (start top)
      const P = q.axis === 'x'
        ? [[q.x0, 0, q.y], [q.x1, 0, q.y], [q.x1, HEIGHT, q.y], [q.x0, HEIGHT, q.y]]
        : [[q.y, 0, q.x0], [q.y, 0, q.x1], [q.y, HEIGHT, q.x1], [q.y, HEIGHT, q.x0]];
      const N = q.axis === 'x' ? [0, 0, q.n] : [q.n, 0, 0];
      const tri = [0, 1, 2, 0, 2, 3], UV = [[0, 0], [u1, 0], [u1, 1], [0, 1]];
      for (const k of tri) { pos.push(...P[k]); uv.push(...UV[k]); nor.push(...N); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const roomIndex = key.startsWith('room') ? +key.slice(4) : -1;
    const mat = roomIndex < 0 ? lockerMat : new THREE.MeshLambertMaterial({ color: map.roomColors[roomIndex] || '#d9cfb4', side: THREE.DoubleSide });
    if (roomIndex < 0) mat.side = THREE.DoubleSide;
    meshes.push(new THREE.Mesh(g, mat));
  }
  return meshes;
}

// ---------- shortest paths on the corridor graph ----------
function makeGraph(map) {
  const pts = [...map.nodes, ...map.centers], edges = [...map.joins, ...map.doors.map((d, i) => [d, map.nodes.length + i])];
  const adj = pts.map(() => []);
  for (const [a, b] of edges) { const d = Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]); adj[a].push([b, d]); adj[b].push([a, d]); }
  return { pts, adj, edges, corridorCount: map.nodes.length };
}
function shortest(graph, from, to, corridorsOnly) {
  const n = graph.pts.length, dist = new Array(n).fill(Infinity), prev = new Array(n).fill(-1), done = new Set();
  dist[from] = 0;
  while (true) {
    let u = -1; for (let i = 0; i < n; i++) if (!done.has(i) && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || dist[u] === Infinity || u === to) break;
    done.add(u);
    for (const [v, d] of graph.adj[u]) { if (corridorsOnly && v >= graph.corridorCount) continue; if (dist[u] + d < dist[v]) { dist[v] = dist[u] + d; prev[v] = u; } }
  }
  const path = []; for (let v = to; v >= 0; v = prev[v]) path.unshift(v);
  return path[0] === from ? path : [from];
}
// Shortest path from the player's actual spot: both ends of the hallway segment they stand on
// are starting points, each costing the distance to walk there.
function shortestFromPoint(graph, x, y, to) {
  let edge = null, bd = Infinity;
  for (const [a, b] of graph.edges) {
    const [ax, ay] = graph.pts[a], [bx, by] = graph.pts[b], d = segDist(x, y, ax, ay, bx, by);
    if (d < bd) { bd = d; edge = [a, b]; }
  }
  const n = graph.pts.length, dist = new Array(n).fill(Infinity), prev = new Array(n).fill(-1), done = new Set();
  for (const v of edge) dist[v] = Math.hypot(graph.pts[v][0] - x, graph.pts[v][1] - y);
  while (true) {
    let u = -1; for (let i = 0; i < n; i++) if (!done.has(i) && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || dist[u] === Infinity || u === to) break;
    done.add(u);
    for (const [v, d] of graph.adj[u]) if (dist[u] + d < dist[v]) { dist[v] = dist[u] + d; prev[v] = u; }
  }
  const path = []; for (let v = to; v >= 0; v = prev[v]) path.unshift(v);
  return path;
}
function nearestCorridorNode(graph, x, y) {
  let best = 0, bd = Infinity;
  for (let i = 0; i < graph.corridorCount; i++) { const d = Math.hypot(graph.pts[i][0] - x, graph.pts[i][1] - y); if (d < bd) { bd = d; best = i; } }
  return best;
}

// ---------- open / close ----------
function open(opts) {
  if (state) close(true);
  const map = opts.map, grid = buildGrid(map), graph = makeGraph(map);
  const root = document.createElement('div'); root.id = 'school3d'; root.className = 'school3d';
  root.innerHTML = `
    <canvas class="s3-view" tabindex="0" aria-label="3D school hallway"></canvas>
    <div class="s3-top"><div class="s3-goal"><small>Next stop</small><b class="s3-dest"></b></div><div class="s3-timer" role="timer"></div></div>
    <div class="s3-compass" aria-hidden="true"><span>▲</span></div>
    <div class="s3-cross" aria-hidden="true"></div>
    <div class="s3-prompt" role="status"></div>
    <div class="s3-help"></div>
    <div class="s3-stick" aria-hidden="true"><i></i></div>
    <div class="s3-btns"><button class="s3-talk" hidden>Talk</button><button class="s3-auto">Auto-walk</button><button class="s3-exit">Leave 3D</button></div>`;
  document.body.append(root);
  const canvas = root.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: (window.devicePixelRatio || 1) < 2, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#e9e3d2'); scene.fog = new THREE.Fog('#e9e3d2', 140, 420);
  const camera = new THREE.PerspectiveCamera(72, 1, 0.5, 900); camera.rotation.order = 'YXZ';
  scene.add(new THREE.HemisphereLight('#fff8e8', '#8f8778', 1.6));
  const sun = new THREE.DirectionalLight('#ffffff', .6); sun.position.set(.4, 1, .25); scene.add(sun);

  // Floor and ceiling over the whole building; room floors on top.
  const W = X1 - X0, H = Y1 - Y0;
  const floorTex = floorTexture(); floorTex.repeat.set(W / 16, H / 16);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshLambertMaterial({ map: floorTex }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(X0 + W / 2, 0, Y0 + H / 2); scene.add(floor);
  const ceilTex = ceilingTexture(); ceilTex.repeat.set(W / 32, H / 32);
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: ceilTex }));
  ceiling.rotation.x = Math.PI / 2; ceiling.position.set(X0 + W / 2, HEIGHT, Y0 + H / 2); scene.add(ceiling);
  map.rects.forEach(([cx, cy, w, h], i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w - 2, h - 2), new THREE.MeshLambertMaterial({ color: map.floorColors[i] || '#cdb894' }));
    m.rotation.x = -Math.PI / 2; m.position.set(cx, .05, cy); scene.add(m);
  });
  for (const m of wallGeometry(grid, map)) scene.add(m);

  // Door frames, signs and the glowing doorway of the destination.
  const signs = [], frameMat = new THREE.MeshLambertMaterial({ color: '#6e4b2d' });
  let destGlow = null, destRing = null;
  map.rects.forEach((r, i) => {
    const d = grid.doorways[i], dirx = d.to[0] - d.from[0], diry = d.to[1] - d.from[1], len = Math.hypot(dirx, diry) || 1;
    const nx = dirx / len, ny = diry / len, px = -ny, py = nx, angle = Math.atan2(nx, ny);
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(1.6, HEIGHT * .78, 1.6), frameMat);
      post.position.set(d.x + px * side * (DOOR_R + .6), HEIGHT * .39, d.y + py * side * (DOOR_R + .6)); scene.add(post);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(DOOR_R * 2 + 3, 1.6, 1.6), frameMat);
    lintel.position.set(d.x, HEIGHT * .78, d.y); lintel.rotation.y = angle + Math.PI / 2; scene.add(lintel);
    const isDest = i === opts.dest;
    const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTexture(map.rooms[i], isDest), depthWrite: false }));
    sign.scale.set(isDest ? 26 : 22, isDest ? 6.5 : 5.5, 1);
    sign.position.set(d.x - nx * 3, HEIGHT - 5, d.y - ny * 3); scene.add(sign); signs.push(sign);
    if (isDest) {
      destGlow = new THREE.Mesh(new THREE.PlaneGeometry(DOOR_R * 2, HEIGHT * .76), new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
      destGlow.position.set(d.x + nx * 1.5, HEIGHT * .38, d.y + ny * 1.5); destGlow.rotation.y = angle; scene.add(destGlow);
      destRing = new THREE.Mesh(new THREE.RingGeometry(5, 7, 32), new THREE.MeshBasicMaterial({ color: '#f2c14e', transparent: true, opacity: .8, depthWrite: false }));
      destRing.rotation.x = -Math.PI / 2; destRing.position.set(d.x - nx * 6, .3, d.y - ny * 6); scene.add(destRing);
    }
  });

  // Breadcrumb guide along the shortest route to class.
  const crumbGeo = new THREE.CircleGeometry(1.3, 12), crumbMat = new THREE.MeshBasicMaterial({ color: '#f2c14e', transparent: true, opacity: .85, depthWrite: false });
  const crumbs = new THREE.InstancedMesh(crumbGeo, crumbMat, 80); crumbs.count = 0; scene.add(crumbs);

  // Classmates: hand-drawn characters as camera-facing cutouts with name tags.
  const npcs = (opts.npcs || []).map((n, k) => {
    const tex = new THREE.CanvasTexture(n.canvas); tex.colorSpace = THREE.SRGBColorSpace;
    const body = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, alphaTest: .1 })); body.scale.set(14, 28, 1);
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: nameTexture(n.name), depthWrite: false })); tag.scale.set(11, 2.75, 1);
    scene.add(body, tag);
    const start = (k * 5 + 3) % map.nodes.length;
    return { ...n, body, tag, x: map.nodes[start][0], y: map.nodes[start][1], path: [], wait: Math.random() * 2, speed: 26 + Math.random() * 14, phase: Math.random() * 6 };
  });

  const player = { x: opts.start.x, y: opts.start.y, yaw: 0, pitch: -.05, zone: cellType(grid, opts.start.x, opts.start.y) };
  // Start just outside the room you are leaving, facing the corridor.
  if (player.zone !== 1) {
    const room = player.zone >= 2 ? player.zone - 2 : opts.fromRoom;
    const d = grid.doorways[room ?? 0];
    if (d) { player.x = d.from[0]; player.y = d.from[1]; player.zone = cellType(grid, player.x, player.y); }
  }
  {
    const path = routeFrom(player.x, player.y);
    const next = path[1] || path[0]; if (next) player.yaw = Math.atan2(-(next[0] - player.x), -(next[1] - player.y));
  }
  function routeFrom(x, y) {
    const target = map.nodes.length + opts.dest;
    const nodes = shortestFromPoint(graph, x, y, target).map(i => graph.pts[i]);
    // Use the room's doorway instead of its centre for the last leg.
    const d = grid.doorways[opts.dest]; nodes[nodes.length - 1] = [d.x, d.y];
    if (d.approach) nodes.splice(nodes.length - 1, 0, d.approach);
    // Drop waypoints already reached (corridors are wide) or already behind us on the way to the next one.
    while (nodes.length > 1) {
      const [a, b] = nodes, ab = [b[0] - a[0], b[1] - a[1]], ap = [x - a[0], y - a[1]];
      const onLeg = ab[0] * ap[0] + ab[1] * ap[1] > 0 && segDist(x, y, a[0], a[1], b[0], b[1]) < CORRIDOR_R * .6;
      if (Math.hypot(ap[0], ap[1]) < 9 || onLeg) nodes.shift(); else break;
    }
    return [[x, y], ...nodes];
  }

  const keys = new Set(), stick = { id: null, ox: 0, oy: 0, dx: 0, dy: 0 }, look = { id: null, x: 0, y: 0 };
  let talkTarget = null, last = performance.now(), crumbTimer = 0, arrived = false, wrongRoomNote = -1, frame = 0;
  const ui = sel => root.querySelector(sel);
  ui('.s3-dest').textContent = map.rooms[opts.dest];
  const touch = matchMedia('(pointer: coarse)').matches;
  ui('.s3-help').textContent = touch ? 'Left thumb: move · Right thumb: look' : 'WASD or arrows to move · click and move the mouse to look · Shift to run · E to talk';

  const sens = () => (opts.sensitivity ? opts.sensitivity() : 1);
  const paused = () => !!(opts.isPaused && opts.isPaused());
  function onKey(e) {
    if (paused()) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Shift', 'q'].includes(k)) { e.preventDefault(); e.stopPropagation(); if (e.type === 'keydown') keys.add(k); else keys.delete(k); }
    if (e.type === 'keydown' && k === 'e' && talkTarget) { e.preventDefault(); e.stopPropagation(); talk(); }
    if (e.type === 'keydown' && k === 'Escape' && document.pointerLockElement === canvas) document.exitPointerLock();
  }
  addEventListener('keydown', onKey, true); addEventListener('keyup', onKey, true);
  const clearKeys = () => keys.clear(); addEventListener('blur', clearKeys);

  canvas.addEventListener('click', () => { if (!touch && !paused() && canvas.requestPointerLock) { try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch {} } canvas.focus(); });
  function onMouse(e) { if (document.pointerLockElement === canvas && !paused()) { player.yaw -= e.movementX * .0024 * sens(); player.pitch = Math.max(-1.1, Math.min(1.1, player.pitch - e.movementY * .0024 * sens())); } }
  addEventListener('mousemove', onMouse);
  // Mouse drag to look when pointer lock is not available (for example inside an embedded frame).
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && document.pointerLockElement !== canvas) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; canvas.setPointerCapture(e.pointerId); return; }
    if (e.pointerType !== 'touch') return;
    const r = canvas.getBoundingClientRect();
    if (e.clientX - r.left < r.width * .45 && stick.id === null) { stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.dx = stick.dy = 0; const s = ui('.s3-stick'); s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px'; s.classList.add('on'); }
    else if (look.id === null) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; }
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId === stick.id) { let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const l = Math.hypot(dx, dy), max = 50; if (l > max) { dx *= max / l; dy *= max / l; } stick.dx = dx / max; stick.dy = dy / max; ui('.s3-stick i').style.transform = `translate(${dx}px,${dy}px)`; }
    else if (e.pointerId === look.id) { const k = e.pointerType === 'touch' ? .006 : .004; player.yaw -= (e.clientX - look.x) * k * sens(); player.pitch = Math.max(-1.1, Math.min(1.1, player.pitch - (e.clientY - look.y) * k * sens())); look.x = e.clientX; look.y = e.clientY; }
  });
  const endPointer = e => { if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; ui('.s3-stick').classList.remove('on'); ui('.s3-stick i').style.transform = ''; } if (e.pointerId === look.id) look.id = null; };
  canvas.addEventListener('pointerup', endPointer); canvas.addEventListener('pointercancel', endPointer);

  function talk() { if (!talkTarget) return; if (document.pointerLockElement) document.exitPointerLock(); keys.clear(); opts.onTalk && opts.onTalk(talkTarget.id); }
  ui('.s3-talk').onclick = talk;
  ui('.s3-auto').onclick = () => { const p = { x: player.x, y: player.y }; close(); opts.onAutoWalk && opts.onAutoWalk(p); };
  ui('.s3-exit').onclick = () => { const p = { x: player.x, y: player.y }; close(); opts.onExit && opts.onExit(p); };

  function resize() { const w = root.clientWidth, h = root.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  const ro = new ResizeObserver(resize); ro.observe(root); resize();

  function tryMove(nx, ny) {
    // Check the centre and four points on the player's radius.
    const pts = [[nx, ny], [nx + PLAYER_R, ny], [nx - PLAYER_R, ny], [nx, ny + PLAYER_R], [nx, ny - PLAYER_R]];
    for (const [x, y] of pts) { const t = cellType(grid, x, y); if (!t || !transitionOk(grid, player.zone, t, x, y)) return false; }
    player.x = nx; player.y = ny; const z = cellType(grid, nx, ny); if (z) player.zone = z; return true;
  }

  function updateNpcs(dt, now) {
    for (const n of npcs) {
      if (n.wait > 0) n.wait -= dt;
      else {
        if (!n.path.length) { const from = nearestCorridorNode(graph, n.x, n.y), to = Math.floor(Math.random() * map.nodes.length); n.path = shortest(graph, from, to, true).map(i => graph.pts[i]); if (Math.random() < .4) n.wait = 1 + Math.random() * 2.5; }
        const t = n.path[0];
        if (t) { const dx = t[0] - n.x, dy = t[1] - n.y, d = Math.hypot(dx, dy), step = n.speed * dt; if (d <= step) { n.x = t[0]; n.y = t[1]; n.path.shift(); } else { n.x += dx / d * step; n.y += dy / d * step; } }
      }
      const moving = n.wait <= 0 && n.path.length, bob = moving ? Math.abs(Math.sin(now / 170 + n.phase)) * .7 : 0;
      n.body.position.set(n.x, 14 + bob, n.y); n.tag.position.set(n.x, 30.5 + bob, n.y);
    }
  }

  function loop(now) {
    if (!state || state.root !== root) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; frame++;
    if (!paused() && !arrived) {
      // Movement relative to where the player faces.
      let f = 0, r = 0;
      if (keys.has('w') || keys.has('ArrowUp')) f += 1; if (keys.has('s') || keys.has('ArrowDown')) f -= 1;
      if (keys.has('d')) r += 1; if (keys.has('a')) r -= 1;
      // Without pointer lock, left/right arrows turn so keyboard-only players can steer.
      if (keys.has('ArrowLeft')) { if (document.pointerLockElement === canvas) r -= 1; else player.yaw += 2.2 * dt; }
      if (keys.has('ArrowRight')) { if (document.pointerLockElement === canvas) r += 1; else player.yaw -= 2.2 * dt; }
      if (stick.id !== null) { f -= stick.dy; r += stick.dx; }
      const len = Math.hypot(f, r);
      if (len > .05) {
        const speed = WALK * (keys.has('Shift') ? SPRINT : 1) * Math.min(1, len) * dt / Math.max(1, len);
        const sx = -Math.sin(player.yaw), sy = -Math.cos(player.yaw), rx = Math.cos(player.yaw), ry = -Math.sin(player.yaw);
        const mx = (sx * f + rx * r) * speed, my = (sy * f + ry * r) * speed;
        // Move in small steps so fast frames cannot skip through a wall; slide along walls.
        const steps = Math.ceil(Math.hypot(mx, my) / 1.5);
        for (let k = 0; k < steps; k++) {
          const ux = mx / steps, uy = my / steps;
          if (tryMove(player.x + ux, player.y + uy) || tryMove(player.x + ux, player.y) || tryMove(player.x, player.y + uy)) continue;
          // Snagged on a corner: ease sideways a little so narrow doorways don't catch the player.
          const l = Math.hypot(ux, uy) || 1, px = -uy / l, py = ux / l;
          for (const o of [.6, -.6, 1.2, -1.2]) if (tryMove(player.x + ux * .5 + px * o, player.y + uy * .5 + py * o)) break;
        }
        opts.onMove && opts.onMove(player.x, player.y);
      }
      // Arrival: stepping through the destination doorway.
      if (player.zone === 2 + opts.dest) { arrived = true; const done = () => { close(); opts.onArrive && opts.onArrive(opts.dest); }; if (opts.reduceMotion && opts.reduceMotion()) done(); else { root.classList.add('arrive'); setTimeout(done, 260); } }
      else if (player.zone >= 2 && player.zone - 2 !== wrongRoomNote) { wrongRoomNote = player.zone - 2; flash(`This is ${map.rooms[wrongRoomNote]}. Your next stop is ${map.rooms[opts.dest]}.`); }
      else if (player.zone === 1) wrongRoomNote = -1;
    }
    updateNpcs(dt, now);
    // Nearest classmate in front of the player who is free to talk.
    talkTarget = null; let best = TALK_RANGE;
    const fx = -Math.sin(player.yaw), fy = -Math.cos(player.yaw);
    for (const n of npcs) { const dx = n.x - player.x, dy = n.y - player.y, d = Math.hypot(dx, dy); if (d < best && (dx * fx + dy * fy) / (d || 1) > .25 && (!opts.canTalk || opts.canTalk(n.id))) { best = d; talkTarget = n; } }
    const tb = ui('.s3-talk'); tb.hidden = !talkTarget; if (talkTarget) tb.textContent = 'Talk to ' + talkTarget.name + (touch ? '' : ' (E)');
    if (!flashUntil || now > flashUntil) ui('.s3-prompt').textContent = talkTarget ? (touch ? 'Tap Talk to chat with ' : 'Press E to talk with ') + talkTarget.name : '';
    // Route guide every half second.
    crumbTimer -= dt;
    let route = state.route;
    if (crumbTimer <= 0) {
      crumbTimer = .5; route = state.route = routeFrom(player.x, player.y);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)); let n = 0, carry = 8;
      for (let k = 0; k < route.length - 1 && n < 80; k++) {
        const [ax, ay] = route[k], [bx, by] = route[k + 1], l = Math.hypot(bx - ax, by - ay);
        for (let d = carry; d < l && n < 80; d += 9) { m.compose(new THREE.Vector3(ax + (bx - ax) * d / l, .2, ay + (by - ay) * d / l), q, new THREE.Vector3(1, 1, 1)); crumbs.setMatrixAt(n++, m); carry = d + 9 - l; }
        if (l < carry) carry -= l;
      }
      crumbs.count = n; crumbs.instanceMatrix.needsUpdate = true;
    }
    // Compass arrow toward the next turn.
    if (route && route.length > 1) {
      const [tx, ty] = route[1], ang = Math.atan2(-(tx - player.x), -(ty - player.y)) - player.yaw;
      ui('.s3-compass span').style.transform = `rotate(${-ang}rad)`;
    }
    if (destGlow) { const p = .25 + .15 * Math.sin(now / 300); destGlow.material.opacity = p; destRing.scale.setScalar(1 + .1 * Math.sin(now / 250)); }
    if (frame % 6 === 0 && opts.timerText) { const t = opts.timerText(); const el = ui('.s3-timer'); el.textContent = t || ''; el.hidden = !t; el.classList.toggle('late', /^Late/.test(t || '')); }
    const bobY = (keys.size || stick.id !== null) && !(opts.reduceMotion && opts.reduceMotion()) ? Math.sin(now / 140) * .25 : 0;
    camera.position.set(player.x, EYE + bobY, player.y); camera.rotation.set(player.pitch, player.yaw, 0);
    renderer.render(scene, camera);
    state.raf = requestAnimationFrame(loop);
  }
  let flashUntil = 0;
  function flash(text) { ui('.s3-prompt').textContent = text; flashUntil = performance.now() + 2600; }

  state = { root, renderer, ro, onKey, onMouse, clearKeys, scene, route: null, routeFrom, npcs, player, raf: 0, onClose: opts.onClose };
  state.raf = requestAnimationFrame(loop);
  canvas.focus();
  return true;
}

function close(silent) {
  if (!state) return;
  const st = state; state = null;
  cancelAnimationFrame(st.raf); st.ro.disconnect();
  removeEventListener('keydown', st.onKey, true); removeEventListener('keyup', st.onKey, true); removeEventListener('mousemove', st.onMouse); removeEventListener('blur', st.clearKeys);
  if (document.pointerLockElement) document.exitPointerLock();
  st.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) { (Array.isArray(m) ? m : [m]).forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); } });
  st.renderer.dispose(); st.root.remove();
  if (!silent && st.onClose) st.onClose();
}
function playerPos() { return state ? { x: state.player.x, y: state.player.y } : null; }

// _debug is for automated tests only.
window.School3D = { supported, open, close, isOpen: () => !!state, playerPos, _debug: () => state };
