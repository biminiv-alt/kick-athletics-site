/* Kick Athletics: one shared sport list for the homepage quiz, the guide-page
   quiz box, the packing planner and the paid plan. Stable lowercase ids.
   Old saved values ("Softball", "swim", "track") still load through LEGACY. */
(function (root) {
  // Terminology families
  var T = {
    game:  { unit: 'game',  units: 'games',  day: 'game day',  between: 'Between games',  start: 'First game',  startOne: 'Game time',  count: 'Games that day',  gap: 'Typical gap between games' },
    match: { unit: 'match', units: 'matches', day: 'match day', between: 'Between matches', start: 'First match', startOne: 'Match time', count: 'Matches that day', gap: 'Typical gap between matches' },
    meet:  { unit: 'event', units: 'events', day: 'meet day',  between: 'Between events', start: 'First event (or warmups)', startOne: 'Event time (or warmups)', count: 'Events that day', gap: 'Typical wait between events' },
    race:  { unit: 'race',  units: 'races',  day: 'race day',  between: 'Between races',  start: 'First race (or warmups)', startOne: 'Race time (or warmups)', count: 'Races that day', gap: 'Typical wait between races' },
    perf:  { unit: 'performance', units: 'performances', day: 'competition day', between: 'Between performances', start: 'First performance (or check-in)', startOne: 'Performance time (or check-in)', count: 'Performances that day', gap: 'Typical wait between performances' },
    round: { unit: 'round', units: 'rounds', day: 'round day', between: 'Between rounds', start: 'Tee time', startOne: 'Tee time', count: 'Rounds', gap: '' },
    other: { unit: 'game or event', units: 'games or events', day: 'competition day', between: 'Between games or events', start: 'First game or event', startOne: 'Start time', count: 'Games or events that day', gap: 'Typical gap between them' }
  };

  // i = intensity (as the packing planner used it), w = usually indoors or outdoors
  var SPORTS = [
    { id: 'soccer',        name: 'Soccer',          t: 'game',  i: 'high', w: 'out', common: 1, guide: '/articles/what-to-eat-before-a-soccer-game/',
      gear: ['Cleats and shin guards', 'Game jersey, shorts and socks, plus a spare pair of socks', 'Ball, pumped', 'Hair ties or sweatband'] },
    { id: 'basketball',    name: 'Basketball',      t: 'game',  i: 'high', w: 'in',  common: 1, guide: '/articles/what-to-eat-before-a-basketball-game/',
      gear: ['Court shoes (carried in the bag)', 'Home and away jerseys', 'Sweat towel and spare socks'] },
    { id: 'baseball',      name: 'Baseball',        t: 'game',  i: 'low',  w: 'out', common: 1, guide: '/articles/what-to-eat-before-a-baseball-game/',
      gear: ['Glove and batting gloves', 'Bat, helmet and cup', 'Cleats', 'Spare undershirt'] },
    { id: 'softball',      name: 'Softball',        t: 'game',  i: 'low',  w: 'out', common: 1, guide: '/articles/what-to-eat-before-a-softball-game/',
      gear: ['Glove and batting gloves', 'Bat and helmet with face mask', 'Cleats', 'Spare socks'] },
    { id: 'volleyball',    name: 'Volleyball',      t: 'match', i: 'mod',  w: 'in',  common: 1, guide: '/articles/what-to-eat-before-a-volleyball-game/',
      gear: ['Court shoes (carried in the bag)', 'Knee pads', 'Jersey and spandex', 'Hair ties'] },
    { id: 'football',      name: 'Football',        t: 'game',  i: 'high', w: 'out', common: 1, guide: '/articles/what-to-eat-before-a-football-game/',
      gear: ['Helmet, pads and mouthguard', 'Cleats', 'Gloves', 'Spare socks and undershirt'] },
    { id: 'hockey',        name: 'Hockey',          t: 'game',  i: 'high', w: 'in',  common: 1, guide: '/articles/what-to-eat-before-a-hockey-game/',
      gear: ['Skates, helmet and mouthguard', 'Stick, tape and spare laces', 'Base layer and dry clothes for after'] },
    { id: 'lacrosse',      name: 'Lacrosse',        t: 'game',  i: 'high', w: 'out', common: 1, guide: '/articles/what-to-eat-before-a-lacrosse-game/',
      gear: ['Stick, goggles or helmet, and mouthguard', 'Cleats', 'Gloves and pads', 'Spare socks'] },
    { id: 'swimming',      name: 'Swimming',        t: 'meet',  i: 'mod',  w: 'in',  guide: '/articles/what-to-eat-at-a-swim-meet/',
      gear: ['Suit, cap and goggles, plus a spare pair of goggles', 'Two towels', 'Warm layer and deck shoes', 'Marker for the heat sheet'] },
    { id: 'diving',        name: 'Diving',          t: 'meet',  i: 'low',  w: 'in',  guide: '/articles/what-to-eat-at-a-swim-meet/',
      gear: ['Suit and a small shammy towel', 'Two dry towels', 'Warm layer and deck shoes'] },
    { id: 'golf',          name: 'Golf',            t: 'round', i: 'low',  w: 'out', guide: '/articles/junior-golf-tournament-food/',
      gear: ['Clubs, balls, tees and a ball marker', 'Glove and golf shoes', 'Hat, sunscreen and rain layer', 'Towel'] },
    { id: 'tennis',        name: 'Tennis',          t: 'match', i: 'high', w: 'out', guide: '/articles/tennis-tournament-food/',
      gear: ['Racquets and a new can of balls', 'Court shoes', 'Hat, sunscreen and a towel', 'Spare shirt and socks'] },
    { id: 'track',         name: 'Track and field', t: 'meet',  i: 'high', w: 'out', guide: '/articles/what-to-eat-at-a-track-meet/',
      gear: ['Spikes and trainers', 'Uniform and warmups', 'Shade (tent or umbrella) and a blanket', 'Safety pins for the bib'] },
    { id: 'cross_country', name: 'Cross country',   t: 'race',  i: 'high', w: 'out', guide: '/articles/cross-country-meet-food/',
      gear: ['Spikes or racing flats, plus trainers', 'Uniform and warm layers', 'Dry clothes for after', 'Safety pins for the bib'] },
    { id: 'wrestling',     name: 'Wrestling',       t: 'match', i: 'high', w: 'in',  guide: '/articles/wrestling-tournament-food/',
      gear: ['Wrestling shoes and headgear', 'Singlet', 'Warm layer and slides', 'Blanket or chair for the stands'] },
    { id: 'gymnastics',    name: 'Gymnastics',      t: 'meet',  i: 'mod',  w: 'in',  guide: '/articles/gymnastics-meet-food/',
      gear: ['Competition leotard and warmups', 'Grips and tape if used', 'Hair supplies', 'Warm layer'] },
    { id: 'cheer',         name: 'Cheer',           t: 'perf',  i: 'mod',  w: 'in',  guide: '/articles/cheer-competition-food/',
      gear: ['Uniform, bow and cheer shoes', 'Hair and makeup kit', 'Warm layer and slides'] },
    { id: 'dance',         name: 'Dance',           t: 'perf',  i: 'mod',  w: 'in',  guide: '/articles/dance-competition-food/',
      gear: ['Costumes and shoes for each routine', 'Hair and makeup kit', 'Warm layer and slides'] },
    { id: 'other',         name: 'Other / multiple sports', t: 'other', i: 'mod', w: 'out', guide: '/articles/how-long-before-a-game-should-kids-eat/',
      gear: ['Uniform and the right shoes', 'Spare socks and a change of shirt'] }
  ];

  var BY_ID = {};
  SPORTS.forEach(function (s) { s.terms = T[s.t]; BY_ID[s.id] = s; });

  // Older saved values and links
  var LEGACY = {
    'softball': 'softball', 'baseball': 'baseball', 'soccer': 'soccer', 'basketball': 'basketball', 'hockey': 'hockey', 'lacrosse': 'lacrosse',
    'football': 'football', 'volleyball': 'volleyball', 'tennis': 'tennis', 'wrestling': 'wrestling', 'golf': 'golf',
    'swim': 'swimming', 'swimming': 'swimming', 'diving': 'diving', 'track': 'track', 'track and field': 'track',
    'cross country': 'cross_country', 'cross_country': 'cross_country', 'xc': 'cross_country',
    'gymnastics': 'gymnastics', 'cheer': 'cheer', 'dance': 'dance', 'other': 'other'
  };

  function normalize(v) {
    if (!v) return '';
    if (BY_ID[v]) return v;
    var k = String(v).toLowerCase().trim();
    return LEGACY[k] || (BY_ID[k] ? k : '');
  }
  function get(id) { return BY_ID[normalize(id)] || BY_ID.other; }

  root.KickSports = { list: SPORTS, terms: T, normalize: normalize, get: get };
})(window);
