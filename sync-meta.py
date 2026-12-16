#!/usr/bin/env python3
"""Run ONLY after successful generation of events.json, from its directory."""
import json
from datetime import datetime, timezone
from pathlib import Path

root = Path(__file__).resolve().parent
source = root / 'events.json'
with source.open(encoding='utf-8') as f:
    data = json.load(f)
if not isinstance(data, list):
    raise ValueError('events.json must contain a JSON array')
meta = {'lastSync': datetime.now(timezone.utc).isoformat(timespec='seconds').replace('+00:00', 'Z')}
(root / 'sync-meta.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Sync metadata updated:', meta['lastSync'])
