/**
 * Shared helpers: show errors clearly (API JSON, plain text, or network failures)
 */

function showAlert(message, type = 'success') {
  const el = document.getElementById('liveAlert');
  if (!el) {
    alert(message);
    return;
  }
  el.className = `alert alert-${type}`;
  // Allow multi-line hints from the server
  el.style.whiteSpace = 'pre-wrap';
  el.textContent = message;
  el.classList.remove('d-none');
  // Errors stay longer so you can read them
  const hideMs = type === 'danger' || type === 'warning' ? 12000 : 5000;
  clearTimeout(showAlert._t);
  showAlert._t = setTimeout(() => el.classList.add('d-none'), hideMs);
}

/**
 * Read fetch response: prefer JSON, fall back to text so HTML errors still show something
 */
async function parseApiResponse(res) {
  const text = await res.text();
  if (!text) {
    return { ok: res.ok, data: {}, raw: '' };
  }
  try {
    return { ok: res.ok, data: JSON.parse(text), raw: text };
  } catch {
    return {
      ok: res.ok,
      data: {},
      raw: text,
      notJson: true,
    };
  }
}

function errorMessageFromResponse(res, parsed) {
  if (parsed.data && parsed.data.message) {
    return parsed.data.message;
  }
  if (parsed.notJson && parsed.raw) {
    const snippet = parsed.raw.replace(/\s+/g, ' ').trim().slice(0, 200);
    return `Server returned non-JSON (${res.status}): ${snippet || res.statusText}`;
  }
  if (res.status === 404) {
    return `Not found (${res.status}). Open this app from http://localhost:3000/ — do not open HTML files directly (file://).`;
  }
  return `${res.status} ${res.statusText || 'Request failed'}`;
}

async function apiPost(path, body) {
  let res;
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (e) {
    const msg =
      e.message ||
      'Network error — cannot reach the server. Run `npm start` in the project folder and use http://localhost:3000/';
    const err = new Error(msg);
    err.network = true;
    throw err;
  }

  const parsed = await parseApiResponse(res);
  if (!parsed.ok) {
    const err = new Error(errorMessageFromResponse(res, parsed));
    err.status = res.status;
    err.data = parsed.data;
    throw err;
  }
  return parsed.data;
}

async function apiGet(path) {
  let res;
  try {
    res = await fetch(path);
  } catch (e) {
    const err = new Error(
      e.message ||
        'Network error — cannot reach the server. Run `npm start` and open http://localhost:3000/'
    );
    err.network = true;
    throw err;
  }

  const parsed = await parseApiResponse(res);
  if (!parsed.ok) {
    const err = new Error(errorMessageFromResponse(res, parsed));
    err.status = res.status;
    err.data = parsed.data;
    throw err;
  }
  return parsed.data;
}
