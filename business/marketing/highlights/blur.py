from PIL import Image, ImageFilter
import os
B={  # x,y,w,h in original pixels
 "7.jpg":[(40,160,205,205),(480,340,70,70)],
 "8.jpg":[(175,90,80,80),(460,155,80,75)],
 "9.jpg":[(185,5,185,185)],
 "10.jpg":[(95,40,250,250)],
 "11.jpg":[(150,95,115,115),(120,320,125,125)],
 "12.jpg":[(70,85,240,240),(80,292,225,225)],
 "13.jpg":[(38,30,48,50),(38,117,48,45),(38,230,48,52),(38,383,48,50),(100,388,100,26),(38,692,34,34)],
 "14.jpg":[(235,280,125,115),(502,20,52,54),(498,112,46,46),(498,358,46,46),(545,362,135,30),(498,690,34,34)],
 "17.jpg":[(70,15,210,40),(70,25,310,40)],
 "18.jpg":[(0,0,700,22),(60,38,360,26),(680,96,465,28)],
}
os.makedirs("blurred",exist_ok=True)
for f,boxes in B.items():
  im=Image.open("_raw/"+f).convert("RGB")
  for x,y,w,h in boxes:
    reg=im.crop((x,y,x+w,y+h)); r=max(6,min(w,h)//4)
    im.paste(reg.filter(ImageFilter.GaussianBlur(r)).filter(ImageFilter.GaussianBlur(r)),(x,y))
  im.save("blurred/"+f.replace(".jpg",".png"))
Image.open("_raw/16.jpg").convert("RGB").save("blurred/16.png")
print("ok")
