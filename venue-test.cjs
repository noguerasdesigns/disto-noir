const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({reducedMotion:'reduce'})
 const errors=[]
 const originalClub=p.waitForResponse(response=>response.url().includes('/unity/ocho-nights.glb')&&response.ok(),{timeout:30000})
 originalClub.catch(()=>{})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/game.js?*',async route=>{
 const upstream=await route.fetch()
 const body=(await upstream.text()).replace(' eye.position.copy(pos);',' window.testPosition=pos.toArray(); eye.position.copy(pos);')
 await route.fulfill({response:upstream,body})
 })
 await p.goto(process.argv[2]||'http://127.0.0.1:8197/')
 await p.getByText('Enter city').click()
 const walk=async (key,condition)=>{
  await p.keyboard.down(key)
  try{await p.waitForFunction(condition,null,{timeout:14000})}
  finally{await p.keyboard.up(key)}
 }
 await walk('a',()=>window.testPosition?.[0]<-5)
 await walk('w',()=>window.testPosition?.[2]<-12.1)
 await walk('a',()=>window.testPosition?.[0]<-8)
 await originalClub
 await p.waitForLoadState('networkidle')
 await p.locator('#sound').click()
 await p.waitForTimeout(900)
 await p.mouse.move(690,340);await p.mouse.down();await p.mouse.move(220,340);await p.mouse.up()
 await p.screenshot({path:'/tmp/disto-walkin.jpg'})
 await p.mouse.move(220,340);await p.mouse.down();await p.mouse.move(690,340);await p.mouse.up()
 await walk('d',()=>window.testPosition?.[0]>-5.9)
 if(errors.length)throw Error(errors.join('\n'))
 console.log('Club entry, models, sound toggle and exit passed')
 }finally{await b.close()}
})()
