// Tests navigateur : `npm run e2e` (construit le site, le sert en local, pilote Chrome installé).
// Pour tester un code valide, définir E2E_CODE dans l'environnement (jamais en argument de commande).
import { preview } from 'vite';
import { chromium } from 'playwright';

const results = [];
const check = (name, ok, detail = '') => { results.push(ok); console.log(`${ok ? 'OK  ' : 'ECHEC'} ${name}${detail ? ` (${detail})` : ''}`); };

const server = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
const url = `http://127.0.0.1:${server.httpServer.address().port}/`;
const browser = await chromium.launch({ channel: process.env.E2E_CHANNEL ?? 'chrome' });

try {
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(url);

  const h1 = page.locator('h1');
  check('titre en haut de page', /Étudiant en Software et DevSecOps Engineering/.test(await h1.innerText()));
  const [hBox, termBox] = await Promise.all([h1.boundingBox(), page.locator('#terminal-input').boundingBox()]);
  check('titre au-dessus du terminal', hBox.y + hBox.height <= termBox.y, `${Math.round(hBox.y + hBox.height)} <= ${Math.round(termBox.y)}`);
  check('recherche et parcours visibles', (await page.getByText('Ouvert aux opportunités : stage, emploi ou mission freelance').first().isVisible()) && (await page.getByText('BTS Cybersécurité (Sénégal)').first().isVisible()));
  check('statut visible', await page.getByText(/dernière année du cycle ingénieur/i).first().isVisible());
  check('aucun défilement horizontal à 360 px', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));

  // Principes de sécurité : au-dessus du terminal, lisibles, jamais coupés ni superposés pendant un tour complet.
  const orbite = page.locator('[data-orbit]');
  const orbBox = await orbite.boundingBox();
  check('orbite entre le titre et le terminal', hBox.y + hBox.height <= orbBox.y && orbBox.y + orbBox.height <= termBox.y);
  check('orbite : cinq principes nommés', (await orbite.getByRole('listitem').allInnerTexts()).map((t) => t.trim()).join() === 'Confidentialité,Intégrité,Disponibilité,Authentification,Non-répudiation');
  // Avance l'animation à la main sur 30 s et relève les débordements et les chevauchements.
  const tour = (p) => p.evaluate(() => {
    const zone = document.querySelector('[data-orbit]');
    const animations = zone.getAnimations({ subtree: true });
    const debut = animations.map((a) => a.currentTime);
    const boite = (e) => e.getBoundingClientRect();
    const touche = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const defauts = new Set();
    for (let s = 0; s < 30; s += 0.5) {
      animations.forEach((a, i) => { a.currentTime = debut[i] + s * 1000; });
      const noms = [...zone.querySelectorAll('.orbit-label')].map(boite);
      const nuage = boite(zone.querySelector('.orbit-cloud'));
      if (noms.some((n) => n.left < 0 || n.right > window.innerWidth)) defauts.add('coupé');
      if (noms.some((n) => touche(n, nuage))) defauts.add('sur le nuage');
      if (noms.some((n) => touche(n, boite(zone.querySelector('button'))))) defauts.add('sur le bouton');
      if (noms.some((n, i) => noms.slice(i + 1).some((m) => touche(n, m)))) defauts.add('noms superposés');
    }
    return { nombre: animations.length, defauts: [...defauts].join(', ') };
  });
  const tourMobile = await tour(page);
  check('orbite à 360 px : tour complet sans défaut', tourMobile.nombre === 10 && tourMobile.defauts === '', tourMobile.defauts);
  const arretee = (p) => p.locator('[data-orbit]').evaluate((e) => e.getAnimations({ subtree: true }).every((a) => a.playState === 'paused'));
  await orbite.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const enMarche = !(await arretee(page));
  await page.getByRole('button', { name: 'Mettre l’animation en pause' }).focus();
  await page.keyboard.press('Enter');
  const enPause = await arretee(page);
  await page.getByRole('button', { name: 'Relancer l’animation' }).press('Enter');
  check('orbite : pause et reprise au clavier', enMarche && enPause && !(await arretee(page)));

  // Bannière et menu mobile
  check('bannière : nom lisible sur mobile', await page.locator('[data-banner]').getByText('MARCEL M. SOTODJI').isVisible());
  const menu = page.getByRole('button', { name: 'Ouvrir le menu' });
  await menu.focus();
  await page.keyboard.press('Enter');
  const lienProjets = page.locator('#menu-principal').getByRole('link', { name: 'Projets' });
  check('menu mobile ouvert au clavier, sans défilement horizontal', (await lienProjets.isVisible()) && (await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)));
  await page.keyboard.press('Escape');
  check('Échap ferme le menu et rend le focus', !(await lienProjets.isVisible()) && (await menu.evaluate((e) => e === document.activeElement)));
  check('comparateur de palettes absent du site construit', (await page.getByRole('group', { name: 'Palette (local)' }).count()) === 0);

  check('aide du terminal : aucune commande vide annoncée', !/\brex\b/.test(await page.getByRole('log').innerText()));
  const input = page.locator('#terminal-input');
  await input.focus();
  await page.keyboard.type('unlock FAUX-CODE-1234');
  check('code masqué dans le terminal', (await input.getAttribute('type')) === 'password');
  await page.keyboard.press('Enter');
  await page.getByText('Code non reconnu').waitFor({ timeout: 30000 });
  check('code faux refusé avec un message', true);
  check('code absent de l’historique et de la page', !(await page.content()).includes('FAUX-CODE-1234'));
  await input.fill('help');
  check('champ redevenu visible après une autre commande', (await input.getAttribute('type')) === 'text');

  if (process.env.E2E_CODE) {
    await input.fill('clear');
    await page.keyboard.press('Enter');
    await input.fill('');
    for (let i = 0; i < 2; i++) { await page.keyboard.type(`unlock ${process.env.E2E_CODE}`); await page.keyboard.press('Enter'); }
    await page.getByRole('heading', { name: 'Informations recruteur' }).waitFor({ timeout: 30000 });
    await page.waitForTimeout(1000);
    check('double validation : coffre ouvert', true);
    check('double validation : pas de faux « Code non reconnu »', !/Code non reconnu/.test(await page.getByRole('log').innerText()));
  } else {
    console.log('INFO  E2E_CODE absent : test du code valide ignoré');
  }
  // Compétences, documents : parcours complet sans téléchargement
  await page.getByRole('button', { name: 'PKI et certificats X.509', exact: true }).click();
  check('filtre par compétence', page.url().includes('competence=pki-x509') && (await page.locator('#projets ul > li').count()) === 2);
  await page.getByRole('button', { name: 'Retirer ce filtre' }).click();
  // SmartMaterio : dépôt privé (raison confirmée), donc pas de document publié. Sa fiche le dit.
  await page.goto(`${url}?projet=smartmaterio`);
  check('projet sans document : raison claire dans sa fiche', (await page.getByRole('dialog').getByText('Le dépôt de ce projet est privé').count()) === 1);
  check('SmartMaterio : cinq captures', (await page.getByRole('dialog').locator('figure img').count()) === 5);
  await page.getByRole('button', { name: 'Fermer la fiche' }).click();
  // Dossiers : une carte par projet, puis les documents de ce projet.
  await page.getByRole('button', { name: /^Ouvrir le dossier Quizy/ }).click();
  await page.getByRole('button', { name: 'Visualiser : Modèle de menaces STRIDE' }).click();
  const menaces = page.getByRole('dialog', { name: 'Modèle de menaces STRIDE' });
  await menaces.getByRole('heading', { name: /Méthode en 4 questions/ }).waitFor({ timeout: 20000 });
  await menaces.getByRole('button', { name: 'SECURITY.md', exact: true }).first().click();
  check('lien suivi entre deux documents de Quizy', await page.getByRole('dialog', { name: 'Plan d’assurance sécurité' }).waitFor().then(() => page.url().includes('doc=quizy-pas')));
  await page.goBack();
  await page.waitForTimeout(300);
  check('Retour revient au dossier du projet', page.url().includes('dossier=quizy') && !page.url().includes('doc=') && (await page.getByRole('dialog', { name: 'Dossier Quizy' }).count()) === 1);
  await page.getByRole('button', { name: 'Voir la fiche du projet' }).click();
  check('du dossier à la fiche du projet', await page.getByRole('dialog', { name: 'Quizy' }).waitFor().then(() => page.url().includes('projet=quizy') && !page.url().includes('dossier=')));
  check('Quizy : l’application en ligne s’ouvre depuis sa fiche', (await page.getByRole('dialog').getByRole('link', { name: 'Ouvrir Quizy' }).getAttribute('href')) === 'https://marc-stj7.github.io/quizy-platform/');
  await page.getByRole('button', { name: 'Fermer la fiche' }).click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /^Ouvrir le dossier theportfolio/ }).click();
  const visualiser = page.getByRole('button', { name: 'Visualiser : Cahier des charges', exact: true });
  await visualiser.click();
  await page.getByRole('dialog', { name: 'Cahier des charges' }).getByRole('heading', { name: 'Objectif' }).waitFor({ timeout: 20000 });
  check('document Markdown lu dans la page', page.url().includes('doc=cdc'));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  check('Échap ferme le document et rend le focus', (await page.getByRole('dialog').count()) === 1 && (await visualiser.evaluate((e) => e === document.activeElement)));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  check('Échap ferme le dossier', (await page.getByRole('dialog').count()) === 0 && !page.url().includes('dossier='));
  // Mouvement : tout finit par s'afficher, l'en-tête suit la lecture, et rien ne bouge en mouvement réduit.
  const masques = (p) => p.evaluate(() => [...document.querySelectorAll('main *')].filter((e) => window.getComputedStyle(e).opacity === '0').length);
  const libre = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await libre.goto(url);
  for (const width of [768, 1024, 1280, 1920]) {
    await libre.setViewportSize({ width, height: 800 });
    check(`aucun défilement horizontal à ${width} px`, await libre.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  }
  await libre.setViewportSize({ width: 1280, height: 800 });
  const tourLarge = await tour(libre);
  check('orbite à 1280 px : tour complet sans défaut', tourLarge.nombre === 10 && tourLarge.defauts === '', tourLarge.defauts);
  await libre.locator('[data-orbit]').hover();
  const survol = await arretee(libre);
  await libre.mouse.move(5, 400);
  const reprise = !(await arretee(libre));
  await libre.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await libre.waitForTimeout(300);
  const horsEcran = await arretee(libre);
  await libre.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await libre.waitForTimeout(300);
  check('orbite : arrêtée au survol et hors de l’écran, puis relancée', survol && reprise && horsEcran && !(await arretee(libre)));
  // Bascule : la barre recouvre la bannière au défilement, et tout revient en haut de page.
  const bascule = async (p, y) => {
    await p.evaluate((haut) => window.scrollTo({ top: haut, behavior: 'instant' }), y);
    await p.waitForTimeout(150);
    return p.evaluate(() => {
      const [b, n] = ['[data-banner]', '.topbar'].map((s) => document.querySelector(s).getBoundingClientRect());
      return { hautBarre: Math.round(n.top), basBarre: Math.round(n.bottom), basBanniere: Math.round(b.bottom), opacite: Number(window.getComputedStyle(document.querySelector('.banner-content')).opacity) };
    });
  };
  for (const [largeur, hauteur] of [[360, 80], [1280, 112]]) {
    await libre.setViewportSize({ width: largeur, height: 800 });
    const haut = await bascule(libre, 0);
    const milieu = await bascule(libre, hauteur * 0.75);
    const bas = await bascule(libre, 600);
    const retour = await bascule(libre, 0);
    const complet = (m) => m.hautBarre === hauteur && m.basBanniere === hauteur && m.opacite === 1;
    check(`bascule à ${largeur} px : bannière entière en haut, recouverte ensuite, puis rendue`, complet(haut) && complet(retour)
      && milieu.hautBarre < milieu.basBanniere && milieu.basBanniere <= milieu.basBarre && milieu.opacite > 0 && milieu.opacite < 1
      && bas.hautBarre === 0 && bas.basBanniere <= bas.basBarre && bas.opacite === 0, JSON.stringify([haut, milieu, bas, retour]));
  }
  await bascule(libre, 900);
  await libre.getByRole('link', { name: 'MARCODY, haut de page' }).click();
  await libre.waitForFunction(() => window.scrollY === 0, null, { timeout: 5000 }).then(() => check('le logo ramène en haut, bannière comprise', true), () => check('le logo ramène en haut, bannière comprise', false));
  await libre.goto(url);
  await libre.waitForFunction(() => { const l = [...document.querySelectorAll('[data-banner] img')]; return l.length > 0 && l.every((i) => i.complete); }, null, { timeout: 5000 }).catch(() => undefined);
  check('bannière : neuf icônes chargées', (await libre.locator('[data-banner] img').evaluateAll((l) => l.filter((i) => i.complete && i.naturalWidth > 0).length)) === 9);
  const icone = libre.locator('.stack-icon').first();
  const nom = icone.locator('.stack-name');
  const avant = await nom.evaluate((e) => window.getComputedStyle(e).opacity);
  await icone.hover();
  await libre.waitForTimeout(300);
  const [cadre, bulle] = await Promise.all([icone.boundingBox(), nom.boundingBox()]);
  check('survol d’une icône : son nom au coin haut droit, entier', avant === '0' && (await nom.evaluate((e) => window.getComputedStyle(e).opacity)) === '1' && bulle.y >= 0 && bulle.y < cadre.y && bulle.x > cadre.x + cadre.width / 2);
  check('conclusion : trois offres prouvées et un contact', (await libre.locator('#contact').getByRole('button', { name: /^Voir la preuve : .+/ }).count()) === 3 && (await libre.locator('#contact').getByRole('link', { name: 'Me contacter sur LinkedIn' }).count()) === 1);
  // Palettes : le bouton rond ouvre le choix, le clic l'applique, le rechargement le garde.
  const fond = () => libre.evaluate(() => window.getComputedStyle(document.documentElement).backgroundColor);
  const rond = libre.getByRole('button', { name: 'Choisir les couleurs du site' });
  const fondInitial = await fond();
  await rond.click();
  await libre.getByRole('button', { name: 'Claire' }).click();
  await libre.waitForTimeout(400);
  const fondClair = await fond();
  await libre.reload();
  check('palette choisie, appliquée et gardée', fondClair !== fondInitial && (await fond()) === fondClair);
  await rond.click();
  await libre.getByRole('button', { name: 'MARCODY', exact: true }).click();
  await libre.keyboard.press('Escape');
  check('Échap ferme les palettes et rend le focus', !(await libre.locator('#palettes').isVisible()) && (await rond.evaluate((e) => e === document.activeElement)) && (await fond()) === fondInitial);
  // Apparition : masqué sous l'écran, montré au premier passage, puis plus jamais rejoué.
  check('apparition : le titre est visible, les sections plus bas attendent', (await libre.locator('h1').evaluate((e) => window.getComputedStyle(e).opacity)) === '1' && (await masques(libre)) > 20);
  await libre.evaluate(async () => { for (let y = 0; y <= document.body.scrollHeight; y += 500) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => window.setTimeout(r, 60)); } });
  await libre.waitForTimeout(700);
  check('tout est affiché après défilement', (await masques(libre)) === 0);
  await libre.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await libre.waitForTimeout(150);
  check('apparition jouée une seule fois', (await masques(libre)) === 0 && (await libre.locator('[data-attente]').count()) === 0);
  await libre.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await libre.waitForTimeout(150);
  check('trait de lecture complet en bas de page', /scaleX\((1|0\.99\d*)\)/.test(await libre.locator('[data-progress]').getAttribute('style')));
  check('une icône par projet', (await libre.locator('#projets li [data-icon] svg').count()) === (await libre.locator('#projets li').count()));
  await libre.evaluate(() => document.getElementById('competences').scrollIntoView({ behavior: 'instant' }));
  await libre.waitForTimeout(300);
  check('section en cours signalée dans la navigation', (await libre.locator('nav a[aria-current]').innerText()) === 'Compétences');
  const suite = libre.getByRole('button', { name: /autres projets/ });
  const courts = await libre.locator('#projets ul > li').count();
  await suite.click();
  await libre.waitForTimeout(500);
  check('« Voir les autres projets » montre toute la liste', courts === 7 && (await libre.locator('#projets ul > li').count()) === 16, `${courts} puis 16`);
  await libre.getByRole('button', { name: 'Fondations' }).click();
  await libre.waitForTimeout(600);
  check('filtre animé : résultat exact', (await libre.locator('#projets ul > li').count()) === 3 && (await masques(libre)) === 0);
  await libre.close();
  const calme = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
  await calme.goto(url);
  check('mouvement réduit : rien de masqué ni d’animé', (await masques(calme)) === 0 && (await calme.evaluate(() => document.getAnimations().length)) === 0);
  check('mouvement réduit : les principes restent affichés, sans bouton pause', (await calme.locator('.orbit-label').count()) === 5 && !(await calme.locator('.orbit-pause').isVisible()) && (await tour(calme)).defauts === '');
  check('mouvement réduit : la bannière défile simplement avec la page', (await bascule(calme, 600)).basBanniere < 0);
  await calme.close();
  // Bouton Retour du navigateur : il ferme la fiche ou le document, sans quitter le site.
  const sansFiche = page.url();
  const carte = page.locator('#projets li button').first();
  await carte.click();
  await page.getByRole('dialog').waitFor();
  await page.goBack();
  await page.waitForTimeout(300);
  check('Retour ferme la fiche sans quitter le site', page.url() === sansFiche && (await page.getByRole('dialog').count()) === 0, page.url());
  if (!page.url().startsWith(url)) await page.goto(url);
  const entrees = await page.evaluate(() => window.history.length);
  await carte.click();
  await page.getByRole('button', { name: 'Fermer la fiche' }).click();
  await page.waitForTimeout(300);
  await carte.click();
  await page.getByRole('button', { name: 'Fermer la fiche' }).click();
  await page.waitForTimeout(300);
  check('fermer une fiche ne remplit pas l’historique', (await page.evaluate(() => window.history.length)) <= entrees + 1 && !page.url().includes('projet='));
  await page.goto(`${url}?projet=cypki`);
  await page.getByRole('button', { name: 'Fermer la fiche' }).click();
  await page.waitForTimeout(300);
  check('lien direct vers une fiche : la fermer reste sur le site', page.url().startsWith(url) && !page.url().includes('projet='));
  // Un fait non confirmé est masqué (RG-12) : aucune fiche n'affiche « À compléter ».
  const ids = await page.evaluate(async () => (await (await window.fetch('/data/catalog.v1.json')).json()).projects.map((p) => p.id));
  const incompletes = [];
  for (const id of ids) {
    await page.goto(`${url}?projet=${id}`);
    if (/À compléter/i.test(await page.getByRole('dialog').innerText())) incompletes.push(id);
  }
  check('aucune fiche n’affiche « À compléter »', ids.length > 0 && incompletes.length === 0, incompletes.join(', '));
  check('aucune erreur dans la console', errors.length === 0, errors.join(' | ').slice(0, 200));
} finally {
  await browser.close();
  await server.close();
}
const failed = results.filter((r) => !r).length;
console.log(`${results.length - failed}/${results.length} contrôles réussis`);
process.exit(failed ? 1 : 0);
