import cv2,glob,os,json
d="business/marketing/highlights/_raw"; out="business/marketing/highlights/_work"; os.makedirs(out,exist_ok=True)
cf=cv2.CascadeClassifier(cv2.data.haarcascades+"haarcascade_frontalface_default.xml")
cp=cv2.CascadeClassifier(cv2.data.haarcascades+"haarcascade_profileface.xml")
R={}
for f in sorted(glob.glob(d+"/*")):
  im=cv2.imread(f); g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
  boxes=[list(map(int,b)) for c in (cf,cp) for b in c.detectMultiScale(g,1.08,4,minSize=(14,14))]
  R[os.path.basename(f)]=boxes
  for (x,y,w,h) in boxes: cv2.rectangle(im,(x,y),(x+w,y+h),(0,0,255),2)
  cv2.imwrite(f"{out}/det_{os.path.basename(f).split('.')[0]}.jpg",im)
json.dump(R,open(out+"/faces.json","w"),indent=0); print(json.dumps(R))
