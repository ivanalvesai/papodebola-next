# uso: python3 add-us.py in.json out.json matchId...  -> adiciona jogos encerrados ao last dos 2 times
import json, sys, time, urllib.request
IN, OUT, IDS = sys.argv[1], sys.argv[2], sys.argv[3:]
T = open("/home/ivan/papodebola-next/.env.local").read().split("SPORTS_PROXY_TOKEN=")[1].split("\n")[0].strip()
def get(p):
    r = urllib.request.Request("http://127.0.0.1:3001/api/sports-proxy/" + p, headers={"x-proxy-auth": T})
    d = json.loads(urllib.request.urlopen(r, timeout=30).read()); time.sleep(1.2); return d
f = json.load(open(IN))
for mid in IDS:
    m = get(f"match/{mid}")["event"]
    e = {"id": int(mid), "ts": m["startTimestamp"], "status": m["status"]["type"], "home": m["homeTeam"]["name"], "homeId": m["homeTeam"]["id"],
         "away": m["awayTeam"]["name"], "awayId": m["awayTeam"]["id"], "hs": m["homeScore"].get("display"), "as": m["awayScore"].get("display"), "ut": None, "round": None}
    print(e)
    if e["status"] != "finished": continue
    for tid in (str(e["homeId"]), str(e["awayId"])):
        if tid in f["last"] and not any(x["id"] == e["id"] for x in f["last"][tid]):
            f["last"][tid] = sorted(f["last"][tid] + [e], key=lambda x: x["ts"] or 0); print(" + last", tid)
json.dump(f, open(OUT, "w"), ensure_ascii=False); print("ok", OUT)
