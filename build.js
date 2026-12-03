#!/usr/bin/env node
/**
 * Genera los paquetes de publicación sin dependencias externas:
 *   dist/zap-and-key-chrome-<version>.zip   (Chrome Web Store / Edge Add-ons)
 *   dist/zap-and-key-firefox-<version>.zip  (addons.mozilla.org)
 *
 * Uso:  node build.js
 *
 * manifest.json es el manifest de Chrome (y sirve para "Cargar descomprimida").
 * manifest.firefox.json se fusiona encima para producir el de Firefox.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const INCLUDE = ['icons', 'popup', 'src']; // carpetas que van en el paquete

// ── ZIP mínimo (rutas con "/", deflate) ──
const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        t[n] = c >>> 0;
    }
    return t;
})();
function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
}
function dosDateTime(d) {
    const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    return { time, date };
}
function makeZip(entries) { // entries: [{ name, data: Buffer }]
    const { time, date } = dosDateTime(new Date());
    const locals = [], centrals = [];
    let offset = 0;
    for (const { name, data } of entries) {
        const nameBuf = Buffer.from(name, 'utf8');
        const comp = zlib.deflateRawSync(data);
        const crc = crc32(data);

        const lh = Buffer.alloc(30);
        lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4);
        lh.writeUInt16LE(0x0800, 6);                 // UTF-8
        lh.writeUInt16LE(8, 8);                      // deflate
        lh.writeUInt16LE(time, 10); lh.writeUInt16LE(date, 12);
        lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(data.length, 22);
        lh.writeUInt16LE(nameBuf.length, 26); lh.writeUInt16LE(0, 28);
        locals.push(lh, nameBuf, comp);

        const ch = Buffer.alloc(46);
        ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6);
        ch.writeUInt16LE(0x0800, 8); ch.writeUInt16LE(8, 10);
        ch.writeUInt16LE(time, 12); ch.writeUInt16LE(date, 14);
        ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(comp.length, 20); ch.writeUInt32LE(data.length, 24);
        ch.writeUInt16LE(nameBuf.length, 28);
        ch.writeUInt32LE(offset, 42);
        centrals.push(ch, nameBuf);

        offset += lh.length + nameBuf.length + comp.length;
    }
    const cdSize = centrals.reduce((n, b) => n + b.length, 0);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
    end.writeUInt32LE(cdSize, 12); end.writeUInt32LE(offset, 16);
    return Buffer.concat([...locals, ...centrals, end]);
}

function walk(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
        const p = path.join(dir, e.name);
        return e.isDirectory() ? walk(p) : [p];
    }).sort();
}

function collectFiles() {
    const files = [];
    for (const d of INCLUDE) {
        for (const f of walk(path.join(ROOT, d))) {
            files.push({ name: path.relative(ROOT, f).split(path.sep).join('/'), data: fs.readFileSync(f) });
        }
    }
    return files;
}

function readJson(file) {
    return JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/^﻿/, ''));
}

// ── Build ──
const base = readJson('manifest.json');
const overlay = readJson('manifest.firefox.json');
delete overlay._comment;
const firefox = { ...base, ...overlay };

fs.mkdirSync(DIST, { recursive: true });
const files = collectFiles();
const targets = [
    ['chrome', base],
    ['firefox', firefox],
];
for (const [target, manifest] of targets) {
    const entries = [
        { name: 'manifest.json', data: Buffer.from(JSON.stringify(manifest, null, 2) + '\n', 'utf8') },
        ...files,
    ];
    const out = path.join(DIST, `zap-and-key-${target}-${base.version}.zip`);
    fs.writeFileSync(out, makeZip(entries));
    console.log(`✔ ${path.relative(ROOT, out)}  (${entries.length} archivos)`);
}
