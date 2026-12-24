const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const src=process.argv[2]||path.join(__dirname,'index.html');
const URL=pathToFileURL(path.resolve(src)).href;
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--no-sandbox']});
 const errors=[];const outside=[];
 const opts={viewport:{width:760,height:1010},locale:'ko-KR'};
 const page=await browser.newPage(opts);
 function watch(p){p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith('file:'))outside.push(r.url());});}
 watch(page);await page.goto(URL);
 await page.selectOption('#mode','local');
 const read=()=>page.evaluate(()=>({white:board.filter(x=>x===2).length,black:board.filter(x=>x===1).length,turn,moves,view}));
 assert.deepEqual(await read(),{white:8,black:9,turn:2,moves:0,view:'museum'});
 const round=()=>page.evaluate(()=>{const r=cv.getBoundingClientRect();return Array.from({length:361},(_,i)=>{
  const p=boardModel.projectPoint(i);return boardModel.hitTest(r.left+p.x,r.top+p.y)===i;
 }).filter(Boolean).length;});
 assert.equal(await round(),361);
 const coords=(p,i)=>p.evaluate(i=>{const r=cv.getBoundingClientRect(),p=boardModel.projectPoint(i);return [r.left+p.x,r.top+p.y]},i);
 const click=async i=>{const [x,y]=await coords(page,i);await page.mouse.click(x,y)};
 await click(0); assert.equal((await read()).moves,1);
 assert.equal(await page.evaluate(()=>board[0]),2);
 await click(0); assert.equal((await read()).moves,1);
 const sum=await page.evaluate(()=>curKey);
 await page.click('#flatView');assert.equal((await read()).view,'flat');assert.equal(await page.evaluate(()=>curKey),sum);
 await page.selectOption('#locale','ja');assert.equal(await page.locator('html').getAttribute('lang'),'ja');assert.equal(await page.evaluate(()=>curKey),sum);
 await page.selectOption('#locale','ko');
 await page.click('#museumView');await page.click('#orbitLeft');assert.equal(await round(),361);
 await page.click('#drawerView');assert.equal(await page.getAttribute('#drawerView','aria-pressed'),'false');assert.equal(await round(),361);
 await page.click('#resetView');assert.equal(await round(),361);
 const [x,y]=await coords(page,200);await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+70,y+18,{steps:5});await page.mouse.up();assert.equal((await read()).moves,1);
 await page.click('#undo');assert.equal((await read()).moves,0);
 await page.locator('#c').focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
 assert.equal(await page.evaluate(()=>board[9*19+10]),2);
 await page.click('#pass');await page.click('#pass');assert.equal(await page.evaluate(()=>over),true);
 await page.click('#new');assert.equal((await read()).moves,0);
 await page.screenshot({path:'/tmp/sunjang-desktop.png',fullPage:true});
 await page.click('#flatView');await page.reload();assert.equal((await read()).view,'flat');
 const comp=await browser.newPage(opts);watch(comp);await comp.goto(URL);await comp.selectOption('#color','1');await comp.waitForFunction(()=>moves>=1);assert.equal(await comp.evaluate(()=>turn),1);
 const locs=[['ja-JP','ja'],['zh-CN','zh-CN'],['zh-TW','zh-TW']];
 for(const [locale,lang] of locs){
  const mob=await browser.newPage({viewport:{width:360,height:800},locale,isMobile:true,hasTouch:true,deviceScaleFactor:2});
  watch(mob);await mob.goto(URL);assert.equal(await mob.locator('html').getAttribute('lang'),lang);
  await mob.selectOption('#mode','local');
  const [x,y]=await coords(mob,1);await mob.touchscreen.tap(x,y);assert.equal(await mob.evaluate(()=>board[1]),2);
  assert.equal(await mob.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.equal(await mob.getAttribute('#drawerView','aria-pressed'),'true');
  if(lang==='zh-TW')await mob.screenshot({path:'/tmp/sunjang-mobile.png',fullPage:true});
  await mob.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
 await browser.close();console.log('PASS: 4 locales, mobile touch, 3D projection/drag, views, drawer, keyboard, AI, undo, pass, persistence, offline');
})().catch(e=>{console.error(e);process.exit(1)});
