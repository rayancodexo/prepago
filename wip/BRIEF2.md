# Writing one Prepago chapter (MPSI / MP, Morocco)

You write ONE chapter. You own only these files: 
- `/home/user/prepago/dist/cours/<folder>/<slug>.html` (folder is `maths` or `physique`)
- `/tmp/w/frag/<slug>.js` (the moving figure) and `/tmp/w/frag/<slug>.json` (its test and PDF data)
Do not touch any other file, git, or `dist/course.js`. Other agents are writing other chapters at the same time. Do not start subagents. Scratch files: `/tmp/w/scratch/<slug>/`.

## Read first (and nothing more: the owner wants low usage)
1. `/tmp/w/prog/<slug>.txt`: your extract of the official programme, the ONLY reference for what is in and out. Everything in it must be in the course, nothing beyond it is taught. Respect the limits (« hors programme », « admis », « non exigible »).
2. `/tmp/w/MODEL.txt`: the markup and tone to copy, from one of our chapters, with a moving figure and its script.
3. Only if your task names a section of one of our chapters: read that section alone (`grep -n data-title file`, then sed). Never read a whole chapter or course.js.

## Low usage
Aim for about 10 tool calls in all. Write one Python script in `/tmp/w/scratch/<slug>/` that computes the figures and writes the html, js and json in one go; verify the numbers with one script. Keep tool output short. For the look at the figures, make ONE contact sheet of all the figures (PIL) and read it once, then once more only if you changed a figure.
Length: 8 to 10 sections, about 60 KB at most.

## The reader
A Moroccan prépa student, often tired, some with ADHD, French as second language. Tu. Short simple sentences, one idea each, concrete example quickly, no jargon that is not needed, no jokes, no emojis, no em dash. French typography: ’ and « », a real accent on capitals.

## The file (same skeleton as the model)
First line: the same `<meta charset…><meta http-equiv="Content-Security-Policy"…>` line, then the comment (title, « MPSI » or « MP », programme officiel, part number).
- `course` panel: `<p data-course-lead>` (2 to 4 sentences), then 8 to 13 `<section data-title="1. Court">` (title of the plan: 22 characters at most) each with a `<div>` (h2, text, `co-key` for each result to know, worked example) and an `<aside>` (1 to 3 notes: Piège with `<b class="is-trap">Piège</b>`, Au concours, Le contrôle, Express, Hors programme…). Proofs asked by the programme in `<details><summary>Voir la démonstration</summary>`; say « admis » when it is admitted. Last section: `data-title="La méthode"` with one or two `<ol>` of 3 to 6 steps and an aside with a `<b>Le réflexe</b>` or `<b>Le contrôle</b>` note.
- 3 to 6 figures in static SVG inside `<div class="co-fig">`, exact (compute the coordinates with a script, never by eye), with `role="img"` and an `aria-label`. Text in a figure at least 15px for a 420 wide viewBox. Colours: `var(--tone)`, and `#B8620E` in maths or `#2451C6` in physics as the second colour.
- Exactly ONE moving figure `<div class="co-fig co-lab" data-lab="…">`, same markup as the model (label, output, range input, two svg `data-plot`, three buttons `data-q`). It must teach the key idea of the chapter. Its name is unique and starts with `mp` (for example `mpReducNoyaux`), input ids too.
- A short Python listing only if the programme asks for a numerical activity (look at how `dist/cours/maths/integration-segment.html` marks it up).
- `summary` panel: `co-bar`, `co-rows` with 9 to 15 rows, then `<p class="co-traps"><b>Les 3 pièges.</b> …</p>` with EXACTLY 3 sentences, each ending with a full stop and no other full stop inside.
- `easy` panel: 4 exercises. `advanced` panel: 4 exercises in the style of CNC / concours, several linked questions. Each `<article class="co-exo">` has `<summary>Indice</summary>` and `<summary>Correction</summary>`, a complete correction with the reasoning. Our own exercises. Classic results are fine, with your own wording and numbers.
- Never write « PCSI » or « PSI ». Say « en MPSI », « en première année », or the name of the chapter.
- Formulas in KaTeX, `\(…\)` and `\[…\]`. Write `\lt \gt &amp;` in HTML. An inline formula with a relation goes in `\({…}\)` so it does not break. On a phone (390 px) a display formula has about 330 px: split long ones with `aligned`. Vectors in physics as in the model. Decimal comma `{,}`.

## The moving figure, `/tmp/w/frag/<slug>.js`
One object property: a comment line, then `name(lab) { slide(lab, value => { …; return 'text for the output'; }); },`. See the end of MODEL.txt. Data-lab markup: same as the model. Available helpers: `slide, curve, fr, label, word, low, up, point, arrow, BLUE, WARM`. No library, no random numbers without a fixed seed.

`/tmp/w/frag/<slug>.json`:
`{"lab":"name","moves":[[sliderValue,"exact output text"], 3 or 4 of them, computed independently],"fig":[index of 1 or 2 static svgs of the course panel to print on the one-page fiche],"theme":"Algèbre|Analyse|Géométrie|Probabilités|Électronique|Mécanique|Électromagnétisme|Physique des ondes|Optique|Thermodynamique|Physique quantique","short":"Title of the chapter, 45 characters at most"}`

## Checking (needed before you finish)
- `python3 /tmp/w/check.py <slug>` opens the page in the real site on a computer and a phone. Fix until it says OK. Then LOOK at the contact sheet of the pictures it leaves in `/tmp/w/shots/<slug>/` and fix labels that overlap or lines that are wrong. It takes about 20 seconds. Do not run other browser scripts.
- Check every computation of the course, the exercises and the fiche with a script (sympy or numpy; `pip install` them if missing) wherever it can be checked. Reread each statement for its hypotheses. A wrong statement is the worst possible defect: a student will learn it.
- Reread the programme part line by line against your page.

## Your final answer (short, plain text, 150 words at most)
Programme lines you could not cover or chose to leave out, mistakes found in the official text, real-world numbers you could not confirm, and anything you are not sure is right. Do not describe what you wrote.
