/* Don't Sit Him Up — spinal motion restriction, with a storm forcing the move. */
window.WFA_SCENARIO = {
  nlp: { stab: 'hold his head|head still|stabilize', spineq: 'neck|tingling|back pain' },
  env: '66°F · wind rising · the sky has gone green',
  brief: '<p>Flow trail, golden hour. Theo came into the last berm hot, went over the bars, and pinballed off the packed dirt. His helmet has a crack you can lay a finger in, and he’s flat on his back on the open trail saying his neck hurts. His riding buddy Ben got to him first and is hovering, hands out, not sure what he’s allowed to touch.</p><p>You were climbing the other way and have your trail kit. The sky behind the ridge has turned an ugly green, and the wind just changed its mind. A stand of low trees sits forty yards off the berm.</p>',
  startText: '“Don’t really want to move my head,” Theo says, very still, eyes tracking you. He’s alert and breathing easy. Somewhere west, low and long, you hear the first thunder.',
  state: { helmetChecked: false, asked: false, stabilized: false, moved: false, insulated: false,
           called: false, sat: false, tingling: false, stormHit: false, storm: 'building' },

  tick: function (S, api) {
    if (S.t === 3) { S.storm = '8 sec out'; api.log('event', 'Thunder. You count the gap: flash to rumble, eight seconds.'); }
    if (S.t === 7) { S.storm = '5 sec out'; api.log('event', 'Another flash. Five seconds. It’s coming to you.'); }
    if (S.t === 10) { S.storm = 'CLOSE'; api.log('event', 'Three seconds. The wind arrives ahead of it, cold and sudden.'); }
    if (S.t === 12) {
      S.stormHit = true; S.storm = 'OVERHEAD';
      if (!S.moved) {
        api.flag('exposed', 'The storm arrived while your patient was still laid out on open trail. Lightning is a scene-safety problem with a countdown. When it’s closing, you move him as one unit to better ground before it arrives. (Lessons 14, 7)');
        api.log('event', 'White light and its thunder arrive in the same second. Rain goes sideways. You’re the tallest things on an open berm.');
      } else {
        api.log('event', 'The berm lights up white. From the low trees, you watch it hit near where he was lying.');
      }
    }
  },
  chips: function (S) { return [['Storm', S.storm, S.storm !== 'building']]; },

  actions: [
    { id: 'helmet', g: 'assess', label: 'Check the helmet and his airway', mins: 1, once: true, run: function (S) {
        S.helmetChecked = true; S.crits.helmet = true;
        return 'The shell has a real crack, but it held. He’s alert, talking, and breathing without a sound out of place. With a clear airway there’s no reason to wrestle the helmet off, and it’s cradling a head you want kept still. It stays on.'; } },
    { id: 'spineq', g: 'ask', label: 'Ask the spine questions', mins: 2, once: true, run: function (S, api) {
        S.asked = true; S.crits.spineq = true; api.vitals({ avpu: 'A' });
        return '“Where does it hurt?” The back of his neck, midline, worse when he starts to turn, so you tell him to stop turning. No tingling yet, and his hands and feet obey. With a high-speed mechanism and midline neck pain, he moves as one unit or not at all.'; } },
    { id: 'stab', g: 'treat', label: 'Take manual stabilization of his head', mins: 1, once: true, run: function (S) {
        S.stabilized = true; S.crits.stab = true;
        return 'You kneel at his crown, forearms braced on your knees, and hold his head in line with his spine. From here on your hands are the splint. The job only transfers to padding that truly holds his head, or to somebody trained.'; } },
    { id: 'csm', g: 'assess', label: 'Check CSM — hands and feet', mins: 1, run: function (S) {
        if (S.moved || S.sat) S.crits.csm = true;
        return 'Wiggle fingers, wiggle toes. All four answer. He feels your squeeze at hands and ankles, grip even side to side.' +
          (S.tingling ? ' The prickling that started in his fingers when he sat up is still there, in both hands, like they fell half asleep.' : ''); } },
    { id: 'situp', g: 'treat', label: 'Help him sit up — walk it off', mins: 1, once: true, run: function (S, api) {
        S.sat = true; S.tingling = true;
        api.flag('situp', 'You sat up a patient with a cracked helmet and midline neck pain. The tingling in his fingers came from his spinal cord. He stays flat and moves as one unit or not at all. (Lesson 7)');
        return 'He gets one elbow under himself before his breath catches. “Whoa, whoa. My hands just went fuzzy.” You ease him back flat. The tingling doesn’t leave with the movement.'; } },
    { id: 'move', g: 'treat', label: 'Move him as one unit — off the berm to the low trees', mins: 4, once: true, run: function (S) {
        S.moved = true; S.crits.move = true;
        return 'You go no deeper than you need: off the open berm, clear of the tallest trunks, into the low stand. Ben takes hips and legs, and you own the head and the count. Three slow coordinated slides, nose and toes pointing the same way the whole time. Two movers is thin for a spine patient, so you go slower than feels necessary.'; } },
    { id: 'insul', g: 'treat', label: 'Get insulation under him', mins: 2, once: true, when: function (S) { return S.moved; }, run: function (S) {
        S.insulated = true; S.crits.insul = true;
        return 'Both packs and a folded rain shell go under his torso on the next coordinated lift. The ground pulls more heat out of him than the air does, and he has a wait ahead of him.'; } },
    { id: 'call', g: 'treat', label: 'Call 911', mins: 3, once: true, run: function (S) {
        S.called = true; S.crits.evac = true;
        return 'One bar, and it holds. You give the location off the trail app and the mechanism: over the bars at speed, cracked helmet, midline neck pain. The patient is alert and being kept still. They’re coming, but their radar shows twenty minutes of storm first.'; } },

    { id: 'end-sar', g: 'decide', label: 'Hold his head and wait it out — hand off to EMS', mins: 2, when: function (S) { return S.called; }, run: function (S) {
        S.decided = 'sar'; S.crits.flat = !S.sat;
        return 'You keep his head while the cell stomps through, and Ben waits it out twenty feet away so one strike can’t take all three of you. When it passes, the litter team finds an insulated, motionless patient with a rescuer at his crown who can tell them the whole story.'; } },
    { id: 'end-walk', g: 'decide', label: 'Beat the storm — get him up and walking out', mins: 2, run: function (S, api) {
        S.decided = 'walk'; S.crits.flat = false;
        api.flag('walked', 'Midline neck pain and a cracked helmet mean he moves as one unit or not at all. Walking him out gambled his spinal cord against a rain delay. (Lesson 7)');
        return 'You get him to his feet between you. Forty yards of walking with a wobble in it, then his legs buckle at a rain rut and you barely keep his head from whipping. He rides out the storm flat anyway, now with more tingling.'; } },
    { id: 'end-stayput', g: 'decide', label: 'A spine patient doesn’t move for weather — stay put', mins: 2, when: function (S) { return !S.moved; }, run: function (S, api) {
        S.decided = 'stayput'; S.crits.flat = !S.sat;
        api.flag('rod', 'Perfect stillness on open ground traded a spine risk for a lightning one, and the lightning was on a countdown. When the hazard is closing, you move him now, as one unit, to the low trees. (Lessons 14, 7)');
        return 'You plant yourselves around him on the open berm and wait where he lies. The cell arrives with the three of you as the tallest features on the trail, and a strike hits the ridge close enough to taste. Everyone gets away with it this time.'; } }
  ],

  suggest: function (S) {
    if (!S.stabilized) return ['spineq', 'helmet', 'stab', 'situp', 'csm', 'call'];
    if (!S.moved) return ['move', 'call', 'csm', 'situp', 'end-stayput'];
    return ['insul', 'csm', 'call', 'end-sar', 'end-walk'];
  },

  crits: [
    ['helmet', 'Checked the helmet and left it on', 'The question is whether this helmet helps this patient. He’s alert with a clear airway, so it stays on and keeps his head still. (Lesson 7)'],
    ['spineq', 'Asked the spine questions', 'A high-energy mechanism plus midline neck pain means full spine care, with no shortcuts and nothing talked down. (Lesson 7)'],
    ['stab',   'Took manual stabilization of the head', 'Hands on, in line, early. It’s the cheapest spine protection you have. (Lesson 7)'],
    ['move',   'Moved him as one unit to safer ground', 'When lightning is closing, you have to move him. Do it as one piece, on a count, with someone holding the head. (Lessons 14, 7)'],
    ['flat',   'Never sat him up', 'Sitting him up bends a spine that might be broken, and that can turn a bruised cord into a permanent injury. He stays flat until people with more training say otherwise. (Lesson 7)'],
    ['csm',    'Rechecked CSM after moving him', 'Every move gets a before-and-after check. Fingers and toes tell you how the spinal cord is doing. (Lessons 7, 2)'],
    ['insul',  'Insulated him from the ground', 'A still patient on wet dirt in a storm gets cold fast. Insulation under him matters most. (Lesson 9)'],
    ['evac',   'Called 911 with mechanism and findings', 'Possible spine injury is a litter-and-professionals evacuation. Make the call early, because weather slows everyone down. (Lesson 13)']
  ],
  links: [['../lessons/07_Spine.html', 'Lesson 7 — Spine'], ['../lessons/14_Water_Lightning.html', 'Lesson 14 — Water & Lightning'], ['../lessons/13_Evacuation.html', 'Lesson 13 — Evacuation']],
  outcome: function (S) {
    if (S.sat) return 'His fingers were still tingling at handoff, after thirty seconds of sitting up.';
    if (S.stormHit && !S.moved) return 'You were the tallest things on the trail when it hit.';
    if (S.moved) return 'The berm lit up with nobody on it.';
    return 'The storm never caught you standing still.';
  },

  scene: {
    svg: SCN.wrap(
      SCN.mountains() + SCN.trail() + SCN.trees([644, 690, 736], 230) +
      SCN.bikeDown(230, 238) +
      '<g id="grp">' + SCN.figSupine('theo', 372, 234, { accent: true }) +
      /* cracked helmet: dome + shaded side over the head, a skin/face window
         left open below, and a dark chip standing in for the crack */
      SCN.pxRect(366, 208, 12, 4, 'helm') + SCN.pxRect(362, 212, 20, 4, 'helmsh') +
      SCN.pxRect(366, 216, 12, 8, 'SKIN') + SCN.pxRect(372, 208, 4, 4, 'visor') +
      SCN.figKneel('ben', 478, 234) + '</g>' +
      SCN.padUnder('pad', 584, 238, 96) +
      '<g id="storm-hit" style="display:none;">' +
        /* zigzag lightning bolt, two-tone */
        SCN.pxRect(516, 8, 8, 28, 'sunhi') + SCN.pxRect(520, 8, 4, 28, 'sun') +
        SCN.pxRect(500, 36, 20, 8, 'sunhi') +
        SCN.pxRect(504, 44, 8, 28, 'sunhi') + SCN.pxRect(508, 44, 4, 28, 'sun') +
        SCN.pxRect(492, 72, 20, 8, 'sunhi') +
        SCN.pxRect(496, 80, 8, 32, 'sunhi') + SCN.pxRect(500, 80, 4, 32, 'sun') +
        /* short rain streaks scattered high in the sky */
        SCN.pxRect(90, 58, 4, 8, 'stormsh') + SCN.pxRect(86, 66, 4, 8, 'stormsh') +
        SCN.pxRect(190, 54, 4, 8, 'stormsh') + SCN.pxRect(186, 62, 4, 8, 'stormsh') +
        SCN.pxRect(310, 60, 4, 8, 'stormsh') + SCN.pxRect(306, 68, 4, 8, 'stormsh') +
        SCN.pxRect(600, 50, 4, 8, 'stormsh') + SCN.pxRect(596, 58, 4, 8, 'stormsh') +
        SCN.pxRect(710, 62, 4, 8, 'stormsh') + SCN.pxRect(706, 70, 4, 8, 'stormsh') +
      '</g>',
      { sky: 'storm', label: 'A mountain biker flat on his back on an open berm, cracked helmet on, bike down, storm building; a friend kneeling beside him.' }),
    update: function (S) {
      var g = document.getElementById('grp');
      if (g) g.setAttribute('transform', S.moved ? 'translate(214 2)' : '');
      SCN.show('pad', S.insulated);
      SCN.show('storm-hit', S.stormHit);
    }
  }
};
