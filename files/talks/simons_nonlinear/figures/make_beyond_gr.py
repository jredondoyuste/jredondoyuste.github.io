"""beyond-gr.json for #mc-beyond, presses 2 and 3: the 220 x 220 -> 44 ratio in
shift-symmetric scalar-Gauss-Bonnet (sGB) and dynamical Chern-Simons (dCS).

Source: M. Cheung's package quad_ratio_plot_package (2 Dec 2026), files
ratio_sgb.csv and ratio_dcs.csv: R = R0 + zeta R1 for 220 x 220 -> 44, strain,
harmonic gauge, spherical -2Y44 projection, M = 1, zeta = alpha^2 / M^4. Its Kerr
R0 for the polar x polar pair agrees with Khera, Ma & Yang (the circles on the
slide) to 1e-3.

Stored: a, Re R0, Im R0, Re R1, Im R1 for the polar x polar pair (the sector of
the Kerr curve on the slide); the slide draws |R0 + zeta R1| as zeta sweeps.
Flags in the source: sGB PP at a = 0.875 (frequency gate), dCS PP at a = 0.9
(parent grid not converged; bar 4e-3 on R1). Both are kept.

Usage: python make_beyond_gr.py <package dir>
"""
import csv
import json
import sys
from pathlib import Path

src = Path(sys.argv[1])
out = {"src": "M. Cheung, quad_ratio_plot_package 2026-12-02; PP: a, ReR0, ImR0, ReR1, ImR1"}
for th in ("sgb", "dcs"):
    rows = [r for r in csv.reader(open(src / f"ratio_{th}.csv")) if r and not r[0].startswith("#")]
    out[th] = [[float(r[0])] + [float(x) for x in r[2:6]]
               for r in sorted((r for r in rows if r[1] == "PP"), key=lambda r: float(r[0]))]
Path(__file__).with_name("beyond-gr.json").write_text(json.dumps(out))
print("wrote beyond-gr.json")
