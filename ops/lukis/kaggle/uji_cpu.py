# Probe of what a Kaggle account can do without a verified phone number (owner, 25 Dec 2026: „Coba yg tidak terverifikasi
# apakah bisa di pakai CPU nya, biar bisa manfaat semuanya“). Such a notebook has no internet, so it can only use what
# Kaggle mounts for it: the Python packages of the Kaggle image and public models attached as model_sources.
# Pushes one small CPU notebook that reports: GPUs seen, internet, packages present, the attached model's files, and the
# time to write one short text with a small open model (Qwen2.5, Apache-2.0) read from /kaggle/input.
# Usage: KAGGLE_API_TOKEN=… python3 uji_cpu.py <lane name>. The account name is never printed (public repository).
import hashlib, json, os, re, sys, tempfile, time
from pathlib import Path
nama = sys.argv[1] if len(sys.argv) > 1 else 'x'
m = re.search(r'KGAT_[A-Za-z0-9_\-]+', os.environ.get('KAGGLE_API_TOKEN', ''))
for k in ('KAGGLE_USERNAME', 'KAGGLE_KEY', 'KAGGLE_API_TOKEN', 'KAGGLE_CONFIG_DIR'): os.environ.pop(k, None)
if not m: print(f'{nama}: no token set'); sys.exit(0)
os.environ['KAGGLE_API_TOKEN'] = m.group(0); os.environ['KAGGLE_CONFIG_DIR'] = tempfile.mkdtemp()
from kaggle.api.kaggle_api_extended import KaggleApi
try:
    api = KaggleApi(); api.authenticate(); api.kernels_list(mine=True, page_size=1); user = api.get_config_value('username') or ''
except BaseException as e:
    print(f'{nama}: token refused ({type(e).__name__})'); sys.exit(0)
print(f'{nama}: signed in, account fingerprint', hashlib.sha256(user.lower().encode()).hexdigest()[:10], flush=True)

KODE = r'''
import os, time, json, glob, importlib, urllib.request
t0 = time.time(); hasil = {}
try:
    import torch; hasil['gpu'] = torch.cuda.device_count(); hasil['torch'] = torch.__version__
except Exception as e: hasil['gpu'] = f'no torch ({type(e).__name__})'
try: urllib.request.urlopen('https://huggingface.co', timeout=10); hasil['internet'] = True
except Exception: hasil['internet'] = False
hasil['cpu'] = os.cpu_count()
try: hasil['ram_gb'] = round(os.sysconf('SC_PAGE_SIZE') * os.sysconf('SC_PHYS_PAGES') / 2**30, 1)
except Exception: pass
hasil['paket'] = {p: bool(importlib.util.find_spec(p)) for p in ['transformers', 'diffusers', 'accelerate', 'PIL', 'cv2', 'sklearn', 'llama_cpp', 'onnxruntime', 'peft']}
cfg = sorted(glob.glob('/kaggle/input/**/config.json', recursive=True))
hasil['model'] = [c.replace('/kaggle/input/', '') for c in cfg][:6]
if cfg and hasil['paket']['transformers']:
    try:
        from transformers import AutoTokenizer, AutoModelForCausalLM
        d = os.path.dirname(cfg[0]); t1 = time.time()
        tok = AutoTokenizer.from_pretrained(d); llm = AutoModelForCausalLM.from_pretrained(d, torch_dtype='auto')
        hasil['muat_detik'] = round(time.time() - t1, 1)
        teks = tok.apply_chat_template([{'role': 'user', 'content': 'Tulis satu kalimat pendek tentang lukisan senja di istana emas.'}], tokenize=False, add_generation_prompt=True)
        enc = tok(teks, return_tensors='pt'); t2 = time.time()
        o = llm.generate(**enc, max_new_tokens=60, do_sample=False)
        n = o.shape[1] - enc['input_ids'].shape[1]
        hasil['token_per_detik'] = round(n / (time.time() - t2), 2)
        hasil['contoh'] = tok.decode(o[0][enc['input_ids'].shape[1]:], skip_special_tokens=True)[:200]
    except Exception as e: hasil['tulis_galat'] = f'{type(e).__name__}: {str(e)[:200]}'
hasil['detik'] = round(time.time() - t0, 1)
os.makedirs('/kaggle/working', exist_ok=True)
json.dump(hasil, open('/kaggle/working/hasil.json', 'w'))
print('HASIL', json.dumps(hasil, ensure_ascii=False))
'''
MODEL = ['qwen-lm/qwen2.5/transformers/0.5b-instruct/1', 'qwen-lm/qwen2.5/Transformers/0.5b-instruct/1']
slug = f'th-uji-cpu-{nama}-{time.strftime("%Y%m%d-%H%M", time.gmtime())}'
work = Path(tempfile.mkdtemp()); (work / 'run.py').write_text(KODE)
pakai = None
for sumber in [*([x] for x in MODEL), []]:
    (work / 'kernel-metadata.json').write_text(json.dumps({'id': f'{user}/{slug}', 'title': slug, 'code_file': 'run.py', 'language': 'python', 'kernel_type': 'script', 'is_private': True, 'enable_gpu': False, 'enable_internet': False, 'model_sources': sumber}))
    try:
        r = api.kernels_push(str(work)); err = getattr(r, 'error', None)
    except BaseException as e: err = f'{type(e).__name__}: {str(e)[:200]}'
    if not err: pakai = sumber; break
    print(f'{nama}: push with model {sumber or "none"} refused: {str(err)[:200]}', flush=True)
if pakai is None: print(f'{nama}: no CPU notebook could be started'); sys.exit(0)
print(f'{nama}: CPU notebook started (model attached: {bool(pakai)})', flush=True)
ref = f'{user}/{slug}'; t0 = time.time(); status = ''
while time.time() - t0 < 40 * 60:
    time.sleep(30)
    try: status = str(api.kernels_status(ref).status).split('.')[-1].lower()
    except Exception: status = 'unknown'
    if status in ('complete', 'error', 'cancelacknowledged'): break
print(f'{nama}: notebook {status} after {int((time.time()-t0)/60)} min', flush=True)
out = Path(tempfile.mkdtemp())
try:
    api.kernels_output(ref, str(out), quiet=True)
    h = out / 'hasil.json'
    print(f'{nama}: RESULT', h.read_text() if h.exists() else '(no result file)')
    if not h.exists():
        for f in out.glob('*.log'): print(f.read_text(errors='replace')[-2000:])
except Exception as e: print(f'{nama}: output not readable ({type(e).__name__})')
