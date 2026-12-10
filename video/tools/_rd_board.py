from PIL import Image, ImageDraw, ImageFont
import textwrap
D="out/samples/red-door/storyboards/frames/"
F="public/fonts/google/"
big=ImageFont.truetype(F+"Anton-Regular.ttf",34); small=ImageFont.truetype(F+"Montserrat.ttf",19); tiny=ImageFont.truetype(F+"Montserrat.ttf",17)
B=[("2.60","0:00","HOOK + CONTEXT","Opens on the real Eric's phone call: \"Akala ko ba nandito ka na sa aisle M?\" Blue = Eric on the phone. Question stays on top all clip.","Music in low right away (louder than v1). Bass hit on frame 1."),
("9.70","0:08","THE CHILL","\"Nanlamig ang buong katawan ko.\" Narration = cream serif, words ink in as he says them (no pop).","Drone builds."),
("17.66","0:16","FAKE ERIC","The thing in the next aisle asks who he's talking to. Green typewriter + \"ERIC\"? tag = the fake.","Drone builds."),
("28.22","0:27","AISLE L","Rusty warehouse sign glitches in under the caption.","Glitch hit."),
("34.25","0:33","BIG WORD","BALIKTAD (shoes on the wrong feet) takes over the line, blood smear under it.","Deep whoosh."),
("51.39","0:50","THE NECK","BINABALI, neck cracking.","Bone crack SFX."),
("55.82","0:54","FIXED CUT","Show switches to 2 cameras: crop now follows it (no more half-faces at 48 s).","Music keeps building."),
("60.36","0:58","CCTV","Night-vision CCTV card, time running, no blinking.","Glitch hit."),
("67.90","1:06","PAYOFF 1","NAKATALIKOD: the body faces away...","Tension."),
("76.12","1:14","PAYOFF BUILD","\"...pero yung mukha niya nakaharap...\" slow creep-in.","Music cuts DEAD before this line."),
("79.29","1:18","THE SCARE","NAGTATAGO. Red pulse + RGB shake (no black blink).","One hard hit."),
("86.07","1:25","REACTION","Both hosts: \"Creepy nun ha?\"","Music back softly."),
("88.19","1:27","END CARD","Logo + BUONG KWENTO: EP. 109. Hook still on top.","Low boom. Total 1:29."),]
W,H=360,640; cols=4; pad=24; noteh=210
rows=(len(B)+cols-1)//cols
sheet=Image.new("RGB",(pad+cols*(W+pad), 150+rows*(H+noteh+pad)),(12,6,6))
d=ImageDraw.Draw(sheet)
d.text((pad,30),"RED DOOR PODCAST PH  ·  EP 109  ·  \"SINO ANG NASA AISLE M?\"  ·  STORYBOARD v2",font=ImageFont.truetype(F+"Anton-Regular.ttf",46),fill=(255,255,255))
d.text((pad,95),"v2 after Jeff's notes. 9:16, 1:29, 60 fps. Real frames from the edit (music isn't in stills). Blue = real Eric (phone), green = fake Eric.",font=small,fill=(200,170,170))
for k,(t,tc,title,said,sound) in enumerate(B):
    r,c=divmod(k,cols); x=pad+c*(W+pad); y=150+r*(H+noteh+pad)
    im=Image.open(D+f"t{t.replace('.','_')}.png").convert("RGB").resize((W,H))
    sheet.paste(im,(x,y)); d.rectangle([x,y,x+W-1,y+H-1],outline=(120,10,10),width=2)
    ty=y+H+8
    d.text((x,ty),f"{k+1}. {tc}  {title}",font=big,fill=(255,60,60)); ty+=46
    for line in textwrap.wrap(said,38): d.text((x,ty),line,font=small,fill=(235,235,235)); ty+=23
    ty+=4
    for line in textwrap.wrap("Sound: "+sound,40): d.text((x,ty),line,font=tiny,fill=(170,150,150)); ty+=21
out="out/samples/red-door/storyboards/Red Door - Ep 109 - storyboard v2.png"
sheet.save(out); print(sheet.size)
