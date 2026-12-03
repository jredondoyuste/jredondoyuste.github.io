"""Curves of |R| for g22 x g22 -> (4,4), GW out, against a/M at fixed Q/M, for #mc-beyond.

R is the physical coupling of a nonprecessing remnant (equatorial symmetry, rho = +1):
R = alpha + beta + gamma (knpert convention, alpha = R_++, beta = R_+- the mirror term).
At Q -> 0 this is Khera, Ma & Yang's R_++ + R_+- (their "total"), 0.1535 at a = 0.

Interpolation as for the alpha curves of the group-meeting deck (frans_group_meeting/data/scan.json):
Clough-Tocher on the t21 nodes in (a, Q), complex values, evaluated on a = 0, 0.01, ... inside the patch.

Usage (bhkit venv has scipy):
  ~/Documents/codes/bhkit/.venv/bin/python make_kn_lines.py check            # reproduce the alpha curves from scan.json
  ~/Documents/codes/bhkit/.venv/bin/python make_kn_lines.py WFULL_COUPLINGS.csv   # write kn-lines.json with alpha+beta+gamma
"""
import csv
import json
import sys
from pathlib import Path

import numpy as np
from scipy.interpolate import CloughTocher2DInterpolator

HERE = Path(__file__).parent
SCAN = HERE.parents[1] / "frans_group_meeting/data/scan.json"
QS = [0.05, 0.2, 0.4, 0.6, 0.8]


def curves(a, q, vals, amax_of):
    """|R| along each fixed Q, from complex values at the nodes."""
    pts = np.column_stack([a, q])
    f = CloughTocher2DInterpolator(pts, np.asarray(vals))
    out = []
    for Q in QS:
        ag = np.round(np.arange(0, amax_of(Q) + 1e-9, 0.01), 2)
        v = f(np.column_stack([ag, np.full_like(ag, Q)]))
        ok = np.isfinite(v)
        out.append({"Q": Q, "pts": [[float(x), round(float(abs(y)), 5)] for x, y in zip(ag[ok], v[ok])]})
    return out


def check():
    c = json.load(open(SCAN))["channels"]["g22g22"]
    a, q = np.array(c["a"]), np.array(c["Q"])
    al = np.array([complex(*z) for z in c["gw"]])
    old = json.load(open(HERE / "kn-lines.json"))["lines"]
    new = curves(a, q, al, lambda Q: 1.0)
    for o, n in zip(old, new):
        no = dict((round(x, 2), y) for x, y in n["pts"])
        d = [abs(no[round(x, 2)] - y) for x, y in o["pts"] if round(x, 2) in no]
        print(f"Q={o['Q']}: {len(d)} points, max |diff| = {max(d):.2e}, old ends a={o['pts'][-1][0]}, new ends a={n['pts'][-1][0]}")


def build(path):
    nodes = {}
    for r in csv.DictReader(open(path)):
        if r["pair"] != "g22:g22" or r["out"] != "gw" or r["l"] != "4" or r["coeff"] not in ("alpha", "beta", "gamma"):
            continue
        k = (float(r["a"]), float(r["Q"]))
        nodes.setdefault(k, {})[r["coeff"]] = complex(float(r["re_fit"]), float(r["im_fit"]))
    full = {k: v for k, v in nodes.items() if len(v) == 3}
    print(f"{len(full)} nodes with alpha, beta, gamma (of {len(nodes)})")
    a = np.array([k[0] for k in full]); q = np.array([k[1] for k in full])
    tot = np.array([v["alpha"] + v["beta"] + v["gamma"] for v in full.values()])
    i0 = int(np.argmin(a + abs(q - 0.05)))
    print(f"check a=0, Q=0.05: |alpha+beta+gamma| = {abs(tot[i0]):.5f} (KMY total 0.1535)")
    lines = curves(a, q, tot, lambda Q: 1.0)
    # Kerr reference: KMY's total, R_++ + R_+-, the same curve as on #qhist (qqnm-ratio.json, dataset 9)
    k = json.load(open(HERE / "qqnm-ratio.json"))["datasets"][9]
    assert "Khera" in k["label"] and "total" in k["label"]
    out = {"lines": lines, "kmy": [[x, y] for x, y in zip(k["x"], k["y"])],
           "src": "t21 Wfull couplings, |alpha+beta+gamma| (rho = +1), Clough-Tocher in (a, Q); Kerr: KMY 2410.14529 total"}
    json.dump(out, open(HERE / "kn-lines-total.json", "w"))
    print("wrote kn-lines-total.json; Q=0.05 at a=0:", lines[0]["pts"][0], " KMY a=0:", out["kmy"][0])


if __name__ == "__main__":
    check() if sys.argv[1] == "check" else build(sys.argv[1])
