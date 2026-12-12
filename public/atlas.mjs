// Open GTA 6 Map uses a 1024-unit square, with the origin in the upper left.
// Selected public/data/{places,locations}.json landmarks. These are area
// references, not exact spawn points. See the in-app attribution and README.
export const landmarks={
  trailer:[428.28125,701.21875,'唐尼的拖车'],yardSale:[308.15625,420.78125,'庭院旧货摊'],
  bayside:[497.2,473.9,'Bayside 公寓'],ufo:[334.21875,380.59375,'旅馆西北土路 · 候选点'],
  garage:[481.375,469,'La Perle 车库'],water:[473.4,524.9,'水务大楼屋顶'],
  cal:[418.8,720.3,'卡尔家'],gambit:[425.1,675.7,'Gambit Bay'],kenton:[449.5,690.5,'Kenton'],
  skeeter:[430.8,633.5,'Skeeter’s'],lake:[403.2,661.6,'Cottonmouth Lake'],
  motel:[344.7,403.8,'Starlet Motel'],moses:[310.6,409.6,'Watkins Auto Parts'],farm:[385.75,385.09,'农场跑道'],
  mud:[386.8,363.4,'Thrillbilly Mud Club'],port:[317.9,416.5,'港镇警局'],kalaga:[404.8,312.9,'Mount Kalaga'],
  pawn:[312.9,391.8,'Avery Pawn'],bowling:[312.4,411.5,'Kingpin Bowling'],capri:[289.25,506.78,'Capri'],
  salton:[466.8,530.9,'Salton 当铺'],cuba:[475.3,511.4,'El Rincon Notorio'],
  hotel:[573.2,462.3,'Y Hotel'],beach:[554.4,515.5,'Ocean Beach 码头'],court:[500.9,457.6,'Courtyard Bar'],
  mill:[491.65,312.15,'Millport'],perle:[476.8,474.2,'La Perle 改装店'],gym:[556.4,456.8,'Ajax Gym'],
  airport:[444.8,534.8,'Vice City 国际机场'],pent:[511.41,541.13,'Pegassi Residences'],plaza:[504.4,490.5,'Panos Plaza'],
  home:[438.5,684.9,'杰森家'],north:[441.6,676.8,'The Rusty Anchor'],
  center:[446.3,679.5,'社区中心'],gate:[419.1,600.9,'监狱主楼'],
  town:[447.8,681.1,'Key Lento 路牌'],south:[412.8,720.3,'珠宝店'],
  tower:[429.3,700.6,'Badger 研发塔'],bay:[357,614.5,'Watson Bay 水塔'],
  city:[467.3,506.4,'Saber 设施办公区'],swamp:[394.9,596.8,'Pelican Valley 观景塔']
}
const specific={
  'apt-pricks':[497.03125,473.75,'公寓客厅'],'apt-passion':[497.0625,473.9375,'公寓浴室'],
  'lobby-card':[496.6875,473.71875,'公寓大堂'],'ajax-card':[556.03125,457.03125,'健身房走廊'],
  'ajax-book':[556.53125,457.46875,'健身房训练区'],
  'motel-vicki':[345,402.4,'办公室'],'motel-victor':[345.6,404.8,'公共厨房'],'motel-bryson':[344.6,403.7,'洗衣房'],'motel-wizard':[345,404.8,'餐厅'],
  mandy:[442.9,682.6,'曼迪家'],clothing:[313.3,425.1,'Bargain World'],
  rum:[440.4,684.7,'雪莉家'],scooter:[440.4,684.7,'雪莉家'],
  prom:[451.3125,683.375,'换书点'],scan:[406,726.2,'纪念铭牌'],
  hair:[411.3,721.5,'理发店'],aimie:[442,676.6,'酒吧洗手间'],
  thelma:[429.4,700.5,'研发塔控制室'],'gold-store':[344.6,610,'西侧仓库']
}
export function position(key,id,full=false,chapter=1){
  const [x,y,label]=specific[id]||landmarks[key]
  if(!full&&chapter!==1)return {x:(x-256)/384,y:(y-256)/512,label}
  return full?{x:x/1024,y:y/1024,label}:{x:(x-320)/192,y:(y-448)/320,label}
}
// Keep labels at a fixed touch size as the layer underneath them scales.
export function bindAtlas(view,focus,previous,onMove){
  const world=view.querySelector('.world')
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
  const pointers=new Map()
  let x=0,y=0,z=1,moved=false,origin=null,lastPoint=previous||focus
  const height=()=>world.offsetHeight
  const pins=[...world.querySelectorAll('.pin')].sort((a,b)=>Number(b.classList.contains('selected'))-Number(a.classList.contains('selected')))
  function draw(){
    x=clamp(x,view.clientWidth*(1-z),0)
    y=clamp(y,view.clientHeight-height()*z,0)
    world.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'
    world.style.setProperty('--inverse',1/z)
    if(view.clientWidth&&height()){
      lastPoint={
        x:(view.clientWidth/2-x)/(view.clientWidth*z),
        y:(view.clientHeight/2-y)/(height()*z),zoom:z
      }
      if(onMove)onMove(lastPoint)
    }
    const shown=[]
    for(const pin of pins){
      const px=world.clientWidth*z*parseFloat(pin.style.left)/100
      const py=height()*z*parseFloat(pin.style.top)/100
      const key=pin.dataset?.do?.split(':')[1]
      const near=shown.find(p=>Math.hypot(p.x-px,p.y-py)<37)
      pin.hidden=!!near
      if(near){
        near.pin.classList.add('cluster')
        if(key)near.group.push(key)
      }else{
        pin.classList.remove('cluster')
        shown.push({x:px,y:py,pin,group:key?[key]:[]})
      }
    }
    for(const p of shown){
      if(!p.pin.dataset)continue
      if(p.group.length>1)p.pin.dataset.cluster=p.group.join(',')
      else delete p.pin.dataset.cluster
    }
  }
  function zoom(factor,cx,cy,dx=0,dy=0){
    const next=clamp(z*factor,1,16)
    x=cx-(cx-x)*next/z+dx
    y=cy-(cy-y)*next/z+dy
    z=next
    draw()
  }
  function centerOn(point){
    z=point.zoom
    x=view.clientWidth*(.5-z*point.x)
    y=view.clientHeight/2-height()*z*point.y
    draw()
  }
  centerOn(previous||focus)
  for(const b of view.querySelectorAll('[data-scale]')){
    b.onclick=()=>+b.dataset.scale?zoom(+b.dataset.scale,view.clientWidth/2,view.clientHeight/2):centerOn(focus)
  }
  function center(){
    const [a,b=a]=pointers.values()
    const rect=view.getBoundingClientRect()
    return [(a.clientX+b.clientX)/2-rect.left,(a.clientY+b.clientY)/2-rect.top,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)]
  }
  world.onpointerdown=e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return
    if(!pointers.size){moved=false;origin={x:e.clientX,y:e.clientY}}
    pointers.set(e.pointerId,e)
    e.target.setPointerCapture(e.pointerId)
  }
  world.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return
    const [a,b,d]=center()
    pointers.set(e.pointerId,e)
    const [c,f,g]=center()
    if(d||(origin&&Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>5))moved=true
    zoom(d?g/d:1,a,b,c-a,f-b)
  }
  world.onpointercancel=world.onpointerup=world.onlostpointercapture=e=>pointers.delete(e.pointerId)
  world.onclick=e=>{if(moved&&e.detail)e.stopPropagation()}
  world.onwheel=e=>{
    e.preventDefault()
    const rect=view.getBoundingClientRect()
    zoom(e.deltaY<0?1.25:.8,e.clientX-rect.left,e.clientY-rect.top)
  }
  if(view._ro)view._ro.disconnect()
  if(typeof ResizeObserver==='function'&&typeof Element==='function'&&view instanceof Element){
    let w=view.clientWidth,h=view.clientHeight
    view._ro=new ResizeObserver(()=>{
      if(view.clientWidth===w&&view.clientHeight===h)return
      w=view.clientWidth;h=view.clientHeight
      if(w&&h)centerOn(lastPoint)
    })
    view._ro.observe(view)
  }
}

// Distances use the square world map, independent of the regional crop.
export function nearby(rows,start,limit=5){
  const pending=new Set(rows.map(i=>i.place).filter(Boolean))
  const result=[]
  let from=start
  while(pending.size&&result.length<limit){
    const [x,y]=landmarks[from]
    const distance=k=>Math.hypot(landmarks[k][0]-x,landmarks[k][1]-y)
    from=[...pending].sort((a,b)=>distance(a)-distance(b))[0]
    result.push(from)
    pending.delete(from)
  }
  return result
}
