"""Offline checks for the Python chapter. Run with python tests/qa/listes.py."""
import contextlib
import io
import json
from copy import deepcopy
from pathlib import Path

root = Path(__file__).resolve().parents[2] / 'dist'
chapter = json.loads((root / 'cours/informatique/listes.json').read_text(encoding='utf-8'))
parts = chapter['parts']
assert len(parts) == 6

# Independently reviewed answers in the order of the questions.
answers = [
    ['16', '3', 'IndexError'],
    ['[3, 3]', '7', '[3, 6]'],
    ['[8, 9]', '[1, 2, 3, 4]', '[[9]]'],
    ['1', '3', 'Après la boucle'],
    ['[3, 7, 7, 9]', '[9, 12]', 'Une valeur'],
    ['Aya reste devant Ali.', 'Le tri par sélection', '21'],
]


def execute(code):
    scope = {}
    with contextlib.redirect_stdout(io.StringIO()) as output:
        exec(code, scope)
    assert output.getvalue().strip(), code
    return scope


def passes(function, case):
    result = function(*deepcopy(case['args']))
    return result == case['expected'] and type(result) is type(case['expected'])


for part, expected in zip(parts, answers):
    execute(part['example'])
    assert part['mistake'] and len(part['quiz']) == 3
    for question, answer in zip(part['quiz'], expected):
        options = question['options']
        assert len(options) == 3 and all(o['why'] for o in options)
        assert options[question['correct']]['label'] == answer, question

tasks = [p['practice'] for p in parts]
for level, count in [('easy', 3), ('medium', 2), ('hard', 1)]:
    assert 3 <= len(chapter[level]) <= 5
    assert all(len(t['hints']) == count for t in chapter[level])
    tasks.extend(chapter[level])
for question in chapter['cnc']:
    assert question['source'] and question['url'] and len(question['steps']) >= 2
    tasks.append(question)

for task in tasks:
    name, tests = task['fn'], task['tests']
    inputs = [test['args'][0] for test in tests]
    if name != 'compte':  # The mean in CNC Q5 requires a nonempty list.
        assert [] in inputs, name
    assert any(len(values) == 1 for values in inputs), name
    assert any(any(values.count(v) > 1 for v in values) for values in inputs), name
    solution = execute(task['solution'])[name]
    for test in tests:
        assert passes(solution, test), (name, test)
    starter = execute(task['starter'])[name]
    assert not all(passes(starter, test) for test in tests), name
    # A constant answer that passes the first test must fail a different case.
    assert not all(passes(lambda *args: tests[0]['expected'], test) for test in tests), name

print(f"{len(parts)} examples, 18 questions, {len(tasks)} corrections, "
      f"{sum(len(t['tests']) for t in tasks)} cases and {len(tasks)} wrong answers checked.")
