/* The Guy Who's Fine — one set of vitals is a snapshot; the trend is the truth. */
window.WFA_SCENARIO = {
  env: '71°F · sunny · boulderfield below the crag',
  brief: '<p>Rest-day bouldering with the crew. Dale greased off the top of a fifteen-foot highball, clipped the edge of the pads, and landed side-first on the slab with a noise everybody heard. By the time you got over there he was sitting up against the boulder, cracking jokes about it. His spotter Kev isn’t laughing.</p><p>You have the group kit, three friends, and one bar of signal if you stand on the flat boulder. The trailhead is a mile downhill.</p>',
  startText: 'Dale grins up at you, one arm pressed against his lower ribs. “Ladies and gentlemen, the dismount.” His color is decent and his jokes are landing. Kev mouths at you, “He fell fifteen feet.”',
  state: { mechKnown: false, bellyDone: false, sets: 0, laidFlat: false, called: false, mood: 'joking' },

  tick: function (S, api) {
    if (S.t === 8) { S.mood = 'quieter'; api.log('event', 'Dale’s jokes are getting shorter.'); }
    if (S.t === 14) { S.mood = 'quiet'; api.log('event', 'Dale has gone quiet. He keeps licking his lips.'); }
    if (S.t === 20) { S.mood = 'anxious'; api.log('event', 'Dale asks whether it got cold out. It didn’t.'); }
  },
  chips: function (S) { return [['Dale', S.mood, S.mood !== 'joking']]; },

  actions: [
    { id: 'what', g: 'ask', label: 'Get the story — how far, onto what', mins: 1, once: true, run: function (S) {
        S.mechKnown = true; S.crits.mech = true;
        return 'Fifteen feet, off the top, half on the pad and half on rock. His hip, ribs and elbow took it. “I bounced,” he says, delighted. Fifteen feet onto granite is a real mechanism, however funny he’s being about it.'; } },
    { id: 'word', g: 'ask', label: 'He says he’s fine — take his word for it', mins: 1, once: true, run: function (S, api) {
        api.flag('word', 'A patient full of adrenaline is the least reliable witness to his own insides. Your exam decides whether he’s fine, not him. (Lesson 2)');
        return '“Dude. I’m fine.” He starts a bow to prove it and doesn’t quite finish it.'; } },
    { id: 'resp', g: 'assess', label: 'Check responsiveness and orientation', mins: 1, once: true, run: function (S, api) {
        S.crits.resp = true; api.vitals({ avpu: 'A' });
        return 'Name, place, day, what happened. Four for four, each answer with a joke attached. He’s fully alert, for now, and that’s your baseline.'; } },
    { id: 'bleed', g: 'assess', label: 'Sweep him for bleeding', mins: 2, once: true, run: function (S) {
        S.crits.bleed = true;
        return 'Hands from scalp to boots. Scraped elbow, scraped hip, nothing soaking, nothing pooled beneath him. No bleeding on the outside, which tells you nothing about the inside.'; } },
    { id: 'spine', g: 'ask', label: 'Ask the spine questions', mins: 2, once: true, run: function (S) {
        S.crits.spine = true;
        return '“Neck hurt? Back? Any tingling?” No, no, and no, and his hands and feet all answer. You park him against the boulder anyway and tell him he’s staying seated. Fifteen feet buys a lot of caution, and at this level nobody talks you out of it.'; } },
    { id: 'belly', g: 'assess', label: 'Check the belly and pelvis', mins: 2, once: true, run: function (S) {
        S.bellyDone = true; S.crits.belly = true;
        return 'Soft on the right. On the upper left his hand catches your wrist before he can decide to be brave, and the muscles underneath tighten on their own. That’s guarding. You leave the pelvis alone. He landed hip-first from fifteen feet, so you treat it as possibly broken instead of squeezing it to find out. He stops joking.'; } },
    { id: 'vitals', g: 'assess', label: 'Take a full set of vitals', mins: 3, run: function (S, api) {
        var hr = Math.min(128, 86 + Math.round(S.t * 1.6));
        var rr = Math.min(26, 16 + Math.floor(S.t / 3));
        var skin = S.t < 8 ? 'pink, warm' : S.t < 15 ? 'pale, cool' : 'pale, cool, sweaty';
        var prev = S.lastHR; S.sets++;
        if (S.sets === 1) S.crits.vitals1 = true; else S.crits.serial = true;
        api.vitals({ hr: hr, rr: rr, avpu: 'A', skin: skin });
        return 'Pulse ' + hr + (prev ? ', last set ' + prev : '') + ', breathing ' + rr + ', alert, skin ' + skin + '. Written down with the time.' + (prev && hr - prev >= 8 ? ' It’s climbing.' : ''); } },
    { id: 'still', g: 'treat', label: 'Lay him flat, insulate, keep him still', mins: 2, once: true, run: function (S) {
        S.laidFlat = true; S.crits.shock = true;
        return 'Show’s over. He goes flat on the crash pads with a puffy jacket over his torso, and one of the crew is assigned to keep him there. Still and warm is all you can offer a body that might be bleeding where you can’t see.'; } },
    { id: 'call', g: 'treat', label: 'Stand on the boulder — call 911', mins: 3, once: true, run: function (S) {
        S.called = true; S.crits.evac = true;
        return 'One bar holds. You give a clean report: fifteen-foot fall onto rock, belly guarding, alert' + (S.sets >= 2 ? ', pulse climbing set over set, now ' + S.lastHR : '') + '. They’re rolling, and they tell you to keep him still and call back if he gets worse.'; } },

    { id: 'end-sar', g: 'decide', label: 'Keep him flat and warm — monitor until EMS arrives', mins: 2, when: function (S) { return S.called; }, run: function (S) {
        S.decided = 'sar';
        return 'Dale spends the wait flat, warm, and steadily less funny, and you know what that means now. You hand EMS a story with numbers in it, and the medic moves faster after the second set than the first.'; } },
    { id: 'end-walk', g: 'decide', label: 'He’s walking and talking — walk him out', mins: 2, run: function (S, api) {
        S.decided = 'walk';
        api.flag('walked', 'You let a fifteen-foot fall walk out on his own say-so. His legs worked. His blood volume was the question, and it got answered at the worst spot on the trail. (Lessons 5, 13)');
        return 'Dale walks strong for two hundred yards. Then he sits down on a rock “for a sec,” waves you off, and puts his head between his knees. He doesn’t get back up on his own. Everything you were going to do anyway now happens a half mile farther from the road, with less daylight.'; } },
    { id: 'end-watch', g: 'decide', label: 'Seems okay — keep climbing, keep an eye on him', mins: 2, run: function (S, api) {
        S.decided = 'watch';
        api.flag('watch', 'A hard mechanism with belly guarding and a climbing pulse isn’t a watch-and-see problem. (Lessons 5, 13)');
        return 'You keep half an eye on him between burns. An hour later Dale is gray, sweated through, and answering a beat late.'; } }
  ],

  suggest: function (S) {
    if (!S.mechKnown) return ['what', 'resp', 'word', 'bleed', 'vitals'];
    if (!S.bellyDone) return ['vitals', 'spine', 'belly', 'bleed', 'word', 'still'];
    if (S.sets < 2) return ['vitals', 'still', 'call', 'belly', 'end-walk'];
    return ['still', 'call', 'vitals', 'end-sar', 'end-walk', 'end-watch'];
  },

  crits: [
    ['mech',    'Took the mechanism seriously', 'Fifteen feet onto rock is a big fall even when the patient isn’t acting like it. The fall sets your suspicion, not the jokes. (Lesson 2)'],
    ['resp',    'Checked responsiveness and orientation', 'Alert-now is your baseline. You can’t spot “less alert later” without it. (Lesson 2)'],
    ['bleed',   'Swept for severe bleeding', 'Severe hemorrhage comes first in XABCDE, and finding none on the outside doesn’t close the question. (Lesson 4)'],
    ['spine',   'Asked the spine questions and kept him parked', 'With a real mechanism, distracting injuries and adrenaline, you stay conservative and keep him still. (Lesson 7)'],
    ['belly',   'Examined the belly and pelvis', 'Guarding in one quadrant after blunt trauma is a warning sign of internal bleeding. A hip-first landing means you don’t stress the pelvis. (Lessons 2, 5)'],
    ['vitals1', 'Took a first full set of vitals', 'Numbers with a timestamp are the start of every trend. (Lesson 2)'],
    ['serial',  'Took serial vitals, two sets or more', 'One set is a snapshot, two are a trend, and the trend is the truth. 88 on its own tells you little. 88 and then 104 tells you he’s getting worse. (Lessons 2, 5)'],
    ['shock',   'Kept him flat, warm and still to treat for shock', 'You can’t stop internal bleeding in the field, but you can stop spending the blood he has left. (Lesson 5)'],
    ['evac',    'Called 911 early with a clear report', 'Suspected internal bleeding needs a surgeon, and the clock is running. The call is the treatment. (Lesson 13)']
  ],
  links: [['../lessons/02_Patient_Assessment.html', 'Lesson 2 — Patient Assessment'], ['../lessons/05_Shock.html', 'Lesson 5 — Shock'], ['../lessons/13_Evacuation.html', 'Lesson 13 — Evacuation']],
  outcome: function (S) {
    if (S.decided === 'walk') return 'His legs worked. His blood pressure didn’t.';
    if (!S.crits.serial) return 'The trend was there the whole time, but nobody took a second set.';
    return 'Your serial vitals showed the trend, and you acted on it.';
  },

  scene: {
    svg: SCN.wrap(
      SCN.mountains() + SCN.trees([70, 115, 700, 748]) + SCN.trail() +
      SCN.boulder(300, 232, 56) +
      /* crash pad on the ground under Dale — pad + ribbed shading */
      SCN.pxRect(392, 224, 88, 4, 'pad') + SCN.pxRect(392, 228, 88, 4, 'padsh') +
      SCN.pxRect(400, 224, 8, 4, 'padsh') + SCN.pxRect(424, 224, 8, 4, 'padsh') + SCN.pxRect(448, 224, 8, 4, 'padsh') +
      '<g id="pt-sit">' + SCN.figSit('d1', 430, 226, { accent: true }) + '</g>' +
      '<g id="pt-flat" style="display:none;">' + SCN.figSupine('d2', 408, 224, { accent: true }) + '</g>' +
      SCN.blanketOver('blank', 414, 226, 62) +
      SCN.figStand('kev', 545, 228, { flip: true }),
      { sky: 'noon', label: 'A climber sitting against a boulder on crash pads after a ground fall, a friend standing by.' }),
    update: function (S) {
      SCN.show('pt-sit', !S.laidFlat);
      SCN.show('pt-flat', S.laidFlat);
      SCN.show('blank', S.laidFlat);
    }
  }
};
