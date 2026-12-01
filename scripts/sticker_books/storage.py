"""Build source-sheet clips and placement coordinates; never alter generated artwork."""
from pathlib import Path
import json,sys
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'_local/print-tools'))
from PIL import Image
from bathroom_art import BATHROOM_ITEMS_IMAGE, BATHROOM_VANITY_BOXES, bathroom_photo
from food import extend_storage
from storage_art import piece
from wardrobes import base_wardrobe, build_adult, build_mother, build_child

storage=[
 ('milk','우유',(450,95,170,'h')),('water','물',(760,80,185,'h')),
 ('apple','사과',(440,315,170,'w')),('eggs','달걀',(700,325,195,'w')),
 ('yogurt','요거트',(470,520,110,'h')),('cheese','치즈',(720,550,165,'w')),
 ('carrot','당근',(475,665,145,'w')),('juice','주스',(1110,285,200,'h')),
 ('shirt','윗도리',(370,425,150,'w')),('pants','바지',(585,420,145,'h')),
 ('pajamas','잠옷',(860,280,145,'h')),('socks','양말',(1075,320,105,'h')),
 ('cap','모자',(875,125,145,'w')),('bag','가방',(960,620,210,'h')),
 ('shoes','신발',(440,720,115,'h')),('towel','수건',(880,490,115,'h'))]
bands=[(0,340),(340,644),(644,928),(928,1254)]
columns=[(0,312),(312,645),(645,940),(940,1254)]
items=[]
for i,(id,label,target) in enumerate(storage):
 l,r=columns[i%4];t,b=bands[i//4]
 items.append(piece(id,label,'storage-items',(l,t,r,b),target))
with Image.open(ROOT/'images/storage_dress/cheese-slices.png') as cheese_im:
 items[5]=piece('cheese','치즈','cheese-slices',(0,0,*cheese_im.size),storage[5][2])

extra_boxes=[(10,100,350,400),(350,85,725,370),(725,20,1086,430),
             (15,450,350,735),(355,480,725,725),(730,490,1086,730),
             (5,790,365,1070),(370,785,725,1070),(730,800,1086,1075),
             (10,1130,360,1385),(370,1130,725,1385),(725,1160,1086,1360)]
def place_on_surface(item,left,bottom,size,axis='h'):
 w,h=item['crop'][2:]
 width,height=(size,size*h/w) if axis=='w' else (size*w/h,size)
 assert 0<=left and left+width<=1536 and 0<=bottom-height<=bottom<=1024,item['id']
 item['target']=[left/1536,(bottom-height)/1024,width/1536,height/1024]

wardrobe_items=base_wardrobe(items[8:],extra_boxes)
adult_items,wardrobe_zones=build_adult(wardrobe_items)
mom_items,mom_zones=build_mother()
kids_items,kids_zones=build_child(wardrobe_items)

vanity_defs=[
 ('vanity-dryer','드라이기',210,487,128,'w'),
 ('vanity-comb','머리빗',370,495,125,'w'),
 ('vanity-toner','스킨',528,462,160,'h'),
 ('vanity-lotion','얼굴 로션',670,474,137,'h'),
 ('vanity-body-lotion','바디로션',810,473,179,'h'),
 ('vanity-lipstick','립스틱',965,491,102,'h'),
]
vanity_items=[]
vanity_boxes=[(0,0,512,495),(512,0,1024,488),(1024,0,1536,496),
              (0,505,512,1024),(512,488,1024,1024),(1024,505,1536,1024)]
vanity_bathroom_photos={'vanity-dryer':'dryer','vanity-body-lotion':'lotion'}
with Image.open(ROOT/BATHROOM_ITEMS_IMAGE) as bathroom_sheet:
 bathroom_art={
  pid: bathroom_photo(bathroom_sheet,BATHROOM_ITEMS_IMAGE,BATHROOM_VANITY_BOXES[source])
  for pid,source in vanity_bathroom_photos.items()
 }
for i,(pid,label,x,bottom,size,axis) in enumerate(vanity_defs):
 if pid in bathroom_art:
  item=dict(id=pid,label=label,**bathroom_art[pid])
 else:
  item=piece(pid,label,'vanity-items',vanity_boxes[i],(0,0,size,axis))
 place_on_surface(item,x,bottom,size,axis)
 vanity_items.append(item)
clock=piece('vanity-clock','탁상시계','bedroom-stickers-v2',(760,850,1086,1065),(0,0,130,'w'),folder='home_books')
place_on_surface(clock,1115,478,130,'w')
vanity_items.append(clock)
linen=[]
for index,(id,label,x,width,bottom) in enumerate([
 ('winter','두꺼운 이불',395,285,320),('summer','얇은 이불',850,290,320),
 ('blanket','담요',380,310,575),('pillow','하얀 베개',850,300,575),
 ('bluepillow','파란 베개',385,300,835),('bolster','긴 베개',850,300,835)]):
 p=piece(id,label,'wardrobe-extras',extra_boxes[index+6],(x,0,width,'w'))
 p['target'][1]=bottom/1024-p['target'][3]
 assert p['target'][1]>=0
 linen.append(p)

dress_defs=[
 ('pants','바지',(625,472,258,405)),('shirt','윗도리',(582,231,340,257)),
 ('socks','양말',(620,820,278,140)),('shoes','신발',(610,865,290,115)),
 ('glasses','안경',(688,113,140,48)),('cap','모자',(648,17,205,104)),
 ('watch','시계',(580,505,42,47)),('bag','가방',(655,255,195,340)),
 ('bracelet','팔찌',(894,514,35,30))]
dress=[]
im=Image.open(ROOT/'images/storage_dress/dress-items.png')
for i,(id,label,target) in enumerate(dress_defs):
 col=i%3;row=i//3;w,h=im.size
 bands=[(0,.38),(.385,.638),(.64,1)]
 top,bottom=bands[row]
 box=(round(col*w/3),round(top*h),round((col+1)*w/3),round(bottom*h))
 dress.append(piece(id,label,'dress-items',box,target,True))
 if id in ['socks','shoes']:
  # Preserve the gap between the boy's feet instead of stretching a close-set pair.
  l,t,r,b=box;middle=round((l+r)/2)
  parts=[]
  for index,region in enumerate([(l,t,middle,b),(middle,t,r,b)]):
   clipped=piece(id,label,'dress-items',region,target,True)
   parts.append(dict(crop=clipped['crop'],box=[0 if index==0 else .68,0,.32,1]))
  dress[-1]['parts']=parts

def book(id,label,title,chapterTitle,pieces,room,**extra):
 path=f'./images/storage_dress/{room}.png'
 return dict(id=id,label=label,title=title,heading=title,nav='sticker'+id.title(),storageKey=f'jaemin-{id}-stickers-v1',
  width=1536,height=1024,room=path,empty=path,chapters=[dict(id='items',title=chapterTitle,subtitle='하나씩 끌어서 알맞은 자리에 놓아요',pieces=pieces)],**extra)
books=[book('fridge','냉장고','냉장고 채우기','냉장고 전체 채우기',items[:8],'fridge-wide',hidden=True,returnNav='stickerKitchen',returnLabel='주방 스티커북'),
 book('vanity','화장대','화장대 정리하기','화장대에 올려요',vanity_items,'vanity-ivory',hidden=True,returnNav='stickerBedroom',returnLabel='침실 스티커북'),
 book('wardrobe','아빠 옷장','아빠 옷장 정리하기','아빠 옷장에 넣어요',adult_items,'dad-wardrobe-room-v4',sharedStorage=wardrobe_zones,retiredPieces={'items':['pants']},hidden=True,returnNav='stickerBedroom',returnLabel='침실 스티커북'),
 book('momwardrobe','엄마 옷장','엄마 옷장 정리하기','엄마 옷장에 넣어요',mom_items,'dad-wardrobe-room-v4',sharedStorage=mom_zones,hidden=True,returnNav='stickerBedroom',returnLabel='침실 스티커북'),
 book('kidswardrobe','어린이 옷장','어린이 옷장 정리하기','어린이 옷장에 넣어요',kids_items,'kids-wardrobe-room-v4',sharedStorage=kids_zones,retiredPieces={'items':['towel']},hidden=True,returnNav='stickerBedroom',returnLabel='침실 스티커북'),
 book('linen','이불장','이불장 정리하기','이불과 베개를 넣어요',linen,'linen',hidden=True,returnNav='stickerBedroom',returnLabel='침실 스티커북'),
 book('dress','옷입히기','옷입히기','재민이 옷입히기',dress,'dress-base-refined',description='옷 · 양말 · 신발 · 소품',completeMessage='외출 준비를 마쳤어요!')]
extend_storage(books)
source='/* Generated by scripts/build-storage-dress-catalog.py */\nwindow.STICKER_BOOKS.push(...'+json.dumps(books,ensure_ascii=False,indent=2)+');\n'
activities={
 'kitchen':[dict(label='냉장고 채우기',description='음료와 음식, 과일과 채소를 넣어요',nav='stickerFridge',target=[.85,.40]),
            dict(label='식판 차리기',description='밥과 반찬, 간식을 차려요',nav='stickerTray')],
 'bedroom':[dict(label='화장대 정리하기',description='드라이기와 화장품 일곱 가지를 올려요',nav='stickerVanity_items',target=[.634,.52]),
            dict(label='어린이 옷장',description='학교 가방, 찍찍이 운동화, 어린이 옷을 정리해요',nav='stickerKidswardrobe_items',target=[.88,.42]),
            dict(label='아빠 옷장',description='양복, 넥타이, 출근 가방을 정리해요',nav='stickerWardrobe_items',target=[.88,.57]),
            dict(label='엄마 옷장',description='원피스, 블라우스, 치마와 가방을 정리해요',nav='stickerMomwardrobe_items',target=[.88,.72]),
            dict(label='이불장 정리하기',description='넓은 칸에 이불과 베개를 넣어요',nav='stickerLinen_items',target=[.72,.86]),
            dict(label='옷입히기',description='재민이와 외출 준비를 해요',nav='stickerDress')]
}
source+='const storageActivities = '+json.dumps(activities,ensure_ascii=False)+';\nwindow.STICKER_BOOKS.forEach(book => { if (storageActivities[book.id]) book.activities = storageActivities[book.id]; });\n'
(ROOT/'js/data/storage-dress-data.js').write_text(source,encoding='utf-8')
print('Built refrigerator, wardrobe, linen, dress-up and meal tray catalogs.')
