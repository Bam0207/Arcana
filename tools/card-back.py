# Generates the ARCANA card back. Point-symmetric so a reversed card can't be spotted face down.
import math, sys
W,H=350,600; cx,cy=175,300
BG='#080604'; G='#d2a955'; L='#f3dea3'; D='#7d6130'; M='#a98440'
o=[]
def a(s): o.append(s)
def P(r,t,x=cx,y=cy): return x+r*math.sin(t), y-r*math.cos(t)
def f(*v): return ' '.join('%.2f'%q for q in v)
a(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">')
a(f'<rect width="{W}" height="{H}" fill="{BG}"/>')
a('<defs><clipPath id="c"><rect x="33" y="33" width="284" height="534"/></clipPath></defs>')
# ray field: straight and wavy alternating, after the Sun card
a('<g clip-path="url(#c)" fill="none">')
n=96
for i in range(n):
    t=2*math.pi*(i+.5)/n
    if i%2:
        pts=[]
        for k in range(0,81):
            r=88+k*3; off=math.sin(k*.42)*2.4/ (r/110)**.3
            x,y=P(r,t); pts.append(f(x+off*math.cos(t),y+off*math.sin(t)))
        a(f'<path d="M{" L".join(pts)}" stroke="{D}" stroke-width=".9"/>')
    else:
        x1,y1=P(88,t);x2,y2=P(330,t)
        a(f'<path d="M{f(x1,y1)} L{f(x2,y2)}" stroke="{D}" stroke-width=".9"/>')
a('</g>')
# border
def rect(i,s,c,r=0): a(f'<rect x="{i}" y="{i}" width="{W-2*i}" height="{H-2*i}" rx="{r}" fill="none" stroke="{c}" stroke-width="{s}"/>')
rect(3,2.4,G,13); rect(10,1,M,8)
a(f'<path d="M12 12H338V588H12Z M33 33V567H317V33Z" fill="{BG}"/>')
rect(12.5,1.3,G,6); rect(32,1.6,G); rect(36,.8,M)
def band(x1,y1,x2,y2,m):
    for i in range(m):
        t=(i+.5)/m; x=x1+(x2-x1)*t; y=y1+(y2-y1)*t
        a(f'<path d="M{f(x,y-5.6)} L{f(x+5.6,y)} L{f(x,y+5.6)} L{f(x-5.6,y)}Z" fill="none" stroke="{G}" stroke-width="1"/><circle cx="{x:.2f}" cy="{y:.2f}" r="1.7" fill="{L}"/>')
        if i<m-1:
            u=(i+1)/m; X=x1+(x2-x1)*u; Y=y1+(y2-y1)*u
            a(f'<circle cx="{X:.2f}" cy="{Y:.2f}" r="1.5" fill="{G}"/>')
for y in(22.3,H-22.3): band(33,y,317,y,16)
for x in(22.3,W-22.3): band(x,33,x,567,30)
for x in(22.3,W-22.3):
    for y in(22.3,H-22.3): a(f'<circle cx="{x}" cy="{y}" r="6.4" fill="none" stroke="{G}" stroke-width="1.1"/><circle cx="{x}" cy="{y}" r="2.8" fill="{L}"/>')
# quadrant ornament (mirrored four ways)
q=[]
q.append(f'<path d="M36 36H100A64 64 0 0 1 36 100Z" fill="{BG}"/>')
for r,s,c in((64,1.6,G),(59,.7,M),(40,1.1,G),(18,1.2,G)):
    q.append(f'<path d="M{36+r} 36A{r} {r} 0 0 1 36 {36+r}" fill="none" stroke="{c}" stroke-width="{s}"/>')
for i in range(1,12):
    t=math.pi/2*i/12; q.append(f'<path d="M{f(36+18*math.cos(t),36+18*math.sin(t))} L{f(36+40*math.cos(t),36+40*math.sin(t))}" stroke="{M}" stroke-width=".9"/>')
for i in range(6):
    t0=math.pi/2*i/6;t1=math.pi/2*(i+1)/6;tm=(t0+t1)/2
    p=lambda r,t:f(36+r*math.cos(t),36+r*math.sin(t))
    q.append(f'<path d="M{p(41,t0+.02)} Q{p(53,t0+.03)} {p(57,tm)} Q{p(53,t1-.03)} {p(41,t1-.02)}" fill="none" stroke="{G}" stroke-width="1.1"/><circle cx="{36+48*math.cos(tm):.2f}" cy="{36+48*math.sin(tm):.2f}" r="1.6" fill="{L}"/>')
q.append(f'<circle cx="43" cy="43" r="3" fill="{L}"/>')
# vine from medallion toward the corner, with leaves
def bez(p,t):
    u=1-t; return tuple(u**3*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t**3*p[3][i] for i in(0,1))
def leaf(x,y,ang,l,w=.36):
    c,s=math.cos(ang),math.sin(ang); R=lambda u,v:f(x+u*c-v*s,y+u*s+v*c)
    return f'<path d="M{R(0,0)} Q{R(l*.45,-l*w)} {R(l,0)} Q{R(l*.45,l*w)} {R(0,0)}Z" fill="{BG}" stroke="{G}" stroke-width="1.1"/><path d="M{R(l*.1,0)} L{R(l*.8,0)}" stroke="{M}" stroke-width=".8"/>'
v=[(118,232),(70,214),(56,160),(104,132)]
pts=[bez(v,i/30) for i in range(31)]
def tang(t): p1=bez(v,max(0,t-.01));p2=bez(v,min(1,t+.01)); return math.atan2(p2[1]-p1[1],p2[0]-p1[0])
line='M'+' L'.join(f(*p) for p in pts)
q.append(f'<path d="{line}" fill="none" stroke="{BG}" stroke-width="6"/>')
for k,t in enumerate((.14,.3,.46,.62,.78)):
    x,y=bez(v,t); T=tang(t); q.append(leaf(x,y,T-.95,19-k*1.3)); q.append(leaf(x,y,T+.95,19-k*1.3))
q.append(f'<path d="{line}" fill="none" stroke="{G}" stroke-width="1.7"/>')
ex,ey=v[3]
q.append(f'<circle cx="{ex+4}" cy="{ey-3}" r="9" fill="{BG}" stroke="{G}" stroke-width="1.2"/>')
for i in range(8):
    x,y=P(5.2,math.pi*i/4,ex+4,ey-3); q.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="1.7" fill="{G}"/>')
q.append(f'<circle cx="{ex+4}" cy="{ey-3}" r="2" fill="{L}"/>')
Q=''.join(q)
for tr in('','translate(350 0) scale(-1 1)','translate(0 600) scale(1 -1)','translate(350 600) scale(-1 -1)'): a(f'<g transform="{tr}">{Q}</g>' if tr else f'<g>{Q}</g>')
# vertical axis: lily and crescent, repeated by half-turn
s=[]
s.append(f'<path d="M175 220 V150" stroke="{BG}" stroke-width="8"/><path d="M175 222 V150" stroke="{G}" stroke-width="1.8"/>')
for d in(1,-1):
    s.append(leaf(175,207,-math.pi/2+d*.75,30,.3)); 
    X=lambda u:175+d*u
    s.append(f'<path d="M{f(X(1),178)} C{f(X(10),166)} {f(X(14),146)} {f(X(31),146)} C{f(X(39),147)} {f(X(39),158)} {f(X(31),158)} C{f(X(33),152)} {f(X(25),151)} {f(X(21),158)} C{f(X(16),167)} {f(X(10),176)} {f(X(1),180)}Z" fill="{BG}" stroke="{G}" stroke-width="1.4"/>')
s.append(f'<path d="M175 181 C157 164 162 141 175 124 C188 141 193 164 175 181Z" fill="{BG}" stroke="{G}" stroke-width="1.6"/><path d="M175 176 C166 162 168 147 175 136 C182 147 184 162 175 176Z" fill="none" stroke="{M}" stroke-width=".9"/><path d="M175 172V143" stroke="{L}" stroke-width="1"/>')
s.append(f'<path d="M162 180H188" stroke="{L}" stroke-width="2.4" stroke-linecap="round"/>')
s.append(f'<path d="M145 74 A31 31 0 1 0 205 74 A32 26 0 0 1 145 74Z" fill="{G}" stroke="{BG}" stroke-width="5" paint-order="stroke"/><path d="M151 86 A27 27 0 0 0 199 86" fill="none" stroke="{BG}" stroke-width="1"/>')
def star(x,y,R,r,n=8,c=L):
    p=[f(*P(R if i%2==0 else r,math.pi*i/n,x,y)) for i in range(2*n)]
    return f'<path d="M{" L".join(p)}Z" fill="{c}" stroke="{BG}" stroke-width="4" paint-order="stroke"/>'
s.append(star(175,66,12,3.6,4)); 
for d in(1,-1): s.append(star(175+d*42,60,6,1.8,4,G)); s.append(star(175+d*28,107,4.5,1.4,4,G))
S=''.join(s)
a(f'<g>{S}</g><g transform="rotate(180 175 300)">{S}</g>')
# sides
for x in(56,294): a(star(x,300,13,3.6,4)); a(star(x,272,5.5,1.6,4,G)); a(star(x,328,5.5,1.6,4,G))
# medallion with guilloche ring
a(f'<circle cx="{cx}" cy="{cy}" r="93" fill="{BG}"/>')
for r,w,c in((92,1.8,G),(88.5,.8,M),(65,1.5,G),(61.5,.8,M)): a(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{c}" stroke-width="{w}"/>')
for ph,c in((0,G),(math.pi*2/3,M),(math.pi*4/3,G)):
    p=[f(*P(76.8+9.6*math.sin(18*t+ph),t)) for t in(2*math.pi*i/720 for i in range(721))]
    a(f'<path d="M{" L".join(p)}" fill="none" stroke="{c}" stroke-width="1"/>')
# rose
def petals(n,r0,r1,w,rot,c,sw):
    for i in range(n):
        t=2*math.pi*i/n+rot
        p=lambda r,d:f(*P(r,t+d))
        a(f'<path d="M{p(r0,-w*.5)} C{p(r1*.8,-w*1.15)} {p(r1*1.05,-w*.75)} {p(r1*.97,0)} C{p(r1*1.05,w*.75)} {p(r1*.8,w*1.15)} {p(r0,w*.5)}Z" fill="{BG}" stroke="{c}" stroke-width="{sw}"/>')
        for d in(-.42,0,.42): a(f'<path d="M{p(r1*.62,d*w)} L{p(r1*(.86 if d==0 else .8),d*w*1.15)}" stroke="{M}" stroke-width=".8"/>')
petals(8,20,58,.42,math.pi/8,G,1.5); petals(8,14,43,.42,0,G,1.4); petals(8,8,28,.42,math.pi/8,L,1.2)
a(f'<circle cx="{cx}" cy="{cy}" r="11.5" fill="{BG}" stroke="{L}" stroke-width="1.4"/>')
for i in range(8): x,y=P(7.3,math.pi*i/4); a(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="1.5" fill="{G}"/>')
a(f'<circle cx="{cx}" cy="{cy}" r="3.4" fill="{L}"/></svg>')
open(sys.argv[1],'w').write('\n'.join(o))
