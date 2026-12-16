#!/bin/zsh
# Capture English HDM screenshots for the landing page from the iOS Simulator.
# Works on a COPY of the project (~/hdm-en-shots-work/src); never touches ~/Documents/HDM.
# Never deletes anything. Audio is muted while it runs and restored afterwards.
# At the end all simulators are shut down and Simulator.app is quit.
export PATH=/usr/bin:/bin:/usr/sbin:/sbin:/Applications/Xcode.app/Contents/Developer/usr/bin:$PATH
W=$HOME/hdm-en-shots-work
AXE=$W/axe
OUT=$W/out-en2
mkdir -p $W $OUT $W/demo
LOG=$W/run-en2.log
: > $LOG
log() { print -- "$@" | tee -a $LOG; }

# ---- sound: remember state, mute ----
PREV_MUTED=$(osascript -e 'output muted of (get volume settings)' 2>/dev/null)
log "previous output muted: $PREV_MUTED"
osascript -e 'set volume output muted true' 2>/dev/null
cleanup() {
  for d in 649C5026-CD6D-418B-87E0-C6D01B7B96B9 4E98ADA0-67B2-4D4B-B0D4-6DA9433CDAAF; do
    xcrun simctl terminate $d igaltsev.HDM 2>/dev/null
  done
  xcrun simctl shutdown all 2>/dev/null
  osascript -e 'quit app "Simulator"' 2>/dev/null
  if [[ "$PREV_MUTED" == "false" ]]; then osascript -e 'set volume output muted false' 2>/dev/null; fi
  log "cleanup done (simulators shut down, Simulator quit, mute restored to $PREV_MUTED)"
}
trap cleanup EXIT INT TERM

# ---- tools ----
if [[ ! -x $AXE ]]; then
  if [[ -f $W/axe-mac.tgz ]]; then
    tar xzf $W/axe-mac.tgz -C $W 2>/dev/null
  else
    curl -sL -o $W/axe-mac.tgz https://github.com/cameroncooke/AXe/releases/download/v2.3.0/AXe-macOS-v2.3.0-universal.tar.gz && tar xzf $W/axe-mac.tgz -C $W 2>/dev/null
  fi
fi
[[ -x $AXE ]] || AXE=$(find $W -maxdepth 3 -type f -name axe -perm -u+x | head -1)
log "axe: $AXE"; $AXE --version 2>&1 | tee -a $LOG
xattr -dr com.apple.quarantine $W 2>/dev/null

# ---- source copy + build ----
mkdir -p $W/src
rsync -a --exclude '.derivedData' --exclude 'build' $HOME/Documents/HDM/ $W/src/HDM/ 2>&1 | tail -2
APP=$W/DD/Build/Products/Debug-iphonesimulator/HDM.app
log "=== build simulator copy"
xcodebuild -project $W/src/HDM/HDM.xcodeproj -scheme HDM -configuration Debug \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath $W/DD CODE_SIGNING_ALLOWED=NO build > $W/sim-build-en.log 2>&1
log "BUILD_EXIT=$?"
grep -E '\*\* BUILD|error:' $W/sim-build-en.log | tail -10 | tee -a $LOG
[[ -d $APP ]] || { log "no simulator app"; exit 1; }

# ---- demo library with English titles (same audio as the Russian set) ----
/usr/bin/python3 - $W/demo <<'PY'
import json,sys
d=sys.argv[1]
src=json.load(open("/Users/ilya/HDM-release/demo-audio/library.json"))
names=[("Night City","Northern Lights"),("Warm Rain","Mira Vetrova"),("Lights on Water","Northern Lights"),("Midnight Drive","Neon Harbor"),("White Nights","Forest and Sea"),("Far Away","Mira Vetrova"),("Summer Static","Neon Harbor"),("Silence","Forest and Sea")]
for t,(ti,ar) in zip(src,names):
    t["title"]=ti; t["artist"]=ar
json.dump(src,open(d+"/library.json","w"),ensure_ascii=False)
PY
cp ~/HDM-release/demo-audio/*.m4a $W/demo/

# ---- devices ----
IPH=649C5026-CD6D-418B-87E0-C6D01B7B96B9
IPAD=4E98ADA0-67B2-4D4B-B0D4-6DA9433CDAAF
RT=$(xcrun simctl list runtimes | awk '/iOS 27\.2/{print $NF; exit}')
xcrun simctl list devices | grep -q $IPH || IPH=$(xcrun simctl create "HDM shots iPhone 17 Pro Max" com.apple.CoreSimulator.SimDeviceType.iPhone-17-Pro-Max "$RT")
xcrun simctl list devices | grep -q $IPAD || IPAD=$(xcrun simctl create "HDM shots iPad Pro 13" com.apple.CoreSimulator.SimDeviceType.iPad-Pro-13-inch-M5 "$RT")
log "IPH=$IPH IPAD=$IPAD"
xcrun simctl list devices | grep -i booted | tee -a $LOG

cat > $W/drive-en.py <<'PY'
import json, subprocess, sys, time, os
AXE = sys.argv[3]
OUT = os.path.expanduser("~/hdm-en-shots-work/out-en2")
DEV = sys.argv[1]; P = sys.argv[2]
def sh(args):
    r = subprocess.run(args, capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr).strip()
def log(*a): print(P, *a, flush=True)
def ui():
    _, out = sh([AXE, "describe-ui", "--udid", DEV])
    try: tree = json.loads(out)
    except Exception: log("ui parse fail", out[:300]); return []
    els = []
    def walk(n):
        if isinstance(n, list):
            for c in n: walk(c)
            return
        if not isinstance(n, dict): return
        els.append(n)
        for k in ("children", "AXChildren"):
            if k in n: walk(n[k])
    walk(tree)
    return els
def label(e): return str(e.get("AXLabel") or e.get("label") or "")
def etype(e): return str(e.get("type") or e.get("role") or "")
def frame(e):
    f = e.get("frame") or {}
    if isinstance(f, dict):
        return f.get("x", 0), f.get("y", 0), f.get("width", 0), f.get("height", 0)
    return 0, 0, 0, 0
SCR = [0, 0]
def summary(tag):
    els = ui()
    rows = []
    for e in els:
        l = label(e)
        x, y, w, h = frame(e)
        if etype(e) == "Application": SCR[0], SCR[1] = w, h
        if l or etype(e) in ("Button",):
            rows.append(f"{etype(e)}|{l[:70]}|{round(x)},{round(y)},{round(w)},{round(h)}")
    open(f"{OUT}/ui-{P}-{tag}.txt", "w").write("\n".join(rows))
    return els
def tap_xy(x, y):
    rc, out = sh([AXE, "tap", "-x", str(round(x)), "-y", str(round(y)), "--udid", DEV]); log("tap xy", round(x), round(y), rc, out[:80])
    return rc == 0
def tap_label(cands, contains=False, pick=None, typ=None):
    els = ui()
    for c in cands:
        m = [e for e in els if (c in label(e) if contains else label(e) == c) and frame(e)[2] > 0]
        if typ: m = [e for e in m if etype(e) == typ] or m
        if pick: m = [e for e in m if pick(e)]
        if m:
            # prefer a Button if present
            b = [e for e in m if etype(e) == "Button"]
            e = (b or m)[0]; x, y, w, h = frame(e)
            log("tap", repr(c), etype(e))
            return tap_xy(x + w / 2, y + h / 2)
    log("tap MISS", cands)
    return False
def shot(name):
    sh(["xcrun", "simctl", "io", DEV, "screenshot", "--type=png", f"{OUT}/{name}.png"])
    log("shot", name)
def pause_audio():
    # pause playback right away so nothing keeps playing
    tap_label(["Pause"])
    time.sleep(0.8)
def launch():
    sh(["xcrun", "simctl", "terminate", DEV, "igaltsev.HDM"])
    time.sleep(1)
    sh(["xcrun", "simctl", "launch", DEV, "igaltsev.HDM", "-AppleLanguages", "(en)", "-AppleLocale", "en_US"])
    time.sleep(7)
DENY = ["Don’t Allow", "Don't Allow", "Не разрешать"]
def alert_present():
    labs = [label(e) for e in ui()]
    return any(c in labs for c in DENY)
def dismiss_alerts(wait=0.0):
    # the notification prompt can appear a few seconds after launch or after playback starts
    deadline = time.time() + wait
    while True:
        if alert_present():
            for c in DENY:
                if tap_label([c]): break
            time.sleep(1.5)
            continue
        if time.time() >= deadline: break
        time.sleep(0.7)
def settle(tag, wait=0.0):
    dismiss_alerts(wait)
    summary(tag)
    if alert_present():
        dismiss_alerts()
        summary(tag + "-again")
def close_player():
    if tap_label(["Go Down", "Close", "Dismiss", "Collapse", "Minimize"]):
        time.sleep(1.8); return
    H = SCR[1] or 900; Wd = SCR[0] or 400
    sh([AXE, "swipe", "--start-x", str(Wd/2), "--start-y", "60", "--end-x", str(Wd/2), "--end-y", str(H*0.8), "--udid", DEV])
    time.sleep(1.8)

launch()
time.sleep(2)
settle("a-launch", 4)
# play a track (same as Russian home shot: a track playing in the mini player)
if not tap_label(["Night City, Northern Lights, 3:32"]):
    tap_label(["Night City, Northern Lights"], contains=True, pick=lambda e: frame(e)[1] > (SCR[1] or 900) * 0.38)
time.sleep(2.5)
settle("b-home", 8)
shot(f"{P}-iphone-home" if P == "IPH" else f"{P}-ipad-home")
# open full player from the mini player
els = ui()
H = SCR[1] or 900
pp = [e for e in els if label(e) in ("Pause", "Play")]
log("pause/play els", [(label(e), etype(e), frame(e)) for e in pp])
mini_titles = [e for e in els if label(e) == "Night City" and frame(e)[1] > H * 0.75]
if mini_titles:
    e = mini_titles[-1]; x, y, w, h = frame(e)
    tap_xy(x + w / 2, y + h / 2)
elif pp:
    e = sorted(pp, key=lambda e: frame(e)[0])[0]; x, y, w, h = frame(e)
    tap_xy(x + w + 60, y + h / 2)
time.sleep(2.5)
settle("c-player", 1)
shot(f"{P}-iphone-player" if P == "IPH" else f"{P}-ipad-player")
pause_audio()
close_player()
settle("d-after-close", 1)
if P == "IPH":
    tap_label(["Library"], typ="Button")
    time.sleep(2)
    settle("e-library", 1)
    shot("IPH-iphone-library")
tap_label(["Account"])
time.sleep(2)
settle("f-account", 3)
shot(f"{P}-iphone-account" if P == "IPH" else f"{P}-ipad-account")
if P == "IPH":
    if not tap_label(["Close", "Done"]):
        H = SCR[1] or 900; Wd = SCR[0] or 400
        sh([AXE, "swipe", "--start-x", str(Wd/2), "--start-y", str(H*0.12), "--end-x", str(Wd/2), "--end-y", str(H*0.9), "--udid", DEV])
    time.sleep(1.5)
    tap_label(["Search"], typ="Button")
    time.sleep(2)
    settle("g-search", 1)
    shot("IPH-iphone-search")
pause_audio()
sh(["xcrun", "simctl", "terminate", DEV, "igaltsev.HDM"])
PY
$AXE swipe --help > $W/swipe-help.txt 2>&1

prep() {
  local DEV=$1
  xcrun simctl boot $DEV 2>&1 | tail -1
  xcrun simctl bootstatus $DEV -b >/dev/null 2>&1
  # English system language so system alerts are English
  xcrun simctl spawn $DEV defaults write "Apple Global Domain" AppleLanguages -array en-US en
  xcrun simctl spawn $DEV defaults write "Apple Global Domain" AppleLocale en_US
  xcrun simctl shutdown $DEV 2>/dev/null
  xcrun simctl boot $DEV 2>&1 | tail -1
  xcrun simctl bootstatus $DEV -b >/dev/null 2>&1
  xcrun simctl ui $DEV appearance dark 2>&1 | tail -1
  xcrun simctl status_bar $DEV override --time 9:41 --dataNetwork wifi --wifiBars 3 --cellularBars 4 --batteryState charged --batteryLevel 100
  log "langs: $(xcrun simctl spawn $DEV defaults read 'Apple Global Domain' AppleLanguages | tr '\n' ' ')"
  xcrun simctl install $DEV $APP
  xcrun simctl spawn $DEV defaults write igaltsev.HDM hdm.onboardingCompleted -bool YES
  local C=$(xcrun simctl get_app_container $DEV igaltsev.HDM data)
  mkdir -p $C/Documents/Music
  cp $W/demo/*.m4a $C/Documents/Music/
  cp $W/demo/library.json $C/Documents/library.json
  log "container $C"
}

prep $IPH
/usr/bin/python3 $W/drive-en.py $IPH IPH $AXE 2>&1 | tee -a $LOG
xcrun simctl shutdown $IPH 2>/dev/null
prep $IPAD
/usr/bin/python3 $W/drive-en.py $IPAD IPAD $AXE 2>&1 | tee -a $LOG
xcrun simctl shutdown $IPAD 2>/dev/null

for f in $OUT/*.png; do echo "$f $(sips -g pixelWidth -g pixelHeight $f | awk '/pixel/{printf $2" "}')" | tee -a $LOG; done
cd $W && COPYFILE_DISABLE=1 tar czf $W/out-en2.tgz out-en2 run-en2.log swipe-help.txt && ls -la $W/out-en2.tgz
