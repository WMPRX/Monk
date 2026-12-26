#!/usr/bin/env python3
"""Send text + images + audio to a Codex model through `codex app-server` (stdio JSON-RPC).
usage: astra.py -p prompt.txt [-i img ...] [-a audio ...] [-s schema.json] [-e effort] -o out.txt"""
import argparse, json, os, subprocess, sys, tempfile, threading, time
def ask(prompt, images=(), audios=(), schema=None, effort="medium", model="gpt-6.3-astra", timeout=900):
    cwd = tempfile.mkdtemp(prefix="astra_")
    p = subprocess.Popen(["codex", "app-server"], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                         stderr=subprocess.DEVNULL, text=True, cwd=cwd, bufsize=1)
    timer = threading.Timer(timeout, p.kill); timer.start()
    n = [0]
    def send(method, params=None, notify=False):
        m = {"method": method}
        if params is not None: m["params"] = params
        if not notify: n[0] += 1; m["id"] = n[0]
        p.stdin.write(json.dumps(m) + "\n"); p.stdin.flush(); return n[0]
    msgs, usage, warns = [], None, []
    def pump(until):
        nonlocal usage
        for line in p.stdout:
            try: m = json.loads(line)
            except ValueError: continue
            meth = m.get("method", "")
            if "id" in m and meth:      # server->client request: decline everything
                p.stdin.write(json.dumps({"id": m["id"], "error": {"code": -32601, "message": "unsupported"}}) + "\n"); p.stdin.flush()
            if m.get("error") and "id" in m and not meth: raise RuntimeError(m["error"])
            if meth == "item/completed" and m["params"]["item"]["type"] == "agentMessage": msgs.append(m["params"]["item"]["text"])
            if meth == "thread/tokenUsage/updated": usage = m["params"]["tokenUsage"]["total"]
            if meth in ("error", "warning", "model/rerouted"): warns.append(json.dumps(m["params"])[:500])
            if until(m): return m
        raise RuntimeError("app-server closed: " + " | ".join(warns))
    try:
        i = send("initialize", {"clientInfo": {"name": "video-analyzer", "version": "1.0"}, "capabilities": {"experimentalApi": True}})
        pump(lambda m: m.get("id") == i and "result" in m); send("initialized", {}, True)
        i = send("thread/start", {"model": model, "cwd": cwd, "sandbox": "read-only", "approvalPolicy": "never", "ephemeral": True})
        tid = pump(lambda m: m.get("id") == i and "result" in m)["result"]["thread"]["id"]
        inp = [{"type": "text", "text": prompt}]
        inp += [{"type": "localImage", "path": os.path.abspath(x), "detail": "original"} for x in images]
        inp += [{"type": "localAudio", "path": os.path.abspath(x)} for x in audios]
        par = {"threadId": tid, "input": inp, "effort": effort}
        if schema: par["outputSchema"] = schema
        send("turn/start", par)
        end = pump(lambda m: m.get("method") == "turn/completed")
        st = end["params"]["turn"]
        if st.get("status") != "completed": raise RuntimeError(json.dumps(st)[:800] + " | ".join(warns))
        return (msgs[-1] if msgs else ""), usage, warns
    finally:
        timer.cancel(); p.kill()
if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("-p", required=True); a.add_argument("-i", nargs="*", default=[])
    a.add_argument("-a", nargs="*", default=[]); a.add_argument("-s"); a.add_argument("-e", default="medium"); a.add_argument("-o", required=True)
    x = a.parse_args()
    t = time.time(); txt, u, w = ask(open(x.p).read(), x.i, x.a, json.load(open(x.s)) if x.s else None, x.e)
    open(x.o, "w").write(txt); print(x.o, len(txt), "chars", round(time.time() - t), "s", u, w, file=sys.stderr)
