from pathlib import Path
import zipfile,json,hashlib
root=Path(__file__).resolve().parents[1]
output=root/'dist';output.mkdir(exist_ok=True)
with zipfile.ZipFile(output/'FIELDWORK-theme.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted((root/'theme').rglob('*')):
  if p.is_file() and p.name!='.DS_Store':z.write(p,p.relative_to(root/'theme'))
with zipfile.ZipFile(output/'FIELDWORK-source.zip','w',zipfile.ZIP_DEFLATED) as z:
 for name in ['theme','data','docs','reports','tests','tools','preview','portfolio']:
  for p in sorted((root/name).rglob('*')):
   if p.is_file() and p.name!='.DS_Store' and 'recover-cached-deps' not in p.name:z.write(p,Path('FIELDWORK')/p.relative_to(root))
 for n in ['README.md','LICENSE','package.json','.gitignore','Start-FIELDWORK.command']:
  z.write(root/n,Path('FIELDWORK')/n)

with zipfile.ZipFile(output/'FIELDWORK-portfolio.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted((root/'portfolio').rglob('*')):
  if p.is_file():z.write(p,p.relative_to(root/'portfolio'))
 z.write(root/'docs/CASE-STUDY.md','CASE-STUDY.md')

manifest=[]
for p in output.glob('*.zip'):manifest.append({'name':p.name,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
(output/'manifest.json').write_text(json.dumps(manifest,indent=2));print(json.dumps(manifest,indent=2))
