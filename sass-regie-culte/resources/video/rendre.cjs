/* PLAYWRIGHT=<dossier de playwright-core> node resources/video/rendre.cjs  →  public/regie-culte.mp4
   node resources/video/rendre.cjs 3,10  →  images de contrôle. Nécessite ffmpeg, numpy et `npm run build` (polices). */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const ICI = __dirname, PUBLIC = path.join(ICI, '../../public'), FPS = 30;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'film-'));

(async () => {
    const nav = await chromium.launch({ args: ['--allow-file-access-from-files'] });
    const p = await nav.newPage({ viewport: { width: 1920, height: 1080 } });
    p.on('pageerror', (e) => { console.error(e.message); process.exitCode = 1; });
    await p.goto('file://' + encodeURI(path.join(ICI, 'film.html')));
    const assets = path.join(PUBLIC, 'build/assets');
    const polices = fs.readdirSync(assets).filter((f) => /^(antonio|inter)-.*-latin(-ext)?-.*normal.*\.woff2$/i.test(f) || /^(antonio|inter).*\.woff2$/i.test(f));
    const css = polices.map((f) => {
        const famille = f.startsWith('antonio') ? 'Antonio' : 'Inter';
        const poids = (f.match(/-(400|500|700)-/) || [, '400'])[1];
        return `@font-face{font-family:${famille};font-weight:${poids};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(assets, f)).toString('base64')})}`;
    }).join('');
    await p.addStyleTag({ content: css });
    await p.evaluate(() => film.pret());
    const { DUREE, SONS } = await p.evaluate(() => ({ DUREE: film.DUREE, SONS: film.SONS }));
    const image = async (t) => { await p.evaluate((t) => film.aller(t), t); return p.screenshot({ type: 'jpeg', quality: 93 }); };

    if (process.argv[2]) {
        for (const t of process.argv[2].split(',')) fs.writeFileSync(path.join(process.env.SORTIE || tmp, `i${t}.jpg`), await image(+t));
        return nav.close();
    }

    const muet = path.join(tmp, 'muet.mp4');
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '21', '-pix_fmt', 'yuv420p', muet], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < DUREE * FPS; i++) {
        if (!ff.stdin.write(await image(i / FPS))) await new Promise((r) => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    await new Promise((r) => ff.on('close', r));
    fs.writeFileSync(path.join(PUBLIC, 'regie-culte-affiche.jpg'), await image(4.5));
    await nav.close();

    fs.writeFileSync(path.join(tmp, 'sons.json'), JSON.stringify({ duree: DUREE, sons: SONS }));
    execFileSync('python3', [path.join(ICI, '../../../regie-culte/vente/film/musique.py'), path.join(tmp, 'sons.json'), path.join(tmp, 'son.wav')], { stdio: 'inherit' });
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', muet, '-i', path.join(tmp, 'son.wav'), '-c:v', 'copy', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', path.join(PUBLIC, 'regie-culte.mp4')], { stdio: 'inherit' });
    fs.rmSync(tmp, { recursive: true, force: true });
})();
