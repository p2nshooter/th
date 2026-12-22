# Pushes the prepared kernel to a private Kaggle GPU notebook of this repository's own Kaggle account, waits, and
# downloads its output. Usage: python3 dorong.py <kernel.py> <out dir>. Account name is never printed (public repo).
import json, os, re, sys, tempfile, time
from pathlib import Path
code, out = sys.argv[1], sys.argv[2]
# Kaggle has two kinds of key: the newer API token (starts with KGAT_) and the older key that goes with a username.
# Owner, 22 Dec 2026: an account may be set as username + key in either kind. Each way in is tried until one works.
nama = os.environ.get('KAGGLE_USERNAME', '').strip(); kunci = os.environ.get('KAGGLE_KEY', '').strip()
token_lain = os.environ.get('KAGGLE_API_TOKEN', '')
for k in ('KAGGLE_USERNAME', 'KAGGLE_KEY', 'KAGGLE_API_TOKEN'): os.environ.pop(k, None)
cara = []
if nama and kunci and not kunci.startswith('KGAT_'): cara.append({'KAGGLE_USERNAME': nama, 'KAGGLE_KEY': kunci})
for t in (kunci, token_lain):
    m = re.search(r'KGAT_[A-Za-z0-9]+', t)
    if m: cara.append({'KAGGLE_API_TOKEN': m.group(0)})
from kaggle.api.kaggle_api_extended import KaggleApi
api = None; user = ''
for c in cara:
    for k in ('KAGGLE_USERNAME', 'KAGGLE_KEY', 'KAGGLE_API_TOKEN'): os.environ.pop(k, None)
    os.environ.update(c)
    try:
        coba = KaggleApi(); coba.authenticate(); coba.kernels_list(mine=True, page_size=1)
        api = coba; user = coba.get_config_value('username') or nama; break
    except BaseException as e:
        print(f'kaggle: one way in was refused ({type(e).__name__})', flush=True)
if api is None: raise SystemExit('kaggle: this account\'s key was refused by Kaggle (check that the key is current)')
if not user: raise SystemExit('kaggle: no account (KAGGLE_USERNAME + KAGGLE_KEY or KAGGLE_API_TOKEN missing)')
import hashlib
lajur = os.environ.get('LAJUR', '1')
print(f'kaggle lane {lajur}: signed in, account fingerprint', hashlib.sha256(user.lower().encode()).hexdigest()[:10], flush=True)
slug = f'th-lukis-{lajur}-{time.strftime("%Y%m%d-%H%M", time.gmtime())}'
work = Path(tempfile.mkdtemp()); (work / 'run.py').write_text(Path(code).read_text())
(work / 'kernel-metadata.json').write_text(json.dumps({'id': f'{user}/{slug}', 'title': slug, 'code_file': 'run.py', 'language': 'python', 'kernel_type': 'script', 'is_private': True, 'enable_gpu': True, 'enable_internet': True, 'machine_shape': 'NvidiaTeslaT4'}))
until = time.time() + 4 * 3600  # wait for a free GPU slot (two at a time per account), as the film engine does
while True:
    r = api.kernels_push(str(work)); err = getattr(r, 'error', None)
    if not err: break
    if ('session count' in str(err) or 'Maximum batch GPU' in str(err)) and time.time() < until: print('kaggle: GPU slots busy, waiting', flush=True); time.sleep(180); continue
    if 'quota' in str(err).lower():  # this account's weekly GPU hours are used up; the numbers go back to the pool
        print('kaggle: weekly GPU quota of this account is used up, nothing to paint this time', flush=True); sys.exit(0)
    raise SystemExit(f'kaggle: push refused: {err}')
ref = f'{user}/{slug}'; print('kaggle: session started', flush=True); last = None; t0 = time.time()
while True:
    time.sleep(60)
    try: status = str(api.kernels_status(ref).status).split('.')[-1].lower()
    except Exception: status = 'unknown'
    if status != last: print(f'kaggle: {status} after {int((time.time()-t0)/60)} min', flush=True); last = status
    if status in ('complete', 'error', 'cancelacknowledged'): break
Path(out).mkdir(parents=True, exist_ok=True)
api.kernels_output(ref, out, quiet=True)
for f in Path(out).glob('*.log'):  # the notebook's own log: its last meaningful lines, so a failure can be read here
    try:
        baris = [x.get('data', '') for x in json.loads(f.read_text())]
    except Exception:
        baris = f.read_text(errors='replace').splitlines()
    isi = [t.rstrip().split('\r')[-1] for t in ''.join(baris).split('\n')]
    isi = [t for t in isi if t.strip() and 'NbConvertApp' not in t]
    for t in isi[-(150 if status != 'complete' else 40):]: print('  |', t[:300])
print(f'kaggle: finished with {status} after {int((time.time()-t0)/60)} min')
