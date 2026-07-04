# -*- coding: utf-8 -*-
"""
방산 공급망 리스크 조기경보 — 합성 데이터 + 6축 스코어링 엔진 (MVP)
D4D 해커톤 트랙 1. 실데이터 연동 전 파이프라인 시연용.

판단 척도는 회장님 거버넌스 리스크 리포트의 네 영역 결함 매트릭스를 따른다.
  책임 구조 · 인권·안전 · 규범 준수 · 자원·전략 (네 영역)
여기에 방산 두 축을 더해 여섯 축으로 진단한다.
  사이버 보안 (D4D 자격증명·침해 신호) · 조직문화 (정서 약신호)
축마다 심각도를 정상·절차 미비·구조 결함·직접 침해로 매기고,
종합 위험을 조기경보 네 단계 관찰·주의·경고·긴급으로 표시한다.

파이프라인: 협력사 매핑 → 축별 신호 상관 → 심각도·종합 위험 산정 → 조기경보 → data.json
"""
import json, random, datetime, os
random.seed(42)

TODAY = datetime.date(2026, 6, 26)
OUT = os.path.join(os.path.dirname(__file__), "data.json")

# --- 지표 레지스트리 연결 (INDICATORS.md의 기계용 짝) ---
IND_PATH = os.path.join(os.path.dirname(__file__), "indicators.json")
with open(IND_PATH, encoding="utf-8") as f:
    REGISTRY = json.load(f)

# --- 협력사 마스터 (가상 방산 공급망. 실명 아님) ---
suppliers = [
    ("한빛정밀공업", "hanbit-precision.co.kr", 1, "유도무기 구동부", 0.95),
    ("대양항공소재", "daeyang-aero.co.kr", 1, "항공기 복합소재", 0.92),
    ("천마시스템즈", "cheonma-sys.co.kr", 1, "레이더 신호처리", 0.98),
    ("무영광학", "muyoung-optics.co.kr", 2, "조준경 광학계", 0.80),
    ("정평메탈", "jeongpyeong-metal.co.kr", 2, "포신 특수강", 0.85),
    ("세한전자", "sehan-elec.co.kr", 2, "전원 모듈", 0.70),
    ("아진기계", "ajin-machine.co.kr", 2, "구동 기어박스", 0.75),
    ("코리아디펜스텍", "koreadefensetech.co.kr", 1, "지휘통제 SW", 0.99),
    ("남광정공", "namgwang-eng.co.kr", 2, "유압 액추에이터", 0.78),
    ("동방화공", "dongbang-chem.co.kr", 2, "추진제 화약", 0.90),
    ("우진세라믹", "woojin-ceramic.co.kr", 2, "장갑 세라믹", 0.82),
    ("한서항전", "hanseo-avionics.co.kr", 1, "항전 컴퓨터", 0.96),
    ("대성정밀단조", "daesung-forging.co.kr", 2, "탄체 단조", 0.72),
    ("빛나전선", "bitna-cable.co.kr", 2, "내열 배선", 0.60),
    ("금강방산소재", "keumkang-mat.co.kr", 2, "티타늄 합금", 0.83),
    ("태창엔지니어링", "taechang-eng.co.kr", 2, "냉각 시스템", 0.68),
    ("현우전자통신", "hyunwoo-comm.co.kr", 1, "군용 통신모듈", 0.94),
    ("삼정계측", "samjung-inst.co.kr", 2, "계측 센서", 0.71),
    ("동아정밀광학", "donga-optic.co.kr", 2, "적외선 렌즈", 0.86),
    ("케이엠디펜스", "kmdefense.co.kr", 1, "무인기 항법", 0.97),
]

STEALERS = ["RedLine", "Lumma", "Raccoon", "Vidar", "StealC"]
SOURCES = ["다크웹 마켓", "텔레그램 유출채널", "컴볼리스트 덤프", "지하 포럼"]
ROLES = [("임원/경영진", 1.0), ("시스템 관리자", 0.95), ("엔지니어", 0.7), ("일반 직원", 0.45)]
CRED_TYPES = [("평문 비밀번호", 1.0), ("해시(크랙됨)", 0.8), ("해시(미크랙)", 0.4)]

def days_ago_date(dmin, dmax):
    return (TODAY - datetime.timedelta(days=random.randint(dmin, dmax))).isoformat()

def recency_weight(iso):
    d = (TODAY - datetime.date.fromisoformat(iso)).days
    if d <= 14: return 1.0
    if d <= 45: return 0.75
    if d <= 120: return 0.5
    if d <= 365: return 0.3
    return 0.15

def clamp(v, lo, hi):
    return max(lo, min(hi, v))

# ======================================================================
# 1) 사이버 보안 축 — 실제 신호(유출 자격증명·감염 단말)에서 산출
# ======================================================================
records = []
for name, domain, tier, part, sens in suppliers:
    profile = random.random()                     # 업체별 노출 규모 프로파일
    n_cred = int(profile * random.randint(0, 45))
    n_dev = int(profile * random.randint(0, 6))
    creds, devices = [], []
    for _ in range(n_cred):
        role, rw = random.choice(ROLES)
        ctype, cw = random.choice(CRED_TYPES)
        dt = days_ago_date(2, 900)
        creds.append({"account": f"user{random.randint(100,999)}@{domain}", "role": role,
                      "role_w": rw, "cred_type": ctype, "cred_w": cw,
                      "source": random.choice(SOURCES), "leaked": dt, "rec_w": recency_weight(dt),
                      "reappear": random.random() < 0.25})
    for _ in range(n_dev):
        dt = days_ago_date(1, 300)
        active = random.random() < (0.35 + 0.4 * profile)
        devices.append({"host": f"WKS-{random.randint(10,99)}-{domain.split('.')[0].upper()}",
                        "stealer": random.choice(STEALERS), "infected": dt, "rec_w": recency_weight(dt),
                        "active_c2": active})
    records.append({"name": name, "domain": domain, "tier": tier, "part": part,
                    "sensitivity": sens, "creds": creds, "devices": devices, "profile": profile})

def cyber_raw(rec):
    cred_score = sum(c["rec_w"] * c["role_w"] * c["cred_w"] * (1.3 if c["reappear"] else 1.0)
                     for c in rec["creds"])
    dev_score = sum(d["rec_w"] * (3.0 if d["active_c2"] else 1.0) for d in rec["devices"])
    active = any(d["active_c2"] for d in rec["devices"])
    raw = (cred_score * 1.0 + dev_score * 6.0) * (0.6 + rec["sensitivity"])
    if active: raw *= 1.4
    return raw, active, round(cred_score, 1), round(dev_score, 1)

for r in records:
    raw, active, cs, ds = cyber_raw(r)
    r["_cy_raw"] = raw; r["active"] = active; r["cred_score"] = cs; r["dev_score"] = ds

mx = max((r["_cy_raw"] for r in records), default=1) or 1
for r in records:
    v = min(100, (r["_cy_raw"] / mx) ** 0.5 * 100)   # 상위 쏠림 완화
    if r["active"]:
        v = max(v, 62)                                # 활성 침해는 최소 '경고'
    r["cyber"] = round(v)

def cyber_signal(r):
    if r["active"]:
        return "관리자 크리덴셜 유출, C2 통신 활성"
    if any(c["reappear"] and c["role_w"] >= 0.95 for c in r["creds"]):
        return "임원 계정 재출현 유출"
    n = len(r["creds"])
    if n >= 8:
        return f"직원 계정 {n}건 노출"
    if n >= 1:
        return f"경미한 계정 노출 {n}건"
    return "노출 신호 낮음"

# ======================================================================
# 2) 나머지 다섯 축 — 합성 신호(실데이터 연동 시 R-MIS·OSINT·검증으로 대체)
#    각 축: 신호원(출처) + 심각도 구간별 신호 근거
# ======================================================================
# 축 정본 — 지표 레지스트리에서 끌어온다 (지표체계와 엔진을 한 곳에서 묶음)
AXES = REGISTRY["axes"]
AXIS_SOURCE = {ax: REGISTRY["axis_meta"][ax]["primary_source"] for ax in AXES}
AXIS_INDICATORS = {ax: [i["id"] for i in REGISTRY["indicators"] if i["axis"] == ax] for ax in AXES}

# 축별 신호 근거 — (높음 60↑, 중간 30~60, 낮음 30↓)
SIGNAL_BANK = {
    "책임 구조": ("R-MIS 6등급, 소유구조 불투명", "R-MIS 5등급 진입, 실적 급변", "R-MIS 3등급 관찰"),
    "인권·안전": ("고위험국 재하청 정황, 안전보건 지표 하락", "이주 노동 비율 높음, MIPEX 저점", "노동 지표 안정권"),
    "규범 준수": ("KYB 통제구조 미확인, 수출통제 저촉 정황", "실사 서류 일부 누락", "규정 준수 확인"),
    "자원·전략": ("희소금속 단일 공급 의존, 원산지 미상", "분쟁광물 실사 부재", "공급원 다변화 확인"),
    "조직문화": ("이직률 급등, 냉소 신호 상승", "직원 평판 하락, 이직 신호", "조직 신호 안정권"),
}

def severity(score):
    """축 심각도 — 회장님 리포트 4단계."""
    if score >= 75: return "직접 침해"
    if score >= 50: return "구조 결함"
    if score >= 25: return "절차 미비"
    return "정상"

def signal_for(axis, score, rec):
    if axis == "사이버 보안":
        return cyber_signal(rec)
    hi, mid, lo = SIGNAL_BANK[axis]
    return hi if score >= 60 else mid if score >= 30 else lo

for r in records:
    # 협력사 성향(base)에 사이버 신호를 절반 반영해 축 사이 상관을 준다
    base = 0.5 * (r["cyber"] / 100) + 0.5 * r["profile"]
    axes = []
    for ax in AXES:
        if ax == "사이버 보안":
            sc = r["cyber"]
        else:
            sc = round(clamp(base * 70 + random.uniform(-20, 40), 3, 98))
        axes.append({"axis": ax, "score": sc, "severity": severity(sc),
                     "source": AXIS_SOURCE[ax], "signal": signal_for(ax, sc, r),
                     "indicators": AXIS_INDICATORS[ax]})
    r["axes"] = axes

# ======================================================================
# 3) 종합 위험 + 조기경보 네 단계
# ======================================================================
def alert_stage(risk):
    """조기경보 — 관찰·주의·경고·긴급."""
    if risk >= 80: return "긴급"
    if risk >= 60: return "경고"
    if risk >= 40: return "주의"
    return "관찰"

# 축 가중치 — 책임 구조와 사이버 보안을 핵심으로 둔다
AXIS_W = {"책임 구조": 1.3, "인권·안전": 1.0, "규범 준수": 1.1,
          "자원·전략": 1.0, "사이버 보안": 1.3, "조직문화": 0.9}

ACTION_BANK = {
    "책임 구조": "소유·통제 구조를 KYB로 재확인하고 계약 주체를 검증합니다.",
    "인권·안전": "안전보건 현장을 점검하고 재하청 경로를 추적합니다.",
    "규범 준수": "수출통제 저촉 여부를 확인하고 실사 서류 보완을 요청합니다.",
    "자원·전략": "공급원 다변화 계획을 요청하고 원산지를 재확인합니다.",
    "조직문화": "조직문화를 진단하고 분기별로 재평가합니다.",
}

for r in records:
    sc = {a["axis"]: a["score"] for a in r["axes"]}
    wmean = sum(sc[a] * AXIS_W[a] for a in AXES) / sum(AXIS_W.values())
    peak = max(sc.values())
    risk = round(0.45 * wmean + 0.55 * peak, 1)
    if r["active"]:
        risk = max(risk, 62)                          # 활성 침해는 최소 '경고'
    r["risk"] = risk
    r["alert"] = alert_stage(risk)

    # 조치 권고 — 심각도 높은 축을 근거로 자동 생성 (능동·절차어)
    acts = []
    if r["active"]:
        acts.append("활성 침해 정황이 있습니다. 감염 단말을 격리하고 C2 통신을 차단합니다.")
    if any(c["rec_w"] >= 0.75 and c["role_w"] >= 0.95 for c in r["creds"]):
        acts.append("최근 유출된 관리자·임원 계정을 전수 재설정하고 다중 인증을 적용합니다.")
    for a in r["axes"]:
        if a["axis"] != "사이버 보안" and a["score"] >= 60:
            acts.append(ACTION_BANK[a["axis"]])
    if not acts:
        acts.append("임박 신호가 낮습니다. 정기 모니터링을 유지합니다.")
    r["actions"] = acts[:4]

records.sort(key=lambda x: x["risk"], reverse=True)

# 출력 정리 — 내부 계산 필드 제거
for r in records:
    for k in ("_cy_raw", "profile", "creds", "devices"):
        r.pop(k, None)

STAGES = ["긴급", "경고", "주의", "관찰"]
summary = {
    "generated": TODAY.isoformat(),
    "registry_version": REGISTRY["version"],
    "n_suppliers": len(records),
    "n_active": sum(1 for r in records if r["active"]),
    "n_indicators": len(REGISTRY["indicators"]),
    "alert_counts": {s: sum(1 for r in records if r["alert"] == s) for s in STAGES},
    "axes": AXES,
}
with open(OUT, "w", encoding="utf-8") as f:
    json.dump({"summary": summary, "suppliers": records}, f, ensure_ascii=False, indent=1)

print("생성 완료:", OUT)
print(summary)
print("상위 5:", [(r["name"], r["risk"], r["alert"], "활성" if r["active"] else "") for r in records[:5]])
