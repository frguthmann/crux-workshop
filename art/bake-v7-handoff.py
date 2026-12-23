"""Bake the actor, costume, forelimbs, file and fingers together. No runtime IK or layered hands.
Static props come from the identical master used for docked exposures. Coordinates are in scene art px.
Rebuild: python bake-v7-handoff.py; source art: actors/v5-aN-{stand,walk-x}.png.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps
from functools import lru_cache
import math
D=Path(__file__).parent.parent/'site'/'actors'; W,H=160,150; S=3
BLUE='#122e32'; GREEN='#b3efb9'; MID='#83cda3'; LIT='#d2f6c6'; DARK='#528e80'
def canvas(w=W,h=H): return Image.new('RGBA',(w*S,h*S))
def coords(seq):return [(round(x*S),round(y*S)) for x,y in seq]
def poly(im,pts,fill,edge=None,l=1):
 d=ImageDraw.Draw(im);p=coords(pts);d.polygon(p,fill); 
 if edge:d.line(p+[p[0]],edge,round(l*S),joint='curve')
def line(im,pts,fill,w):
 ImageDraw.Draw(im).line(coords(pts),fill,max(1,round(w*S)),joint='curve')
def ellipse(im,x,y,rx,ry,c):
 ImageDraw.Draw(im).ellipse([round((x-rx)*S),round((y-ry)*S),round((x+rx)*S),round((y+ry)*S)],fill=c)
def soft(im,pts,col,w):
 line(im,pts,col,w)
 for x,y in pts:ellipse(im,x,y,w*.5,w*.5,col)
def at(im,item,x,y):im.alpha_composite(item,(round(x*S),round(y*S)))
def half(n):return round(n*S)
def tile(im): return im.resize((im.width//S,im.height//S),Image.Resampling.LANCZOS)
def cubic(p0,p1,p2,p3,n=12):
 return [tuple((1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d for a,b,c,d in zip(p0,p1,p2,p3)) for t in (i/n for i in range(n+1))]
fontpath='/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
def font(size):return ImageFont.truetype(fontpath,round(size*S))
# A tabbed file, viewed upright, transformed as a whole (including lettering) for a desk exposure.
@lru_cache(None)
def fol(pr,stamp,u):
 # u: elevation 0=paper on desk; 1=vertical insert; 2–5=in-between half-tilt.
 master=canvas(52,36)
 poly(master,[(6,6),(8,2),(22,2),(24,5),(44,5),(46,7),(46,32),(5,32)],'#db982e','#633e32',1.25)
 poly(master,[(8,7),(44,7),(44,29),(6,30)],'#fff0bc')
 poly(master,[(5,10),(44,10),(46,12),(45,32),(6,32),(4,30)],'#f1c065','#714c3b',1.2)
 poly(master,[(6,11),(42,11),(43,12),(6,12)],'#ffe4a0')
 poly(master,[(7,28),(44,27),(44,30),(7,31)],'#dfa346')
 dd=ImageDraw.Draw(master)
 dd.text((25*S,(11.5 if pr else 15)*S),'T-0165',font=font(8.7),fill='#372d37',anchor='mt',stroke_width=0)
 if pr:dd.text((25*S,21.5*S),'#306',font=font(7.5),fill='#513a35',anchor='mt')
 if stamp:
  ellipse(master,40,26,3.8,3.8,'#874b45');ellipse(master,40,26,2.4,2.4,'#a85e54')
  line(master,[(38.5,26.2),(39.6,27.2),(41.7,24.8)],'#ffddb0',.8)
 # Rotation in perspective, not a rotated sign. Identical sample for static and handheld states.
 f=[0,1,.25,.5,.75,.9][u]; sy=.56+.44*f; sh=.25*(1-f); xoff=26; yoff=18
 a,b=(1/.88,-sh/sy/.88);tx=(-a*xoff-b*yoff+xoff)*S;ty=(-yoff/sy+yoff)*S
 return master.transform(master.size,Image.Transform.AFFINE,(a,b,tx,0,1/sy,ty),Image.Resampling.BICUBIC)
# File origin, elevation, near thumb, remote hand grip, body lean (shoulders+head pivot around hips).
# First exposure is neutral and separated from the file. Fingers only cross the paper at contact.
DESK=[
 ((108,100),0,(68,88),(85,87),0),((108,100),0,(78,93),(94,90),2),
 ((108,100),0,(89,98),(98,94),4),((104,96),2,(85,94),(98,89),3),
 ((97,92),3,(79,91),(96,83),1),((92,89),1,(74,89),(92,77),0)]
RACK=[
 ((108,100),1,(68,88),(85,87),0),((108,100),1,(77,92),(93,83),2),
 ((108,100),1,(89,99),(96,87),4),((107,94),1,(89,94),(96,82),3),
 ((100,89),1,(82,88),(95,77),1),DESK[-1]]
# Derive a reusable limb-free torso from the original stand, keeping native head, ears, texture, hips and curled tail.
@lru_cache(None)
def cleanbody(actor,step):
 stand=Image.open(D/f'v5-a{actor}-stand.png').convert('RGBA')
 out=stand.copy()
 for y in range(68,96):
  # Remove BOTH stock arms, including their dark outlines; the true belly is reconstructed here.
  x0=50 if y>76 else 58
  for x in range(x0,100):out.putpixel((x,y),(0,0,0,0))
 if step is not None:
  legs=Image.open(D/f'v5-a{actor}-walk-{step}.png').convert('RGBA')
  # Tail and pelvis meet left of the original near shoulder. Use the complete gait below the pelvis.
  out.paste((0,0,0,0),(0,101,128,140));out.alpha_composite(legs.crop((0,101,128,140)),(0,101))
 upper=canvas();at(upper,out.resize((128*S,140*S),Image.Resampling.NEAREST),0,0)
 poly(upper,[(61,69),(68,65.8),(75.5,68),(77,73),(80,81),(80,95),(77,99),(68,105),(62,104),(57,100),(53,96),(55,85),(58,75)],GREEN,BLUE,1.55)
 poly(upper,[(68,68),(73,69),(75,74),(78.5,82),(78.5,94),(75,99),(68,102.5),(64,102),(66,94),(67,84)],'#fbe5bf')
 poly(upper,[(69,68),(74.5,68.5),(75.5,72),(69,73)],'#ccac92')
 poly(upper,[(59,76),(62,74),(64,77),(61,80)],'#d39bdd');poly(upper,[(54,92),(60,94),(57,99),(54,97)],'#b584d5')
 # Restore original satchel below the shoulder; strap is behind the near upper arm.
 if actor==5:
  st=Image.open(D/'v5-a0-stand.png').convert('RGBA')
  acc=Image.new('RGBA',stand.size)
  for yy in range(72,113):
   for xx in range(34,80):
    p=stand.getpixel((xx,yy))
    if p!=st.getpixel((xx,yy)): acc.putpixel((xx,yy),p)
  at(upper,acc.resize((128*S,140*S),Image.Resampling.NEAREST),0,0)
 return upper
def bend(im,amount,step):
 if not amount and step is None:return im.copy()
 # Keep toes planted. A slight lean from hips (not whole-sprite bob) takes the head and hat with it.
 out=canvas();bob=(0,-1.7,.3,-1.1)[step] if step is not None else 0
 for yy in range(im.height):
  y=yy/S
  q=max(0,min(1,(108-y)/45));dx=q*amount;dy=q*(amount*.24+bob)
  row=im.crop((0,yy,im.width,yy+1));out.alpha_composite(row,(round(dx*S),yy+round(dy*S)))
 return out
def arm(im,shoulder,elbow,wrist,foreground,press=False):
 sx,sy=shoulder;ex,ey=elbow;wx,wy=wrist
 a=cubic((sx,sy),(sx-4,sy+3),(ex-1,ey-2),(ex,ey),7)
 b=cubic((ex,ey),(ex+2,ey+1),(wx-3,wy),(wx,wy),8)
 pts=a+b[1:]
 soft(im,pts,BLUE,9.3 if foreground else 7.5)
 soft(im,pts,MID if foreground else DARK,6.9 if foreground else 5.2)
 l=[(x-.25,y-.8) for x,y in pts];soft(im,l,GREEN if foreground else MID,4.6 if foreground else 3.8)
 if foreground:
  poly(im,[(sx-2,sy+1),(sx+1,sy+.2),(sx-1,sy+3.7),(sx-3,sy+4)],'#cc9bdf')
  line(im,[(ex,ey-.95),(wx-4,wy-1)],LIT,1.2)
def hand(im,x,y,near=True,typing=False):
 # Wrist continuous into three bent gecko digits, with pads and a small visible thumb.
 skin=GREEN if near else MID; shadow=MID if near else DARK
 poly(im,[(x-2.8,y-2.8),(x+1,y-3.1),(x+4.4,y-1.6),(x+5,y+.2),(x+4.1,y+2.7),(x+2.4,y+3.6),(x-.2,y+2.9),(x-2.7,y+1.5)],skin,BLUE,1.1)
 for ox,dy in [(3,.3),(1.2,1.1),(-.8,1.2)]:
  x1=x+ox;y1=y+dy
  line(im,[(x1-.3,y1),(x1+.05,y1+1.6),(x1-.55,y1+2.3)],shadow,1.05)
 line(im,[(x-2,y-1.7),(x+.5,y-2.1),(x+2.2,y-1.6)],LIT,.9)
def flip(im):return ImageOps.mirror(im).transform(im.size,Image.Transform.AFFINE,(1,0,32*S,0,1,0))
@lru_cache(None)
def limbs(actor,kind,k):
 iswalk=kind=='walk';iscopy=kind=='copy'
 state=(DESK if kind=='desk' else RACK)[k] if not iswalk and not iscopy else DESK[-1]
 ((cx,cy),u,n,f,lean)=state;step=k if iswalk else None
 if iswalk:
  dy=[0,-2,0,-1][k];cy+=dy;n=(n[0],n[1]+dy);f=(f[0],f[1]+dy)
 if iscopy:
  # File hugged by near hand, far hand types; keys are part of the workstation not the carried file.
  cx,cy=76,99;n=(61,98);f=((99,102,100,104)[k],(78,85,79,84)[k]);u=1
 body=bend(cleanbody(actor,step),lean,step)
 rear=canvas();front=canvas()
 mov=lean*.65;bob=[0,-1.25,0,-.8][k] if iswalk else 0
 rshould=(73+mov,73.6+lean*.16+bob);lshould=(61.5+mov,73.2+lean*.15+bob)
 arm(rear,rshould,(77+mov,(rshould[1]+f[1])*.5+3),f,False);hand(rear,*f,False)
 arm(front,lshould,(max(lshould[0]-5,n[0]-15),max(lshould[1]+10,n[1]-1)),n,True);hand(front,*n)
 im=canvas();at(im,rear,0,0);at(im,body,0,0)
 return im,front,(cx,cy),u
def bake(actor,kind,k,pr,stamp,left):
 b,f,(cx,cy),u=limbs(actor,kind,k)
 if left:
  b=flip(b);f=flip(f);cx=128-cx
 if kind in ('desk','rack') and k==0:
  # Exact endpoint includes antialiasing: use the same final raster as the static file.
  # At rest neither arm intersects the front of the file.
  bg=b.copy();at(bg,f,0,0);base=tile(bg)
  base.alpha_composite(tile(fol(pr,stamp,u)),(cx-26,cy-18));return base
 out=b.copy();at(out,fol(pr,stamp,u),cx-26,cy-18);at(out,f,0,0)
 return tile(out)
def main():
 modes=['desk','rack','walk','copy']; states=[(False,False),(True,False),(True,True)]
 for pr,st in states:
  mark=2 if st else int(pr)
  atlas=Image.new('RGBA',(52*2,36))
  for j,u in enumerate([0,1]):atlas.paste(tile(fol(pr,st,u)),(52*j,0))
  atlas.save(D/f'v7-handoff-prop-{mark}.png',optimize=True)
  for actor in range(6):
   for facing in [1,-1]:
    sheet=Image.new('RGBA',(W*6,H*4))
    for j,kind in enumerate(modes):
     for k in range(6 if j<2 else 4):sheet.paste(bake(actor,kind,k,pr,st,facing<0),(k*W,j*H))
    sheet.save(D/f'v7-handoff-a{actor}-{mark}-{"r" if facing==1 else "l"}.webp',lossless=True,method=3)
if __name__=='__main__':main()
