const patternEl = document.getElementById('pattern');
const textEl = document.getElementById('text');
const previewEl = document.getElementById('preview');
const matchesEl = document.getElementById('matches');
const noneEl = document.getElementById('none');
const statusEl = document.getElementById('status');
const errorEl = document.getElementById('error');
const flagG = document.getElementById('flagG');
const flagI = document.getElementById('flagI');
const flagM = document.getElementById('flagM');

const MAX_MATCHES = 250;

const escapeHTML = (value) => value.replace(/[&<>"']/g, (character) => {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return map[character];
});

function currentFlags() {
  return (flagG.checked ? 'g' : '')
    + (flagI.checked ? 'i' : '')
    + (flagM.checked ? 'm' : '');
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.hidden = false;
  statusEl.textContent = '0 matches';
  statusEl.classList.remove('live');
  previewEl.textContent = textEl.value;
  matchesEl.innerHTML = '';
  noneEl.hidden = false;
}

function renderPreview(text, matches) {
  let cursor = 0;
  let html = '';

  matches.forEach((match) => {
    if (match.value === '') return;
    if (match.index < cursor) return;

    html += escapeHTML(text.slice(cursor, match.index));
    html += `<mark>${escapeHTML(match.value)}</mark>`;
    cursor = match.index + match.value.length;
  });

  html += escapeHTML(text.slice(cursor));
  previewEl.innerHTML = html;
}

function renderMatches(matches) {
  matchesEl.innerHTML = '';

  matches.forEach((match, index) => {
    const item = document.createElement('li');

    const number = document.createElement('span');
    number.className = 'index';
    number.textContent = `#${index + 1} @${match.index}`;

    const value = document.createElement('code');
    value.textContent = match.value === '' ? 'empty match' : match.value;

    item.append(number, value);

    const groups = match.groups.filter((group) => group !== undefined);
    if (groups.length) {
      const groupEl = document.createElement('span');
      groupEl.className = 'groups';
      groupEl.textContent = groups
        .map((group, groupIndex) => `$${groupIndex + 1}=${group}`)
        .join('  ');
      item.appendChild(groupEl);
    }

    matchesEl.appendChild(item);
  });
}

function run() {
  const pattern = patternEl.value;
  const text = textEl.value;
  const flags = currentFlags();

  errorEl.hidden = true;

  if (!pattern) {
    statusEl.textContent = '0 matches';
    statusEl.classList.remove('live');
    previewEl.textContent = text;
    matchesEl.innerHTML = '';
    noneEl.hidden = false;
    return;
  }

  let regex;

  try {
    regex = new RegExp(pattern, flags);
  } catch (error) {
    showError(error.message);
    return;
  }

  const matches = [];

  if (regex.global) {
    let result;

    while ((result = regex.exec(text)) !== null) {
      matches.push({
        index: result.index,
        value: result[0],
        groups: result.slice(1),
      });

      if (result[0] === '') regex.lastIndex++;
      if (matches.length >= MAX_MATCHES) break;
    }
  } else {
    const result = regex.exec(text);

    if (result) {
      matches.push({
        index: result.index,
        value: result[0],
        groups: result.slice(1),
      });
    }
  }

  statusEl.textContent = `${matches.length} match${matches.length === 1 ? '' : 'es'}${matches.length >= MAX_MATCHES ? ' (first 250)' : ''}`;
  statusEl.classList.toggle('live', matches.length > 0);
  noneEl.hidden = matches.length > 0;

  renderPreview(text, matches);
  renderMatches(matches);
}

[patternEl, textEl].forEach((element) => {
  element.addEventListener('input', run);
});

[flagG, flagI, flagM].forEach((checkbox) => {
  checkbox.addEventListener('change', run);
});

run();
