const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
(async()=>{const[,,mode,out]=process.argv;fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,q.url=='/'?'index.html':path.basename(q.url));fs.existsSync(f)?r.end(fs.readFileSync(f)):(r.statusCode=404,r.end())}).listen(0);
let list,n;if(mode=='full'){list=[...Array(300).keys()];n=10}else{list=mode.split(',').map(Number);n=6}
const b=await chromium.launch();await Promise.all([0,1,2,3].map(async w=>{const p=await b.newPage();p.on('pageerror',e=>console.log(e.message));await p.goto('http://localhost:'+srv.address().port);await p.evaluate(()=>init());
for(let j=w;j<list.length;j+=4){const s=await p.evaluate(([i,n])=>frame(i,n),[list[j],n]);fs.writeFileSync(`${out}/${String(list[j]).padStart(4,'0')}.png`,Buffer.from(s,'base64'))}}));await b.close();srv.close()})()
