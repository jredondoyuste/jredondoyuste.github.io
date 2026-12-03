"""Data for the open-questions slide (#mc-open): a toy ringdown with nonlinear tones,
fits with a growing set of modes (Q2), and the posterior of the 220 x 220 coupling
when it is left free (Q3).

Toy, on purpose: one complex time series h(t) = sum_k A_k exp(-i w_k t), remnant
chi = 0.69 with M = 1, white Gaussian noise, remnant mass and spin held fixed.
Frequencies from bhkit (kerr.mode, qqnm.frequency); the 220 x 220 coupling is KMY's
total at chi = 0.69 (the #qhist curve); the other couplings are illustrative.

Fits are linear least squares in the complex amplitudes at fixed frequencies, so the
amplitude posterior is exactly Gaussian (flat prior): mean = LS solution, covariance
sigma^2 (F^H F)^-1. R = A_Q / A_220^2 is sampled from it.

Run: ~/Documents/codes/bhkit/.venv/bin/python -W ignore make_open.py  ->  open-q.json
"""
import json
from pathlib import Path

import numpy as np
from bhkit import kerr, qqnm

HERE = Path(__file__).parent
rng = np.random.default_rng(20261204)
CHI = 0.69

w220 = kerr.mode(CHI, 2, 2, 0).omega
w221 = kerr.mode(CHI, 2, 2, 1).omega
w222 = kerr.mode(CHI, 2, 2, 2).omega
wQ00 = qqnm.frequency(CHI, (2, 2, 0), (2, 2, 0), "sum")[0]
wQ01 = qqnm.frequency(CHI, (2, 2, 0), (2, 2, 1), "sum")[0]
wQ11 = qqnm.frequency(CHI, (2, 2, 1), (2, 2, 1), "sum")[0]
wC = 2 * w220 - np.conj(w220)                     # 220 x 220 x conj(220)

# KMY total at chi = 0.69, from the curve on #qhist
k = json.load(open(HERE / "qqnm-ratio.json"))["datasets"][9]
R_GR = float(np.interp(CHI, k["x"], k["y"]))

A220, A221 = 1.0, 1.6 * np.exp(1.1j)
TRUTH = {                                          # name: (omega, amplitude at the peak, t = 0)
    "220": (w220, A220),
    "221": (w221, A221),
    "220×220": (wQ00, R_GR * np.exp(-0.4j) * A220**2),
    "220×221": (wQ01, 0.25 * np.exp(0.6j) * A220 * A221),
    "221×221": (wQ11, 0.20 * np.exp(-1.0j) * A221**2),
    "220×220×220̄": (wC, 0.06 * np.exp(0.3j) * A220**2 * np.conj(A220)),
}
LADDER = [["220"], ["220", "221"], ["220", "221", "220×220"],
          ["220", "221", "220×220", "220×221", "221×221"],
          ["220", "221", "220×220", "220×221", "221×221", "220×220×220̄"],
          ["220", "221", "220×220", "220×221", "221×221", "220×220×220̄", "222"]]
OMEGA = {k: v[0] for k, v in TRUTH.items()} | {"222": w222}

DT, T1, T0 = 0.5, 90.0, 5.0
t = np.arange(0, T1 + 1e-9, DT)


def signal(names):
    return sum(TRUTH[n][1] * np.exp(-1j * TRUTH[n][0] * t) for n in names)


def noise(sigma):
    return sigma * (rng.standard_normal(t.size) + 1j * rng.standard_normal(t.size)) / np.sqrt(2)


def design(names, tt):
    return np.column_stack([np.exp(-1j * OMEGA[n] * tt) for n in names])


def fit(d, names, sigma, t0=T0):
    m = t >= t0
    F = design(names, t[m])
    A, *_ = np.linalg.lstsq(F, d[m], rcond=None)
    cov = sigma**2 * np.linalg.inv(F.conj().T @ F)
    return A, cov, F @ A, m


# ---------- Q2: the ladder ----------
SIG2 = 1e-4
h = signal(TRUTH)
d = h + noise(SIG2)
m = t >= T0
snr = float(np.sqrt(np.sum(abs(h[m]) ** 2)) / SIG2)
ladder = []
for names in LADDER:
    A, cov, model, mm = fit(d, names, SIG2)
    res = d[mm] - model
    chi2 = float(np.sum(abs(res) ** 2) / (SIG2**2 / 2) / (2 * mm.sum() - 2 * len(names)))
    ladder.append({"modes": names, "chi2dof": round(chi2, 3),
                   "res": [round(float(np.log10(abs(r) + 1e-30)), 3) for r in res],
                   "A221": round(float(abs(A[1])), 4) if len(names) > 1 else None,
                   "dA221": round(float(np.sqrt(cov[1, 1].real / 2)), 4) if len(names) > 1 else None})
    print(f"{' + '.join(names):60s} chi2/dof = {chi2:9.3f}  |A221| = {ladder[-1]['A221']} ± {ladder[-1]['dA221']} (true {abs(A221):.3f})")
q2 = {"A221_true": round(float(abs(A221)), 4), "t": [round(float(x), 2) for x in t], "t0": T0, "logd": [round(float(np.log10(abs(x))), 3) for x in d],
      "logsig": round(float(np.log10(SIG2)), 3), "snr": round(snr), "ladder": ladder}

# ---------- Q3: the 220 x 220 coupling left free ----------
# expected posterior at two ringdown SNRs (Fisher width, centred on the injection)
truth3 = ["220", "221", "220×220"]
h3 = signal(truth3)
post = []
for target in (100, 1000):
    sig = float(np.sqrt(np.sum(abs(h3[m]) ** 2)) / target)
    d3 = h3                                        # the expected posterior: zero-noise realisation
    A, cov, _, _ = fit(d3, truth3, sig)
    # complex Gaussian -> sample real and imaginary parts
    C = np.block([[cov.real, -cov.imag], [cov.imag, cov.real]]) / 2
    mu = np.concatenate([A.real, A.imag])
    s = rng.multivariate_normal(mu, C, 400000)
    Ac = s[:, :3] + 1j * s[:, 3:]
    R = np.abs(Ac[:, 2] / Ac[:, 0] ** 2)
    lo, hi = 0.0, 0.3
    hist, edges = np.histogram(R, bins=300, range=(lo, hi), density=True)
    if target < 500:                               # wide posterior: smooth the sampling noise (9-bin window)
        hist = np.convolve(hist, np.ones(9) / 9, mode="same")
    q = np.percentile(R, [5, 50, 95])
    post.append({"snr": target, "edges": [lo, hi], "pdf": [round(float(v), 3) for v in hist],
                 "q": [round(float(v), 4) for v in q]})
    print(f"SNR {target}: |R| median {q[1]:.3f}, 90% [{q[0]:.3f}, {q[2]:.3f}] (GR {R_GR:.3f})")
q3 = {"R_GR": round(R_GR, 4), "chi": CHI, "post": post}

json.dump({"q2": q2, "q3": q3, "src": __doc__.strip().splitlines()[0]}, open(HERE / "open-q.json", "w"))
print("SNR (Q2 data, t >= t0):", round(snr), " wrote open-q.json")
