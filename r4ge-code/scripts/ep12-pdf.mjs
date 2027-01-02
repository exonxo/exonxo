// prints out/ep12-legal.html (from scripts/ep12_docs.py) to the downloadable PDF
import {createRequire} from 'node:module';
import path from 'node:path';
const {chromium} = createRequire(import.meta.url)('playwright');
const out = path.resolve('out');
const b = await chromium.launch(process.env.R4GE_CHROME ? {executablePath: process.env.R4GE_CHROME} : {});
const p = await b.newPage();
await p.goto(`file://${out}/ep12-legal.html`);
await p.evaluate(() => document.fonts.ready);
await p.pdf({path: `${out}/R4GE-Motorcycle-Intercom-Laws-in-India.pdf`, preferCSSPageSize: true, printBackground: true});
await b.close();
