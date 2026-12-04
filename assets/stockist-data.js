/* Shared location model. A future admin/API can keep this same record format. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.StockistData = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const normalize = value => String(value ?? '').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const locations = data => (Array.isArray(data?.locations) ? data.locations : []).filter(item =>
    item.published !== false && item.id && Array.isArray(item.coordinates) && item.coordinates.length === 2 &&
    item.coordinates.every(Number.isFinite) && Math.abs(item.coordinates[0]) <= 90 && Math.abs(item.coordinates[1]) <= 180
  ).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  const filter = (records, { query = '', district = '', category = '', lang = 'tr' } = {}) => {
    const words = normalize(query).split(/\s+/).filter(Boolean);
    return records.filter(item => {
      const text = item.translations?.[lang] || item.translations?.tr || {};
      const haystack = normalize([text.name, text.address, text.description, item.district].join(' '));
      return (!district || item.district === district) && (!category || item.category === category) && words.every(word => haystack.includes(word));
    });
  };
  const directions = coordinates => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(coordinates.join(','));
  return { normalize, locations, filter, directions };
});
