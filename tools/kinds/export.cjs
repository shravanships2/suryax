// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* 7.0.0: the pictures of the objects (the tiles of Build, the list of all objects), step 1 of 2: the models of the app itself, written out for Blender.
     NODE_PATH=/opt/node-tools/node_modules node tools/kinds/export.cjs [folder, /tmp/kinds] [kind ...]
     python3 tools/kinds/render.py [folder] [www/img/kinds] [kind ...]
   The app is opened, each kind is built as its 3D view builds it (RP.thumbs.sceneOf, RP.scene.thumbOf), and its triangles, colours and pictures are written as they stand, with the
   camera of the picture. So a picture is of the model a plan shows; a model that changes needs these two steps again (test/kinds700.test.js says which pictures are missing). */
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
// a tall or a long thing is drawn shorter than it is put on a plan, so that it can be told at 40 px (its section, its head and its foot stay true)
// 7.0.0: and the five roof types, each a small house under it (roof-concrete, roof-brick, roof-stone, roof-sheet, roof-tile)
const ROOFS = ['concrete', 'brick', 'stone', 'sheet', 'tile'].map((k) => 'roof-' + k);
const SIZES = { tower: { h: 11000 }, pole: { h: 4200 }, palm: { h: 5600, trunk: 3900 }, powerline: { l: 6000, lift: 3400 }, ohtank: { lift: 6000 }, vent: { h: 700 }, mast: { h: 1600 }, piperun: { l: 1500 } };
const out = process.argv[2] || '/tmp/kinds', only = process.argv.slice(3), PORT = 8950 + Math.floor(Math.random() * 40);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const srv = spawn('node', [path.join(__dirname, '..', 'serve.mjs'), String(PORT)], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) { try { if ((await fetch('http://localhost:' + PORT + '/index.html')).ok) break; } catch (e) { await new Promise((r) => setTimeout(r, 250)); } }
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const p = await (await b.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 1 })).newPage();
    p.on('pageerror', (e) => console.log('error', e.message));
    // the small plan of a kind is a thing of thumbs.js alone: opened to this tool only
    await p.route('**/js/thumbs.js*', async (r) => { const t = fs.readFileSync(path.join(__dirname, '../../www/js/thumbs.js'), 'utf8'); r.fulfill({ contentType: 'text/javascript', body: t.replace('function sceneOf(kind) {', 'TH.sceneOf = sceneOf;\n  function sceneOf(kind) {') }); });
    await p.goto('http://localhost:' + PORT + '/index.html?demo=1');
    await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'edit' && RP.scene.ok && RP.app.state.res && !RP.app.state.busy, null, { timeout: 120000 });
    const kinds = only.length ? only : await p.evaluate(() => RP.thumbs.kinds().filter((k) => k !== 'table' && k !== 'theirs')).then((l) => l.concat(ROOFS));
    for (const kind of kinds) {
      const d = await p.evaluate(({ kind, size }) => {
        const T = window.THREE, add = T.Object3D.prototype.add, world = RP.plan.world;
        if (size) RP.plan.world = (pl, S) => { const b = pl.blocks[pl.blocks.length - 1]; Object.assign(b, size); if (size.l) b.pts = RP.geo.round(RP.geo.rect(...RP.geo.centroid(b.pts), size.l, RP.plan.KINDS[kind].w, 0)); return world(pl, S); };
        const house = (roof) => { const pl = RP.plan.newPlan(RP.app.S, { l: 3600, w: 2900, floors: 1, faces: 180, measured: true }), H = pl.blocks[0]; H.roof = roof; H.floorH = 1150; H.par = null; pl.site.open = true; return { W: world(pl, RP.app.S), ids: [H.id], opt: { pitch: 32 } }; };
        let q; try { q = /^roof-/.test(kind) ? house(kind.slice(5)) : /^slab/.test(kind) ? house('concrete') : RP.thumbs.sceneOf(kind); } finally { RP.plan.world = world; }
        if (!q || !q.ids.length) return null;
        let grp = null;
        T.Object3D.prototype.add = function (...a) { if (this.isScene && a[0] && a[0].isGroup) grp = a[0]; return add.apply(this, a); };
        try { RP.scene.thumbOf(q.W, q.ids, 64, q.opt); } finally { T.Object3D.prototype.add = add; }
        if (!grp) return null;
        grp.updateMatrixWorld(true);
        const b64 = (a) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
        const pic = (t) => { if (!t || !t.image) return null; try { const im = t.image, w = im.width || im.videoWidth, hh = im.height; if (!w) return null; const c = document.createElement('canvas'); c.width = w; c.height = hh; const x = c.getContext('2d'); if (im.data) { const d = x.createImageData(w, hh); d.data.set(im.data.length === w * hh * 4 ? im.data : new Uint8ClampedArray(w * hh * 4)); x.putImageData(d, 0, 0); } else x.drawImage(im, 0, 0); return { url: c.toDataURL('image/png'), rep: [t.repeat.x, t.repeat.y], off: [t.offset.x, t.offset.y], flipY: t.flipY, srgb: t.colorSpace === 'srgb' }; } catch (e) { return { bad: String(e) }; } };
        const mats = [], mid = new Map(), M = (m) => { if (mid.has(m)) return mid.get(m); const i = mats.length; mid.set(m, i); mats.push({ name: m.name || '', type: m.type, color: m.color ? m.color.toArray() : null, rough: m.roughness, metal: m.metalness, opacity: m.opacity, transparent: !!m.transparent, alphaTest: m.alphaTest || 0, side: m.side, vc: !!m.vertexColors, emissive: m.emissive ? m.emissive.toArray() : null, ei: m.emissiveIntensity, map: pic(m.map), alphaMap: pic(m.alphaMap), normalMap: !!m.normalMap, hook: m.onBeforeCompile ? String(m.onBeforeCompile).length : 0, key: m.customProgramCacheKey ? String(m.customProgramCacheKey()).slice(0, 80) : '', ud: JSON.stringify(m.userData || {}).slice(0, 200), visible: m.visible }); return i; };
        const parts = [], v = new T.Vector3(), n = new T.Vector3(), mw = new T.Matrix4(), im = new T.Matrix4(), nm = new T.Matrix3(), col = new T.Color(), other = {};
        grp.traverse((o) => {
          let vis = true; for (let x = o; x; x = x.parent) if (!x.visible) vis = false;
          if (!vis) return;
          if (!o.isMesh) { if (o.isLine || o.isPoints || o.isSprite) other[o.type] = (other[o.type] || 0) + 1; if (!o.isLineSegments && !o.isLine) return; }
          const g = o.geometry, P = g && g.attributes.position; if (!P) return;
          const N = g.attributes.normal, U = g.attributes.uv, C = g.attributes.color, idx = g.index ? g.index.array : null, list = Array.isArray(o.material) ? o.material : [o.material];
          const groups = Array.isArray(o.material) && g.groups.length ? g.groups : [{ start: 0, count: idx ? idx.length : P.count, materialIndex: 0 }], times = o.isInstancedMesh ? o.count : 1;
          const range = g.drawRange || { start: 0, count: Infinity };
          for (const gr of groups) {
            const m = list[gr.materialIndex || 0]; if (!m || m.visible === false) continue;
            const s0 = Math.max(gr.start, range.start), s1 = Math.min(gr.start + gr.count, idx ? idx.length : P.count, range.start + range.count), cnt = Math.max(0, s1 - s0);
            const pos = new Float32Array(cnt * times * 3), nor = N ? new Float32Array(cnt * times * 3) : null, uv = U ? new Float32Array(cnt * times * 2) : null, cc = C || (o.isInstancedMesh && o.instanceColor) ? new Float32Array(cnt * times * 3) : null;
            let k = 0;
            for (let t = 0; t < times; t++) {
              mw.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(t, im); mw.multiply(im); }
              nm.getNormalMatrix(mw);
              for (let i = s0; i < s1; i++, k++) {
                const j = idx ? idx[i] : i;
                v.fromBufferAttribute(P, j).applyMatrix4(mw); pos[k * 3] = v.x; pos[k * 3 + 1] = v.y; pos[k * 3 + 2] = v.z;
                if (nor) { n.fromBufferAttribute(N, j).applyMatrix3(nm).normalize(); nor[k * 3] = n.x; nor[k * 3 + 1] = n.y; nor[k * 3 + 2] = n.z; }
                if (uv) { uv[k * 2] = U.getX(j); uv[k * 2 + 1] = U.getY(j); }
                if (cc) { let r = 1, gg = 1, bb = 1; if (C) { r = C.getX(j); gg = C.getY(j); bb = C.getZ(j); } if (o.isInstancedMesh && o.instanceColor) { o.getColorAt(t, col); r *= col.r; gg *= col.g; bb *= col.b; } cc[k * 3] = r; cc[k * 3 + 1] = gg; cc[k * 3 + 2] = bb; }
              }
            }
            parts.push({ name: o.name || '', line: !o.isMesh, m: M(m), n: cnt * times, pos: b64(pos), nor: nor && b64(nor), uv: uv && b64(uv), col: cc && b64(cc) });
          }
        });
        const box = new T.Box3(), fit = (q.opt && q.opt.focus) || null;
        box.setFromObject(grp.children[grp.children.length - 1]);
        return { kind, opt: q.opt || {}, box: [box.min.toArray(), box.max.toArray()], mats, parts, other };
      }, { kind, size: SIZES[kind] || null });
      if (!d) { console.log(kind, 'no picture'); continue; }
      fs.writeFileSync(path.join(out, kind + '.json'), JSON.stringify(d));
      console.log(kind, d.parts.length, 'parts,', d.parts.reduce((s, x) => s + x.n / 3, 0), 'triangles,', d.mats.length, 'materials', JSON.stringify(d.other), d.mats.map((m) => (m.name || m.type) + (m.map ? '+map' : '') + (m.hook > 30 ? '*' : '')).join(' ').slice(0, 200));
    }
  } finally { await b.close(); srv.kill(); }
})();
