/* Idiomas do site: en, es, pt e ar (da direita para a esquerda). */
(function () {
  var supported = ['en', 'es', 'pt', 'ar'];
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('site-lang') || localStorage.getItem('lang'); } catch (e) {}
  var device = (navigator.language || '').toLowerCase().slice(0, 2);
  var lang = supported.indexOf(saved) > -1 ? saved : supported.indexOf(device) > -1 ? device : 'en';

  function apply() {
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang === 'pt' ? 'pt-BR' : lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.querySelectorAll('[data-set-lang]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-set-lang') === lang));
    });
    var current = document.querySelector('.lang-current img');
    var chosen = document.querySelector('[data-set-lang="' + lang + '"] img');
    if (current && chosen) current.src = chosen.src;
  }

  apply();
  document.addEventListener('DOMContentLoaded', function () {
    apply();
    var box = document.querySelector('.langs');
    var toggle = box.querySelector('.lang-current');
    var menu = box.querySelector('.lang-menu');
    function open(value) {
      menu.hidden = !value;
      toggle.setAttribute('aria-expanded', String(value));
    }
    toggle.addEventListener('click', function () { open(menu.hidden); });
    document.addEventListener('click', function (event) {
      if (!box.contains(event.target)) open(false);
    });
    box.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || menu.hidden) return;
      open(false);
      toggle.focus();
    });
    box.addEventListener('focusout', function (event) {
      if (event.relatedTarget && !box.contains(event.relatedTarget)) open(false);
    });
    document.querySelectorAll('[data-set-lang]').forEach(function (button) {
      button.addEventListener('click', function () {
        lang = button.getAttribute('data-set-lang');
        try {
          localStorage.setItem('site-lang', lang);
          localStorage.setItem('lang', lang === 'pt' ? 'pt' : 'en'); // o lang.js antigo só conhece en e pt
        } catch (e) {}
        apply();
        window.dispatchEvent(new Event('resize'));
        open(false);
        toggle.focus({ preventScroll: true });
      });
    });
  });
})();
