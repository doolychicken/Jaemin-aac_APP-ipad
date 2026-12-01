"""Photo sheets, saved sticker order and placement for the three bedroom wardrobes."""
from PIL import Image

from food import place
from storage_art import ROOT, piece


def place_in_wardrobe(item, zone, label, center, bottom, max_width, max_height, top=145):
    updated = place(item, center, bottom or top + max_height, max_width, max_height)
    if not bottom:
        updated['target'][1] = top / 1024
    item.update(updated, storageZone=zone, positionCue=label)


def wardrobe_shelves(layout, items_by_id):
    zones = []
    for zone, label, (left, top, width, height), (x, y), slots in layout:
        zones.append({
            'id': zone,
            'label': label,
            'target': [x / 1536, y / 1024],
            'bounds': [left / 1536, top / 1024, width / 1536, height / 1024],
        })
        for sticker_id, *slot in slots:
            place_in_wardrobe(items_by_id[sticker_id], zone, label, *slot)
    return zones

# Slot centers and baselines follow the photographic shelves and preserve saved ID order.
wardrobe_layout=[
 ('rail','옷걸이 칸',(55,104,1040,562),(575,79),[
  ('shirt',163,0,184,250,114),('button-shirt',358,0,185,277,114),
  ('suit-jacket',557,0,186,290,114),('hanging-pants',749,0,132,340,114),
  ('coat',952,0,185,325,114),('folded-shirt',160,0,179,197,469),
  ('long-sleeve',366,0,179,197,469),('shorts',576,0,184,181,469),('hanger',777,0,110,105,469)]),
 ('bags','가방 칸',(57,687,1038,143),(575,682),[
  ('bag',179,826,165,137),('navy-backpack',414,826,164,129),
  ('crossbody',680,826,177,132),('tote',938,826,163,130)]),
 ('shoes','신발 칸',(57,850,1038,92),(563,849),[
  ('shoes',177,936,143,82),('dress-shoes',414,936,145,82),
  ('white-sneakers',680,936,148,82),('sandals',938,936,145,82)]),
 ('tie-watch','넥타이·시계·손수건 칸',(1126,79,363,155),(1307,80),[
  ('tie',1180,230,105,128),('wristwatch',1306,230,105,114),('towel',1428,230,104,83)]),
 ('hat-belt','모자·안경·허리띠 칸',(1126,249,363,153),(1307,264),[
  ('cap',1189,396,116,110),('belt',1427,396,111,103),
  ('glasses',1315,342,109,49),('sunglasses',1315,396,109,49)]),
 ('scarf-gloves','목도리·장갑 칸',(1126,417,363,154),(1307,430),[
  ('scarf',1212,562,151,139),('gloves',1398,562,133,116)]),
 ('underwear','양말·속옷 칸',(1126,589,363,146),(1307,600),[
  ('socks',1212,728,126,106),('underwear',1398,728,144,107)]),
 ('folded','잠옷 칸',(1126,752,363,188),(1307,774),[
  ('pajamas',1307,933,173,136)]),
]

kids_layout=[
 ('rail','옷걸이 칸',(55,119,1070,597),(590,97),[
  ('shirt',169,0,228,268),('long-sleeve',402,0,230,262),('button-shirt',637,0,226,270),
  ('hanging-pants',821,0,132,356),('coat',1003,0,228,275),
  ('jacket',178,0,224,222,490),('vest',389,0,169,222,490),
  ('shorts',590,0,170,170,490),('winter-coat',811,0,205,222,490),
  ('hanger',1021,0,102,96,490)]),
 ('bags','가방 칸',(57,735,313,205),(210,723),[('bag',210,933,155,182)]),
 ('folded','접은 옷 칸',(370,735,755,205),(740,723),[
  ('folded-shirt',500,933,169,152),('pants',740,933,154,143),('pajamas',980,933,171,151)]),
 ('hats','모자·안경 칸',(1156,79,333,155),(1322,83),[
  ('cap',1234,230,139,124),('glasses',1410,163,125,51),('sunglasses',1410,227,125,51)]),
 ('belt-watch','허리띠·시계 칸',(1156,249,333,153),(1322,258),[
  ('belt',1248,396,125,103),('wristwatch',1408,396,112,119)]),
 ('scarf-gloves','목도리·장갑 칸',(1156,417,333,154),(1322,430),[
  ('scarf',1255,566,176,112),('gloves',1418,562,125,106)]),
 ('underwear','양말·속옷 칸',(1156,589,333,146),(1322,600),[
  ('socks',1240,728,107,102),('underwear',1412,728,125,101)]),
 ('shoes','신발 칸',(1156,752,333,188),(1322,774),[
  ('shoes',1240,933,106,109),('sandals',1412,933,122,102)]),
]

def wardrobe_eyewear():
    asset = 'wardrobe-eyewear'
    with Image.open(ROOT / f'images/storage_dress/{asset}.png') as sheet:
        width, height = sheet.size
    entries = [('glasses', '안경'), ('sunglasses', '선글라스')]
    return {
        sticker_id: piece(sticker_id, label, asset, (index * width // 2, 0, (index + 1) * width // 2, height),
                          (0, 0, 100, 'w'))
        for index, (sticker_id, label) in enumerate(entries)
    }


def base_wardrobe(items, extra_boxes):
    extra_defs=[('underwear','팬티',(1070,500,110,'w')),('hanger','옷걸이',(360,125,140,'w')),
                ('coat','외투',(520,125,240,'w')),('gloves','장갑',(1075,150,90,'h')),
                ('scarf','목도리',(350,620,150,'w')),('belt','허리띠',(600,635,110,'w'))]
    wardrobe_items=[dict(item) for item in items]+[piece(id,label,'wardrobe-extras',extra_boxes[i],target) for i,(id,label,target) in enumerate(extra_defs)]
    folded_shirt=dict(wardrobe_items[0],id='folded-shirt',label='접은 윗도리')
    wardrobe_items[1]['label']='접은 바지'
    wardrobe_items[5]['label']='배낭'
    wardrobe_items[6]['label']='운동화'
    new_wardrobe_labels=[
     ('shirt','반팔 티셔츠'),('long-sleeve','긴팔 티셔츠'),('button-shirt','남방'),
     ('hanging-pants','옷걸이에 건 바지'),('crossbody','크로스백'),('tote','토트백'),
     ('dress-shoes','구두'),('sandals','샌들'),('wristwatch','손목시계')
    ]
    with Image.open(ROOT/'images/storage_dress/wardrobe-arranged-items.png') as sheet:
     width,height=sheet.size
    new_wardrobe=[]
    for i,(pid,label) in enumerate(new_wardrobe_labels):
     col,row=i%3,i//3
     box=(col*width//3,row*height//3,(col+1)*width//3,(row+1)*height//3)
     new_wardrobe.append(piece(pid,label,'wardrobe-arranged-items',box,(0,0,100,'w')))
    wardrobe_items=[new_wardrobe[0],*wardrobe_items[1:],*new_wardrobe[1:],folded_shirt]
    return wardrobe_items


def build_adult(wardrobe_items):
    adult_sheets={
     'dad-wardrobe-clothes':[
      ('hanger','나무 옷걸이'),('long-sleeve','니트'),('button-shirt','흰 와이셔츠'),
      ('suit-jacket','양복 재킷'),('hanging-pants','양복 바지'),('coat','코트'),
      None,None,('pajamas','체크 잠옷'),
     ],
     'dad-wardrobe-accessories':[
      ('tie','넥타이'),('belt','가죽 허리띠'),('wristwatch','금속 손목시계'),
      ('cap','회색 모자'),('gloves','가죽 장갑'),('scarf','울 목도리'),
      ('socks','정장 양말'),('underwear','사각팬티'),None,
     ],
     'dad-wardrobe-bags-shoes':[
      ('bag','서류 가방'),('navy-backpack','노트북 백팩'),('crossbody','어깨 가방'),
      ('tote','업무용 토트백'),('towel','손수건'),('shoes','검은 구두'),
      ('dress-shoes','갈색 로퍼'),('white-sneakers','흰 운동화'),('sandals','실내 슬리퍼'),
     ],
    }
    wardrobe_by_id={}
    for asset,entries in adult_sheets.items():
     with Image.open(ROOT/f'images/storage_dress/{asset}.png') as sheet:
      width,height=sheet.size
     rows=(0,415,890,height) if asset=='dad-wardrobe-clothes' else (0,height//3,2*height//3,height)
     for index,entry in enumerate(entries):
      if entry is None: continue
      pid,label=entry
      col,row=index%3,index//3
      left=405 if pid=='underwear' else col*width//3
      box=(left,rows[row],(col+1)*width//3,rows[row+1])
      wardrobe_by_id[pid]=piece(pid,label,asset,box,(0,0,100,'w'))
    shirt_sheet='dad-wardrobe-hanging-shirts'
    with Image.open(ROOT/f'images/storage_dress/{shirt_sheet}.png') as sheet:
     width,height=sheet.size
    # Keep the saved IDs for the two shirts now shown on hangers.
    for index,(pid,label) in enumerate([('shirt','폴로 셔츠'),('folded-shirt','하늘색 와이셔츠')]):
     wardrobe_by_id[pid]=piece(pid,label,shirt_sheet,(index*width//2,0,(index+1)*width//2,height),(0,0,100,'w'))
    adult_ids=[item['id'] for item in wardrobe_items if item['id']!='pants']+['navy-backpack','white-sneakers','suit-jacket','tie']
    adult_items=[wardrobe_by_id[pid] for pid in adult_ids]
    with Image.open(ROOT/'images/storage_dress/dad-wardrobe-shorts.png') as sheet:
     shorts=piece('shorts','반바지','dad-wardrobe-shorts',(0,0,*sheet.size),(0,0,100,'w'))
    wardrobe_by_id['shorts']=shorts
    adult_items.append(shorts)
    eyewear = wardrobe_eyewear()
    wardrobe_by_id.update(eyewear)
    adult_items.extend(eyewear.values())
    return adult_items, wardrobe_shelves(wardrobe_layout, wardrobe_by_id)


def build_mother():
    # Reuse the adult shelf positions for a separate wardrobe and its own photos.
    mom_sheets={
     'mom-wardrobe-clothes':[
      ('shirt','ivory-blouse','아이보리 블라우스'),('button-shirt','dress','원피스'),('suit-jacket','blazer','재킷'),
      ('hanging-pants','slacks','정장 바지'),('coat','trench','트렌치코트'),('folded-shirt','lilac-blouse','반팔 블라우스'),
      ('long-sleeve','cardigan','카디건'),('shorts','skirt','주름치마'),('hanger','shorts','반바지'),
     ],
     'mom-wardrobe-accessories':[
      ('tie','silk-scarf','실크 스카프'),('wristwatch','watch','손목시계'),('towel','handkerchief','손수건'),
      ('cap','hat','벙거지 모자'),('belt','belt','허리띠'),('scarf','winter-scarf','털목도리'),
      ('socks','socks','양말'),('gloves','gloves','장갑'),('pajamas','pajamas','줄무늬 잠옷'),
     ],
     'mom-wardrobe-bags-shoes':[
      ('navy-backpack','backpack','노트북 백팩'),('crossbody','crossbody','어깨 가방'),('tote','tote','토트백'),
      ('bag','handbag','핸드백'),('shoes','pumps','굽 낮은 구두'),('dress-shoes','loafers','로퍼'),
      ('white-sneakers','sneakers','흰 운동화'),('sandals','slippers','실내 슬리퍼'),('underwear','underwear','속옷'),
     ],
    }
    mom_by_position={}
    for asset,entries in mom_sheets.items():
     with Image.open(ROOT/f'images/storage_dress/{asset}.png') as sheet:
      width,height=sheet.size
     for index,(position,pid,label) in enumerate(entries):
      col,row=index%3,index//3
      box=(col*width//3,row*height//3,(col+1)*width//3,(row+1)*height//3)
      mom_by_position[position]=piece(pid,label,asset,box,(0,0,100,'w'))

    def mom_slot(slot):
     position,cx,bottom,maxw,maxh,*top=slot
     maxw,maxh={'shorts':(170,197),'hanger':(154,181)}.get(position,(maxw,maxh))
     return mom_by_position[position]['id'],cx,bottom,maxw,maxh,*top

    eyewear = wardrobe_eyewear()
    mom_by_position.update(eyewear)
    mom_layout=[
     (zone,'스카프·시계·손수건 칸' if zone=='tie-watch' else label,bounds,anchor,[mom_slot(slot) for slot in slots])
     for zone,label,bounds,anchor,slots in wardrobe_layout
    ]
    mom_items=[mom_by_position[slot[0]] for _,_,_,_,slots in wardrobe_layout for slot in slots
               if slot[0] not in eyewear]
    mom_items.extend(eyewear.values())
    mom_zones=wardrobe_shelves(mom_layout,{item['id']:item for item in mom_items})
    return mom_items, mom_zones


def build_child(wardrobe_items):
    # Keep the existing IDs and order for stickers that can already be saved.
    kids_sheet='kids-wardrobe-items'
    with Image.open(ROOT/f'images/storage_dress/{kids_sheet}.png') as sheet:
     kids_width,kids_height=sheet.size
    kids_replacements={}
    for index,(pid,label) in enumerate([
     ('shirt','공룡 반팔 티셔츠'),('long-sleeve','줄무늬 긴팔 티셔츠'),('bag','학교 가방'),
     ('shoes','찍찍이 운동화'),('coat','어린이 비옷'),('pajamas','별무늬 잠옷'),
    ]):
     col,row=index%3,index//3
     box=(col*kids_width//3,row*kids_height//2,(col+1)*kids_width//3,(row+1)*kids_height//2)
     kids_replacements[pid]=piece(pid,label,kids_sheet,box,(0,0,100,'w'))
    adult_variants={'crossbody','tote','dress-shoes'}
    kids_additions='kids-wardrobe-jacket-vest-scarf'
    with Image.open(ROOT/f'images/storage_dress/{kids_additions}.png') as sheet:
     width,height=sheet.size
    for index,(pid,label) in enumerate([('jacket','점퍼'),('vest','조끼'),('scarf','목도리')]):
     box=(index*width//3,0,(index+1)*width//3,height)
     kids_replacements[pid]=piece(pid,label,kids_additions,box,(0,0,100,'w'))
    kids_items=[kids_replacements.get(item['id'],dict(item)) for item in wardrobe_items
                if item['id'] not in adult_variants and item['id']!='towel']
    kids_items.extend(kids_replacements[pid] for pid in ('jacket','vest'))
    seasonal_sheet='kids-wardrobe-winter-shorts'
    with Image.open(ROOT/f'images/storage_dress/{seasonal_sheet}.png') as sheet:
     width,height=sheet.size
    for index,(pid,label) in enumerate([('winter-coat','겨울 외투'),('shorts','반바지')]):
     box=(index*width//2,0,(index+1)*width//2,height)
     kids_items.append(piece(pid,label,seasonal_sheet,box,(0,0,100,'w')))
    kids_items.extend(wardrobe_eyewear().values())
    kids_by_id={item['id']:item for item in kids_items}
    kids_by_id['scarf']['rotate']=90
    return kids_items, wardrobe_shelves(kids_layout, kids_by_id)
