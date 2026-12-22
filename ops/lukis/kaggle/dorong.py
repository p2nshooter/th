# Pushes the prepared kernel to a private Kaggle GPU notebook of this repository's own Kaggle account, waits, and
# downloads its output. Usage: python3 dorong.py <kernel.py> <out dir>. Account name is never printed (public repo).
import json, os, re, sys, tempfile, time
from pathlib import Path
code, out = sys.argv[1], sys.argv[2]
m = re.search(r'KGAT_[A-Za-z0-9]+', os.environ.get('KAGGLE_API_TOKEN', ''))
if os.environ.get('KAGGLE_USERNAME') and os.environ.get('KAGGLE_KEY'):
    os.environ.pop('KAGGLE_API_TOKEN', None)  # owner, 22 Dec 2026: th's own account is set as username + key; that pair wins
elif m: os.environ['KAGGLE_API_TOKEN'] = m.group(0)
else: os.environ.pop('KAGGLE_API_TOKEN', None)
from kaggle.api.kaggle_api_extended import KaggleApi
api = KaggleApi(); api.authenticate(); user = api.get_config_value('username') or os.environ.get('KAGGLE_USERNAME', '')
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
for f in Path(out).glob('*.log'):
    try:
        for line in json.loads(f.read_text())[-40:]:
            t = line.get('data', '').rstrip()
            if t: print('  |', t[:300])
    except Exception: pass
print(f'kaggle: finished with {status} after {int((time.time()-t0)/60)} min')
