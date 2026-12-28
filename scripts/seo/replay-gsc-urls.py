#!/usr/bin/env python3
"""Replay URLs from a Search Console Table.csv and record status + redirect chain.
Only sends GET requests. Paths are replayed against BASE_URL, whatever host the
export lists. Use a delay on a live site to stay under rate limits.

usage: python3 scripts/seo/replay-gsc-urls.py Table.csv https://staging.example out.csv 0.5"""
import collections,csv,sys,time,http.client,urllib.parse as u,ssl,re
from concurrent.futures import ThreadPoolExecutor
src,base,out=sys.argv[1:4]; delay=float(sys.argv[4]) if len(sys.argv)>4 else 0
B=u.urlsplit(base)
def enc(x): return u.quote(x,safe="/%&$=?:@+,;!*'()-._~")
def get(target):
    C=http.client.HTTPSConnection if B.scheme=='https' else http.client.HTTPConnection
    c=C(B.netloc,timeout=40)
    c.request('GET',target,headers={'User-Agent':'Mozilla/5.0 (compatible; seo-replay/1.0; Googlebot-Smartphone-simulation)'})
    r=c.getresponse(); body=r.read().decode('utf-8','replace'); c.close()
    return r.status,r.getheader('location'),body
def check(url):
    p=u.urlsplit(url.strip()); t=enc(p.path or '/')+(('?'+enc(p.query)) if p.query else '')
    chain=[];body=''
    try:
        for _ in range(8):
            s,loc,body=get(t); chain.append(str(s))
            if s not in (301,302,307,308) or not loc: break
            l=u.urlsplit(loc); t=enc(l.path)+(('?'+l.query) if l.query else '')
    except Exception as e: chain.append('ERR:'+type(e).__name__)
    noindex='yes' if re.search(r'<meta[^>]+name="robots"[^>]+noindex',body) else ''
    m=re.search(r'<link[^>]+rel="canonical"[^>]+href="([^"]*)"',body)
    time.sleep(delay)
    return [url,' > '.join(chain),u.unquote(t),noindex,m.group(1) if m else '']
rows=[r['URL'] for r in csv.DictReader(open(src,encoding='utf-8-sig'))]
with ThreadPoolExecutor(1 if delay else 8) as ex: res=list(ex.map(check,rows))
w=csv.writer(open(out,'w',encoding='utf-8')); w.writerow(['url','status_chain','final_path','noindex','canonical']); w.writerows(res)
summary=collections.Counter((r[1],r[3]) for r in res)
for (chain,noindex),n in summary.most_common(): print(n,chain,'noindex' if noindex else '')
