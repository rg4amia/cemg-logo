/* Motion design : chaque animation est posée sur une seule ligne de temps, film.aller(t) en secondes. */
const DUREE = 57, SONS = [], $b = document.body;
const PUB = '../../public/';
const BLEU = '#4da2ff', MENTHE = '#55db9c', LAV = '#e9ccff', BRAISE = '#fb4903', SOLEIL = '#ffd731', VIOLET = '#5c4ade';
const NUMERO = '+225 07 47 50 06 30';

function ajouter(parent, html, style = '', classe = 'a') {
    const e = document.createElement('div');
    e.className = classe; e.style.cssText = style; e.innerHTML = html; parent.append(e); return e;
}
function anim(e, images, debut, duree, courbe = 'cubic-bezier(.2,1.4,.4,1)') {
    e.animate(images, { delay: debut * 1000, duration: duree * 1000, fill: 'both', easing: courbe, composite: 'add' }).pause();
}
/* Une seule animation d'opacité par élément, en remplacement. */
function voir(e, debut, duree = 0.25) {
    e.animate([{ opacity: 0 }, { opacity: 1 }], { delay: debut * 1000, duration: duree * 1000, fill: 'both' }).pause();
}
function pop(e, t, son = true) {
    voir(e, t); anim(e, [{ transform: 'translate(0,90px)' }, { transform: 'translate(0,0)' }], t, 0.6);
    if (son) SONS.push(['clic', t]);
}
function monte(e, t, d = 160) { voir(e, t); anim(e, [{ transform: `translate(0,${d}px)` }, { transform: 'translate(0,0)' }], t, 0.7); }
function glisse(e, t, x) { voir(e, t); anim(e, [{ transform: `translate(${x}px,0)` }, { transform: 'translate(0,0)' }], t, 0.8, 'cubic-bezier(.2,.9,.2,1)'); }

function scene(debut, fin, fond) {
    const s = ajouter($b, '', `background:${fond}`, 'sc');
    const d = fin - debut, p = 0.3 / d;
    s.animate([{ opacity: 0 }, { opacity: 1, offset: p }, { opacity: 1, offset: 1 - p / 2 }, { opacity: fin >= DUREE ? 1 : 0 }],
        { delay: debut * 1000, duration: d * 1000, fill: 'both' }).pause();
    if (debut) SONS.push(['passage', debut - 0.2]);
    return s;
}
function ruban(s, haut, t) {
    const trace = 'M-80 320C220 60 450 90 570 270S860 510 1060 290 1350 40 1510 180s270 280 520 60';
    const e = ajouter(s, `<svg class="r" viewBox="0 0 1920 600" fill="none" stroke-linecap="round">
      <path d="${trace}" stroke="#000" stroke-width="128"/><path d="${trace}" stroke="${BLEU}" stroke-width="122"/>
      <path d="${trace}" stroke="#8cc4ff" stroke-width="34" transform="translate(0 -26)"/></svg>`, `left:0;top:${haut}px`);
    e.querySelectorAll('path').forEach((p) => {
        const l = p.getTotalLength() + 200;
        p.style.strokeDasharray = l;
        p.animate([{ strokeDashoffset: l }, { strokeDashoffset: 0 }], { delay: t * 1000, duration: 1600, fill: 'both', easing: 'ease-in-out' }).pause();
    });
}
function sticker(s, texte, couleur, x, y, angle, t, clair) {
    const e = ajouter(s, `<div class="stk" style="background:${couleur};rotate:${angle}deg;color:${clair ? '#fff' : '#000'}">${texte}</div>`, `left:${x}px;top:${y}px`);
    pop(e, t);
}

/* 1. Ouverture */
let s = scene(0, 6.5, '#dceeff');
ruban(s, 250, 0.2);
monte(ajouter(s, '<h1 style="font-size:340px">Régie</h1>', 'top:70px', 'a c'), 0.5);
monte(ajouter(s, '<h1 style="font-size:340px">Culte</h1>', 'top:490px', 'a c'), 0.8);
sticker(s, '✝', BRAISE, 260, 150, -14, 1.4, true);
sticker(s, '♪', SOLEIL, 1520, 200, 12, 1.7);
sticker(s, '▶', VIOLET, 300, 760, 10, 2.0, true);
pop(ajouter(s, '<span class="pil">L’habillage télé de votre culte</span>', 'top:940px', 'a c'), 2.4);

/* 2. La promesse */
s = scene(6.5, 12.5, '#ffffff');
ruban(s, 640, 6.7);
monte(ajouter(s, '<h2 style="font-size:210px">Votre direct<br>comme à la télé</h2>', 'top:120px', 'a c'), 6.8);
['Une seule personne', 'Depuis OBS', 'Mac et Windows'].forEach((m, i) =>
    pop(ajouter(s, `<span class="pil" style="background:${[LAV, MENTHE, SOLEIL][i]}">${m}</span>`, `left:${250 + i * 520}px;top:640px;width:460px;text-align:center`), 8.2 + i * 0.5));

/* 3. Le produit */
[['verset', 'Les<br>versets', '9 Bibles sans Internet. Tapez la référence, elle s’affiche.', '#dceeff', LAV],
 ['infos', 'Les<br>annonces', 'Programme, horaires et bandeau aux couleurs de votre église.', '#cccccc', SOLEIL],
 ['regie', 'Un seul<br>écran', 'Scènes, orateur, chants et direct, au même endroit.', '#dceeff', MENTHE],
 ['generique', 'La fin<br>du culte', 'Un générique propre pour dire au revoir en direct.', '#ffffff', LAV]]
    .forEach(([image, titre, texte, fond, couleur], i) => {
        const t = 12.5 + i * 4.5, sc = scene(t, t + 4.5, fond), pair = i % 2;
        glisse(ajouter(sc, `<h2 style="font-size:170px">${titre}</h2>`, `left:${pair ? 1340 : 90}px;top:170px`), t + 0.15, pair ? 300 : -300);
        monte(ajouter(sc, `<div class="carte" style="background:${couleur}"><p class="g">${texte}</p></div>`, `left:${pair ? 1340 : 90}px;top:610px;width:500px`), t + 0.55);
        const im = ajouter(sc, `<img src="${PUB}images/${image}.jpg" style="width:1180px;height:680px;object-fit:contain;background:#000">`, `left:${pair ? 80 : 660}px;top:200px`);
        glisse(im, t + 0.3, pair ? -400 : 400);
        anim(im, [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }], t, 4.5, 'linear');
    });

/* 4. Les prix */
s = scene(30.5, 37, '#dceeff');
monte(ajouter(s, '<h2 style="font-size:200px">Les prix</h2>', 'top:90px', 'a c'), 30.7);
[['5 000', 'La licence, payée une seule fois', '#fff', 31.3], ['1 000', 'Par mois pour les mises à jour, sans obligation', LAV, 31.9]]
    .forEach(([prix, texte, fond, t], i) => pop(ajouter(s, `<div class="carte" style="background:${fond};height:600px;text-align:center">
        <div class="d" style="font-size:250px;margin-top:20px">${prix}</div><div class="d" style="font-size:80px;margin-top:14px">F CFA</div><p class="g" style="margin-top:28px">${texte}</p></div>`,
        `left:${200 + i * 800}px;top:390px;width:720px`), t));
sticker(s, '★', SOLEIL, 1620, 130, 14, 32.6);

/* 5. Trois façons de payer */
s = scene(37, 43, '#cccccc');
monte(ajouter(s, '<h2 style="font-size:200px">3 façons de payer</h2>', 'top:110px', 'a c'), 37.2);
[['Mobile money en ligne', 'Paiement par Paystack sur le site. Confirmation automatique.', SOLEIL],
 ['Transfert direct', `Envoyez au ${NUMERO}, puis déposez la capture du reçu.`, VIOLET],
 ['Espèces', `Appelez le ${NUMERO}. Envoi à l’encaissement.`, MENTHE]]
    .forEach(([titre, texte, fond], i) => pop(ajouter(s, `<div class="carte" style="background:${fond};height:560px;color:${fond === VIOLET ? '#fff' : '#000'}">
        <div class="d" style="font-size:96px">${titre}</div><p class="g" style="margin-top:36px">${texte}</p></div>`, `left:${90 + i * 595}px;top:430px;width:550px`), 38 + i * 0.6));

/* 6. Le transfert, pas à pas */
s = scene(43, 50.5, '#dceeff');
ruban(s, 520, 43.1);
monte(ajouter(s, '<h2 style="font-size:150px">Par transfert, c’est simple</h2>', 'top:80px', 'a c'), 43.2);
[['1', 'Commandez sur le site', '#fff'], ['2', `Payez au<br><b style="white-space:nowrap;font-size:34px">${NUMERO}</b>`, LAV], ['3', 'Déposez la capture du reçu', SOLEIL], ['4', 'Recevez le mail : fichiers et installation', MENTHE]]
    .forEach(([n, texte, fond], i) => {
        const t = 43.9 + i * 1.15;
        monte(ajouter(s, `<div class="carte" style="background:${fond};height:520px;text-align:center">
            <div class="d" style="font-size:200px">${n}</div><p class="g" style="margin-top:30px">${texte}</p></div>`, `left:${80 + i * 448}px;top:370px;width:410px`), t, 500);
        SONS.push(['clic', t]);
    });

/* 7. Commander */
s = scene(50.5, DUREE, '#ffffff');
ruban(s, 330, 50.6);
monte(ajouter(s, '<h2 style="font-size:250px">Commandez</h2>', 'top:100px', 'a c'), 50.8);
pop(ajouter(s, `<span class="pil" style="background:#000;color:#fff;font-size:120px;padding:40px 80px;font-family:Antonio">${NUMERO}</span>`, 'top:470px', 'a c'), 51.6);
monte(ajouter(s, '<span class="pil">Régie Culte · 5 000 F CFA · Mac et Windows</span>', 'top:830px', 'a c'), 52.4);
sticker(s, '✝', BRAISE, 170, 500, -12, 52.8, true);
sticker(s, '✓', MENTHE, 1610, 520, 12, 53.1);

window.film = {
    pret: () => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]),
    aller: (t) => document.getAnimations().forEach((a) => (a.currentTime = t * 1000)),
    DUREE, SONS,
};
