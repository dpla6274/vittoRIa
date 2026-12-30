"""티스토리 카테고리의 사진을 받아 신문 사진처럼 인쇄해서 news/gallery 에 넣는다.
깃허브가 하루에 한 번 알아서 돌린다 (.github/workflows/gallery.yml). 글이 그대로면 아무것도 바꾸지 않는다."""
import hashlib, html, json, math, os, re, sys, urllib.request
import cv2, numpy as np

CATEGORY = "https://dpla-g6274.tistory.com/category/VITTORIO"   # 가져올 카테고리
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "news", "gallery")

W, S = 780, 2          # 신문 왼쪽 칸 너비, 선명도 배율
INK = (36, 38, 43)     # 잉크색 (BGR)


def get(u):
    r = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (gallery sync)"})
    with urllib.request.urlopen(r, timeout=60) as f:
        return f.read()


def posts():
    base, out, seen = CATEGORY.split("/category/")[0], [], set()
    for page in range(1, 60):
        h = get(f"{CATEGORY}?page={page}").decode("utf-8", "replace")
        found = re.findall(r'<a class="photo" href="/(\d+)"><img src="([^"]+)" alt="([^"]*)"', h)
        new = [f for f in found if f[0] not in seen]
        if not new:
            break
        for i, u, t in new:
            seen.add(i)
            out.append(dict(id=i, src=html.unescape(u), t=html.unescape(t), href=f"{base}/{i}"))
    return out


# ---- 블로그 스킨과 같은 콜라주 배치
def comps(r):
    if len(r) == 1:
        return [dict(r=r[0])]
    o = []
    for c in range(1, len(r)):
        for a in comps(r[:c]):
            for b in comps(r[c:]):
                o += [dict(a=a, b=b, x=1, r=a["r"] + b["r"]), dict(a=a, b=b, x=0, r=1 / (1 / a["r"] + 1 / b["r"]))]
    return o


def rects(t, x, y, w, h, o):
    if "a" not in t:
        o.append((x, y, w, h))
    elif t["x"]:
        f = w * t["a"]["r"] / t["r"]
        rects(t["a"], x, y, f, h, o); rects(t["b"], x + f, y, w - f, h, o)
    else:
        f = h * t["r"] / t["a"]["r"]
        rects(t["a"], x, y, w, f, o); rects(t["b"], x, y + f, w, h - f, o)


def layout(r, T):
    best = (1e9,)
    for t in comps(r):
        h, b = W / t["r"], []
        rects(t, 0, 0, W, h, b)
        ar = [q[2] * q[3] for q in b]
        sc = abs(math.log(h / T)) + .18 * abs(math.log(max(ar) / min(ar) / 2.7)) + max(0, 1 - min(min(q[2:]) for q in b) / min(120, W * .2)) * 2
        if sc < best[0]:
            best = (sc, h, b)
    return best[1:]


# ---- 신문 사진
def noise(h, w, s, seed):
    k = max(1, int(s / 2.5))
    r = np.random.RandomState(seed).randn(h // k + 3, w // k + 3).astype("f4")
    r = cv2.resize(cv2.GaussianBlur(r, (0, 0), s / k)[1:-1, 1:-1], (w, h), interpolation=cv2.INTER_CUBIC)
    return r / r.std()


def plate(im, W_, H_):
    ih, iw = im.shape[:2]
    k = max(W_ / iw, H_ / ih)
    s = cv2.resize(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
    s = cv2.copyMakeBorder(s, 0, max(0, H_ - s.shape[0]), 0, max(0, W_ - s.shape[1]), cv2.BORDER_REPLICATE)
    y, x = (s.shape[0] - H_) // 2, (s.shape[1] - W_) // 2
    s = s[y:y + H_, x:x + W_].astype("f4") / 255
    lo, hi = np.percentile(s, .8), np.percentile(s, 99.4)
    s = np.clip((s - lo) / (hi - lo + 1e-4), 0, 1) ** .82
    s = np.clip(s + .10 * (s - cv2.GaussianBlur(s, (0, 0), 60)) + .9 * (s - cv2.GaussianBlur(s, (0, 0), 1.7)), 0, 1)
    s = .02 + .93 * s
    yy, xx = np.mgrid[0:H_, 0:W_].astype("f4")
    q = 2 * np.pi / 6.2 * .70711
    d = .5 + .25 * (np.cos((xx + yy) * q) + np.cos((xx - yy) * q))
    i = np.clip(.40 * np.clip(((1 - s) - d) / .36 + .5, 0, 1) + .60 * (1 - s), 0, 1)
    return i + (np.maximum(i, .96) - i) * np.clip((.13 - s) / .06, 0, 1)


def press(F):
    h, w = F.shape
    n1, n2, n4, n5, tooth = (noise(h, w, s, 20 + i) for i, s in enumerate((1.0, 2.4, 45, 210, 1.6)))
    b = cv2.GaussianBlur(F, (0, 0), .55)
    k = np.clip(b + b * (1 - b) * (.16 * n1 + .12 * n2 - .12 * tooth), 0, 1)
    c = np.clip((cv2.GaussianBlur(F, (0, 0), 4) - .85) / .12, 0, 1)
    d = .93 - .018 * n4 - .015 * n5 - c * np.clip(.02 + .03 * n2 + .02 * n1 - .03 * tooth, 0, .25)
    d -= .35 * c * np.clip((n2 * .8 + n1 * .6 - 2.6) / .4, 0, 1)
    return np.clip(k * d, 0, 1)


def main():
    P = posts()
    if len(P) < 1:
        sys.exit("사진을 하나도 못 찾았어요. 블로그 주소나 스킨이 바뀌었는지 확인해 주세요. (기존 갤러리는 그대로 둡니다)")
    js = os.path.join(OUT, "gallery.js")
    sig = json.dumps([[p["id"], p["t"], p["src"].split("?")[0]] for p in P], ensure_ascii=False)
    if os.path.exists(js) and sig in open(js, encoding="utf-8").read() and "--force" not in sys.argv:
        print("새 글 없음", len(P)); return
    keep = []
    for p in P:
        try:
            im = cv2.imdecode(np.frombuffer(get(p["src"]), "u1"), cv2.IMREAD_COLOR)
        except Exception as e:
            sys.exit(f"{p['id']}번 글 사진을 못 받았어요: {e}. (기존 갤러리는 그대로 둡니다)")
        if im is not None:
            keep.append((p, im))
    os.makedirs(OUT, exist_ok=True)
    groups, k, gap = [], 0, 4
    while k < len(keep):
        im0 = keep[k][1]
        n = 5 if im0.shape[1] > im0.shape[0] else 4
        if len(keep) - k - n == 1:
            n += 1                      # 마지막에 한 장만 남지 않게
        G = keep[k:k + n]
        h, B = layout([a.shape[1] / a.shape[0] for _, a in G], W / 2.25)
        F = np.zeros((round(h * S), W * S), "f4")
        hot = []
        for (p, a), (x, y, w, hh) in zip(G, B):
            x0 = x + (gap / 2 if x > 1 else 0); x1 = x + w - (gap / 2 if x + w < W - 1 else 0)
            X0, X1, Y0, Y1 = round(x0 * S), round(x1 * S), round((y + (gap if y > 1 else 0)) * S), min(round((y + hh) * S), F.shape[0])
            F[Y0:Y1, X0:X1] = plate(a, X1 - X0, Y1 - Y0)
            hot.append([p["href"], p["t"], round(x / W * 100, 3), round(y / h * 100, 3), round(w / W * 100, 3), round(hh / h * 100, 3)])
        K = (press(F) * 255).round().astype("u1")
        name = f"{len(groups) + 1:02d}.webp"
        paper = np.array((205, 224, 233), "f4"); a = K[..., None] / 255.
        cv2.imwrite(os.path.join(OUT, name), (paper * (1 - a) + np.array(INK, "f4") * a).round().astype("u1"), [cv2.IMWRITE_WEBP_QUALITY, 72])
        groups.append(dict(src=name, r=round(W / h, 5), a=hot))
        k += n
    for f in os.listdir(OUT):
        if f.endswith(".webp") and int(f.split(".")[0]) > len(groups):
            os.remove(os.path.join(OUT, f))
    v = hashlib.md5(sig.encode()).hexdigest()[:8]
    with open(js, "w", encoding="utf-8") as f:
        f.write("/* 자동으로 만들어지는 파일이에요. 직접 고치지 않아도 됩니다. */\nconst GALLERY=" + json.dumps(dict(v=v, groups=groups), ensure_ascii=False) + ";\n/*" + sig.replace("*/", "* /") + "*/\n")
    print("사진", len(keep), "장, 묶음", len(groups), "개")


main()
