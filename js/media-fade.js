// Каждый макет проявляется после загрузки и декодирования. Карточки на
// главной появляются отдельно (data-ignore-media у .emerge).
(function () {
  function mark(el) { el.classList.add('is-loaded'); }

  async function reveal(img) {
    if (!img.complete) {
      await new Promise(function (resolve) {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
      });
    }
    if (img.naturalWidth && img.decode) await img.decode().catch(function () {});
    if (img.naturalWidth) mark(img);
    else img.classList.add('is-load-error');
  }

  document.querySelectorAll(
    '.project a:not(.project__caption) img, .inner :is(.inner__img, .grid-item, .inner__tile) img'
  ).forEach(reveal);

  // Видео грузится, только когда карточка подлетает к экрану (preload="none",
  // запуск в js/lazy-video.js). Под роликом лежит обложка-картинка,
  // а сам ролик проявляется поверх неё, когда начинает играть
  document.querySelectorAll('.project a:not(.project__caption) video').forEach(function (video) {
    if (!video.paused && video.readyState >= 3) { mark(video); return; }
    video.addEventListener('playing', function () { mark(video); }, { once: true });
  });
})();
