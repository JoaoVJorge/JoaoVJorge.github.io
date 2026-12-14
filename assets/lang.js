(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  var lang = saved || ((navigator.language || '').toLowerCase().indexOf('pt') === 0 ? 'pt' : 'en');

  function apply(value) {
    root.setAttribute('data-lang', value);
    root.setAttribute('lang', value === 'pt' ? 'pt-BR' : 'en');
    document.querySelectorAll('[data-set-lang]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-set-lang') === value));
    });
  }

  apply(lang);
  document.addEventListener('DOMContentLoaded', function () {
    apply(lang);
    document.querySelectorAll('[data-set-lang]').forEach(function (button) {
      button.addEventListener('click', function () {
        lang = button.getAttribute('data-set-lang');
        try { localStorage.setItem('lang', lang); } catch (e) {}
        apply(lang);
      });
    });
  });
})();
