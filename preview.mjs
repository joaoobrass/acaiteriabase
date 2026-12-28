import {createServer} from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import {gzipSync,brotliCompressSync} from 'node:zlib'
const files=new Map()
for(const f of readdirSync('site')){
 const type={js:'text/javascript',html:'text/html; charset=utf-8',css:'text/css',webp:'image/webp'}[f.split('.').pop()]
 if(!type) continue
 const raw=readFileSync('site/'+f)
 files.set('/'+f,{type,raw,...(type.startsWith('text')?{gzip:gzipSync(raw),br:brotliCompressSync(raw)}:{})})
}
createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost')
 const file=files.get(url.pathname==='/'?'/index.html':url.pathname)
 if(!file){res.writeHead(404);return res.end()}
 const accept=(req.headers['accept-encoding']||'').split(',').map(v=>v.trim())
 const encoding=['br','gzip'].find(k=>file[k]&&accept.includes(k))
 const data=file[encoding]||file.raw
 res.writeHead(200,{'Content-Type':file.type,'Content-Length':data.length,'Cache-Control':/^\?v=\d+$/.test(url.search)&&!file.type.startsWith('text/html')?'private,max-age=3600':'no-cache','Vary':'Accept-Encoding',...(encoding?{'Content-Encoding':encoding}:{})})
 res.end(data)
}).listen(Number(process.env.PORT || 3000),'0.0.0.0')
