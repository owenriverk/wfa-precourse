/* Cool First — heat stroke: cool now, right here, with what you have. */
window.WFA_SCENARIO = {
  nlp: { soak: 'pour water|douse|wet him down', mental: 'name|orientation|confused' },
  env: '95°F · noon · no shade worth the name',
  brief: '<p>Ridge walk with your friend Dev, a mile of bald granite that bakes from above and below. He set the pace all morning. Now he’s weaving like the trail is moving, and when you ask how he’s doing he says the switchbacks are “full of bees.” There are no bees.</p><p>Between you, you have three liters of water, lunch, a sun shirt, and a foam sit-pad. One squat boulder throws the only shade in sight. The car is a mile downhill. Your phone has one bar.</p>',
  startText: 'Dev stops and sways on his pole. His face is flushed, and the back of his shirt, soaked through an hour ago, has gone dry. "We should — the thing is —" He loses the sentence halfway.',
  state: { stopped: false, shaded: false, stripped: false, soaked: false, fanned: false,
           gaveDrink: false, mentalChecked: false, skinChecked: false, coolMin: 0, worse: false, improved: false },

  tick: function (S, api) {
    if (S.soaked) S.coolMin += S.fanned ? 2 : 1;
    if (!S.soaked && S.t >= 8 && !S.worse) {
      S.worse = true;
      api.log('event', 'Dev stops answering. His eyes are open, but he only swats vaguely when you squeeze his shoulder. He’s cooking, and the fix isn’t in your first aid kit. It’s in your water bottles.');
    }
    if (!S.soaked && S.t >= 16 && !S.shudder) {
      S.shudder = true;
      api.log('event', 'A long shudder rolls through him, the kind that comes right before a seizure. He needs water and moving air now.');
    }
    if (S.coolMin >= 10 && !S.improved) {
      S.improved = true;
      api.log('event', 'Dev blinks like a man surfacing. "Why am I… soaked?" He knows his name, and yours. The wet shirt and the moving air are working.');
    }
  },
  chips: function (S) { return [['Cooling', S.soaked ? (S.fanned ? 'wet + fanning' : 'wet, still air') : 'NONE', !S.soaked]]; },

  actions: [
    { id: 'stop', g: 'treat', label: 'Stop him — all exertion ends right now', mins: 1, once: true, run: function (S) {
        S.stopped = true; S.crits.stop = true;
        return 'You take his pole and park him. He argues with somebody who isn’t you, then folds. Working muscle makes heat, and every step from here is heat he can’t shed.'; } },
    { id: 'mental', g: 'assess', label: 'Check his head — name, place, day', mins: 1, run: function (S, api) {
        if (S.mentalChecked && S.soaked) S.crits.recheck = true;
        S.mentalChecked = true;
        if (S.skinChecked) S.crits.recognize = true;
        if (S.improved) { api.vitals({ avpu: 'A' }); return 'Name, trail, day, all three on the first try. His head is coming back as his temperature drops. Keep the water and air going. His brain is your thermometer.'; }
        if (S.worse) { api.vitals({ avpu: 'P' }); return 'He doesn’t answer. A hard shoulder-squeeze gets a flinch and nothing else. That’s P on AVPU, and he’s worse than he was a few minutes ago.'; }
        api.vitals({ avpu: 'A, confused' });
        return 'He knows his name. He thinks it’s Tuesday, which is close, and that this is the lake trail, which it isn’t. A grown man who can’t keep track of the day of the week isn’t "tired." He’s altered.'; } },
    { id: 'skin', g: 'assess', label: 'Feel his skin — forehead, chest', mins: 1, once: true, run: function (S, api) {
        S.skinChecked = true;
        if (S.mentalChecked) S.crits.recognize = true;
        api.vitals({ skin: 'hot, mostly dry' });
        return 'He’s hot, like a rock in the sun, flushed and barely damp on a day he should be soaked through. Hot plus altered is heat stroke, not "heat exhaustion," and treatment starts this minute.'; } },
    { id: 'shade', g: 'treat', label: 'Move him into the boulder’s shade, off the hot rock', mins: 2, once: true, run: function (S) {
        S.shaded = true; S.crits.shade = true;
        return 'Twenty feet of trail buys the only shade on the ridge. You lay him back against the packs with the sit-pad under him, off the hot rock.'; } },
    { id: 'strip', g: 'treat', label: 'Strip him — shirt open, hat off, boots off, everything loose', mins: 1, once: true, run: function (S) {
        S.stripped = true; S.crits.strip = true;
        return 'You get his skin to the air. Every layer he’s wearing is insulation holding the heat in.'; } },
    { id: 'soak', g: 'treat', label: 'Soak him — drench head, neck, chest, and the shirt', mins: 2, once: true, run: function (S) {
        S.soaked = true; S.crits.soak = true;
        return 'You pour it on without rationing: head, neck, armpits, chest, and the shirt back on wet. Water saved to drink later is saved for a patient who may not be conscious later. In air this dry, evaporation is the best cooler you have.'; } },
    { id: 'fan', g: 'treat', label: 'Fan him — big steady strokes with the sit-pad', mins: 3, run: function (S) {
        S.fanned = true;
        if (S.soaked) { S.crits.fan = true; return 'You fan the wet skin in long strokes. Trade arms when you tire, and don’t stop.'; }
        return 'You fan dry skin, which mostly moves warm air around. Wet him down first and the fanning starts to work.'; } },
    { id: 'drink', g: 'treat', label: 'Get water into him — he must be dehydrated', mins: 2, once: true, run: function (S, api) {
        S.gaveDrink = true;
        api.flag('drink', 'An altered patient gets nothing by mouth. He can’t guard his own airway, and heat stroke isn’t mainly a water shortage. Pour the water on him, not in him, until his head clears. (Lesson 8)');
        return 'You tip the bottle to his lips. He coughs half of it down his chin and chokes on the rest. His swallow is as scrambled as his speech.'; } },
    { id: 'call', g: 'ask', label: 'Call 911 — heat stroke on the ridge', mins: 4, once: true, run: function (S) {
        S.crits.call911 = true;
        return 'One bar holds. You give location and one patient, hot and altered, and the words "heat stroke" move you up their list. They’re coming to you. Until then your job is water and air.'; } },
    { id: 'vitals', g: 'assess', label: 'Take a full set of vitals', mins: 3, run: function (S, api) {
        var hr = S.improved ? 102 : (S.worse ? 132 : 122), rr = S.improved ? 18 : (S.worse ? 26 : 22);
        api.vitals({ hr: hr, rr: rr, avpu: S.improved ? 'A' : (S.worse ? 'P' : 'A, confused'), skin: S.soaked ? 'hot, wet (by design)' : 'hot, dry' });
        return 'Pulse ' + hr + ', breathing ' + rr + '. Logged with the time. One set is a snapshot, two are a trend.'; } },

    { id: 'end-cool', g: 'decide', label: 'Hold here — cool him until his head clears, meet SAR', mins: 5, run: function (S, api) {
        S.decided = 'cool'; S.crits.npo = !S.gaveDrink; S.crits.coolfirst = S.soaked;
        if (!S.crits.call911) api.flag('nocall', 'Cooling in place was right, but nobody called. Every heat stroke is an emergent evacuation, even one that improves with cooling, and SAR can’t meet a patient it never heard about. (Lessons 8, 13)');
        if (S.improved) return 'You keep the rotation going (pour, fan, check his head), and he keeps coming back, sentence by sentence. When SAR tops the ridge they find a wet, annoyed, talking patient.';
        if (S.soaked) return 'You hold and keep cooling. He hasn’t come around yet, but water and air are working on the problem that can kill him, right where he lies.';
        return 'You hold, but holding isn’t cooling. Shade slows the damage. Only water and moving air undo it, and his brain stays at temperature while you wait.'; } },
    { id: 'end-walk', g: 'decide', label: '"It’s one mile." Walk him down to the car', mins: 2, run: function (S, api) {
        S.decided = 'walk'; S.crits.npo = !S.gaveDrink;
        api.flag('walked', 'Cool first, move second. Walking is exertion, and exertion makes the heat you were supposed to be dumping. Everything he needed was back at the boulder. (Lessons 8, 13)');
        return 'He makes it farther than he should. At the half-mile mark his legs quit, his back arches, and he seizes in the trail dirt, with the car ten minutes away, help thirty, and all your water uphill behind you.'; } },
    { id: 'end-rest', g: 'decide', label: 'He’s just bonked — snack, rest, he’ll rally', mins: 3, run: function (S, api) {
        S.decided = 'rest'; S.crits.npo = !S.gaveDrink;
        api.flag('bonk', 'Hot day, hot dry skin, altered mental status. That’s heat stroke, not a bonk and not "heat exhaustion." Heat exhaustion doesn’t take the day of the week with it. (Lesson 8)');
        return 'Fifteen minutes of "rest" later he isn’t rallying. He’s drifting, and the head start you had is spent.'; } }
  ],

  suggest: function (S) {
    if (!S.stopped) return ['stop', 'mental', 'skin', 'drink', 'shade', 'end-walk'];
    if (!S.shaded) return ['shade', 'skin', 'strip', 'soak', 'drink', 'end-walk'];
    if (!S.soaked) return ['soak', 'strip', 'fan', 'call', 'drink', 'end-walk'];
    return ['fan', 'mental', 'call', 'vitals', 'end-cool', 'end-walk'];
  },

  crits: [
    ['recognize', 'Put hot + altered together and called it heat stroke', 'Confusion on a hot day is a brain at temperature. Altered plus hot means heat stroke, and treatment starts that minute. (Lesson 8)'],
    ['stop', 'Stopped all exertion immediately', 'Working muscle makes heat, so the first treatment is standing still. (Lesson 8)'],
    ['shade', 'Got him shaded and off the hot ground', 'The sun above and the rock below were both still heating him. Get him away from both. (Lesson 8)'],
    ['strip', 'Stripped extra layers', 'Clothing is insulation, and it was holding the heat in. (Lesson 8)'],
    ['soak', 'Drenched him: head, neck, torso', 'Cool first, with whatever you have, right where you are. Water on skin is the best cooling tool you carry. (Lesson 8)'],
    ['fan', 'Fanned the wet skin to force evaporation', 'Wet skin plus moving air works like a swamp cooler. Either one alone does a fraction as much. (Lesson 8)'],
    ['npo', 'Kept drinks out of an altered patient', 'He can’t guard his airway, and heat stroke isn’t fixed from the inside. Nothing by mouth until his head clears. (Lesson 8)'],
    ['recheck', 'Re-checked his mental status to gauge the cooling', 'The brain is the organ under attack, so it’s also your thermometer. Clearing speech means the cooling is working. (Lesson 8)'],
    ['call911', 'Called 911 early', 'Heat stroke is a hospital problem you start fixing in the field. Make the call while you still have a head start. (Lessons 8, 13)'],
    ['coolfirst', 'Cooled FIRST, then worked the evacuation', 'The car doesn’t treat heat stroke. Water and air do, and you already had both. Cool where they drop, then move. (Lessons 8, 13)']
  ],
  links: [['../lessons/08_Heat.html', 'Lesson 8 — Heat Illness'], ['../lessons/13_Evacuation.html', 'Lesson 13 — Evacuation'], ['../lessons/02_Patient_Assessment.html', 'Lesson 2 — Patient Assessment']],
  outcome: function (S) {
    if (S.decided === 'walk') return 'He seized at the half-mile mark, still ten minutes from the car.';
    if (S.improved) return 'You brought him back with a wet shirt, a foam pad, and moving air.';
    return '';
  },

  scene: {
    svg: SCN.wrap(
      SCN.mountains() + SCN.trail() +
      SCN.pxRow(540, 620, 232, 'sun') + SCN.pxRow(552, 608, 236, 'sunhi') +
      SCN.boulder(520, 232, 38) +
      '<g id="pt-up">' + SCN.figStand('dev', 300, 228, { accent: true, hat: true }) + '</g>' +
      '<g id="pt-down" style="display:none;">' + SCN.figSit('dev2', 580, 230, { accent: true }) + '</g>' +
      '<g id="wet1" style="display:none;">' + SCN.pxRect(288, 164, 4, 8, 'water') + SCN.pxRect(300, 160, 4, 8, 'watersh') + SCN.pxRect(312, 168, 4, 8, 'water') + '</g>' +
      '<g id="wet2" style="display:none;">' + SCN.pxRect(568, 180, 4, 8, 'water') + SCN.pxRect(580, 176, 4, 8, 'watersh') + SCN.pxRect(588, 180, 4, 8, 'water') + SCN.pxRect(568, 204, 24, 4, 'watersh') + '</g>' +
      '<g id="fanlines" style="display:none;">' + SCN.pxRect(608, 196, 8, 4, 'cloud') + SCN.pxRect(600, 204, 8, 4, 'cloudsh') + SCN.pxRect(620, 188, 8, 4, 'cloud') + SCN.pxRect(612, 196, 8, 4, 'cloudsh') + SCN.pxRect(624, 208, 8, 4, 'cloud') + '</g>',
      { sky: 'noon', label: 'A hiker wobbling on a bare ridge at noon, one boulder of shade nearby.' }),
    update: function (S) {
      SCN.show('pt-up', !S.shaded);
      SCN.show('pt-down', S.shaded);
      SCN.show('wet1', S.soaked && !S.shaded);
      SCN.show('wet2', S.soaked && S.shaded);
      SCN.show('fanlines', S.fanned && S.shaded);
    }
  }
};
