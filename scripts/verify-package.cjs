// Compare final packaged code with the code used by the feature checks.
const {app}=require('electron'),fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),archive=path.join(root,'release/win-unpacked/resources/app.asar');
(async()=>{const expected=JSON.parse(await fs.readFile(path.join(root,'.preview-output/tested-code-hashes.json'),'utf8'));for(const [file,hash]of Object.entries(expected))assert.equal(crypto.createHash('sha256').update(await fs.readFile(path.join(archive,file))).digest('hex'),hash,file+' changed after tests');
  assert.equal(JSON.parse(await fs.readFile(path.join(archive,'package.json'),'utf8')).version,'1.4.0');
  assert.match(await fs.readFile(path.join(archive,'dist/LICENSE.txt'),'utf8'),/MIT License/);
  assert.match(await fs.readFile(path.join(archive,'dist/THIRD-PARTY-NOTICES.txt'),'utf8'),/Bundled OCR language data: eng, fra and ara/);
  for(const lang of ['eng','fra','ara'])assert.ok((await fs.stat(path.join(archive,'dist/ocr/lang/'+lang+'.traineddata.gz'))).size>100000);
  const report={version:'1.4.0',tested_code_files_identical:Object.keys(expected).length,project_license_bundled:true,ocr_data_notices_bundled:true,bundled_ocr_languages:['eng','fra','ara']};
  await fs.writeFile(path.join(root,'docs/validation/packaged-assets-1.4.json'),JSON.stringify(report,null,2)+'\n');console.log('PACKAGE_VERIFIED',JSON.stringify(report));app.exit(0);
})().catch(error=>{console.error(error);app.exit(1);});
