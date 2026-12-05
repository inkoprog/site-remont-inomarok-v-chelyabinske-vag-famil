(() => {
  'use strict';

  if (window.__vagReady) return;
  window.__vagReady = true;

  var root = document.documentElement;
  root.classList.add('js');

  /* тема */
  var THEME_KEY = 'vag-theme';
  var themeBtn = document.getElementById('theme-toggle');
  var metaTheme = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (metaTheme) metaTheme.setAttribute('content', theme === 'light' ? '#F1F5F9' : '#0F172A');
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', theme === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему');
    }
  }

  var savedTheme = null;
  try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) { savedTheme = null; }
  applyTheme(savedTheme === 'light' ? 'light' : 'dark');

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* хранилище недоступно */ }
    });
  }

  /* меню */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('site-nav');

  function setMenu(open) {
    if (!burger || !nav) return;
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (e) {
      if (e.matches) setMenu(false);
    });
  }

  /* аккордеон услуг */
  var triggers = document.querySelectorAll('.acc-trigger');
  triggers.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      if (panel) panel.hidden = expanded;
    });
  });

  /* галерея */
  var thumbsWrap = document.getElementById('spot-thumbs');
  var mainImg = document.getElementById('spot-img');
  var captionEl = document.getElementById('spot-caption-text');
  var counterEl = document.getElementById('spot-counter');

  if (thumbsWrap && mainImg) {
    var thumbs = Array.prototype.slice.call(thumbsWrap.querySelectorAll('.thumb'));
    var current = 0;
    var swapToken = 0;

    var show = function (index, focusThumb) {
      if (index < 0 || index >= thumbs.length) return;
      var t = thumbs[index];
      current = index;
      swapToken += 1;
      var token = swapToken;

      thumbs.forEach(function (b, i) {
        var active = i === index;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
        b.setAttribute('tabindex', active ? '0' : '-1');
      });

      mainImg.classList.add('is-fading');
      var loader = new Image();
      var finish = function () {
        if (token !== swapToken) return;
        mainImg.src = t.dataset.src;
        mainImg.alt = t.dataset.alt;
        mainImg.width = parseInt(t.dataset.w, 10);
        mainImg.height = parseInt(t.dataset.h, 10);
        mainImg.style.objectPosition = t.dataset.pos || '50% 50%';
        mainImg.classList.remove('is-fading');
      };
      loader.onload = finish;
      loader.onerror = finish;
      loader.src = t.dataset.src;

      if (captionEl) captionEl.textContent = t.dataset.caption;
      if (counterEl) counterEl.textContent = (index + 1) + ' / ' + thumbs.length;
      if (focusThumb) t.focus();
      if (t.scrollIntoView) {
        t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    };

    thumbs.forEach(function (b, i) {
      b.setAttribute('tabindex', i === 0 ? '0' : '-1');
      b.addEventListener('click', function () { show(i, false); });
    });

    thumbsWrap.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        show((current + 1) % thumbs.length, true);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        show((current - 1 + thumbs.length) % thumbs.length, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        show(0, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        show(thumbs.length - 1, true);
      }
    });

    mainImg.style.objectPosition = thumbs[0].dataset.pos || '50% 50%';
  }

  /* форма заявки */
  var form = document.getElementById('lead-form');
  if (form) {
    var nameInput = document.getElementById('f-name');
    var phoneInput = document.getElementById('f-phone');
    var carInput = document.getElementById('f-car');
    var msgInput = document.getElementById('f-msg');
    var errName = document.getElementById('err-name');
    var errPhone = document.getElementById('err-phone');
    var statusEl = document.getElementById('form-status');

    var setError = function (input, box, text) {
      box.textContent = text;
      if (text) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', box.id);
      } else {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
      }
    };

    nameInput.addEventListener('input', function () { setError(nameInput, errName, ''); });
    phoneInput.addEventListener('input', function () { setError(phoneInput, errPhone, ''); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      statusEl.textContent = '';

      var name = nameInput.value.trim();
      var phone = phoneInput.value.trim();
      var digits = phone.replace(/\D/g, '');
      var valid = true;

      if (name.length < 2) {
        setError(nameInput, errName, 'Укажите имя, чтобы мы знали, как к вам обращаться.');
        valid = false;
      } else {
        setError(nameInput, errName, '');
      }

      if (digits.length < 10) {
        setError(phoneInput, errPhone, 'Введите телефон полностью, не меньше 10 цифр.');
        valid = false;
      } else {
        setError(phoneInput, errPhone, '');
      }

      if (!valid) {
        (name.length < 2 ? nameInput : phoneInput).focus();
        return;
      }

      var lines = [
        'Имя: ' + name,
        'Телефон: ' + phone,
        'Автомобиль: ' + (carInput.value.trim() || 'не указан'),
        'Что случилось: ' + (msgInput.value.trim() || 'не указано')
      ];
      var subject = 'Заявка на ремонт с сайта';
      var href = 'mailto:service@vag-family.ru?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.join('\n'));

      statusEl.textContent = 'Открываем почтовую программу с заполненным письмом. Если она не открылась, позвоните: +7 (351) 250-25-07.';
      window.location.href = href;
    });
  }

  /* появление секций */
  var revealEls = document.querySelectorAll('.reveal');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }
})();
