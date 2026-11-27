#!/usr/bin/env python3
"""Compare a reversed WAV to per-channel time-reverse of a fixture. No network."""
import argparse, json, struct, sys, wave
from pathlib import Path

def read_wav(path):
    with wave.open(str(path), "rb") as w:
        ch, sw, sr, n, _, _ = w.getparams()
        raw = w.readframes(n)
    if sw != 2:
        raise SystemExit(f"expected 16-bit PCM, got sample width {sw}")
    fmt = "<" + "h" * ch
    step = ch * 2
    frames = [struct.unpack(fmt, raw[i:i+step]) for i in range(0, len(raw), step)]
    return {"channels": ch, "sample_rate": sr, "frames": frames}

def reverse(frames):
    return list(reversed(frames))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("original")
    ap.add_argument("candidate")
    ap.add_argument("--allow-gain", action="store_true", help="ignore constant gain/scale differences")
    args = ap.parse_args()
    a = read_wav(args.original)
    b = read_wav(args.candidate)
    exp = reverse(a["frames"])
    print(f"original: {a['sample_rate']} Hz, {a['channels']} ch, {len(a['frames'])} frames")
    print(f"candidate: {b['sample_rate']} Hz, {b['channels']} ch, {len(b['frames'])} frames")
    ok = True
    if b["sample_rate"] != a["sample_rate"]:
        print("FAIL sample_rate changed"); ok = False
    if b["channels"] != a["channels"]:
        print("FAIL channel count changed"); ok = False
    if len(b["frames"]) != len(exp):
        print("FAIL frame count changed"); ok = False
        print("result:", "PASS" if ok else "FAIL")
        sys.exit(0 if ok else 1)
    # compare
    diffs = 0
    max_abs = 0
    # optional scale: ratio from first non-zero expected sample
    scale = 1.0
    if args.allow_gain:
        for e, c in zip(exp, b["frames"]):
            for ev, cv in zip(e, c):
                if ev != 0 and cv != 0:
                    scale = cv / ev
                    break
            else:
                continue
            break
        print(f"allow-gain scale≈{scale:.6f}")
    for i, (e, c) in enumerate(zip(exp, b["frames"])):
        for ev, cv in zip(e, c):
            ev2 = ev * scale if args.allow_gain else ev
            d = abs(cv - ev2)
            max_abs = max(max_abs, d)
            if d > (2 if args.allow_gain else 0):
                diffs += 1
                if diffs <= 8:
                    print(f" mismatch at frame {i}: expected {e} got {c}")
    print(f"sample mismatches: {diffs}, max abs diff: {max_abs}")
    ok = ok and diffs == 0
    print("result:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)

if __name__ == "__main__":
    main()
