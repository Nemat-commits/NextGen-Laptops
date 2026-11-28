// Read-only DNS, public certificate and HTTPS response checks. Never submits credentials.
const dns=require('node:dns').promises;
const tls=require('node:tls');
const https=require('node:https');
const hosts=['nextgenlaptopsatd.com','www.nextgenlaptopsatd.com'];
const note=(title,value)=>console.log(`::notice title=${title}::${String(value).replace(/\r?\n/g,' ')}`);
async function certificate(host){return new Promise(resolve=>{
 const socket=tls.connect({host,port:443,servername:host,rejectUnauthorized:false,timeout:15000},()=>{const cert=socket.getPeerCertificate();resolve({authorized:socket.authorized,error:socket.authorizationError||null,subject:cert.subject,issuer:cert.issuer,subjectaltname:cert.subjectaltname,valid_from:cert.valid_from,valid_to:cert.valid_to});socket.end()});
 socket.on('error',e=>resolve({error:e.message}));socket.on('timeout',()=>{socket.destroy();resolve({error:'connection timeout'})});
})}
async function request(host){return new Promise(resolve=>{
 const r=https.get({hostname:host,path:'/',timeout:15000},res=>{resolve({status:res.statusCode,location:res.headers.location||null});res.resume()});r.on('error',e=>resolve({error:e.message,code:e.code}));r.on('timeout',()=>{r.destroy();resolve({error:'connection timeout'})});
})}
(async()=>{for(const host of hosts){for(const [name,fn] of [['A',dns.resolve4],['CNAME',dns.resolveCname]])try{note(host+' DNS '+name,JSON.stringify(await fn(host)))}catch(e){note(host+' DNS '+name,e.code)}note(host+' TLS',JSON.stringify(await certificate(host)));note(host+' HTTPS',JSON.stringify(await request(host)))}})().catch(e=>{console.error(e);process.exitCode=1});
