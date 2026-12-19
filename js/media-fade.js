// Каждый макет проявляется после загрузки и декодирования. Карточки на
// главной появляются отдельно (data-ignore-media у .emerge).
(function () {
  function mark(el) { el.classList.add('is-loaded'); }

  async function prepare(img) {
    if (!img.complete) {
      await new Promise(function (resolve) {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
      });
    }
    if (img.naturalWidth && img.decode) await img.decode().catch(function () {});
    return img;
  }

  function reveal(img) {
    if (img.naturalWidth) mark(img);
    else img.classList.add('is-load-error');
  }

  function inView(card) {
    if (!window.IntersectionObserver) return;
    return new Promise(function (resolve) {
      var observer = new IntersectionObserver(function (entries) {
        if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
        observer.disconnect();
        resolve();
      });
      observer.observe(card);
    });
  }

  async function revealLayers(card, images) {
    var overlapMs = 250;

    // У Octopus все слои на одном уровне, поэтому верхний — последний в DOM.
    // У остальных карточек порядок задаёт z-index обёртки.
    function level(img) {
      return Number(getComputedStyle(img.parentElement).zIndex) || 0;
    }
    images.reverse().sort(function (a, b) { return level(b) - level(a); });

    // Загружаем параллельно, но до своей очереди прячем и макет, и его заглушку.
    images.slice(1).forEach(function (img) { img.classList.add('is-queued'); });
    var pending = images.map(prepare);
    await inView(card);
    var previous;
    for (var layer of pending) {
      var img = await layer;
      img.classList.remove('is-queued');
      reveal(img);
      if (!img.naturalWidth || !img.getAnimations) continue;

      // Время окончания включает задержку предыдущего слоя. Если картинка
      // загрузилась позже нужного момента, проявляем её сразу.
      if (previous && previous.currentTime !== null) {
        var remaining = previous.effect.getComputedTiming().endTime - previous.currentTime;
        if (remaining > overlapMs) img.style.setProperty('--layer-delay', (remaining - overlapMs) + 'ms');
      }
      previous = img.getAnimations().find(function (animation) {
        return animation.animationName === 'image-zoom-in';
      });
    }
  }

  document.querySelectorAll('.project a:not(.project__caption)').forEach(function (card) {
    var images = Array.from(card.querySelectorAll('img'));
    if (images.length > 1 && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      revealLayers(card, images);
    } else {
      images.forEach(function (img) { prepare(img).then(reveal); });
    }
  });

  document.querySelectorAll('.inner :is(.inner__img, .grid-item, .inner__tile) img').forEach(function (img) {
    prepare(img).then(reveal);
  });

  // Видео грузится, только когда карточка подлетает к экрану (preload="none",
  // запуск в js/lazy-video.js). Под роликом лежит обложка-картинка,
  // а сам ролик проявляется поверх неё, когда начинает играть
  document.querySelectorAll('.project a:not(.project__caption) video').forEach(function (video) {
    if (!video.paused && video.readyState >= 3) { mark(video); return; }
    video.addEventListener('playing', function () { mark(video); }, { once: true });
  });
})();
