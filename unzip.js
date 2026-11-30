// Extracts site.zip into dist/ at build time (Vercel). No dependencies.
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const buf=fs.readFileSync(path.join(__dirname,'site.zip')),out=path.join(__dirname,'dist');
let e=buf.length-22;while(e>=0&&buf.readUInt32LE(e)!==0x06054b50)e--;
if(e<0)throw new Error('zip end record not found');
const n=buf.readUInt16LE(e+10);let p=buf.readUInt32LE(e+16),count=0;
for(let i=0;i<n;i++){
 if(buf.readUInt32LE(p)!==0x02014b50)throw new Error('bad central header');
 const method=buf.readUInt16LE(p+10),csize=buf.readUInt32LE(p+20),nl=buf.readUInt16LE(p+28),xl=buf.readUInt16LE(p+30),cl=buf.readUInt16LE(p+32),lo=buf.readUInt32LE(p+42);
 const name=buf.slice(p+46,p+46+nl).toString('utf8');p+=46+nl+xl+cl;
 if(name.endsWith('/'))continue;
 const lnl=buf.readUInt16LE(lo+26),lxl=buf.readUInt16LE(lo+28),start=lo+30+lnl+lxl,data=buf.slice(start,start+csize);
 const file=path.join(out,name);if(!file.startsWith(out))throw new Error('bad path');
 fs.mkdirSync(path.dirname(file),{recursive:true});
 fs.writeFileSync(file,method===0?data:zlib.inflateRawSync(data));count++}
console.log('extracted',count,'files to dist/');
