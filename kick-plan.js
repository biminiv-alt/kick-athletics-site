/* Kick Athletics: free day-plan engine.
   Built from the free packing planner's timing and cooler logic (gap rules,
   per-athlete amounts) and the food examples already published in the guides.
   No new nutrition formulas live here: only timing rules and food examples.
   Needs kick-sports.js loaded first. */
(function (root) {
  var Sports = root.KickSports;

  var SOURCES = {
    home:       { label: 'Home-cooked meals or leftovers', tag: 'From home' },
    packed:     { label: 'Groceries and packed snacks', tag: 'Packed' },
    drive:      { label: 'Fast food or drive-thru', tag: 'Drive-thru' },
    restaurant: { label: 'Restaurants or takeout', tag: 'Restaurant' },
    hotel:      { label: 'Hotel breakfast or travel food', tag: 'Hotel / travel' },
    concession: { label: 'Concession stand or convenience store', tag: 'Snack bar' },
    mix:        { label: 'A mix / not sure yet', tag: '' }
  };
  var SOURCE_ORDER = ['home', 'packed', 'drive', 'restaurant', 'hotel', 'concession', 'mix'];

  // Food examples per meal slot and food source (from the published guides)
  var FOOD = {
    dinnerBefore: {
      home: 'A familiar dinner with plenty of carbs: pasta, rice or potatoes with chicken or another lean protein, plus a full glass of water. Nothing brand new.',
      restaurant: 'Pasta with a simple sauce, a rice bowl or burrito, or grilled chicken with rice or a potato. Go easy on fried appetizers.',
      drive: 'A turkey or chicken sub, or a bean and rice burrito or chicken burrito bowl. Water or milk instead of soda.',
      hotel: 'Pasta, a rice bowl or grilled chicken with a potato near the hotel. A small bedtime snack helps if dinner was early.'
    },
    breakfast: {
      home: 'Oatmeal, eggs and toast, or a bagel with peanut butter and fruit, plus water.',
      hotel: 'From the hotel breakfast: oatmeal with fruit, a bagel or toast with peanut butter, yogurt, and juice or milk. Skip the pastry tray.',
      packed: 'A bagel with peanut butter and a banana, eaten on the way, plus water.',
      drive: 'An English muffin egg sandwich, oatmeal or a bagel, plus a banana.',
      restaurant: 'Pancakes or toast with eggs and fruit. Keep the bacon and hash browns small.'
    },
    breakfastEarly: {
      home: 'A banana and toast or half a bagel, plus water. Small is fine when the start is soon.',
      hotel: 'Grab a bagel and a banana from the hotel breakfast to eat in the car.',
      packed: 'A banana and a granola bar or half a bagel in the car, plus water.',
      drive: 'An English muffin or a plain bagel and a banana. Keep it small.',
      restaurant: 'Toast or a plain bagel and fruit. Keep it small.'
    },
    lunch: {
      packed: 'A turkey or peanut butter sandwich or wrap, pretzels, fruit and water.',
      home: 'Leftover pasta or rice, or a sandwich, with fruit and water.',
      restaurant: 'A sub, a pasta dish or a rice bowl. Skip anything greasy.',
      drive: 'A grilled chicken sandwich or turkey sub with a fruit cup and water. Save the fries for later.',
      concession: 'A plain hot dog or turkey sandwich, a banana and water.'
    },
    realSnack: {
      packed: 'A turkey or peanut butter sandwich, yogurt with granola, or crackers and cheese with fruit.',
      home: 'A bowl of cereal with milk, or leftover rice or pasta from last night.',
      concession: 'A granola bar and a banana, plus water.',
      drive: 'Half a turkey sub or an English muffin egg sandwich, plus water. Skip the fries.'
    },
    topOff: {
      packed: 'Half a banana, a few pretzels or an applesauce pouch, with a few sips of water.',
      concession: 'A banana or a few pretzels and water. Skip candy and soda.',
      home: 'Half a banana or a slice of toast, with a few sips of water.'
    },
    gapShort: {
      packed: 'Orange slices, half a banana, a handful of pretzels or an applesauce pouch. Nothing heavy.',
      concession: 'A banana or a small bag of pretzels and water. Nothing heavy.',
      home: 'Orange slices, half a banana or a few crackers. Nothing heavy.'
    },
    gapMid: {
      packed: 'A granola bar or half a bagel, plus fruit and water. Sip water until warmups.',
      concession: 'A soft pretzel or a granola bar, fruit if they have it, and water.',
      home: 'Half a bagel or toast with a little peanut butter, and water.'
    },
    gapMid2: {
      packed: 'Half a sandwich or a bagel, fruit and a cheese stick. Finish eating at least 60 minutes before the next one.',
      concession: 'Half a turkey sandwich or a plain hot dog, a banana and water.',
      drive: 'Half a sub or a small plain burger with apple slices and water. Finish eating at least 60 minutes before the next one.',
      home: 'Half a sandwich, fruit and a cheese stick if home is close.'
    },
    gapLong: {
      packed: 'A turkey sandwich or a wrap, fruit, and milk or yogurt. Eat in the first 30 minutes, then water only.',
      drive: 'With 2 hours or more, a small drive-thru meal works: grilled chicken sandwich or turkey sub, fruit cup and water. No large fries or shakes.',
      restaurant: 'A quick order: a sandwich or pasta with a simple sauce. Finish eating at least 60 minutes before the next one.',
      concession: 'A slice of cheese pizza or a turkey sandwich, fruit and water.',
      home: 'If home is close: a sandwich, fruit and milk.'
    },
    after: {
      packed: 'Chocolate milk and a sandwich, or yogurt and a bagel.',
      concession: 'Chocolate milk and a soft pretzel or sandwich.',
      drive: 'This is the time for the drive-thru treat: a burger or chicken sandwich with milk or chocolate milk.',
      home: 'Chocolate milk, or yogurt and fruit, as soon as you are home.',
      restaurant: 'If dinner is more than an hour away, chocolate milk or fruit in the car first.'
    },
    dinner: {
      home: 'A simple plate: half carbs (rice, pasta, potatoes, bread), a quarter protein (chicken, beef, fish, eggs, beans) and a quarter fruit or vegetables.',
      restaurant: 'Pasta, a rice bowl, fajitas, or grilled chicken with a potato. Bread or rolls are fine.',
      drive: 'A burger or chicken sandwich with milk, plus fruit or a side salad. Fine once the day is done.',
      hotel: 'Pasta, a rice bowl or grilled chicken with rice near the hotel, then an early night.'
    }
  };

  // Which food source to try first for each slot
  var PREF = {
    dinnerBefore: ['home', 'restaurant', 'drive', 'hotel'],
    breakfast: ['home', 'hotel', 'packed', 'drive', 'restaurant'],
    breakfastEarly: ['home', 'hotel', 'packed', 'drive', 'restaurant'],
    lunch: ['packed', 'home', 'restaurant', 'drive', 'concession'],
    realSnack: ['packed', 'home', 'concession', 'drive'],
    topOff: ['packed', 'concession', 'home'],
    gapShort: ['packed', 'concession', 'home'],
    gapMid: ['packed', 'concession', 'home'],
    gapMid2: ['packed', 'drive', 'concession', 'home'],
    gapLong: ['packed', 'drive', 'restaurant', 'concession', 'home'],
    after: ['packed', 'concession', 'drive', 'home', 'restaurant'],
    dinner: ['home', 'restaurant', 'drive', 'hotel']
  };
  // Where an otherwise-unused source fits best
  var HOME_SLOT = {
    home: ['dinner', 'dinnerBefore', 'breakfast', 'breakfastEarly'],
    packed: ['lunch', 'gapLong', 'gapMid2', 'realSnack', 'after'],
    drive: ['dinner', 'gapLong', 'gapMid2', 'after', 'lunch', 'breakfast', 'dinnerBefore'],
    restaurant: ['dinner', 'dinnerBefore', 'gapLong', 'lunch'],
    hotel: ['breakfast', 'breakfastEarly', 'dinner', 'dinnerBefore'],
    concession: ['gapMid', 'gapShort', 'gapMid2', 'after', 'topOff', 'lunch']
  };

  function cleanSources(list) {
    var out = [];
    (list || []).forEach(function (s) { if (SOURCES[s] && out.indexOf(s) < 0) out.push(s); });
    var specific = out.filter(function (s) { return s !== 'mix'; });
    if (specific.length) return { list: specific, mix: false };
    return { list: ['home', 'packed'], mix: true }; // "A mix / not sure yet" or nothing picked
  }

  function gapSlot(g) { return g < 45 ? 'gapShort' : g < 90 ? 'gapMid' : g < 120 ? 'gapMid2' : 'gapLong'; }
  var GAP_TITLE = {
    gapShort: 'Water, then a quick, light carb',
    gapMid: 'Small snack right after it ends',
    gapMid2: 'Snack now, more if they are still hungry',
    gapLong: 'Real mini meal right away'
  };

  function parseTime(t) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(t || '');
    if (!m) return null;
    var h = +m[1], mi = +m[2];
    if (h > 23 || mi > 59) return null;
    return h * 60 + mi;
  }
  function fmt(mins) {
    mins = ((mins % 1440) + 1440) % 1440;
    var h = Math.floor(mins / 60), m = mins % 60;
    return (h % 12 === 0 ? 12 : h % 12) + ':' + (m < 10 ? '0' : '') + m + ' ' + (h >= 12 ? 'PM' : 'AM');
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function build(input) {
    var o = Object.assign({ sport: 'other', plan: 'game', other: '', count: 0, gap: 60, time: '', length: 'mid', school: 'yes', wx: '', food: [], focus: '', kids: 1 }, input || {});
    var sp = Sports.get(o.sport), T = sp.terms;
    var isGolf = sp.t === 'round';
    var isMeet = sp.t === 'meet' || sp.t === 'race';
    var comp = o.plan === 'tournament' || o.plan === 'game' || (o.plan === 'practice' && o.other === 'tryout');
    var kind = o.plan === 'practice' ? (o.other || 'practice') : o.plan;
    var wx = o.wx || (sp.w === 'in' ? 'in' : 'cool');
    var hot = wx === 'hot';
    var src = cleanSources(o.food);
    var start = parseTime(o.time);
    var count = Math.max(1, Math.min(5, parseInt(o.count, 10) || (o.plan === 'tournament' ? 3 : 1)));
    if (isGolf || kind === 'tryout') count = 1;
    var gap = parseInt(o.gap, 10) || 60;
    // o.band ('early' | 'mid' | 'late') stands in for a start time when only the rough time of day is known
    var early = start !== null ? start < 9 * 60 : o.band === 'early';
    var late = start !== null ? start >= 12 * 60 : o.band === 'late';

    // ---- choose a food source for every slot we use ----
    var slots = [];
    var items = [];
    function add(item) { if (item.slot) slots.push(item.slot); items.push(item); return item; }
    function at(offset) { return start === null ? '' : fmt(start + offset); }

    var startWord = T.startOne.replace(/ \(.*\)$/, '').toLowerCase();
    var firstWord = count > 1 ? T.start.replace(/ \(.*\)$/, '').toLowerCase() : (comp ? 'the ' + T.unit : 'the start');
    if (isGolf) firstWord = 'tee time';
    if (kind === 'tryout') firstWord = 'check-in';
    var pracWord = { practice: 'practice', training: 'training', camp: 'camp', tryout: 'check-in', recovery: '', something: 'the activity' }[kind] || 'practice';

    if (comp) {
      add({ when: o.plan === 'tournament' ? 'Night before day 1' : 'Night before', slot: 'dinnerBefore', title: 'Familiar, carb-rich dinner and a full water bottle', note: o.plan === 'tournament' || early ? 'Pack the cooler tonight so the morning is calm.' : '' });
      if (early) {
        add({ when: 'Wake-up', clock: '', slot: 'breakfastEarly', title: 'Light breakfast, even if it is early' });
      } else {
        add({ when: '2 to 3 hrs before ' + firstWord, clock: at(-150), slot: 'breakfast', title: late ? 'Normal breakfast' : 'Real breakfast' });
        if (late) add({ when: '2 to 3 hrs before ' + firstWord, clock: at(-150), slot: 'lunch', title: 'Light lunch' });
        if (late) items[items.length - 2].when = 'Morning', items[items.length - 2].clock = '';
      }
      if (kind === 'tryout') {
        add({ when: '45 to 60 min before check-in', clock: at(-50), slot: 'topOff', title: 'Last small snack', note: 'If nerves make eating hard, smaller and blander is better than skipping.' });
      } else {
        add({ when: '30 min before ' + firstWord, clock: at(-30), slot: 'topOff', title: 'Top-off snack if they are hungry' });
      }

      if (isGolf) {
        add({ when: 'Tee time', clock: at(0), title: 'Every hole: a few sips of water', detail: 'Every 3 to 4 holes, a small snack before they feel hungry: a banana, a granola bar, crackers or half a PB&J.' + (hot ? ' On hot days, a sports drink during the round helps replace salt lost in sweat.' : '') });
        add({ when: 'At the turn', slot: 'lunch', title: 'A bigger snack' });
      } else if (kind === 'tryout') {
        add({ when: 'Check-in', clock: at(0), title: 'Water at every break', detail: 'Have a snack ready for breaks in a long evaluation: orange slices, a banana, pretzels or fig bars. A sports drink helps if it runs over 90 minutes or the gym is hot.' });
      } else {
        for (var i = 1; i <= count; i++) {
          var label = cap(T.unit) + (count > 1 ? ' ' + i : '');
          var during = isMeet
            ? { title: 'A few sips of water before each ' + T.unit, detail: 'Mostly nothing to eat right before. Keep a bottle at their spot.' + (hot || count >= 3 ? ' On long days, a sports drink can help.' : '') }
            : { title: hot ? 'Water at every break, sports drink for the second half' : 'Water at every break', detail: hot ? 'Keep bottles in the shade and the cooler closed.' : 'A few big sips every 15 to 20 minutes.' };
          add({ when: label, clock: i === 1 ? at(0) : '', title: during.title, detail: during.detail });
          if (i < count) {
            var gs = gapSlot(gap);
            add({ when: T.between + ' ' + i + ' and ' + (i + 1), slot: gs, title: GAP_TITLE[gs] });
          }
        }
      }
      add({ when: (count > 1 ? 'After the last ' : 'After the ') + (isGolf ? 'round' : kind === 'tryout' ? 'tryout' : T.unit), slot: 'after', title: 'Carbs plus protein within an hour' });
      if (o.plan === 'tournament') {
        add({ when: 'Evening between days', slot: 'dinner', title: 'Real dinner, refill and repack', note: 'Refill bottles, restock the cooler and get to bed early. Day 2 runs the same way: adjust it to the new start time.' });
      } else {
        add({ when: 'Dinner', slot: 'dinner', title: 'Normal dinner' });
      }
    } else if (kind === 'recovery') {
      add({ when: 'Breakfast', slot: 'breakfast', title: 'Normal breakfast' });
      add({ when: 'Lunch', slot: 'lunch', title: 'Normal lunch' });
      add({ when: 'Afternoon', slot: 'realSnack', title: 'An afternoon snack' });
      add({ when: 'Dinner', slot: 'dinner', title: 'Normal dinner' });
      add({ when: 'All day', title: 'Water with meals and in between', detail: 'Rest days are still eating days. Growing athletes need regular meals and snacks even when they are not training.' });
    } else if (kind === 'camp') {
      add({ when: '1 to 2 hrs before drop-off', clock: at(-90), slot: 'breakfast', title: 'Real breakfast' });
      add({ when: 'Short breaks', clock: '', slot: 'topOff', title: 'Quick snack and water', detail: 'Granola bars, fig bars, applesauce pouches or string cheese. Check the camp\'s nut rules first.' });
      add({ when: 'Lunch break', slot: 'lunch', title: 'Lunch with carbs, some protein and something salty' });
      add({ when: 'Pick-up', slot: 'after', title: 'Snack within an hour' });
      add({ when: 'Dinner', slot: 'dinner', title: 'Normal dinner and an early night', note: 'Most camps run several days in a row.' });
    } else {
      // practice, weekend training, something else
      var fromSchool = kind === 'practice' && o.school !== 'no';
      add({ when: 'Breakfast', slot: 'breakfast', title: 'A real breakfast' });
      if (fromSchool) add({ when: 'School lunch', slot: 'lunch', title: 'A lunch they will actually finish' });
      else add({ when: start !== null && start >= 14 * 60 ? 'Lunch' : '', slot: start !== null && start >= 14 * 60 ? 'lunch' : '', title: '' });
      if (!items[items.length - 1].title) items.pop();
      add({ when: fromSchool ? 'After school, 60 to 90 min before ' + pracWord : '60 to 90 min before ' + pracWord, clock: at(-75), slot: 'realSnack', title: 'A real snack', note: fromSchool ? 'Straight from school to the field? Eat in the car and pick from the quick options.' : '' });
      if (o.length === 'long' || (start !== null && start >= 18 * 60)) {
        add({ when: '30 min before ' + pracWord, clock: at(-30), slot: 'topOff', title: 'Small quick carb' });
      }
      var long = o.length === 'long' || hot;
      add({ when: cap(pracWord === 'the activity' ? 'During' : 'During ' + pracWord), clock: at(0), title: 'Water at every break', detail: long ? 'A sports drink helps when it runs 2 hours or more, or it is hot.' : 'A full bottle in the bag, and a few big sips before warmup.' });
      add({ when: 'Right after', slot: 'after', title: 'Snack if dinner is more than an hour away' });
      add({ when: 'Dinner', slot: 'dinner', title: 'Recovery dinner within an hour or two', note: start !== null && start >= 18 * 60 ? 'Late practice: keep it simple and eat as soon as you get home.' : '' });
    }

    // ---- assign food sources to slots ----
    var pick = {};
    slots.forEach(function (sl) {
      var opts = PREF[sl].filter(function (s) { return src.list.indexOf(s) >= 0; });
      pick[sl] = opts.length ? opts[0] : null;
    });
    // make sure every selected source shows up somewhere
    src.list.forEach(function (s) {
      var used = Object.keys(pick).some(function (k) { return pick[k] === s; });
      if (used) return;
      var spots = HOME_SLOT[s] || [];
      for (var j = 0; j < spots.length; j++) {
        var sl = spots[j];
        if (!(sl in pick) || !FOOD[sl][s]) continue;
        var cur = pick[sl];
        var curUses = Object.keys(pick).filter(function (k) { return pick[k] === cur; }).length;
        if (cur === null || curUses > 1) { pick[sl] = s; break; }
      }
    });

    items.forEach(function (it) {
      if (!it.slot) return;
      var s = pick[it.slot];
      var text = s ? FOOD[it.slot][s] : FOOD[it.slot][PREF[it.slot][0]];
      it.source = s && !src.mix ? SOURCES[s].tag : '';
      it.detail = it.detail || text;
      if (it.note) it.detail += ' ' + it.note;
    });
    items.forEach(function (it) { if (!it.slot && it.note) it.detail = (it.detail ? it.detail + ' ' : '') + it.note; });

    // ---- alternatives (1 or 2) ----
    var alts = [];
    for (var a = 0; a < items.length && alts.length < 1; a++) {
      var it2 = items[a];
      if (!it2.slot || it2.slot === 'dinnerBefore') continue;
      var other = src.list.filter(function (s) { return s !== pick[it2.slot] && FOOD[it2.slot][s]; })[0];
      if (!other) continue;
      var SLOTNAME = { breakfast: 'breakfast', breakfastEarly: 'breakfast', lunch: isGolf ? 'the turn' : 'lunch', realSnack: 'the pre-' + (kind === 'camp' ? 'camp' : 'practice') + ' snack', topOff: 'the top-off snack', gapShort: T.between.toLowerCase(), gapMid: T.between.toLowerCase(), gapMid2: T.between.toLowerCase(), gapLong: T.between.toLowerCase(), after: 'right after', dinner: 'dinner' };
      alts.push({ title: SOURCES[other].tag + ' option for ' + SLOTNAME[it2.slot], detail: FOOD[it2.slot][other] });
    }
    if (comp && src.list.indexOf('concession') < 0) {
      alts.push({ title: 'Forgot the cooler?', detail: 'Snack-bar picks between ' + T.units + ': a banana, pretzels or a soft pretzel, a granola bar and water. Save nachos, candy and slushies for after.' });
    }
    if (alts.length < 2 && src.list.indexOf('drive') < 0) {
      alts.push({ title: 'Running late?', detail: 'Drive-thru order: a grilled chicken sandwich or turkey sub, a fruit cup or apple slices, and water. Save the fries and shake for the ride home.' });
    }
    alts = alts.slice(0, 2);

    // ---- packing checklist ----
    var q = function (n) { return Math.max(1, Math.ceil(n)); };
    var kids = Math.max(1, parseInt(o.kids, 10) || 1);
    var cooler = src.list.indexOf('packed') >= 0 || src.list.indexOf('home') >= 0 || src.mix;
    var food = [], gear = [];
    var P = function (n, one, many) { return n === 1 ? one : many; };
    if (comp && kind !== 'tryout' && !isGolf) {
      var gaps = Math.max(0, count - 1);
      food.push([q((count + 1 + (hot ? 1 : 0)) * kids), '20 oz water bottles, full (one frozen if it is hot)']);
      var sd = (count >= 3 || hot || (count >= 2 && sp.i === 'high')) ? q((hot ? Math.max(1, count - 1) : Math.max(1, Math.floor(count / 2))) * kids) : 0;
      if (sd) food.push([sd, (sd === 1 ? 'sports drink' : 'sports drinks') + ' (12 to 20 oz), for later ' + T.units]);
      food.push([q((count + 1) * kids + 1), 'pieces of easy fruit: bananas, clementines, or a bag of orange slices or grapes']);
      var shortGaps = gap < 90 ? gaps : 0, longGaps = gap >= 90 ? gaps : 0;
      food.push([q((Math.max(1, shortGaps) + 1) * kids + 1), 'quick carbs: small pretzel bags, nut-free granola bars, fig bars or crackers']);
      if (gaps > 0 && gap < 45) food.push([q(gaps * kids), (gaps * kids === 1 ? 'applesauce or fruit pouch for the short gap' : 'applesauce or fruit pouches for the short gaps')]);
      if (cooler) {
        if (gap >= 60 && gap < 120 && gaps > 0) { var nB = q(Math.min(gaps, 2) * kids); food.push([nB, P(nB, 'plain bagel or bread roll', 'plain bagels or bread rolls')]); }
        if (longGaps > 0) { var nS = q(Math.min(longGaps, 2) * kids); food.push([nS, P(nS, 'turkey or ham sandwich or wrap', 'turkey or ham sandwiches or wraps') + ', on ice']); }
        var nC = q((longGaps > 0 ? 2 : 1) * kids); food.push([nC, P(nC, 'cheese stick or yogurt tube', 'cheese sticks or yogurt tubes') + ', on ice']);
        food.push([q(kids), P(kids, 'chocolate milk', 'chocolate milks') + ' (8 oz), on ice, for after the last ' + T.unit]);
      }
      if (count >= 3 || hot) food.push([1, 'bag of salty pretzels or crackers to share, for the salt']);
      if (o.plan === 'tournament') food.push([1, 'grocery run for day 2: bagels, fruit, yogurt, deli turkey and water']);
      gear.push('Cooler with ' + (count >= 3 || hot ? '2 to 3' : '1 to 2') + ' ice packs');
    } else if (isGolf) {
      food.push([2 * kids, 'water bottles (freeze one the night before)']);
      food.push([2 * kids, 'bananas or clementines']);
      food.push([2 * kids, 'granola bars or pretzel bags']);
      food.push([kids, P(kids, 'sandwich or wrap', 'sandwiches or wraps') + ' for the turn']);
      food.push([kids, P(kids, 'bag', 'bags') + ' of trail mix or nut-free snack mix']);
      if (hot) food.push([kids, P(kids, 'sports drink', 'sports drinks') + ' for the back nine']);
      food.push([kids, P(kids, 'chocolate milk or smoothie', 'chocolate milks or smoothies') + ' for after the round (on ice)']);
    } else if (kind === 'tryout' || kind === 'camp') {
      food.push([2 * kids, 'water bottles']);
      food.push([kids, P(kids, 'sports drink', 'sports drinks') + ' for a long session']);
      if (kind === 'camp') food.push([kids, P(kids, 'packed lunch with an ice pack', 'packed lunches with ice packs')]);
      food.push([2 * kids, 'snacks for breaks: banana, granola bar or pretzels']);
      food.push([kids, P(kids, 'recovery snack', 'recovery snacks') + ' for the ride home: chocolate milk or a sandwich']);
    } else if (kind === 'recovery') {
      food.push([kids, P(kids, 'water bottle', 'water bottles') + ' for the day']);
      food.push([kids, P(kids, 'afternoon snack', 'afternoon snacks')]);
    } else {
      var longP = o.length === 'long' || hot;
      food.push([(longP ? 2 : 1) * kids, P((longP ? 2 : 1) * kids, 'water bottle', 'water bottles') + ', full']);
      food.push([kids, 'pre-' + (kind === 'practice' ? 'practice' : 'training') + P(kids, ' snack', ' snacks')]);
      if (o.length === 'long' || (start !== null && start >= 18 * 60)) food.push([kids, P(kids, 'quick carb', 'quick carbs') + ' for later: banana, pretzels or a fig bar']);
      if (longP) food.push([kids, P(kids, 'sports drink', 'sports drinks')]);
      food.push([kids, P(kids, 'car snack', 'car snacks') + ' for after: chocolate milk and a banana or cheese stick (ice pack if it is warm)']);
    }
    gear.push('Wipes and hand sanitizer');
    if (comp) gear.push('Trash bag and napkins');
    if (wx !== 'in' && kind !== 'recovery') gear.push('Sunscreen and a hat');
    if (comp && wx !== 'in' && !isGolf) gear.push('Folding chair or blanket');
    if (hot) gear.push('Wet towel or cooling towel, in the cooler');
    if (kind !== 'recovery') sp.gear.forEach(function (g) { gear.push(g); });
    if (comp) gear.push('Phone charger or battery pack');

    // ---- tips for the focus they picked ----
    var TIPS = {
      energy: 'If energy dips late, check that they had a real meal 2 to 3 hours before and a small carb top-off before the start, and keep the water bottle going.',
      stomach: 'For a nervous stomach, keep the last meal small and plain (toast, bananas, pretzels, applesauce) and skip greasy, spicy or very high-fiber food in the 2 to 3 hours before. Try new foods on a rest day.',
      picky: 'Use foods they already eat. Familiar bagels, crackers, turkey roll-ups, fruit pouches and chocolate milk all work.',
      heat: 'On hot days or for heavy sweaters: start with a full bottle, drink at every break, and add salty snacks and a sports drink on long days. If cramps, headaches or dizziness keep happening, talk to their doctor.'
    };
    var tip = TIPS[o.focus] || '';

    // ---- assumptions ----
    var assume = [];
    if (comp) assume.push('Timing follows a simple rule: a real meal 2 to 3 hours before, a small snack 30 to 60 minutes before, carbs plus protein within an hour after.');
    else if (kind !== 'recovery') assume.push('Timing follows a simple rule: a real snack 60 to 90 minutes before, a small carb only if it is close to the start, and food within an hour after.');
    if (start === null && kind !== 'recovery') assume.push('You did not enter a start time, so times are shown relative to the start.');
    if (comp && count > 1 && !isGolf) assume.push('Food ' + T.between.toLowerCase() + ' is based on the gap you picked: the shorter the gap, the lighter the food.');
    assume.push('Amounts follow appetite. Offer more if they are still hungry.');
    if (src.mix) assume.push('You picked "a mix / not sure yet", so this uses home and packed food. Change your food choices any time.');
    assume.push('General guidance for healthy kids, not medical or nutrition advice. If your athlete has a food allergy, diabetes or another condition, follow their doctor\'s plan.');

    // ---- titles ----
    var noun = { tournament: 'tournament weekend', game: isGolf ? 'round' : isMeet || sp.t === 'perf' ? T.day.replace(' day', '') + ' day' : T.day, practice: 'practice day', training: 'training day', camp: 'camp day', tryout: 'tryout day', recovery: 'recovery day', something: 'activity day' }[kind];
    if (o.plan === 'game' && isGolf) noun = 'tournament round';
    var title = (sp.id === 'other' ? '' : sp.name + ' ') + noun + ' plan';
    var sub = [];
    if (comp && !isGolf && kind !== 'tryout') sub.push(count + ' ' + (count === 1 ? T.unit : T.units) + (o.plan === 'tournament' ? ' on day 1' : ''));
    if (start !== null) sub.push((comp ? (isGolf ? 'tee time ' : count > 1 ? 'first ' + T.unit + ' at ' : 'starts ') : 'starts ') + fmt(start));
    sub.push(wx === 'in' ? 'indoors' : hot ? 'outside in the heat' : 'outside');

    return {
      title: cap(title), sub: cap(sub.join(', ')), sport: sp, terms: T,
      timeline: items, food: food, gear: gear, alts: alts, tip: tip, assumptions: assume,
      sources: src
    };
  }

  root.KickPlan = { build: build, SOURCES: SOURCES, SOURCE_ORDER: SOURCE_ORDER, fmt: fmt, parseTime: parseTime };
})(window);
