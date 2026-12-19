const {chromium}=require(process.cwd()+'/node_modules/playwright')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
for(const [width,height] of [[1440,900],[820,1080],[390,844]]){
let p=await browser.newPage({reducedMotion:'reduce',viewport:{width,height}})
p.on('pageerror',console.log)
await p.goto(process.argv[2]||'http://127.0.0.1:8197/')
await p.evaluate(()=>document.fonts.ready)
const snap=async n=>p.screenshot({path:'/tmp/d'+width+n+'.jpg'})
await snap(0)
console.log(width,await p.locator('canvas').count())
let c=t=>p.getByRole('button',{name:t}).last().click({timeout:3000})
await c('Start case');await c('Back to alley');await snap(1);if(await p.locator('body.pc').count())await c('Illustrated view')
for(let i=0;i<5;i++){await p.locator('.p'+i).click({timeout:3000});await c('Back to alley')}
await p.reload();await c('Continue');await c('Notebook')
for(let t of ['Iris','Sol','Ren']){await c(t);await c('Notebook')}
await c('Make a case');await c('Sol');await c('Taxi');await c('Try again');await c('Ren');await c('Key rack');await c('End case');await c('Replay')
console.log('OK')
await p.close()
}
}finally{await browser.close()}
})()
