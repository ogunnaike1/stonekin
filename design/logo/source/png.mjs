import { createRequire } from "module"; import fs from "fs";
const { chromium } = createRequire("/Users/user/Desktop/workspace/liveprojects/stoneskin/")("@playwright/test");
const D="/Users/user/Desktop/workspace/liveprojects/stoneskin/design/logo/files/";
const jobs=[];for(const f of fs.readdirSync(D).filter(f=>f.endsWith(".svg"))){const s=fs.readFileSync(D+f,"utf8");const [, ,w,h]=s.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
 if(f==="favicon.svg")for(const n of[16,32,48,192,512])jobs.push([s,n,n,`favicon-${n}.png`]);
 else if(f==="phone-icon.svg")for(const n of[180,512])jobs.push([s,n,n,`phone-icon-${n}.png`]);
 else{const W=f.startsWith("full")?2400:1000;jobs.push([s,W,Math.ceil(W*h/w),f.replace("svg","png")])}}
const b=await chromium.launch();const p=await b.newPage();
for(const [s,w,h,o] of jobs){await p.setViewportSize({width:w,height:h});await p.setContent(`<style>*{margin:0}svg{display:block;width:${w}px;height:${h}px}</style>${s}`);await p.screenshot({path:D+o,omitBackground:true})}
await b.close();
