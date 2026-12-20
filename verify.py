"""Run with Python 3.9+. Rebuild the input and calculate independent reference results."""
from pathlib import Path
import csv, json, re, html, math
base=Path(__file__).resolve().parent
with (base/'movies.csv').open(encoding='utf-8-sig',newline='') as f:
    source=list(csv.DictReader(f))
assert len(source)==1794 and len({r['imdb'] for r in source})==1794
assert all(re.fullmatch('tt[0-9]+',r['imdb']) and 1970<=int(r['year'])<=2013 for r in source)
print('Independent Python reference results, not an Atlas transcript')
print('Source rows and distinct film IDs: 1794. Invalid ID patterns and year ranges: 0.')
selected=[r for r in source if 2004<=int(r['year'])<=2013]
assert len(selected)==1007
rows=[];clean=[]
for r in selected:
    assert r['title'].strip() and r['budget_2013$'].isdigit() and int(r['budget_2013$'])>0
    g=r['domgross_2013$']
    assert g=='#N/A' or (g.isdigit() and int(g)>=0)
    row=dict(_id=r['imdb'],title=html.unescape(r['title']).strip(),year=int(r['year']),
             budget=int(r['budget_2013$']),gross=None if g=='#N/A' else int(g))
    rows.append(row)
    if row['gross'] is not None: clean.append(row)
assert len(clean)==992 and len(set(r['_id'] for r in clean))==992
assert all(2004<=r['year']<=2013 and r['budget']>0 and r['gross']>=0 for r in clean)
print('Outside period: 787. In scope: 1007. Unavailable adjusted domestic gross: 15. Complete: 992.')
print('Excluded film IDs:',', '.join(r['_id'] for r in rows if r['gross'] is None))
print('Nonstandard ID lengths retained as unique source labels:',[r['_id'] for r in rows if len(r['_id'])!=9])
for field in ['budget','gross']:
    values=[r[field] for r in clean]
    print(field,'range in 2013 USD:',min(values),max(values))
print('Question 1: lower bound USD, films, below budget, percent')
n=miss=0
for lo,hi in [(0,25000000),(25000000,100000000),(100000000,math.inf)]:
    a=[r for r in clean if lo<=r['budget']<hi]
    m=sum(r['gross']<r['budget'] for r in a)
    print(lo,len(a),m,round(100*m/len(a),2))
    n+=len(a);miss+=m
assert n==992 and miss==433==sum(r['gross']<r['budget'] for r in clean)
print('Question 2: first year, films, top count, top gross, total gross, percent')
total=count=0
for start in [2004,2009]:
    a=sorted([r for r in clean if start<=r['year']<start+5],key=lambda r:(-r['gross'],r['_id']))
    k=math.ceil(len(a)/10)
    head=sum(r['gross'] for r in a[:k]);allgross=sum(r['gross'] for r in a)
    print(start,len(a),k,head,allgross,round(100*head/allgross,2))
    total+=allgross;count+=len(a)
assert count==n and total==sum(r['gross'] for r in clean)==73998624218
print('PASS: 992 films, 433 below production budget, combined domestic gross USD 73,998,624,218.')
(base/'films.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1)+'\n',encoding='utf-8')
