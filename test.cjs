const {chromium}=require('playwright')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await browser.newPage({viewport:{width:1280,height:720}})
p.on('pageerror',console.log);p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-500))})
await p.goto(process.argv[2]||'http://127.0.0.1:8197/')
await p.getByText('Enter city').click({timeout:8000})
await p.waitForTimeout(800)
await p.screenshot({path:'/tmp/d7.jpg'})
await p.keyboard.down('Shift');await p.keyboard.down('w');await p.waitForTimeout(2000);await p.keyboard.up('w')
await p.keyboard.down('ArrowRight');await p.waitForTimeout(700);await p.keyboard.up('ArrowRight')
await p.mouse.move(650,350);await p.mouse.down();await p.mouse.move(880,340,{steps:4});await p.mouse.up()
await p.screenshot({path:'/tmp/d8.jpg'})
await p.keyboard.press('m');await p.waitForFunction(()=>!!document.pointerLockElement,null,{timeout:4000})
await p.keyboard.press('m');await p.keyboard.press('p');await p.getByText('Resume').click({timeout:3000})
console.log('OK')
}finally{await browser.close()}
})()
