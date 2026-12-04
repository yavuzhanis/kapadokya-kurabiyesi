'use strict';
(() => {
  const model = window.StockistData;
  if (!model) return;
  const lang = document.documentElement.lang === 'tr' ? 'tr' : 'en';
  const tr = lang === 'tr';
  const text = {
    count: tr ? 'nokta' : 'locations', show: tr ? 'Haritada göster' : 'Show on map',
    directions: tr ? 'Yol tarifi' : 'Directions', demo: 'Demo',
    empty: tr ? 'Bu arama için bir nokta bulunamadı.' : 'No locations match your search.',
    clear: tr ? 'Filtreleri temizleyin' : 'Clear filters',
    mapError: tr ? 'Harita altlığı yüklenemedi. Konum listesini ve yol tariflerini kullanabilirsiniz.' : 'The map background could not load. The location list and directions are still available.'
  };
  const element = (tag, cls, content) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content != null) node.textContent = content;
    return node;
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('[data-stockist-directory]').forEach(async host => {
    let data;
    try { data = JSON.parse(host.querySelector('[data-location-snapshot]').textContent); }
    catch { return; }
    const query = host.querySelector('[data-location-search]');
    const district = host.querySelector('[data-location-district]');
    const results = host.querySelector('[data-location-results]');
    const count = host.querySelector('[data-location-count]');
    const categoryButtons = [...host.querySelectorAll('[data-category]')];
    const mapNode = host.querySelector('[data-stockist-map]');
    const resetMap = host.querySelector('[data-map-reset]');
    let records = model.locations(data), category = '', selected = null, map, layer;
    const markers = new Map();

    const popup = item => {
      const local = item.translations?.[lang] || item.translations?.tr || {};
      const box = element('div');
      box.append(element('strong', '', local.name), element('p', '', local.address));
      if (item.demo) box.append(element('span', 'demo-badge', text.demo));
      return box;
    };
    const select = (id, pan = true) => {
      const item = records.find(record => record.id === id);
      if (!item) return;
      selected = id;
      const cards = [...results.querySelectorAll('[data-location-id]')];
      cards.forEach(card => {
        const active = card.dataset.locationId === id;
        card.classList.toggle('is-selected', active);
        card.querySelector('button')?.setAttribute('aria-pressed', String(active));
        if (active) {
          // Scroll only the results pane; selecting a pin must not jump the page.
          const top = card.getBoundingClientRect().top - results.getBoundingClientRect().top + results.scrollTop;
          if (top < results.scrollTop || top + card.offsetHeight > results.scrollTop + results.clientHeight) results.scrollTo({ top, behavior: reduced.matches ? 'auto' : 'smooth' });
        }
      });
      if (map && markers.has(id)) {
        if (pan) map.setView(item.coordinates, 14, { animate: !reduced.matches });
        markers.get(id).openPopup();
      }
    };
    const makeCard = item => {
      const local = item.translations?.[lang] || item.translations?.tr || {};
      const card = element('article', 'stockist-card');
      card.dataset.locationId = item.id;
      card.classList.toggle('is-selected', selected === item.id);
      const top = element('div', 'stockist-card-top');
      top.append(element('span', '', item.district));
      if (item.demo) top.append(element('span', 'demo-badge', text.demo));
      card.append(top, element('h3', '', local.name), element('p', '', local.address));
      if (item.hours?.[lang]) card.append(element('p', 'stockist-hours', item.hours[lang]));
      const actions = element('div', 'stockist-card-actions');
      const button = element('button', '', text.show);
      button.type = 'button'; button.dataset.selectLocation = item.id;
      button.setAttribute('aria-pressed', String(selected === item.id));
      button.addEventListener('click', () => select(item.id));
      const link = element('a', '', text.directions);
      link.href = model.directions(item.coordinates); link.target = '_blank'; link.rel = 'noopener noreferrer';
      actions.append(button, link); card.append(actions);
      return card;
    };
    const current = () => model.filter(records, { query: query.value, district: district.value, category, lang });
    const fit = visible => {
      if (!map) return;
      if (!visible.length) { map.setView(data.map.center, data.map.zoom, { animate: false }); return; }
      map.fitBounds(visible.map(item => item.coordinates), { padding: [40, 40], maxZoom: visible.length === 1 ? 14 : 12, animate: false });
    };
    const render = () => {
      const visible = current();
      if (!visible.some(item => item.id === selected)) selected = null;
      results.replaceChildren(...visible.map(makeCard));
      count.textContent = `${visible.length} ${text.count}`;
      categoryButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
      if (!visible.length) {
        const empty = element('div', 'stockist-empty', text.empty);
        const clear = element('button', '', text.clear); clear.type = 'button'; clear.addEventListener('click', () => { query.value = ''; district.value = ''; category = ''; render(); });
        empty.append(clear); results.append(empty);
      }
      if (map) {
        layer.clearLayers(); markers.clear();
        visible.forEach(item => {
          const marker = L.marker(item.coordinates, { icon: L.divIcon({ className: 'stockist-map-marker', html: '<span class="stockist-pin"></span>', iconSize: [28, 36], iconAnchor: [14, 30], popupAnchor: [0, -28] }), title: (item.translations?.[lang] || item.translations?.tr || {}).name });
          marker.bindPopup(popup(item)).on('click', () => select(item.id, false)).addTo(layer);
          markers.set(item.id, marker);
        });
        fit(visible);
      }
    };
    const initMap = () => {
      if (!window.L || map) return;
      map = L.map(mapNode, { scrollWheelZoom: false, zoomAnimation: !reduced.matches, fadeAnimation: !reduced.matches }).setView(data.map.center, data.map.zoom);
      const tiles = L.tileLayer(data.map.tile_url, { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
      let loaded = false;
      tiles.on('tileload', () => { loaded = true; host.querySelector('[data-map-notice]').hidden = true; });
      tiles.on('tileerror', () => {
        if (!loaded) { const notice = host.querySelector('[data-map-notice]'); notice.textContent = text.mapError; notice.hidden = false; }
      });
      layer = L.layerGroup().addTo(map);
      host.querySelector('[data-map-fallback]').hidden = true;
      resetMap.hidden = false;
      render();
      if ('ResizeObserver' in window) new ResizeObserver(() => map.invalidateSize({ pan: false })).observe(mapNode);
    };
    const refreshDistricts = () => {
      const value = district.value;
      [...district.options].slice(1).forEach(option => option.remove());
      [...new Set(records.map(item => item.district).filter(Boolean))].sort((a, b) => a.localeCompare(b, lang)).forEach(name => {
        const option = element('option', '', name); option.value = name; district.append(option);
      });
      district.value = [...district.options].some(option => option.value === value) ? value : '';
    };
    query.addEventListener('input', render);
    district.addEventListener('change', render);
    categoryButtons.forEach(button => button.addEventListener('click', () => { category = button.dataset.category; render(); }));
    resetMap.addEventListener('click', () => { selected = null; render(); });
    refreshDistricts(); render();
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { initMap(); observer.disconnect(); } }, { rootMargin: '300px' });
      observer.observe(mapNode);
    } else initMap();
    // Static snapshot keeps file:// and offline previews useful. HTTP reads fresh data.
    try {
      const response = await fetch(new URL(host.dataset.source, document.baseURI), { cache: 'no-cache' });
      if (!response.ok) throw new Error('Location source unavailable');
      const fresh = await response.json();
      if (!Array.isArray(fresh.locations)) throw new Error('Invalid location source');
      data = { ...data, ...fresh, map: { ...data.map, ...fresh.map } };
      records = model.locations(data);
      host.querySelector('.stockist-demo-note').hidden = !records.some(item => item.demo);
      refreshDistricts(); render();
    } catch { /* Keep the supplied snapshot; no empty-state flash on a local file. */ }
  });
})();
