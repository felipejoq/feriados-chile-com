"""Compare prerendered page semantics, excluding scripts, CSS and hydration IDs.
Usage: python3 scripts/compare-built-pages.py BEFORE_ASSETS AFTER_ASSETS
Uses only Python standard library. Not a visual or browser interaction test.
"""
from html.parser import HTMLParser
from pathlib import Path
import json,sys,difflib
class Page(HTMLParser):
 def __init__(self):
  super().__init__(); self.items=[]; self.hidden=None; self.ld=False
 def handle_starttag(self,tag,attrs):
  attrs=dict(attrs)
  if tag in ('script','style'):
   self.hidden=tag;self.ld=attrs.get('type')=='application/ld+json';return
  if self.hidden:return
  if tag in ('astro-island','astro-slot','link') and (tag!='link' or attrs.get('rel')!='canonical'):return
  stable={k:v for k,v in attrs.items() if k in ('href','src','alt','name','content','type','value','min','max','selected','checked','disabled','placeholder','role','aria-label','aria-live','class','style','viewBox','d')}
  self.items.append([tag,stable])
 def handle_endtag(self,tag):
  if self.hidden==tag:self.hidden=None;self.ld=False
 def handle_data(self,data):
  if self.ld:self.items.append(['jsonld',json.loads(data)])
  elif not self.hidden and data.strip():self.items.append(['text',' '.join(data.split())])
def scan(root):
 out={}
 for f in Path(root).rglob('*.html'):
  p=Page();p.feed(f.read_text());out[str(f.relative_to(root))]=p.items
 return out
before=scan(sys.argv[1]);after=scan(sys.argv[2]);errors=[]
for path in sorted(before.keys()|after.keys()):
 if before.get(path)!=after.get(path):
  errors.append(path)
  a=json.dumps(before.get(path),ensure_ascii=False,indent=1).splitlines();b=json.dumps(after.get(path),ensure_ascii=False,indent=1).splitlines()
  print('\n'.join(list(difflib.unified_diff(a,b,fromfile=path+' before',tofile=path+' after'))[:100]))
print(json.dumps({'before':len(before),'after':len(after),'changed':errors},ensure_ascii=False))
sys.exit(bool(errors))
