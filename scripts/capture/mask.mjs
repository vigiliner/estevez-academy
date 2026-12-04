// Personal-data masking for screenshots of PRODUCTION Odoo. Everything here runs INSIDE the
// browser page: the list of real names and emails is read there (with the same read-only session,
// through the write guard), kept only in the page's memory and never sent back to Node, written
// to disk or printed. What comes back are counts and positions, never a name.
//
// Barriers, in order (any failure stops the capture):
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

/** Loads the people list into the page (call once per page, after login). Returns only counts. */
export async function loadPeople(page) {
  return page.evaluate(
    async ({ neverMask }) => {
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

      const employees = await rpc('hr.employee', ['name', 'work_email']);
      const users = await rpc('res.users', ['name', 'login']);
      const names = new Set();
      const emails = new Set();
      for (const e of employees) {
        if (e.name) names.add(e.name.trim());
        if (e.work_email) emails.add(e.work_email.trim());
      }
      for (const u of users) {
        if (u.name) names.add(u.name.trim());
        if (u.login?.includes('@')) emails.add(u.login.trim());
      }
      const skip = new Set(neverMask);
      // Company names are not people: their words ("Rastreo", "Satelital", "Kuali"…) are never
      // masked, even when a system user carries the same name.
      for (const company of await rpc('res.company', ['name'])) {
        for (const word of (company.name ?? '').split(/[\s,.&]+/)) if (word) skip.add(plain(word));
      }
      for (const name of [...names]) {
        const words = name.split(/[\s,.&]+/).filter(Boolean);
        if (words.length && words.every((w) => skip.has(plain(w)))) names.delete(name);
      }
      const tokens = new Set();
      // Whose name each loose word comes from, and in which position: a lone "Ramírez" is then
      // replaced by the matching word of that same person's fictitious name.
      const owner = new Map();
      for (const name of names) {
        name.split(/[\s,.]+/).forEach((word, index) => {
          if (word.length >= 4 && !skip.has(plain(word))) {
            tokens.add(word);
            if (!owner.has(plain(word))) owner.set(plain(word), [name, index]);
          }
        });
      }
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
    },
    { neverMask: NEVER_MASK },
  );
}

/**
 * Masks the current page. `options.money` also blanks amounts with `$`. Returns
 * `{ replaced, images, unmaskable }` (counts only).
 */
export async function maskPage(page, options = {}) {
  return page.evaluate(
    ({ fakePeople, fakeFirst, fakeValues, fieldFakes, textFakes, money }) => {
      const store = window.__academyMask;
      if (!store) throw new Error('Falta cargar la lista de personas (loadPeople).');
      const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const wordRe = (alts) => new RegExp(`(?<![\\p{L}\\p{N}])(${alts})(?![\\p{L}\\p{N}])`, 'giu');

      const fullByName = new Map();
      const firstByWord = new Map();
      const fakeFull = (real) => {
        const key = store.plain(real);
        if (!fullByName.has(key))
          fullByName.set(key, fakePeople[fullByName.size % fakePeople.length]);
        return fullByName.get(key);
      };
      const fakeWord = (real) => {
        const key = store.plain(real);
        const owner = store.owner.get(key);
        if (owner) {
          const parts = fakeFull(owner[0]).split(' ');
          return parts[owner[1] % parts.length];
        }
        if (!firstByWord.has(key))
          firstByWord.set(key, fakeFirst[firstByWord.size % fakeFirst.length]);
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
      const fuzzy = (word) =>
        [...store.plain(word).trim()]
          .map((ch) => (/\s/.test(ch) ? '\\s+' : (LOOSE[ch] ?? esc(ch))))
          .join('')
          .replace(/(\\s\+)+/g, '\\s+');
      const alternation = (list) => [...new Set(list.map(fuzzy))].join('|');
      // One pass for full names AND loose name words (full names first, so they win), so text
      // that was already replaced with a fake is never processed again.
      const peopleAlt = [alternation(store.names), alternation(store.tokens)]
        .filter(Boolean)
        .join('|');
      const peopleRe = peopleAlt ? wordRe(peopleAlt) : null;
      const squash = (s) => store.plain(s).replace(/\s+/g, ' ').trim();
      const fullNames = new Set(store.names.map(squash));
      const patterns = [
        [/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, () => fakeValues.emailExample],
        [/\b[A-Z][AEIOUX][A-Z]{2}\d{6}[HM][A-Z]{5}[A-Z0-9]\d\b/g, () => fakeValues.curp],
        [/\b[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}\b/g, () => fakeValues.rfc],
        [/\b\d{18}\b/g, () => fakeValues.clabe],
        [/\b\d{11}\b/g, () => fakeValues.nss],
        [/\b[A-Z]{2}\s?\d{6}\b/g, () => fakeValues.imssFolio],
        [/\b\d{7,9}\b/g, () => fakeValues.employeeNumber],
        [/(\+?52[\s-]?)?\(?\b\d{2,3}\)?[\s-]?\d{3,4}[\s-]?\d{4}\b/g, () => fakeValues.phone],
      ];
      if (money) patterns.push([/\$\s?[\d,]+(\.\d+)?/g, () => fakeValues.money]);

      let replaced = 0;
      const clean = (text) => {
        let out = text;
        if (peopleRe) {
          out = out.replace(peopleRe, (m) => {
            replaced++;
            return fullNames.has(squash(m)) ? fakeFull(m) : fakeWord(m);
          });
        }
        for (const [re, fake] of patterns) out = out.replace(re, () => (replaced++, fake()));
        return out;
      };

      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const next = clean(node.nodeValue);
        if (next !== node.nodeValue) node.nodeValue = next;
      }
      const ATTRS = [
        'title',
        'alt',
        'placeholder',
        'aria-label',
        'data-tooltip',
        'data-tooltip-info',
      ];
      for (const el of document.body.querySelectorAll('*')) {
        for (const attr of ATTRS) {
          const value = el.getAttribute(attr);
          if (value) {
            const next = clean(value);
            if (next !== value) el.setAttribute(attr, next);
          }
        }
        if ((el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && el.value) {
          const next = clean(el.value);
          if (next !== el.value) el.value = next;
        }
      }

      // Personal fields by name (addresses, emergency contacts, licenses…): always fictitious.
      for (const [name, fake] of Object.entries(fieldFakes)) {
        for (const widget of document.querySelectorAll(
          `.o_field_widget[name="${name}"], .o_field_cell[name="${name}"], td.o_data_cell[name="${name}"]`,
        )) {
          const controls = widget.querySelectorAll('input:not([type=checkbox]), textarea');
          if (controls.length) {
            for (const control of controls) if (control.value) control.value = fake;
          } else {
            const nodes = [];
            const tw = document.createTreeWalker(widget, NodeFilter.SHOW_TEXT);
            for (let n = tw.nextNode(); n; n = tw.nextNode()) if (n.nodeValue.trim()) nodes.push(n);
            nodes.forEach((n, i) => (n.nodeValue = i === 0 ? fake : ''));
          }
          for (const el of [widget, ...widget.querySelectorAll('[title]')])
            if (el.getAttribute('title')) el.setAttribute('title', fake);
          replaced++;
        }
      }

      // Name fields of the employee form, consistent with the (already fictitious) full name above.
      const title = document.querySelector('.o_field_widget[name="display_name"]');
      const fullName = (title?.querySelector('input')?.value ?? title?.textContent ?? '').trim();
      const parts = fullName.split(/\s+/).filter(Boolean);
      if (parts.length >= 3) {
        const split = {
          names: parts.slice(0, -2).join(' '),
          last_name: parts.at(-2),
          mother_last_name: parts.at(-1),
        };
        for (const [name, value] of Object.entries(split)) {
          const input = document.querySelector(`.o_field_widget[name="${name}"] input`);
          if (input) input.value = value;
        }
      }

      // Free texts that tell what happened to a person (acta excerpts…): fictitious text.
      for (const [selector, fake] of Object.entries(textFakes)) {
        for (const el of document.querySelectorAll(selector)) {
          el.textContent = fake;
          replaced++;
        }
      }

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
      for (const av of document.querySelectorAll(
        '.o_req_av, .o_tof_kind_avatar, .o_avatar_initials, [class*="initials"]',
      )) {
        if (av.classList.contains('o_req_av_blue')) continue; // the "RH" badge, not a person
        const chip = av.closest('.o_req_chip');
        const holder = chip ?? av.parentElement;
        const source = chip
          ? [...chip.childNodes]
              .filter((n) => n !== av)
              .map((n) => n.textContent)
              .join(' ')
          : (holder?.querySelector('b, .o_tof_kind_name, strong')?.textContent ?? '');
        av.textContent = initialsOf(source) || 'AL';
        replaced++;
      }

      // Photos and avatars of people → neutral silhouette.
      const silhouette =
        'data:image/svg+xml;utf8,' +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#cbd5e1"/><circle cx="32" cy="25" r="11" fill="#f8fafc"/><path d="M12 58c2-12 10-18 20-18s18 6 20 18z" fill="#f8fafc"/></svg>',
        );
      const PERSON_IMAGE =
        /\/web\/image\/(hr\.employee|hr\.employee\.public|res\.partner|res\.users|hr\.candidate|hr\.applicant)|avatar|image_1920|image_128|image_256|image_512|image_1024/;
      let images = 0;
      for (const img of document.querySelectorAll('img')) {
        if (PERSON_IMAGE.test(img.currentSrc || img.src)) {
          img.removeAttribute('srcset');
          img.src = silhouette;
          images++;
        }
      }
      for (const el of document.querySelectorAll('[style*="background-image"]')) {
        if (PERSON_IMAGE.test(el.style.backgroundImage)) {
          el.style.backgroundImage = `url("${silhouette}")`;
          images++;
        }
      }

      // Embedded documents (PDF viewers, iframes) cannot be masked.
      const unmaskable = [...document.querySelectorAll('iframe, embed, object')].filter((el) => {
        const box = el.getBoundingClientRect();
        return box.width > 0 && box.height > 0;
      }).length;

      return { replaced, images, unmaskable };
    },
    {
      fakePeople: FAKE_PEOPLE,
      fakeFirst: FAKE_FIRST_NAMES,
      fakeValues: { ...FAKE_VALUES, email: undefined, emailExample: FAKE_VALUES.email(0) },
      fieldFakes: FIELD_FAKES,
      textFakes: TEXT_FAKES,
      money: !!options.money,
    },
  );
}

/**
 * Final check: searches the visible text and attributes (without accents, lowercase) for any real
 * name, name word, email or ID pattern left. Returns `{ hits, where }` — `where` lists CSS-ish
 * locations of the hits, never the words.
 */
export async function verifyPage(page) {
  // Words of the fictitious people are the ones we put on purpose: never count them as a leak.
  const fakeWords = [...new Set(FAKE_PEOPLE.flatMap((name) => name.split(' ')))];
  return page.evaluate((fakeWords) => {
    const store = window.__academyMask;
    const plain = store.plain;
    const ours = new Set(fakeWords.map(plain));
    const describe = (el) =>
      el
        ? `${el.tagName.toLowerCase()}${el.getAttribute('name') ? `[name=${el.getAttribute('name')}]` : ''}${
            el.className && typeof el.className === 'string'
              ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
              : ''
          }`
        : '?';
    const texts = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      if (!el || el.closest('script, style, template')) continue;
      texts.push([plain(node.nodeValue), el]);
    }
    for (const el of document.body.querySelectorAll('*')) {
      for (const attr of ['title', 'alt', 'placeholder', 'aria-label', 'data-tooltip']) {
        const v = el.getAttribute(attr);
        if (v) texts.push([plain(v), el]);
      }
      if ((el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && el.value) {
        texts.push([plain(el.value), el]);
      }
    }
    const nameWords = store.names.map(plain);
    const looseWords = store.tokens.map(plain).filter((w) => !ours.has(w));
    const words = [...nameWords, ...looseWords];
    const emails = store.emails.map(plain);
    const isWordAt = (text, word, at) =>
      !/[\p{L}\p{N}]/u.test(text[at - 1] ?? '') &&
      !/[\p{L}\p{N}]/u.test(text[at + word.length] ?? '');
    const nameCount = store.names.length;
    const where = [];
    for (const [text, el] of texts) {
      // The kind of hit only (never the word), so a discarded capture can be diagnosed safely.
      const wordIndex = words.findIndex((w) => {
        let at = text.indexOf(w);
        while (at !== -1) {
          if (isWordAt(text, w, at)) return true;
          at = text.indexOf(w, at + 1);
        }
        return false;
      });
      const kind =
        wordIndex !== -1
          ? wordIndex < nameCount
            ? 'nombre completo'
            : `palabra de nombre (${words[wordIndex].length} letras)`
          : emails.some((e) => text.includes(e))
            ? 'correo'
            : // the fictitious CURP of fake-data.mjs has a valid shape: it is ours, not a leak
              /\b(?!xexx010101hnexxxa4\b)[a-z][aeioux][a-z]{2}\d{6}[hm][a-z]{5}[a-z0-9]\d\b/.test(
                  text,
                )
              ? 'CURP'
              : /\b(?!0{11}\b)\d{11}\b|\b(?!0{18}\b)\d{18}\b|\b(?!000)\d{7,9}\b/.test(text) ||
                  /\b(?!xb\s?000000)[a-z]{2}\s?\d{6}\b/.test(text)
                ? 'número de 11 o 18 dígitos'
                : null;
      if (kind) where.push(`${describe(el)} (${kind})`);
    }
    return { hits: where.length, where: [...new Set(where)].slice(0, 20) };
  }, fakeWords);
}
