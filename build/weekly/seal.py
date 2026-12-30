# -*- coding: utf-8 -*-
"""암호 없이 자료를 잠그는 도구. manifest.json의 ek.pub(잠그기만 되는 공개 열쇠)만 쓴다.
파일 모양: 'DGE1' + 임시 공개 열쇠 65바이트 + IV 12바이트 + AES-256-GCM(gzip(JSON))
여는 열쇠는 ek.key에 매출자료 암호로 잠겨 있어, 암호를 아는 화면(허브 로그인)만 열 수 있다."""
import os, json, gzip, base64, hashlib
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes, serialization as sz
INFO = b'dg-part-v1'

def seal(obj, pub_b64):
    pub = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), base64.b64decode(pub_b64))
    e = ec.generate_private_key(ec.SECP256R1()); ep = e.public_key().public_bytes(sz.Encoding.X962, sz.PublicFormat.UncompressedPoint)
    k = HKDF(hashes.SHA256(), 32, ep, INFO).derive(e.exchange(ec.ECDH(), pub)); iv = os.urandom(12)
    raw = json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode()
    return b'DGE1' + ep + iv + AESGCM(k).encrypt(iv, gzip.compress(raw, 9, mtime=0), None)

def put(repo, name, obj):
    """조각 하나만 새로 잠가 넣고 manifest.json을 고친다. 다른 조각은 건드리지 않음"""
    mp = os.path.join(repo, 'manifest.json'); man = json.load(open(mp, encoding='utf-8'))
    blob = seal(obj, man['ek']['pub']); fn = f"d/{name}.{hashlib.sha256(blob).hexdigest()[:10]}.bin"; old = man['parts'][name]['f']
    open(os.path.join(repo, fn), 'wb').write(blob); man['parts'][name] = {'f': fn, 'kb': round(len(blob) / 1024)}
    json.dump(man, open(mp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if old != fn and os.path.exists(os.path.join(repo, old)): os.remove(os.path.join(repo, old))
    return fn
