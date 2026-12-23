const film = document.querySelector('dialog');
const video = film.querySelector('video');
for (const opener of document.querySelectorAll('[data-film]')) {
  opener.onclick = () => {
    film.showModal();
    video.play().catch(() => {});
  };
}
film.querySelector('button').onclick = () => film.close();
film.onclick = e => { if (e.target === film) film.close(); };
film.onclose = () => video.pause();
const stages = document.querySelectorAll('[data-shot]');
const view = document.querySelector('#view');
const names = ['The starting island', 'The kiln', 'Wind-powered workshop', 'The copper line'];
stages.forEach((stage, i) => {
  stage.onclick = () => {
    for (const s of stages) s.setAttribute('aria-expanded', String(s === stage));
    view.src = '/skybastion/' + stage.dataset.shot + '.webp';
    view.alt = names[i];
    view.nextElementSibling.textContent = '0' + (i+1) + '   /   ' + names[i];
  };
});
