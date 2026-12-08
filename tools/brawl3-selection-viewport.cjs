const {chromium}=require('/Users/samwillson/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const base=process.env.BRAWL3_URL||'http://127.0.0.1:8786/brawl3/',out=process.env.EVIDENCE_DIR||'brawl3/evidence/viewport-selection';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}),page=await browser.newPage({reducedMotion:'reduce'}),errors=[],failed=[],records=[],allIssues=[];
page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))failed.push([r.status(),r.url()]);});
await page.goto(base);await page.waitForSelector('.ff-setup[data-online=true]');await page.evaluate(()=>document.fonts.ready);
for(const [width,height] of [[1920,1080],[1440,810],[1366,650],[1280,720],[1280,600],[1024,768],[768,1024],[390,844],[375,667],[320,568],[844,390],[667,375],[568,320]]){
 await page.setViewportSize({width,height});
 const allHeroes=[[1280,720],[320,568],[568,320]].some(([w,h])=>w===width&&h===height);
 for(const hero of allHeroes?['PIR','NIN','BRU','MAG']:['BRU']){
  await page.locator('.ff-steps [data-setup-step=loadout]').click();await page.locator('[data-hero='+hero+']').click();
  for(const step of ['loadout','deck','fury','loot']){
   await page.locator('.ff-steps [data-setup-step='+step+']').click();
   const total=step==='loadout'?1:await page.locator('.ff-browser').getAttribute('data-pages');
   for(let k=0;k<total;k++){
    if(k)await page.locator('.ff-browser>.ff-page-button').last().click();
    const issues=await page.evaluate(()=>{const issue=[],root=document.documentElement,main=document.querySelector('.ff-content').getBoundingClientRect(),inbox=(r,b)=>r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1;
     if(root.scrollHeight>innerHeight+1||root.scrollWidth>innerWidth+1)issue.push('Document overflow');
     for(const sel of ['.ff-header','.ff-context','.ff-footer']){const el=document.querySelector(sel);if(el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2)issue.push(sel+' content overflows');}
     for(const card of document.querySelectorAll('.ff-pick')){if(card.scrollHeight>card.clientHeight+2)issue.push(card.getAttribute('aria-label')+' overflow '+(card.scrollHeight-card.clientHeight));for(const el of card.querySelectorAll('.ff-card-title,.ff-stats,.ff-card-rules,.ff-select-label')){if(!inbox(el.getBoundingClientRect(),main))issue.push(card.getAttribute('aria-label')+' clipped '+el.className);if(el.scrollWidth>el.clientWidth+2)issue.push('Text overflow '+el.className);}const selectTop=card.querySelector('.ff-select-label').getBoundingClientRect().top;for(const text of card.querySelectorAll('.ff-effect>span:last-child')){const range=document.createRange();range.selectNodeContents(text);if(range.getBoundingClientRect().bottom>selectTop-1)issue.push(card.getAttribute('aria-label')+' rules overlap selection control');}const rules=card.querySelector('.ff-card-rules');if(parseFloat(getComputedStyle(rules).fontSize)<14)issue.push('Rules below 14px');}
     const fighter=document.querySelector('.ff-fighter');if(fighter&&(!inbox(fighter.getBoundingClientRect(),main)||getComputedStyle(fighter).objectFit!=='contain'))issue.push('Full-body preview not contained');
     return issue;});
    if(issues.length)allIssues.push({width,height,hero,step,page:k,issues});
   }
   if(hero==='BRU'&&[1280,390,568].includes(width))await page.screenshot({path:out+'/'+width+'x'+height+'-'+step+'.png'});
  }
 }
 records.push({width,height,allHeroes});console.log('Fits',width,height,allHeroes?'all heroes':'Bram');
}
assert.deepEqual(allIssues,[],JSON.stringify(allIssues));assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);fs.writeFileSync(out+'/verification.json',JSON.stringify({passed:true,base,viewports:records,completeRulesVisible:true,noVerticalScrolling:true,fullBodyContained:true,consoleErrors:errors,failedRequests:failed},null,2));await browser.close();})().catch(e=>{console.error(e);process.exit(1);});
