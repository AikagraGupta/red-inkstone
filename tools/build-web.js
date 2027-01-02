// Only browser assets belong in the public deployment.
import { mkdirSync, copyFileSync, cpSync } from 'node:fs';
mkdirSync('dist/lib', { recursive:true });
for(const f of ['index.html','agent.js','app.js','play.js','play.css','home.js','home.css','veil.js','veil.css','standalone.js','sound.js','OPENCC-LICENSE.txt'])
  copyFileSync(f,'dist/'+f);
for(const folder of ['core','art','voices','film']) cpSync(folder,'dist/'+folder,{recursive:true});
copyFileSync('node_modules/jszip/dist/jszip.min.js','dist/lib/jszip.js');
copyFileSync('node_modules/jspdf/dist/jspdf.umd.min.js','dist/lib/jspdf.js');
