/* Motion layer: one signature animation per chapter, plus small UI feedback.
   Every hidden "before" state in motion.css is keyed to html.motion, which the
   <head> only sets when the visitor hasn't asked for reduced motion. So with no
   JavaScript, or with reduced motion on, everything is simply visible. */
(function(){
  var root = document.documentElement;
  if (!root.classList.contains('motion')) return;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reader = document.getElementById('reader');

  function $(sel, ctx){ return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function cards(sec){ return $('a.pcard, div[style*="grid-template-columns"] > a', sec); }
  // entrance delay; remembered so a return visit can replay it shorter
  function delay(el, ms){ if (!el) return; el.setAttribute('data-mx-d', ms); el.style.setProperty('--d', ms + 'ms'); }
  function add(els, cls, start, step){
    els.forEach(function(el, k){ if (!el) return; el.classList.add(cls); delay(el, start + k * (step || 0)); });
  }
  // Remove the entrance animation once it has played, so hover can take over the transform
  function settleOn(el, name){
    el.addEventListener('animationend', function h(e){
      if (e.target !== el || e.animationName !== name) return;
      el.classList.add('mx-settled');
      el.removeEventListener('animationend', h);
    });
  }

  // Split a heading into masked words (or letters), keeping <br>. Screen readers get the plain text.
  function split(el, mode){
    if (!el || el.getAttribute('data-mx-split')) return;
    el.setAttribute('data-mx-split', mode);
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    var nodes = Array.prototype.slice.call(el.childNodes), i = 0;
    el.textContent = '';
    nodes.forEach(function(n){
      if (n.nodeType === 1 && n.tagName === 'BR'){ el.appendChild(document.createElement('br')); return; }
      n.textContent.split(/(\s+)/).forEach(function(part){
        if (!part) return;
        if (/^\s+$/.test(part)){ el.appendChild(document.createTextNode(' ')); return; }
        var mask = document.createElement('span');
        mask.className = 'mx-mask';
        mask.setAttribute('aria-hidden', 'true');
        var pieces = mode === 'letters' ? part.split('') : [part];
        pieces.forEach(function(p){
          var s = document.createElement('span');
          s.className = mode === 'letters' ? 'mx-w mx-l' : 'mx-w';
          s.style.setProperty('--i', i++);
          s.textContent = p;
          mask.appendChild(s);
        });
        el.appendChild(mask);
      });
    });
  }

  // Characters decode from noise into the real text (AI chapter title)
  function scramble(el, dur){
    var final = el.getAttribute('aria-label') || el.textContent, glyphs = '01<>/#*+=%', t0 = performance.now();
    el.setAttribute('aria-label', final);
    (function frame(now){
      var p = Math.min(1, (now - t0) / dur), out = '';
      for (var k = 0; k < final.length; k++){
        var ch = final.charAt(k);
        if (ch === ' ' || ch === '/'){ out += ch; continue; }
        out += (k / final.length) < p * 1.2 - 0.2 ? ch : glyphs.charAt((Math.random() * glyphs.length) | 0);
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(frame); else el.textContent = final;
    })(t0);
  }

  // Counts a number up from 0 with an ease-out, keeping thousands separators and a suffix
  function countUp(el, dur){
    var to = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '', t0 = performance.now();
    (function f(now){
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e).toLocaleString('en-US') + suf;
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }

  // "Read the story ->" on every project card (learn-more hover)
  cards(document).forEach(function(card){
    var box = card.lastElementChild;
    if (card.querySelector('.mx-more') || !box || box.tagName !== 'DIV') return;
    var m = document.createElement('span');
    m.className = 'mx-more';
    m.innerHTML = 'Read the story <i aria-hidden="true">&rarr;</i>';
    box.appendChild(m);
  });

  /* ---------- Start: letters rise and stretch to full width ---------- */
  var top = document.getElementById('top');
  split(top.querySelector('h1'), 'letters');
  add($('main > div > p', top), 'mx-up', 700, 140);
  add([top.querySelector('.social')], 'mx-fade', 1100);
  var begin = top.querySelector('a[href="#everyday"]');
  add([begin], 'mx-fade', 1250);
  if (begin) begin.classList.add('mx-bob');

  /* ---------- Software guy at work: loose papers settle on the notebook ---------- */
  var ev = document.getElementById('everyday');
  split(ev.querySelector('h2'), 'words');
  add([ev.querySelector('h2').nextElementSibling], 'mx-up', 450);
  var scatter = [[-120, 160, -14, -1.6], [20, 220, 9, 1.1], [140, 150, -8, -0.8]];
  cards(ev).forEach(function(c, k){
    var s = scatter[k % scatter.length];
    c.classList.add('mx-card', 'mx-paper');
    c.style.setProperty('--i', k);
    c.style.setProperty('--sx', s[0] + 'px');
    c.style.setProperty('--sy', s[1] + 'px');
    c.style.setProperty('--sr', s[2] + 'deg');
    c.style.setProperty('--rest', s[3] + 'deg');
    delay(c, 380 + k * 130);
  });

  /* ---------- Freelance: browser windows that walk through the real site ---------- */
  var fr = document.getElementById('freelance');
  add([fr.querySelector('.ch-kicker')], 'mx-up', 0);
  split(fr.querySelector('h2'), 'words');
  add([fr.querySelector('.fl-rule'), fr.querySelector('.fl-lead'), fr.querySelector('.fl-aside')], 'mx-up', 450, 120);
  // the paper notes drop in and pin after the windows land
  add($('.fl-pin', fr), 'mx-pin', 1250, 240);
  var walks = {
    'jad-studio': [['assets/jad-home.jpg', 'Home'], ['assets/jad-services.jpg', 'Services'], ['assets/jad-products.jpg', 'Products'], ['assets/jad-event.jpg', 'Events']],
    'holiday-thyme': [['assets/thyme-dashboard.webp', 'Dashboard'], ['assets/thyme-menu.webp', 'Menu'], ['assets/thyme-dish-builder.webp', 'Dish builder'], ['assets/thyme-master-foods.webp', 'Master foods'], ['assets/thyme-staff-accounts.webp', 'Staff accounts']]
  };
  var walkers = [];
  cards(fr).forEach(function(card, k){
    card.classList.add('mx-card', 'mx-up', 'mx-browser');
    delay(card, 600 + k * 160);
    var list = walks[card.getAttribute('href').slice(1)];
    var img = card.querySelector('img');
    if (!list || !img) return;
    var bar = document.createElement('div');
    bar.className = 'mx-bar';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<i></i><i></i><i></i><span class="mx-page"></span>';
    var shot = document.createElement('div');
    shot.className = 'mx-shot';
    img.parentNode.insertBefore(bar, img);
    img.parentNode.insertBefore(shot, img);
    shot.appendChild(img);
    var page = bar.querySelector('.mx-page');
    page.textContent = list[0][1];
    var frames = [img];
    list.slice(1).forEach(function(p){
      var im = document.createElement('img');
      im.style.cssText = img.style.cssText;
      im.className = (img.className + ' mx-frame').trim();
      im.alt = '';
      im.setAttribute('aria-hidden', 'true');
      im.decoding = 'async';
      im.src = p[0];
      shot.appendChild(im);
      frames.push(im);
    });
    var idx = 0, timer = null, swapT = null;
    function show(n){
      if (frames[idx] !== img) frames[idx].classList.remove('mx-on');
      idx = n;
      if (frames[idx] !== img) frames[idx].classList.add('mx-on');
      // text state swap in the address bar
      page.classList.add('mx-out');
      clearTimeout(swapT);
      swapT = setTimeout(function(){ page.textContent = list[idx][1]; page.classList.remove('mx-out'); }, 170);
    }
    var w = {
      start: function(){ if (timer) return; timer = setInterval(function(){ show((idx + 1) % frames.length); }, 1350); setTimeout(function(){ if (timer && idx === 0) show(1); }, 220); },
      stop: function(){ clearInterval(timer); timer = null; if (idx !== 0) show(0); }
    };
    walkers.push(w);
    if (fine){
      card.addEventListener('mouseenter', w.start);
      card.addEventListener('mouseleave', w.stop);
      // 3D tilt toward the cursor, with a soft sunlight glare
      card.addEventListener('pointermove', function(e){
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
        card.style.setProperty('--ry', ((x - 0.5) * 9).toFixed(2) + 'deg');
        card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', function(){
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    }
  });
  add($('a[aria-label^="Next"]', fr), 'mx-fade', 1300);

  /* ---------- AI / ML: images resolve from a dot matrix, title decodes ---------- */
  var ai = document.getElementById('ai');
  var aiH = ai.querySelector('h2');
  aiH.setAttribute('aria-label', aiH.textContent);
  add([aiH], 'mx-fade', 0);
  add([aiH.nextElementSibling], 'mx-up', 450);
  // HiRISE patches resolve from dots one after another, then drift; with a mouse they follow it slightly
  $('.ai-patch', ai).forEach(function(p, k){
    p.classList.add('mx-dots');
    p.style.setProperty('--i', k + 2);
    settleOn(p, 'mx-dots');
  });
  if (fine){
    ai.addEventListener('pointermove', function(e){
      ai.style.setProperty('--mx', (e.clientX / window.innerWidth * 2 - 1).toFixed(3));
      ai.style.setProperty('--my', (e.clientY / window.innerHeight * 2 - 1).toFixed(3));
    });
  }
  cards(ai).forEach(function(c, k){
    c.classList.add('mx-card', 'mx-up');
    delay(c, 650 + k * 150);
    var im = c.querySelector('img');
    if (im){ im.classList.add('mx-dots'); im.style.setProperty('--i', k); settleOn(im, 'mx-dots'); }
  });

  /* ---------- Learning: cards turn in like book pages, highlighter under the title ---------- */
  var le = document.getElementById('learning');
  var leH = le.querySelector('h2');
  leH.classList.add('mx-marker');
  split(leH, 'words');
  add([leH.nextElementSibling], 'mx-up', 450);
  // the notebook: left page lands, then the right page turns open from the spine,
  // then each finished item gets its checkmark drawn
  add($('.le-page--l', le), 'mx-up', 520);
  add($('.le-page--r', le), 'mx-up', 820);
  $('.le-page', le).forEach(function(p, k){
    add($('.le-checks li.done', p), 'mx-check', (k ? 2100 : 1350), 220);
  });

  // "In progress" pills shimmer, each on its own rhythm (organic shimmer)
  $('#ai a span, #learning a span').forEach(function(s, k){
    if (s.textContent.trim().toLowerCase() !== 'in progress') return;
    s.classList.add('mx-shimmer');
    s.style.setProperty('--sd', (2.6 + (k % 3) * 0.55).toFixed(2) + 's');
    s.style.setProperty('--sdel', (k * 0.7).toFixed(2) + 's');
  });

  /* ---------- Let's talk: bookends the start ---------- */
  var co = document.getElementById('contact');
  add([co.querySelector('main > p')], 'mx-up', 0);
  split(co.querySelector('h2'), 'letters');
  add([co.querySelector('h2 + p')], 'mx-up', 700);
  add($('nav a', co), 'mx-pop', 900, 110);
  add([co.querySelector('[data-root] > p')], 'mx-fade', 1250);

  ['everyday', 'ai', 'learning'].forEach(function(id){
    add($('a[aria-label^="Next"]', document.getElementById(id)), 'mx-fade', 1300);
  });

  /* ---------- Play each chapter once, as it lands ---------- */
  var seen = {}, current = null, leaveT = {};
  // wait for the web fonts so letters don't animate in a fallback font,
  // but never more than ~1s: content must always show up
  var fontsReady = Promise.race([
    document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
    new Promise(function(r){ setTimeout(r, 1000); })
  ]);
  function enter(sec){
    if (!sec || seen[sec.id]) return;
    seen[sec.id] = true;
    // first visit: the full entrance. Coming back: same moves, about a third of the wait
    var again = sec.classList.contains('mx-again');
    $('[data-mx-d]', sec).forEach(function(el){
      el.style.setProperty('--d', Math.round(+el.getAttribute('data-mx-d') * (again ? 0.35 : 1)) + 'ms');
    });
    // number pop-in: counts up as its card or note lands (just shows the number on a return visit)
    $('[data-count]', sec).forEach(function(el){
      var host = el.closest('[data-mx-d]');
      var wait = host ? +host.getAttribute('data-mx-d') : 0;
      if (again) return;
      el.textContent = '0' + (el.getAttribute('data-suffix') || '');
      setTimeout(function(){ countUp(el, 1100); }, wait + 250);
    });
    sec.classList.add('in');
    // once the entrance is over, hover must respond with no delay
    setTimeout(function(){
      if (sec.classList.contains('in')) cards(sec).forEach(function(c){ c.style.setProperty('--d', '0ms'); });
    }, again ? 1300 : 2600);
    if (sec.id === 'ai') setTimeout(function(){ scramble(aiH, again ? 450 : 950); }, again ? 60 : 200);
  }
  // after a chapter has slid fully off screen, reset it so it can replay (shorter) next time
  function leave(sec){
    clearTimeout(leaveT[sec.id]);
    leaveT[sec.id] = setTimeout(function(){
      if (current === sec || !seen[sec.id]) return;
      seen[sec.id] = false;
      sec.classList.add('mx-again');
      $('[data-mx-d]', sec).forEach(function(el){ el.style.setProperty('--d', '0ms'); });
      sec.classList.remove('in');
    }, 1100);
  }
  function walkAuto(){
    // touch screens can't hover: walk the sites while Freelance is on screen
    if (fine) return;
    walkers.forEach(function(w){ if (current && current.id === 'freelance') w.start(); else w.stop(); });
  }
  document.addEventListener('chapter', function(e){
    var sec = e.detail.section;
    if (current && current !== sec) leave(current);
    clearTimeout(leaveT[sec.id]);
    current = sec;
    walkAuto();
    var wait = e.detail.animate ? 520 : 80;  // start as the slide lands
    fontsReady.then(function(){ setTimeout(function(){ if (current === sec) enter(sec); }, wait); });
  });

  /* ---------- Case-study pages ---------- */
  $('[data-article]').forEach(function(a){
    split(a.querySelector('.ttl'), 'words');
    add($('.back, .kicker, .rule', a), 'mx-up', 0, 80);
    add($('.sum', a), 'mx-up', 380);
    add($('.hdr .tags', a), 'mx-up', 500);
  });
  function syncArticles(){
    var open = reader.classList.contains('open');
    $('[data-article]').forEach(function(a){
      var show = open && !a.hidden;
      if (show && !a.classList.contains('in') && !a._mxPending){
        a._mxPending = true;
        requestAnimationFrame(function(){ requestAnimationFrame(function(){ a._mxPending = false; a.classList.add('in'); }); });
      } else if (!show && a.classList.contains('in')){
        // only touch the class when it really changes: classList writes the
        // attribute even when nothing changes, which would re-trigger the observer
        a.classList.remove('in');
      }
    });
  }
  // watch the reader opening/closing, and which article is un-hidden; nothing else
  var mo = new MutationObserver(syncArticles);
  mo.observe(reader, { attributes: true, attributeFilter: ['class'] });
  $('[data-article]').forEach(function(a){ mo.observe(a, { attributes: true, attributeFilter: ['hidden'] }); });
  syncArticles();
  // figures and section titles rise in as you read
  if ('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting){ en.target.classList.add('mx-seen'); io.unobserve(en.target); }
      });
    }, { root: reader, threshold: 0.12 });
    $('.artwrap .fig, .artwrap .sec > h2, .artwrap .status').forEach(function(el){ el.classList.add('mx-rise'); io.observe(el); });
  }
})();
