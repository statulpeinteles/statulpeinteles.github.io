"""Unește grupurile de știri despre același eveniment, cu modelul nostru (algoritm/grupare). Rulează pe GitHub, după preia_stiri.py și tensiune.py.
python uneste_stiri.py <folderul modelului>
Pornește de la grupurile făcute pe cuvinte și nu le desparte niciodată. Le unește doar când asemănarea trece de prag:
0,7 x sensul titlurilor (modelul) + 0,3 x cuvintele comune (TF-IDF). O pereche de știri singure e o singură măsurătoare, deci cere un prag mai mare
decât două grupuri, unde e o medie din multe (pragurile: algoritm/grupare/uniri.py, 30 dec. 2026)."""
import json, math, os, re, sys, unicodedata, numpy as np
from collections import Counter
W, LUNG = .3, 56; PRAG = (.56, .52, .49)   # două știri singure; una singură și un grup; două grupuri
SED = str.maketrans('ţşŢŞ', 'țșȚȘ')
STOP = set('care este sunt pentru dupa despre din prin sau mai fost fara intr intre cum cand unde catre asupra acest aceasta foarte doar video foto live update exclusiv romania romaniei roman romani anul spus spune spre pana inca decembrie 2026 ce cat ani lei noi noua noul zile azi marti luni'.split())
fara = lambda s: unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
def cuvinte(T):
    C = [Counter([w[:6] for w in re.findall(r'[a-z0-9]{3,}', fara(t)) if w not in STOP] * 3) for t in T]; df = Counter(w for c in C for w in c); ix = {w: i for i, w in enumerate(df)}; A = np.zeros((len(T), max(len(ix), 1)), np.float32)
    for i, c in enumerate(C):
        for w, n in c.items(): A[i, ix[w]] = (1 + math.log(n)) * math.log(len(T) / df[w])
    n = np.linalg.norm(A, axis=1, keepdims=True); A /= np.where(n == 0, 1, n); return A @ A.T
def sens(T, folder, lot=16):
    import ctranslate2; from tokenizers import Tokenizer
    e = ctranslate2.Encoder(folder, device='cpu', compute_type='int8', intra_threads=os.cpu_count() or 4); t = Tokenizer.from_file(folder + '/tokenizer.json'); t.enable_truncation(LUNG); t.no_padding()
    E = t.encode_batch([x.translate(SED) for x in T]); r = sorted(range(len(E)), key=lambda i: len(E[i].ids)); V = np.zeros((len(E), 768), np.float32)
    for k in range(0, len(r), lot):
        j = r[k:k + lot]; h = np.array(e.forward_batch([E[i].ids for i in j], token_type_ids=[E[i].type_ids for i in j]).last_hidden_state, dtype=np.float32)
        for n, i in enumerate(j): V[i] = h[n, :len(E[i].ids)].mean(0)
    V /= np.linalg.norm(V, axis=1, keepdims=True) + 1e-9; return V @ V.T
def uneste(S, g, prag=PRAG):
    """La fiecare pas unește cele două grupuri care trec cel mai mult de pragul lor."""
    n = len(g); A = np.zeros((n, len(S)), np.float32)
    for k, x in enumerate(g): A[k, x] = 1
    m = A.sum(1); Q = A @ S @ A.T; g = [list(x) for x in g]; viu = np.ones(n, bool)
    while viu.sum() > 1:
        V = np.where(viu[:, None] & viu[None], Q / np.outer(m, m) - np.array(prag)[(m[:, None] > 1).astype(int) + (m[None] > 1)], -9); np.fill_diagonal(V, -9); i, j = np.unravel_index(V.argmax(), V.shape)
        if V[i, j] <= 0: break
        Q[i] += Q[j]; Q[:, i] += Q[:, j]; m[i] += m[j]; g[i] += g[j]; viu[j] = False
    return [x for k, x in enumerate(g) if viu[k]]
def grupuri(G, folder):
    A = [a for x in G for a in x]; T = [a['t'] for a in A]; g = []; k = 0
    for x in G: g.append(list(range(k, k + len(x)))); k += len(x)
    return A, uneste((1 - W) * sens(T, folder) + W * cuvinte(T), g)
def main(folder):
    out = json.load(open('stiri.json', encoding='utf-8')); G = out['grupuri']
    if len(G) < 2: return
    A, N = grupuri(G, folder); assert sorted(i for x in N for i in x) == list(range(len(A)))
    # subiectul mare („Ucraina”, „Uniunea Europeană”) stă pe primul titlu al grupului; îl păstrăm dacă ținea de cel puțin jumătate din titluri
    deUnde = {a['id']: (len(x), x[0].get('k')) for x in G for a in x}; R = []
    for x in N:
        x = sorted((A[i] for i in x), key=lambda a: a['d'], reverse=True); c = Counter(k for a in x for k in deUnde[a['id']][1] or []); k = [q for q, v in c.most_common(2) if v >= len(x) / 2]
        for a in x: a.pop('k', None)
        if k: x[0]['k'] = k
        R.append(x)
    R.sort(key=lambda g: (len({a['s'] for a in g}), max(a['d'] for a in g)), reverse=True); out['grupuri'] = R
    json.dump(out, open('stiri.json.nou', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); os.replace('stiri.json.nou', 'stiri.json')   # ori fișierul întreg, ori cel vechi
    print(len(A), 'titluri:', len(G), 'subiecte ->', len(R))
if __name__ == '__main__': main(sys.argv[1])
