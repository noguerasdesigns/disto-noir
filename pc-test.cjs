const {chromium}=require(process.cwd()+'/node_modules/playwright')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1260,height:720}})
p.on('pageerror',console.log)
await p.goto(process.argv[2]||'http://127.0.0.1:8197/')
let c=t=>p.getByRole('button',{name:t}).last().click({timeout:5000})
await c('Start case');await c('Back to alley')
const snap=async n=>p.screenshot({path:'/tmp/d'+n+'.jpg'})
await p.waitForSelector('.pc main')
await p.mouse.move(620,315);await p.mouse.down();await p.mouse.move(720,330,{steps:5});await p.mouse.up()
await p.keyboard.press('r')
await snap(2)
await p.keyboard.press('m');await p.waitForFunction(()=>!!document.pointerLockElement)
await p.keyboard.press('m')
await p.waitForFunction(()=>!document.pointerLockElement)
for(let k of ['w','ArrowUp']){
await p.keyboard.down(k);await p.waitForTimeout(560);await p.keyboard.up(k)}
await snap(3)
await p.waitForSelector('output:has-text("Envelope")',{timeout:3000})
await p.keyboard.press('e');await c('Back to alley')
for(const i of [1,0,4,2]){
 await c('Menu');await c('Continue')
 await p.locator('.p'+i).click({timeout:4000})
 await p.waitForSelector('dialog[open]',{timeout:12000})
 console.log(await p.locator('h2').textContent());await c('Back to alley')
}
await p.keyboard.press('n')
for(let t of ['Iris','Sol','Ren']){await c(t);await c('Notebook')}
await c('Make a case');await c('Ren');await c('Key rack');await c('End case');await c('Replay')
console.log('Solved')
}finally{await browser.close()}
})()
