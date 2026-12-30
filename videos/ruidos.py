import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
from scipy.io import wavfile

R, DUR = 48000, 16.0; N = int(R * DUR); sorte = np.random.default_rng(11)
seco, sala = np.zeros((N, 2)), np.zeros((N, 2)); batidas = []
def T(d): return np.arange(int(R * d)) / R
def filtro(x, tipo, f, o=2): return sosfilt(butter(o, f, tipo, fs=R, output='sos'), x)
def rui(t): return sorte.standard_normal(len(t))
def var(x, p): return x * (1 + p * sorte.uniform(-1, 1))
def modos(t, lista): return sum(a * np.sin(2 * np.pi * var(f, .006) * t + sorte.uniform(0, 1)) * np.exp(-t * k) for f, a, k in lista)
def por(x, t, g=1, pan=0, env=.2, mao=.004):
    """mao = quanto a pessoa erra o tempo, em segundos; 0 para sons presos à imagem."""
    i = max(0, int((t + mao * np.clip(sorte.standard_normal(), -2, 2)) * R)); x = x[:max(0, N - i)] * (var(g, .10) if mao else g)
    e = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1); seco[i:i + len(x)] += e; sala[i:i + len(x)] += e * env

def bumbo(): t = T(.32); return modos(t, ((62, 1, 13), (98, .45, 20), (151, .2, 30))) * np.minimum(1, t * 900) + .35 * filtro(rui(t), 'bandpass', [900, 3500]) * np.exp(-t * 190)
def caixa(f=1.): t = T(.24); return modos(t, ((188 * f, .7, 26), (331 * f, .45, 34), (472 * f, .2, 45))) + .55 * filtro(rui(t), 'bandpass', [1500, 7500]) * np.exp(-t * 24)
def aro(): t = T(.10); return modos(t, ((430, .5, 60), (1720, 1, 85), (2650, .5, 110))) + .3 * filtro(rui(t), 'highpass', 2500) * np.exp(-t * 260)
def vassoura(d=.16): t = T(d); u = t / d; return filtro(rui(t), 'bandpass', [2600, 9000]) * np.sin(np.pi * u ** .55) ** 2
METAL = np.random.default_rng(5).uniform(2400, 13000, 60)                 # muitas frequências sem relação entre si: metal, não apito
def prato(d=.30, k=13):
    t = T(d); x = sum(np.sin(2 * np.pi * var(f, .002) * t + sorte.uniform(0, 6.3)) * np.exp(-t * k * (.6 + f / 9000)) for f in METAL) / 11
    return filtro(x + .75 * rui(t) * np.exp(-t * k * 1.3), 'bandpass', [2800, 12500]) * .7 + .35 * filtro(rui(t), 'highpass', 5000) * np.exp(-t * 220)
def pedal(): t = T(.07); return filtro(rui(t), 'bandpass', [4500, 11000]) * np.exp(-t * 75)
def estalo():
    t = T(.13); s = np.zeros(len(t))                                      # duas ou três pessoas, nunca juntas
    for _ in range(3): a = int(R * sorte.uniform(0, .012)); f = var(1950, .16); s[a:] += (filtro(rui(t), 'bandpass', [f * .8, f * 1.35]) * np.exp(-t * 85))[:len(t) - a]
    return s
def madeira(f): t = T(.16); return modos(t, ((f * .5, 1, 34), (f * .83, .4, 60))) + .3 * filtro(rui(t), 'bandpass', [300, 1500]) * np.exp(-t * 110)     # mão num tambor pequeno
def tecla(f): t = T(.05); return filtro(rui(t), 'bandpass', [f * .45, f * 1.1]) * np.exp(-t * 170) * np.minimum(1, t * 2500)
def pingo(f): t = T(.22); return np.sin(2 * np.pi * (f * t + f * 3.6 * t ** 3)) * np.exp(-t * 26)

