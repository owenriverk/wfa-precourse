/* Find the Epi — anaphylaxis: epinephrine first and early, and know where it lives before lunch. */
/* Pixel crag rising behind the lunch ledge — stepped granite tiers, two-tone
   shaded, with a couple of ledge/crack strata replacing the old ink strokes. */
function epiCrag() {
  var tiers = [
    [700, 204, 104, 28, 28],
    [712, 172, 80, 32, 24],
    [724, 140, 56, 32, 20],
    [736, 108, 36, 32, 12],
    [744, 92, 20, 16, 8]
  ];
  var s = '', i, t;
  for (i = 0; i < tiers.length; i++) {
    t = tiers[i];
    s += SCN.pxRect(t[0], t[1], t[2], t[3], 'ridge');
    s += SCN.pxRect(t[0] + t[2] - t[4], t[1], t[4], t[3], 'ridgesh');
  }
  s += SCN.pxRow(712, 776, 188, 'rockD');
  s += SCN.pxRow(700, 780, 216, 'rockD');
  s += SCN.pxRow(696, 808, 232, 'shadow');
  return s;
}
/* Chunky dropped pack — body + flap + a shadow to seat it on the slab. */
function packDrop(x, y, w, flap) {
  return SCN.pxRect(x, y, w, 4, flap) +
    SCN.pxRect(x, y + 4, w, 12, 'jkt') +
    SCN.pxRect(x + w - 8, y + 4, 8, 12, 'jktsh') +
    SCN.pxRect(x - 4, y + 16, w + 8, 4, 'shadow');
}
window.WFA_SCENARIO = {
  env: '68°F · sunny · lunch ledge below the crag',
  brief: '<p>Climbing day, four of you, lunch spread on the slabs below the crag. Priya is mid-sandwich when a bee gets her on the forearm. She’s allergic (she told everyone at the trailhead), and her twin-pack of epinephrine auto-injectors is in somebody’s pack. Nobody is sure whose, because the group gear got shuffled in the parking lot.</p><p>You have three packs, a group first aid kit with antihistamine tablets, and a phone with service. The trailhead is forty minutes down an easy trail.</p>',
  startText: 'Priya yelps and swats. There’s a stinger in her forearm and a red welt already rising. "OK. So. I’m allergic. Allergic-allergic." She says it calmly, which somehow makes it worse. "Someone has my kit."',
  state: { searched: false, epi: false, epiT: 0, second: false, benadryl: false, watched: false, called: false,
           flat: false, wheeze: false, stridor: false, rebound: false, improved: false, examined: false, stingerOut: false },

  tick: function (S, api) {
    if (S.t === 2 && !S.epi) api.log('event', 'Red welts are blooming up Priya’s forearm and onto her neck. She’s scratching and making jokes. The jokes are a little forced.');
    if (S.t === 5 && !S.epi) { S.wheeze = true; api.log('event', 'A whistle rides the top of each breath now, and the jokes have stopped. That’s skin plus breathing, two systems.'); }
    if (S.t === 9 && !S.epi) api.log('event', 'Her voice is thinning, the words squeezed out through a narrowing airway. She leans forward onto her knees to breathe.');
    if (S.t === 10 && S.benadryl && !S.epi) api.flag('adjunct-alone', 'Antihistamines work on skin, over an hour. They do nothing in minutes and nothing for an airway. Benadryl-and-watch lets anaphylaxis get ahead of you. (Lesson 10)');
    if (S.t === 13 && !S.epi) { S.stridor = true; api.log('event', 'There’s a high, tight note on the inhale. Stridor. Her lips look wrong and she’s spending words one at a time.'); }
    if (S.t === 17 && !S.epi) api.log('event', 'She’s sagging against the pack between breaths, answering only with nods. The window is closing.');
    if (S.epi && !S.improved && S.t >= S.epiT + 2) {
      S.improved = true; var had = S.wheeze; S.wheeze = false; S.stridor = false;
      api.log('event', had ? 'The whistle backs off. Her shoulders drop an inch, color comes back, and she takes her first full breath in a while. Epinephrine works in minutes, which is why it goes first.'
                           : 'The welts stop advancing and start to fade. She’s breathing easy and mildly embarrassed.');
    }
    if (S.epi && S.improved && !S.second && !S.rebound && S.t >= S.epiT + 8) {
      S.rebound = true; S.wheeze = true;
      api.log('event', 'The welts are creeping back up her neck and the whistle is back on the exhale. The first dose is wearing off.');
    }
  },
  chips: function (S) {
    var c = [['Since sting', S.t + ' min', !S.epi && S.t >= 5]];
    if (S.epi) c.push(['Since epi', (S.t - S.epiT) + ' min', !!S.rebound]);
    return c;
  },

  actions: [
    { id: 'exam', g: 'assess', label: 'Look at her — skin, breathing, count the systems', mins: 1, run: function (S) {
        S.examined = true;
        if (S.t >= 5 || S.wheeze || S.epi) S.crits.recognize = true;
        if (S.stridor) return 'Hives to her collarbones, stridor on the inhale, single-word answers. There’s no question left about what this is.';
        if (S.rebound) return 'The welts are spreading again and the whistle is back. Two systems again, because the first dose is wearing off before the allergy does.';
        if (S.improved) return 'Welts fading, breathing easy, full sentences. Better isn’t done. Epi wears off, and the allergy can outlast it.';
        if (S.wheeze) return 'Welts up the arm and neck, and a whistle riding each breath. Skin plus breathing is two systems, and two systems is anaphylaxis. That means epinephrine, now.';
        if (S.t >= 2) return 'Red welts spreading up the forearm, past the elbow. One system so far, but you know her history, and this can move fast.';
        return 'A sting welt and a scared, steady patient. Nothing else yet, and you plan around the "yet."'; } },
    { id: 'stinger', g: 'treat', label: 'Get the stinger out — scrape it, fast', mins: 1, once: true, run: function (S) {
        S.stingerOut = true;
        return 'One fingernail scrape and it’s gone. Speed beats method, because the sac keeps pumping venom as long as it’s in her arm. Ten seconds well spent, and now the sting itself is the least of your problems.'; } },
    { id: 'search', g: 'ask', label: 'Dump the packs — WHOSE pack has her kit?', mins: 2, once: true, run: function (S) {
        S.searched = true; S.crits.find = true;
        return 'Three packs upended on the slab. It turns up in the third, in the lid pocket under a pair of belay gloves, a twin-pack of auto-injectors nobody knew they were carrying. That’s two minutes gone. If you can’t put your hand on the epi in one move, you don’t really have it.'; } },
    { id: 'epi', g: 'treat', label: 'Epinephrine — her auto-injector, outer thigh, now', mins: 1, once: true, when: function (S) { return S.searched; }, run: function (S) {
        S.epi = true; S.epiT = S.t; S.crits.thigh = true; S.crits.fast = S.t <= 12;
        if (S.examined) S.crits.recognize = true;
        return 'Her prescription, her hands on the drill, yours steadying her wrist. Blue cap off, orange tip pressed hard into the outer thigh, straight through the pants. Click, hold for a three-count. She yells. Done. Nothing else on this ledge does what that just did.'; } },
    { id: 'benadryl', g: 'treat', label: 'Antihistamine tablets from the group kit', mins: 2, once: true, run: function (S) {
        S.benadryl = true;
        if (S.epi) { S.crits.adjunct = true; return 'On top of epinephrine, that’s fine. The antihistamine settles the skin and itch over the next hour, after the epi has done the real work.'; }
        return 'She chews them down. That’s twenty-five milligrams that might help within the hour, against an airway problem measured in minutes. It can’t be the main plan.'; } },
    { id: 'sit', g: 'treat', label: 'Sit her up against a pack — position of comfort', mins: 1, run: function (S) {
        S.flat = false; S.crits.position = true;
        return 'She settles upright, forearms on her knees. Someone working to breathe sits and leans forward on their own, and that urge tells you something. Your job is to stop helpful people from lying her down.'; } },
    { id: 'flat', g: 'treat', label: 'Lay her flat, legs up — treat for shock', mins: 1, once: true, run: function (S, api) {
        S.flat = true;
        if (S.wheeze || S.stridor) {
          api.flag('flat', 'Legs-up is for the shocky patient who isn’t fighting for air. Lay a patient with a swelling airway flat and her breathing gets harder. She sits, leaning forward, in the position her own body picks. (Lessons 5, 10)');
          return 'You get her halfway down before she fights you off, panicked, because lying flat makes the whistle louder. Her body already chose the right position.';
        }
        return 'She lies back, itchy but breathing fine for now. If her breathing tightens she’ll come back up to sitting without asking.'; } },
    { id: 'call', g: 'ask', label: 'Call 911 — say the word "anaphylaxis"', mins: 3, once: true, run: function (S) {
        S.called = true; S.crits.call911 = true;
        return 'Dispatchers move fast for "anaphylaxis." You name the crag, the approach trail, and the forty-minute walk. Epi buys time but doesn’t end the emergency. Everyone who gets epi gets evaluated, even if they feel better.'; } },
    { id: 'second', g: 'treat', label: 'Second injector — the first dose isn’t holding', mins: 1, once: true, when: function (S) { return S.epi && !S.second && S.t >= S.epiT + 5; }, run: function (S) {
        if (S.improved && !S.rebound) return { text: 'She’s holding, breathing easy with the welts fading, so you keep it in your pocket. Good reflex, but the second dose is for five to fifteen minutes of not getting better.', acted: false };
        S.second = true; S.crits.second = true; S.rebound = false; S.wheeze = false; S.stridor = false; S.improved = true;
        return 'Second dose, other thigh, and the whistle backs down again. This is why they come in pairs. One dose buys minutes.'; } },
    { id: 'watch', g: 'ask', label: '"I’m okay, really." Give it a minute and watch', mins: 3, once: true, run: function (S, api) {
        S.watched = true;
        api.flag('waitsee', '"Wait and see" leaves anaphylaxis time to get worse. Hives plus any breathing involvement is epi now, and the early dose is the one that works best. (Lesson 10)');
        return 'You give it a minute. The allergy uses that minute, and she gets worse.'; } },
    { id: 'vitals', g: 'assess', label: 'Take a full set of vitals', mins: 3, run: function (S, api) {
        var hr = S.stridor ? 128 : (S.wheeze ? 116 : (S.improved ? 92 : 104));
        var rr = S.stridor ? 30 : (S.wheeze ? 24 : (S.improved ? 16 : 18));
        api.vitals({ hr: hr, rr: rr, avpu: 'A', skin: (S.t >= 2 && (!S.improved || S.rebound)) ? 'flushed, hives' : 'pink, warm' });
        return 'Pulse ' + hr + ', breathing ' + rr + '. Written down with the time. The trend is the truth.'; } },

    { id: 'end-meet', g: 'decide', label: 'Walk her out slow — meet EMS on the approach trail', mins: 4, run: function (S, api) {
        S.decided = 'meet'; S.crits.nowait = S.epi && !S.watched;
        if (S.epi && (S.second || !S.rebound)) S.crits.second = true;
        if (!S.epi) { api.flag('noepi', 'She never got epinephrine, the one medicine that reverses anaphylaxis. Everything else on the ledge was secondary. Find the epi, give the epi. (Lesson 10)');
          return 'You start down with her breathing getting smaller behind you, packs abandoned, everyone quiet. The medicine that fixes this is still in a lid pocket, unused.'; }
        api.flag('walked', 'Walking her out asks a body fresh from anaphylaxis to stand and work. Position changes and exertion can drop her blood pressure, and epi can wear off mid-trail. Anaphylaxis stays an emergent evacuation even after epi. Keep her resting and bring rescue to her. (Lessons 10, 13)');
        if (!S.called) return 'You walk her down slow, spare injector in your jacket pocket, eyes on her breathing, and flag down help at the trailhead. It works, but nobody was coming to meet you. A call would have had them moving forty minutes ago.';
        return 'You carry her pack and set an easy pace, spare injector in your jacket pocket, eyes on her breathing. EMS meets you at the junction. You spent the time epi bought walking her toward help.'; } },
    { id: 'end-stay', g: 'decide', label: 'Stay put and monitor — let EMS come to her', mins: 4, run: function (S, api) {
        S.decided = 'stay'; S.crits.nowait = S.epi && !S.watched;
        if (S.epi && (S.second || !S.rebound)) S.crits.second = true;
        if (!S.epi) { api.flag('noepi', 'She never got epinephrine, the one medicine that reverses anaphylaxis. Everything else on the ledge was secondary. Find the epi, give the epi. (Lesson 10)');
          return 'You keep her company and keep watching, which is all you have left, because the one medicine that reverses this is still lost in a lid pocket three feet away.'; }
        if (!S.called) { api.flag('stayblind', 'Staying put without calling anyone is waiting for a rescue nobody knows to send. The phone had service the whole time. (Lesson 13)');
          return 'You settle in to monitor, but nobody is coming, because nobody was told. Staying put only works when someone knows to come to you.'; }
        return 'You keep her sitting, keep the second injector in reach, and narrate welts and breath sounds to the dispatcher until the crew walks up the trail.'; } },
    { id: 'end-fine', g: 'decide', label: 'She looks great — call it off, climbing’s back on', mins: 2, when: function (S) { return S.improved; }, run: function (S, api) {
        S.decided = 'fine'; S.crits.nowait = S.epi && !S.watched;
        api.flag('backon', 'Epinephrine wears off before anaphylaxis has to. Rebounds are real, and a pitch of rock is a bad place to find that out. Everyone who gets epi gets evaluated, so the ambulance stays called. (Lessons 10, 13)');
        return 'Half a rope-length later there’s a familiar whistle on the exhale, and you get to run this entire problem again, on a ledge, with one injector left.'; } }
  ],

  suggest: function (S) {
    if (!S.searched) return ['search', 'stinger', 'exam', 'benadryl', 'watch', 'sit'];
    if (!S.epi) return ['epi', 'exam', 'sit', 'benadryl', 'watch', 'flat'];
    if (S.rebound) return ['second', 'call', 'exam', 'sit', 'end-stay', 'end-meet'];
    return ['call', 'sit', 'benadryl', 'exam', 'end-meet', 'end-fine'];
  },

  crits: [
    ['recognize', 'Recognized anaphylaxis: two or more systems', 'Hives are one system; add breathing (or gut, or a sinking blood pressure) and it’s anaphylaxis, which means epinephrine. (Lesson 10)'],
    ['find', 'Went after the epi immediately', 'The auto-injector is the whole treatment plan, and it was lost in a lid pocket. Know where the epi lives before lunch, on every trip, for every party member. (Lessons 10, 15)'],
    ['fast', 'Gave epinephrine without delay', 'Early epi is the dose that works best. Every minute of hesitation gives stridor and rebounds room to develop. (Lesson 10)'],
    ['thigh', 'Helped her use her own auto-injector: outer thigh, hold', 'Her prescription, her thigh, your steady hands. That’s the assist, and it’s squarely within your scope. (Lesson 10)'],
    ['call911', 'Called 911 early', 'Epi buys time but doesn’t end the emergency. Everyone who gets epinephrine gets evaluated. (Lessons 10, 13)'],
    ['position', 'Kept her sitting in a position of comfort', 'A patient working to breathe sits up and leans forward on her own. Let her. (Lesson 10)'],
    ['adjunct', 'Used the antihistamine as an adjunct, after epi', 'Antihistamines ease the skin symptoms over an hour. They never replace epinephrine. (Lesson 10)'],
    ['second', 'Ready with the second dose at 5–15 minutes', 'One dose buys minutes. If she isn’t better, or gets better and slides back, the second injector goes in. That’s why they come in pairs. (Lesson 10)'],
    ['nowait', 'No wait-and-see', 'With hives plus breathing trouble, "give it a minute" hands that minute to the allergy. (Lesson 10)']
  ],
  links: [['../lessons/10_Anaphylaxis.html', 'Lesson 10 — Anaphylaxis'], ['../lessons/13_Evacuation.html', 'Lesson 13 — Evacuation'], ['../lessons/12_Bites_Stings.html', 'Lesson 12 — Bites & Stings']],
  outcome: function (S) {
    if (!S.epi) return 'Everything on that ledge was optional except the epinephrine.';
    if (S.decided === 'fine') return 'The rebound found you a rope-length up.';
    if (S.crits.fast) return 'Found in two minutes, given in one. The whole afternoon turned on knowing which pack to open.';
    return '';
  },

  scene: {
    svg: SCN.wrap(
      SCN.mountains() + SCN.trail() + SCN.trees([60, 100], 190) +
      epiCrag() +
      packDrop(380, 216, 28, 'blank') + packDrop(418, 216, 24, 'olive') + packDrop(452, 216, 28, 'pants2') +
      '<g id="epipen" style="display:none;">' +
        SCN.pxRect(464, 196, 8, 4, 'visor') + SCN.pxRect(464, 200, 8, 12, 'jkt') +
        SCN.pxRect(468, 200, 4, 12, 'jktsh') + SCN.pxRect(464, 212, 8, 4, 'helm') +
      '</g>' +
      '<g id="priya-sit">' + SCN.figSit('priya', 540, 228, { accent: true }) +
      SCN.mark('hivesA', 538, 199) + SCN.mark('hivesB', 551, 213) + '</g>' +
      '<g id="priya-flat" style="display:none;">' + SCN.figSupine('priya2', 510, 232, { accent: true }) + SCN.mark('hivesC', 512, 216) + '</g>' +
      SCN.figKneel('rowan', 600, 230) + SCN.figStand('marc', 660, 226, {}),
      { label: 'A climbing group at lunch below the crag, one climber stung, packs scattered.' }),
    update: function (S) {
      var hivesOn = S.t >= 2 && (S.rebound || !S.improved);
      SCN.show('priya-sit', !S.flat);
      SCN.show('priya-flat', S.flat);
      SCN.show('hivesA', hivesOn); SCN.show('hivesB', hivesOn); SCN.show('hivesC', hivesOn);
      SCN.show('epipen', S.searched);
    }
  }
};
