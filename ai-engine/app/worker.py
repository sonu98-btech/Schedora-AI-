"""Private worker: poll Next.js for queued jobs and submit CP-SAT solutions."""
import os
import time
import uuid
from pathlib import Path
import requests
from dotenv import load_dotenv
from app.scheduler import solve

load_dotenv(Path(__file__).resolve().parents[2] / ".env")
load_dotenv(Path(__file__).resolve().parents[2] / ".env")
BASE = os.environ.get("APPLICATION_URL", "http://localhost:3000").rstrip("/")
SECRET = os.environ.get("AI_ENGINE_SECRET")
if not SECRET: raise RuntimeError("AI_ENGINE_SECRET not set")
WORKER = str(uuid.uuid4())


def run():
    if len(SECRET) < 24:
        raise RuntimeError("Set a unique AI_ENGINE_SECRET (at least 24 characters)")
    headers = {"Authorization": f"Bearer {SECRET}"}
    while True:
        try:
            response = requests.post(f"{BASE}/api/internal/jobs/claim", headers=headers, json={"workerId": WORKER}, timeout=20)
            response.raise_for_status()
            job = response.json()
            if "id" not in job:
                time.sleep(3)
                continue
            snapshot = job["snapshot"]
            try:
                result = solve(snapshot["events"], snapshot["slots"], snapshot["rooms"], timeout_seconds=60)
                payload = {"workerId": WORKER, **result}
            except Exception as exc:
                payload = {"workerId": WORKER, "status": "MODEL_INVALID", "assignments": [], "error": str(exc)[:2000]}
            submitted = requests.post(f"{BASE}/api/internal/jobs/{job['id']}/result", headers=headers, json=payload, timeout=20)
            submitted.raise_for_status()
        except requests.RequestException as exc:
            print(f"Worker connection error: {exc}", flush=True)
            time.sleep(5)


if __name__ == "__main__":
    run()
