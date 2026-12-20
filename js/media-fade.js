// Сами карточки появляются независимо от загрузки макетов (data-ignore-media).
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

  // Все слои одной карточки проявляем вместе, чтобы сквозь передний
  // макет не было видно задние. Ошибка загрузки не блокирует остальные.
  document.querySelectorAll('.project a:not(.project__caption)').forEach(async function (card) {
    var images = await Promise.all(Array.from(card.querySelectorAll('img'), prepare));
    if (images.length > 1) mark(card);
    images.forEach(reveal);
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
