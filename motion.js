(function(){
  try{
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var D = document;
  function tag(el, kind, delay){
    el.classList.add('reveal-init');
    if (kind) el.classList.add(kind);
    if (delay) el.dataset.delay = delay;
  }
  // which elements move
  var groups = [
    ['section .sec-head', 'rv-tilt', 0],
    ['section .wrap > p', '', 60],
    ['.plans .plan', 'rv-zoom', 90],
    ['.stats .stat', 'rv-zoom', 70],
    ['.cards .card', 'rv-tilt', 60],
    ['.feature .shot', 'rv-left', 0],
    ['.feature .copy', 'rv-right', 80],
    ['.phones .phone', 'rv-zoom', 110],
    ['.faq details', '', 40],
    ['.cta', 'rv-zoom', 0],
    ['.kit-vid', 'rv-left', 0],
    ['.kit-txt', 'rv-right', 90]
  ];
  if (!rm) groups.forEach(function(g){
    D.querySelectorAll(g[0]).forEach(function(el, i){ tag(el, g[1], i * g[2]); });
  });

  // reveal on view
  var items = D.querySelectorAll('.reveal-init');
  if (!('IntersectionObserver' in window) || rm) {
    items.forEach(function(el){ el.classList.add('reveal-in'); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) {
          var el = e.target;
          el.style.transitionDelay = (el.dataset.delay || 0) + 'ms';
          el.classList.add('reveal-in');
          io.unobserve(el);
        }
      });
    }, {threshold: 0.12, rootMargin: '0px 0px -6% 0px'});
    items.forEach(function(el){ io.observe(el); });
  }

  // counters
  D.querySelectorAll('[data-count]').forEach(function(el){
    var target = parseFloat(el.dataset.count), suffix = el.dataset.suffix || '', dur = 1100;
    if (rm || !('IntersectionObserver' in window)) { el.textContent = target + suffix; return; }
    var done = false;
    var ob = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (!e.isIntersecting || done) return;
        done = true; ob.disconnect();
        var t0 = performance.now();
        (function step(t){
          var p = Math.min(1, (t - t0) / dur), e2 = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * e2) + suffix;
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, {threshold: 0.6});
    ob.observe(el);
  });

  // scroll parallax
  if (!rm) {
    var plx = [].slice.call(D.querySelectorAll('[data-parallax]'));
    var ticking = false;
    function onScroll(){
      if (ticking) return; ticking = true;
      requestAnimationFrame(function(){
        var vh = innerHeight;
        plx.forEach(function(el){
          var r = el.getBoundingClientRect();
          if (r.bottom < -200 || r.top > vh + 200) return;
          var sp = parseFloat(el.dataset.parallax) || 0.08;
          var off = (r.top + r.height / 2 - vh / 2) * -sp;
          el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
        });
        ticking = false;
      });
    }
    addEventListener('scroll', onScroll, {passive: true});
    onScroll();
  }

  // hero 3D tilt (pointer devices only)
  var hero = D.querySelector('.hero-3d');
  if (hero && !rm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var box = hero.parentElement;
    box.addEventListener('pointermove', function(e){
      var r = box.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      hero.style.transform = 'perspective(1100px) rotateY(' + (px * 7).toFixed(2) + 'deg) rotateX(' + (-py * 6).toFixed(2) + 'deg) translateZ(0)';
    });
    box.addEventListener('pointerleave', function(){ hero.style.transform = ''; });
  }
  }catch(err){ /* never let motion break the page */ }
  // safety net: if anything above failed, show everything
  setTimeout(function(){
    document.querySelectorAll('.reveal-init:not(.reveal-in)').forEach(function(el){
      if (el.getBoundingClientRect().top < innerHeight * 1.6) el.classList.add('reveal-in');
    });
  }, 1500);
})();
