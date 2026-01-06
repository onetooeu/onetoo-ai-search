#!/usr/bin/env python3
import json, sys, urllib.request, datetime, hashlib
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "artifacts" / "out"
OUT.mkdir(parents=True, exist_ok=True)

def fetch(url: str, timeout=15) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent":"onetoo-ai-search-indexer/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()

def sha256_hex(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()

def main():
    seeds_path = Path(__file__).resolve().parent / "seeds.txt"
    seeds = [line.strip().rstrip("/") for line in seeds_path.read_text(encoding="utf-8").splitlines() if line.strip() and not line.strip().startswith("#")]
    sources = []
    verified = []
    for base in seeds:
        hub_url = base + "/.well-known/ai-trust-hub.json"
        try:
            data = fetch(hub_url)
            h = sha256_hex(data)
            sources.append(base + "/")
            verified.append({
                "base_url": base + "/",
                "status": "partial",
                "checks": [f"fetched ai-trust-hub.json sha256={h}"]
            })
        except Exception as e:
            verified.append({"base_url": base + "/", "status":"failed", "checks":[f"error:{e}"]})

    manifest = {
        "version":"1.0",
        "generated_at": datetime.datetime.utcnow().replace(microsecond=0).isoformat() + "Z",
        "lane": "stable",
        "accepted_set_ref": {
            "url": "https://onetoo.eu/dumps/contrib-accepted.json",
            "sha256": "TODO"
        },
        "sources": sources,
        "shards": [
            {
                "name":"demo-shard-0001",
                "url":"https://onetoo.eu/dumps/ai-search-shard-0001.jsonl",
                "sha256":"TODO",
                "count": 1
            }
        ],
    }

    (OUT / "ai-search-index.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    (OUT / "verified-sources.json").write_text(json.dumps(verified, indent=2), encoding="utf-8")

    print("Wrote:")
    print(" -", OUT / "ai-search-index.json")
    print(" -", OUT / "verified-sources.json")

if __name__ == "__main__":
    main()
