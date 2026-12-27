// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* 7.0.0: every text there is, gathered from the files themselves: the strings of the code (screens, sheets, toasts, pads, reports, the document, the video, the
   messages, the customer's page, Training, the greetings, aria labels), the two pages, what CSS writes (content: "..."), the notices of the Android side. Read by
   test/words171.test.js, so a wrong word in any of them fails there, and by a person:
     node tools/dev/texts.cjs                    every text with its file and line
     node tools/dev/texts.cjs build.js doc.js    of these files only
     node tools/dev/texts.cjs -g 'mumty|chajja'  the texts with these words (keys and class names are left out)
     node tools/dev/texts.cjs -all               with what is not a text: keys, selectors, paths */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), WWW = path.join(ROOT, 'www'), JAVA = path.join(ROOT, 'android', 'app', 'src');

/* The strings of a file of JavaScript, each with its line: '..', "..", and `..` with {} in the place of what is worked out (a text inside of that is a text of its
   own). A reader of its own instead of a pattern: a quote inside a regular expression or a comment must not turn code into text and text into code. */
function strings(s) {
  const out = [], n = s.length; let i = 0, line = 1, prev = '';
  const BEFORE = /(^|[=(,:;!&|?{}[+\-*%~^<>]|\b(return|typeof|case|in|of|delete|void|throw|new|else|do))$/;
  const esc = (c, k) => {                                                 // one escape, from the sign after the backslash: [the letters, how many signs]
    if (c === 'n') return ['\n', 1]; if (c === 't') return ['\t', 1]; if (c === '\n') { line++; return ['', 1]; }
    if (c === 'x') return [String.fromCharCode(parseInt(s.substr(k + 1, 2), 16)), 3];
    if (c === 'u') { if (s[k + 1] === '{') { const e = s.indexOf('}', k); return [String.fromCodePoint(parseInt(s.slice(k + 2, e), 16)), e - k + 1]; } return [String.fromCharCode(parseInt(s.substr(k + 1, 4), 16)), 5]; }
    return [c, 1];
  };
  function template() {                                                   // after the opening `
    const at = line; let t = '';
    while (i < n && s[i] !== '`') {
      if (s[i] === '\\') { const [c, k] = esc(s[i + 1], i + 1); t += c; i += 1 + k; continue; }
      if (s[i] === '$' && s[i + 1] === '{') { i += 2; t += '{}'; code('}'); continue; }
      if (s[i] === '\n') line++;
      t += s[i++];
    }
    i++; out.push({ line: at, t }); prev = 'x';
  }
  function code(end) {
    let deep = 0;
    while (i < n) {
      const c = s[i];
      if (c === '\n') { line++; i++; continue; }
      if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
      if (c === '/' && s[i + 1] === '/') { while (i < n && s[i] !== '\n') i++; continue; }
      if (c === '/' && s[i + 1] === '*') { const e = s.indexOf('*/', i + 2), z = e < 0 ? n : e + 2; for (; i < z; i++) if (s[i] === '\n') line++; continue; }
      if (c === '/' && BEFORE.test(prev)) {                               // a regular expression
        let set = false; i++;
        while (i < n && s[i] !== '\n' && (set || s[i] !== '/')) { if (s[i] === '\\') i++; else if (s[i] === '[') set = true; else if (s[i] === ']') set = false; i++; }
        i++; while (/[a-z]/.test(s[i] || '')) i++; prev = 'x'; continue;
      }
      if (c === '"' || c === "'") {
        const at = line; let t = ''; i++;
        while (i < n && s[i] !== c && s[i] !== '\n') { if (s[i] === '\\') { const [x, k] = esc(s[i + 1], i + 1); t += x; i += 1 + k; } else t += s[i++]; }
        i++; out.push({ line: at, t }); prev = 'x'; continue;
      }
      if (c === '`') { i++; template(); continue; }
      if (end && c === end && !deep) { i++; return; }
      if (c === '{') deep++; else if (c === '}') deep--;
      if (/[A-Za-z0-9_$]/.test(c)) { let w = ''; while (i < n && /[A-Za-z0-9_$]/.test(s[i])) w += s[i++]; prev = w; continue; }
      prev = c; i++;
    }
  }
  code('');
  return out;
}

/* What a person reads of a string that carries HTML: the texts between the tags and the attributes that are read out (a tag may begin in one string and end in the next) */
const READ = /\b(?:aria-label|aria-description|title|placeholder|alt|content|data-tip)=(?:"([^"]*)"?|'([^']*)'?)/g;
function spoken(t) {
  const out = []; if (!/[<>]/.test(t)) { let m; READ.lastIndex = 0; if (/^[^"']*=\s*["']/.test(t.trim()) || /="/.test(t)) { while ((m = READ.exec(t))) out.push(m[1] || m[2] || ''); return out; } return [t]; }
  let s = t.replace(/<style[\s\S]*?<\/style>/g, ' '); let m; READ.lastIndex = 0;
  while ((m = READ.exec(s))) if (!/^\s*$/.test(m[1] || m[2] || '') && !/^(width|text\/html|noindex|telephone|#)/.test(m[1] || m[2])) out.push(m[1] || m[2]);
  const first = s.indexOf('>'), open = s.indexOf('<');
  if (first >= 0 && (open < 0 || first < open) && (/["'\/{}]\s*>/.test(s.slice(0, first + 1)) || /^[^<]*=/.test(s.slice(0, first)))) s = s.slice(first + 1);   // the end of a tag that began before
  s = s.replace(/<[^<>]*>/g, '\u0001').replace(/<[a-zA-Z\/!][^<>]*$/, '');                                                              // whole tags; one that goes on after
  for (const x of s.split('\u0001')) out.push(x);
  return out;
}
/* Is it a text at all? Not a key, a selector, a path, a font, a colour, a line of the log; not a list of classes: words in small letters that all have a rule in the styles */
const CLASS = new Set(fs.readdirSync(path.join(WWW, 'css')).map((f) => fs.readFileSync(path.join(WWW, 'css', f), 'utf8').match(/\.[a-zA-Z][\w-]*/g) || []).reduce((a, b) => a.concat(b), []).map((c) => c.slice(1)));
const isText = (t) => {
  const s = t.replace(/&nbsp;|\u00a0/g, ' ').replace(/&[a-z]+;/g, ' ').trim();
  if (!/[A-Za-z]{2}/.test(s.replace(/\{\}/g, ' ')) || /^ROOFAPP\b/.test(s)) return false;
  if (/^(https?:|data:|blob:|\.\/|\/|img\/|fonts\/|js\/|css\/|audio\/|#|@media|M\d|matrix|rgba?\(|hsla?\(|cubic-bezier|url\(|translate|scale\(|rotate\(|var\()/.test(s)) return false;
  if (!/\s/.test(s)) return /^[A-Z][A-Za-z,.&:'()/-]*[a-z.*][A-Za-z.,:*]*$|^[A-Z]{2,6}\*?$/.test(s);                                    // one word: only with a capital
  if (/^["'][ />]|["']\/?>|=["']|\bvar\(--|::|=>|\d(px|deg|ms|vh|em)\b.*\b(ease|linear|auto|solid|\d(px|deg|ms|vh|em))|^\s*[a-z-]+:[^ ].*;|^\d+% ?[{0-9]/.test(s)) return false;   // pieces of HTML, of SVG, of a style
  if (/^[.#[][\w-]+[^A-Z]*$/.test(s) && !/[a-z]{2,} (the|of|to|on|in|at|is|not|for|a|by|from|with)\b/.test(s)) return false;              // a selector
  if (/^[a-z][a-z0-9_-]*( [a-z0-9_-]+)*$/.test(s) && s.split(/\s+/).every((w) => CLASS.has(w)) && !/^(on|up|to|one|gap|empty|plan|no) (it|plan|to|corner|run|set|slot|view|steps)$|^one by one$|^to corner$/.test(s)) return false;
  return true;
};
const files = (dir, re, not) => { const out = []; (function go(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (!not || !not.test(f)) go(p); } else if (re.test(f)) out.push(p); } })(dir); return out.sort(); };
/* { file, line, t, raw }: t what is read, raw the whole string it stands in. all: with the strings that are no texts */
function gather(all) {
  const out = [], rel = (f) => path.relative(ROOT, f).replace(/\\/g, '/'), add = (file, line, t, raw) => { t = t.replace(/&nbsp;|\u00a0/g, ' ').replace(/&middot;/g, '\u00b7').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;|\u2019/g, "'").replace(/&times;/g, '\u00d7').replace(/&deg;/g, '\u00b0').replace(/\s+/g, ' ').trim(); if (t && (all || isText(t))) out.push({ file, line, t, raw }); };
  for (const f of files(path.join(WWW, 'js'), /\.js$/, /^vendor$/)) for (const x of strings(fs.readFileSync(f, 'utf8'))) for (const t of all ? [x.t] : spoken(x.t)) add(rel(f), x.line, t, x.t);
  for (const f of ['index.html', 'design.html']) {
    const s = fs.readFileSync(path.join(WWW, f), 'utf8').replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' ')).replace(/<script[\s\S]*?<\/script>/g, (m) => m.replace(/[^\n]/g, ' '));
    s.split('\n').forEach((l, i) => { for (const t of spoken(l)) add('www/' + f, i + 1, t, l); });
  }
  for (const f of files(path.join(WWW, 'css'), /\.css$/)) { const s = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')); let m; const re = /content:\s*(?:"([^"]*)"|'([^']*)')/g; while ((m = re.exec(s))) add(rel(f), s.slice(0, m.index).split('\n').length, m[1] || m[2] || '', m[0]); }
  if (fs.existsSync(JAVA)) {
    for (const f of files(JAVA, /\.java$/)) { const s = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:"])\/\/[^\n]*/gm, (m, a) => a + ' '.repeat(m.length - a.length)); let m; const re = /"((?:[^"\\\n]|\\.)*)"/g; while ((m = re.exec(s))) add(rel(f), s.slice(0, m.index).split('\n').length, m[1].replace(/\\u([0-9a-fA-F]{4})/g, (x, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\(.)/g, '$1'), m[0]); }
    for (const f of files(JAVA, /\.xml$/)) { const s = fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' ')); let m; const re = /android:(?:label|title|text|summary|description)="([^"]*)"|<string[^>]*>([^<]*)</g; while ((m = re.exec(s))) add(rel(f), s.slice(0, m.index).split('\n').length, m[1] || m[2] || '', m[0]); }
  }
  return out;
}
module.exports = { gather, strings, spoken, isText };

if (require.main === module) {
  const a = process.argv.slice(2), all = a.includes('-all'), g = a.includes('-g') ? new RegExp(a[a.indexOf('-g') + 1], 'i') : null, only = a.filter((x, i) => !/^-/.test(x) && a[i - 1] !== '-g');
  const T = gather(all).filter((x) => (!only.length || only.some((o) => x.file.endsWith('/' + o) || path.basename(x.file) === o)) && (!g || g.test(x.t)));
  // the texts of one line of code stand together: they are often one sentence with a number in it
  let last = '', row = ''; const flush = () => { if (row) console.log(row); row = ''; };
  for (const x of T) { const k = x.file + ':' + x.line; if (k !== last) { flush(); row = (last.split(':')[0] !== x.file ? '\n== ' + x.file + '\n' : '') + x.line + ': ' + x.t; last = k; } else row += ' | ' + x.t; }
  flush(); console.error(T.length + ' texts');
}
