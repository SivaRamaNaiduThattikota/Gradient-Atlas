"""Run a lesson's TensorFlow and PyTorch code for every slider state and save what it prints.

usage: python build/fw_run.py jobs.json results.json
jobs.json is a list of {"key", "code"} written by build/fw.mjs.
"""
import contextlib
import io
import json
import os
import sys
import time

os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "3")
import tensorflow  # noqa: F401  (import once, so each job does not pay for it)
import torch  # noqa: F401


def run(code):
    out = io.StringIO()
    try:
        with contextlib.redirect_stdout(out):
            exec(code, {"__name__": "__main__"})
    except Exception as e:  # keep going, the page shows the error
        out.write(f"ERROR: {type(e).__name__}: {e}\n")
    return out.getvalue().strip()


def main():
    jobs = json.load(open(sys.argv[1], encoding="utf8"))
    res, t0 = {}, time.time()
    for i, job in enumerate(jobs):
        res[job["key"]] = run(job["code"])
        if i % 20 == 0:
            print(f"{i + 1}/{len(jobs)}  {time.time() - t0:.0f}s", file=sys.stderr, flush=True)
    json.dump(res, open(sys.argv[2], "w", encoding="utf8"))


if __name__ == "__main__":
    main()
