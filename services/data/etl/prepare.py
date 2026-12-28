"""Rebuild the Indianapolis extract offline, preserving exact cents."""
import csv
import json
from decimal import Decimal
from pathlib import Path

data = Path(__file__).resolve().parents[3] / "data"
rows = []
with (data / "raw" / "funds-2025.txt").open(encoding="cp1252", errors="replace") as source:
    for r in csv.DictReader(source, delimiter="|", quoting=csv.QUOTE_NONE):
        if r["sboa_id"] != "49-029.00":
            continue
        assert r["unit_name"] == "INDIANAPOLIS CONSOLIDATED CITY"
        assert r["year"] == "2025"
        assert "�" not in str(r)
        cents = Decimal(r["amount"]) * 100
        assert cents == int(cents)
        rows.append(dict(category=r["class_name"], item=r["disburse_name"],
                         fund=r["fund_name"], number=r["unit_fund_number"],
                         code=r["disburse_code"], cents=int(cents)))

assert len(rows) == 861
assert sum(r["cents"] for r in rows) == 254286200839
(data / "published" / "indy.json").write_text(json.dumps(rows, indent=2) + "\n")
print({(r['category'],r['code']) for r in rows if 'Transfer' in r['item']})
print(min(r['cents'] for r in rows))
