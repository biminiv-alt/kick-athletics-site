/* Quiz starter for guide pages. Draws its own contents from the shared sport
   list, so all guide pages show the same 19 sports and the same wording.
   Saves the optional first name and the sport in this browser only, then opens
   the homepage quiz at the next step. Nothing personal goes in the address bar.
   A page can preselect a sport with <form data-quiz-box data-sport="swimming">. */
(function () {
  var KEY = 'kick_athletics_state_v2';
  var IN_PREVIEW = location.pathname.indexOf('/preview') === 0;
  var HOME = IN_PREVIEW ? '/preview/' : '/';

  function ready(fn) {
    if (window.KickSports) return fn();
    var s = document.createElement('script');
    s.src = HOME + 'kick-sports.js';
    s.onload = fn;
    document.head.appendChild(s);
  }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ev(name, p) { if (IN_PREVIEW) { try { console.log('[preview analytics]', name, p); } catch (e) {} return; } try { gtag('event', name, p); } catch (e) {} }

  var css = '.quiz-box{background:var(--card,#fff);border:1px solid var(--line,#e2d9cc);border-top:4px solid var(--accent,#c85a3a);border-radius:14px;padding:22px 22px 20px;margin:0 0 36px;box-shadow:0 2px 8px rgba(30,42,42,.08)}' +
    '.quiz-box .qb-kicker{font-size:12px;letter-spacing:2px;text-transform:uppercase;color:var(--accent,#c85a3a);font-weight:700;margin-bottom:6px}' +
    '.quiz-box .qb-title{font-family:Fraunces,serif;font-size:24px;line-height:1.25;color:var(--ink,#1e2a2a);margin-bottom:6px}' +
    '.quiz-box .qb-sub{font-size:15px;color:var(--ink-soft,#4a5555);margin:0 0 14px}' +
    '.quiz-box label,.quiz-box .qb-label{display:block;font-size:13px;font-weight:600;color:var(--ink,#1e2a2a);margin:0 0 6px}' +
    '.quiz-box input,.quiz-box select{width:100%;font-size:16px;padding:11px 13px;border:1px solid var(--line,#e2d9cc);border-radius:10px;margin:0 0 12px;box-sizing:border-box;font-family:inherit;background:#fff;color:var(--ink,#1e2a2a)}' +
    '.quiz-box .qb-sports{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 10px}' +
    '.quiz-box .qb-sports button{font:inherit;font-size:14px;padding:10px 4px;border:1px solid var(--line,#e2d9cc);background:#fff;border-radius:10px;cursor:pointer;color:var(--ink,#1e2a2a)}' +
    '.quiz-box .qb-sports button.on{border-color:var(--accent,#c85a3a);background:var(--accent,#c85a3a);color:#fff}' +
    '.quiz-box .qb-err{color:#b42318;font-size:13px;margin:-4px 0 10px;display:none}' +
    '.quiz-box .qb-go{width:100%;font:inherit;font-weight:700;font-size:16px;padding:14px;border:0;border-radius:999px;background:var(--accent,#c85a3a);color:#fff;cursor:pointer}' +
    '.quiz-box .qb-note{font-size:12px;color:var(--ink-mute,#7a8484);text-align:center;margin:8px 0 0}' +
    '@media(max-width:520px){.quiz-box .qb-sports{grid-template-columns:repeat(2,1fr)}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  ready(function () {
    var KS = window.KickSports;
    document.querySelectorAll('form[data-quiz-box]').forEach(function (form, n) {
      var saved = {};
      try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
      var sport = KS.normalize(form.getAttribute('data-sport')) || KS.normalize(saved.sport) || '';
      var common = KS.list.filter(function (s) { return s.common; });
      var rest = KS.list.filter(function (s) { return !s.common; });
      var id = 'qbName' + (n || '');
      form.innerHTML =
        '<div class="qb-kicker">Free day plan</div>' +
        '<div class="qb-title">Know what to feed them and when to pack it</div>' +
        '<p class="qb-sub">A free plan for game days, tournament weekends or practice: when to eat what, a packing list and easy swaps. No sign-up needed.</p>' +
        '<label for="' + id + '">First name (optional)</label>' +
        '<input id="' + id + '" type="text" maxlength="30" autocomplete="off" placeholder="Enter first name" value="' + esc(saved.name || '') + '" />' +
        '<div class="qb-label" id="' + id + 'S">Sport</div>' +
        '<div class="qb-sports" role="group" aria-labelledby="' + id + 'S">' + common.map(function (s) { return '<button type="button" data-val="' + s.id + '" aria-pressed="false">' + esc(s.name) + '</button>'; }).join('') + '</div>' +
        '<label for="' + id + 'M" class="qb-label" style="font-weight:500">More sports</label>' +
        '<select id="' + id + 'M"><option value="">Choose another sport</option>' + rest.map(function (s) { return '<option value="' + s.id + '">' + esc(s.name) + '</option>'; }).join('') + '</select>' +
        '<p class="qb-err" role="alert">Pick a sport to start.</p>' +
        '<button type="submit" class="qb-go">Start my free plan &rarr;</button>' +
        '<p class="qb-note">Free. Your answers stay in this browser.</p>';
      var btns = form.querySelectorAll('.qb-sports button');
      var sel = form.querySelector('select');
      function paint() {
        btns.forEach(function (b) { var on = b.getAttribute('data-val') === sport; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
        sel.value = KS.get(sport).common ? '' : sport;
      }
      paint();
      btns.forEach(function (b) { b.addEventListener('click', function () { sport = b.getAttribute('data-val'); paint(); form.querySelector('.qb-err').style.display = 'none'; }); });
      sel.addEventListener('change', function () { if (sel.value) { sport = sel.value; paint(); form.querySelector('.qb-err').style.display = 'none'; } });
      var engaged = false;
      form.addEventListener('focusin', function () { if (engaged) return; engaged = true; ev('quiz_box_engage', { page_path: location.pathname }); });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!sport) { form.querySelector('.qb-err').style.display = 'block'; return; }
        var s = {};
        try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (err) {}
        var name = (form.querySelector('input').value || '').trim().slice(0, 30);
        if (s.sport && s.sport !== sport) { s.plan = ''; s.done = false; s.count = 0; s.wx = ''; s.time = ''; }
        s.name = name; s.sport = sport;
        try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (err) {}
        var go = function () { location.href = HOME + '?start=1'; };
        if (IN_PREVIEW) { ev('quiz_box_submit', { sport: sport }); return go(); }
        try {
          gtag('event', 'quiz_box_submit', { page_path: location.pathname, sport: sport, transport_type: 'beacon', event_callback: go });
          setTimeout(go, 600);
        } catch (err) { go(); }
      });
    });
  });
})();
