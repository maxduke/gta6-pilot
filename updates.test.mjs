import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {runInNewContext} from 'node:vm'

const sw=readFileSync('public/sw.js','utf8')
const app=readFileSync('public/app.js','utf8')
const version=app.match(/const version='([^']+)'/)[1]

test('worker refreshes app bundle, reuses cached maps on install, reloads maps on refresh, and cleans obsolete caches',async()=>{
  const events={},deleted=[],results=[],added={app:[],maps:[]}
  let failed=false,claimed=false,activated=false,mapCached=true
  const self={
    addEventListener:(name,fn)=>events[name]=fn,
    clients:{claim:()=>claimed=true},skipWaiting:()=>activated=true
  }
  const caches={
    keys:async()=>['other','vi-pilot-2','vi-pilot-'+version,'vi-pilot-maps-1'],
    delete:name=>deleted.push(name),
    open:async name=>{
      if(name==='vi-pilot-'+version){
        return {addAll:async files=>{
          assert.ok(files.every(f=>f.cache==='reload'))
          assert.equal(files.length,12)
          added.app.push(files.length)
          if(failed)throw Error('offline')
        }}
      }
      assert.equal(name,'vi-pilot-maps-1')
      return {
        match:async()=>mapCached?{ok:true}:undefined,
        addAll:async files=>{
          assert.ok(files.every(f=>f.cache==='reload'))
          assert.equal(files.length,3)
          added.maps.push(files.length)
          if(failed)throw Error('offline')
        }
      }
    }
  }
  runInNewContext(sw,{self,caches,Request:class{constructor(url,opts){this.cache=opts.cache}}})
  const send=(name,data)=>new Promise(resolve=>events[name]({data,ports:[{postMessage:v=>results.push(v)}],waitUntil:resolve}))
  await send('install')
  assert.deepEqual(added.app,[12])
  assert.deepEqual(added.maps,[])
  mapCached=false
  await send('install')
  assert.deepEqual(added.maps,[3])
  assert.equal(activated,false)
  await send('message','activate')
  assert.ok(activated)
  await send('activate')
  assert.ok(claimed)
  assert.deepEqual(deleted,['vi-pilot-2'])
  await send('message','refresh')
  assert.deepEqual(added.maps,[3,3])
  const beforeFailure=added.app.length
  failed=true
  await send('message','refresh')
  assert.equal(added.app.length,beforeFailure,'failed map download must not replace live code')
  assert.deepEqual(results,[true,false])
})

const tick=()=>new Promise(resolve=>setImmediate(resolve))
async function session(){
  const banner={},panel={},document=new EventTarget(),window=new EventTarget()
  const reg=new EventTarget(),workers=new EventTarget()
  let reloads=0,checks=0
  reg.update=async()=>{checks++}
  reg.active=workers.controller={}
  workers.register=async()=>reg
  document.visibilityState='visible'
  const context={
    document,window,navigator:{serviceWorker:workers},location:{protocol:'https:',reload:()=>reloads++},
    $:id=>id==='#upgrade'?banner:panel,btn:(_id,title)=>title,confirm:()=>true,
    MessageChannel,setTimeout,clearTimeout
  }
  runInNewContext(app.slice(app.indexOf('const version=')),context)
  await tick()
  return {reg,workers,banner,panel,context,document,reloads:()=>reloads,checks:()=>checks}
}
test('foreground check, defer, apply and reload once',async()=>{
  const {reg,workers,banner,panel,context,document,reloads,checks}=await session()
  assert.equal(banner.hidden,true)
  document.dispatchEvent(new Event('visibilitychange'))
  await tick()
  assert.equal(checks(),1)
  const worker=reg.installing=new EventTarget()
  reg.dispatchEvent(new Event('updatefound'))
  reg.waiting=worker
  reg.installing=null
  worker.state='installed'
  worker.dispatchEvent(new Event('statechange'))
  assert.equal(banner.hidden,false)
  runInNewContext('dismissed=registration.waiting;paintUpdates()',context)
  assert.equal(banner.hidden,true)
  assert.match(panel.innerHTML,/立即更新/)
  let message
  worker.postMessage=data=>message=data
  context.activateUpdate()
  assert.equal(message,'activate')
  workers.controller=worker
  workers.dispatchEvent(new Event('controllerchange'))
  workers.dispatchEvent(new Event('controllerchange'))
  assert.equal(reloads(),1)
})
test('offline checks, redundant activation recovery and missing active worker stay safe',async()=>{
  const {reg,panel,context,reloads}=await session()
  reg.update=()=>Promise.reject(Error('offline'))
  await context.checkUpdates()
  assert.match(panel.innerHTML,/无法检查更新/)
  reg.update=async()=>{}
  for(const success of [false,true]){
    reg.active.postMessage=(data,[port])=>{
      assert.equal(data,'refresh')
      port.postMessage(success)
      port.close()
    }
    await context.checkUpdates(true)
    if(!success)assert.match(panel.innerHTML,/刷新失败/)
    assert.equal(reloads(),Number(success))
  }
  const waiting=reg.waiting=new EventTarget()
  waiting.state='installed'
  waiting.postMessage=()=>{}
  context.activateUpdate()
  assert.match(panel.innerHTML,/正在切换版本/)
  waiting.state='redundant'
  waiting.dispatchEvent(new Event('statechange'))
  assert.match(panel.innerHTML,/未能下载新版/)
  assert.match(panel.innerHTML,/检查更新/)
  await assert.rejects(()=>context.rebuild(null))
})
test('preview bundle strips module syntax cleanly and yields valid JS',()=>{
  const js=['library.mjs','story.mjs','guide.mjs','atlas.mjs','app.js']
    .map(file=>readFileSync('public/'+file,'utf8').replace(/^export /gm,'').replace(/^import .*\n/gm,''))
    .join('\n')
  execFileSync('node',['--input-type=module','--check'],{input:js})
})
