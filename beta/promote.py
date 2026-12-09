"""Promote a signed beta manifest only after its public release asset is verified."""
import base64, hashlib, json, os, re, subprocess, sys, tempfile, time, urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
BETA=ROOT/'beta'
def decode(path):
    e=json.loads(path.read_text(encoding='utf-8'))
    raw=base64.b64decode(e['manifest'],validate=True);sig=base64.b64decode(e['signature'],validate=True)
    with tempfile.TemporaryDirectory() as td:
        p=Path(td);(p/'manifest').write_bytes(raw);(p/'sig').write_bytes(sig)
        subprocess.run(['openssl','dgst','-sha256','-verify',str(BETA/'release-public.pem'),'-signature',str(p/'sig'),str(p/'manifest')],check=True)
    m=json.loads(raw);assert m['schema']==1 and m['channel']=='fc-atlas-beta'
    assert re.fullmatch(r'\d{1,4}(\.\d{1,4}){3}',m['version'])
    return m
def version(m):return tuple(map(int,m['version'].split('.')))
tag=sys.argv[1]
assert re.fullmatch(r'beta-v\d{1,4}(\.\d{1,4}){3}',tag)
candidate=BETA/'releases'/(tag.removeprefix('beta-v')+'.json')
new=decode(candidate);old=decode(BETA/'manifest.json')
assert new['kind']=='release' and tag=='beta-v'+new['version']
assert new['expires']>int(time.time()*1000)
filename=f"FC_ATLAS_Beta_V{version(new)[-1]}_Setup_x64.exe"
url=f'https://github.com/123paris123/FC-ATLAS-Updates/releases/download/{tag}/{filename}'
assert new['url']==url
if version(new)<=version(old):
    print('No promotion: current beta version is equal or newer.')
    sys.exit(0)
assert 0<new['size']<=750*1024*1024 and re.fullmatch('[a-f0-9]{64}',new['sha256'])
class Redirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        from urllib.parse import urlsplit
        u=urlsplit(newurl)
        if u.scheme!='https' or u.hostname not in ('release-assets.githubusercontent.com','objects.githubusercontent.com') or u.username or u.password or u.port not in (None,443):
            raise ValueError('Unexpected release redirect')
        return super().redirect_request(req,fp,code,msg,headers,newurl)
opener=urllib.request.build_opener(Redirect)
h=hashlib.sha256();count=0
with opener.open(urllib.request.Request(url,headers={'User-Agent':'FC-ATLAS-Beta-release-check','Accept-Encoding':'identity'}),timeout=45) as response:
    while chunk:=response.read(1024*1024):
        count+=len(chunk)
        if count>new['size']:raise ValueError('Asset longer than signed size')
        h.update(chunk)
assert count==new['size'] and h.hexdigest()==new['sha256'], 'Asset size or hash mismatch'
print('Public release asset verified:',count,h.hexdigest())
(BETA/'manifest.json').write_bytes(candidate.read_bytes())
