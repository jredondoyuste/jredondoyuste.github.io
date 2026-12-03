"""Data for the scattering motivation slide (#sc-motiv): a monochromatic l = 2, m = 0
wave at frequency omega sent onto a Schwarzschild hole; the quadratic response at
2 omega in l' = 2 and l' = 4 (even parity), Q(omega, omega) on the diagonal of the
bhkit table (Bucciotti+ 2609.20934, l <= 6 Anvil run, norm = "in").

Run: ~/Documents/codes/bhkit/.venv/bin/python -W ignore make_sc_motiv.py  ->  sc-motiv.json
"""
import json
from pathlib import Path

import numpy as np
from bhkit import scattering as sc

HERE = Path(__file__).parent
x, wq = sc.q_grid()
w = x * wq[2]                                     # omega_1 = omega_2 = x Re w_20
out = {"w": [round(float(v), 5) for v in w], "wq": {str(k): v for k, v in wq.items()}}
for lp in (2, 4):
    _, Q, err = sc.q_coupling(l1=2, m1=0, l2=2, m2=0, lp=lp, parities="eee", norm="in")
    q = np.diag(Q)
    out[f"Q{lp}"] = [[round(float(v.real), 6), round(float(v.imag), 6)] for v in q]
    out[f"err{lp}"] = [round(float(v), 5) for v in np.diag(err)]
    print(lp, "max |Q| at M omega =", w[np.argmax(abs(q))].round(3), "max err", np.max(np.diag(err)))
json.dump(out, open(HERE / "sc-motiv.json", "w"))
