"""Read the public visitor counter (Total / Today / Yesterday) of aeir.tistory.com
and write it to visitors.json. Run by .github/workflows/visitors.yml."""
import html
import json
import re
import sys
import urllib.request
from datetime import datetime, timezone

URL = "https://aeir.tistory.com/"


def number(label, text):
    m = re.search(label + r"\s*:?\s*([\d,]+)", text, re.I)
    return int(m.group(1).replace(",", "")) if m else None


def main(out_path):
    req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0 (skyfolder visitor sync)"})
    raw = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
    text = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", raw, flags=re.S | re.I)
    text = html.unescape(re.sub(r"<[^>]+>", " ", text))
    text = re.sub(r"\s+", " ", text)
    data = {
        "total": number("Total", text),
        "today": number("Today", text),
        "yesterday": number("Yesterday", text),
        "source": URL,
        "updated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }
    if data["total"] is None or data["today"] is None:
        sys.exit("visitor counter not found on " + URL)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False)
    print(data)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "visitors.json")
