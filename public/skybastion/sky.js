const film = document.querySelector('dialog');
const video = film.querySelector('video');
for (const opener of document.querySelectorAll('[data-film]')) {
  opener.onclick = () => {
    view.pause();
    film.showModal();
    video.play().catch(() => {});
  };
}
film.querySelector('button').onclick = () => film.close();
film.onclick = e => { if (e.target === film) film.close(); };
film.onclose = () => video.pause();
const stages = document.querySelectorAll('[data-shot]');
const view = document.querySelector('#view');
for (const stage of stages) {
  stage.onclick = () => {
    const src = '/skybastion/' + stage.dataset.shot
    for (const s of stages) s.setAttribute('aria-pressed', String(s === stage))
    view.pause()
    view.poster = src + '.webp'
    view.src = src + '.mp4'
    view.setAttribute('aria-label', stage.textContent)
    view.play().catch(() => {})
  }
}
