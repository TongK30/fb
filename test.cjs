const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const script=fs.readFileSync('public/index.html','utf8').split('<script>')[1].split('</script>')[0]
const link={url:'https://script.google.com/macros/s/test/exec',key:'a'.repeat(72)}
const rows=[{type:'page',id:'p0',name:'Demo',account:'Demo',tz:'Asia/Ho_Chi_Minh',v:1}]
async function run(mem){
 const nodes={},node=()=>({value:'',classList:{remove(){},add(){}},querySelectorAll(){return []},addEventListener(){},append(){},close(){}})
 const ctx=vm.createContext({crypto,console,AbortSignal,TextEncoder,TextDecoder,Blob,btoa,atob,confirm:()=>true,location:{hash:'',reload(){}},document:{body:node(),getElementById:k=>nodes[k]??=node(),addEventListener(){}},window:{addEventListener(){}},localStorage:{getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=v},setTimeout(){},clearTimeout(){},setInterval(){},fetch:async(url,opt)=>{
 assert.equal(url,link.url)
 const q=JSON.parse(opt.body)
 assert.equal(q.key,link.key)
 assert.deepEqual(q.rows,[])
 return Response.json({ok:true,rows})}})
 const ev=code=>vm.runInContext(code,ctx)
 await ev(script);await ev('syncQueue')
 return {ev,ctx}
}
async function test(){
 const a=await run({'sb-bridge-v1':JSON.stringify(link)})
 await a.ev("download=(n,b)=>globalThis.file=b;el('transferPass').value='demo-password';transferLink()")
 const mem={},b=await run(mem)
 assert(b.ev('root.innerHTML.includes("Nhập tệp kết nối")'))
 b.ctx.file=a.ctx.file
 await b.ev("el('linkFile').files=[file];el('transferPass').value='demo-password';transferLink()")
 assert(mem['sb-direct-profile'])
 const c=await run(mem)
 assert.equal(c.ev('data[0].name'),'Demo')
 console.log('PASS')
}
test().then(testApi)
async function testApi(){
const handler=require(process.cwd()+'/api/sheet.js')
const assert=require('node:assert/strict')
let cookie='',bodySent
async function call(body){
 let status,out
 await handler({method:'POST',headers:{host:'demo','content-type':'application/json','x-sb-client':'1',cookie},body},{setHeader(k,v){if(k==='Set-Cookie')cookie=v.split(';')[0]},status(s){status=s;return this},json(v){out=v}})
 return [status,out]
}
global.fetch=async (url,opt)=>{bodySent=JSON.parse(opt.body);return Response.json({ok:true,rows:[],key:bodySent.key})}
await (async()=>{
 delete process.env.APP_PASSWORD;delete process.env.BRIDGE_KEY
 assert.equal((await call({action:'status'}))[1].mode,'direct')
 process.env.APP_PASSWORD='demo-password'
 process.env.BRIDGE_KEY='a'.repeat(72)
 assert.equal((await call({action:'status'}))[0],401)
 assert.equal((await call({action:'login',password:'bad'}))[0],401)
 assert.equal((await call({action:'login',password:process.env.APP_PASSWORD,remember:true}))[0],200)
 assert((await call({action:'status'}))[1].scope)
 const reply=await call({syncV3:true,rows:[],base:{}})
 assert.equal(reply[0],200);assert.equal(reply[1].key,undefined);assert.equal(bodySent.key,process.env.BRIDGE_KEY)
 assert.equal((await call({photoAction:'galleryList',id:'img-'+crypto.randomUUID()}))[0],200)
 await call({action:'logout'})
 assert.equal((await call({action:'status'}))[0],401)
 console.log('PASS')
})()
}
