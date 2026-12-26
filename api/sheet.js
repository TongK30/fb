const {createHmac,randomBytes,timingSafeEqual}=require('node:crypto')
const preset='https://script.google.com/macros/s/AKfycbxr_Grs1UQffgJ6I-4lvlO4SkCF89-_T7Chqq8u20uTe7eT_bSgy6cUZJZcPWq0S2Vm0g/exec'
const actions=new Set(['read','save','galleryList','galleryRead','gallerySave','galleryDelete'])
const cookie='__Host-sb_session'
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 const send=(status,data={})=>res.status(status).json(data)
 const secret=(process.env.BRIDGE_KEY||'').trim()
 const password=process.env.APP_PASSWORD||''
 const url=(process.env.APPS_SCRIPT_URL||preset).trim()
 if(req.method!=='POST'||req.headers['x-sb-client']!=='1'||!req.headers['content-type']?.startsWith('application/json'))return send(403)
 const body=req.body
 if(!body||typeof body!=='object')return send(400)
 if(!secret&&!password&&body.action==='status')return send(200,{mode:'direct'})
 if(!/^[a-f0-9-]{72}$/i.test(secret)||password.trim().length<12||!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url))return send(503,{setup:true})
 const mac=s=>createHmac('sha256',secret).update(s).digest('hex')
 const equal=(a,b)=>timingSafeEqual(Buffer.from(mac(a)),Buffer.from(mac(b)))
 const sign=value=>mac(JSON.stringify([req.headers.host,url,password,value]))
 const set=(s,age)=>res.setHeader('Set-Cookie',cookie+'='+s+'; Path=/; Secure; HttpOnly; SameSite=Strict'+(age===null?'':'; Max-Age='+age))
 const scope=mac('cache:'+url).slice(0,24)
 if(body.action==='logout'){set('',0);return send(200,{ok:true})}
 if(body.action==='login'){
  if(typeof body.password!=='string'||!equal(password,body.password))return send(401)
  const age=body.remember===true?2592000:43200
  const value=(Date.now()+age*1000)+'.'+randomBytes(16).toString('hex')
  set(value+'.'+sign(value),body.remember===true?age:null)
  return send(200,{ok:true,scope})
 }
 const token=(req.headers.cookie||'').split(/;\s*/).find(s=>s.startsWith(cookie+'='))?.slice(cookie.length+1)||''
 const [expiry,nonce,sig]=token.split('.')
 if(!sig||!(Number(expiry)>Date.now())||!equal(sig,sign(expiry+'.'+nonce)))return send(401)
 if(body.action==='status')return send(200,{ok:true,scope})
 let packet
 if(body.syncV3===true&&Array.isArray(body.rows)&&body.base&&typeof body.base==='object'){
  packet={syncV3:true,key:secret,stamp:Date.now(),base:body.base,rows:body.rows}
 }else if(actions.has(body.photoAction)&&/^img-[a-f0-9-]{36}$/.test(body.id)){
  packet={photoAction:body.photoAction,id:body.id,key:secret,stamp:Date.now(),jpeg:body.jpeg}
 }else return send(400)
 try{
  const response=await fetch(url,{method:'POST',body:JSON.stringify(packet),signal:AbortSignal.timeout(55000)})
  if(!response.ok)return send(502)
  const r=await response.json()
  if(typeof r?.ok!=='boolean')return send(502)
  return send(200,{ok:r.ok,conflict:r.conflict,large:r.large,rows:r.rows,items:r.items,jpeg:r.jpeg})
 }catch{return send(502)}
}
