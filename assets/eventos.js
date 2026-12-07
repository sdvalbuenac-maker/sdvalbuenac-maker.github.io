// Sección Kit de Eventos: pestañas por tipo de evento y cuenta regresiva de muestra.
(function () {
  // Pausa las animaciones del banner y de la sección cuando no están en pantalla.
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('ev-off', !e.isIntersecting); }); }, { rootMargin: '120px' });
    document.querySelectorAll('.ev-promo, #eventos').forEach(function (el) { io.observe(el); });
  }
  var sec = document.getElementById('eventos');
  if (!sec) return;
  var tabs = sec.querySelectorAll('.ev-tab');
  var panes = sec.querySelectorAll('.ev-pane');
  function show(k) {
    tabs.forEach(function (t) { var on = t.dataset.ev === k; t.classList.toggle('on', on); t.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    panes.forEach(function (p) { p.hidden = p.dataset.ev !== k; });
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.dataset.ev); }); });
  sec.querySelectorAll('[data-go]').forEach(function (b) {
    b.addEventListener('click', function () { show(b.dataset.go); sec.querySelector('.ev-frame').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  });

  // Cuenta regresiva de muestra: siempre hacia el próximo sábado a las 16:00.
  var cd = document.getElementById('evCd');
  if (!cd) return;
  var el = {}; cd.querySelectorAll('b').forEach(function (b) { el[b.dataset.u] = b; });
  function target() {
    var d = new Date(); var t = new Date(d); t.setHours(16, 0, 0, 0);
    var add = (6 - d.getDay() + 7) % 7; t.setDate(d.getDate() + add);
    if (t <= d) t.setDate(t.getDate() + 7);
    return t;
  }
  var tg = target();
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    var s = Math.max(0, Math.floor((tg - new Date()) / 1000));
    if (s === 0) tg = target();
    el.d.textContent = pad(Math.floor(s / 86400));
    el.h.textContent = pad(Math.floor(s % 86400 / 3600));
    el.m.textContent = pad(Math.floor(s % 3600 / 60));
    el.s.textContent = pad(s % 60);
  }
  tick(); setInterval(tick, 1000);
})();
