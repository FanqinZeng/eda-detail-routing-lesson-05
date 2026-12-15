"""Build indexed bilingual speech tracks with macOS say, using the lesson voices."""
from pathlib import Path
import hashlib, json, subprocess
import imageio_ffmpeg
import numpy as np

root = Path(__file__).resolve().parents[1]
out = root/'site/media'
cache = root/'.cache/commentary'
cache.mkdir(exist_ok=True, parents=True)
ff = imageio_ffmpeg.get_ffmpeg_exe()
rate = 24000
phrases = json.loads(subprocess.check_output([
    'node','--input-type=module','-e',
    "import {phrases} from './site/assets/explain.mjs';console.log(JSON.stringify(phrases))"
], cwd=root))

def decode(path):
    return np.frombuffer(subprocess.check_output([ff, '-v','error','-i',str(path),
        '-ac','1','-ar',str(rate),'-f','s16le','-']), dtype='<i2')

for col, (lang,voice,speed) in enumerate([('zh','Tingting',183),('en','Samantha',163)]):
    index = {}
    stream = bytearray()
    for key, pair in phrases.items():
        words = pair[col]
        digest = hashlib.sha256(f'{voice}{speed}{words}'.encode()).hexdigest()
        wav = cache/(digest+'.aiff')
        if not wav.exists() or wav.stat().st_size <= 10000:
            subprocess.run(['say','-v',voice,'-r',str(speed),'-o',str(wav),words],check=True,timeout=22)
        samples = decode(wav).astype(float)
        audible = np.flatnonzero(abs(samples)>100)
        assert len(audible)>2000, key
        samples = samples[max(0,audible[0]-1800):audible[-1]+2700]
        gain = min(31000/max(abs(samples)), 2700/np.sqrt(np.mean(samples**2)))
        chunk = np.pad((samples*gain).astype('<i2'), (2400,3300))
        index[key] = [len(stream)//2,len(chunk)]
        stream.extend(chunk.tobytes())
        if len(index)%10==0: print(root.name,lang,len(index),len(phrases),flush=True)
    target = out/f'commentary.{lang}.mp3'
    subprocess.run([ff,'-y','-v','error','-f','s16le','-ac','1','-ar',str(rate),
                    '-i','-','-b:a','64k',str(target)],input=stream,check=True)
    audio = decode(target).astype(float)
    assert len(audio)==len(stream)//2
    for key,(offset,length) in index.items():
        assert np.sqrt(np.mean(audio[offset:offset+length]**2))>350, key
    (out/f'commentary.{lang}.json').write_text(json.dumps({'rate':rate,'clips':index,
        'audioSHA256':hashlib.sha256(target.read_bytes()).hexdigest(),
        'scriptSHA256':hashlib.sha256('\n'.join(pair[col] for pair in phrases.values()).encode()).hexdigest()},indent=1)+'\n')
    print(target.name,len(index),target.stat().st_size,flush=True)
