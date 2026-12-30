const opened = new WeakSet();

function action(label) {
  const button = document.createElement('button');
  button.className = 'secondary-btn';
  button.type = 'button';
  button.textContent = label;
  return button;
}

function download(code) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([code], {type:'text/plain;charset=utf-8'}));
  link.href = url;
  link.download = 'atelier-python.py';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function preview(html) {
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', '');
  frame.title = 'Atelier Python';
  frame.style.cssText = 'display:block;width:100%;height:min(65vh,760px);border:1px solid #b8c6d8;border-radius:8px;margin-top:12px';
  frame.srcdoc = `<!doctype html><html lang="fr"><head><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Atelier Python</title>
    <style>
      html {color-scheme:light dark}
      body {margin:0;font:1rem/1.65 system-ui,sans-serif;overflow-wrap:anywhere}
      main {max-width:78ch;margin:auto;padding:clamp(12px,4vw,36px)}
      h1,h2,h3 {line-height:1.25;text-wrap:balance}
      pre,table {max-width:100%;overflow:auto}
      pre {background:color-mix(in srgb,CanvasText 8%,Canvas);padding:12px;border-radius:6px}
      pre code {overflow-wrap:normal}
      table {border-collapse:collapse}
      th,td {border:1px solid GrayText;padding:.4rem .55rem;text-align:left}
    </style></head><body><main>${html}</main></body></html>`;
  return frame;
}

export async function load(root, client) {
  if (opened.has(root)) return;
  opened.add(root);
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.textContent = 'Chargement de l’atelier…';
  root.replaceChildren(status);
  try {
    const {data, error} = await client.rpc('admin_workshop_python');
    if (!root.isConnected) return;
    if (error || typeof data?.html !== 'string' || !data.html || typeof data.code !== 'string' || !data.code) {
      throw new Error('Atelier indisponible');
    }
    const button = action('Télécharger les corrigés Python');
    button.addEventListener('click', () => download(data.code));
    root.replaceChildren(button, preview(data.html));
  } catch {
    opened.delete(root);
    if (!root.isConnected) return;
    status.textContent = 'Impossible de charger l’atelier. Vérifie ta connexion et tes droits.';
    const retry = action('Réessayer');
    retry.addEventListener('click', () => void load(root, client));
    root.replaceChildren(status, retry);
  }
}
