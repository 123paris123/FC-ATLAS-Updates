'use strict';
const FEED='https://raw.githubusercontent.com/123paris123/FC-ATLAS-Updates/main/beta/manifest.json';
const RELEASE='https://github.com/123paris123/FC-ATLAS-Updates/releases/download/';
const N='kcCGltBqx4LwmGNHsSYdTxdH8FxFfXvIH_AnTnGFFmjrQYudx2DVgTaq54FfhoUEz6gTKrHqtB8YZ3Qy65uzlpG42AQbULrKJlXW9X8iVR3AaTZ5UJ7NZ6i57JmMi1RcYABo04GLpUoc83AUW-3q5P0O3zIuKZh40yk5SVxkRvifXxVGDYuBL1v_N98y8ExMg8cMt6NryuqZgqLpJxH39VSc0-RQSkuyA8HVeUJpn076QyKgNFoAlbWWAPTg4BfGNOxbbm79AptBvuD-5HUbApoEntDYMDwc6JJSV_DUi20P_tHIBBnM4w2G1m-qgt2BNWPk7zQopFSbHUxyQqOg40Q65fXASTMcHIxyKc6YbuG5a5iYWJ0P6QbD8t40Av7W5zjV5NdIPVm8iIXZJpdb8BeRJps_6BGWUsZNTVzvGl_wq5U8c6o-nRFTTv5AReGWb9grHKrST8YGr31L6gf2hgpJrMC1_6m4Lmdoy-Uq6sr81cbaZRQ6UW5J-NFXWgXZ';
const by=id=>document.getElementById(id);
const set=(key,value)=>document.querySelectorAll('[data-'+key+']').forEach(x=>x.textContent=value);
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function verify(envelope){
 if(!envelope||typeof envelope.manifest!=='string'||typeof envelope.signature!=='string')throw Error('배포 형식 오류');
 const raw=decode(envelope.manifest),sig=decode(envelope.signature);
 const key=await crypto.subtle.importKey('jwk',{kty:'RSA',n:N,e:'AQAB',alg:'RS256',ext:true},{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,sig,raw))throw Error('배포 서명 불일치');
 const m=JSON.parse(new TextDecoder().decode(raw));
 if(m.schema!==1||m.channel!=='fc-atlas-beta'||m.kind!=='release'||typeof m.version!=='string'||!/^\d{1,4}(\.\d{1,4}){3}$/.test(m.version)||!Number.isSafeInteger(m.expires)||m.expires<=Date.now())throw Error('배포 정보가 유효하지 않습니다');
 if(!Number.isSafeInteger(m.size)||m.size<1||m.size>750*1024*1024||typeof m.sha256!=='string'||!/^([a-f0-9]{64})$/.test(m.sha256)||typeof m.notes!=='string'||m.notes.length>4000)throw Error('배포 파일 정보 오류');
 const v=m.version.split('.').at(-1);
 if(m.url!==RELEASE+'beta-v'+m.version+'/FC_ATLAS_Beta_V'+v+'_Setup_x64.exe')throw Error('허용되지 않은 다운로드 주소');
 return m;
}
async function init(){
 const button=by('download-button');
 try{
  const res=await fetch(FEED,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!res.ok)throw Error('배포 서버 응답 오류');const text=await res.text();if(text.length>65536)throw Error('배포 정보 크기 초과');
  const m=await verify(JSON.parse(text));const label='R'+m.version+' · BETA V'+m.version.split('.').at(-1);
  set('version',label);set('size',(m.size/1e6).toFixed(1)+' MB');set('signature','메타데이터 검증 완료');set('hash',m.sha256);
  if(by('hero-badge')){by('hero-badge').textContent='검증 완료';by('hero-badge').classList.add('teal')}
  if(by('release-notes'))by('release-notes').textContent=m.notes;
  button.href=m.url;button.textContent='프로그램 다운로드 ↓';button.classList.remove('disabled');button.removeAttribute('aria-disabled');button.removeAttribute('tabindex');
  by('feed-status').textContent='서명 검증 완료 · 설치파일을 내려받을 수 있습니다.';
  const copy=by('copy-hash');if(copy){copy.hidden=false;copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(m.sha256);copy.textContent='복사 완료'}catch{copy.textContent='직접 복사'}})}
 }catch{
  set('version','확인 불가');set('signature','확인 실패');set('hash','—');button.textContent='다운로드 확인 불가';by('feed-status').textContent='서명된 최신 배포 정보를 확인하지 못했습니다. 잠시 후 새로고침하세요.';
  if(by('hero-badge'))by('hero-badge').textContent='확인 실패';if(by('release-notes'))by('release-notes').textContent='현재 배포 정보를 확인할 수 없습니다.';
 }
}
init();
if(by('health-status'))fetch('https://fc-atlas-auth.rlaekdns12341234.workers.dev/health',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(5000)}).then(async r=>{if(!r.ok)throw Error();const j=await r.json();if(j.ok!==true||j.database!=='ready')throw Error();by('health-status').textContent='인증 서버 응답 정상 · 데이터베이스 준비 완료';}).catch(()=>{by('health-status').textContent='브라우저에서 자동 상태 확인이 제한됩니다. 아래 링크에서 직접 확인하세요.'});
