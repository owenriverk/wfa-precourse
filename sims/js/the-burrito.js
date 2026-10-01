/* The Burrito — hypothermia wrap: the floor matters most, and quiet is not better. */
window.WFA_SCENARIO = {
  nlp: { sugar: 'food|eat|snack|something sweet' },
  env: '54°F air · 50°F water · wind down the lake',
  brief: '<p>Alpine lake, early season. Your friend Theo caught an edge playing in the wind chop, wet-exited, and swam his boat the long way back to shore. Now he’s on the gravel beach on all fours, shivering so hard his elbows are buckling. He was in fifty-degree water for fifteen, maybe twenty minutes, and every stitch on him is soaked.</p><p>On the beach: your dry bags (spare puffy, hat, tarp), two foam pads, three PFDs, a thermos of lukewarm sweet tea, someone’s flask, and a phone that gets one bar from a rock up the shore.</p>',
  startText: 'Theo crawls clear of the waterline and folds onto the gravel, shaking like a paint mixer. "C-c-cold" is the whole sentence. The wind is still pulling heat off his wet clothes.',
  state: { winded: false, dry: false, padded: false, wrapped: false, headOn: false, fed: false,
           rubbed: false, monitored: 0, shiverStopped: false, recovering: false },

  tick: function (S, api) {
    var burrito = S.dry && S.padded && S.wrapped && S.headOn;
    if (S.t === 6 && !S.dry) api.log('event', 'The shivering is getting wilder. Every minute in wet clothes pulls more heat out of him.');
    if (S.t >= 14 && !burrito && !S.shiverStopped) {
      S.shiverStopped = true;
      api.log('event', 'The shivering winds down and stops. He goes still and quiet, and his words come out flat and slow.');
    }
    if (S.t >= 18 && burrito && !S.shiverStopped && !S.recovering) {
      S.recovering = true;
      api.log('event', 'The shivering is easing the right way, slower and softer, and his voice is steadier. He wants to know who’s rescuing his boat. Nobody is rescuing his boat.');
    }
  },
  chips: function (S) { return [['Shivering', S.shiverStopped ? 'STOPPED' : (S.recovering ? 'easing — warming' : 'violent'), !!S.shiverStopped]]; },

  actions: [
    { id: 'resp', g: 'assess', label: 'Get his story — name, how long in the water', mins: 1, once: true, run: function (S, api) {
        api.vitals({ avpu: 'A' });
        return '"F-f-fifteen minutes. M-maybe tw-twenty." He knows his name, the lake, and exactly how cold he is. The words come out bitten in half, but he’s all there. Violent shivering is ugly and loud, and it’s a good sign, because the furnace still runs. Your job is to keep the heat it makes from leaking out.'; } },
    { id: 'wind', g: 'treat', label: 'Move him behind the boulder, out of the wind', mins: 2, once: true, run: function (S) {
        S.winded = true; S.crits.wind = true;
        return 'Twenty yards down the beach, the boulder takes the wind off him. On wet skin, moving air strips heat almost as fast as the water did.'; } },
    { id: 'strip', g: 'treat', label: 'Wet clothes off — all of them, now', mins: 2, once: true, run: function (S) {
        S.dry = true; S.crits.dry = true;
        return 'There’s no dignity in hypothermia. Paddle jacket, fleece, and base layers come off, and your spare puffy goes on. Wet fabric held the lake against his skin, and water pulls heat about twenty-five times faster than air.'; } },
    { id: 'pad', g: 'treat', label: 'Build a floor — pads, PFDs, empty packs under him', mins: 2, once: true, run: function (S) {
        S.padded = true; S.crits.under = true;
        return 'Two PFDs, both foam pads, and an emptied dry bag make a floor. Beach gravel will pull heat out of him all night, and the insulation underneath him matters most.'; } },
    { id: 'wrap', g: 'treat', label: 'Wrap the burrito — tarp outside, torso AND legs in', mins: 3, once: true, run: function (S) {
        S.wrapped = true; S.crits.wrap = true;
        return 'Dry insulation against him, then the tarp around everything as a vapor barrier, wrapped past his feet and snugged so the wind can’t get in. Legs are half the patient, so they go in the wrap too.'; } },
    { id: 'head', g: 'treat', label: 'Hat on, hood up — cover head and neck', mins: 1, once: true, run: function (S) {
        S.headOn = true; S.crits.head = true;
        return 'Warm hat, hood cinched, a spare layer scarfed around his neck.'; } },
    { id: 'sugar', g: 'treat', label: 'Calories — chocolate and the sweet tea, while he’s sharp', mins: 2, once: true, run: function (S) {
        if (S.shiverStopped) return { text: 'His swallow has gone slow and sloppy with the rest of him. Nothing by mouth now. The calorie window was open while he was still sharp, and it has closed.', acted: false };
        S.fed = true; S.crits.sugar = true;
        return 'Emergency chocolate and half the thermos, sip by sip. Shivering burns a lot of fuel, and rewarming runs on sugar.'; } },
    { id: 'rub', g: 'treat', label: 'Rub his arms and legs hard — friction is heat', mins: 2, once: true, run: function (S, api) {
        S.rubbed = true;
        api.flag('rub', 'Rubbing pushes cold, pooled shell blood into the core and adds nothing to the furnace. Cold patients get gentle handling. Insulation and calories do the work. (Lesson 9)');
        return 'You stop when he yelps. The skin pinks up where you rubbed, and his core isn’t one degree warmer.'; } },
    { id: 'booze', g: 'treat', label: 'A pull from the flask — antifreeze', mins: 1, once: true, run: function (S, api) {
        api.flag('booze', 'Alcohol opens the skin’s blood vessels. It feels warm because it’s sending core heat out through the skin. (Lesson 9)');
        return 'He takes the pull and glows for about ninety seconds. That glow is core heat leaving through his skin. The flask goes back in the bag.'; } },
    { id: 'monitor', g: 'assess', label: 'Read the gauge — shivering, speech, grip', mins: 1, run: function (S) {
        S.monitored++; if (S.monitored >= 2) S.crits.monitor = true;
        if (S.shiverStopped) return 'Still not shivering, still slow, words coming out flat. The furnace has quit. He’s moved from cold to fragile, which means gentle hands, no walking, and a different evacuation plan.';
        if (S.recovering) return 'Slower, softer shivers, steadier voice, a joke about his boat. That’s the good kind of quieting down. He’s warming up.';
        return 'Still shaking hard, still answering fast. The furnace is running flat out. Check again in a few minutes and watch for change.'; } },
    { id: 'vitals', g: 'assess', label: 'Take a full set of vitals', mins: 3, run: function (S, api) {
        var hr = S.shiverStopped ? 64 : (S.recovering ? 84 : 108), rr = S.shiverStopped ? 10 : 18;
        api.vitals({ hr: hr, rr: rr, avpu: S.shiverStopped ? 'V' : 'A', skin: S.shiverStopped ? 'cold, pale, slack' : 'cold, pale' });
        return 'Pulse ' + hr + ', breathing ' + rr + '. One set is a snapshot. Take another in ten minutes, because the trend is the truth.'; } },

    { id: 'end-warm', g: 'decide', label: 'Hold the beach — rebuild him, then walk out together', mins: 5, run: function (S, api) {
        S.decided = 'warm'; S.crits.gentle = !S.rubbed;
        if (S.shiverStopped) {
          api.flag('walkout', 'Once the shivering stopped without rewarming, he stopped being a walk-out. Moderate hypothermia gets gentle handling, no walking, and rescue brought to it. (Lessons 9, 13)');
          return 'You stand him up and his legs won’t hold him. He’s slow, clumsy, and slurring. You lay him back in the wrap and make the call you could have made half an hour ago.';
        }
        S.crits.evac = true;
        return 'After an hour of burrito, tea, and steadily improving complaints, Theo is warm, fed, and walking out in the middle of the group. The boat stays on the beach.'; } },
    { id: 'end-call', g: 'decide', label: 'Climb to the signal — get rescue coming to him', mins: 5, run: function (S) {
        S.decided = 'call'; S.crits.gentle = !S.rubbed; S.crits.evac = true;
        if (S.shiverStopped) return 'From the one-bar rock you give location, patient, and "cold-water swim, was shivering hard, now stopped." Dispatch takes that seriously. A boat is coming down the lake, and he stays wrapped, flat, and handled gently until it lands.';
        return 'From the one-bar rock you give it clean: cold-water swim, shivering hard, wrapped and fed. SAR would rather turn a boat around than arrive late. He stays in the wrap while they come.'; } },
    { id: 'end-paddle', g: 'decide', label: 'He’s stopped shivering — crisis over. Back on the water', mins: 2, when: function (S) { return S.shiverStopped; }, run: function (S, api) {
        S.decided = 'paddle'; S.crits.gentle = !S.rubbed;
        api.flag('quiet', 'Shivering that stops without rewarming is the patient getting worse. The furnace is giving up. That silence upgrades the emergency and never ends it. (Lesson 9)');
        return 'He moves like a man wading through syrup, fumbles the paddle twice, and misses his cockpit with his foot.'; } }
  ],

  suggest: function (S) {
    if (!S.dry) return ['strip', 'wind', 'resp', 'rub', 'booze', 'pad'];
    if (!S.padded || !S.wrapped) return ['pad', 'wrap', 'head', 'rub', 'sugar', 'end-paddle'];
    if (!S.headOn || !S.fed) return ['head', 'sugar', 'monitor', 'booze', 'end-warm', 'end-call'];
    return ['monitor', 'vitals', 'end-warm', 'end-call', 'end-paddle'];
  },

  crits: [
    ['wind', 'Got him out of the wind', 'Wind strips heat off wet skin nearly as fast as the lake did. Shelter is treatment. (Lesson 9)'],
    ['dry', 'Got the wet clothes off', 'Wet fabric holds water against the skin, and water pulls heat 25 times faster than air. (Lesson 9)'],
    ['under', 'Built insulation UNDER him', 'The ground pulls more heat than anything else on the beach, so the layer beneath him matters most. (Lesson 9)'],
    ['wrap', 'Wrapped the burrito with a vapor barrier, torso and legs', 'The tarp keeps wind and wet out of everything you built, and legs are half the patient. (Lesson 9)'],
    ['head', 'Covered his head and neck', 'A bare head and neck keep losing heat until you cover them. (Lesson 9)'],
    ['sugar', 'Got calories in while he was still fully alert', 'Shivering burns a lot of fuel, and the furnace needs feeding. The window closes if he stops being fully alert. (Lesson 9)'],
    ['monitor', 'Kept reading the gauge: shivering and his answers', 'Watch the shivering. Shivering that stops without rewarming is worsening, not improving. (Lesson 9)'],
    ['gentle', 'Handled him gently, with no rubbing or roughhousing', 'A cold heart is an irritable heart, and rough handling shoves cold shell blood into the core. (Lesson 9)'],
    ['evac', 'Matched the evacuation to how cold he actually was', 'A shivering patient who rewarms can walk out; one who went quiet gets rescue brought to him. (Lessons 9, 13)']
  ],
  links: [['../lessons/09_Cold.html', 'Lesson 9 — Cold Injuries'], ['../lessons/13_Evacuation.html', 'Lesson 13 — Evacuation']],
  outcome: function (S) {
    if (S.decided === 'paddle') return 'Quiet looked like recovery, and he nearly went back on the water.';
    if (S.shiverStopped && S.decided === 'call') return 'He went quiet on your watch and you read it right. Quiet meant worse.';
    if (S.recovering) return 'A tarp, a foam pad, and a candy bar did it.';
    return '';
  },

  scene: {
    svg: SCN.wrap(
      SCN.mountains() + SCN.lake() + SCN.trees([680, 730, 770]) +
      '<g id="kayak">' +
        SCN.pxRect(128, 204, 4, 4, 'strap') +
        SCN.pxRow(92, 116, 208, 'helm') +
        SCN.pxRow(76, 132, 212, 'bike') +
        SCN.pxRow(68, 140, 216, 'bike') +
        SCN.pxRow(72, 136, 220, 'tank') +
        SCN.pxRow(84, 124, 224, 'tank') +
        SCN.pxRect(96, 212, 20, 8, 'bar') +
        SCN.pxRect(64, 228, 80, 4, 'shadow') +
      '</g>' +
      SCN.boulder(560, 232, 36) +
      '<g id="theo-pos"><g class="shakeable">' +
      SCN.figSit('theo', 330, 230, { accent: true }) +
      SCN.padUnder('padg', 314, 231, 62) +
      SCN.blanketOver('wrapg', 312, 231, 68) +
      '<g id="hood" style="display:none;">' +
        SCN.pxRect(320, 178, 16, 4, 'helm') + SCN.pxRect(316, 182, 24, 4, 'helmsh') + SCN.pxRect(320, 186, 16, 4, 'helmsh') +
      '</g>' +
      '</g></g>',
      { label: 'A soaked kayaker shivering on a gravel beach, his swamped boat at the waterline.' }),
    update: function (S) {
      var g = document.getElementById('theo-pos');
      if (g) g.setAttribute('transform', S.winded ? 'translate(185 0)' : '');
      SCN.show('padg', S.padded); SCN.show('wrapg', S.wrapped); SCN.show('hood', S.headOn);
      SCN.cls('shiver2', !S.shiverStopped && !S.recovering);
      SCN.cls('shiver1', S.recovering && !S.shiverStopped);
      SCN.cls('cold', S.shiverStopped);
    }
  }
};
