"""Render narration entirely offline with installed macOS voices."""
from pathlib import Path
import hashlib,json,subprocess
import imageio_ffmpeg
root=Path(__file__).resolve().parents[1]
story=json.loads((root/'video/story.json').read_text())
for lang,voice,speed in [('zh','Tingting',175),('en','Samantha',157)]:
 d=root/'video/audio'/lang;d.mkdir(exist_ok=True,parents=True)
 for scene in story:
  for i,unit in enumerate(scene['units']):
   dest=d/f'{scene["id"]}-{i}.mp3';words=unit[lang]
   digest=hashlib.sha256(f'{voice}{speed}{words}'.encode()).hexdigest()
   desc=dest.with_suffix('.json')
   if desc.exists() and dest.exists() and json.loads(desc.read_text())['digest']==digest:continue
   tmp=root/'.qa'/f'voice-{lang}.aiff';tmp.parent.mkdir(exist_ok=True)
   subprocess.run(['say','-v',voice,'-r',str(speed),'-o',str(tmp),words],check=True,timeout=15)
   assert tmp.stat().st_size>10000, tmp
   subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-y','-loglevel','error','-i',str(tmp),'-ar','24000','-ac','1','-b:a','112k',str(dest)],check=True)
   desc.write_text(json.dumps(dict(voice=voice,digest=digest,text=words),ensure_ascii=False))
   print(dest.name,flush=True)
