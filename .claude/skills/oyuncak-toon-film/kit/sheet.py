import sys,glob
from PIL import Image
fs=sys.argv[3:]; c=int(sys.argv[2]); im0=Image.open(fs[0]); w=2000//c; h=w*im0.height//im0.width; im=Image.new('RGB',(c*w,-(-len(fs)//c)*h))
for i,f in enumerate(fs): im.paste(Image.open(f).resize((w,h),3),((i%c)*w,(i//c)*h))
im.save(sys.argv[1],quality=90)
