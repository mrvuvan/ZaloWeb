const fs=require('fs');const path=require('path');const crypto=require('crypto');const {spawn,execFile}=require('child_process');
const REPO='mrvuvan/ZaloWeb';
const UPDATE_JSON_URL=`https://raw.githubusercontent.com/${REPO}/main/desktop/update.json`;
function parseVersion(v){return String(v||'').replace(/^v/i,'').split('.').map(x=>parseInt(x,10)||0)}
function isNewer(latest,current){const a=parseVersion(latest),b=parseVersion(current);for(let i=0;i<3;i++){if((a[i]||0)>(b[i]||0))return true;if((a[i]||0)<(b[i]||0))return false}return false}
function pickAssets(release){const assets=(release&&release.assets)||[];return{zip:assets.find(a=>/ZaloWeb-Desktop-Windows\.zip$/i.test(a.name)),sha:assets.find(a=>/ZaloWeb-Desktop-Windows\.zip\.sha256$/i.test(a.name))}}
async function fetchJson(url){const r=await fetch(url,{headers:{Accept:'application/vnd.github+json','User-Agent':'ZaloWeb-Desktop'}});if(!r.ok)throw new Error('GitHub HTTP '+r.status);return r.json()}
// Kenh chinh: desktop/update.json tren repo (app.asar nho, tai truc tiep, kiem SHA-256).
// Khong phu thuoc GitHub Release (repo chua co Release thi updater cu khong tai duoc gi).
async function checkForUpdate(currentVersion){
 try{
  const m=await fetchJson(UPDATE_JSON_URL+'?t='+Date.now());
  const version=String(m.version||'').replace(/^v/i,'');
  if(version&&m.appAsarB64Url&&m.appAsarSha256){
   return{version,available:isNewer(version,currentVersion),channel:'repo',manifest:m,zip:null,sha:null};
  }
 }catch(e){/* thu kenh Release ben duoi */}
 const release=await fetchJson(`https://api.github.com/repos/${REPO}/releases/latest`);
 const version=String(release.tag_name||'').replace(/^v/i,'');
 return{version,available:isNewer(version,currentVersion),channel:'release',release,...pickAssets(release)};
}
async function download(url,file){const r=await fetch(url,{headers:{'User-Agent':'ZaloWeb-Desktop'}});if(!r.ok)throw new Error('Tai file loi HTTP '+r.status);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,Buffer.from(await r.arrayBuffer()))}
function sha256(file){return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')}
function sha256Buffer(buf){return crypto.createHash('sha256').update(buf).digest('hex')}
function run(cmd,args){return new Promise((resolve,reject)=>execFile(cmd,args,{windowsHide:true},(e,stdout,stderr)=>e?reject(new Error(stderr||e.message)):resolve(stdout)))}
function findAppDir(dir){if(fs.existsSync(path.join(dir,'ZaloWeb.exe')))return dir;for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(e.isDirectory()){const f=findAppDir(path.join(dir,e.name));if(f)return f}}return null}
async function downloadAndStage(update,baseDir){
 const dir=path.join(baseDir,'updates',update.version);fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
 if(update.channel==='repo'){
  const b64File=path.join(dir,'app.asar.b64.txt');
  await download(update.manifest.appAsarB64Url,b64File);
  const buf=Buffer.from(fs.readFileSync(b64File,'utf8').replace(/\s+/g,''),'base64');
  if(sha256Buffer(buf)!==String(update.manifest.appAsarSha256).toLowerCase())throw new Error('SHA-256 khong khop, huy cap nhat');
  const staging=path.join(dir,'staging');fs.mkdirSync(path.join(staging,'resources'),{recursive:true});
  fs.writeFileSync(path.join(staging,'resources','app.asar'),buf);
  fs.writeFileSync(path.join(staging,'version.txt'),update.version+'\r\n');
  return staging;
 }
 if(!update.zip||!update.sha)throw new Error('Release thieu ZIP hoac SHA-256');
 const zip=path.join(dir,'ZaloWeb-Desktop-Windows.zip'),shaFile=zip+'.sha256';
 await download(update.zip.browser_download_url,zip);await download(update.sha.browser_download_url,shaFile);
 const expected=fs.readFileSync(shaFile,'utf8').trim().split(/\s+/)[0].toLowerCase();
 if(sha256(zip)!==expected)throw new Error('SHA-256 khong khop, huy cap nhat');
 const staging=path.join(dir,'staging');fs.mkdirSync(staging,{recursive:true});
 if(process.platform==='win32')await run('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-Command',`Expand-Archive -LiteralPath '${zip.replace(/'/g,"''")}' -DestinationPath '${staging.replace(/'/g,"''")}' -Force`]);
 else await run('unzip',['-o',zip,'-d',staging]);
 const appDir=findAppDir(staging);if(!appDir)throw new Error('Khong thay ZaloWeb.exe trong ban cap nhat');
 return appDir;
}
function applyUpdate(stagedAppDir,targetDir,exeName='ZaloWeb.exe'){
 if(process.platform!=='win32')throw new Error('Tu cap nhat chi chay tren Windows');
 const script=path.join(path.dirname(stagedAppDir),'apply-update.ps1');
 const q=s=>String(s).replace(/'/g,"''");
 fs.writeFileSync(script,`$pidToWait=${process.pid}\r\nwhile(Get-Process -Id $pidToWait -ErrorAction SilentlyContinue){Start-Sleep -Milliseconds 300}\r\nrobocopy '${q(stagedAppDir)}' '${q(targetDir)}' /E /R:5 /W:1 /NFL /NDL /NJH /NJS | Out-Null\r\nif($LASTEXITCODE -ge 8){exit $LASTEXITCODE}\r\nStart-Process -FilePath '${q(path.join(targetDir,exeName))}'\r\n`);
 const child=spawn('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-WindowStyle','Hidden','-File',script],{detached:true,windowsHide:true,stdio:'ignore'});child.unref();
}
module.exports={parseVersion,isNewer,pickAssets,checkForUpdate,downloadAndStage,applyUpdate,sha256,sha256Buffer,findAppDir,UPDATE_JSON_URL};
