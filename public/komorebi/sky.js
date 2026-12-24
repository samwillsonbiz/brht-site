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
    const src = '/komorebi/' + stage.dataset.shot
    for (const s of stages) s.setAttribute('aria-pressed', String(s === stage))
    view.pause()
    view.poster = src + '.webp'
    view.src = src + '.mp4'
    view.setAttribute('aria-label', stage.textContent)
    view.play().catch(() => {})
  }
}

// Godot Web stores the project name in IDBFS paths. Only copy First Tree
// slots at the player's request, in one add-only transaction on this origin.
const importButton = document.querySelector('#import-islands');
const importStatus = document.querySelector('#import-status');
const noIslands = 'No earlier islands found. Use the same brht.ai browser and profile where you played.';
function copyFirstTreeSlots(db) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('FILE_DATA', 'readwrite');
    const store = tx.objectStore('FILE_DATA');
    const folder = '/userfs/godot/app_userdata/Komorebi';
    const marker = folder + '/islands-imported-v1';
    let message = noIslands;
    tx.oncomplete = () => resolve(message);
    tx.onabort = () => reject(tx.error);
    const request = store.getAllKeys(IDBKeyRange.bound('/userfs/godot/app_userdata/', '/userfs/godot/app_userdata/\uffff'));
    request.onsuccess = () => {
      const keys = new Set(request.result);
      if (keys.has(marker)) {
        message = 'Already copied. Open Load Game to choose an island.';
        return;
      }
      const slots = [...keys].filter(k => !k.startsWith(folder + '/') &&
        /^\/userfs\/godot\/app_userdata\/[^/]+\/first-tree-v1(?:-[1-9]\d*)?\.save$/.test(k));
      if (!slots.length) return;
      const parent = slots[0].slice(0, slots[0].lastIndexOf('/'));
      if (!keys.has(parent) || slots.some(k => !k.startsWith(parent + '/'))) {
        message = 'Could not identify a single earlier game folder. Nothing was copied.';
        return;
      }
      if (!keys.has(folder)) {
        const directory = store.get(parent);
        directory.onsuccess = () => store.add(directory.result, folder);
      }
      // Hold all available original numbers before assigning any collisions.
      const targets = slots.map(k => folder + k.slice(parent.length));
      const reserved = new Set([...keys, ...targets]);
      let next = 2;
      slots.forEach((key, i) => {
        let dest = targets[i];
        if (keys.has(dest)) {
          do { dest = folder + '/first-tree-v1-' + next++ + '.save'; } while (reserved.has(dest));
        }
        const source = store.get(key);
        source.onsuccess = () => {
          const data = source.result;
          if (!data?.contents?.length) { tx.abort(); return; }
          store.add(data, dest);
          if (!i) store.add({mode:data.mode, timestamp:new Date(), contents:new Uint8Array([1])}, marker);
        };
      });
      message = 'Copied ' + slots.length + (slots.length === 1 ? ' island.' : ' islands.') +
        ' Originals kept. Choose Play now, then Load Game.';
    };
  });
}
importButton.onclick = async () => {
  importButton.disabled = true;
  importStatus.textContent = 'Checking this browser…';
  let db;
  try {
    db = await new Promise((resolve, reject) => {
      const req = indexedDB.open('/userfs');
      req.onupgradeneeded = () => req.transaction.abort();
      req.onerror = () => req.error.name === 'AbortError' ? resolve(null) : reject(req.error);
      req.onsuccess = () => resolve(req.result);
    });
    importStatus.textContent = db?.objectStoreNames.contains('FILE_DATA') ? await copyFirstTreeSlots(db) : noIslands;
  } catch {
    importStatus.textContent = 'Could not import islands. Check browser storage and free space. Originals are unchanged.';
  } finally {
    db?.close();
    importButton.disabled = false;
  }
};
