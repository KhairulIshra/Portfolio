/* Before / after (clay vs textured) comparison slider.
   A project gets one by adding to its data:
   "compare": {"before": "clay.jpg", "after": "render.jpg", "w": 1000, "h": 1400, "eyebrow": "3D Character Breakdown"}
   The page calls setupCompare(project) each time a project gallery opens.
   Pass { el } to draw it into another element (e.g. a tile in the photo grid) instead of #compareWrap. */
(function () {
  const ARROWS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg>';

  function setupCompare(project, opts) {
    const wrap = (opts && opts.el) || document.getElementById('compareWrap');
    if (!wrap) return;
    const c = project && project.compare;
    wrap.innerHTML = '';
    if (!c) { wrap.hidden = true; return; }
    wrap.hidden = false;
    const name = project.name;
    wrap.innerHTML = `
      <div class="cmp-head">
        <p class="label">${c.eyebrow || '3D Breakdown'}</p>
        <h3>${c.title || 'From Clay to Final Render'}</h3>
        <p class="sub">Drag the divider to compare the sculpt with the textured ${c.noun || 'model'}.</p>
      </div>
      <div class="cmp-frame" style="--ar:${c.w} / ${c.h}">
        <div class="cmp-stage">
          <img class="cmp-after" src="${c.after}" alt="${name}, final textured render" width="${c.w}" height="${c.h}">
          <img class="cmp-before" src="${c.before}" alt="${name}, clay sculpt" width="${c.w}" height="${c.h}">
          <span class="cmp-tag before">Before &middot; Clay</span>
          <span class="cmp-tag after">After &middot; Textured</span>
          <span class="cmp-line"></span>
          <button type="button" class="cmp-handle" role="slider" aria-label="Clay and textured comparison" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-valuetext="50% clay">${ARROWS}</button>
        </div>
        <div class="cmp-scale"><span>Clay sculpt</span><span class="cmp-track"></span><span>Final texture</span></div>
        <p class="cmp-hint">Move the slider left or right &middot; Works with mouse, touch and keyboard</p>
      </div>`;

    const frame = wrap.querySelector('.cmp-frame');
    const stage = wrap.querySelector('.cmp-stage');
    const handle = wrap.querySelector('.cmp-handle');
    const tagBefore = wrap.querySelector('.cmp-tag.before');
    const tagAfter = wrap.querySelector('.cmp-tag.after');
    let pos = 50;

    function set(p) {
      pos = Math.max(0, Math.min(100, p));
      frame.style.setProperty('--pos', pos + '%');
      const r = Math.round(pos);
      handle.setAttribute('aria-valuenow', r);
      handle.setAttribute('aria-valuetext', r + '% clay');
      tagBefore.style.opacity = pos < 18 ? 0 : 1;
      tagAfter.style.opacity = pos > 82 ? 0 : 1;
    }
    function fromEvent(e) {
      const b = stage.getBoundingClientRect();
      set(((e.clientX - b.left) / b.width) * 100);
    }

    const capture = (e) => { try { stage.setPointerCapture(e.pointerId); } catch (_) { /* pointer already gone */ } };
    let dragging = false, startX = 0, startY = 0, decided = false;
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true; startX = e.clientX; startY = e.clientY;
      // Mouse and pen move the divider at once; on touch wait to see if the finger moves sideways (so the page can still scroll)
      decided = e.pointerType !== 'touch';
      if (decided) { capture(e); stage.classList.add('is-drag'); fromEvent(e); }
    });
    stage.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      if (!decided) {
        const dx = Math.abs(e.clientX - startX), dy = Math.abs(e.clientY - startY);
        if (dx < 6 && dy < 6) return;
        if (dy > dx) { dragging = false; return; }
        decided = true; capture(e); stage.classList.add('is-drag');
      }
      fromEvent(e);
    });
    const end = (e) => {
      if (dragging && !decided && e.type === 'pointerup') fromEvent(e); // a tap jumps the divider there
      dragging = false; stage.classList.remove('is-drag');
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('lostpointercapture', end);

    handle.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 10 : 2;
      const map = { ArrowLeft: pos - step, ArrowDown: pos - step, ArrowRight: pos + step, ArrowUp: pos + step, Home: 0, End: 100, PageDown: pos - 10, PageUp: pos + 10 };
      if (e.key in map) { e.preventDefault(); e.stopPropagation(); set(map[e.key]); }
    });

    set(50);
  }

  window.setupCompare = setupCompare;
})();
