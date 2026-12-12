import test from 'node:test'
import assert from 'node:assert/strict'
import {items,restore,initial,check,group,suggestions,orders,places,selectChapter} from './public/guide.mjs'
import {readFileSync,existsSync} from 'node:fs'

test('overview, unlocks and day release',()=>{
  for(const [stage,count] of [26,7,9,15,9,12,13,14,5,10,17].entries()){
    assert.equal(check({...initial,stage}).length,count)
  }
  assert.equal(new Set(items.map(i=>i.id)).size,items.length)
})
test('passing the cutoff leaves unconfirmed errands for review and preserves manual marks',()=>{
  const s={...initial,stage:4,marks:{clock:'skip',rum:'done'}}
  assert.deepEqual(check(s).filter(i=>i.stage===1).map(i=>i.id),['scooter'])
  assert.equal(group(items.find(i=>i.id==='scooter'),s),'past')
  s.stage=1
  assert.equal(group(items.find(i=>i.id==='scooter'),s),'risk')
  assert.equal(s.marks.rum,'done')
})
test('backup round trip and invalid data',()=>{
  const s={...initial,stage:2,mode:0,stars:['chain'],marks:{rum:'done'}}
  assert.deepEqual(restore(JSON.stringify(s)),s)
  for(const bad of [{mode:4},{stage:-1},{stars:['invalid']},{marks:{rum:'invalid'}},{marks:null}]){
    assert.throws(()=>restore(JSON.stringify({...s,...bad})))
  }
  assert.throws(()=>restore('{'))
})
test('offline cache contains the entire static app',()=>{
  const worker=readFileSync('public/sw.js','utf8')
  for(const file of ['index.html','app.js','style.css','guide.mjs','story.mjs','library.mjs','leonida.webp','region.webp','world.webp','atlas.mjs','manifest.webmanifest','coast.svg','icon-192.png','icon-512.png']){
    assert.ok(existsSync('public/'+file)&&worker.includes('./'+file))
  }
})
test('preview the next scene before advancing and review when returning',()=>{
  const scene=stage=>check({...initial,stage}).map(i=>i.id)
  assert.ok(scene(2).includes('door'))
  assert.ok(!scene(2).includes('dance'))
  assert.ok(scene(5).includes('iguana'))
  assert.ok(!scene(6).includes('door'))
  assert.equal(group(items.find(i=>i.id==='door'),{...initial,stage:6}),'review')
  assert.ok(!check({...initial,stage:2,marks:{door:'done'}}).some(i=>i.id==='door'))
  assert.ok(!scene(3).includes('dance'))
})
test('collection leads remain separate and each entry has a source',()=>{
  assert.equal(items.filter(i=>!i.stage).length,11)
  for(const i of items){
    assert.ok(i.source?.[1].startsWith('https://')||i.slug)
    if(!i.stage)assert.equal(group(i,initial),'collect')
  }
  assert.ok(check(initial).every(i=>i.stage))
})

import {position,bindAtlas} from './public/atlas.mjs'
test('every guide has steps and all mapped entries fit the corresponding offline map',()=>{
  for(const i of items){
    assert.ok(i.route.length>=2&&i.steps.length>=2&&i.extra,i.id)
    const sequence=orders[i.chapter]
    assert.ok(sequence.includes(i.stage)||i.stage===undefined,i.id)
    if(i.until)assert.ok(sequence.indexOf(i.until)>sequence.indexOf(i.stage),i.id)
    for(const stage of sequence)assert.ok(group(i,{...initial,chapter:i.chapter,stage}),i.id)
    if(i.place===null)continue
    assert.ok(places[i.place],i.id)
    const pt=position(i.place,i.id,false,i.chapter)
    const full=position(i.place,i.id,true)
    assert.ok(pt.x>=1/16&&pt.x<=15/16&&pt.y>=.025&&pt.y<=.975,i.id)
    const [x,y,width,height]=i.chapter===1?[320,448,192,320]:[256,256,384,512]
    assert.ok(Math.abs(x+pt.x*width-full.x*1024)<1e-6,i.id)
    assert.ok(Math.abs(y+pt.y*height-full.y*1024)<1e-6,i.id)
  }
})
test('old backups keep their scene IDs and new activities respect scene boundaries',()=>{
  const old=restore('{"stage":3,"mode":1,"marks":{"door":"done"},"stars":["dance"]}')
  const ids=s=>check(s).map(i=>i.id)
  assert.ok(ids(old).includes('swamp'))
  assert.ok(!ids(old).includes('meditate'))
  assert.ok(ids({...old,stage:7}).includes('meditate'))
  assert.ok(!ids({...old,stage:6}).includes('swamp'))
  assert.equal(ids(old).filter(id=>id.startsWith('book-')).length,5)
  assert.ok(!ids(old).includes('aimie'))
  assert.equal(old.marks.door,'done')
})

test('pinch zoom follows touch midpoint and reset restores the original view',()=>{
  const reset={dataset:{scale:'0'}}
  const world={clientWidth:320,offsetHeight:320,style:{setProperty(){}},querySelectorAll:()=>[]}
  const view={clientWidth:320,clientHeight:320,querySelector:()=>world,querySelectorAll:()=>[reset],getBoundingClientRect:()=>({top:0,left:0})}
  bindAtlas(view,{x:.5,y:.5,zoom:1})
  const touch=(pointerId,clientX)=>({pointerId,clientX,clientY:160,target:{setPointerCapture(){}}})
  world.onpointerdown(touch(1,100))
  world.onpointerdown(touch(2,180))
  world.onpointermove(touch(2,260))
  assert.equal(world.style.transform,'translate(-100px,-160px) scale(2)')
  world.onpointerup(touch(2,260))
  world.onpointermove(touch(1,120))
  assert.equal(world.style.transform,'translate(-80px,-160px) scale(2)')
  reset.onclick()
  assert.equal(world.style.transform,'translate(0px,0px) scale(1)')
})

test('chapter changes remember independent stages and restore legacy progress',()=>{
  const s=restore('{"stage":5,"marks":{"door":"done"},"mode":1,"stars":["door"]}')
  assert.equal(s.chapter,1)
  selectChapter(s,4)
  assert.equal(s.stage,0)
  s.stage=42
  s.marks.pool='skip'
  selectChapter(s,1)
  assert.equal(s.stage,5)
  const imported=restore(JSON.stringify(s))
  selectChapter(imported,4)
  assert.equal(imported.stage,42)
  assert.deepEqual(imported.marks,{door:'done',pool:'skip'})
  assert.deepEqual(imported.stars,['door'])
  for(const bad of [{chapter:7},{chapter:4},{resume:{2:52}},{stage:999}]){
    assert.throws(()=>restore(JSON.stringify({...s,...bad})))
  }
})
test('advance checks only include this chapter and follow the active window',()=>{
  const ids=(chapter,stage)=>check({...initial,chapter,stage}).map(i=>i.id)
  for(let c=1;c<=6;c++){
    for(const stage of orders[c]){
      const pending=check({...initial,chapter:c,stage})
      assert.ok(pending.every(i=>i.chapter===c))
      const marks=Object.fromEntries(pending.map(i=>[i.id,'skip']))
      assert.deepEqual(check({...initial,chapter:c,stage,marks}),[])
    }
  }
  assert.ok(ids(1,7).includes('yacht'))
  assert.ok(ids(1,9).includes('handoff'))
  assert.ok(ids(2,22).includes('checkout'))
  assert.ok(ids(3,30).includes('yago'))
  assert.ok(ids(4,41).includes('shayna'))
  assert.ok(ids(4,42).includes('felipe'))
  assert.ok(!ids(4,43).includes('felipe'))
  assert.ok(ids(5,52).includes('postpone'))
  assert.ok(!ids(5,53).includes('postpone'))
  assert.ok(ids(5,54).includes('final-choice'))
})

test('chapter additions appear before transitions, with two references',()=>{
  const ids=(chapter,stage)=>check({...initial,chapter,stage}).map(i=>i.id)
  assert.ok(ids(1,7).includes('shades'))
  assert.ok(ids(1,10).includes('ring'))
  const motel=ids(2,23).filter(id=>id.startsWith('motel-'))
  assert.equal(motel.length,5)
  assert.ok(ids(3,32).includes('growler')&&ids(3,32).includes('halifax'))
  assert.ok(ids(4,42).includes('tracy')&&ids(4,42).includes('nola'))
  assert.ok(ids(4,44).includes('cafe'))
  assert.ok(ids(5,51).includes('hospital')&&ids(5,51).includes('law-office'))
  assert.ok(!ids(5,55).includes('hospital')&&!ids(5,55).includes('mattia'))
  assert.ok(!ids(5,52).includes('law-office'))
  for(const id of ['shades','ring',...motel,'growler','nola','tracy','hospital']){
    const i=items.find(i=>i.id===id)
    assert.notEqual(new URL(i.source[1]).host,new URL(i.also[1]).host)
  }
})
test('assistant follows manual progress, marks and chapter boundaries',()=>{
  for(const [chapter,sequence] of orders.entries())for(const stage of sequence){
    const s={...initial,chapter,stage}
    const picks=suggestions(s)
    assert.ok(picks.length<=3)
    if(!stage&&chapter!==6)assert.deepEqual(picks,[])
    else assert.ok(picks.length)
    for(const i of picks)assert.ok(i.chapter===chapter&&!['later','review','past'].includes(group(i,s)))
    s.marks=Object.fromEntries(picks.map((i,k)=>[i.id,k?'done':'skip']))
    assert.ok(suggestions(s).every(i=>!s.marks[i.id]))
  }
  assert.equal(suggestions({...initial,chapter:5,stage:55})[0].id,'law-office')
  assert.equal(suggestions({...initial,chapter:4,stage:42,marks:{shayna:'skip'}})[0].id,'felipe')
})

import {missions,byId,warnings,risk} from './public/guide.mjs'
import {goalsList,trophies,prerequisites,topics} from './public/library.mjs'
import {nearby} from './public/atlas.mjs'
test('mission sections and related guides resolve, with no unassigned story cards',()=>{
  const all=missions.flatMap(m=>m.parts.flat())
  assert.ok(items.filter(i=>i.stage&&i.chapter!==6).every(i=>all.includes(i)))
  for(const m of missions)assert.ok(m.parts.flat().every(i=>i.chapter===m.chapter))
  for(const [id,ids] of Object.entries(prerequisites)){
    assert.ok(byId[id]&&ids.every(k=>byId[k]&&byId[k].chapter<=byId[id].chapter))
  }
  for(const ids of Object.values(topics))assert.ok(ids.split(' ').every(id=>byId[id]))
  assert.equal(risk(byId.yago),'限时')
  assert.equal(risk(byId.calfish),'可补做')
})
test('advance warnings handle scene changes, skipped stages, chapter jumps and backtracking',()=>{
  const ids=(stage,target,chapter=1,marks={})=>warnings({...initial,chapter,stage,marks},chapter,target).map(i=>i.id)
  assert.ok(ids(2,5).includes('repairs'))
  assert.ok(ids(5,7).includes('dance'))
  assert.ok(!ids(5,6,1,{door:'done'}).includes('door'))
  assert.deepEqual(ids(6,5),[])
  assert.deepEqual(ids(0,9),[])
  assert.ok(ids(42,43,4).includes('felipe'))
  assert.ok(warnings({...initial,stage:23,chapter:2},3,0).some(i=>i.id==='motel-help'))
})
test('counts, award records and saved tips round-trip without accepting unknown items',()=>{
  assert.equal(new Set(trophies.map(i=>i.id)).size,55)
  assert.equal(new Set(goalsList.map(i=>i[0])).size,35)
  const data={...initial,marks:{'award-0-0':'done'},stars:['tip-1'],counts:{cards:16,vehicles:200000}}
  assert.deepEqual(restore(JSON.stringify(data)),data)
  for(const counts of [null,[],{cards:-1},{cards:1.2},{unknown:4}])assert.throws(()=>restore(JSON.stringify({...data,counts})))
})
test('nearby route starts at selected point and visits distinct places',()=>{
  const rows=['home','north','home','gate',null].map(place=>({place}))
  assert.deepEqual(nearby(rows,'home'),['home','north','gate'])
  assert.deepEqual(nearby(rows,'home',2),['home','north'])
  assert.deepEqual(nearby([],'home'),[])
})

test('redrawing a map keeps its geographic centre and zoom, reset uses the active landmark',()=>{
  let camera
  const reset={dataset:{scale:'0'}},plus={dataset:{scale:'2'}}
  const world={clientWidth:300,offsetHeight:500,style:{setProperty(){}},querySelectorAll:()=>[]}
  const view={clientWidth:300,clientHeight:300,querySelector:()=>world,querySelectorAll:()=>[reset,plus]}
  const attach=focus=>bindAtlas(view,focus,camera,point=>{camera=point})
  attach({x:.5,y:.6,zoom:1})
  plus.onclick()
  assert.deepEqual(camera,{x:.5,y:.6,zoom:2})
  const transform=world.style.transform
  attach({x:.4,y:.5,zoom:8})
  assert.equal(world.style.transform,transform)
  view.clientHeight=400
  attach({x:.4,y:.5,zoom:8})
  assert.deepEqual(camera,{x:.5,y:.6,zoom:2})
  reset.onclick()
  assert.deepEqual(camera,{x:.4,y:.5,zoom:8})
})

test('warnings skip calfish across chapters while catching new missables and previewing key items',()=>{
  assert.ok(!warnings({...initial,chapter:1,stage:4},2,0).some(i=>i.id==='calfish'))
  assert.ok(warnings({...initial,chapter:1,stage:2},1,5).some(i=>i.id==='repairs'))
  const ch1=warnings({...initial,chapter:1,stage:3},1,9).map(i=>i.id)
  assert.ok(ch1.includes('donnie-revolver')&&ch1.includes('donnie-shades'))
  const ch2=warnings({...initial,chapter:2,stage:23},3,0).map(i=>i.id)
  assert.ok(ch2.includes('arthur-hat')&&ch2.includes('cpd-shotgun'))
  const ch3=warnings({...initial,chapter:3,stage:32},4,0).map(i=>i.id)
  assert.ok(ch3.includes('apt-pricks')&&ch3.includes('apt-passion')&&ch3.includes('gil-pistol')&&ch3.includes('monty-pistol'))
  assert.ok(check({...initial,stage:6}).some(i=>i.id==='meditate'))
  assert.ok(check({...initial,stage:10}).some(i=>i.id==='clock'))
})

test('restore enforces strict trophy marks, star types, canonical resume keys and deduplication',()=>{
  const base={...initial,stars:['rum','rum','tip-0']}
  assert.deepEqual(restore(JSON.stringify(base)).stars,['rum','tip-0'])
  for(const bad of [
    {marks:{'award-0-0':'skip'}},
    {stars:['award-0-0']},
    {resume:{'1.0':0}},
  ]){
    assert.throws(()=>restore(JSON.stringify({...initial,...bad})))
  }
})

test('map ignores secondary mouse clicks, tracks cumulative slow drag and supports wheel zoom',()=>{
  const world={clientWidth:320,offsetHeight:320,style:{setProperty(){}},querySelectorAll:()=>[]}
  const view={clientWidth:320,clientHeight:320,querySelector:()=>world,querySelectorAll:()=>[],getBoundingClientRect:()=>({top:0,left:0})}
  bindAtlas(view,{x:.5,y:.5,zoom:1})
  world.onpointerdown({pointerType:'mouse',button:2,pointerId:9,clientX:10,clientY:10,target:{setPointerCapture(){}}})
  world.onpointermove({pointerType:'mouse',pointerId:9,clientX:50,clientY:50})
  assert.equal(world.style.transform,'translate(0px,0px) scale(1)')
  world.onpointerdown({pointerType:'mouse',button:0,pointerId:1,clientX:100,clientY:100,target:{setPointerCapture(){}}})
  for(let dx=2;dx<=8;dx+=2)world.onpointermove({pointerType:'mouse',pointerId:1,clientX:100+dx,clientY:100})
  let stopped=false
  world.onclick({detail:1,stopPropagation(){stopped=true}})
  assert.ok(stopped)
  world.onpointerup({pointerId:1})
  let prevented=false
  world.onwheel({deltaY:-100,clientX:160,clientY:160,preventDefault(){prevented=true}})
  assert.ok(prevented)
  assert.match(world.style.transform,/scale\(1\.25\)/)
})

test('map clusters overlapping pins into dataset.cluster and unclusters when zoomed in',()=>{
  const makePin=(key,left,top)=>{
    const classes=new Set()
    return {
      style:{left,top},
      dataset:{do:'stop:'+key},
      hidden:false,
      classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c)}
    }
  }
  const a=makePin('home','50%','50%')
  const b=makePin('north','52%','50%')
  const plus={dataset:{scale:'4'}}
  const world={clientWidth:320,offsetHeight:320,style:{setProperty(){}},querySelectorAll:()=>[a,b]}
  const view={clientWidth:320,clientHeight:320,querySelector:()=>world,querySelectorAll:()=>[plus]}
  bindAtlas(view,{x:.5,y:.5,zoom:1})
  assert.equal(b.hidden,true)
  assert.equal(a.classList.contains('cluster'),true)
  assert.equal(a.dataset.cluster,'home,north')
  plus.onclick()
  plus.onclick()
  assert.equal(b.hidden,false)
  assert.equal(a.classList.contains('cluster'),false)
  assert.equal(a.dataset.cluster,undefined)
})

test('cross-checked collectibles keep distinct landmarks and cautious deadlines',()=>{
  assert.equal(risk(byId['arthur-hat']),'建议提前')
  assert.ok(check({...initial,chapter:2,stage:20}).includes(byId['arthur-hat']))
  const seen=new Set()
  for(const id of ['donnie-shades','arthur-hat','apt-pricks','apt-passion','lobby-card','ajax-book','ajax-card','ufo-event']){
    const item=byId[id]
    assert.ok(item.note&&item.evidence)
    assert.notEqual(new URL(item.source[1]).host,new URL(item.also[1]).host)
    const {x,y}=position(item.place,id,true)
    seen.add([x,y].join(','))
  }
  assert.equal(seen.size,8)
})
