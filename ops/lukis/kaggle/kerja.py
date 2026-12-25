# th paintings on a free Kaggle GPU (T4 x2), this repository's own Kaggle account. Open models only:
#   story: Qwen2.5-7B-Instruct (Apache-2.0, 4-bit) · painting: SDXL base 1.0 (CreativeML Open RAIL++-M) with the
#   SDXL-Lightning 4-step LoRA (ByteDance, OpenRAIL++). One work per job: title + story (Indonesian, English) + painting.
# The jobs are written into this file by ops/lukis/kaggle.mjs (JOBS below). Output: /kaggle/working/out/<domain>/<n>.*
import os, sys, json, time, re, subprocess, gc, traceback, random
T0 = time.time()
def log(*a): print(f'[{int(time.time()-T0):5d}s]', *a, flush=True)
import urllib.request
try:
    urllib.request.urlopen('https://huggingface.co/api/models/Qwen/Qwen2.5-7B-Instruct', timeout=20).read(64)
except Exception as e:
    # Kaggle gives a notebook internet only on an account whose phone number is verified (Settings > Phone verification)
    log('NO INTERNET in this Kaggle session:', type(e).__name__, '- verify the phone number of this repository\'s Kaggle account, then run again')
    sys.exit(3)
subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'diffusers>=0.32', 'accelerate', 'bitsandbytes>=0.43', 'transformers>=4.45', 'peft'], check=False)
# Kaggle's image ships torchao 0.10; current peft refuses any torchao older than 0.16 and then cannot load the
# SDXL-Lightning LoRA (lanes 2 and 3 failed this way on 24 Dec 2026, after an hour of stories). peft only uses
# torchao when it is installed, so it is removed before diffusers and peft are imported.
subprocess.run([sys.executable, '-m', 'pip', 'uninstall', '-y', '-q', 'torchao'], check=False)
import torch
from pathlib import Path
from PIL import Image
JOBS = json.loads(r'''__JOBS__''')
BATAS_DETIK = float(os.environ.get('BATAS_DETIK', '0') or 0) or __BATAS_DETIK__
OUT = Path('/kaggle/working/out'); OUT.mkdir(parents=True, exist_ok=True)
log('jobs', len(JOBS), 'gpus', torch.cuda.device_count())

SUDUT = ['at dawn', 'in golden afternoon light', 'at dusk', 'under moonlight', 'in soft overcast light', 'in dramatic chiaroscuro', 'in misty morning air', 'under a stormy sky', 'in candle-warm light', 'in crisp winter light']
PANDANG = ['an intimate close view', 'a sweeping panorama', 'a low heroic viewpoint', 'a high bird\'s-eye view', 'a balanced frontal composition', 'a diagonal dynamic composition', 'a centred symmetrical composition', 'a layered deep-perspective scene', 'a quiet still-life arrangement', 'an off-centre contemplative composition']
MEDIUM = ['oil on canvas', 'watercolour on paper', 'gouache', 'egg tempera on panel', 'impasto oil', 'oil glazes on linen', 'pastel on toned paper', 'acrylic on canvas', 'ink and wash', 'encaustic']

def arah(j):
    r = random.Random(j['n'] * 7919 + len(j['domain']))
    return f"{r.choice(SUDUT)}, {r.choice(PANDANG)}, {r.choice(MEDIUM)}"

# ---------------------------------------------------------------- 1) stories and painting briefs
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
MID = 'Qwen/Qwen2.5-7B-Instruct'
tok = AutoTokenizer.from_pretrained(MID); tok.padding_side = 'left'
llm = AutoModelForCausalLM.from_pretrained(MID, quantization_config=BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_compute_dtype=torch.float16, bnb_4bit_quant_type='nf4'), device_map={'': 1 if torch.cuda.device_count() > 1 else 0})
SISTEM = 'You are the chief curator of a museum of one-of-one fine art. You design original paintings of the highest museum quality and write their wall texts with restraint and depth. You never name or imitate any artist, brand, character or real person, never depict sacred figures, never invent historical facts, and never ask for text, letters, logos, frames or signatures in an image.'
def minta(j):
    return (f"Museum: {j['brand']} — {j['tagline']}. {j['konsep']} Colour world: {j['warna']}.\n"
            f"Gallery: {j['galeri']} — theme: {j['tema']}.\n"
            f"Titles already in this gallery (the new work must differ completely in subject and idea): {' · '.join(j['dipakai'][-60:]) or 'none yet'}.\n"
            f"Direction for this work: {arah(j)}. Work number {j['n']}.\n"
            'Design ONE new original painting faithful to the theme. Return ONLY JSON: {"title_en": "...", "title_id": "the same title in natural Indonesian", '
            '"story_en": "70-100 words of museum wall text: what the work shows and what it evokes; no prices, no invented facts or people", '
            '"story_id": "the same story in natural, elegant Indonesian", '
            '"prompt": "a precise visual brief for the painting, 50-90 words: subject, composition, light, palette, brushwork, mood, medium; invented figures only; no text, letters, frame or signature", '
            '"medium": "the medium, e.g. oil on canvas", "palette": "three or four colour names, comma separated", "mood": "two mood words, comma separated", "era": "the age or epoch it evokes, a few words", "subject": "at most 60 characters"}')
def json_dari(t):
    m = re.search(r'\{[\s\S]*\}', t.replace('```json', '').replace('```', ''))
    try: return json.loads(m.group(0)) if m else None
    except Exception: return None
desain = {}
ALASAN = {}
B = 16
sisa = list(JOBS)
for putar in range(3):
    if not sisa: break
    gagal = []
    for i in range(0, len(sisa), B):
        if BATAS_DETIK and time.time() - T0 > BATAS_DETIK * 0.45: break
        grup = sisa[i:i + B]
        teks = [tok.apply_chat_template([{'role': 'system', 'content': SISTEM}, {'role': 'user', 'content': minta(j)}], tokenize=False, add_generation_prompt=True) for j in grup]
        enc = tok(teks, return_tensors='pt', padding=True).to(llm.device)
        with torch.no_grad():
            o = llm.generate(**enc, max_new_tokens=1400, do_sample=True, temperature=0.9, top_p=0.95, pad_token_id=tok.eos_token_id)
        for j, ids in zip(grup, o):
            mentah = tok.decode(ids[enc['input_ids'].shape[1]:], skip_special_tokens=True)
            d = json_dari(mentah)
            alasan = ('no-json' if not d else 'missing-field' if not all(d.get(k) for k in ('title_en', 'title_id', 'story_en', 'story_id', 'prompt'))
                      else 'short-story' if len(str(d['story_en']).split()) < 40 or len(str(d['story_id']).split()) < 32
                      else 'title-used' if str(d['title_en']).lower() in {x.lower() for x in j['dipakai']} else '')
            if alasan:
                ALASAN[alasan] = ALASAN.get(alasan, 0) + 1
                if ALASAN[alasan] <= 2: log('rejected', alasan, len(ids) - enc['input_ids'].shape[1], 'tokens:', repr(mentah[:240]))
            if not alasan:
                desain[(j['domain'], j['n'])] = d
                for k in JOBS:
                    if k['domain'] == j['domain'] and k['galeri'] == j['galeri']: k['dipakai'].append(d['title_en'])
            else: gagal.append(j)
        log('designs', len(desain), '/', len(JOBS), ALASAN)
    sisa = gagal
del llm; gc.collect(); torch.cuda.empty_cache()

# ---------------------------------------------------------------- 2) paintings
from diffusers import StableDiffusionXLPipeline, EulerDiscreteScheduler
from huggingface_hub import hf_hub_download
pipe = StableDiffusionXLPipeline.from_pretrained('stabilityai/stable-diffusion-xl-base-1.0', torch_dtype=torch.float16, variant='fp16', use_safetensors=True).to('cuda:0')
pipe.load_lora_weights(hf_hub_download('ByteDance/SDXL-Lightning', 'sdxl_lightning_4step_lora.safetensors')); pipe.fuse_lora()
pipe.scheduler = EulerDiscreteScheduler.from_config(pipe.scheduler.config, timestep_spacing='trailing')
pipe.set_progress_bar_config(disable=True)
AKHIR = 'Museum-quality fine art painting, the whole canvas filled edge to edge with paint, visible brushwork and canvas texture, masterful composition, harmonious colour, no text, no letters, no signature, no watermark, no frame, no border'
jadi = 0
for j in JOBS:
    if BATAS_DETIK and time.time() - T0 > BATAS_DETIK: log('time limit reached'); break
    d = desain.get((j['domain'], j['n']))
    if not d: continue
    try:
        g = torch.Generator('cuda:0').manual_seed(j['n'] % 2147483647)
        img = pipe(prompt=f"{d['prompt']}. {AKHIR}", width=1024, height=1024, num_inference_steps=4, guidance_scale=0, generator=g).images[0]
        if sum(img.resize((8, 8)).convert('L').getdata()) < 64: continue  # black frame
        tujuan = OUT / j['domain']; tujuan.mkdir(exist_ok=True)
        img.save(tujuan / f"{j['n']}.webp", 'WEBP', quality=84)
        img.resize((400, 400), Image.LANCZOS).save(tujuan / f"{j['n']}-k.webp", 'WEBP', quality=80)
        (tujuan / f"{j['n']}.json").write_text(json.dumps({'judul_en': d['title_en'][:120], 'judul_id': d['title_id'][:120], 'narasi_en': d['story_en'][:1400], 'narasi_id': d['story_id'][:1400], 'sifat': {k2: str(d.get(k1) or '')[:80] for k1, k2 in (('medium', 'gaya'), ('palette', 'palet'), ('mood', 'suasana'), ('era', 'era'), ('subject', 'subjek'))}, 'dilukis': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}, ensure_ascii=False))
        jadi += 1
        if jadi % 50 == 0: log('paintings', jadi)
    except Exception:
        traceback.print_exc()
log('done', jadi, 'paintings')
