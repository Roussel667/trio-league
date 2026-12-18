import fs from 'node:fs'
let read=p=>fs.readFileSync(p,'utf8')
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js','const page='+JSON.stringify(read('index.html')+'<script>'+read('app.js').replace('LOCAL_TEMPLATE',()=>JSON.stringify(read('local.ps1')))+'</script></body></html>')+';\n'+read('worker.js'))
