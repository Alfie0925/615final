"""Independent reference: enumerate complete paths and keep their probability mass."""
import itertools
import json
import math
import subprocess
from fractions import Fraction as Q
from pathlib import Path

root = Path(__file__).resolve().parent.parent
cases = ['TTH', 'HTTTTTTH', 'HTTHTTTH', 'TTTTH', 'HHTTTTTTHH']
script = """
import {infer} from './src/hmm.ts';
import {underflow} from './src/labs.ts';
console.log(JSON.stringify([JSON.parse(process.argv[1]).map(o=>infer(o)),underflow(5000).at(-1).ll]));
"""
out = subprocess.check_output(
    ['node', '--experimental-strip-types', '--input-type=module', '-e', script, json.dumps(cases)],
    cwd=root, text=True)
results, long_ll = json.loads(out)
A = [[Q(19,20),Q(1,20)],[Q(1,5),Q(4,5)]]
heads = [Q(1,2), Q(1,10)]


def joint(obs, z):
    p = Q(1,2)
    for t, (toss, state) in enumerate(zip(obs,z)):
        if t:
            p *= A[z[t-1]][state]
        p *= heads[state] if toss == 'H' else 1-heads[state]
    return p


for obs, result in zip(cases, results):
    paths = {z: joint(obs,z) for z in itertools.product([0,1], repeat=len(obs))}
    total = sum(paths.values())
    assert abs(math.log(total) - result['logLikelihood']) < 1e-11
    assert paths[tuple(result['path'])] == max(paths.values())
    assert abs(math.log(max(paths.values())) - result['best']) < 1e-11
    for t, row in enumerate(result['gamma']):
        posterior = sum(p for z,p in paths.items() if z[t]) / total
        assert abs(float(posterior)-row[1]) < 1e-11
    print(obs, 'paths', len(paths), 'likelihood', float(total), 'best joint', float(max(paths.values())))

# Integer arithmetic with a shared denominator of 200 per toss after initialization.
f, b = 5, 1
for _ in range(4999):
    f, b = 95*f + 20*b, 1*f + 16*b
exact_ll = math.log(f+b)-math.log(20)-4999*math.log(200)
assert abs(exact_ll-long_ll) < 1e-8
print('5,000 heads, log likelihood', exact_ll, 'absolute error', abs(exact_ll-long_ll))
