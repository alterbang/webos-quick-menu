// The menu always comes up complete: one picture on an input it knows, all options together on a new one.
import {ok, browser, tv, load, files, restart, done} from './setup.mjs';
const b=await browser();
const open=p=>p.evaluate(()=>Menu.isOpen());
{
  const p=await tv(b); await p.addInitScript(()=>{localStorage.quickMenu=JSON.stringify({language:'en'})}); await load(p,700);
  const full=()=>p.evaluate(()=>!document.querySelector('#full').hidden&&!document.querySelector('#full').classList.contains('away'));
  ok('opens the quick menu by default',!await full());
  await p.evaluate(()=>document.querySelector('.gear').press()); await p.waitForTimeout(300);
  for(let i=0;i<8;i++){await p.keyboard.press('ArrowDown'); await p.waitForTimeout(50)}
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300);
  ok('opening screen is available in menu settings',await p.evaluate(()=>document.querySelector('.focus').row?.spec.k==='startView'));
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(700);
  ok('the setting is saved',await p.evaluate(()=>JSON.parse(localStorage.quickMenu).startView==='full'));
  await p.evaluate(()=>Menu.close()); await p.waitForTimeout(400); await p.evaluate(()=>Menu.open()); await p.waitForTimeout(700);
  ok('opens settings after choosing it',await full());
  await p.evaluate(()=>Menu.close()); await p.waitForTimeout(400); await p.evaluate(()=>Menu.open('quick')); await p.waitForTimeout(700);
  ok('an explicit quick view overrides the preference',!await full());
  await p.evaluate(()=>Menu.close()); await p.waitForTimeout(700);
  const saved=(await files(p)).pop(); ok('the preference is written to persistent memory',!!saved&&/\"startView\":\"full\"/.test(saved));
  await restart(p,saved,700); ok('settings opens after a restart',await full());
  await p.evaluate(()=>Menu.close()); await p.waitForTimeout(400);
  await p.evaluate(()=>document.dispatchEvent(new CustomEvent('webOSRelaunch',{detail:{}}))); await p.waitForTimeout(700);
  ok('settings opens on a relaunch',await full());
  await p.close();
}
{
  const p=await tv(b); await p.addInitScript(()=>{localStorage.quickMenu=JSON.stringify({language:'it',side:'right'})}); await load(p,500);
  const stage=p.locator('#stage'), style=()=>stage.evaluate(e=>{const s=getComputedStyle(e);return [s.animationName,s.animationDuration]});
  ok('original animation is the default, including on the right',String(await style())==='in-right,0.12s',await style());
  await p.evaluate(()=>document.querySelector('.gear').press());
  await p.evaluate(()=>[...document.querySelectorAll('.tab')].find(t=>PAGES[t.index].id==='menu').press());
  const row=p.locator('#full .row').filter({hasText:'Animazione apertura'});
  const choose=async name=>{await row.click(); await p.locator('.option').getByText(name,{exact:true}).click()};
  const reopen=async()=>{await p.evaluate(()=>Menu.close());await p.waitForTimeout(300);return p.evaluate(()=>new Promise(resolve=>{
    const observer=new MutationObserver(()=>{
      if(!document.body.classList.contains('open'))return;
      observer.disconnect();
      const e=document.querySelector('#stage'), s=getComputedStyle(e);
      resolve({name:s.animationName,duration:s.animationDuration,position:s.transform,frames:e.getAnimations()[0]?.effect.getKeyframes()});
    });
    observer.observe(document.body,{attributes:true,attributeFilter:['class']});
    Menu.open();
  }))};
  await choose('Ridotta'); const fade=await reopen();
  ok('reduced mode is a 50 ms fade with no movement',fade.name==='fade-in'&&fade.duration==='0.05s'&&
    fade.position==='matrix(1, 0, 0, 1, 0, 0)'&&fade.frames?.every(f=>!('transform' in f))&&String(fade.frames.map(f=>f.opacity))==='0,1',fade);
  await p.evaluate(()=>document.querySelector('.gear').press());
  await p.evaluate(()=>[...document.querySelectorAll('.tab')].find(t=>PAGES[t.index].id==='menu').press());
  await choose('Nessuna');
  await p.evaluate(()=>{window.didSettle=false;Themes.settled=()=>{window.didSettle=true}});
  await reopen();
  ok('none opens without animating or waiting for the animation timeout',String(await style())==='none,0s'&&
    !!await p.waitForFunction(()=>window.didSettle,null,{timeout:450}).catch(()=>null));
  const saved=(await files(p)).pop();
  ok('animation choice survives a restart',!!saved&&/"openingAnimation":"none"/.test(saved));
  await restart(p,saved,400);
  ok('restarted menu uses the saved animation',String(await style())==='none,0s');
  await p.close();
}
{ // no cascade: complete from its first frame on an input seen before, whatever the other one shows; and a new one comes in one go, however slow the TV is
  const p=await tv(b); await p.addInitScript(()=>{localStorage.quickMenu=JSON.stringify({language:'en'});let f;Object.defineProperty(window,'demoCall',{get:()=>f,set:v=>{f=(u,q)=>new Promise(r=>setTimeout(r,window.lag||0)).then(()=>v(u,q))}})}); await load(p,700);
  const to=(fg,mode,range,vrr,lag,ms)=>p.evaluate(async([fg,mode,range,vrr,lag,ms])=>{Menu.close();await new Promise(r=>setTimeout(r,300));DEMO.fg='com.webos.app.hdmi'+fg;DEMO.settings.picture.pictureMode.v=mode;DEMO.range=range;DEMO.vrr=vrr;DEMO.every=50;window.lag=lag;DEMO.told.forEach(f=>f());Menu.open();
    const o=[],t=performance.now();return new Promise(r=>{(function f(){if(document.body.classList.contains('open')){const s=document.querySelector('#main').className.trim()+'|'+[...document.querySelectorAll('#main .row:not([hidden]) .name')].map(e=>e.textContent).join();if(o.slice(-1)[0]!==s)o.push(s)}performance.now()-t<ms?requestAnimationFrame(f):r(o)})()})},[fg,mode,range,vrr,lag,ms]);
  let o=await to(2,'hdrGame','hdrALLM','vrr',250,4200); ok('new: its options come together',o.filter(x=>!/\|$/.test(x)).map(x=>x.split('|')[1]).every((x,i,a)=>x===a[0])&&/Tone/.test(o.slice(-1)[0]),o);
  o=await to(1,'expert1','sdr','off',250,3500); ok('normal: one picture',o.length===1&&/^view\|OLED/.test(o[0]),o); o=await to(2,'hdrGame','hdrALLM','vrr',250,3500); ok('game: one picture',o.length===1&&/^view game compact\|Picture,Tone/.test(o[0]),o); await p.close(); }
await b.close(); done('FIRST');
