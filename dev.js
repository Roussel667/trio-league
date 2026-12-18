import http from 'node:http'
import './build.js'
const worker=(await import('./dist/server/index.js')).default
const port=Number(process.env.PORT)||5173
const base='http://127.0.0.1:'+port
http.createServer(async(req,res)=>{
 try{
 if(req.headers.host!=='127.0.0.1:'+port || (req.headers.origin&&req.headers.origin!==base)){res.writeHead(403);return res.end()}
 const opts={method:req.method,headers:req.headers}
 if(!['GET','HEAD'].includes(req.method)){opts.body=req;opts.duplex='half'}
 const response=await worker.fetch(new Request(base+req.url,opts),{RIOT_API_KEY:process.env.RIOT_API_KEY,OPENAI_API_KEY:process.env.OPENAI_API_KEY})
 res.writeHead(response.status,Object.fromEntries(response.headers))
 res.end(Buffer.from(await response.arrayBuffer()))
 }catch{res.writeHead(500);res.end()}
}).listen(port,'127.0.0.1',()=>console.log(base))
