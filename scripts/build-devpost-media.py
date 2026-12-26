"""Typeset original vector showcase boards around unaltered live UI captures."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from PIL import Image
import pypdfium2 as pdfium

ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'docs/media'
pdfmetrics.registerFont(TTFont('InterLike','C:/Windows/Fonts/arial.ttf'))
pdfmetrics.registerFont(TTFont('Strong','C:/Windows/Fonts/arialbd.ttf'))
W,H=1500,1000
PINK='#FF258F'; WHITE='#F6F7FC'; MUTED='#B2BDD1'; BG='#0B0F19'
def rect(x,y,w,h,color,r=0):
    c.setFillColor(HexColor(color))
    c.roundRect(x,H-y-h,w,h,r,fill=1,stroke=0)
def text(s,x,y,size=25,color=WHITE,bold=False):
    c.setFillColor(HexColor(color));c.setFont('Strong' if bold else 'InterLike',size);c.drawString(x,H-y-size*.8,s)
def shot(file,x,y,w,h):
    image=ImageReader(str(OUT/file));iw,ih=image.getSize();k=min(w/iw,h/ih);sw,sh=iw*k,ih*k
    c.drawImage(image,x+(w-sw)/2,H-y-sh,width=sw,height=sh)
def base(n,label):
    rect(0,0,W,H,BG);rect(0,0,W,8,PINK)
    text('LIVINGBLOCKS',60,40,22,PINK,True)
    text(label.upper(),1120,44,15,MUTED)
    rect(60,936,1380,1,'#2C364B')
    text('NYC PILOT  /  livingnyc.vercel.app',60,960,16,MUTED)
    text(f'{n:02d} / 06',1355,960,16,MUTED)
def finish(stem):
    c.save();doc=pdfium.PdfDocument(str(OUT/(stem+'.pdf')))
    page=doc[0]; bitmap=page.render(scale=1.2); bitmap.to_pil().save(OUT/(stem+'.png'))
    bitmap.close();page.close();doc.close()
    (OUT/(stem+'.pdf')).unlink()
def board(n,stem,label,title,sub,file,note):
    global c
    c=canvas.Canvas(str(OUT/(stem+'.pdf')),pagesize=(W,H));base(n,label)
    text(title,60,101,51,bold=True);text(sub,60,167,24,MUTED)
    rect(60,220,1380,638,'#192134',18);shot(file,68,228,1364,622)
    text(note,60,887,19,MUTED);finish(stem)

c=canvas.Canvas(str(OUT/'00-livingblocks-thumbnail.pdf'),pagesize=(W,H));base(1,'URBANFORGE / CIVIC ACCESS')
text('LivingBlocks',60,128,112,bold=True)
text('Where city data',65,270,61,bold=True);text('comes to life.',65,343,61,PINK,True)
text('Find support.',65,465,29);text('Ask the source.',65,510,29);text('See the bigger picture.',65,555,29)
rect(575,300,865,555,'#232C42',20);shot('05-analytics-charts-live.jpg',587,312,841,531)
for x,num,label in [(65,'97','source records'),(230,'3','analytics views'),(395,'1','shared dataset')]:
    text(num,x,684,54,PINK,True);text(label,x,752,17,MUTED)
text('Civic discovery + transparent analytics',65,868,27,bold=True)
text('Live product capture shown. NYC pilot retains Living NYC branding.',65,907,17,MUTED)
finish('00-livingblocks-thumbnail')
board(2,'01-discover','01 / DISCOVER','A city of possibilities.','Search public programs beyond the storefront.', '01-discovery-live.jpg','Actual NYC pilot: source-backed program discovery, citywide context, no sign-in required.')
board(3,'02-ask-the-source','02 / UNDERSTAND','Ask the program. Follow the evidence.','Published requirements and official next steps, in one place.','04-program-guide-live.jpg','Actual source-extract response. No invented appointments, approval decisions or generated claims.')
board(4,'03-explore-the-data','03 / EXPLORE','From scattered records to patterns.','Slicers, visual filters and drilldowns use the same canonical records.','05-analytics-charts-live.jpg','Program counts describe the dataset, not people served. Population groups can overlap.')
board(5,'04-data-health','04 / INSPECT','Make the unknowns visible.','Inspect completeness and source recency before trusting a directory.','06-quality-charts-live.jpg','Field presence is not fact verification. Source-update dates do not establish live availability.')
c=canvas.Canvas(str(OUT/'05-data-to-decisions.pdf'),pagesize=(W,H));base(6,'05 / ENGINEERING')
text('One dataset. Two useful experiences.',60,110,54,bold=True)
text('Provenance travels from the public API to the interface.',60,184,26,MUTED)
nodes=[(60,300,'01 / INGEST','NYC Benefits Platform','Fixed API · identifier checks','97-record initial snapshot'),(420,300,'02 / PRESERVE','Raw JSON + manifest','Source URL · fetch time','Record count · SHA-256'),(780,300,'03 / NORMALIZE','Canonical program model','Plain text · stable IDs','Explicit categories · source links')]
for x,y,k,title,a,b in nodes:
    rect(x,y,330,240,'#192134',14);text(k,x+24,y+25,18,PINK,True);text(title,x+24,y+75,23,bold=True);text(a,x+24,y+125,19,MUTED);text(b,x+24,y+165,19,MUTED)
    if x<780: text('>',x+338,y+100,28,PINK,True)
rect(1140,300,300,240,'#DF006C',14);text('04 / SERVE',1164,325,18,bold=True);text('Discover + analyze',1164,375,24,bold=True);text('Source-extract guide',1164,425,19);text('Interactive Analytics Studio',1164,465,18)
rect(60,610,1380,220,'#131B2A',14)
text('ENGINEERED TO SHOW ITS LIMITS',90,640,20,PINK,True)
text('Nonce-based script CSP  /  blocked framing  /  bounded request bodies',90,690,26,bold=True)
text('Escaped text rendering  /  source-only public answers  /  privacy-aware sharing',90,739,24,MUTED)
text('Next.js + React + TypeScript + Zod + Vercel',60,880,26,bold=True)
text('Architecture illustration. Review and tests reduce risk; they do not guarantee zero vulnerabilities.',60,918,17,MUTED)
finish('05-data-to-decisions')
files=sorted(OUT.glob('0[0-5]-*.png'))
sheet=Image.new('RGB',(900,1200),'#0b0f19')
for i,p in enumerate(files):
    im=Image.open(p);im.thumbnail((450,300));sheet.paste(im,((i%2)*450,(i//2)*400))
sheet.save(OUT/'showcase-review.jpg')
print('\n'.join(f'{p.name}: {p.stat().st_size:,} bytes' for p in files))
