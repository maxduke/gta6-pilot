import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const sw=readFileSync('public/sw.js','utf8')
const app=readFileSync('public/app.js','utf8')
const version=app.match(/const version='([^']+)'/)[1]

test('worker refreshes the current bundle and only removes obsolete Pilot caches',async()=>{
  const events={},deleted=[],results=[]
  let failed=false,claimed=false,activated=false
  const self={
    addEventListener:(name,fn)=>events[name]=fn,
    clients:{claim:()=>claimed=true},skipWaiting:()=>activated=true
  }
  const caches={
    keys:async()=>['other','vi-pilot-2','vi-pilot-'+version],
    delete:name=>deleted.push(name),
    open:async name=>{
      assert.equal(name,'vi-pilot-'+version)
      return {addAll:async files=>{
        assert.ok(files.every(f=>f.cache==='reload'))
        assert.equal(files.length,15)
        if(failed)throw Error('offline')
      }}
    }
  }
  runInNewContext(sw,{self,caches,Request:class{constructor(url,opts){this.cache=opts.cache}}})
  const send=(name,data)=>new Promise(resolve=>events[name]({data,ports:[{postMessage:v=>results.push(v)}],waitUntil:resolve}))
  await send('install')
  assert.equal(activated,false)
  await send('message','activate')
  assert.ok(activated)
  await send('activate')
  assert.ok(claimed)
  assert.deepEqual(deleted,['vi-pilot-2'])
  await send('message','refresh')
  failed=true
  await send('message','refresh')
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
test('offline checks and refresh failures keep the current page usable',async()=>{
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
})
