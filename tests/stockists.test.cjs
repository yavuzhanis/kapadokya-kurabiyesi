const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const model = require('../assets/stockist-data.js');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/network.json'), 'utf8'));

test('four published demo locations have unique IDs and bilingual content', () => {
  const records = model.locations(data);
  assert.equal(records.length, 4);
  assert.equal(new Set(records.map(item => item.id)).size, 4);
  for (const item of records) {
    assert.equal(item.demo, true);
    assert.equal(item.published, true);
    assert.ok(item.translations.tr.name && item.translations.en.name);
    assert.ok(item.translations.tr.address && item.translations.en.address);
  }
});

test('Turkish names can be searched with or without Turkish characters', () => {
  const records = model.locations(data);
  assert.equal(model.filter(records, { query: 'goreme lezzet' })[0].district, 'Göreme');
  assert.equal(model.filter(records, { query: 'UCHISAR' })[0].district, 'Uçhisar');
  assert.equal(model.filter(records, { query: 'ÜRGÜP' })[0].district, 'Ürgüp');
  assert.equal(model.normalize('IĞDIR'), 'igdir');
});

test('area and category filters intersect with search', () => {
  const records = model.locations(data);
  assert.equal(model.filter(records, { district: 'Uçhisar', category: 'hotel' }).length, 1);
  assert.equal(model.filter(records, { district: 'Uçhisar', category: 'retail' }).length, 0);
  assert.equal(model.filter(records, { query: 'stone', lang: 'en', category: 'hotel' }).length, 1);
  assert.equal(model.filter(records, { query: 'no such place' }).length, 0);
});

test('draft and invalid-coordinate records never reach cards or map pins', () => {
  const base = data.locations[0];
  const invalid = [
    { ...base, published: false }, { ...base, id: '' },
    { ...base, coordinates: [91, 35] }, { ...base, coordinates: [38, 181] },
    { ...base, coordinates: ['38', 35] }, { ...base, coordinates: [38] }
  ];
  assert.equal(model.locations({ locations: invalid }).length, 0);
  assert.equal(model.locations({ locations: [base, ...invalid] }).length, 1);
});

test('clearing live locations does not resurrect preview records', () => {
  assert.deepEqual(model.locations({ locations: [], preview_locations: data.locations }), []);
});

test('directions use the coordinates of the selected record', () => {
  for (const item of model.locations(data)) {
    const url = new URL(model.directions(item.coordinates));
    assert.equal(url.origin, 'https://www.google.com');
    assert.equal(url.searchParams.get('destination'), item.coordinates.join(','));
  }
});

test('display order can be updated by a future admin without mutating input', () => {
  const entries = data.locations.map((item, index) => ({ ...item, sort_order: 4 - index }));
  const originalIDs = entries.map(item => item.id);
  const sorted = model.locations({ locations: entries });
  assert.equal(sorted[0].id, entries[3].id);
  assert.deepEqual(entries.map(item => item.id), originalIDs);
});

test('home and stockist pages share the same data snapshot and HTTP source', () => {
  for (const name of ['index.html', 'tr/index.html', 'project-03.html', 'tr/project-03.html']) {
    const html = fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
    assert.match(html, /data-stockist-directory data-source="(?:\.\.\/)?data\/network.json"/);
    const snapshot = JSON.parse(html.match(/<script type="application\/json" data-location-snapshot>(.*?)<\/script>/s)[1]);
    assert.deepEqual(snapshot.locations, data.locations);
    assert.equal((html.match(/class="stockist-card"/g) || []).length, 4);
    assert.match(html, /Demo/);
  }
});
