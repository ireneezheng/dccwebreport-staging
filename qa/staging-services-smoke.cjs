const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const base='https://ireneezheng.github.io/dccwebreport-staging/';
const origin='https://ireneezheng.github.io';
const db='https://srhtwwuqxqbcsmmoxnfz.supabase.co';
const version='services-3ae8720';
const localCtx={window:{}};
vm.runInNewContext(fs.readFileSync('config.js','utf8'),localCtx);
vm.runInNewContext(fs.readFileSync('request-config.js','utf8'),localCtx);
const cfg=localCtx.window.DCC_CONFIG, modes=localCtx.window.DCC_REQUESTS_CONFIG;
assert.equal(cfg.url,db);assert.match(cfg.publishableKey,/^sb_publishable_/);
assert.equal(modes.approvedProjectUrl,db);assert.equal(modes.serviceMode,'live');assert.equal(modes.mode,'live');assert.equal(modes.zoomMode,'live');assert.equal(modes.releasePending,false);assert.ok(modes.turnstileSiteKey);
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function read(path){
 const r=await fetch(base+path+(path.includes('?')?'&':'?')+'smoke='+encodeURIComponent(version+'-'+Date.now()),{cache:'no-store',signal:AbortSignal.timeout(12000)});
 assert.equal(r.status,200,path+' HTTP '+r.status);
 return r.text();
}
async function run(){
 let last;
 for(let i=0;i<22;i++){
  try{
   const html=await read('request-services.html');
   assert.ok(html.includes('STAGING / TEST ENVIRONMENT')&&html.includes('service-request-ui.js?v='+version),'Pages not on expected release');
   last=null;break;
  }catch(e){last=e;await pause(8000)}
 }
 if(last)throw last;
 for(const path of ['index.html','request.html','request-zoom.html','request-admin.html','request-zoom-admin.html','request-services.html']){
  const html=await read(path);
  assert.ok(html.includes('STAGING / TEST ENVIRONMENT'),path+' missing staging warning');
  assert.ok(html.includes('request-config.js?v='+version),path+' stale config reference');
  if(['request.html','request-zoom.html','request-services.html'].includes(path)){
   assert.ok(html.includes('id="request-type"')&&html.includes('request-type-selector.js?v='+version),path+' missing employee dropdown');
   assert.ok(!html.includes('class="req-service-switch"'),path+' still has old request tabs');
  }
 }
 const deployed={window:{}};
 vm.runInNewContext(await read('config.js'),deployed);
 vm.runInNewContext(await read('request-config.js?v='+version),deployed);
 assert.equal(deployed.window.DCC_CONFIG.url,db);
 assert.equal(deployed.window.DCC_REQUESTS_CONFIG.approvedProjectUrl,db);
 assert.equal(deployed.window.DCC_REQUESTS_CONFIG.serviceMode,'live');
 assert.equal(deployed.window.DCC_REQUESTS_CONFIG.mode,'live');
 assert.equal(deployed.window.DCC_REQUESTS_CONFIG.zoomMode,'live');
 assert.equal(deployed.window.DCC_REQUESTS_CONFIG.turnstileSiteKey,modes.turnstileSiteKey);
 for(const name of ['service-request-api.js','service-request-ui.js','services.js']){
  const script=await read(name+'?v='+version);assert.match(script,/DCCService|DCCServices/);
 }
 assert.match(await read('request-type-selector.js?v='+version),/data-request-type-picker/);
 const serviceUI=await read('service-request-ui.js?v='+version);
 assert.doesNotMatch(serviceUI,/New service request|Track \/ revise request/i,'Employee service toolbar should be absent');
 assert.match(serviceUI,/view=track/,'Receipt tracking route should be present');
 assert.ok(serviceUI.includes('Accept & assign number')&&serviceUI.includes('data-\'+esc(r.service_type)+\'-number'),'NCR approval and assigned-number display should be present');
 assert.ok(serviceUI.includes('numberEmployeeKeys=["registered","title","owner"]')&&serviceUI.includes('autoNumbered=id=>["ncr","fs"]'),'NCR employee form should use only three fields');
 assert.doesNotMatch(await read('request-ui.js?v='+version),/data-req-tab|>Return a number</i,'Employee Letter Number tabs should be absent');
 const registry={window:{}};
 vm.runInNewContext(await read('services.js?v='+version),registry);
 const mdl=registry.window.DCCServices;
 assert.equal(JSON.stringify(Array.from(mdl.publicRequestDefs,d=>d.id)),JSON.stringify(['ncr','memo','mom','moc','mou','fs']));
 assert.equal(mdl.byId('fs').format,'SLK-KTG1-FS-YYYY-NNN');
 assert.match(serviceUI,/Automatic FS numbering/);
 for(const id of ['trans-out','trans-in','contract'])assert.ok(mdl.byId(id),'Missing internal MDL definition: '+id);
 console.log('PASS: live staging Pages revision, staging-only configuration, employee request dropdown, legacy request routes and Services assets');
 const endpoint=db+'/functions/v1/dcc-service-request';
 const headers={origin,'Content-Type':'application/json',apikey:cfg.publishableKey};
 const pre=await fetch(endpoint,{method:'OPTIONS',headers:{origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type,apikey'},signal:AbortSignal.timeout(15000)});
 assert.equal(pre.status,204,'Staging service gateway preflight; verify staging JWT setting and DCC_SERVICE_REQUEST_ENABLED, DCC_ALLOWED_ORIGINS, DCC_RATE_PEPPER and DCC_TURNSTILE_SECRET');
 assert.equal(pre.headers.get('access-control-allow-origin'),origin);
 const bad=await fetch(endpoint,{method:'POST',headers,body:'{}',signal:AbortSignal.timeout(15000)});
 assert.equal(bad.status,400,'Malformed payload rejected');assert.equal((await bad.json()).ok,false);
 const other=await fetch(endpoint,{method:'POST',headers:{...headers,origin:'https://invalid.example'},body:'{}',signal:AbortSignal.timeout(15000)});
 assert.equal(other.status,403,'Wrong origin rejected');assert.notEqual(other.headers.get('access-control-allow-origin'),'https://invalid.example');
 console.log('PASS: live Services Edge Function is configured, CORS correct, malformed payload and unapproved origin rejected; no records written');
}
run().catch(e=>{console.error(e.message);process.exitCode=1});
