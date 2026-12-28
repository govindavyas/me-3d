import {preview} from 'vite';
import {spawn} from 'node:child_process';
const app = await preview({configFile:false,appType:'mpa',preview:{host:'127.0.0.1',port:4397,open:false}});
const url = app.resolvedUrls.local[0];
console.log('Testing',url);
try {
  for (const file of process.argv.length>2 ? process.argv.slice(2) : ['guide','release','images','check','motion','loading']) {
    const child=spawn(process.execPath,['tests/'+file+'.mjs',url],{stdio:'inherit'});
    if(await new Promise(done=>child.on('exit',done)) !== 0) process.exitCode=1;
  }
} finally {app.httpServer.close();}
