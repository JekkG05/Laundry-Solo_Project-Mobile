const ts=require('typescript'),fs=require('node:fs'),path=require('node:path');
let n=0,errors=0;
function scan(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory())scan(f);else if(/\.tsx?$/.test(f)){n++;const src=ts.createSourceFile(f,fs.readFileSync(f,'utf8'),ts.ScriptTarget.Latest,true,f.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);for(const d of src.parseDiagnostics){errors++;console.error(f,ts.flattenDiagnosticMessageText(d.messageText,' '));}}}}
for(const dir of ['src','tests','supabase/functions'])scan(dir);
const c=ts.createSourceFile('app.config.ts',fs.readFileSync('app.config.ts','utf8'),ts.ScriptTarget.Latest,true);n++;errors+=c.parseDiagnostics.length;
console.log(`${n} TypeScript files parsed, ${errors} syntax errors.`);process.exitCode=errors?1:0;
