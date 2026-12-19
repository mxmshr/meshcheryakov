// На сенсорном экране первый тап раскрывает награды, второй открывает ссылку.
(function () {
  var awards = document.querySelector('.inner__awards');
  if (!awards) return;

  awards.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.detail === 0) return;
    var touch = event.pointerType ? event.pointerType === 'touch' : matchMedia('(hover: none)').matches;
    if (!touch) return;

    if (awards.classList.toggle('is-open')) event.preventDefault();
  });

  document.addEventListener('pointerdown', function (event) {
    if (!awards.contains(event.target)) awards.classList.remove('is-open');
  });
})();
