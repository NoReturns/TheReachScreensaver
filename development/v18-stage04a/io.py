"""Existing HDD only. Exclusive transient copy, removed by OS on handle close."""
import ctypes as c, os, uuid, time, json, hashlib
from pathlib import Path
from ctypes import wintypes as w
k=c.WinDLL('kernel32',use_last_error=True)
k.CreateFileW.restype=w.HANDLE
k.VirtualAlloc.restype=c.c_void_p
def ok(x):
    if not x:raise c.WinError(c.get_last_error())
    return x
data=Path('local/region.bin').read_bytes()
block=65536
size=(len(data)+block-1)//block*block
name='E:\\Reach04A-'+uuid.uuid4().hex+'.tmp'
p=c.c_void_p(ok(k.VirtualAlloc(None,size,0x3000,4)))
# CREATE_NEW, delete on close, no buffering, write through, sequential scan
h=w.HANDLE(k.CreateFileW(name,0xc0000000,0,None,1,0xac000080,None))
if h.value==c.c_void_p(-1).value:raise c.WinError(c.get_last_error())
try:
    n=w.DWORD()
    c.memmove(p,data,len(data))
    ok(k.WriteFile(h,p,size,c.byref(n),None))
    assert n.value==size
    ok(k.FlushFileBuffers(h))
    runs=[]
    for i in range(4):
        c.memset(p,0,size)
        assert k.SetFilePointer(h,0,None,0)==0
        start=time.perf_counter()
        for offset in range(0,size,block):
            ok(k.ReadFile(h,c.c_void_p(p.value+offset),block,c.byref(n),None))
            assert n.value==block
        runs.append((time.perf_counter()-start)*1000)
        assert c.string_at(p,len(data))==data
finally:
    ok(k.CloseHandle(h))
    ok(k.VirtualFree(p,0,0x8000))
assert not os.path.exists(name)
result=dict(paddedBytes=size,block=block,ms=runs,sha256=hashlib.sha256(data).hexdigest())
print(result)
Path('local/io.json').write_text(json.dumps(result))
