(function () {
  // Opened from a folder on a computer (not a web server): point folder links at index.html.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (!/^[a-z]+:/i.test(h)) a.setAttribute('href', h.replace(/\/(#.*)?$/, '/index.html$1'));
    });
  }

  var btn = document.getElementById('menu-btn'), menu = document.getElementById('menu');
  btn.addEventListener('click', function () {
    btn.setAttribute('aria-expanded', menu.classList.toggle('open'));
  });

  // Header menus: one open at a time; a click elsewhere or Escape closes them.
  var drops = [].slice.call(document.querySelectorAll('.drop'));
  addEventListener('click', function (e) { drops.forEach(function (d) { if (!d.contains(e.target)) d.open = false; }); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') drops.forEach(function (d) { d.open = false; }); });

  // Highlight today's opening hours, using Malaysia time (UTC+8).
  var row = document.querySelector('[data-day="' + new Date(Date.now() + 288e5).getUTCDay() + '"]');
  if (row) row.className = 'today';

  // Contact form: opens WhatsApp with everything the visitor typed.
  var form = document.getElementById('enquiry');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var lines = [form.dataset.hello, ''];
    form.querySelectorAll('input').forEach(function (i) {
      if (i.value.trim()) lines.push(i.dataset.label.replace(/\s*[(（].*$/, '') + ': ' + i.value.trim());
    });
    lines.push('', form.elements.text.value.trim());
    var link = form.getAttribute('action') + '?text=' + encodeURIComponent(lines.join('\n'));
    if (!window.open(link, '_blank')) location.href = link;
  });

  // Gallery photo viewer
  var cells = [].slice.call(document.querySelectorAll('.gcell'));
  if (cells.length) {
    var at = 0, box = null;
    var close = function () { if (box) { box.remove(); box = null; cells[at].focus(); } };
    var draw = function () {
      box.querySelector('img').src = cells[at].href;
      box.querySelector('img').alt = cells[at].dataset.label;
      box.querySelector('figcaption').textContent = cells[at].dataset.label + ' · ' + (at + 1) + '/' + cells.length;
    };
    var step = function (d) { at = (at + d + cells.length) % cells.length; draw(); };
    cells.forEach(function (c, i) {
      c.addEventListener('click', function (e) {
        e.preventDefault(); at = i;
        box = document.createElement('div'); box.className = 'lightbox';
        box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
        box.innerHTML = '<button class="lb-close" aria-label="Close">✕</button><button class="lb-prev" aria-label="Previous">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-next" aria-label="Next">›</button>';
        box.addEventListener('click', function (ev) {
          var k = ev.target.className;
          if (k === 'lb-prev') step(-1); else if (k === 'lb-next') step(1);
          else if (k === 'lb-close' || ev.target === box) close();
        });
        document.body.appendChild(box); draw(); box.querySelector('button').focus();
      });
    });
    addEventListener('keydown', function (e) {
      if (!box) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
  }
})();
