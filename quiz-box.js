/* Inline quiz starter for guide pages. Saves name and sport to the same
   local storage the homepage quiz uses, then opens the quiz at the next step.
   Nothing personal goes in the address bar. */
(function () {
  var KEY = 'kick_athletics_state_v1';
  var css = '.quiz-box{background:var(--card,#fff);border:1px solid var(--line,#e2d9cc);border-top:4px solid var(--accent,#c85a3a);border-radius:14px;padding:22px 22px 20px;margin:0 0 36px;box-shadow:0 2px 8px rgba(30,42,42,.08)}' +
    '.quiz-box .qb-kicker{font-size:12px;letter-spacing:2px;text-transform:uppercase;color:var(--accent,#c85a3a);font-weight:700;margin-bottom:6px}' +
    '.quiz-box .qb-title{font-family:Fraunces,serif;font-size:24px;line-height:1.25;color:var(--ink,#1e2a2a);margin-bottom:6px}' +
    '.quiz-box .qb-sub{font-size:15px;color:var(--ink-soft,#4a5555);margin:0 0 14px}' +
    '.quiz-box label,.quiz-box .qb-label{display:block;font-size:13px;font-weight:600;color:var(--ink,#1e2a2a);margin:0 0 6px}' +
    '.quiz-box input{width:100%;font-size:16px;padding:11px 13px;border:1px solid var(--line,#e2d9cc);border-radius:10px;margin:0 0 12px;box-sizing:border-box;font-family:inherit}' +
    '.quiz-box .qb-sports{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 14px}' +
    '.quiz-box .qb-sports button{font:inherit;font-size:14px;padding:10px 6px;border:1px solid var(--line,#e2d9cc);background:#fff;border-radius:10px;cursor:pointer;color:var(--ink,#1e2a2a)}' +
    '.quiz-box .qb-sports button.on{border-color:var(--accent,#c85a3a);background:var(--accent,#c85a3a);color:#fff}' +
    '.quiz-box .qb-go{width:100%;font:inherit;font-weight:700;font-size:16px;padding:14px;border:0;border-radius:999px;background:var(--accent,#c85a3a);color:#fff;cursor:pointer}' +
    '.quiz-box .qb-note{font-size:12px;color:var(--ink-mute,#7a8484);text-align:center;margin:8px 0 0}' +
    '@media(max-width:420px){.quiz-box .qb-sports{grid-template-columns:repeat(2,1fr)}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  document.querySelectorAll('form[data-quiz-box]').forEach(function (form) {
    var sport = '';
    var btns = form.querySelectorAll('.qb-sports button');
    btns.forEach(function (b) {
      if (b.classList.contains('on')) sport = b.getAttribute('data-val');
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on'); sport = b.getAttribute('data-val');
      });
    });
    var started = false;
    form.addEventListener('focusin', function () {
      if (started) return; started = true;
      try { gtag('event', 'quiz_box_engage', { page_path: location.pathname }); } catch (e) {}
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (form.querySelector('input').value || '').trim().slice(0, 30);
      var s = {};
      try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (err) {}
      if (name) s.name = name;
      if (sport) s.sport = sport;
      try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (err) {}
      var go = function () { location.href = '/?start=1'; };
      try {
        gtag('event', 'quiz_box_submit', { page_path: location.pathname, has_sport: sport ? 'yes' : 'no', transport_type: 'beacon', event_callback: go });
        setTimeout(go, 600);
      } catch (err) { go(); }
    });
  });
})();
