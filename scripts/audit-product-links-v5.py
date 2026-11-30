import sys
sys.stdout.reconfigure(encoding="utf-8",errors="replace")
import json,requests,pathlib,re,time
from urllib.parse import urlparse
root = pathlib.Path(__file__).resolve().parents[2] / 'image-research-v5'
root.mkdir(exist_ok=True)
p=json.load(open('src/data/accessories.json',encoding='utf8'));a=json.load(open('src/data/product-image-audit.json',encoding='utf8'));out=json.loads((root/'second-pass-sources.json').read_text()) if (root/'second-pass-sources.json').exists() else {}
s=requests.Session();s.headers['User-Agent']='Mozilla/5.0'
for q in p:
 if a[q['id']]['status']=='verified' or q['id'] in out:continue
 urls=sorted(set(q['urls']),key=lambda u:'/products/' not in u)
 result=[]
 for u in urls[:3]:
  try:
   r=s.get(u,timeout=12); target=r.url.split('?')[0]; record={'originalUrl':u,'finalUrl':r.url,'httpStatus':r.status_code}
   if '/products/' in target:
    js=s.get(target+'.js',timeout=12)
    try:
     d=js.json()
     if 'images' in d:
      record.update(title=d.get('title'),description=d.get('description'),variants=d.get('variants'),images=d.get('images'),media=d.get('media'))
    except Exception: pass
   if not record.get('title'):
    title=re.search(r'<title[^>]*>(.*?)</title',r.text,re.S);record['title']=title.group(1).strip() if title else ''
   result.append(record)
   if record.get('images'):break
  except Exception as e:result.append({'originalUrl':u,'error':str(e)[:150]})
 out[q['id']]={'name':q['name'],'sources':result,'previousReason':a[q['id']]['note']}
 (root/'second-pass-sources.json').write_text(json.dumps(out,ensure_ascii=True,indent=2))
 print(len(out),q['id'],str(next((x.get('title') for x in result if x.get('images')), 'no verified gallery'))[:100],flush=True)
