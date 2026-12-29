// Keep the interpreter warm while the course is open. Kill it to interrupt Python,
// which cannot process messages during a synchronous loop.
let worker, pending, timer;

function finish(result) {
  clearTimeout(timer);
  pending?.(result);
  pending = null;
}

function stop(text) {
  worker?.terminate();
  worker = null;
  finish({ ok: false, text });
}

export function dispose() {
  stop('Exécution annulée.');
}

export async function run(code, exercise, onStatus = () => {}) {
  if (pending) return { ok: false, text: 'Une exécution est déjà en cours.' };
  return new Promise(resolve => {
    pending = resolve;
    const failed = () => stop('Python ne répond pas. Vérifie ta connexion et réessaie.');
    const start = () => {
      onStatus(exercise ? 'Vérification en cours…' : 'Exécution en cours…');
      clearTimeout(timer);
      timer = setTimeout(() => stop('Arrêt après 5 secondes. Vérifie que ta boucle peut se terminer.'), 5000);
      worker.onmessage = ({ data }) => {
        if (typeof data?.ok === 'boolean' && typeof data.text === 'string') finish(data);
      };
      worker.postMessage({ code, fn: exercise?.fn, tests: exercise?.tests });
    };
    try {
      if (worker) return start();
      onStatus('Chargement de Python… La première fois, cela peut prendre un moment.');
      worker = new Worker(new URL('./python-worker.js?v=1', import.meta.url));
      timer = setTimeout(failed, 90000);
      worker.onerror = failed;
      worker.onmessageerror = failed;
      worker.onmessage = ({ data }) => data === 'ready' ? start() : failed();
    } catch {
      failed();
    }
  });
}
