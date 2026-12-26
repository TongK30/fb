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
test()
