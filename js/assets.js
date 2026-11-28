// UNDERTALE: PURPLE — Real Pixel-Art Asset Loader (supports both file paths & embedded single-file bundle)
window.UTAssets = (() => {
  const MANIFEST = {
    cutscene_0: 'assets/cutscene_0.webp',
    cutscene_1: 'assets/cutscene_1.webp',
    cutscene_2: 'assets/cutscene_2.webp',
    cutscene_3: 'assets/cutscene_3.webp',
    spr_patch: 'assets/spr_patch.png',
    spr_inkwisp: 'assets/spr_inkwisp.png',
    spr_quillshade: 'assets/spr_quillshade.png',
    spr_glimmoth: 'assets/spr_glimmoth.png',
    spr_chimeknight: 'assets/spr_chimeknight.png',
    spr_cinderbell: 'assets/spr_cinderbell.png',
    spr_veyl1: 'assets/spr_veyl1.png',
    spr_veyl2: 'assets/spr_veyl2.png',
    port_vesper: 'assets/port_vesper.png',
    port_bramble: 'assets/port_bramble.png',
    port_cinderbell: 'assets/port_cinderbell.png',
    port_veyl: 'assets/port_veyl.png',
    port_patch: 'assets/port_patch.png',
    room_flowers: 'assets/room_flowers.webp',
    room_ruins: 'assets/room_ruins.webp',
    room_caverns: 'assets/room_caverns.webp',
    room_shop: 'assets/room_shop.webp',
    room_judgement: 'assets/room_judgement.webp',
    room_sanctum: 'assets/room_sanctum.webp',
  };

  const images = {};
  let loadedCount = 0;
  const totalCount = Object.keys(MANIFEST).length;
  let readyPromise = null;

  function loadAll() {
    if (readyPromise) return readyPromise;
    const inline = window.__UT_INLINE_ASSETS__ || {};
    readyPromise = Promise.all(
      Object.entries(MANIFEST).map(([key, path]) => new Promise((resolve) => {
        const img = new Image();
        img.onload = () => { images[key] = img; loadedCount++; resolve(key); };
        img.onerror = () => { loadedCount++; resolve(key); };
        img.src = inline[key] || path;
      }))
    );
    return readyPromise;
  }

  return {
    loadAll,
    get(key) { return images[key] || null; },
    progress() { return totalCount ? loadedCount / totalCount : 1; },
    isReady() { return loadedCount >= totalCount; },
  };
})();
