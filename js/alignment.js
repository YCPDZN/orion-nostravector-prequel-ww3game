/* Alignment — Orion's choices shape who he becomes, and Thomas follows his lead.
   Values run from -100 (evil) to +100 (good). Both start at 0 (neutral).
   Tiers: >= +30 GOOD (blue) · between NEUTRAL (yellow) · <= -30 EVIL (red).
   Orion is always Chaotic, Thomas always Lawful (e.g. Chaotic Good / Lawful Evil). */
(function () {
'use strict';
const $ = (id) => document.getElementById(id);
const AL = window.GM.align = {};
const THOMAS_SHARE = 0.9;          // how strongly Orion's choices pull Thomas
const STEP = 35;                   // alignment change per good/evil choice
/* when Thomas makes a choice himself (Chapter II's Pilot), only Thomas's alignment moves */
AL.TIERS = {
  good: { name: 'GOOD', css: '#3d8bff', glow: [0.6, 2.2, 3.4], light: [0.3, 0.6, 1.0], trail: [0.35, 1.0, 2.2] },
  neutral: { name: 'NEUTRAL', css: '#f2c94c', glow: [3.0, 2.3, 0.45], light: [1.0, 0.8, 0.25], trail: [2.0, 1.5, 0.3] },
  evil: { name: 'EVIL', css: '#e5484d', glow: [3.4, 0.35, 0.25], light: [1.0, 0.18, 0.12], trail: [2.4, 0.25, 0.2] },
};
AL.value = (who) => {
  const a = GM.save.align || (GM.save.align = { o: 0, t: 0 });
  if (who === 'i') { if (a.i === undefined) a.i = AL.fromChoices(GM.save.choices).i; return a.i || 0; } // saves from before Inés had one: rebuild it
  return who === 't' ? a.t : a.o;
};
AL.tierOf = (v) => v >= 30 ? 'good' : v <= -30 ? 'evil' : 'neutral';
AL.tier = (who) => AL.tierOf(AL.value(who));
AL.info = (who) => AL.TIERS[AL.tier(who)];
/* Orion is chaotic by nature, Thomas lawful, Inés neutral: choices move them along good / neutral / evil only. */
AL.AXIS = { o: 'CHAOTIC', t: 'LAWFUL', i: 'NEUTRAL' };
AL.label = (who, tier) => { const w = AL.AXIS[who] ? who : 'o', n = AL.TIERS[tier || AL.tier(w)].name; return w === 'i' && n === 'NEUTRAL' ? 'TRUE NEUTRAL' : AL.AXIS[w] + ' ' + n; };

/* ---------------- one dialogue choice per chapter ----------------
   Thomas raises the dilemma; Orion picks his reply; Thomas answers. Only the current chapter's choice is live. */
const CHOICES = [
  { id: 'core', chapter: 1, title: 'The Warden\'s Core', auto: true,
    scene: 'The Iron Warden lies in pieces across the plaza. Its core still burns in the wreckage.',
    thomas: 'Commander... the core\'s still live. You can feel it humming. That\'s enough power to light half of London — or to build another one of those things. What do we do with it?',
    options: [
      { align: 'good', say: 'We destroy it. No one ever builds another Warden — not them, and not us.', reply: 'Good. Let it stay dead.', voice: ['voice/ch1_good1.mp3', 6.27, 'voice/ch1_good2.mp3', 2.59], result: 'Orion drives his sabre into the core. The light dies, and the plaza goes quiet.' },
      { align: 'neutral', say: 'Seal it up and hand it to Command. It\'s their call, not ours.', reply: 'Command will want to study it. Let\'s hope that\'s all they do.', voice: ['voice/ch1_neutral1.mp3', 4.36, 'voice/ch1_neutral2.mp3', 4.05], result: 'Thomas seals the core in a containment case for Command\'s engineers.', reward: { scrap: 500 } },
      { align: 'evil', say: 'We keep it. With power like that, nobody gives us orders again.', reply: 'Orion... what are you becoming?', voice: ['voice/ch1_evil1.mp3', 5.96, 'voice/ch1_evil2.mp3', 3.0], result: 'Orion lifts the core. Its red light spills across his armour.', reward: { scrap: 1000 } },
    ] },
  { id: 'pilot', chapter: 2, title: 'The Pilot', auto: true, chooser: 't', asker: 'pilot',
    scene: 'The Tidebreaker\'s cockpit splits open. Its pilot drags himself out of the burning wreck onto the shingle and raises his empty hands. He can\'t be much older than Thomas.',
    thomas: 'Please... I am nineteen. I did not choose this. Please.', vo: 74,
    options: [
      { align: 'good', say: 'Go. Run, and don\'t ever come back.', reply: '...Thank you. Thank you.', vo: [75, 76], result: 'He stumbles away into the smoke. Thomas watches him until he is gone.' },
      { align: 'neutral', say: 'Hands where I can see them. Command decides what happens to you.', reply: '...Yes. Yes, okay.', vo: [77, 78], result: 'Thomas binds his wrists and radios his position for pickup.', reward: { scrap: 100 } },
      { align: 'evil', say: 'You don\'t get to walk away. Not after what your lot did to the Commander.', reply: 'No — please —', vo: [79, 80], result: 'Thomas takes his kit and leaves him on the beach. Behind him, the drones are already circling.', reward: { scrap: 220 } },
    ] },
  // Chapter III: what Orion does with the woman he has just beaten. Only Orion's alignment moves.
  { id: 'talina3', chapter: 3, title: 'The Second Time', auto: true, only: 'o', asker: 'talina', when: () => GM.save.talina !== 'executed',
    scene: 'Talina is on her knees on the cobbles of the church square, her sabre out of reach. For the second time, she looks up at the man whose eye she took.',
    thomas: 'Well, Comandante? You have beaten me twice now. Finish it, or don\'t.', vo: 20, vox: 3,
    options: [
      { align: 'good', say: 'Get up, Talina. You\'re coming with me. Not as a prisoner.', reply: '...You are a fool, Orion Mascar. ...Bien. I will come.', result: 'Orion holds out his hand. After a long moment, Talina takes it.', set: { talina3: 'saved' }, vo: [21, 22] },
      { align: 'neutral', say: 'British Command will decide what you\'re owed.', reply: 'Command. Of course. It was always Command.', result: 'Thomas binds her wrists. She does not look back as the Americans lead her away.', set: { talina3: 'command' }, vo: [23, 24], reward: { scrap: 150 } },
      { align: 'evil', say: 'You should have killed me at Dover.', reply: 'I know.', result: 'The church bell is still ringing when Orion sheathes his sword.', set: { talina3: 'dead' }, vo: [25, 26], reward: { scrap: 300 } },
    ] },
  { id: 'ines', chapter: 3, title: 'The Other Sister', auto: true, only: 'o', asker: 'ines', when: () => GM.save.talina === 'executed',
    scene: 'Inés Alvarez is on her knees in the church square, both blades on the cobbles beside her. Her eyes never leave Orion.',
    thomas: 'Go on. You did it to her. Do it to me.', vo: 38, vox: 3,
    options: [
      { align: 'good', say: 'No. Enough Alvarez blood has been spilled. Fight with us instead.', reply: '...You do not get to decide what she would want. ...But I will hear you out.', result: 'Inés picks up her blades and, after a long moment, falls in beside Thomas. Thomas looks at Orion as if he has never seen him before.', set: { ines: 'companion' }, vo: [39, 40], thomasOpposite: true },
      { align: 'neutral', say: 'Command will decide what happens to you.', reply: 'Then I will wait. I am good at waiting.', result: 'The Americans take her away in chains. She watches Orion until the truck turns the corner.', set: { ines: 'command' }, vo: [41, 42], reward: { scrap: 150 } },
      { align: 'evil', say: 'Then go and find her.', reply: 'Talina —', result: 'Inés falls beside her blades in the church square, and the bell tower goes quiet.', set: { ines: 'dead' }, vo: [43, 44], reward: { scrap: 300 } },
    ] },
  { id: 'rubble', chapter: 4, title: 'Survivors in the Rubble', level: '4b', pos: [-7.2, 0, 52], vox: 4, vo: 14,
    scene: 'A collapsed apartment block. Somewhere under the concrete, someone is knocking.',
    thomas: 'There\'s people under there, Commander — a mother and her little girl. If we dig, the machines will hear us.',
    options: [
      { align: 'good', say: 'Then let them hear us. Start digging.', reply: 'That\'s why we fight. Not for Command — for them.', result: 'The girl clings to Thomas until her mother pulls her away.', vo: [15, 16] },
      { align: 'neutral', say: 'Mark it for the rescue teams. We can\'t stop.', reply: 'Command will send someone... if there\'s anyone left to send.', result: 'Orion sprays a beacon mark on the rubble and moves on.', vo: [17, 18] },
      { align: 'evil', say: 'Take whatever supplies they had and keep moving.', reply: '...Orion. They\'re people.', result: 'Their supplies go into Orion\'s pack. The knocking stops.', reward: { scrap: 150 }, vo: [19, 20] },
    ] },
  // Chapter IV, Part I, straight after the birth: what Orion does about Talina and their son. Only Orion's alignment moves: it is his alone.
  // (This is what lets a father turn: Orion can spare Talina at Normandy, see Croxian born, and still end the war as Chaotic Evil.)
  { id: 'family', chapter: 4, part: 1, title: 'Croxian', auto: true, only: 'o', asker: 'talina', vox: 4, when: () => GM.levelId(GM.save) === '4a',
    scene: 'The guns have gone quiet at the field hospital. Talina sits against the wall with their son wrapped in an army blanket. She has not taken her eyes off Orion.',
    thomas: 'His name is Croxian. ...Well, Orion? Are you staying with us, or going back to your war?',
    options: [
      { align: 'good', say: 'Come here. Both of you. I\'m not going anywhere.', reply: '...Then hold him. Carefully, idiota.', result: 'Orion holds his son for the first time. For a long while, nobody says anything.', set: { family: 'embraced' } },
      { align: 'neutral', say: 'I\'m calling British Command. They\'ll get you both behind the line. It\'s the safest place for him.', reply: 'Command. Always Command. ...Fine. For him.', result: 'Orion radios for an evacuation. Before dawn, a Command truck takes Talina and the baby west.', set: { family: 'command' }, reward: { scrap: 150 } },
      { align: 'evil', say: 'I can\'t do this. The war needs me more than he does.', reply: 'Then go. He will not carry your name.', result: 'Orion walks out into the snow without looking back. Talina names the boy Croxian Alvarez.', set: { family: 'abandoned' }, reward: { scrap: 300 } },
    ] },
  // Chapter V: the beaten general offers the surrender of his army for his life (Harbin or Moscow routes only)
  { id: 'surrender', chapter: 5, title: 'The Surrender', auto: true, when: () => GM.levelId(GM.save) !== '5l' && GM.heroKey !== 'thomas',
    get scene() { return (GM.boss && GM.boss.T.name.split(',')[0] || 'The general') + ' kneels before Orion, offering the surrender of his whole army in exchange for his life.'; },
    thomas: 'That\'s the whole Pact army, Orion, if we guarantee his life. It ends the war... or we end him. It\'s your call. It always was.',
    options: [
      { align: 'good', say: 'Accept. If it ends the war, he lives.', reply: 'Then it\'s over. It\'s actually over.', result: 'The order goes out. Across the front, the war machines go still.' },
      { align: 'neutral', say: 'Hand him to Command. Let a tribunal decide.', reply: 'By the book, then. Like you taught me.', result: 'He is taken into British custody. The fighting winds down, front by front.' },
      { align: 'evil', say: 'No deals. The Pact ends with him.', reply: 'This isn\'t who you were, Orion.', result: 'Orion raises his sabre. Thomas turns away.' },
    ] },
  { id: 'surrender_t', chapter: 5, title: 'The Surrender', auto: true, chooser: 't', get asker() { return GM.boss && /YI LIANG/.test(GM.boss.T.name) ? 'yi' : 'orlov'; }, when: () => GM.levelId(GM.save) !== '5l' && GM.heroKey === 'thomas',
    get scene() { return (GM.boss && GM.boss.T.name.split(',')[0] || 'The general') + ' kneels before Thomas, offering the surrender of his whole army in exchange for his life.'; },
    thomas: 'Your commander is gone, boy. The army is mine to give. My life, for the war. Decide.',
    options: [
      { align: 'good', say: 'Accept. If it ends the war, you live.', reply: '...Then it is over.', result: 'The order goes out. Across the front, the war machines go still.' },
      { align: 'neutral', say: 'You\'ll answer to a tribunal. Hands behind your head.', reply: 'As you wish.', result: 'Thomas binds his wrists and calls it in. The fighting winds down, front by front.' },
      { align: 'evil', say: 'He taught me one thing that still matters. No deals.', reply: 'Then you are just like him.', result: 'Thomas raises his rifle. The square goes quiet.' },
    ] },
];
AL.CHOICES = CHOICES;
/* several choices in a row (Chapter IV ends with the Rubble, if it was passed by, then the Garrison); ones already made are skipped */
AL.openAll = function (ids, after) { const q = [].concat(ids || []); const next = () => q.length ? AL.open(q.shift(), next) : after && after(); next(); };
const ASKER = { pilot: 'Pact Pilot', talina: 'Talina', ines: 'Inés', yi: 'Yi Liang', orlov: 'Orlov' };
AL.forChapter = (n) => { try { return CHOICES.find((c) => c.chapter === n && (!c.when || c.when())) || CHOICES.find((c) => c.chapter === n); } catch (e) { return CHOICES.find((c) => c.chapter === n); } };
const done = (id) => !!(GM.save.choices && GM.save.choices[id]);

AL.build = function () { }; // Chapter I's choice happens after the boss; later chapters will place theirs in their own levels

/* ---------------- interaction ---------------- */
AL.nearby = function (pos) {
  for (const c of CHOICES) {
    if (c.auto || !c.pos || c.chapter !== GM.save.chapter || done(c.id) || (c.level && c.level !== GM.levelId(GM.save))) continue;
    if (Math.hypot(pos[0] - c.pos[0], pos[2] - c.pos[2]) < 2.6) return { type: 'choice', id: c.id, label: 'Talk to Thomas — ' + c.title };
  }
  return null;
};
AL.markers = function (time) { // gentle white glow over undecided choice points
  for (const c of CHOICES) {
    if (c.auto || !c.pos || c.chapter !== GM.save.chapter || done(c.id) || (c.level && c.level !== GM.levelId(GM.save)) || Math.random() > 0.35) continue;
    GM.parts.emit({ pos: [c.pos[0] + (Math.random() - 0.5) * 0.5, 0.6 + Math.random() * 0.8, c.pos[2] + (Math.random() - 0.5) * 0.5], vel: [0, 0.5, 0], size: 0.035, life: 1.3, col: [2.2, 2.1, 1.8, 1], soft: 0.3 });
  }
};
let current = null, onClose = null, prevState = 'play';
const subQ_clear = () => { if (GM.clearSubs) GM.clearSubs(); };
AL.open = function (id, after) {
  const c = CHOICES.find((x) => x.id === id); if (!c || done(id)) { if (after) after(); return; }
  current = c; onClose = after || null; prevState = GM.state; GM.state = 'choice';
  if (document.pointerLockElement) document.exitPointerLock();
  const askN = ASKER[c.asker] || 'Thomas', chN = c.chooser === 't' ? 'THOMAS' : 'ORION';
  $('chTitle').textContent = c.title; $('chText').innerHTML = `<i>${c.scene}</i><div class="tline"><b>${askN}:</b> “${c.thomas}”</div>`;
  $('chResult').textContent = ''; $('chResult').style.display = 'none';
  $('chOpts').innerHTML = `<div class="orionsay">${chN}</div>` + c.options.map((o, i) => `<button class="btn chopt" data-i="${i}" style="border-color:${AL.TIERS[o.align].css}"><span class="dot" style="background:${AL.TIERS[o.align].css}"></span>“${o.say}”</button>`).join('');
  $('chOpts').querySelectorAll('.chopt').forEach((b) => b.onclick = () => choose(+b.dataset.i));
  const [VO, VD] = GM.voSet(c.vox);
  if (c.vo) GM.say(c.asker || 'thomas', c.thomas, VD(c.vo, Math.max(4, c.thomas.length * 0.06)), VO(c.vo));
  else GM.say(c.asker || 'thomas', c.thomas, Math.max(4, c.thomas.length * 0.06));
  $('chLeave').style.display = c.auto ? 'none' : ''; $('chLeave').textContent = 'STEP AWAY';
  $('choice').classList.remove('hidden');
};
/* how one choice moves the alignments. Inés has one only once Orion spares her at Normandy (she starts True Neutral);
   from then on the choices Orion and Thomas make together pull her as they pull Thomas. */
function applyChoice(a, c, o) {
  const d = o.align === 'good' ? STEP : o.align === 'evil' ? -STEP : 0, cl = (v) => Math.max(-100, Math.min(100, v));
  if (c.only === 'o') { a.o = cl(a.o + d); if (o.thomasOpposite) a.t = cl(a.t - d); } // Orion's choice; sparing Ines turns Thomas the other way
  else if (c.chooser === 't') a.t = cl(a.t + d);
  else { a.o = cl(a.o + d); a.t = cl(a.t + d * THOMAS_SHARE); if (a.i !== undefined) a.i = cl(a.i + d * THOMAS_SHARE); }
  if (c.id === 'ines' && o.align === 'good') a.i = 0; // she joins
  return a;
}
/* alignment is decided entirely by the choices made: rebuild it from a set of choices, in story order (used when a replay undoes some) */
AL.fromChoices = function (choices) {
  const a = { o: 0, t: 0 };
  for (const c of CHOICES) { const k = choices && choices[c.id]; const o = k && c.options.find((x) => x.align === k); if (o) applyChoice(a, c, o); }
  return a;
};
function choose(i) {
  const c = current, o = c.options[i]; const S = GM.save;
  AL.value('i'); // an older save gets Inés's alignment from its earlier choices, before this one counts
  S.choices = S.choices || {}; S.choices[c.id] = o.align;
  const a = S.align || (S.align = { o: 0, t: 0 });
  const before = [AL.tier('o'), AL.tier('t'), AL.tier('i')];
  if (o.set) Object.assign(S, o.set); // what this choice decided, for later chapters
  applyChoice(a, c, o);
  if (o.reward) {
    if (o.reward.scrap) S.scrap += o.reward.scrap;
    if (o.reward.stims) GM.player.stims += o.reward.stims;
  }
  GM.audio.ui();
  $('chOpts').innerHTML = ''; $('chResult').style.display = '';
  const tSay = c.chooser === 't' ? 'Thomas' : 'Orion', tRep = ASKER[c.asker] || 'Thomas';
  $('chResult').innerHTML = `<div class="tline"><b class="o">${tSay}:</b> “${o.say}”</div><div class="tline"><b>${tRep}:</b> “${o.reply}”</div><div class="res">${o.result}</div>` +
    (o.reward ? `<div class="rw">${o.reward.scrap ? '+' + o.reward.scrap + ' scrap ' : ''}${o.reward.stims ? '+' + o.reward.stims + ' stim' + (o.reward.stims > 1 ? 's' : '') : ''}</div>` : '') +
    `<div class="al">${chip('ORION', 'o')} ${chip('THOMAS', 't')}</div>`;
  $('chLeave').style.display = ''; $('chLeave').textContent = 'CONTINUE';
  subQ_clear();
  if (o.voice) { GM.say('orion', o.say, o.voice[1] + 0.6, o.voice[0]); GM.say('thomas', o.reply, o.voice[3] + 0.8, o.voice[2]); } // recorded lines
  else { const v = o.vo || [], [VO, VD] = GM.voSet(c.vox); GM.say(c.chooser === 't' ? 'thomas' : 'orion', o.say, VD(v[0], Math.max(3, o.say.length * 0.055)), VO(v[0])); GM.say(c.asker || 'thomas', o.reply, VD(v[1], Math.max(3, o.reply.length * 0.065)), VO(v[1])); }
  const after = [AL.tier('o'), AL.tier('t'), AL.tier('i')];
  if (after[0] !== before[0]) GM.pendingAlignBanner = 'o';
  else if (after[1] !== before[1]) GM.pendingAlignBanner = 't';
  else if (after[2] !== before[2] && S.ines === 'companion' && c.id !== 'ines') GM.pendingAlignBanner = 'i';
  AL.hud(true);
}
function chip(name, who) { const t = AL.info(who); return `<span class="alchip"><i style="background:${t.css};box-shadow:0 0 8px ${t.css}"></i>${name} <b style="color:${t.css}">${AL.label(who)}</b></span>`; }
AL.chip = chip;
function close() {
  $('choice').classList.add('hidden'); GM.state = prevState === 'choice' ? 'play' : prevState; current = null;
  if (GM.pendingAlignBanner) { const w = GM.pendingAlignBanner; GM.pendingAlignBanner = null; const t = AL.info(w); GM.hud.toast(({ o: 'ORION', t: 'THOMAS', i: 'INÉS' })[w] + ' IS NOW ' + AL.label(w)); }
  const cb = onClose; onClose = null; if (cb) cb(); else if (GM.ui && GM.ui.lock) GM.ui.lock();
}
$('chLeave').onclick = () => { GM.audio.ui(); close(); };

/* ---------------- HUD chips ---------------- */
let last = '';
AL.hud = function (force) {
  const ines = !!(GM.ally && GM.ally.on); // Inés's chip only while she fights beside Orion
  const key = AL.tier('o') + AL.tier('t') + (ines ? AL.tier('i') : '');
  if (!force && key === last) return; last = key;
  document.documentElement.style.setProperty('--acc', AL.info('o').css); // menus take Orion's alignment colour
  $('alHud').innerHTML = chip('ORION', 'o') + chip('THOMAS', 't') + (ines ? chip('INÉS', 'i') : '');
};
})();
