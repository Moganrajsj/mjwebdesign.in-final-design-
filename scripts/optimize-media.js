#!/usr/bin/env node
/*
 * MJ media optimiser (local tool, not part of the Vercel build).
 *
 *   npm run media                 -> optimise everything in media-src/
 *   npm run media -- services     -> only files whose path contains "services"
 *
 * Input  : media-src/<source>/<area>/<name>.<png|jpg|jpeg|webp|mp4|mov|webm>
 *          (<source> is "ai" or "stock"; it only matters for bookkeeping)
 * Output : public/media/<area>/<name>-800.webp + <name>-1600.webp      (images)
 *          public/media/<area>/<name>.mp4 + <name>-poster.webp         (videos)
 *
 * Optional per-file overrides in media-src/media.json:
 *   { "insights/foo": { "crop": "1200x630" }, "services/brand-films": { "start": 2, "duration": 8 } }
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const sharp = require('sharp');
const ffmpeg = require('ffmpeg-static');

const root = path.join(__dirname, '..');
const srcDir = path.join(root, 'media-src');
const outDir = path.join(root, 'public', 'media');
const filter = process.argv[2] || '';
const overrides = fs.existsSync(path.join(srcDir, 'media.json'))
  ? JSON.parse(fs.readFileSync(path.join(srcDir, 'media.json'), 'utf8'))
  : {};

const IMG = /\.(png|jpe?g|webp)$/i;
const VID = /\.(mp4|mov|webm)$/i;
const kb = (f) => Math.round(fs.statSync(f).size / 1024);

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

async function image(file, area, name) {
  const key = `${area}/${name}`;
  const o = overrides[key] || {};
  fs.mkdirSync(path.join(outDir, area), { recursive: true });
  const results = [];
  const widths = o.widths || [800, 1600];
  for (const w of widths) {
    const dest = path.join(outDir, area, `${name}-${w}.webp`);
    let pipe = sharp(file).rotate();
    if (o.crop) {
      const [cw, ch] = o.crop.split('x').map(Number);
      pipe = pipe.resize({ width: w, height: Math.round((w * ch) / cw), fit: 'cover', position: o.position || 'attention' });
    } else {
      pipe = pipe.resize({ width: w, withoutEnlargement: true });
    }
    await pipe.webp({ quality: o.quality || 78, effort: 5 }).toFile(dest);
    const meta = await sharp(dest).metadata();
    results.push(`${path.basename(dest)} ${meta.width}x${meta.height} ${kb(dest)}KB`);
  }
  return results;
}

async function video(file, area, name) {
  const key = `${area}/${name}`;
  const o = overrides[key] || {};
  fs.mkdirSync(path.join(outDir, area), { recursive: true });
  const dest = path.join(outDir, area, `${name}.mp4`);
  const poster = path.join(outDir, area, `${name}-poster.webp`);
  const args = ['-y', '-loglevel', 'error'];
  if (o.start) args.push('-ss', String(o.start));
  args.push('-i', file);
  args.push('-t', String(o.duration || 8));
  args.push(
    '-an',                                   // loops are silent
    '-vf', `scale='min(${o.width || 1280},iw)':-2,fps=${o.fps || 25}`,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', String(o.crf || 28),
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    dest
  );
  execFileSync(ffmpeg, args, { stdio: 'inherit' });
  const framePng = path.join(outDir, area, `${name}-poster.tmp.png`);
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', dest, '-frames:v', '1', framePng], { stdio: 'inherit' });
  await sharp(framePng).webp({ quality: 74 }).toFile(poster);
  fs.unlinkSync(framePng);
  return [`${path.basename(dest)} ${kb(dest)}KB`, `${path.basename(poster)} ${kb(poster)}KB`];
}

(async () => {
  const files = walk(srcDir).filter((f) => (IMG.test(f) || VID.test(f)) && f.includes(filter));
  if (!files.length) {
    console.log('No media found in media-src/' + (filter ? ` matching "${filter}"` : ''));
    return;
  }
  let total = 0;
  for (const file of files) {
    const rel = path.relative(srcDir, file).split(path.sep); // [source, area..., file]
    const area = rel.slice(1, -1).join('/') || 'misc';
    const name = path.parse(file).name.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    const out = IMG.test(file) ? await image(file, area, name) : await video(file, area, name);
    console.log(`${area}/${name}: ${out.join(' | ')}`);
  }
  for (const f of walk(outDir)) total += fs.statSync(f).size;
  console.log(`public/media total: ${(total / 1048576).toFixed(2)} MB`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
