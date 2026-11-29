#!/usr/bin/env python3
"""Build four Book Dash stories from verified local source PDFs; requires PyMuPDF, Pillow, edge-tts."""
import asyncio, json, re, sys, unicodedata
from pathlib import Path
import fitz, edge_tts
from PIL import Image

ROOT=Path(__file__).resolve().parents[2]
SOURCE=Path(sys.argv[1])
BOOKS={
 'egg':('Egg','egg.pdf',range(2,16),'https://bookdash.org/books/egg/','Mirna Lawrence, Megan Vermaak, Georgia Demertzis, Nabeela Kalla'),
 'who-is-our-friend':('Who is our friend?','friend.pdf',range(2,16),'https://bookdash.org/books/who-is-our-friend/','Jade Mathieson, Gerhard van Wyk, Lara De Groot, Zanri Kritzinger'),
 'catch-that-cat':('Catch That Cat!','cat-full.pdf',range(5,17),'https://bookdash.org/books/catch-that-cat/','Megan Pirie, Lindy Pelzl, Jessica Bailing, Sarah Heron'),
 'hippo-wants-to-dance':('Hippo Wants to Dance','hippo.pdf',range(5,17),'https://bookdash.org/books/hippo-wants-to-dance/','Sam Beckbessinger, Megan Andrews, Marisa Steyn, Ester Levinrad'),
}
ORDERS={7:[3,0,1,2],8:[2,0,1],9:[0,1,2,5,3,4],15:[3,0,1,2]}
def norm(s): return re.sub(r'[^\w]','',unicodedata.normalize('NFKC',s).replace('’',"'").lower())
async def synth(text,path):
 events=[]
 with path.open('wb') as f:
  async for chunk in edge_tts.Communicate(text,voice='en-US-AvaMultilingualNeural',boundary='WordBoundary').stream():
   if chunk['type']=='audio':f.write(chunk['data'])
   elif chunk['type']=='WordBoundary':events.append(chunk)
 return events
async def main():
 errors=[]
 for slug,(title,pdf,pages,url,credits) in BOOKS.items():
  doc=fitz.open(SOURCE/pdf); out=ROOT/'assets/book-dash'/slug;out.mkdir(parents=True,exist_ok=True); records=[]
  for num in pages:
   page=doc[num-1]; rotate=(slug=='catch-that-cat' and num==9)
   if rotate:page.set_rotation(90)
   pix=page.get_pixmap(matrix=fitz.Matrix(1.5,1.5),alpha=False);img=Image.frombytes('RGB',(pix.width,pix.height),pix.samples);image=out/f'page-{num:02}.webp';img.save(image,format='WEBP',quality=86,method=4)
   raw=page.get_text('words',sort=False);raw=[w for w in raw if not re.fullmatch(r'\d+/\d+',w[4]) and any(c.isalnum() for c in w[4])]
   order=ORDERS.get(num) if slug=='catch-that-cat' else None
   if order:
    rank={v:i for i,v in enumerate(order)};raw.sort(key=lambda w:(rank.get(w[5],len(rank)),w[6],w[7]))
   else:raw.sort(key=lambda w:(w[5],w[6],w[7]))
   text=' '.join(w[4] for w in raw); record={'id':f'page-{num:02}','pdfPage':num,'image':str(image.relative_to(ROOT)),'text':text,'words':[],'review':{'status':'generated-needs-human-review','source':'PDF word geometry; Edge TTS WordBoundary','rotation':90 if rotate else 0}}
   if raw:
    audio=out/f'page-{num:02}.mp3'
    try: events=await synth(text,audio)
    except Exception as e: errors.append(f'{slug} {num}: audio {e}');continue
    if len(events)!=len(raw) or any(norm(w[4])!=norm(ev['text']) for w,ev in zip(raw,events)):
     errors.append(f'{slug} {num}: word mismatch PDF {[w[4] for w in raw]} TTS {[x["text"] for x in events]}');continue
    record['audio']=str(audio.relative_to(ROOT))
    for w,event in zip(raw,events):
     rect=fitz.Rect(*w[:4]);rect=rect*page.rotation_matrix if rotate else rect
     record['words'].append({'text':w[4], 'xPercent':round(rect.x0/page.rect.width*100,4),'yPercent':round(rect.y0/page.rect.height*100,4),'widthPercent':round(rect.width/page.rect.width*100,4),'heightPercent':round(rect.height/page.rect.height*100,4),'startMs':round(event['offset']/10000),'endMs':round((event['offset']+event['duration'])/10000)})
   records.append(record);print(slug,num,'words',len(raw),flush=True)
  (ROOT/'data/book-dash').mkdir(parents=True,exist_ok=True)
  manifest={'title':title,'source':url,'credits':credits,'pages':records}
  (ROOT/'data/book-dash'/f'{slug}.js').write_text('window.KAKA_BOOK_DASH='+json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+';\n')
 (ROOT/'four-book-review-report.json').write_text(json.dumps({'errors':errors},ensure_ascii=False,indent=2)+'\n')
 if errors:
  print('\n'.join(errors),file=sys.stderr);sys.exit(1)
asyncio.run(main())
