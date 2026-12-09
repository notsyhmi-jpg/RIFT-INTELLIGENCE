"""Bundle one coherent, public Data Dragon release for offline simulations."""
import concurrent.futures
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1] / "public" / "riot"
HOST = "https://ddragon.leagueoflegends.com"
def read(url):
    return subprocess.check_output(["curl", "-fsSL", "--retry", "2", "--max-time", "40", url])

def run():
    version = json.loads(read(HOST + "/api/versions.json"))[0]
    assert re.fullmatch(r"\d+\.\d+\.\d+", version)
    base = f"{HOST}/cdn/{version}"
    folder = ROOT / version
    folder.mkdir(parents=True, exist_ok=True)
    def data(name):
        return json.loads(read(f"{base}/data/en_US/{name}.json"))
    def asset(path, url):
        path.parent.mkdir(parents=True, exist_ok=True)
        if not path.exists():
            path.write_bytes(read(url))
    champs = data("champion")["data"]
    items = data("item")["data"]
    runes = data("runesReforged")
    sums = data("summoner")["data"]
    def detail(key):
        c = data("champion/" + key)["data"][key]
        return {k:c[k] for k in ("id","key","name","image","tags","stats","passive","spells")}
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
        enriched = list(pool.map(detail, champs))
        sprites = {x["image"]["sprite"] for x in [*champs.values(),*items.values(),*sums.values()]}
        jobs = [(folder / s, f"{base}/img/sprite/{s}") for s in sprites]
        for tree in runes:
            for rune in [tree, *(r for slot in tree["slots"] for r in slot["runes"])]:
                jobs.append((folder/rune["icon"], HOST+"/cdn/img/"+rune["icon"]))
        list(pool.map(lambda job: asset(*job), jobs))
    snapshot = {"version":version,"champions":{c["id"]:c for c in enriched},"items":items,"runes":runes,"summoners":sums}
    (ROOT/"snapshot.json").write_text(json.dumps(snapshot,separators=(",",":")),encoding="utf-8")
    (ROOT/"version.json").write_text(json.dumps(version))
    print(version, len(champs), "champions,",len(items),"item records")
if __name__ == "__main__":
    run()
