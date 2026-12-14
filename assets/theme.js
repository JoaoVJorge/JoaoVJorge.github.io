/* Tema claro ou escuro: segue o aparelho até a pessoa escolher pelo botão. */
(function () {
  var root = document.documentElement;
  var system = window.matchMedia('(prefers-color-scheme: light)');
  var chosen = null;
  try { chosen = localStorage.getItem('theme'); } catch (e) {}

  function apply() {
    root.setAttribute('data-theme', chosen || (system.matches ? 'light' : 'dark'));
    window.dispatchEvent(new Event('themechange'));
  }

  apply();
  if (system.addEventListener) system.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', function () {
    Array.prototype.forEach.call(document.querySelectorAll('[data-toggle-theme]'), function (button) {
      button.addEventListener('click', function () {
        chosen = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        try { localStorage.setItem('theme', chosen); } catch (e) {}
        apply();
      });
    });
  });
})();
