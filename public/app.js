import {tips,tipSources,topics,awards,targets,goalsList,trophies,prerequisites} from './library.mjs'
import {position,bindAtlas,nearby} from './atlas.mjs'
import {orders,chapters,selectChapter,isKey,places,items,stages,modes,initial,restore,group,check,suggestions,missions,byId,warnings,risk} from './guide.mjs'

const $=q=>document.querySelector(q)
const paths={
  list:'M3 6l2 2 4-5M12 6h9M3 13l2 2 4-5M12 13h9M4 20h17',
  map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15M15 6v15',
  compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 8l-2.5 5.5L8 16l2.5-5.5z',
  chart:'M4 20v-7h3v7zM11 20V4h3v16zM18 20V9h3v11z',
  search:'M17 17l5 5 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
  settings:'M3 7h5m5 0h8M3 17h10m5 0h3M13 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  right:'M9 6l6 6-6 6', down:'M6 9l6 6 6-6',close:'M6 6l12 12M6 18L18 6',
  tick:'M5 12l5 5L20 7',star:'M6 3h12v18l-6-4-6 4z',
  shield:'M12 2l9 4v5q0 7-9 11-9-4-9-11V6z M8 12l3 3 5-6'
}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`
const btn=(action,label,cls='')=>`<button data-do="${action}" class="${cls}">${label}</button>`
const dialog=$('dialog'), input=$('#search input'), key='pilot-v1'
const normalizeSearch=t=>String(t??'').toLowerCase().replaceAll('露西亚','露西娅').replace(/[’‘]/g,"'")
const groups={scene:'场景互动',important:'关键提醒',pickup:'接人时 · Coming Home',party:'酒吧自由交谈',morning:'冥想与沼泽委托',risk:'本周目可错过',books:'家中读物 · 第一章限定',timed:'限时来电',optional:'出发接人前',past:'已过建议节点 · 待核对',review:'先前场景 · 待核对',tips:'实用提示',local:'顺路探索',collect:'黄金武器 · 探索线索',later:'后续阶段',done:'已完成',skip:'已跳过'}
const tabs=[[0,'清单','list'],[3,'地图','map'],[4,'助手','compass'],[2,'收藏','star'],[1,'进度','chart']]
let section='task',scope='all'
const scrollPositions={}
function leaveSearch(){
  input.value=''
  $('#search').hidden=true
}
let area='',located='',dirty=false,hideDoneCounts=false,hideDoneTrophies=false
let s=structuredClone(initial),tab=0,timer
function hideToast(){
  clearTimeout(timer)
  $('#toast').hidden=true
  $('#sheet-toast').hidden=true
}
function toast(msg,undo){
  hideToast()
  const el=dialog.open?$('#sheet-toast'):$('#toast')
  el.hidden=false
  el.textContent=msg
  if(undo){
    const action=document.createElement('button')
    action.textContent='撤销'
    action.onclick=()=>{el.hidden=true;undo()}
    el.append(action)
  }
  timer=setTimeout(()=>el.hidden=true,undo?5000:3000)
}
try{const saved=localStorage.getItem(key);if(saved)s=restore(saved)}
catch{toast('无法读取本机进度，请检查浏览器存储或导入备份')}
const backupKey='pilot-backup-v1'
const dayMs=86400000
const backup={days:7,since:0,exported:0,imported:0,later:0}
try{
  const saved=JSON.parse(localStorage.getItem(backupKey))
  if(saved){
    if([0,3,7,14].includes(saved.days))backup.days=saved.days
    for(const k of ['since','exported','imported','later'])if(Number.isFinite(saved[k]))backup[k]=saved[k]
  }
}catch{}
function progressKey({chapter,stage,resume,marks,stars,counts}){
  return JSON.stringify([chapter,stage,resume,marks,stars,counts])
}
let lastProgress=progressKey(s)
function paintBackup(){
  const baseline=Math.max(backup.imported,backup.exported)
  const due=backup.days&&backup.since&&Date.now()>=Math.max(backup.later,(baseline||backup.since)+backup.days*dayMs)
  $('#backup-reminder').hidden=!due||![0,1].includes(tab)||!$('#search').hidden
  const panel=$('#backup-options')
  if(panel)panel.innerHTML=segments('backupDays',[['0','关闭'],['3','3 天'],['7','7 天'],['14','14 天']],String(backup.days))+
    '<p>'+(backup.exported?'上次发起导出 · '+new Date(backup.exported).toLocaleString('zh-CN'):'尚未在本机导出')+'</p>'
}
function saveBackup(){
  try{localStorage.setItem(backupKey,JSON.stringify(backup))}
  catch{toast('备份提醒设置未保存')}
  paintBackup()
}
if(!backup.since&&!backup.exported&&!backup.imported&&lastProgress!==progressKey(initial)){
  backup.since=Date.now()
  saveBackup()
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)paintBackup()})
function persist(){
  try{
    localStorage.setItem(key,JSON.stringify(s))
    document.body.classList.remove('unsaved')
    const current=progressKey(s)
    if(current!==lastProgress&&!backup.since){
      backup.since=Date.now()
      saveBackup()
    }
    lastProgress=current
  }catch{
    document.body.classList.add('unsaved')
  }
}
function save(){
  persist()
  render()
}
dialog.addEventListener('close',()=>{
  $('#sheet-toast').hidden=true
  if(dirty){dirty=false;render()}
})
for(const b of document.querySelectorAll('header button')) b.innerHTML=icon(b.dataset.do)
const title=i=>s.mode?i.name:i.minimal
const hint=i=>s.mode?i.hint:i.early||(i.stage?'节点 '+orders[i.chapter].indexOf(i.stage)+' · '+risk(i):'开放章节待核实')
const deadline=()=>s.mode?'建议回家触发 Recalibration 前完成':'建议在进度节点 '+orders[1].indexOf(9)+' 前完成'
const stageName=k=>s.mode?stages[k]:'进度节点 '+orders[s.chapter].indexOf(k)
function row(i){
  const done=s.marks[i.id]==='done'
  const tag=risk(i)
  return `<article class="${done?'done':''}">
    <button data-do="done:${i.id}" aria-label="${done?'撤销完成':'标记完成'} · ${title(i)}" aria-pressed="${done}"><span>${done?icon('tick'):''}</span></button>
    ${btn('detail:'+i.id,`<div><b>${done||['顺路','统计','提示'].includes(tag)?'':'<span class="flag" data-risk="'+tag+'">'+tag+'</span>'}${title(i)}${s.marks[i.id]==='skip'?' · 已跳过':''} ${s.stars.includes(i.id)?icon('star'):''}</b><p>${hint(i)}</p></div>${icon('right')}`)}
  </article>`
}
let showAtlas=false,mapFilter='all',camera=null
const regionalImage='region.webp'
const mainlandImage='leonida.webp'
const localMap=()=>s.chapter===1?regionalImage:mainlandImage
const worldImage='world.webp'
const filters={all:'全部',todo:'待办',stars:'收藏',story:'剧情',loot:'收集'}
function regionMap(rows){
  mapRows=rows
  const areas=Object.entries(places).filter(([key])=>rows.some(i=>i.place===key))
  const pins=areas.map(([key,label],idx)=>{
    const pt=position(key,key===area?located:'',showAtlas,s.chapter)
    const subset=rows.filter(i=>i.place===key)
    const type=subset.every(isLoot)?'loot':subset.some(isLoot)?'mixed':'story'
    const faded=subset.every(i=>s.marks[i.id]==='done')
    return `<button class="pin ${key} ${type}${faded?' faded':''}${area===key?' selected':''}" aria-label="${label}" data-do="stop:${key}" style="left:${pt.x*100}%;top:${pt.y*100}%"><b><span>${idx+1}</span></b></button>`
  }).join('')
  const active=rows.filter(routeEligible)
  const path=routeStart?nearby(active,routeStart):[]
  const route=routePanel(active,path)
  const points=[routeStart,...path].filter(Boolean).map(key=>{
    const pt=position(key,key===area?located:'',showAtlas,s.chapter)
    return pt.x*1000+','+pt.y*1000
  })
  const line=path.length?`<svg class="itinerary" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points.join(' ')}" vector-effect="non-scaling-stroke"/></svg>`:'' 
  const background=`<img alt="" draggable="false" src="${showAtlas?worldImage:localMap()}">`
  const chips=areas.map(([key,label],idx)=>{
    const n=rows.filter(i=>i.place===key&&!s.marks[i.id]).length
    return btn('area:'+key,`<b>${idx+1}</b>${label} · ${n}`,area===key?'active':'')
  }).join('')
  return `<section class="map-panel">${route}<div class="filters">${Object.entries(filters).map(([k,v])=>btn('filter:'+k,v,mapFilter===k?'active':'')).join('')}</div>
    <div class="atlas ${showAtlas?'full':s.chapter===1?'':'mainland'}"><div class="world">${background}${line}${pins}</div>
    <div class="zoom"><button data-scale="1.6" aria-label="放大">＋</button><button data-scale=".625" aria-label="缩小">−</button><button data-scale="0" aria-label="复位">⤢</button></div></div>
    <p class="map-caption">${area?'地标参考 · '+position(area,located).label:'双指缩放地图，点编号查看攻略'}</p>
    <div class="legend"><span>剧情</span><span>收集</span><span>混合</span><span>已完成</span></div><div class="regions">${chips}</div>
    ${area?btn('area:','全部区域 ×','choice'):''}
    ${btn('toggleMap',showAtlas?'返回区域地图':'查看全境底图','choice')}
    <details class="credit"><summary>Open GTA 6 Map · CC BY 4.0${icon('down')}</summary><p>三张地图均已内置。夜间切片经拼接压缩，筛选社区坐标并叠加中文标记。地点仅供参考，以游戏内提示为准。</p>
    <a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener noreferrer">Open GTA 6 Map · fbritoferreira</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></details></section>`
}
function chapterMenu(){
  const options=chapters.slice(1).map((name,index)=>{
    const c=index+1
    const list=items.filter(i=>i.chapter===c&&i.stage)
    const done=list.filter(i=>s.marks[i.id]==='done').length
    return btn('chapter:'+c,`<b>${name}</b><span>${done} / ${list.length}</span>${icon(c===s.chapter?'tick':'right')}`,'choice chapter-choice')
  })
  openSheet('切换章节',`<p>每章单独记住剧情节点。切换章节不会勾选或清除任何事项。</p>${options.join('')}`)
}
function resetView(keepTab=false){
  selectedMission=routeStart='';expandedMap=false;camera=null
  hideToast()
  expanded.clear();viewKey=''
  if(!keepTab)tab=0
  area='';located='';showAtlas=false;mapFilter='all'
  leaveSearch();section='task';scope='all'
  for(const id of Object.keys(scrollPositions))delete scrollPositions[id]
  dialog.close()
  save()
  document.documentElement.scrollTop=0
}
let selectedMission='',expandedMap=false,routeStart=''
const missionTitle=m=>s.mode?m.name:m.parts[1][0].minimal
function taskMenu(){
  const choices=orders[s.chapter].slice(1).map(k=>{
    const list=missions.filter(m=>m.chapter===s.chapter&&m.stage===k)
    return list.length?'<h2>'+stageName(k)+'</h2>'+list.map(m=>btn('mission:'+m.id,missionTitle(m)+icon('right'),'choice')).join(''):''
  })
  openSheet('选择正在玩的任务','<p>按建议查看节点排列。切换任务只改变助手视图，剧情进度由你手动调整。</p>'+choices.join(''))
}
function missionView(){
  if(s.chapter===6)return ''
  const m=missions.find(m=>m.chapter===s.chapter&&m.id===selectedMission)
  let html=btn('tasks',(m?missionTitle(m):'选择正在玩的任务')+icon('down'),'task-select')
  if(!m)return html
  html+='<p class="context">按实际任务选择分支，已跳过的条目可以在详情中恢复。</p>'
  const parts=m.parts.map((part,k)=>part.length?'<h2>'+['开始前','任务中','离开前与后续'][k]+'</h2>'+part.map(i=>row(i)).join(''):'')
  const next=orders[s.chapter][orders[s.chapter].indexOf(s.stage)+1]
  const inTask=m.parts.flat().some(i=>i.stage===s.stage)
  return html+parts.join('')+'<div class="pair">'+btn('mission:','结束查看')+btn('tasks','换个任务')+'</div>'+
    (next&&inTask?btn('set:'+next,'推进至 '+stageName(next)+icon('right'),'choice'):'')
}
function changeProgress(chapter,stage,confirmed=false,keepTab=false){
  const pending=warnings(s,chapter,stage)
  if(!confirmed&&pending.length){
    openSheet('推进前再看一眼',`<p>切换后以下 ${pending.length} 项将离开当前提醒范围，部分仍可回访。没有勾选不代表没有完成。</p>
      ${pending.map(i=>'<p class="warning">'+risk(i)+' · '+title(i)+'</p>').join('')}
      ${btn('close','先留在这里','primary')}${btn('proceed:'+chapter+'-'+stage,'仍然切换至 '+(chapter===s.chapter?stageName(stage):chapters[chapter]),'choice')}`)
    return
  }
  if(chapter!==s.chapter)selectChapter(s,chapter)
  s.stage=stage
  resetView(keepTab)
}
function encyclopedia(query,starsOnly=false){
  const found=tips.map(([name,body,src],k)=>{
    const id='tip-'+k,starred=s.stars.includes(id)
    if((starsOnly&&!starred)||!normalizeSearch(name+body).includes(query))return ''
    const sources=src===undefined?[]:Array.isArray(src)?src:[src]
    return `<details class="tip" data-block="${id}" ${query?'open':''}><summary>${starred?icon('star'):''}${name}${icon('down')}</summary><p>${body}</p>
      ${btn('bookmark:'+id,starred?'取消收藏':'收藏技巧','choice')}
      ${sources.map(idx=>reference(tipSources[idx])).join('')}</details>`
  }).join('')
  return found?'<h2>随手查</h2>'+found:''
}
function browse(){
  const sections=Object.entries(topics).map(([label,ids])=>{
    const cards=ids.split(' ').map(id=>byId[id])
    return `<details data-block="${label}"><summary>${label} · ${cards.length}${icon('down')}</summary>${cards.map(i=>btn('detail:'+i.id,chapters[i.chapter]+' · '+title(i)+icon('right'),'choice')).join('')}</details>`
  })
  return '<h2>攻略百科</h2>'+sections.join('')
}
const tally=()=>goalsList.filter(([id,,goal])=>s.counts[id]>=goal).length
const remaining=(goal,n)=>n>=goal?'达标':'还差 '+(goal-n).toLocaleString('en-US')
function counterView(){
  const filter=segments('countFilter',[['all','全部'],['todo','仅看未达标']],hideDoneCounts?'todo':'all')
  const sections=Object.entries(targets).map(([label,rows])=>{
    const visible=rows.filter(([id,,goal])=>!hideDoneCounts||(s.counts[id]||0)<goal)
    if(!visible.length)return ''
    return `<section class="count-group"><h2>${label}</h2>`+visible.map(([id,name,goal])=>{
      const reached=(s.counts[id]||0)>=goal
      return `<label class="counter${reached?' done':''}">${name}<input type="number" inputmode="numeric" min="0" max="999999999" data-count="${id}" value="${s.counts[id]??''}" placeholder="0"><span> / ${goal.toLocaleString('en-US')}<small>${remaining(goal,s.counts[id]||0)}</small></span></label>`
    }).join('')+'</section>'
  }).join('')
  openSheet('100% 核对 · '+tally()+' / '+goalsList.length,`<p>照游戏统计录入累计数，通关填 1。输入后自动保存在本机。各项权重不同，达标数无法直接换算成游戏百分比。</p>${filter}${sections||'<p class="empty">全部 '+goalsList.length+' 项均已达标。</p>'}${reference(tipSources[5])}<br>${reference(['GTA Bites','https://www.gtabites.com/guides/gta-6-100-percent-completion'])}`)
}
dialog.addEventListener('input',e=>{
  const field=e.target,id=field.dataset.count
  if(!id||!field.validity.valid)return
  const goal=goalsList.find(row=>row[0]===id)[2]
  if(field.value==='')delete s.counts[id]
  else s.counts[id]=field.valueAsNumber
  field.nextElementSibling.querySelector('small').textContent=remaining(goal,s.counts[id]||0)
  field.closest('.counter')?.classList.toggle('done',(s.counts[id]||0)>=goal)
  $('#title').textContent='100% 核对 · '+tally()+' / '+goalsList.length
  dirty=true
  persist()
})
// Keep the input mounted while typing, including when passing the target mid-number.
dialog.addEventListener('focusout',e=>{
  const field=e.target,id=field.dataset.count
  if(!id)return
  if(!field.validity.valid){
    field.value=s.counts[id]??''
    toast('请填非负整数，已恢复上次有效数值')
  }
  const row=field.closest('.counter.done')
  if(!hideDoneCounts||!row)return
  const group=row.closest('.count-group')
  row.remove()
  if(!group.querySelector('.counter'))group.remove()
  if(!dialog.querySelector('.count-group')&&dialog.open)counterView()
})
function trophyView(opened=[]){
  const done=trophies.filter(t=>s.marks[t.id]==='done').length
  const filter=segments('trophyFilter',[['all','全部'],['todo','仅看未解锁']],hideDoneTrophies?'todo':'all')
  const sections=Object.keys(awards).map(section=>{
    const entries=trophies.filter(t=>t.section===section)
    const visible=entries.filter(t=>!hideDoneTrophies||!s.marks[t.id])
    if(!visible.length)return ''
    const sources=section==='隐藏'?[
      ['Bad Luck · CheatSix','https://cheatsix.com/trophies/bad-luck-i-guess/'],
      ['Bad Luck · WPGG','https://wpgg.io/wiki-pages/bad-luck-i-guess-trophy-trophies/'],
      byId['ufo-event'].source,byId['ufo-event'].also
    ]:section==='活动'?[byId.joy.also,byId.joy.third]:[]
    return `<details data-section="${section}" ${opened.includes(section)?'open':''}><summary>${section} · ${entries.filter(t=>s.marks[t.id]).length} / ${entries.length}${icon('down')}</summary>
      ${visible.map(t=>`<button class="choice${s.marks[t.id]?' done':''}" data-do="trophy:${t.id}" aria-pressed="${!!s.marks[t.id]}">${t.label}${s.marks[t.id]?icon('tick'):'○'}</button>`).join('')}
      ${sources.map(reference).join('<br>')}</details>`
  }).join('')
  openSheet('奖杯记录 · '+done+' / '+trophies.length,`<p>按 PS 奖杯整理，含白金。展开含剧透的分类，对照平台记录手动勾选。此处用简写标识，未确认的触发条件以平台为准。</p>${filter}${sections||'<p class="empty">全部 '+trophies.length+' 项奖杯均已解锁。</p>'}${reference(tipSources[3])}<br>${reference(tipSources[4])}`)
}
function requirements(i){
  const ids=prerequisites[i.id]
  if(!ids)return ''
  return '<details><summary>没触发？检查前置与相关步骤'+icon('down')+'</summary><p>勾选仅供参考，分支和等待条件见攻略步骤。</p>'+ids.map(id=>{
    const p=byId[id]
    return btn('detail:'+id,chapters[p.chapter]+' · '+title(p)+' · '+(groups[s.marks[id]]||'未确认'),'choice')
  }).join('')+'</details>'
}
function clusterStop(keys){
  const activeKeys=keys.filter(k=>mapRows.some(i=>i.place===k))
  if(activeKeys.length<=1)return mapStop(activeKeys[0]||keys[0])
  openSheet(`附近 ${activeKeys.length} 处地标`,'<p>地图缩小状态下重叠的地标，可直接选择或放大地图分开查看。</p>'+activeKeys.map(k=>{
    const subset=mapRows.filter(i=>i.place===k)
    const todo=subset.filter(i=>!s.marks[i.id]).length
    return btn('pick:'+k,`<b>${places[k]}</b><span>${todo?todo+' 项待办':'已全部处理'}</span>${icon('right')}`,'choice chapter-choice')
  }).join(''))
  for(const b of dialog.querySelectorAll('[data-do^="pick:"]')){
    b.onclick=e=>{
      e.stopPropagation()
      mapStop(b.dataset.do.split(':')[1],false,true,()=>clusterStop(activeKeys),'‹ 返回附近地标')
    }
  }
}
function mapStop(key,routeOnly=false,focusMap=true,parent=null,parentLabel='‹ 返回附近地标'){
  if(focusMap){
    if(routeOnly)camera=null
    area=key;located='';render()
  }
  const cards=mapRows.filter(i=>i.place===key&&(!routeOnly||routeEligible(i)))
  if(!cards.length){
    if(parent)parent()
    else dialog.close()
    return
  }
  if(cards.length===1&&focusMap){
    detail(cards[0],null,parent,parentLabel)
    return
  }
  openSheet(places[key],(parent?btn('previous',parentLabel,'choice previous'):'')+cards.map(i=>btn('detail:'+i.id,(s.marks[i.id]?groups[s.marks[i.id]]+' · ':'')+title(i)+icon('right'),'choice')).join(''))
  if(parent)$('#sheet .previous').onclick=parent
  for(const link of dialog.querySelectorAll('[data-do^="detail:"]')){
    link.onclick=e=>{
      e.stopPropagation()
      detail(byId[link.dataset.do.split(':')[1]],null,()=>mapStop(key,routeOnly,false,parent,parentLabel),'‹ 返回 '+places[key])
    }
  }
}
let mapRows=[]
const isLoot=i=>i.loot||['book','local'].includes(i.kind)||!i.stage
const routeEligible=i=>!s.marks[i.id]&&i.stage&&!['review','past','later'].includes(group(i,s))
function routePanel(active,path){
  const route=path.map((key,k)=>btn('visit:'+key,(k+1)+' · '+places[key]+' · '+active.filter(i=>i.place===key).length,'stop')).join('')
  return `<div class="pair">${btn('expandMap',expandedMap?'退出全屏':'全屏地图')}${btn('route',routeStart?'结束路线':area?'从这里顺路清扫':'选起点规划路线')}</div>
    ${routeStart?'<p>从'+places[routeStart]+'出发 · 按直线就近串联最多 5 个待办地标，不计算道路。'+(!s.stage?'全章概览含后续任务。':'')+'</p><div class="regions">'+(route||'筛选范围内暂无可规划事项')+'</div>':''}`
}
const reference=([site,url])=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${site} · 外部资料，含剧透 ↗</a>`
function segments(action,options,value){
  return '<div class="segments">'+options.map(([id,label])=>
    `<button data-do="${action}:${id}" aria-pressed="${id===value}">${label}</button>`).join('')+'</div>'
}
function progressView(){
  const metric=(action,label,count,total)=>btn(action,`<span>${label}</span><b>${count} <small>/ ${total}</small></b><progress aria-label="${label}" value="${count}" max="${total}"></progress>`,'metric')
  const rows=chapters.slice(1).map((label,k)=>{
    const c=k+1
    const cards=items.filter(i=>i.chapter===c&&i.stage)
    const done=cards.filter(i=>s.marks[i.id]==='done').length
    return btn('chapter:'+c,`<b>${label}</b><progress aria-label="${label}" value="${done}" max="${cards.length}"></progress><span>${done} / ${cards.length}</span>${icon('right')}`,'choice track')
  })
  return '<h1>我的进度</h1><div class="metrics">'+metric('trophies','奖杯追踪',trophies.filter(t=>s.marks[t.id]).length,trophies.length)+metric('counts','100% 核对',tally(),goalsList.length)+'</div><h2>章节清单</h2><p class="context">点击章节继续查看。清单勾选数与游戏完成度分开记录。</p>'+rows.join('')
}
function searchResults(query){
  const results=items.filter(i=>matchesQuery(i,query))
  const order=[s.chapter,...[...chapters.keys()].filter(c=>c&&c!==s.chapter)]
  const sections=order.map(c=>{
    const cards=results.filter(i=>i.chapter===c)
    return cards.length?'<h2>'+chapters[c]+(s.chapter===c?' · 当前':'')+' <small>'+cards.length+'</small></h2>'+cards.map(i=>row(i)).join(''):''
  })
  return encyclopedia(query)+sections.join('')||'<p class="empty">没有匹配项，试试人物名或地点。'+(!s.mode?'低剧透模式只查可见的攻略提示。':'')+'</p>'
}
function assistantView(current){
  const options=[['task','当前任务'],['topics','攻略百科'],['tips','实用技巧']]
  const bar=segments('section',options,section)
  if(section==='topics')return bar+browse()
  if(section==='tips')return bar+encyclopedia('')
  const mission=missionView()
  if(selectedMission)return bar+mission
  const picks=suggestions(s)
  const missed=current.filter(i=>isKey(i)&&['past','review'].includes(group(i,s)))
  const next=!s.stage&&s.chapter!==6?btn('stage','选择进度，获取本章建议'+icon('right'),'choice'):
    picks.length?'<p class="context">根据你选的进度推荐</p>'+picks.map(i=>row(i)).join(''):'<p>当前没有新的建议，可以核对先前场景。</p>'
  return bar+mission+'<h2 class="done">现在先做什么</h2>'+next+(missed.length?`<details data-block="missed"><summary>先前未确认的关键项 · ${missed.length}${icon('down')}</summary>${missed.map(i=>row(i)).join('')}</details>`:'')
}
function matchesQuery(i,query){
  const fields=[title(i),hint(i)]
  if(s.mode)fields.push(i.en,...i.route,...i.steps,places[i.place],i.stage===5||i.stage===6?'Coming Home':'')
  if(s.mode===2)fields.push(i.extra)
  return normalizeSearch(fields.join(' ')).includes(query)
}
// Remember open sections separately for each tab and filter during this visit.
const expanded=new Map()
let viewKey=''
function render(){
  const blocks=()=>[...document.querySelectorAll('#list details[data-block]')]
  if(viewKey)expanded.set(viewKey,blocks().filter(d=>d.open).map(d=>d.dataset.block))
  viewKey=input.value.trim()||(tab===4&&section==='task'&&selectedMission)?'':[tab,tab===0?scope:tab===4?section:''].join('/')
  drawPage()
  const opened=expanded.get(viewKey)
  if(!opened)return
  const sections=blocks()
  if(opened.length&&!sections.some(d=>opened.includes(d.dataset.block)))return
  for(const d of sections)d.open=opened.includes(d.dataset.block)
}
function drawPage(){
  paintBackup()
  const searching=!$('#search').hidden
  const query=normalizeSearch(input.value.trim())
  const globalSearch=!!query&&tab!==3&&tab!==2
  $('.hero').hidden=tab===1||tab===2||globalSearch
  $('.hero').classList.toggle('compact',tab!==0)
  $('#check').hidden=tab!==0||s.chapter===6||globalSearch
  $('header [data-do=search]').setAttribute('aria-expanded',searching)
  $('nav').innerHTML=tabs.map(([k,label,path])=>`<button data-do="tab:${k}" ${tab===k?'aria-current="page"':''}>${icon(path)}${label}</button>`).join('')
  input.placeholder=tab===3?'搜索本章地图':tab===2?'在收藏中搜索':'搜索所有章节和技巧'
  input.setAttribute('aria-label',input.placeholder)
  document.body.classList.toggle("map-open",tab===3&&expandedMap)
  const current=items.filter(i=>i.chapter===s.chapter)
  const chapter=current.filter(i=>i.stage)
  document.title='GTA VI Pilot · '+chapters[s.chapter]
  $('.hero small').textContent=s.chapter===6?'POST GAME':'CHAPTER 0'+s.chapter
  $('#chapter').innerHTML=chapters[s.chapter]+icon('down')
  $('#stage').hidden=s.chapter===6
  const count=chapter.filter(i=>group(i,s)==='done').length
  $('#stage').innerHTML=(s.stage?stageName(s.stage):'选择当前进度')+icon('down')
  $('#progress').innerHTML=`<div>已完成 <strong>${count}</strong> / ${chapter.length}</div><progress value="${count}" max="${chapter.length}"></progress>`
  const pending=check(s)
  const n=pending.length
  const label=!s.stage?'全章概览':pending.some(i=>group(i,s)==='later')?'当前与下一阶段':'当前阶段'
  $('#check').innerHTML=btn('check',icon('shield')+`<div><b>推进前检查</b><p>${label} · ${n?'有 '+n+' 项关键提醒待确认':'暂无待确认的关键提醒'}</p></div>`+icon('right'))
  if(globalSearch||tab===4||tab===1){
    $('#list').innerHTML=globalSearch?searchResults(query):tab===1?progressView():assistantView(current)
    return
  }
  const visible=(tab===2?items:current).filter(i=>{
    if(tab===0&&scope==='key'&&!isKey(i))return false
    if(tab===0&&scope==='todo'&&s.marks[i.id])return false
    if(tab===2&&!s.stars.includes(i.id))return false
    if(tab===3){
      if(!i.place||group(i,s)==='later')return false
      if(mapFilter==='todo'&&s.marks[i.id])return false
      if(mapFilter==='stars'&&!s.stars.includes(i.id))return false
      const loot=isLoot(i)
      if((mapFilter==='story'&&loot)||(mapFilter==='loot'&&!loot))return false
    }
    return !query||matchesQuery(i,query)
  })
  if(tab===3&&!visible.some(i=>i.place===area)){area='';located=''}
  const map=tab===3?regionMap(visible):''
  let html=tab===2?encyclopedia(query,true):''
  if(tab===2){
    for(const [c,label] of chapters.entries()){
      const saved=visible.filter(i=>i.chapter===c)
      if(saved.length)html+='<h2>'+label+'</h2>'+saved.map(i=>row(i)).join('')
    }
    $('#list').innerHTML='<h1>我的收藏</h1>'+(html||'<p class="empty">'+(query?'收藏中没有匹配项':'在攻略详情或实用技巧里点收藏，随时回来查看。')+'</p>')
    return
  }
  const filters=[['all','全部'],['todo','待办']]
  if(s.chapter!==6)filters.push(['key','关键'])
  const bar=tab===0?segments('scope',filters,scope):''
  const overview=!s.stage&&s.chapter!==6&&tab===0
  let first=true
  if(overview){
    for(const k of orders[s.chapter].slice(1)){
      const section=visible.filter(i=>i.stage===k&&!s.marks[i.id])
      if(!section.length)continue
      html+=`<details class="chapter-block" data-block="${k}" ${first?'open':''}><summary><h2 class="timeline">${stageName(k)} <small>${section.length}</small></h2>${icon('down')}</summary>${section.map(i=>row(i)).join('')}</details>`
      first=false
    }
  }
  for(const [g,label] of Object.entries(groups)){
    if(overview&&!['collect','done','skip'].includes(g))continue
    const rows=visible.filter(i=>group(i,s)===g&&(!area||i.place===area))
    if(!rows.length)continue
    const head=`<h2 class="${g}">${!s.mode&&g==='pickup'?'接人时':label} <small>${rows.length}</small></h2>`
    if(['later','review','done','skip'].includes(g)&&!query)html+=`<details data-block="${g}"><summary>${head}${icon('down')}</summary>${rows.map(i=>row(i)).join('')}</details>`
    else html+=head+(['risk','books'].includes(g)?`<p class="deadline">${deadline()}</p>`:g==='collect'?'<p class="deadline">开放章节待核实 · 不计入本章进度</p>':'')+rows.map(i=>row(i)).join('')
  }
  const empty=!query&&tab===0&&scope==='todo'
    ?`<div class="empty"><p>本章待办已清空</p><div class="pair">${btn('scope:all','查看全部事项')}${s.chapter<6?btn('chapter:'+(s.chapter+1),'进入'+chapters[s.chapter+1],'primary'):btn('tab:1','查看总进度','primary')}</div></div>`
    :`<p class="empty">${query?'没有匹配的事项':'当前筛选没有匹配事项'}</p>`
  $('#list').innerHTML=map+bar+(html||empty)
  if(tab===3){
    const pt=area&&position(area,located,showAtlas,s.chapter)
    const selected=$('.regions .active')
    if(selected)selected.parentElement.scrollLeft=selected.offsetLeft-selected.parentElement.offsetLeft-10
    const focus=area?{...pt,zoom:showAtlas?16:8}:showAtlas?{x:.41,y:.46,zoom:1.75}:{x:.55,y:.65,zoom:1}
    bindAtlas($('.atlas'),focus,camera,point=>camera=point)
  }
}
function openSheet(name,html){
  $('#sheet-toast').hidden=true
  $('#sheet').innerHTML=`<div class="heading"><h2 id="title">${name}</h2><button aria-label="关闭" data-do="close">${icon('close')}</button></div>`+html
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  $('#sheet button').focus({preventScroll:true})
}
function detail(i,back=null,parent=null,parentLabel='‹ 返回上一项'){
  const resume=()=>{
    const scroll=dialog.scrollTop
    const opened=[...dialog.querySelectorAll('details')].map(d=>d.open)
    return ()=>{
      detail(i,back,parent,parentLabel)
      dialog.querySelectorAll('details').forEach((d,k)=>d.open=opened[k])
      dialog.scrollTop=scroll
    }
  }
  const {id}=i
  const [site,url]=i.source||['PowerPyx',`https://www.powerpyx.com/gta-6-${i.slug}-walkthrough/`]
  const condition=i.id==='law-office'?'Operation Savage Glory 后，Honest Abe 前':i.chapter===6?'通关后':i.kind&&i.kind!=='book'?stages[i.stage]:{
    1:deadline(),2:'Feng Shui 之后，出发接人之前',3:'Day Release 后的白天',
    5:id==='pickup'?'Coming Home · 出发前':'Coming Home · 上车前',
    6:'Coming Home · 开始打台球前',7:id==='swamp'?'Down to Earth 后接听电话':'Down to Earth 次日早晨',
    8:i.kind==='book'?deadline():'自由探索 · 无已知章节限制'
  }[i.stage]||'探索线索 · 开放章节待核实'
  const pt=i.place&&position(i.place,id,false,i.chapter)
  const figure=pt?`<figure class="inset">
    <img alt="" src="${i.chapter===1?regionalImage:mainlandImage}" style="left:${50-800*pt.x}%;top:${50-(i.chapter===1?2500:2000)*pt.y}%;height:${i.chapter===1?2500:2000}%">
    <figcaption>地标参考 · ${pt.label}</figcaption></figure>`:''
  const steps=`<div class="stops">${i.route.map(t=>'<span>'+t+'</span>').join('')}</div>
    <ol class="steps">${i.steps.map(t=>'<li>'+t+'</li>').join('')}</ol>${figure}`
  openSheet(title(i),`
    ${parent?btn('previous',parentLabel,'choice previous'):back===null?'':btn('resume:'+back,'‹ 返回推进前检查','choice review')}
    <p class="meta">${chapters[i.chapter]} · ${risk(i)}${i.evidence?' · '+i.evidence:''}${s.mode?' · '+i.en:''}</p>
    <div class="note">${s.mode?'<small>'+condition+'</small>':''}${hint(i)}</div>
    ${s.mode?steps:`<details><summary>展开地点与步骤 · 含任务名${icon('down')}</summary><p>${condition}</p>${steps}</details>`}
    ${i.note&&s.mode?'<p>'+i.note+'</p>':''}
    ${requirements(i)}
    ${pt&&i.chapter===s.chapter&&group(i,s)!=='later'?btn('locate:'+i.id,'查看区域 · '+places[i.place]+icon('right'),'choice'):''}
    <details ${s.mode===2?'open':''}><summary>奖励与影响 · 含剧透${icon('down')}</summary><p>${i.extra}</p></details>
    <details><summary>资料来源${icon('down')}</summary>${!s.mode&&i.note?'<p>'+i.note+'</p>':''}${[[site,url],i.also,i.third].filter(Boolean).map(reference).join('<br>')}${pt?'<p>局部图改编自 Open GTA 6 Map · fbritoferreira（CC BY 4.0），详见地图页。</p>':''}</details>
    <div class="detail-actions">
      <button data-do="star:${id}" aria-pressed="${s.stars.includes(id)}">${icon('star')}${s.stars.includes(id)?'已收藏':'收藏'}</button>
      ${btn('skip:'+id,s.marks[id]==='skip'?'取消跳过':'跳过')}
      ${btn('done:'+id,s.marks[id]==='done'?'撤销完成':'标记完成','primary')}
    </div>`)
  if(parent)$('#sheet .previous').onclick=parent
  for(const link of dialog.querySelectorAll('[data-do^="detail:"]')){
    link.onclick=e=>{
      e.stopPropagation()
      detail(byId[link.dataset.do.split(':')[1]],back,resume())
    }
  }
  const star=$('#sheet [data-do^="star:"]')
  star.onclick=e=>{
    e.stopPropagation()
    const starred=s.stars.includes(id)
    s.stars=starred?s.stars.filter(x=>x!==id):[...s.stars,id]
    star.setAttribute('aria-pressed',!starred)
    star.innerHTML=icon('star')+(starred?'收藏':'已收藏')
    save()
  }
  if(parent){
    for(const action of dialog.querySelectorAll('.detail-actions button:not([data-do^="star:"])')){
      action.onclick=e=>{
        e.stopPropagation()
        mark(id,action.dataset.do.split(':')[0],parent)
      }
    }
  }
}
function settings(){
  openSheet('设置',`<div class="version">GTA VI Pilot · v${version}<p>攻略更新于 2026-12-12</p></div>
    <div id="updates"></div>
    <p>剧透程度</p>${modes.map((m,k)=>btn('mode:'+k,m+(s.mode===k?icon('tick'):''),'choice')).join('')}
    <p>备份仅包含这台设备的进度与偏好。分享网址不会分享进度。</p>
    <p>有新进度时提醒备份 · 仅本机</p><div id="backup-options"></div>
    <div class="pair">${btn('export','导出备份')}${btn('import','导入备份')}</div>
    <p>共收录 ${items.length} 项，覆盖五章与通关后。进度仅统计本章攻略，来源见各条详情，中文名为暂译。未在游戏内逐项验证。</p>`)
  paintBackup()
  paintUpdates()
}
function inspect(offset=0){
  const rows=check(s)
  const next=rows.filter(i=>group(i,s)==='later')
  const current=rows.filter(i=>group(i,s)!=='later')
  openSheet('推进前检查',`<p class="review">检查已收录的章节限定、限时任务和当前场景互动。已跳过的事项不再提醒。</p>
    ${!s.stage?btn('stage','当前为全章概览 · 定位进度 '+icon('right'),'choice'):''}
    ${rows.some(i=>i.stage===1||i.kind==='book')?'<div class="note">'+([9,4].includes(s.stage)?'核对住宅读物和邻居委托，未记录不代表没有做过。':deadline()+'。两件邻居委托约需间隔一个游戏日。')+'</div>':''}
    ${current.sort((a,b)=>Number(b.stage===s.stage)-Number(a.stage===s.stage)).map(i=>row(i)).join('')}
    ${next.length?'<h2>下一场景 · 提前留意</h2>'+next.map(i=>row(i)).join(''):''}
    ${!rows.length?'<div class="note">当前范围内没有待确认的关键事项。</div>':''}
    <p>开始重要主线前，建议单独保留手动存档。</p>${btn('close','关闭检查','primary')}`)
  dialog.scrollTop=offset
}
function mark(id,action,back=null){
  const previous=s.marks[id]
  if(previous===action)delete s.marks[id]
  else s.marks[id]=action
  save()
  const undo=()=>{
    if(previous)s.marks[id]=previous
    else delete s.marks[id]
    save()
    if(dialog.open){
      if(typeof back==='function')back()
      else if(back!==null)inspect(back)
    }
  }
  if(typeof back==='function')back()
  else if(back!==null)inspect(back)
  else dialog.close()
  toast(document.body.classList.contains('unsaved')?'本次更改未保存':groups[s.marks[id]]||'已恢复为待确认',undo)
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b){
    if(e.target===dialog){
      const r=dialog.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
    }
    return
  }
  if(!b.dataset.do)return
  const [action,id]=b.dataset.do.split(':')
  const i=items.find(x=>x.id===id)
  const back=dialog.open&&$('#sheet .review')?Number($('#sheet button.review')?.dataset.do.split(':')[1]??dialog.scrollTop):null
  switch(action){
    case 'close':dialog.close();break
    case 'resume':inspect(Number(id));break
    case 'detail':detail(i,back);break
    case 'settings':settings();break
    case 'mode':s.mode=Number(id);save();settings();break
    case 'check':inspect();break
    case 'chapters':chapterMenu();break
    case 'chapter':changeProgress(+id,+id===s.chapter?s.stage:s.resume[id]??0);break
    case 'stage':openSheet('定位剧情进度',`<p>按最近达到的节点筛选，支持读档回退。选择进度不会代你勾选任务。</p>${orders[s.chapter].map(k=>{
      const option=btn('set:'+k,(k?stages[k]:'全章概览')+(s.stage===k?icon('tick'):''),'choice')
      return !s.mode&&k?'<details><summary>'+stageName(k)+' · 查看任务名'+icon('down')+'</summary>'+option+'</details>':option
    }).join('')}`);break
    case 'set':changeProgress(s.chapter,+id,false,true);break
    case 'proceed':{const [chapter,stage]=id.split('-').map(Number);changeProgress(chapter,stage,true,chapter===s.chapter&&tab!==1);break}
    case 'tasks':taskMenu();break
    case 'scope':scope=id;render();break
    case 'section':section=id;render();break
    case 'mission':selectedMission=id;dialog.close();render();document.documentElement.scrollTop=0;break
    case 'counts':counterView();break
    case 'countFilter':hideDoneCounts=id==='todo';counterView();break
    case 'trophies':trophyView();break
    case 'trophyFilter':
      hideDoneTrophies=id==='todo'
      trophyView([...dialog.querySelectorAll('details[open]')].map(d=>d.dataset.section))
      break
    case 'trophy':{
      if(s.marks[id])delete s.marks[id]
      else s.marks[id]='done'
      const checked=!!s.marks[id]
      b.setAttribute('aria-pressed',checked)
      b.classList.toggle('done',checked)
      b.innerHTML=trophies.find(t=>t.id===id).label+(checked?icon('tick'):'○')
      const groupDetails=b.closest('details')
      if(groupDetails){
        const sectionName=groupDetails.dataset.section
        const entries=trophies.filter(t=>t.section===sectionName)
        const count=entries.filter(t=>s.marks[t.id]).length
        if(hideDoneTrophies&&checked){
          b.remove()
          if(count===entries.length)groupDetails.remove()
        }
        groupDetails.querySelector('summary').innerHTML=`${sectionName} · ${count} / ${entries.length}${icon('down')}`
      }
      const totalDone=trophies.filter(t=>s.marks[t.id]==='done').length
      $('#title').textContent='奖杯记录 · '+totalDone+' / '+trophies.length
      dirty=true
      persist()
      if(hideDoneTrophies&&totalDone===trophies.length)trophyView()
      break
    }
    case 'bookmark':
      s.stars=s.stars.includes(id)?s.stars.filter(x=>x!==id):[...s.stars,id]
      save()
      if(s.stars.includes(id))$('[data-do="bookmark:'+id+'"]').closest('details').open=true
      break
    case 'expandMap':expandedMap=!expandedMap;render();break
    case 'stop':if(b.dataset.cluster)clusterStop(b.dataset.cluster.split(','));else mapStop(id,false);break
    case 'visit':mapStop(id,true);break
    case 'route':
      if(routeStart){routeStart='';render()}
      else if(area){routeStart=area;render()}
      else openSheet('选择当前地标',[...new Set(mapRows.map(i=>i.place))].map(key=>btn('origin:'+key,places[key],'choice')).join('')||'<p>当前筛选没有地标。</p>')
      break
    case 'origin':camera=null;dialog.close();area=routeStart=id;located='';render();break
    case 'tab':{
      const same=tab===+id
      if($('#search').hidden)scrollPositions[tab]=document.documentElement.scrollTop
      leaveSearch()
      expandedMap=false;tab=+id
      if(same&&tab===3){camera=null;area=located=routeStart='';mapFilter='all'}
      render()
      document.documentElement.scrollTop=same?0:scrollPositions[tab]||0
      break
    }
    case 'filter':mapFilter=id;area='';located='';routeStart='';render();break
    case 'toggleMap':camera=null;showAtlas=!showAtlas;render();break
    case 'area':camera=null;located='';area=area===id?'':id;render();break
    case 'locate':
      if($('#search').hidden)scrollPositions[tab]=document.documentElement.scrollTop
      dialog.close();camera=null;routeStart='';tab=3;showAtlas=false;mapFilter='all';located=id;area=i.place;leaveSearch();render()
      document.documentElement.scrollTop=0
      break
    case 'search':
      if($('#search').hidden){
        scrollPositions[tab]=document.documentElement.scrollTop
        $('#search').hidden=false;render();document.documentElement.scrollTop=0;input.focus()
      }else{
        leaveSearch();render();document.documentElement.scrollTop=scrollPositions[tab]||0
      }
      break
    case 'done':case 'skip':mark(id,action,back);break
    case 'updates':checkUpdates();break
    case 'activate':activateUpdate();break
    case 'later':dismissed=registration?.waiting;paintUpdates();break
    case 'refresh':refreshCache();break
    case 'backupDays':backup.days=Number(id);backup.later=0;saveBackup();break
    case 'snooze':backup.later=Date.now()+dayMs;saveBackup();break
    case 'export':{
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}))
      a.download='pilot-progress-'+new Date().toISOString().replaceAll(':','-')+'.json'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),5000)
      backup.exported=Date.now()
      backup.since=backup.later=0
      lastProgress=progressKey(s)
      toast('已发起导出，请确认文件已保存')
      saveBackup()
      break
    }
    case 'import':$('#file').click();break
  }
})
$('#file').onchange=async e=>{
  const f=e.target.files[0]
  if(!f)return
  e.target.value=''
  try{
    const next=restore(await f.text())
    if(confirm('用备份替换当前设备的进度和偏好？')){
      s=next
      resetView()
      if(!document.body.classList.contains('unsaved')){
        backup.imported=Date.now()
        backup.since=backup.later=0
        saveBackup()
      }
    }
  }catch{alert('无法读取这份备份，原进度已保留。')}
}
input.oninput=()=>{render();document.documentElement.scrollTop=0}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!dialog.open&&!$('#search').hidden){
    leaveSearch();render();document.documentElement.scrollTop=scrollPositions[tab]||0
  }
})
render()



const version='0.9.0'
const workers=location.protocol==='file:'?null:navigator.serviceWorker
const watched=new WeakSet()
let registration,dismissed,busy=false,activating=false,statusText='',reloading=false
function paintUpdates(){
  const waiting=registration?.waiting?.state==='redundant'?null:registration?.waiting
  $('#upgrade').hidden=!waiting||waiting===dismissed||busy
  const panel=$('#updates')
  if(!panel)return
  if(!workers){
    panel.innerHTML='<p>请通过 HTTPS 网站使用更新和离线缓存。</p>'
    return
  }
  const actions=waiting?btn('activate','立即更新','primary'):
    `<div class="pair">${btn('updates','检查更新')}${btn('refresh','清除离线缓存')}</div>`
  const message=waiting&&!busy?'新版已下载，更新后将重新打开页面。':statusText
  panel.innerHTML=`<p role="status">${message}</p>${busy?'':actions}`
}
function watchInstall(worker){
  if(!worker||watched.has(worker))return
  watched.add(worker)
  const changed=()=>{
    if(worker.state==='redundant'){
      busy=false;activating=false
      statusText='未能下载新版，请稍后重试。'
    }
    if(worker.state==='installed'||worker.state==='activated')statusText=''
    paintUpdates()
  }
  worker.addEventListener('statechange',changed)
}
async function registerApp(){
  const reg=await workers.register('./sw.js',{updateViaCache:'none'})
  registration=reg
  reg.addEventListener('updatefound',()=>watchInstall(reg.installing))
  watchInstall(reg.installing)
  watchInstall(reg.waiting)
  return reg
}
async function checkUpdates(refresh=false){
  if(busy)return
  busy=true
  statusText=refresh?'正在重新下载离线内容…':'正在检查更新…'
  paintUpdates()
  try{
    if(!registration)await registerApp()
    else if(!registration.waiting)await registration.update()
    watchInstall(registration.installing)
    watchInstall(registration.waiting)
    if(registration.installing)statusText='正在下载离线内容…'
    else if(refresh&&!registration.waiting){
      await rebuild(registration.active)
      location.reload()
    }else statusText='已是当前网址的最新版本。'
  }catch{
    statusText=refresh?'刷新失败，未清除原有缓存。请联网后重试。':'无法检查更新，请确认网络后重试。'
  }finally{
    busy=false
    paintUpdates()
  }
}
function activateUpdate(){
  const worker=registration?.waiting
  if(!worker)return paintUpdates()
  if(worker.state==='redundant'){
    busy=false;activating=false
    statusText='未能下载新版，请稍后重试。'
    return paintUpdates()
  }
  watchInstall(worker)
  busy=true;activating=true
  statusText='正在切换版本…'
  paintUpdates()
  worker.postMessage('activate')
}
function rebuild(worker){
  if(!worker)return Promise.reject(new Error('no active worker'))
  return new Promise((resolve,reject)=>{
    const {port1,port2}=new MessageChannel()
    const timer=setTimeout(()=>{port1.close();reject()},30000)
    port1.onmessage=({data})=>{
      clearTimeout(timer)
      port1.close()
      if(data)resolve()
      else reject()
    }
    worker.postMessage('refresh',[port2])
  })
}
function refreshCache(){
  if(confirm('重新下载并替换离线缓存？进度、收藏和偏好将保留。完成后页面会刷新。'))checkUpdates(true)
}
if(workers){
  let controller=workers.controller
  workers.addEventListener('controllerchange',()=>{
    if((controller||activating)&&!reloading){
      reloading=true
      location.reload()
    }
    controller=workers.controller
  })
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible')checkUpdates()
  })
  window.addEventListener('pageshow',event=>{if(event.persisted)checkUpdates()})
  checkUpdates()
}
