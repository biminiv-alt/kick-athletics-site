/* Kick Athletics: Game-Day Habits Check rules.
   A small, fixed set of rules. Same answers always give the same summary.
   It reviews routines a parent reports. It does not measure readiness,
   find the cause of a problem, or predict performance.
   Review status of every rule: NOT reviewed by a registered dietitian or
   pediatrician yet. Text is written from the public AAP and CDC pages in SOURCES. */
(function (root) {
  var REVIEW_STATUS = 'not_reviewed';
  var REVIEW_NOTE = 'These rules were written from public American Academy of Pediatrics and CDC guidance. They have not been reviewed by a registered dietitian or pediatrician yet.';

  var SOURCES = {
    aapFood: { name: 'American Academy of Pediatrics: Sports nutrition for busy families', url: 'https://www.healthychildren.org/English/healthy-living/nutrition/Pages/Sports-Nutrition-for-Busy-Families-and-Busy-Lifestyles.aspx' },
    aapParent: { name: 'American Academy of Pediatrics: Parenting an athlete', url: 'https://www.healthychildren.org/English/healthy-living/sports/Pages/Parenting-an-Athlete.aspx' },
    cdcSleep: { name: 'CDC: Sleep and health (recommendations from the American Academy of Sleep Medicine)', url: 'https://www.cdc.gov/healthy-schools/sleep/' }
  };

  // ---- answer options (labels are what the parent sees) ----
  var Q = {
    concern: [
      ['energy_out', 'They run out of energy during games or practice'],
      ['varies', 'Their energy or performance varies a lot'],
      ['eating_hard', 'Eating before sport is difficult or uncomfortable'],
      ['worn_out', 'They seem unusually worn out afterward'],
      ['playing_time', "They're getting less playing time or struggling to keep up"],
      ['basics', "I want to check the basics, but I'm not sure where to start"]
    ],
    setting: [['tournament', 'Tournament weekend'], ['game', 'Game day'], ['practice', 'Practice, training, or other']],
    length: [['short', 'Under 1 hour'], ['mid', '1 to 2 hours'], ['long', 'More than 2 hours'], ['unsure', 'Not sure']],
    lastAte: [['under1', 'Under an hour before'], ['1to3', 'About 1 to 3 hours before'], ['3to4', 'About 3 to 4 hours before'], ['over4', 'More than 4 hours before'], ['unsure', 'Not sure']],
    ateWhat: [['meal', 'A meal'], ['snack', 'A snack'], ['little', 'Very little or nothing'], ['unsure', 'Not sure']],
    drinkRoutine: [['usually', 'Usually'], ['sometimes', 'Sometimes'], ['rarely', 'Rarely'], ['unsure', 'Not sure']],
    drinkAccess: [['usually', 'Usually'], ['limited', 'Limited'], ['unsure', 'Not sure']],
    sleep: [['lt8', 'Less than 8 hours'], ['8to9', '8 to 9 hours'], ['9to10', '9 to 10 hours'], ['gt10', 'More than 10 hours'], ['unsure', 'Not sure']],
    days: [['1to2', '1 or 2 days'], ['3to4', '3 or 4 days'], ['5to6', '5 or 6 days'], ['7', 'Every day'], ['unsure', 'Not sure']],
    flags: [
      ['dizzy', 'Dizziness or fainting during or after sport'],
      ['chest', 'Chest pain or unusual trouble breathing with activity'],
      ['lasting_tired', "Tiredness that has lasted for weeks or doesn't get better with rest"],
      ['eating_worry', 'Worries about their eating, weight or body image'],
      ['none', 'None of these']
    ],
    condition: [['no', 'No'], ['yes', 'Yes'], ['unsure', 'Not sure']],
    food: [
      ['home', 'Home-cooked meals or leftovers'],
      ['packed', 'Groceries and packed snacks'],
      ['drive', 'Fast food or drive-thru'],
      ['restaurant', 'Restaurants or takeout'],
      ['hotel', 'Hotel breakfast or travel food'],
      ['concession', 'Concession stand or convenience store'],
      ['mix', 'A mix / not sure']
    ]
  };
  function label(key, val) { var o = (Q[key] || []).filter(function (x) { return x[0] === val; })[0]; return o ? o[1] : ''; }

  function ageBand(age) {
    age = parseInt(age, 10);
    if (!(age >= 6 && age <= 18)) return '';
    return age <= 8 ? 'young' : age <= 12 ? 'kid' : age <= 15 ? 'teen' : 'older';
  }
  // CDC: ages 6-12 need 9 to 12 hours, ages 13-18 need 8 to 10 hours.
  function sleepNeed(band) { return (band === 'young' || band === 'kid') ? '9 to 12 hours' : '8 to 10 hours'; }
  function sleepShort(band, sleep) {
    if (sleep === 'lt8') return true;
    if (sleep === '8to9' && (band === 'young' || band === 'kid')) return true;
    return false;
  }

  // Snack ideas sized for the age band, using the food the family said it has.
  function snackIdea(a, band) {
    var f = a.food || [];
    var has = function (k) { return f.indexOf(k) >= 0 || f.indexOf('mix') >= 0 || !f.length; };
    var small = band === 'young';
    var big = band === 'teen' || band === 'older';
    var ideas = [];
    if (has('home') || has('packed')) ideas.push(small ? 'half a banana and a few crackers' : big ? 'a bagel with peanut butter or a turkey sandwich, plus fruit' : 'a banana and a granola bar, or crackers and a cheese stick');
    if (has('packed')) ideas.push(small ? 'an applesauce pouch' : 'a packed banana or pretzels for the car');
    if (has('drive')) ideas.push(big ? 'at a drive-thru, a grilled chicken sandwich or a small burger with fruit or milk, saving fries for after' : 'at a drive-thru, a kids meal with fruit or milk in place of fries');
    if (has('concession')) ideas.push('at a concession stand or store, a banana, a soft pretzel or a granola bar with water');
    if (has('restaurant')) ideas.push('at a restaurant, a familiar pasta, rice or sandwich dish without a heavy, greasy side');
    if (has('hotel')) ideas.push('from a hotel breakfast, oatmeal, toast or a bagel with fruit');
    var seen = {}; ideas = ideas.filter(function (x) { if (seen[x]) return false; seen[x] = 1; return true; });
    return ideas.slice(0, 2);
  }

  // ---- the rules ----
  // Each rule: inputs it reads, when it applies, the explanation (never a cause),
  // the action, and a source. Order of rules is set per concern below.
  var RULES = {
    long_gap: {
      inputs: ['lastAte', 'ateWhat', 'age', 'length'], applies: function (a, band) { return !lightYoung(a, band) && (a.lastAte === 'over4' || (a.lastAte === '3to4' && (a.ateWhat === 'snack' || a.ateWhat === 'little'))); },
      title: 'A long gap between food and the session',
      why: function (a) { return 'You said they usually last eat ' + label('lastAte', a.lastAte).toLowerCase() + ' ' + sessionWord(a) + (a.ateWhat === 'little' ? ', and that it is very little' : a.ateWhat === 'snack' ? ', and that it is a snack' : '') + '. A long stretch without eating before activity is a reasonable place to start. It does not show that food is the cause of what you are noticing.'; },
      action: function (a, band) { return 'Before the next comparable ' + sessionNoun(a) + ', aim for a regular meal about 3 to 4 hours before, mostly carbs with some protein and not too greasy. If school or the schedule makes that hard, add a small, familiar snack closer to the start. ' + sizeLine(band); },
      source: 'aapFood'
    },
    little_food: {
      inputs: ['ateWhat', 'lastAte', 'age', 'length'], applies: function (a, band) { return !lightYoung(a, band) && a.ateWhat === 'little' && a.lastAte !== 'over4' && a.lastAte !== '3to4'; },
      title: 'Very little food before the session',
      why: function (a) { return 'You said they usually have very little or nothing before ' + sessionWord(a) + '. Starting with little in the tank is worth reviewing. It does not show that food is the cause of what you are noticing.'; },
      action: function (a, band) { return 'Before the next comparable ' + sessionNoun(a) + ', make sure there is a regular meal a few hours before, and try one small, familiar snack if there is a long stretch after it. Start small if they are not hungry or have nerves. ' + sizeLine(band); },
      source: 'aapFood'
    },
    heavy_close: {
      inputs: ['lastAte', 'ateWhat'], applies: function (a) { return a.lastAte === 'under1' && a.ateWhat === 'meal'; },
      title: 'A full meal close to the start',
      why: function (a) { return 'You said they usually eat a meal less than an hour before ' + sessionWord(a) + '. A full stomach right before activity can feel heavy or uncomfortable for some kids.'; },
      action: function (a, band) { return 'Try moving the bigger meal earlier, about 3 to 4 hours before, keep it lower in fat and fiber, and save only a small snack for the last hour. ' + sizeLine(band); },
      source: 'aapFood'
    },
    drink_routine: {
      inputs: ['drinkRoutine', 'length'], applies: function (a) { return a.drinkRoutine === 'rarely' || (a.drinkRoutine === 'sometimes' && a.length === 'long'); },
      title: 'No steady drinking routine',
      why: function (a) { return 'You said they ' + (a.drinkRoutine === 'rarely' ? 'rarely' : 'only sometimes') + ' have a drinking routine before and during activity' + (a.length === 'long' ? ', and sessions run more than 2 hours' : '') + '. This is a report of habit, not a measure of how much they lose in sweat, so it does not mean they are dehydrated.'; },
      action: function (a, band) {
        var s = 'Send a full water bottle they like, have them drink some before warmups, and take a few sips every 15 minutes or so, at each break.';
        if (a.length === 'long' && band !== 'young') s += ' For sessions longer than 1 to 2 hours, or in very hot weather, a sports drink can help. For activity under an hour, water is enough.';
        else s += ' For activity under an hour, water is enough.';
        return s;
      },
      source: 'aapFood'
    },
    drink_access: {
      inputs: ['drinkAccess'], applies: function (a) { return a.drinkAccess === 'limited'; },
      title: 'Limited chances to drink',
      why: function () { return 'You said drinks or breaks are limited during the activity. If there is no bottle within reach, a good habit is hard to keep.'; },
      action: function () { return 'Pack their own labeled bottle so drinking does not depend on the venue, and have them drink before it starts. If breaks are rare, it is fair to ask the coach when water breaks happen.'; },
      source: 'aapFood'
    },
    short_sleep: {
      inputs: ['sleep', 'age'], applies: function (a, band) { return sleepShort(band, a.sleep); },
      title: 'Less sleep than recommended for their age',
      why: function (a, band) { return 'You said they usually get ' + label('sleep', a.sleep).toLowerCase() + ' on school nights. The CDC recommends ' + sleepNeed(band) + ' a night for kids their age. Short sleep can affect energy, but it is one of several things that can.'; },
      action: function (a, band) { return 'For the next week, try moving bedtime 20 to 30 minutes earlier on school nights and keeping screens out of the last half hour.' + (band === 'older' || band === 'teen' ? ' At this age, it works best if they help set the plan.' : ''); },
      source: 'cdcSleep'
    },
    no_rest: {
      inputs: ['days'], applies: function (a) { return a.days === '7'; },
      title: 'No regular rest day',
      why: function () { return 'You said they have organized sport every day. Rest is part of training, and the American Academy of Pediatrics asks parents to watch for signs of burnout, so a week with no day off is worth a look.'; },
      action: function () { return 'Look at the weekly schedule and see whether one day a week can be a true rest day. If more than one team or coach is involved, it helps to talk with them about total load.'; },
      source: 'aapParent'
    }
  };

  var ORDER = {
    energy_out: ['long_gap', 'little_food', 'drink_routine', 'drink_access', 'short_sleep', 'heavy_close', 'no_rest'],
    varies: ['short_sleep', 'long_gap', 'little_food', 'drink_routine', 'no_rest', 'drink_access', 'heavy_close'],
    eating_hard: ['heavy_close', 'little_food', 'long_gap', 'drink_routine', 'drink_access', 'short_sleep', 'no_rest'],
    worn_out: ['short_sleep', 'no_rest', 'long_gap', 'little_food', 'drink_routine', 'drink_access', 'heavy_close'],
    playing_time: ['short_sleep', 'long_gap', 'little_food', 'no_rest', 'drink_routine', 'drink_access', 'heavy_close'],
    basics: ['long_gap', 'little_food', 'short_sleep', 'drink_routine', 'drink_access', 'no_rest', 'heavy_close']
  };

  // AAP: young children in light activity of 1 hour or less may not need a snack before and after.
  function lightYoung(a, band) { return band === 'young' && a.length === 'short'; }

  function sessionNoun(a) {
    var T = (root.KickSports ? root.KickSports.get(a.sport).terms : null);
    if (a.setting === 'practice') return 'practice';
    return T ? T.unit : 'game';
  }
  function sessionWord(a) {
    var n = sessionNoun(a);
    return 'a typical ' + n;
  }
  function sizeLine(band) {
    if (band === 'young') return 'For a 6 to 8 year old, keep it small and familiar; a regular snack time matters more than any special food.';
    if (band === 'kid') return 'Keep it familiar and easy to eat.';
    if (band === 'older') return 'At this age, let them choose and pack it themselves so it fits their day.';
    return 'Let them help pick it so it is something they will actually eat.';
  }

  var UNSURE_KEYS = ['lastAte', 'ateWhat', 'drinkRoutine', 'drinkAccess', 'sleep', 'days'];
  var CLINICAL = ['dizzy', 'chest', 'lasting_tired', 'eating_worry'];

  function evaluate(a) {
    a = a || {};
    var band = ageBand(a.age);
    var flags = (a.flags || []).filter(function (f) { return CLINICAL.indexOf(f) >= 0; });
    var unsure = UNSURE_KEYS.filter(function (k) { return !a[k] || a[k] === 'unsure'; }).length;
    var order = ORDER[a.concern] || ORDER.basics;
    var findings = order.filter(function (id) { return RULES[id].applies(a, band); });
    var careFirst = a.condition === 'yes' || a.condition === 'unsure';
    var state;
    if (flags.length) state = 'clinical';
    else if (unsure >= 4) state = 'unsure';
    else if (findings.length) state = 'habit';
    else if (a.concern === 'playing_time') state = 'playing_time';
    else state = 'adequate';

    var out = {
      state: state, band: band, rulesUsed: [], review: REVIEW_STATUS, reviewNote: REVIEW_NOTE,
      concern: label('concern', a.concern), told: told(a), findings: [], next: '', ideas: [], notice: '', other: [], sources: []
    };
    var addSource = function (k) { if (out.sources.indexOf(SOURCES[k]) < 0) out.sources.push(SOURCES[k]); };

    var T = root.KickSports ? root.KickSports.get(a.sport).terms : { units: 'games' };
    var otherBase = 'Sleep, training load, illness, growth and normal development can all affect energy. If tiredness lasts for weeks, keeps getting worse, or comes with other symptoms, talk to their doctor.';
    var coach = 'Playing time also depends on skill, team role and coaching decisions, and food or drinks will not change who the coach plays. A good next step is to ask the coach, calmly and away from game day: what one or two skills should they work on, and what does the coach want to see in their role?';

    if (state === 'clinical') {
      out.headline = 'Start with their doctor';
      out.findings.push({ title: 'Something to check with their doctor first', why: 'You mentioned ' + flags.map(function (f) { return label('flags', f).toLowerCase(); }).join(', and ') + '. ' + (flags.indexOf('eating_worry') >= 0 && flags.length === 1 ? 'Worries about eating, weight or body image deserve support from their doctor, not a new food plan from a website.' : 'That needs a doctor’s advice before any change to food, drinks or training. A food plan is not the right first answer here.') });
      out.next = (flags.indexOf('chest') >= 0 || flags.indexOf('dizzy') >= 0)
        ? 'Call their doctor and describe what happened and when. If it is happening right now or is severe, get urgent medical care.'
        : 'Book a visit with their doctor and describe what you have noticed and for how long.';
      out.notice = 'Write down when it happens, what they ate and drank that day, and how long they slept, so you can share it at the visit.';
      out.other.push('Once their doctor has weighed in, you can come back and run the check again for everyday routines.');
      addSource('aapParent');
      return out;
    }
    if (state === 'unsure') {
      out.headline = "Not enough to point to a habit yet";
      out.findings.push({ title: 'Too many answers were "Not sure"', why: 'That is normal. Most parents do not watch every snack and bottle. It means this check cannot point to a starting place without guessing, and we would rather not guess.' });
      out.next = 'Over the next 2 or 3 sessions, notice when they last ate and what it was, whether they drink before and during breaks, and roughly what time they fall asleep on school nights. Then run the check again.';
      out.notice = 'A quick note on your phone after each session is enough.';
      if (findings.length) out.other.push('One thing you did report: ' + RULES[findings[0]].title.toLowerCase() + '. It may be worth a look once you have the rest.');
      out.other.push(otherBase);
      if (a.concern === 'playing_time') out.other.push(coach);
      addSource('aapFood'); addSource('cdcSleep');
      return out;
    }
    if (state === 'habit') {
      var top = findings.slice(0, 2);
      out.headline = 'A habit worth reviewing';
      top.forEach(function (id) {
        var r = RULES[id];
        out.rulesUsed.push(id);
        out.findings.push({ id: id, title: r.title, why: r.why(a, band), action: careFirst && /food|snack|meal/.test(r.title.toLowerCase()) ? careAction() : r.action(a, band) });
        addSource(r.source);
      });
      out.next = out.findings[0].action;
      if (!careFirst && /long_gap|little_food|heavy_close/.test(top[0])) out.ideas = snackIdea(a, band);
      out.notice = 'Try it for the next 2 or 3 comparable sessions. Notice whether the routine was easy to keep and how they seemed. One better or worse ' + sessionNoun(a) + ' does not prove a cause either way.';
      if (a.concern === 'playing_time') out.other.push(coach);
      out.other.push(otherBase);
      if (careFirst && out.next !== careAction()) out.other.push(careAction());
      return out;
    }
    if (state === 'playing_time') {
      out.headline = 'Nothing in these routines stands out';
      out.findings.push({ title: 'The routines you reported look reasonable', why: 'From what you told us about food timing, drinks, sleep and rest, no obvious gap stands out. We are not going to invent one.' });
      out.next = coach;
      out.notice = 'After the conversation, pick one skill to practice at home for a few weeks, and keep the everyday routines steady.';
      out.other.push('Kids also develop at different rates, and a slower year is common. ' + otherBase);
      addSource('aapParent');
      return out;
    }
    out.headline = 'No obvious issue in these routines';
    out.findings.push({ title: 'The routines you reported look reasonable', why: 'From what you told us about food timing, drinks, sleep and rest, no obvious food, fluid or sleep issue stands out. That does not mean nothing is going on. It means this check did not find a clear starting place in these routines.' });
    var NOUN = { energy_out: 'running out of energy', varies: 'up-and-down energy', eating_hard: 'trouble eating before sport', worn_out: 'tiredness afterward' };
    out.next = 'Keep the current routine steady, and over the next few weeks notice whether the ' + (NOUN[a.concern] || 'pattern') + ' shows up on certain days, such as after short nights, long school days or back-to-back ' + T.units + '.';
    if (a.concern === 'basics') out.next = 'Keep doing what you are doing. If you want a ready-made plan for a specific day, the free day plan below lays out timing and a packing list.';
    out.notice = 'If the concern continues, talk with the coach about training load, or with their doctor about energy.';
    if (lightYoung(a, band)) out.other.unshift('For young kids in light activity of an hour or less, the American Academy of Pediatrics says they may not need a snack before and after. Regular meals, water and sleep matter most.');
    out.other.push(otherBase);
    if (careFirst) out.other.push(careAction());
    addSource('aapFood'); addSource('cdcSleep');
    return out;
  }
  function careAction() { return 'Because your athlete has a condition or allergy that affects food or drinks, follow their care plan or ask their doctor or dietitian before changing snacks, meal timing or sports drinks. The general ideas on this site may not fit their plan.'; }

  function told(a) {
    var T = root.KickSports ? root.KickSports.get(a.sport) : null;
    var rows = [];
    if (a.concern) rows.push(['Your concern', label('concern', a.concern)]);
    var who = [];
    if (a.age) who.push('Age ' + a.age);
    if (T && a.sport) who.push(T.name);
    if (a.setting) who.push(a.setting === 'game' && T ? cap(T.terms.day) : (a.setting === 'practice' ? 'Practice or training' : label('setting', a.setting)));
    if (a.length && a.length !== 'unsure') who.push('sessions ' + ({ short: 'under 1 hour', mid: 'of 1 to 2 hours', long: 'over 2 hours' }[a.length] || ''));
    if (who.length) rows.push(['Athlete', who.join(', ')]);
    if (a.lastAte || a.ateWhat) rows.push(['Food before', [a.lastAte ? (a.lastAte === 'unsure' ? 'Timing not sure' : label('lastAte', a.lastAte)) : '', a.ateWhat ? (a.ateWhat === 'unsure' ? 'what: not sure' : label('ateWhat', a.ateWhat).toLowerCase()) : ''].filter(Boolean).join(', ')]);
    if (a.drinkRoutine || a.drinkAccess) rows.push(['Drinks', [a.drinkRoutine ? 'Drinking routine: ' + label('drinkRoutine', a.drinkRoutine).toLowerCase() : '', a.drinkAccess ? 'drinks and breaks available: ' + label('drinkAccess', a.drinkAccess).toLowerCase() : ''].filter(Boolean).join('; ')]);
    if (a.sleep) rows.push(['School-night sleep', label('sleep', a.sleep)]);
    if (a.days) rows.push(['Days with organized sport', label('days', a.days)]);
    if (a.food && a.food.length) rows.push(['Food usually comes from', a.food.map(function (f) { return label('food', f); }).join(', ')]);
    return rows;
  }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  // Compact answers for a summary link (no name, no flags, no condition).
  var LINK_KEYS = ['concern', 'age', 'sport', 'setting', 'length', 'lastAte', 'ateWhat', 'drinkRoutine', 'drinkAccess', 'sleep', 'days'];
  function toQuery(a) {
    var p = new URLSearchParams();
    LINK_KEYS.forEach(function (k) { if (a[k] !== undefined && a[k] !== null && a[k] !== '') p.set('c_' + k, a[k]); });
    if (a.food && a.food.length) p.set('c_food', a.food.join(','));
    return p.toString();
  }
  function fromQuery(p) {
    if (!p.get('c_concern')) return null;
    var a = {};
    LINK_KEYS.forEach(function (k) { var v = p.get('c_' + k); if (v) a[k] = v; });
    if (a.age) a.age = parseInt(a.age, 10);
    a.food = (p.get('c_food') || '').split(',').filter(Boolean);
    a.flags = []; a.condition = '';
    var ok = Q.concern.some(function (x) { return x[0] === a.concern; });
    return ok ? a : null;
  }

  root.KickCheck = { Q: Q, label: label, evaluate: evaluate, ageBand: ageBand, RULES: RULES, SOURCES: SOURCES, REVIEW_STATUS: REVIEW_STATUS, REVIEW_NOTE: REVIEW_NOTE, toQuery: toQuery, fromQuery: fromQuery };
})(typeof window !== 'undefined' ? window : this);
