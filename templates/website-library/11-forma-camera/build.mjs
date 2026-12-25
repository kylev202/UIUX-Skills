// Rebuild app.js after editing src/main.js:  npm i --no-save three@0.188.0 esbuild && node build.mjs
import {build} from 'esbuild';
await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',target:'es2022',loader:{'.glb':'binary'},outfile:'app.js',legalComments:'inline'});
