#!/usr/bin/env python3
"""Rebuild the catalogue from the original homepage and existing landing pages.
Run from any directory; no third-party Python packages needed.
"""
from pathlib import Path
import re, json, html, hashlib
ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / 'content'
raw = (CONTENT / '_index.md').read_text(encoding='utf-8')

def plain(s):
    return html.unescape(re.sub(r'<[^>]*>', '', s)).replace('▾', '').strip()

def read(p): return p.read_text(encoding='utf-8')

def hrefs(s): return [html.unescape(u) for u in re.findall(r'href\s*=\s*["\']([^"\']+)["\']', s)]

def title_of(p):
    text = read(p)
    m = re.search(r'^title\s*:\s*(.+)$', text, re.M)
    if not m: return p.stem
    v = m.group(1).strip()
    if v.startswith('"'):
        try: return json.loads(v)
        except ValueError: pass
    return v.strip('"\'')

urls = {}
for p in CONTENT.rglob('*.md'):
    if p.name == '_index.md': continue
    path = p.relative_to(CONTENT).as_posix()
    url = '/' + path[:-3] + '/'
    urls[url] = dict(title=title_of(p), url=url, path=path)

def ref(u):
    u = u.split('#',1)[0].rstrip('/')+'/'
    if u not in urls: raise ValueError('无法匹配原始文章路径：'+u+'；请检查 content/_index.md 或作品目录页。')
    return urls[u].copy()

def children(e):
    if not e['path'].startswith('posts/'): return []
    text = read(CONTENT / e['path'])
    links = re.findall(r'(?:href="|\]\()(/stories/[^"\)]+)', text)
    return [ref(u) for u in dict.fromkeys(links)]

works=[]; groups={}; pages={}
virtual={'苹果':'apple','反进化':'anti-evolution','在水之涘':'waterside'}
short_at=raw.find('小型面包')
if short_at < 0: raise ValueError('原始首页找不到“小型面包”栏目标记。')
for match in re.finditer(r'<details\b[^>]*>(.*?)</details\s*>',raw,re.S|re.I):
    block=match.group(1)
    sm=re.search(r'<summary\b[^>]*>(.*?)</summary\s*>',block,re.S|re.I)
    if not sm: continue
    title=plain(sm.group(1)); h=hrefs(sm.group(1))
    summary=re.search(r'<blockquote\b[^>]*>(.*?)</blockquote\s*>',block,re.S|re.I)
    summ=summary.group(1).strip() if summary else ''
    if h:
        entry=ref(h[0]); ch=children(entry)
    else:
        slug=virtual.get(title,hashlib.sha256(title.encode()).hexdigest()[:12]); path='works/'+slug+'.md'; url='/works/'+slug+'/'
        entry=dict(title=title,url=url,path=path); ch=[ref(u) for u in hrefs(block) if u.startswith(('/posts/','/stories/'))]
        p=CONTENT/path;p.parent.mkdir(parents=True,exist_ok=True)
        p.write_text('---\ntitle: '+json.dumps(title,ensure_ascii=False)+'\n---\n\n'+summ+'\n',encoding='utf-8')
    works.append(dict(**entry,column='long' if match.start()<short_at else 'short',summary=summ,chapters=ch))
    if ch: groups[entry['path']]=dict(entry=entry,chapters=ch,parent=None)
    for c in ch:
        sub=children(c)
        if sub: groups[c['path']]=dict(entry=c,chapters=sub,parent=entry)
for path,g in groups.items():
    e=g['entry']; ch=g['chapters']; parent=g['parent']
    pages[path]=dict(title=e['title'],entry_url=e['url'],is_entry=True,chapters=ch,number=0,prev='',next=ch[0]['url'],parent=parent)
    for i,c in enumerate(ch):
        if c['path'] in groups: continue
        pages[c['path']]=dict(title=e['title'],entry_url=e['url'],is_entry=False,chapters=ch,number=i+1,prev=ch[i-1]['url'] if i else '',next=ch[i+1]['url'] if i+1<len(ch) else '',parent=parent)
profile=raw.split('## 🍔 关于我 🍔',1)[1].split('## 🥯',1)[0].strip().removesuffix('<br>').strip()
result=dict(works=works,pages=pages,profile=profile,slogan='面包的内核是发酵',pairing='陈楚生&王栎鑫（暂时只有这个款式）：')
out=ROOT/'data/archive.json';out.parent.mkdir(exist_ok=True);out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'已生成 {len(works)} 个作品条目、{len(groups)} 个章节目录、{len(pages)} 条阅读导航。')
