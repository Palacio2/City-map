/**
 * Сітка мешканців перепису 2021 у вигляді, який читає автоматичний парсер.
 * Джерело: https://geo.stat.gov.pl/atom-web/atom/PD, набір PD.GRID.2021, файл GRID_NSP2021_RES.dbf з архіву.
 * node scripts/build-population-grid.mjs GRID_NSP2021_RES.dbf data/population-grid-2021.csv
 */
import fs from 'node:fs';

const [source, target] = process.argv.slice(2);
if (!source || !target) throw new Error('Вкажіть файл .dbf і файл, куди записати');
const file = fs.readFileSync(source);
const [rows, header, length] = [file.readUInt32LE(4), file.readUInt16LE(8), file.readUInt16LE(10)];

const columns = {};
let offset = 1;
for (let at = 32; file[at] !== 0x0d; at += 32) {
    columns[file.toString('latin1', at, at + 11).replace(/\0.*/s, '')] = [offset, offset += file[at + 16]];
}
const read = (row, column) => file.toString('latin1', header + row * length + columns[column][0], header + row * length + columns[column][1]).trim();

const lines = [];
for (let row = 0; row < rows; row++) {
    const corner = read(row, 'CODE').match(/N(\d+)E(\d+)$/);
    const residents = Number(read(row, 'RES'));
    if (corner && residents > 0) lines.push(`${corner[2] / 1000},${corner[1] / 1000},${residents}`);
}
fs.writeFileSync(target, lines.join('\n') + '\n');
console.log(`Клітинок із мешканцями: ${lines.length}`);
