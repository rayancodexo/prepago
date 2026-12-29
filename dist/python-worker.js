// A separate worker keeps Python and its download off the UI thread.
const indexURL = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';

async function boot() {
  importScripts(indexURL + 'pyodide.js');
  const py = await loadPyodide({ indexURL, stdin: () => undefined });
  const evaluate = py.runPython(`
import contextlib, json, traceback

class Output:
    text = ''
    def write(self, value):
        self.text += value[:8192 - len(self.text)]
        return len(value)
    def flush(self):
        pass

def explain(error):
    tips = {
        IndexError: "Cet indice n’existe pas. Vérifie la taille de la liste. Le premier indice est 0.",
        TypeError: "Les types ou les arguments ne conviennent pas. Vérifie les valeurs utilisées.",
        NameError: "Ce nom est inconnu. Vérifie son orthographe. Définis-le avant de l’utiliser.",
        IndentationError: "Vérifie le retrait des lignes. Ajoute quatre espaces pour chaque niveau.",
        SyntaxError: "Vérifie les deux-points, les guillemets et les parenthèses.",
    }
    line = getattr(error, 'lineno', None)
    for frame, number in traceback.walk_tb(error.__traceback__):
        if frame.f_code.co_filename == '<élève>':
            line = number
    where = f" à la ligne {line}" if line else ""
    tip = next((text for kind, text in tips.items() if isinstance(error, kind)), "Vérifie les instructions de ton programme.")
    return f"{type(error).__name__}{where}. {tip}"

def check(scope, fn, tests):
    for test in tests:
        args, expected = test['args'], test['expected']
        call = fn + '(' + ', '.join(map(repr, args)) + ')'
        try:
            if not callable(scope.get(fn)):
                raise NameError(fn)
            result = scope[fn](*args)
            numeric = type(expected) in (int, float) and type(result) in (int, float)
            if (numeric or type(result) is type(expected)) and result == expected:
                continue
            actual = repr(result)[:1000]
        except BaseException as error:
            actual = explain(error)
        return False, f"Échec pour {call}\\nRésultat attendu : {expected!r}\\nRésultat obtenu : {actual}"
    return True, f"Bravo ! Les {len(tests)} tests sont réussis."

def evaluate(payload):
    task = json.loads(payload)
    scope = {'__name__': '__main__'}
    output = Output()
    with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
        try:
            exec(compile(task['code'], '<élève>', 'exec'), scope)
            if task.get('tests'):
                ok, text = check(scope, task['fn'], task['tests'])
            else:
                ok, text = True, output.text.rstrip() or "Le programme est terminé. Utilise print pour afficher un résultat."
                if len(output.text) == 8192:
                    text += "\\n… Affichage limité."
        except BaseException as error:
            ok, text = False, explain(error)
    return json.dumps({'ok': ok, 'text': text})

evaluate
`);
  self.onmessage = ({ data }) => {
    const result = evaluate(JSON.stringify(data));
    self.postMessage(JSON.parse(result));
  };
  self.postMessage('ready');
}

boot().catch(() => self.postMessage('error'));
