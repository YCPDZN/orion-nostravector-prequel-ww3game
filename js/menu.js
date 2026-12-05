/* Main menu stage — Orion and Thomas on a black stage, posed by alignment.
   NEUTRAL (default): Orion arms crossed and wary, Thomas cautious with his rifle low.
   GOOD: Orion arms crossed, Thomas gives a thumbs up.
   EVIL: Orion grips his red sabre in both hands, Thomas arms crossed, turned away.
   Inés Alvarez stands on Orion's right when the save has her as a companion (spared at Normandy), posed by her own alignment:
   TRUE NEUTRAL: both sabres low, tips forward, watching Orion; now and then she lifts the right blade and studies its edge — she has not forgiven him.
   GOOD: right sabre resting on her shoulder, left blade's tip resting on the ground, at ease with the two of them; now and then she rolls the shoulder blade.
   EVIL: both sabres crossed before her face, glaring out from behind the blades, glow pulsing. */
(function () {
'use strict';
const { M4, Q } = OE;
const MN = GM.menu = {};
const STAGE = [0, 0, -600];
let root = null, O = null, T = null, sword = null, swordGlow = null, rifle = null, rifleGlow = null, lights = null, t = 0;
let I = null, iBlades = []; // Inés and her two sabres
const swordModel = M4.create(), rifleModel = M4.create(), sw = M4.create(), rw = M4.create();
const iModel = [M4.create(), M4.create()], iw = [M4.create(), M4.create()];

function build() {
  root = new OE.Node(); const prev = OE.scene; OE.scene = root;
  const g = new OE.Geo(); g.cyl([STAGE[0], -0.05, STAGE[2]], 3.2, 0.05, 48, { col: [0.22, 0.21, 0.2, 1], aoB: 1 });
  root.add(new OE.Node(g.build(), { mode: 1, triA: W.tex.concrete.albedo, triN: W.tex.concrete.normal, triScale: 0.4, rough: 0.7, metal: 0.1, color: [0.5, 0.48, 0.46] }));
  const Wp = A.weapons();
  O = new OE.Character(GM.assets.orion, { rim: 0.2 }); root.add(O.node);
  sword = new OE.Node(Wp.swordMesh, Wp.metalMat()); swordGlow = new OE.Node(Wp.swordGlow, { mode: 2, color: [0, 0, 0], emissive: [3.4, 0.35, 0.25] });
  swordGlow.castShadow = false; sword.add(swordGlow); sword.attach = () => M4.mul(sw, O.node.world, swordModel); O.node.add(sword);
  T = new OE.Character(GM.assets.thomas, { rim: 0.2 }); root.add(T.node);
  rifle = new OE.Node(Wp.rifleMesh, Wp.metalMat()); rifle.mat.color = [0.7, 0.7, 0.72];
  rifleGlow = new OE.Node(Wp.rifleGlow, { mode: 2, color: [0, 0, 0], emissive: [3, 2.3, 0.45] }); rifleGlow.castShadow = false; rifle.add(rifleGlow);
  rifle.attach = () => M4.mul(rw, T.node.world, rifleModel); T.node.add(rifle);
  I = new OE.Character(GM.assets.ines, { rim: 0.2 }); root.add(I.node);
  for (let k = 0; k < 2; k++) { // [right, left]: placed by hand each frame, like Orion's two-handed sabre
    const b = new OE.Node(Wp.swordMesh, Wp.metalMat()), g2 = new OE.Node(Wp.swordGlow, { mode: 2, color: [0, 0, 0], emissive: [3.0, 0.3, 1.1] });
    g2.castShadow = false; b.add(g2); b.attach = () => M4.mul(iw[k], I.node.world, iModel[k]); I.node.add(b); iBlades.push({ node: b, glow: g2 });
  }
  O.play('Idle', 0); T.play('Idle', 0); I.play('Idle', 0); T.t = 1.1; I.t = 0.6;
  lights = {
    key: { pos: [STAGE[0] - 1.2, 3.0, STAGE[2] + 3.2], color: [1, 0.93, 0.85], intensity: 4.5, range: 10 },
    fill: { pos: [STAGE[0] + 2.5, 1.5, STAGE[2] + 2.0], color: [0.6, 0.65, 0.8], intensity: 1.2, range: 8 },
    rimO: { pos: [STAGE[0] - 0.9, 2.6, STAGE[2] - 1.6], color: [1, 0.8, 0.25], intensity: 6, range: 6 },
    rimT: { pos: [STAGE[0] + 1.6, 2.6, STAGE[2] - 1.6], color: [1, 0.8, 0.25], intensity: 6, range: 6 },
    rimI: { pos: [STAGE[0] + 2.6, 2.6, STAGE[2] - 1.9], color: [1, 0.8, 0.25], intensity: 0, range: 6 },
    floor: { pos: [STAGE[0] + 0.4, 0.3, STAGE[2] + 0.6], color: [1, 0.8, 0.25], intensity: 1.0, range: 4 },
  };
  OE.scene = prev;
}

/* Orion wears the eyepatch on the menu once he has lost the eye (in the latest save, or this session) */
MN.eye = function () {
  if (GM.save && GM.save.eye) return true;
  try { const slots = JSON.parse(localStorage.getItem('orion_ww3_slots') || '[]').filter(Boolean).sort((a, b) => b.when - a.when); return !!(slots.length && slots[0].save && slots[0].save.eye); } catch (e) { return false; }
};
let eyeOn = false;
function setOrion(eye) {
  if (eye === eyeOn || !root) return; eyeOn = eye;
  const old = O; O = new OE.Character(eye ? GM.assets.orionEye : GM.assets.orion, { rim: 0.2 });
  O.node.pos = old.node.pos.slice(); O.node.rot = old.node.rot.slice ? old.node.rot.slice() : old.node.rot;
  old.node.remove(sword); O.node.add(sword); root.remove(old.node); root.add(O.node); O.play('Idle', 0);
}
/* the save the menu reflects: the game in play, else the most recent save */
MN.save = function () {
  if (GM.save && GM.save.started && GM.save.align) return GM.save;
  try {
    const slots = JSON.parse(localStorage.getItem('orion_ww3_slots') || '[]').filter(Boolean).sort((a, b) => b.when - a.when);
    if (slots.length && slots[0].save && slots[0].save.align) return slots[0].save;
  } catch (e) { }
  return null;
};
/* alignment shown on the menu: that save's (or neutral when there is none) */
MN.align = function () { const S = MN.save(); return S ? S.align : { o: 0, t: 0 }; };
MN.tier = () => GM.align.tierOf(MN.align().o);
MN.tierT = () => GM.align.tierOf(MN.align().t); // Thomas has his own alignment since Dover
MN.ines = () => { const S = MN.save(); return !!(S && S.ines === 'companion'); }; // on the menu only once she fights beside Orion
MN.tierI = () => { const S = MN.save(), a = S && S.align; let v = a && a.i; if (v === undefined && S) v = GM.align.fromChoices(S.choices).i; return GM.align.tierOf(v || 0); };

const look = (ch, bone, x, y, z) => { const q = ch.override[bone] || (ch.override[bone] = Q.create()); Q.euler(q, x, y, z); };
function armsCrossed(ch, w, high) {
  ch.modelPose(); const bi = ch.boneIndex, P = ch.mP; const c = P[bi.Chest], shR = P[bi.R_UpperArm], shL = P[bi.L_UpperArm];
  const y = c[1] + 0.02 + (high || 0);
  ch.ik(['R_UpperArm', 'R_ForeArm', 'R_Hand'], [c[0] + 0.13, y - 0.04, c[2] + 0.2], [shR[0] - 0.45, shR[1] - 0.35, shR[2] + 0.05], w);
  ch.ik(['L_UpperArm', 'L_ForeArm', 'L_Hand'], [c[0] - 0.13, y + 0.01, c[2] + 0.25], [shL[0] + 0.45, shL[1] - 0.35, shL[2] + 0.05], w);
}
function twoHandSword(ch) {
  ch.modelPose(); const bi = ch.boneIndex, P = ch.mP; const c = P[bi.Chest], shR = P[bi.R_UpperArm], shL = P[bi.L_UpperArm];
  const G = [c[0] - 0.08, c[1] - 0.46, c[2] + 0.3]; const D = OE.V.norm([-0.42, 1, 0.3]); // blade angled up past his right shoulder
  const x = OE.V.norm(OE.V.cross([0, 0, 1], D)); const yv = OE.V.cross(D, x);
  swordModel.set([x[0], x[1], x[2], 0, yv[0], yv[1], yv[2], 0, D[0], D[1], D[2], 0, G[0], G[1], G[2], 1]);
  const at = (k, off) => OE.V.add(OE.V.add(G, OE.V.sc(D, k)), off);
  ch.ik(['R_UpperArm', 'R_ForeArm', 'R_Hand'], at(0.02, [0, -0.07, -0.03]), [shR[0] - 0.45, shR[1] - 0.45, shR[2]], 1);
  ch.ik(['L_UpperArm', 'L_ForeArm', 'L_Hand'], at(-0.11, [0, -0.07, -0.03]), [shL[0] + 0.45, shL[1] - 0.45, shL[2]], 1);
}
function thumbsUp(ch) {
  ch.modelPose(); const bi = ch.boneIndex, P = ch.mP; const shR = P[bi.R_UpperArm];
  ch.ik(['R_UpperArm', 'R_ForeArm', 'R_Hand'], [shR[0] - 0.02, shR[1] - 0.06, shR[2] + 0.33], [shR[0] - 0.25, shR[1] - 0.7, shR[2] - 0.1], 1);
}

/* ---- Inés: two sabres placed by hand (grip G, blade direction D, in her model space), hands reach for the grips */
function bladeAt(m, G, D, up) {
  D = OE.V.norm(D); let x = OE.V.cross(up || [0, 0, 1], D); if (OE.V.len(x) < 1e-3) x = OE.V.cross([1, 0, 0], D); x = OE.V.norm(x);
  const y = OE.V.cross(D, x); m.set([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, D[0], D[1], D[2], 0, G[0], G[1], G[2], 1]);
}
const gripOf = (G, D) => OE.V.add(G, OE.V.sc(OE.V.norm(D), -0.05)); // the hand closes just behind the guard
const easeIO = (u) => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
const bump = (cyc, at, len) => cyc < at || cyc > at + len ? 0 : Math.sin(Math.PI * easeIO((cyc - at) / len)); // 0 → 1 → 0
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/* her sabres are long (about 1.3 m), so every pose keeps the tips off the floor */
function inesPose(ch, tier, tt) {
  ch.modelPose(); const bi = ch.boneIndex, P = ch.mP; const c = P[bi.Chest], h = P[bi.Hips], shR = P[bi.R_UpperArm], shL = P[bi.L_UpperArm];
  const breathe = Math.sin(tt * 1.3) * 0.006;
  let GR, DR, GL, DL, poleR, poleL, lift = 0;
  if (tier === 'good') {
    // right sabre resting on her shoulder, blade back over it; the left blade's tip rests on the ground before her
    const roll = bump(tt % 6.5, 5.2, 1.1); // she rolls the shoulder blade, a small lift and settle
    GR = [shR[0] + 0.06, shR[1] + 0.02 + breathe + roll * 0.06, shR[2] + 0.2]; DR = mix([-0.1, 0.35, -1], [-0.2, 0.75, -0.7], roll);
    GL = [shL[0] + 0.06, h[1] - 0.02, h[2] + 0.16]; DL = [0.12, -0.66, 0.72];
    poleR = [shR[0] - 0.4, shR[1] - 0.45, shR[2] + 0.15]; poleL = [shL[0] + 0.45, shL[1] - 0.3, shL[2] - 0.1];
  } else if (tier === 'evil') {
    // both sabres crossed in an X before her face, tips up and out
    const y = c[1] - 0.1 + breathe;
    GR = [c[0] + 0.08, y, c[2] + 0.32]; DR = [-0.85, 1, 0.25];
    GL = [c[0] - 0.08, y + 0.015, c[2] + 0.34]; DL = [0.85, 1, 0.25];
    poleR = [shR[0] - 0.55, shR[1] - 0.25, shR[2] - 0.1]; poleL = [shL[0] + 0.55, shL[1] - 0.25, shL[2] - 0.1];
  } else {
    // a low guard: both blades down and forward, ready, never quite at rest
    GR = [shR[0] - 0.04, h[1] + 0.04 + breathe, h[2] + 0.26]; DR = [-0.2, -0.55, 0.8];
    GL = [shL[0] + 0.04, h[1] + 0.06 + breathe, h[2] + 0.24]; DL = [0.2, -0.55, 0.8];
    poleR = [shR[0] - 0.45, shR[1] - 0.4, shR[2] - 0.1]; poleL = [shL[0] + 0.45, shL[1] - 0.4, shL[2] - 0.1];
    lift = bump(tt % 8, 5.6, 2.2); // every few seconds she raises the right sabre before her eyes and studies the edge
    if (lift > 0) { GR = mix(GR, [c[0] - 0.2, c[1] + 0.02, c[2] + 0.34], lift); DR = mix(DR, [-0.4, 1, 0.5], lift); poleR = mix(poleR, [shR[0] - 0.5, shR[1] - 0.2, shR[2] - 0.15], lift); }
  }
  bladeAt(iModel[0], GR, DR); bladeAt(iModel[1], GL, DL);
  ch.ik(['R_UpperArm', 'R_ForeArm', 'R_Hand'], gripOf(GR, DR), poleR, 1);
  ch.ik(['L_UpperArm', 'L_ForeArm', 'L_Hand'], gripOf(GL, DL), poleL, 1);
  return lift;
}

MN.update = function (dt) {
  if (!root) build();
  setOrion(MN.eye());
  t += dt; OE.scene = root;
  const R = OE.R, tier = MN.tier(), info = GM.align.TIERS[tier], tierT = MN.tierT(), infoT = GM.align.TIERS[tierT];
  // black stage
  R.skyOff = true; R.fogCol = [0, 0, 0]; R.fogDen = 0.035; R.sunCol = [0.12, 0.12, 0.14]; R.sky = [0.02, 0.02, 0.025]; R.ground = [0.01, 0.01, 0.01];
  for (const k of ['rimO', 'floor']) lights[k].color = info.light; lights.rimT.color = infoT.light;
  const ines = MN.ines(), tierI = MN.tierI(), infoI = GM.align.TIERS[tierI];
  lights.rimI.color = infoI.light; lights.rimI.intensity = ines ? 6 : 0;
  if (!R.lights.includes(lights.key)) for (const k in lights) R.lights.push(lights[k]);
  // place characters
  O.node.pos = [STAGE[0] - 0.05, 0, STAGE[2]]; T.node.pos = [STAGE[0] + 1.05, 0, STAGE[2] - 0.05];
  O.override = {}; T.override = {};
  const breathe = Math.sin(t * 1.3);
  // ---- Orion
  O.update(dt);
  if (tier === 'evil') {
    Q.yaw(O.node.rot, 0.12); look(O, 'Head', 6, -4 + breathe, 0); look(O, 'Chest', 4, 0, 0);
    O.update(0); twoHandSword(O); sword.visible = true;
    swordGlow.mat.emissive = info.glow.map((v) => v * (1.4 + 0.25 * Math.sin(t * 3)));
  } else {
    sword.visible = false;
    if (tier === 'good') { Q.yaw(O.node.rot, 0.18); look(O, 'Head', -3, -6, 0); look(O, 'Chest', -3, 0, 0); }
    else { Q.yaw(O.node.rot, 0.28); look(O, 'Head', 9, -16 + breathe * 2, 0); look(O, 'Chest', 2, -6, 0); } // wary: chin down, eyes away
    O.update(0); armsCrossed(O, 1);
  }
  // ---- Thomas: his own alignment (good: thumbs up, neutral: cautious, evil: arms crossed, treacherous)
  T.update(dt);
  if (tierT === 'good') {
    Q.yaw(T.node.rot, -0.22); look(T, 'Head', -4, 10, 4); rifle.visible = false;
    T.update(0); thumbsUp(T);
  } else if (tierT === 'evil') {
    Q.yaw(T.node.rot, -0.75); look(T, 'Head', 8, 42, -9); look(T, 'Chest', 0, 10, 0); rifle.visible = false; // turned away, side-eye towards Orion
    T.update(0); armsCrossed(T, 1, -0.02);
  } else {
    Q.yaw(T.node.rot, -0.3); look(T, 'Head', 4, 22 + Math.sin(t * 0.7) * 8, 0); look(T, 'Spine', 6, 0, 0); rifle.visible = true; // cautious: rifle low, glancing around
    T.update(0); A.rifleRig(T, { aim: 0.2, dir: [0.1, -0.15, 1], recoil: 0 }, rifleModel);
    rifleGlow.mat.emissive = infoT.glow;
  }
  // ---- Inés: on Thomas's far side, a half step back, her own alignment
  I.node.visible = ines;
  if (ines) {
    I.node.pos = [STAGE[0] + 2.05, 0, STAGE[2] - 0.35]; I.override = {};
    I.update(dt);
    const lifted = tierI === 'neutral' ? bump(t % 8, 5.6, 2.2) : 0; // the edge check (see inesPose): her eyes go to the blade
    if (tierI === 'good') { Q.yaw(I.node.rot, 0.0); look(I, 'Head', -2, 16, 3); look(I, 'Chest', -2, 4, 0); } // open, glancing over to the two of them
    else if (tierI === 'evil') { Q.yaw(I.node.rot, 0.08); look(I, 'Head', 10, 0, 0); look(I, 'Chest', 3, 0, 0); } // chin down, eyes on the camera over the blades
    else { Q.yaw(I.node.rot, 0.12); look(I, 'Head', 6 + lifted * 10, (30 + breathe * 2) * (1 - lifted) - lifted * 14, -4 * (1 - lifted)); look(I, 'Chest', 2, 6, 0); } // keeps Orion in sight
    I.update(0); inesPose(I, tierI, t);
    const pulse = tierI === 'evil' ? 1.4 + 0.35 * Math.sin(t * 3.4) : 1.1;
    for (const b of iBlades) b.glow.mat.emissive = infoI.glow.map((v) => v * pulse);
  }
  // camera: characters on the right two-thirds, the menu on the left
  const cam = GM.cam; cam.fov = 0.62; const asp = R.w / R.h;
  const shift = asp > 1.1 ? 0.95 : 0.5, wide = ines ? 0.5 : 0, back = ines ? 0.75 : 0; // make room for Inés on the right
  cam.pos = [STAGE[0] + 0.5 - shift + wide + Math.sin(t * 0.15) * 0.08, 1.22, STAGE[2] + 4.1 + back]; cam.target = [STAGE[0] + 0.5 - shift + wide, 0.98, STAGE[2]];
  cam.shadowCenter = STAGE;
  document.documentElement.style.setProperty('--acc', info.css);
  // HUD tags that track the characters
  const proj = (p) => { const v = R.vp; const x = v[0] * p[0] + v[4] * p[1] + v[8] * p[2] + v[12], y = v[1] * p[0] + v[5] * p[1] + v[9] * p[2] + v[13], w = v[3] * p[0] + v[7] * p[1] + v[11] * p[2] + v[15];
    return [(x / w * 0.5 + 0.5) * innerWidth, (1 - (y / w * 0.5 + 0.5)) * innerHeight]; };
  const place = (id, p) => { const el = document.getElementById(id); if (!el) return; const s = proj(p); const w = el.offsetWidth || 150;
    el.style.left = Math.max(8, Math.min(innerWidth - w - 8, s[0] - w / 2)) + 'px'; el.style.top = (s[1] - el.offsetHeight - 14) + 'px'; };
  place('tagO', [O.node.pos[0], 1.98, O.node.pos[2]]); place('tagT', [T.node.pos[0], 1.94, T.node.pos[2]]);
  const tagI = document.getElementById('tagI'); if (tagI) { tagI.style.display = ines ? '' : 'none'; if (ines) place('tagI', [I.node.pos[0], 1.88, I.node.pos[2]]); }
  for (const [id, w, tr, inf] of [['tagO', 'o', tier, info], ['tagT', 't', tierT, infoT], ['tagI', 'i', tierI, infoI]]) { const sm = document.querySelector('#' + id + ' small'); if (sm && sm.dataset.k !== tr) { sm.dataset.k = tr; sm.textContent = GM.align.label(w, tr); sm.style.color = inf.css; } }
  const cap = document.getElementById('menuAlign');
  if (cap) { const key = tier; if (cap.dataset.k !== key) { cap.dataset.k = key; cap.innerHTML = `<i style="background:${info.css};box-shadow:0 0 10px ${info.css}"></i>${GM.align.label('o', tier)}`; cap.style.color = info.css; } }
};
MN.leave = function () {
  GM.cam.fov = GM.camFov || 1.0; // give the game its own camera lens back
  if (!lights) return;
  OE.R.lights = OE.R.lights.filter((l) => !Object.values(lights).includes(l)); OE.R.skyOff = false;
};
})();
