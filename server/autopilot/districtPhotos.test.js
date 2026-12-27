import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchArticles, photoOf, plainName } from './districtPhotos.js';

const geojson = { type: 'Polygon', coordinates: [[[19, 52], [20, 52], [20, 53], [19, 53], [19, 52]]] };
const article = (title, point = [19.5, 52.5]) => ({ title, point });

test('the article must have the name of the district and stand inside its borders', () => {
    assert.equal(plainName('Osiedle Łąkowa (Konin)'), 'lakowa');
    const names = (district, ...articles) => matchArticles({ name: district, geojson }, articles).map(({ title }) => title);
    assert.deepEqual(names('Zatorze', article('Zatorze (Konin)'), article('Zatorze (Kutno)', [21, 52]), article('Kościół na Zatorzu')), ['Zatorze (Konin)']);
    assert.deepEqual(names('Glinka - Maliniec', article('Maliniec'), article('Glinka')), ['Glinka', 'Maliniec']);
});

test('only a free landscape photo with a known author is taken', () => {
    const page = (changes = {}, meta = {}) => ({ title: 'File:Zatorze.jpg', imageinfo: [{ mime: 'image/jpeg', width: 3000, height: 2000, thumburl: 'https://thumb/960px-Zatorze.jpg', descriptionurl: 'https://commons.wikimedia.org/x',
        extmetadata: { LicenseShortName: { value: 'CC BY-SA 4.0' }, LicenseUrl: { value: 'https://creativecommons.org/licenses/by-sa/4.0' }, Artist: { value: '<a href="//x">Jan  Kowalski</a>' }, ...meta }, ...changes }] });
    assert.deepEqual(photoOf(page()), { width: 1280, author: 'Jan Kowalski', license: 'CC BY-SA 4.0', license_url: 'https://creativecommons.org/licenses/by-sa/4.0', source_url: 'https://commons.wikimedia.org/x', title: 'Zatorze.jpg', thumb: 'https://thumb/960px-Zatorze.jpg' });
    assert.equal(photoOf(page({ width: 1200, height: 800 })).width, 960);
    assert.equal(photoOf(page({}, { Artist: { value: 'Original uploader was Jan at pl.wikipedia' } })).author, 'Jan');
    const refused = [page({ mime: 'image/png' }), page({ width: 900, height: 600 }), page({ width: 2000, height: 3000 }), page({}, { LicenseShortName: { value: 'CC BY-NC 4.0' } }),
        page({}, { LicenseShortName: { value: 'CC BY-ND 4.0' } }), page({}, { Artist: { value: 'Unknown author' } }), page({}, { Artist: undefined }), { title: 'File:x.jpg' }];
    assert.deepEqual(refused.map(photoOf), refused.map(() => null));
});
