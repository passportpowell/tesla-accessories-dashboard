import {chromium} from '@playwright/test';
import fs from 'node:fs';
const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage();
// Keep the credited source at .logs/model-3-cabin-source.glb. It is not shipped.
await page.goto(process.env.VESPER_URL||'http://127.0.0.1:'+fs.readFileSync('.local-port','utf8').trim());
const result=await page.evaluate(async()=>{const m=await import('/scripts/extract-cabin-browser.ts');return m.extract();});
fs.writeFileSync('public/vehicle/3d/rhd-cabin-study.glb',Buffer.from(result.base64,'base64'));console.log('Extracted',result.names.length,'parts',fs.statSync('public/vehicle/3d/rhd-cabin-study.glb').size,'bytes');await browser.close();
