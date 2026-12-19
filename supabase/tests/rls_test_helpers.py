import subprocess, uuid
def q(sql, as_user=None, expect_error=False, label='', expect=None):
    pre = "" if as_user is None else f"set role authenticated; set request.jwt.claim.sub = '{as_user}';"
    r = subprocess.run(['psql','-h','/tmp','-U','postgres','-tAq','-v','ON_ERROR_STOP=1','-c', pre + sql], capture_output=True, text=True)
    ok = r.returncode == 0
    out = (r.stdout.strip().splitlines() or ['(none)'])[0] if ok else r.stderr.strip().splitlines()[-1]
    status = 'PASS' if ok != expect_error else 'FAIL'
    if status == 'PASS' and expect is not None and out != str(expect): status = 'FAIL'
    print(f"{status}  {label:<58} -> {out[:90]}")
    return out
