// Flat city plane in metres: exact enough for walking distances and much faster than spherical geometry.
const METERS_PER_LON = 111_320;
const METERS_PER_LAT = 110_574;

export function createPlane([lon0, lat0]) {
    const scale = METERS_PER_LON * Math.cos(lat0 * Math.PI / 180);
    return ([lon, lat]) => [(lon - lon0) * scale, (lat - lat0) * METERS_PER_LAT];
}

/** Back from metres to [lon, lat]. */
export function createInversePlane([lon0, lat0]) {
    const scale = METERS_PER_LON * Math.cos(lat0 * Math.PI / 180);
    return ([x, y]) => [lon0 + x / scale, lat0 + y / METERS_PER_LAT];
}

export const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function ringArea(ring) {
    let sum = 0;
    for (let i = 0; i < ring.length; i++) {
        const [ax, ay] = ring[i];
        const [bx, by] = ring[(i + 1) % ring.length];
        sum += ax * by - bx * ay;
    }
    return Math.abs(sum / 2);
}

export const ringCenter = (ring) => ring.reduce(([x, y], point) => [x + point[0] / ring.length, y + point[1] / ring.length], [0, 0]);

export function boxOf(points) {
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [x, y] of points) {
        if (x < box[0]) box[0] = x;
        if (y < box[1]) box[1] = y;
        if (x > box[2]) box[2] = x;
        if (y > box[3]) box[3] = y;
    }
    return box;
}

export const inBox = ([x, y], box) => x >= box[0] && y >= box[1] && x <= box[2] && y <= box[3];

export function inRing([x, y], ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [ax, ay] = ring[i];
        const [bx, by] = ring[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
    }
    return inside;
}

/** Points sorted into square cells, to look only at the near ones. */
export function createGrid(cell) {
    const cells = new Map();
    const key = (i, j) => i * 1e6 + j;
    return {
        add(x, y, value) {
            const at = key(Math.floor(x / cell), Math.floor(y / cell));
            const list = cells.get(at);
            if (list) list.push(value); else cells.set(at, [value]);
        },
        *inside([west, south, east, north]) {
            for (let i = Math.floor(west / cell); i <= Math.floor(east / cell); i++) {
                for (let j = Math.floor(south / cell); j <= Math.floor(north / cell); j++) yield* cells.get(key(i, j)) ?? [];
            }
        },
        ring: (x, y, radius) => {
            const [ci, cj] = [Math.floor(x / cell), Math.floor(y / cell)];
            const found = [];
            for (let i = ci - radius; i <= ci + radius; i++) {
                for (let j = cj - radius; j <= cj + radius; j++) {
                    if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) === radius) found.push(...(cells.get(key(i, j)) ?? []));
                }
            }
            return found;
        },
        cell,
    };
}
