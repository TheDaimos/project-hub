import fs from 'node:fs/promises';import path from 'node:path';import {execFileSync} from 'node:child_process';import crypto from 'node:crypto';
const versions=JSON.parse(await fs.readFile(new URL('./versions.json',import.meta.url)));
const root=path.resolve('gr-demo-build');await fs.mkdir(root,{recursive:true});
const git=(args,cwd)=>execFileSync('git',args,{cwd,stdio:'inherit'});
for(const release of versions){
 const checkout=path.resolve('.gr-source',release.tag),out=path.join(root,release.tag);
 await fs.mkdir(checkout,{recursive:true});git(['init','-q'],checkout);git(['remote','add','origin','https://github.com/TheDaimos/gewitterradar.git'],checkout);git(['sparse-checkout','init','--cone'],checkout);git(['sparse-checkout','set','dashboard/dist'],checkout);git(['fetch','--depth=1','--filter=blob:none','origin',release.sha],checkout);git(['checkout','--detach','FETCH_HEAD'],checkout);
 const actual=execFileSync('git',['rev-parse','HEAD'],{cwd:checkout,encoding:'utf8'}).trim();if(actual!==release.sha)throw Error('Commit mismatch');
 await fs.mkdir(out,{recursive:true});const src=path.join(checkout,'dashboard/dist');await fs.access(path.join(src,'gewitterradar.js'));await fs.cp(src,path.join(out,'frontend'),{recursive:true,filter:s=>!s.endsWith('.yaml')});
 for(const name of ['index.html','demo.css','adapter.js'])await fs.copyFile(new URL('./'+name,import.meta.url),path.join(out,name));
 await fs.cp('node_modules/leaflet/dist',path.join(out,'leaflet'),{recursive:true});await fs.writeFile(path.join(out,'release.json'),JSON.stringify(release));
 const hashes={};async function inventory(dir){for(const e of (await fs.readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){const f=path.join(dir,e.name);if(e.isDirectory())await inventory(f);else if(e.isFile())hashes[path.relative(out,f)]=crypto.createHash('sha256').update(await fs.readFile(f)).digest('hex')}}
 await inventory(path.join(out,'frontend'));await fs.writeFile(path.join(out,'source-sha256.json'),JSON.stringify(hashes,null,2));
}

// Assemble archive only from the pinned build inventory.
for(const [src,dest] of [['archive.html','index.html'],['archive.css','archive.css'],['archive.js','archive.js'],['versions.json','versions.json']])await fs.copyFile(new URL('./'+src,import.meta.url),path.join(root,dest));
