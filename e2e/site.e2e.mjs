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
  // Cartographie : un clic sur le projet révèle ses documents, ou la raison de leur absence.
  await page.locator('#documents').getByRole('button', { name: /^cypki/ }).click();
  // cypki : dépôt privé (raison confirmée), donc pas de document publié.
  check('projet sans document : raison claire affichée', (await page.locator('#documents').getByText('Le dépôt de ce projet est privé').count()) === 1);
  await page.locator('#documents').getByRole('button', { name: /^theportfolio/ }).click();
  const visualiser = page.getByRole('button', { name: 'Visualiser : Cahier des charges' });
  await visualiser.scrollIntoViewIfNeeded();
  await visualiser.click();
  await page.getByRole('dialog', { name: 'Cahier des charges' }).getByRole('heading', { name: 'Objectif' }).waitFor({ timeout: 20000 });
  check('document Markdown lu dans la page', page.url().includes('doc=cdc'));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  check('Échap ferme le document et rend le focus', (await page.getByRole('dialog').count()) === 0 && (await visualiser.evaluate((e) => e === document.activeElement)));
  // Mouvement : tout finit par s'afficher, l'en-tête suit la lecture, et rien ne bouge en mouvement réduit.
  const masques = (p) => p.evaluate(() => [...document.querySelectorAll('#projets li, #pipeline span')].filter((e) => window.getComputedStyle(e).opacity === '0').length);
  const libre = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await libre.goto(url);
  const attente = await masques(libre);
  await libre.evaluate(async () => { for (let y = 0; y <= document.body.scrollHeight; y += 500) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => window.setTimeout(r, 60)); } });
  await libre.waitForTimeout(700);
  check('les projets apparaissent au défilement', attente > 0 && (await masques(libre)) === 0, `${attente} en attente au départ`);
  check('trait de lecture complet en bas de page', /scaleX\((1|0\.99\d*)\)/.test(await libre.locator('[data-progress]').getAttribute('style')));
  check('une icône par projet', (await libre.locator('#projets li [data-icon] svg').count()) === (await libre.locator('#projets li').count()));
  await libre.evaluate(() => document.getElementById('competences').scrollIntoView({ behavior: 'instant' }));
  await libre.waitForTimeout(300);
  check('section en cours signalée dans la navigation', (await libre.locator('nav a[aria-current]').innerText()) === 'Compétences');
  await libre.getByRole('button', { name: 'Fondations' }).click();
  await libre.waitForTimeout(600);
  check('filtre animé : résultat exact', (await libre.locator('#projets ul > li').count()) === 3 && (await masques(libre)) === 0);
  await libre.close();
  const calme = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
  await calme.goto(url);
  check('mouvement réduit : rien de masqué ni d’animé', (await masques(calme)) === 0 && (await calme.evaluate(() => document.getAnimations().length)) === 0);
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
