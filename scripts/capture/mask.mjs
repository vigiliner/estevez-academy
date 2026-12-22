// Personal-data masking for screenshots of PRODUCTION Odoo. Everything here runs INSIDE the
// browser page: the list of real names and emails is read there (with the same read-only session,
// through the write guard), kept only in the page's memory and never sent back to Node, written
// to disk or printed. What comes back are counts and positions, never a name.
//
// The same barriers serve Vigiliner (./vigiliner/collect.mjs loads its own list into the page).
//
// Barriers, in order (any failure stops the capture):
//  0. Identifiers that are not people (only when the list brings them: Vigiliner's companies,
//     plates, unit numbers, IMEI, ICCID…) → a fictitious one of the same kind.
//     Also addresses and coordinates, by their shape, when the list brings `places`.
//  1. Real full names → fictitious full names, the same fake for the same person in a screenshot.
//  2. Loose name words (a first name or surname alone) → fictitious first names.
//  3. Patterns: emails, RFC, CURP, NSS, CLABE, phones (and money when asked).
//  4. Photos and avatars → a neutral silhouette.
//  5. Verification: the visible text and attributes are searched again, without accents and in
//     lowercase, for any real name, name word or pattern. One hit and the capture is discarded.
import {
  FAKE_FIRST_NAMES,
  FAKE_PEOPLE,
  FAKE_VALUES,
  FIELD_FAKES,
  NEVER_MASK,
  TEXT_FAKES,
} from './fake-data.mjs';

/**
 * Static interface text of Odoo screens: field labels, section titles, list column headers, tabs
 * and the top menu. Names of people never live there, so it is neither masked nor verified.
 */
const INTERFACE_TEXT =
  '.o_form_label, .o_horizontal_separator, thead th, .o_notebook_headers .nav-link, .o_menu_sections, .o_menu_brand, ' +
  // Dashboards: section titles, card labels and the stage names of the funnel.
  '.o_exec h1, .o_exec h2, .o_exec h3, .o_exec_tile_label, .o_exec_stat_label, .o_recl_funnel_label, .o_kanban_header_title, .o_column_title';

/**
 * Reads the people list inside the page and keeps it in the page's memory. Runs in the browser, so
 * it can only use its argument and its own helpers.
 */
async function collectPeople({ neverMask }) {
  const rpc = async (model, fields) => {
    const res = await fetch(`/web/dataset/call_kw/${model}/search_read`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model,
          method: 'search_read',
          args: [[]],
          kwargs: { fields, context: { active_test: false } },
        },
      }),
    });
    const json = await res.json();
    if (json.error) throw new Error(`No se pudo leer ${model}`);
    return json.result;
  };
  const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const names = new Set();
  const candidateNames = new Set();
  const emails = new Set();
  const tokens = new Set();
  const skip = new Set(neverMask);
  // Whose name each loose word comes from, and in which position: a lone "Ramírez" is then
  // replaced by the matching word of that same person's fictitious name.
  const owner = new Map();

  const addEmployees = (employees) => {
    for (const e of employees) {
      if (e.name) names.add(e.name.trim());
      if (e.work_email) emails.add(e.work_email.trim());
    }
  };
  const addUsers = (users) => {
    for (const u of users) {
      if (u.name) names.add(u.name.trim());
      if (u.login?.includes('@')) emails.add(u.login.trim());
    }
  };
  const textOf = (value) => (typeof value === 'string' ? value.trim() : '');
  // Only real addresses (something@domain.tld): candidates sometimes carry junk like "." or "n/a".
  const isEmail = (text) => {
    const [user, domain, ...rest] = text.split('@');
    if (!user || !domain || rest.length || /\s/.test(text)) return false;
    return domain.slice(1, -1).includes('.');
  };
  const addCandidates = (rows) => {
    for (const row of rows) {
      // Full names only (two words or more): candidate records include junk like "Prueba",
      // "Dias" or "Para" that would rename the interface. Their loose words are not masked
      // on their own (that is done for employees and users, who appear by first name).
      const name = textOf(row.partner_name);
      if (name.split(/\s+/).filter((w) => w.length > 1).length >= 2) candidateNames.add(name);
      const email = textOf(row.email_from);
      if (isEmail(email)) emails.add(email);
    }
  };
  // Company names are not people: their words ("Rastreo", "Satelital", "Kuali"…) are never
  // masked, even when a system user carries the same name.
  const skipCompanies = (companies) => {
    for (const company of companies) {
      for (const word of (company.name ?? '').split(/[\s,.&]+/)) if (word) skip.add(plain(word));
    }
    for (const name of names) {
      const words = name.split(/[\s,.&]+/).filter(Boolean);
      if (words.length && words.every((w) => skip.has(plain(w)))) names.delete(name);
    }
  };
  const addLooseWord = (name, word, index) => {
    if (word.length < 4 || skip.has(plain(word))) return;
    tokens.add(word);
    if (!owner.has(plain(word))) owner.set(plain(word), [name, index]);
  };
  const addLooseWords = () => {
    for (const name of names) {
      name.split(/[\s,.]+/).forEach((word, index) => addLooseWord(name, word, index));
    }
  };
  const addCandidateNames = () => {
    for (const name of candidateNames) names.add(name);
  };

  addEmployees(await rpc('hr.employee', ['name', 'work_email']));
  addUsers(await rpc('res.users', ['name', 'login']));
  // Recruitment: candidates and applicants are people too (most never became employees).
  // A user without Recruitment cannot read them; then there is nothing of theirs on screen.
  const candidateFields = ['partner_name', 'email_from'];
  addCandidates(await rpc('hr.candidate', candidateFields).catch(() => []));
  addCandidates(await rpc('hr.applicant', candidateFields).catch(() => []));
  skipCompanies(await rpc('res.company', ['name']));
  addLooseWords();
  addCandidateNames();

  // Kept only here, in the page's memory.
  const store = {
    names: [...names].filter((n) => !skip.has(plain(n))).sort((a, b) => b.length - a.length),
    tokens: [...tokens].sort((a, b) => b.length - a.length),
    emails: [...emails],
    owner,
    plain,
  };
  Object.defineProperty(window, '__academyMask', { value: store, configurable: true });
  return {
    people: store.names.length,
    words: store.tokens.length,
    emails: store.emails.length,
  };
}

/** Loads the people list into the page (call once per page, after login). Returns only counts. */
export async function loadPeople(page) {
  return page.evaluate(collectPeople, { neverMask: NEVER_MASK });
}

/**
 * The masking itself. Runs in the browser in one go (the page cannot repaint halfway), so it can
 * only use its argument and its own helpers: one per barrier, called in order at the end.
 */
function maskInPage({
  fakePeople,
  fakeFirst,
  fakeValues,
  fieldFakes,
  extraFields,
  textFakes,
  money,
  blank,
  interfaceText,
  extraImages,
}) {
  const loadedStore = () => {
    if (!window.__academyMask) throw new Error('Falta cargar la lista de personas (loadPeople).');
    return window.__academyMask;
  };
  const store = loadedStore();
  const count = { replaced: 0, images: 0 };
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
  const wordRe = (alts) =>
    new RegExp(String.raw`(?<![\p{L}\p{N}])(${alts})(?![\p{L}\p{N}])`, 'giu');

  const squash = (s) => store.plain(s).replace(/\s+/g, ' ').trim();
  const fullNames = new Set(store.names.map(squash));
  // An invented name that a real person also has is not used: it would leave that person as is.
  // The others stay whole when they are already on screen.
  const invented = fakePeople.filter((name) => !fullNames.has(squash(name)));
  const inventedNames = new Set(invented.map(squash));
  const fullByName = new Map();
  const firstByWord = new Map();
  const fakeFull = (real) => {
    const key = store.plain(real);
    if (!fullByName.has(key)) fullByName.set(key, invented[fullByName.size % invented.length]);
    return fullByName.get(key);
  };
  const fakeWord = (real) => {
    const key = store.plain(real);
    const owner = store.owner.get(key);
    if (owner) {
      const parts = fakeFull(owner[0]).split(' ');
      return parts[owner[1] % parts.length];
    }
    if (!firstByWord.has(key)) firstByWord.set(key, fakeFirst[firstByWord.size % fakeFirst.length]);
    return firstByWord.get(key);
  };

  // Accent-, case- and spacing-insensitive, exactly like the final verification: "Pérez",
  // "PEREZ" and "Perez" are the same person, and so are "Ana  López" and "Ana López".
  const LOOSE = {
    a: '[aáàäâã]',
    e: '[eéèëê]',
    i: '[iíìïî]',
    o: '[oóòöôõ]',
    u: '[uúùüû]',
    n: '[nñ]',
    c: '[cç]',
  };
  const ANY_SPACE = String.raw`\s+`;
  const fuzzyChar = (ch) => (/\s/.test(ch) ? ANY_SPACE : (LOOSE[ch] ?? esc(ch)));
  const fuzzy = (word) =>
    [...store.plain(word).trim()]
      .map(fuzzyChar)
      .join('')
      .replace(/(\\s\+)+/g, ANY_SPACE);
  const alternation = (list) => [...new Set(list.map(fuzzy))].join('|');
  // One pass for full names AND loose name words (full names first, so they win), so text
  // that was already replaced with a fake is never processed again.
  const buildPeopleRe = () => {
    if (!store.names.length && !store.tokens.length) return null;
    const groups = [store.names, invented, store.tokens].map(alternation);
    return wordRe(groups.filter(Boolean).join('|'));
  };
  const peopleRe = buildPeopleRe();
  // Barrier 0: each identifier already comes with its fictitious twin, chosen inside the page.
  const ids = store.ids ?? [];
  const fakeById = new Map(ids.map(([real, fake]) => [squash(real), fake]));
  const longestFirst = ids.map(([real]) => real).sort((a, b) => b.length - a.length);
  const idRe = ids.length ? wordRe(alternation(longestFirst)) : null;
  const moneyPatterns = () => (money ? [[/\$\s?[\d,]+(\.\d+)?/g, () => fakeValues.money]] : []);
  const patterns = [
    [/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, () => fakeValues.emailExample],
    [/\b[A-Z][AEIOUX][A-Z]{2}\d{6}[HM][A-Z]{5}[A-Z0-9]\d\b/g, () => fakeValues.curp],
    [/\b[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}\b/g, () => fakeValues.rfc],
    [/\b\d{18}\b/g, () => fakeValues.clabe],
    [/\b\d{11}\b/g, () => fakeValues.nss],
    [/\b[A-Z]{2}\s?\d{6}\b/g, () => fakeValues.imssFolio],
    [/\b\d{7,9}\b/g, () => fakeValues.employeeNumber],
    [/(\+?52[\s-]?)?\(?\b\d{2,3}\)?[\s-]?\d{3,4}[\s-]?\d{4}\b/g, () => fakeValues.phone],
    ...moneyPatterns(),
  ];

  const replaceCounting = (text, re, fake) =>
    text.replace(re, (match) => {
      count.replaced++;
      return fake(match);
    });
  const fakePerson = (m) => {
    if (fullNames.has(squash(m))) return fakeFull(m);
    return inventedNames.has(squash(m)) ? m : fakeWord(m);
  };
  const fakeId = (m) => fakeById.get(squash(m)) ?? m;
  const cleanWords = (text) => {
    // Identifiers first: a company named after a family ("Transportes Pérez") goes whole.
    let out = idRe ? replaceCounting(text, idRe, fakeId) : text;
    out = peopleRe ? replaceCounting(out, peopleRe, fakePerson) : out;
    for (const [re, fake] of patterns) out = replaceCounting(out, re, fake);
    return out;
  };
  // Places (only when the list brings them): an address is replaced whole, and what is already
  // fictitious is not processed again by the other barriers.
  const places = store.places;
  /** Replaces every match, and cleans only the text between them. */
  const replaceApart = (text, re, fake, cleanRest) => {
    const found = text.match(re) ?? [];
    return text
      .split(re)
      .map((rest, i) => {
        if (i >= found.length) return cleanRest(rest);
        count.replaced++;
        return cleanRest(rest) + fake(found[i]);
      })
      .join('');
  };
  const cleanCodes = (text) =>
    places.codes.reduce(
      (cleanRest, [re, fake]) =>
        (part) =>
          replaceApart(part, re, () => fake, cleanRest),
      cleanWords,
    )(text);
  const cleanCoordinates = (text) =>
    replaceApart(text, places.coordinates, places.fakeCoordinate, cleanCodes);
  const cleanPiece = (piece) => {
    if (!places.isAddress(piece)) return cleanCoordinates(piece);
    count.replaced++;
    return places.fakeAddress(piece);
  };
  const clean = (text) =>
    places ? places.pieces(text).map(cleanPiece).join('') : cleanWords(text);

  const textNodesOf = (root) => {
    const nodes = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node);
    return nodes;
  };
  const maskTexts = () => {
    for (const node of textNodesOf(document.body)) {
      // Interface text (labels, section titles, column headers, tabs, menus) never holds a
      // person's name: junk records named "Candidato" or "Turno" must not rename the labels.
      if (node.parentElement?.closest(interfaceText)) continue;
      const next = clean(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
    }
  };

  const ATTRS = ['title', 'alt', 'placeholder', 'aria-label', 'data-tooltip', 'data-tooltip-info'];
  const maskAttribute = (el, attr) => {
    const value = el.getAttribute(attr);
    if (!value) return;
    const next = clean(value);
    if (next !== value) el.setAttribute(attr, next);
  };
  const isTextControl = (el) => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;
  const maskControl = (el) => {
    if (!isTextControl(el) || !el.value) return;
    const next = clean(el.value);
    if (next !== el.value) el.value = next;
  };
  const maskAttributesAndControls = () => {
    for (const el of document.body.querySelectorAll('*')) {
      for (const attr of ATTRS) maskAttribute(el, attr);
      maskControl(el);
    }
  };

  // Health and evaluation forms (medical history, driving test): every field inside `blank`
  // is left empty, so the screenshot shows the form, never a real person's answers.
  const blankControl = (control) => {
    if (control.type === 'checkbox' || control.type === 'radio') control.checked = false;
    else control.value = '';
  };
  const blankWidget = (widget) => {
    const controls = widget.querySelectorAll('input, textarea, select');
    controls.forEach(blankControl);
    if (!controls.length) for (const node of textNodesOf(widget)) node.nodeValue = '';
    count.replaced++;
  };
  const blankForms = () => {
    if (!blank) return;
    for (const area of document.querySelectorAll(blank)) {
      area.querySelectorAll('.o_field_widget').forEach(blankWidget);
    }
  };

  // Personal fields by name (addresses, emergency contacts, licenses…): always fictitious.
  // Per-capture extra fields (a list of values rotates row by row: "Auxiliar", "Chofer"…).
  const fakeFieldText = (widget, fake) => {
    const nodes = textNodesOf(widget).filter((node) => node.nodeValue.trim());
    nodes.forEach((node, i) => {
      node.nodeValue = i === 0 ? fake : '';
    });
  };
  const fakeField = (widget, fake) => {
    const controls = widget.querySelectorAll('input:not([type=checkbox]), textarea');
    for (const control of controls) if (control.value) control.value = fake;
    if (!controls.length) fakeFieldText(widget, fake);
    for (const el of [widget, ...widget.querySelectorAll('[title]')]) {
      if (el.getAttribute('title')) el.setAttribute('title', fake);
    }
    count.replaced++;
  };
  const maskFields = () => {
    for (const [name, value] of Object.entries({ ...fieldFakes, ...extraFields })) {
      const widgets = document.querySelectorAll(
        `.o_field_widget[name="${name}"], .o_field_cell[name="${name}"], td.o_data_cell[name="${name}"]`,
      );
      widgets.forEach((widget, row) =>
        fakeField(widget, Array.isArray(value) ? value[row % value.length] : value),
      );
    }
  };

  // Name fields of the employee form, consistent with the (already fictitious) full name above.
  const maskSplitName = () => {
    const title = document.querySelector('.o_field_widget[name="display_name"]');
    const fullName = (title?.querySelector('input')?.value ?? title?.textContent ?? '').trim();
    const parts = fullName.split(/\s+/).filter(Boolean);
    if (parts.length < 3) return;
    const split = {
      names: parts.slice(0, -2).join(' '),
      last_name: parts.at(-2),
      mother_last_name: parts.at(-1),
    };
    for (const [name, value] of Object.entries(split)) {
      const input = document.querySelector(`.o_field_widget[name="${name}"] input`);
      if (input) input.value = value;
    }
  };

  // Free texts that tell what happened to a person (acta excerpts…): fictitious text.
  const maskFreeTexts = () => {
    for (const [selector, fake] of Object.entries(textFakes)) {
      for (const el of document.querySelectorAll(selector)) {
        el.textContent = fake;
        count.replaced++;
      }
    }
  };

  // Initials circles of the Estevez dialogs ("JP" for the employee, "Jefe: …" chips): they come
  // from the real name, so they are recomputed from the fictitious name now next to them.
  const initialsOf = (s) =>
    s
      .replace(/^[^:]*:\s*/, '')
      .split(/\s+/)
      .filter((w) => /\p{L}/u.test(w))
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  const nameBeside = (av) => {
    const chip = av.closest('.o_req_chip');
    if (!chip) {
      return av.parentElement?.querySelector('b, .o_tof_kind_name, strong')?.textContent ?? '';
    }
    return [...chip.childNodes]
      .filter((n) => n !== av)
      .map((n) => n.textContent)
      .join(' ');
  };
  const maskInitials = () => {
    for (const av of document.querySelectorAll(
      '.o_req_av, .o_tof_kind_avatar, .o_avatar_initials, [class*="initials"]',
    )) {
      if (av.classList.contains('o_req_av_blue')) continue; // the "RH" badge, not a person
      av.textContent = initialsOf(nameBeside(av)) || 'AL';
      count.replaced++;
    }
  };

  // Vigiliner's circles (one or two letters) come from the real name too: they take the first
  // letter of the fictitious name beside them, or an "A" when they stand alone.
  const maskCircles = () => {
    if (!places) return;
    for (const el of document.querySelectorAll('[class*="rounded-full"]')) {
      if (!/^\p{Lu}{1,2}$/u.test(el.textContent.trim())) continue;
      if (el.closest('.gm-style')) continue; // the A and B of a route on the map
      const around = [1, 2, 3].reduce((box) => box.parentElement ?? box, el).textContent;
      const name = fakePeople.find((person) => around.includes(person));
      // Only the letter: the circle itself may be an element inside.
      const letter = textNodesOf(el).find((node) => node.nodeValue.trim());
      letter.nodeValue = name ? name[0] : 'A';
      count.replaced++;
    }
  };

  // Photos and avatars of people → neutral silhouette.
  const silhouette =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#cbd5e1"/><circle cx="32" cy="25" r="11" fill="#f8fafc"/><path d="M12 58c2-12 10-18 20-18s18 6 20 18z" fill="#f8fafc"/></svg>',
    );
  const PERSON_IMAGES = [
    /\/web\/image\/(hr\.employee|hr\.employee\.public|res\.partner|res\.users|hr\.candidate|hr\.applicant)/,
    /avatar|image_1920|image_128|image_256|image_512|image_1024/,
    // Attendance photos (check-in/out, failed attempts, registered faces) are faces too, and a
    // photo just taken by the camera arrives as a data: URL.
    /hr\.attendance|hr\.employee\.faces|check_in_photo|check_out_photo|[?&]field=photo|\/photo\b/,
    /data:image\/(jpeg|png|webp);base64/,
    ...extraImages.map((source) => new RegExp(source)),
  ];
  const isPersonImage = (url) => PERSON_IMAGES.some((re) => re.test(url));
  const maskImages = () => {
    for (const img of document.querySelectorAll('img')) {
      if (!isPersonImage(img.currentSrc || img.src)) continue;
      img.removeAttribute('srcset');
      img.src = silhouette;
      count.images++;
    }
    for (const el of document.querySelectorAll('[style*="background-image"]')) {
      if (!isPersonImage(el.style.backgroundImage)) continue;
      el.style.backgroundImage = `url("${silhouette}")`;
      count.images++;
    }
  };

  // Embedded documents (PDF viewers, iframes) cannot be masked. An iframe with no address and
  // nothing inside is not a document: Google Maps uses one to notice when the map is resized.
  const isEmptyFrame = (el) => {
    if (el.tagName !== 'IFRAME' || el.getAttribute('src') || el.getAttribute('srcdoc'))
      return false;
    const body = el.contentDocument?.body;
    return !!body && !body.children.length && !body.textContent.trim();
  };
  const countUnmaskable = () =>
    [...document.querySelectorAll('iframe, embed, object')].filter((el) => {
      if (isEmptyFrame(el)) return false;
      const box = el.getBoundingClientRect();
      return box.width > 0 && box.height > 0;
    }).length;

  maskTexts();
  maskAttributesAndControls();
  blankForms();
  maskFields();
  maskSplitName();
  maskFreeTexts();
  maskInitials();
  maskCircles();
  maskImages();
  return { ...count, unmaskable: countUnmaskable() };
}

/** The argument of `maskInPage` (exported for the tests, which run it in a simulated page). */
export function maskArguments(options = {}) {
  return {
    fakePeople: FAKE_PEOPLE,
    fakeFirst: FAKE_FIRST_NAMES,
    fakeValues: { ...FAKE_VALUES, email: undefined, emailExample: FAKE_VALUES.email(0) },
    fieldFakes: FIELD_FAKES,
    textFakes: { ...TEXT_FAKES, ...options.textFakes },
    money: !!options.money,
    blank: options.blank ?? null,
    extraFields: options.extraFields ?? {},
    interfaceText: options.interfaceText ?? INTERFACE_TEXT,
    extraImages: options.extraImages ?? [],
  };
}

/**
 * Masks the current page. `options.money` also blanks amounts with `$`. Other apps pass their own
 * `interfaceText` (CSS of labels and headers) and `extraImages` (regex sources of photo URLs).
 * Returns `{ replaced, images, unmaskable }` (counts only).
 */
export async function maskPage(page, options = {}) {
  return page.evaluate(maskInPage, maskArguments(options));
}

/** The final search for real data. Runs in the browser, like `maskInPage`. */
function findRealData({ fakeWords, ourTexts, interfaceText }) {
  const store = window.__academyMask;
  const plain = store.plain;
  const ours = new Set(fakeWords.map(plain));

  const classesOf = (el) => {
    if (!el.className || typeof el.className !== 'string') return '';
    return '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.');
  };
  const describe = (el) => {
    const tag = el.tagName.toLowerCase();
    const ownName = el.getAttribute('name');
    if (ownName) return `${tag}[name=${ownName}]${classesOf(el)}`;
    const named = el.closest('[name]');
    const inside = named ? ` en [name=${named.getAttribute('name')}]` : '';
    return `${tag}${classesOf(el)}${inside}`;
  };

  const texts = [];
  const collectTexts = () => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      if (!el || el.closest('script, style, template') || el.closest(interfaceText)) continue;
      texts.push([plain(node.nodeValue), el]);
    }
  };
  const isTextControl = (el) => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;
  const collectAttributes = () => {
    for (const el of document.body.querySelectorAll('*')) {
      for (const attr of ['title', 'alt', 'placeholder', 'aria-label', 'data-tooltip']) {
        const v = el.getAttribute(attr);
        if (v) texts.push([plain(v), el]);
      }
      if (isTextControl(el) && el.value) texts.push([plain(el.value), el]);
    }
  };

  const isLetter = (ch) => /[\p{L}\p{N}]/u.test(ch ?? '');
  const isWordIn = (text, word) => {
    let at = text.indexOf(word);
    while (at !== -1) {
      if (!isLetter(text[at - 1]) && !isLetter(text[at + word.length])) return true;
      at = text.indexOf(word, at + 1);
    }
    return false;
  };
  // A real name or word that is part of OUR text (a candidate captured as "Candidato", a
  // two-word name inside a fictitious full name) is not a leak: the masking already replaced
  // the real occurrences, and what remains on screen is our own text.
  const ourText = ` ${ourTexts.map(plain).join(' | ')} `;
  const inOurText = (word) => isWordIn(ourText, word);
  const nameWords = store.names
    .map((n) => plain(n).replace(/\s+/g, ' ').trim())
    .filter((n) => !inOurText(n));
  const looseWords = store.tokens.map(plain).filter((w) => !ours.has(w) && !inOurText(w));
  const emails = store.emails.map(plain);
  const squash = (s) => plain(s).replace(/\s+/g, ' ').trim();
  const idWords = (store.ids ?? []).map(([real]) => squash(real)).filter((w) => !inOurText(w));

  // The fictitious CURP of fake-data.mjs has a valid shape: it is ours, not a leak.
  const CURP = /\b(?!xexx010101hnexxxa4\b)[a-z][aeioux][a-z]{2}\d{6}[hm][a-z]{5}[a-z0-9]\d\b/;
  const ID_NUMBERS = [
    /\b(?!0{11}\b)\d{11}\b|\b(?!0{18}\b)\d{18}\b|\b(?!000)\d{7,9}\b/,
    /\b(?!xb\s?000000)[a-z]{2}\s?\d{6}\b/,
  ];
  const hasRealCode = (text) =>
    !!store.places &&
    store.places.codes.some(([re, fake]) => (text.match(re) ?? []).some((code) => code !== fake));
  const hasRealPlace = (text) => {
    if (!store.places) return false;
    const { pieces, isAddress, isOurs, coordinates } = store.places;
    return pieces(text).some(
      (piece) =>
        (isAddress(piece) && !isOurs(piece)) ||
        (piece.match(coordinates) ?? []).some((value) => !isOurs(value)),
    );
  };
  // Our own addresses are left out of the search: they use common words ("Centro") that may also
  // be the real name of a geofence.
  const withoutOurPlaces = (text) => {
    if (!store.places) return text;
    const { pieces, isAddress, isOurs } = store.places;
    return pieces(text)
      .filter((piece) => !(isAddress(piece) && isOurs(piece)))
      .join('');
  };
  // The kind of hit only (never the word), so a discarded capture can be diagnosed safely.
  const kindOf = (text) => {
    if (idWords.some((w) => isWordIn(text, w))) return 'identificador (empresa, placa, IMEI…)';
    if (hasRealCode(text)) return 'correo o código interno';
    if (hasRealPlace(text)) return 'dirección o coordenada';
    if (nameWords.some((w) => isWordIn(text, w))) return 'nombre completo';
    const loose = looseWords.find((w) => isWordIn(text, w));
    if (loose !== undefined) return `palabra de nombre (${loose.length} letras)`;
    if (emails.some((e) => text.includes(e))) return 'correo';
    if (CURP.test(text)) return 'CURP';
    return ID_NUMBERS.some((re) => re.test(text)) ? 'número de 11 o 18 dígitos' : null;
  };
  const findHits = () =>
    texts.flatMap(([text, el]) => {
      const kind = kindOf(withoutOurPlaces(text));
      return kind ? [`${describe(el)} (${kind})`] : [];
    });

  collectTexts();
  collectAttributes();
  const where = findHits();
  return { hits: where.length, where: [...new Set(where)].slice(0, 20) };
}

/**
 * Final check: searches the visible text and attributes (without accents, lowercase) for any real
 * name, name word, email or ID pattern left. Returns `{ hits, where }` — `where` lists CSS-ish
 * locations of the hits, never the words.
 */
export async function verifyPage(page, options = {}) {
  return page.evaluate(findRealData, verifyArguments(options));
}

/** The argument of `findRealData` (exported for the tests). */
export function verifyArguments(options = {}) {
  // Words of the fictitious people are the ones we put on purpose: never count them as a leak.
  const fakeWords = [...new Set(FAKE_PEOPLE.flatMap((name) => name.split(' ')))];
  // Every text we put on screen on purpose (fictitious names, fields, acta excerpts, emails…).
  const ourTexts = [
    ...FAKE_PEOPLE,
    ...Object.values(FIELD_FAKES),
    ...Object.values(TEXT_FAKES),
    ...Object.values(options.textFakes ?? {}),
    ...Object.values(FAKE_VALUES).filter((v) => typeof v === 'string'),
    FAKE_VALUES.email(0),
  ];
  return { fakeWords, ourTexts, interfaceText: options.interfaceText ?? INTERFACE_TEXT };
}

/** Exported only so the tests can run them in a simulated page, exactly as Playwright does. */
export { collectPeople, findRealData, maskInPage };
