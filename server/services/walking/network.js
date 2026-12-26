import { createGrid, distance } from './geometry.js';

const WALKABLE = /^(footway|path|steps|pedestrian|residential|living_street|service|track|cycleway|unclassified|tertiary|secondary|primary|road|bridleway|corridor)(_link)?$/;
const CLOSED = /^(no|private)$/;
const GRID_CELL = 60;
const BUCKET = 5;
const MAX_SNAP = 300;

export const isWalkable = ({ tags }) => WALKABLE.test(tags.highway ?? '') && tags.area !== 'yes'
    && !CLOSED.test(tags.foot ?? '') && (!CLOSED.test(tags.access ?? '') || Boolean(tags.foot));

/** Neighbours of every node in flat arrays: a big city has millions of them. */
function packEdges(size, from, to, points) {
    const start = new Int32Array(size + 1);
    for (let i = 0; i < from.length; i++) { start[from[i] + 1]++; start[to[i] + 1]++; }
    for (let node = 0; node < size; node++) start[node + 1] += start[node];
    const next = start.slice();
    const target = new Int32Array(from.length * 2);
    const length = new Float32Array(from.length * 2);
    const put = (a, b, meters) => { target[next[a]] = b; length[next[a]++] = meters; };
    for (let i = 0; i < from.length; i++) {
        const meters = distance(points[from[i]], points[to[i]]);
        put(from[i], to[i], meters);
        put(to[i], from[i], meters);
    }
    return { start, target, length };
}

/** Marks the largest connected part: a path inside a closed yard leads nowhere. */
function largestPart(size, { start, target }) {
    const part = new Int32Array(size).fill(-1);
    let best = { id: -1, count: 0 };
    for (let first = 0; first < size; first++) {
        if (part[first] >= 0) continue;
        const stack = [first];
        part[first] = first;
        let count = 0;
        while (stack.length > 0) {
            const node = stack.pop();
            count++;
            for (let edge = start[node]; edge < start[node + 1]; edge++) {
                if (part[target[edge]] >= 0) continue;
                part[target[edge]] = first;
                stack.push(target[edge]);
            }
        }
        if (count > best.count) best = { id: first, count };
    }
    return (node) => part[node] === best.id;
}

/** The network of streets and paths open to people on foot. */
export function createNetwork(objects, pointAt) {
    const numbers = new Map();
    const points = [];
    const [from, to] = [[], []];
    const nodeOf = (index) => {
        let node = numbers.get(index);
        if (node === undefined) {
            node = points.length;
            numbers.set(index, node);
            points.push(pointAt(index));
        }
        return node;
    };
    for (const { refs } of objects.filter(object => object.refs && isWalkable(object))) {
        for (let i = 1; i < refs.length; i++) {
            from.push(nodeOf(refs[i - 1]));
            to.push(nodeOf(refs[i]));
        }
    }
    const edges = packEdges(points.length, from, to, points);
    const isMain = largestPart(points.length, edges);
    const grid = createGrid(GRID_CELL);
    points.forEach((point, node) => { if (isMain(node)) grid.add(point[0], point[1], node); });

    /** The nearest point of the network as { node, length }, or null when it is too far. */
    const enter = (point, limit = MAX_SNAP) => {
        let best = null;
        for (let radius = 0; radius <= Math.ceil(limit / GRID_CELL); radius++) {
            for (const node of grid.ring(point[0], point[1], radius)) {
                const length = distance(points[node], point);
                if (length < (best?.length ?? limit)) best = { node, length };
            }
            if (best && best.length <= radius * GRID_CELL) break;
        }
        return best;
    };

    /** Spreads from the sources up to the limit. */
    const spread = (sources, limit, lengthOf, save) => {
        const buckets = [];
        const reach = (node, length) => {
            if (length > limit || length >= lengthOf(node)) return;
            save(node, length);
            (buckets[Math.floor(length / BUCKET)] ??= []).push(node, length);
        };
        for (const source of sources) if (source) reach(source.node, source.length);
        for (let i = 0; i < buckets.length; i++) {
            const bucket = buckets[i];
            // The bucket may grow while it is read.
            for (let j = 0; bucket && j < bucket.length; j += 2) {
                const [node, length] = [bucket[j], bucket[j + 1]];
                if (length > lengthOf(node)) continue;
                for (let edge = edges.start[node]; edge < edges.start[node + 1]; edge++) reach(edges.target[edge], length + edges.length[edge]);
            }
        }
    };

    /** Walking distance from every node to the nearest of many sources, up to the limit. */
    const distancesTo = (sources, limit) => {
        const result = new Float64Array(points.length).fill(Infinity);
        spread(sources, limit, node => result[node], (node, length) => { result[node] = length; });
        return result;
    };

    /** The same around one place, as a Map of the few nodes nearby. */
    const around = (source, limit) => {
        const result = new Map();
        spread([source], limit, node => result.get(node) ?? Infinity, (node, length) => result.set(node, length));
        return result;
    };

    return { points, enter, distancesTo, around, nodesIn: (box) => grid.inside(box) };
}
