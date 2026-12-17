const test=require('node:test');const assert=require('node:assert');const fs=require('fs');const os=require('os');const path=require('path');
const {isNewer,pickAssets,sha256,findAppDir}=require('../src/updater');
test('version compare',()=>{assert.equal(isNewer('v0.2.0','0.1.9'),true);assert.equal(isNewer('0.2.0','0.2.0'),false);assert.equal(isNewer('0.1.9','0.2.0'),false)});
test('pick release assets',()=>{const r=pickAssets({assets:[{name:'ZaloWeb-Desktop-Windows.zip'},{name:'ZaloWeb-Desktop-Windows.zip.sha256'},{name:'x.txt'}]});assert.ok(r.zip&&r.sha)});
test('sha256 and find app dir',()=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'zw-'));fs.writeFileSync(path.join(d,'a.txt'),'abc');assert.equal(sha256(path.join(d,'a.txt')),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');fs.mkdirSync(path.join(d,'win-unpacked'));fs.writeFileSync(path.join(d,'win-unpacked','ZaloWeb.exe'),'');assert.equal(findAppDir(d),path.join(d,'win-unpacked'))});
