# -*- coding: utf-8 -*-
"""文雪求职小窝 · 站点生成器
从 Obsidian 知识库自动生成静态网站到 docs/（GitHub Pages 发布目录）。
运行：python build_site.py
"""
import os, re, json, shutil, datetime, sys, zipfile
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass
try:
    import markdown
except ImportError:
    markdown = None

BASE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(BASE, "site_assets")

# 知识库根目录：本地默认 D:/Obsidian/Weh-Brain，GitHub Actions 通过环境变量覆盖
BRAIN_ROOT = os.environ.get("WEH_BRAIN_ROOT", "D:/Obsidian/Weh-Brain").replace("\\", "/")
OUT = os.path.join(BASE, "docs")
FILES_DIR = os.path.join(OUT, "files")

# 知识库根目录：Weh-Brain 里的 SCM-Career 项目
KB_ROOT = os.path.join(BRAIN_ROOT, "01-Projects", "SCM-Career")

try:
    _md = markdown.Markdown(extensions=["tables", "fenced_code", "sane_lists"]) if markdown else None
except Exception:
    _md = None

def md_to_html(text):
    if _md is None:
        return text
    _md.reset()
    html = _md.convert(text)
    html = re.sub(r"\[\[([^\]|]+)(\|[^\]]+)?\]\]", r"\1", html)
    return html

def strip_fm(text):
    m = re.match(r"^---\s*\n.*?\n---\s*\n?", text, re.DOTALL)
    return text[m.end():] if m else text

def parse_fm(text):
    # 去掉 UTF-8 BOM
    if text.startswith("\ufeff"):
        text = text[1:]
    m = re.match(r"^---\s*\n(.*?)\n---", text, re.DOTALL)
    fm = {}
    if m:
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                fm[k.strip()] = v.strip().strip('"').strip("'")
    return fm

def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()

# ---------- 文件复制（中文名 → 安全英文名） ----------
_file_counter = 0
_file_map = {}
def copy_file(src, prefix="f"):
    global _file_counter
    if src in _file_map:
        return _file_map[src]
    _file_counter += 1
    ext = os.path.splitext(src)[1].lower()
    base = os.path.basename(src)
    dst = os.path.join(FILES_DIR, f"{prefix}{_file_counter}_{base}")
    shutil.copy2(src, dst)
    url = "files/" + os.path.basename(dst)
    _file_map[src] = url
    return url

# ---------- 生成 PDF（reportlab + 微软雅黑） ----------
try:
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.units import mm
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    _reportlab_ok = True
except ImportError:
    _reportlab_ok = False
    A4 = None
    mm = None

_font_ok = None
def _reg_font():
    global _font_ok
    if _font_ok is not None:
        return _font_ok
    for cand in [("MSYH", "C:/Windows/Fonts/msyh.ttc", 0), ("MSYH", "C:/Windows/Fonts/simhei.ttf", None)]:
        try:
            if cand[2] is None:
                pdfmetrics.registerFont(TTFont(cand[0], cand[1]))
            else:
                pdfmetrics.registerFont(TTFont(cand[0], cand[1], subfontIndex=cand[2]))
            _font_ok = True
            return True
        except Exception:
            continue
    _font_ok = False
    return False

def _esc_pdf(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

def md_to_pdf(md_text, out_path, title=""):
    if not _reg_font():
        return False
    doc = SimpleDocTemplate(out_path, pagesize=A4, leftMargin=18*mm, rightMargin=18*mm,
                            topMargin=16*mm, bottomMargin=16*mm)
    st = {
        "h1": ParagraphStyle("h1", fontName="MSYH", fontSize=16, leading=23, spaceAfter=10),
        "h2": ParagraphStyle("h2", fontName="MSYH", fontSize=13, leading=19, spaceBefore=8, spaceAfter=4, textColor="#334155"),
        "body": ParagraphStyle("body", fontName="MSYH", fontSize=10.5, leading=16, spaceAfter=4),
        "quote": ParagraphStyle("quote", fontName="MSYH", fontSize=10, leading=15, leftIndent=12, textColor="#64748b"),
        "cell": ParagraphStyle("cell", fontName="MSYH", fontSize=9, leading=13),
    }
    flow = []
    if title:
        flow.append(Paragraph(_esc_pdf(title), st["h1"]))
    lines = md_text.splitlines()
    i = 0
    while i < len(lines):
        line = lines[i].rstrip()
        if not line.strip():
            flow.append(Spacer(1, 4)); i += 1; continue
        if line.startswith("|"):
            rows, j = [], i
            while j < len(lines) and lines[j].strip().startswith("|"):
                cells = [c.strip() for c in lines[j].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-{2,}:?", c) for c in cells):
                    rows.append([Paragraph(_esc_pdf(c), st["cell"]) for c in cells])
                j += 1
            if rows:
                ncol = max(len(r) for r in rows)
                avail_w = A4[0] - 36*mm
                colw = [avail_w / ncol] * ncol
                rows = [r + [Paragraph("", st["cell"])] * (ncol - len(r)) for r in rows]
                t = Table(rows, colWidths=colw)
                t.setStyle(TableStyle([
                    ("GRID", (0,0), (-1,-1), 0.4, "#e2e8f0"),
                    ("BACKGROUND", (0,0), (-1,0), "#fdf2f8"),
                    ("VALIGN", (0,0), (-1,-1), "TOP"),
                    ("TOPPADDING", (0,0), (-1,-1), 3),
                    ("BOTTOMPADDING", (0,0), (-1,-1), 3),
                    ("LEFTPADDING", (0,0), (-1,-1), 5),
                    ("RIGHTPADDING", (0,0), (-1,-1), 5),
                ]))
                flow.append(t); flow.append(Spacer(1, 6))
            i = j; continue
        if line.startswith("# "):
            flow.append(Paragraph(_esc_pdf(line[2:]), st["h1"]))
        elif line.startswith("## "):
            flow.append(Paragraph(_esc_pdf(line[3:]), st["h2"]))
        elif line.startswith("### "):
            flow.append(Paragraph(_esc_pdf(line[4:]), st["h2"]))
        elif line.startswith("> "):
            flow.append(Paragraph(_esc_pdf(line[2:]), st["quote"]))
        elif line.startswith("- ") or line.startswith("* "):
            flow.append(Paragraph("• " + _esc_pdf(line[2:]), st["body"]))
        elif re.match(r"^\d+\.\s", line):
            flow.append(Paragraph(_esc_pdf(line), st["body"]))
        elif line.strip() in ("---", "***", "___"):
            flow.append(HRFlowable(width="100%", thickness=0.7, color="#f1c7d8", spaceBefore=4, spaceAfter=4))
        else:
            flow.append(Paragraph(_esc_pdf(line), st["body"]))
        i += 1
    try:
        doc.build(flow)
    except Exception as e:
        print("  [warn] PDF 生成失败已跳过:", os.path.basename(out_path), e)
        return False
    return True

_pdf_cache = {}
def gen_pdf_from_md(md_path, title):
    if md_path in _pdf_cache:
        return _pdf_cache[md_path]
    text = strip_fm(read(md_path))
    base = re.sub(r"[^A-Za-z0-9\u4e00-\u9fff]+", "_", os.path.splitext(os.path.basename(md_path))[0]).strip("_")[:36]
    out = os.path.join(FILES_DIR, f"g_{base}.pdf")
    ok = md_to_pdf(text, out, title=title)
    url = "files/" + os.path.basename(out) if ok else None
    _pdf_cache[md_path] = url
    return url

# ---------- 岗位数据 ----------
# 未识别的岗位状态会被记下来，构建结束时报警，避免以后规范新增状态时静默归错类
UNKNOWN_STATUS = []

def status_key(t):
    t = t or ""
    low = t.lower()
    # 终态优先判定：这类状态可能带别的词（如「已截止（原待投递）」），必须放在最前
    if "已截止" in t: return "expired"
    if "已结束" in t or "已下线" in t or "岗位关闭" in t: return "closed"
    if "已失效" in t: return "invalid"
    if "已背调" in t: return "done"
    if "offer" in low: return "offer"
    if "待投递" in t or "已写简历" in t or "定制简历" in t: return "pending"
    if "已投递" in t: return "applied"
    if "面试" in t: return "interview"
    if "主动放弃" in t: return "abandoned"
    if "红线" in t or "淘汰" in t: return "redline"
    if "已挂" in t: return "rejected"
    if "待确认" in t or "待补充" in t or "待核实" in t or "待背调" in t or "待人工核实" in t or "人工核实" in t: return "warn"
    if "备选" in t: return "backup"
    if "新收录" in t: return "new"
    UNKNOWN_STATUS.append(t)
    return "unknown"

def _clean_inline(s):
    """清掉行内 markdown 标记，避免 **27** 这类符号直接显示在页面上"""
    s = re.sub(r"[*`~]+", "", s or "")
    return s.strip()

def parse_detail_table(text):
    m = re.search(r"##\s*匹配度评分明细\s*\n(.*?)(?=\n##|\Z)", text, re.DOTALL)
    rows = []
    if m:
        for line in m.group(1).splitlines():
            line = line.strip()
            if line.startswith("|"):
                cells = [c.strip() for c in line.strip("|").split("|")]
                # 跳过 markdown 表格分隔行（|:---|:---:|---|）
                if any(c and re.fullmatch(r"[-:\s]+", c) for c in cells):
                    continue
                if len(cells) >= 3 and cells[0] not in ("维度", "") and "总分" not in cells[0]:
                    rows.append([_clean_inline(cells[0]), _clean_inline(cells[1]), _clean_inline(cells[2])])
    return rows

def parse_summary(text):
    m = re.search(r"##\s*岗位 JD 摘要\s*\n(.*?)(?=\n##|\Z)", text, re.DOTALL)
    if not m:
        return ""
    out = []
    for l in m.group(1).splitlines():
        l = l.strip()
        if not l or l.startswith("|"):
            continue
        if re.fullmatch(r"[-*_=\s]{3,}", l):
            continue
        l = re.sub(r"^#{1,6}\s*", "", l)
        l = re.sub(r"^[>\-•]\s*", "", l)
        l = re.sub(r"[*`~]+", "", l).strip()
        if l:
            out.append(l)
    return " ".join(out)[:300]

def parse_note(text):
    m = re.search(r"##\s*备注\s*\n(.*?)(?=\n##|\Z)", text, re.DOTALL)
    return " ".join(l.strip() for l in m.group(1).splitlines() if l.strip())[:200] if m else ""

def find_files(folder, prefixes):
    """在 folder 下找指定前缀的文件，返回 {kind: abs_path}"""
    found = {}
    if not os.path.isdir(folder):
        return found
    for fn in sorted(os.listdir(folder)):
        low = fn.lower()
        for pfx in prefixes:
            if low.startswith(pfx) and (low.endswith(".pdf") or low.endswith(".docx") or low.endswith(".doc")):
                found[pfx] = os.path.join(folder, fn)
    return found

def scan_jobs():
    jobs = []
    research = os.path.join(KB_ROOT, "01_岗位搜集与背调", "公司调研")
    if not os.path.isdir(research):
        return jobs
    for company in sorted(os.listdir(research)):
        cp = os.path.join(research, company)
        if not os.path.isdir(cp):
            continue
        for posdir in sorted(os.listdir(cp)):
            pp = os.path.join(cp, posdir)
            if not os.path.isdir(pp):
                continue
            score_file = None
            for fn in os.listdir(pp):
                if fn.startswith("评分-") and fn.endswith(".md"):
                    score_file = os.path.join(pp, fn)
                    break
            if not score_file:
                continue
            text = read(score_file)
            fm = parse_fm(text)
            score_raw = fm.get("匹配度总分", "—")
            try:
                score = int(float(score_raw))
            except Exception:
                score = "—"
            job = {
                "file": os.path.relpath(score_file, BASE).replace("\\", "/"),
                "company": fm.get("公司名称", company),
                "pos": fm.get("岗位方向", posdir),
                "city": fm.get("城市", "未标注"),
                "salary": fm.get("薪资", "未披露"),
                "deadline": fm.get("投递截止", "未披露"),
                "score": score,
                "level": fm.get("匹配等级", "—"),
                "status": status_key(fm.get("当前状态", "")),
                "statusTxt": fm.get("当前状态", "🆕 新收录"),
                "link": fm.get("岗位链接", ""),
                "summary": parse_summary(text),
                "detail": parse_detail_table(text),
                "note": (parse_note(text) or fm.get("来源", "")),
                "researchStatus": fm.get("背调状态", "—"),
                "resumeStatus": fm.get("简历状态", "—"),
                "interviewStatus": fm.get("面试资料状态", "—"),
                "linkValid": fm.get("链接有效性", ""),
                "lastUpdated": fm.get("最后更新日期", fm.get("更新日期", "—")),
                "companyType": fm.get("公司性质", "—"),
                "risk": fm.get("风险提示", ""),
            }
            # 背调报告
            for fn in os.listdir(pp):
                if fn.startswith("背调报告-") and fn.endswith(".md"):
                    rt_path = os.path.join(pp, fn)
                    job["report"] = {"html": md_to_html(strip_fm(read(rt_path)))}
                    for f2 in sorted(os.listdir(pp)):
                        low = f2.lower()
                        if f2.startswith("背调报告-") and low.endswith(".pdf"):
                            job["report"]["pdf"] = copy_file(os.path.join(pp, f2))
                        elif f2.startswith("背调报告-") and low.endswith((".docx", ".doc")):
                            job["report"]["doc"] = copy_file(os.path.join(pp, f2))
                    if "pdf" not in job["report"]:
                        job["report"]["pdf"] = gen_pdf_from_md(rt_path, "背调报告：" + fm.get("岗位名称", fn[:-3]))
                    break
            # 定制简历
            rp = os.path.join(KB_ROOT, "02_定制简历库", company, posdir)
            if os.path.isdir(rp):
                res = {}
                for fn in sorted(os.listdir(rp)):
                    low = fn.lower()
                    if low.endswith(".pdf") and ("文雪" in fn or "简历" in fn):
                        res["pdf"] = copy_file(os.path.join(rp, fn))
                    elif low.endswith((".docx", ".doc")) and ("文雪" in fn or "简历" in fn):
                        res["doc"] = copy_file(os.path.join(rp, fn))
                if res:
                    job["resume"] = res
            # JD 原文
            jp = os.path.join(KB_ROOT, "07_原始材料库", company, posdir)
            if os.path.isdir(jp):
                jd = {}
                pdfs = [os.path.join(jp, fn) for fn in os.listdir(jp) if fn.lower().endswith(".pdf")]
                if pdfs:
                    jd["pdf"] = copy_file(pdfs[0]) if len(pdfs) == 1 else None
                    if len(pdfs) > 1:
                        jd["pdfs"] = [copy_file(p) for p in pdfs]
                mds = [os.path.join(jp, fn) for fn in os.listdir(jp) if fn.startswith("JD-") and fn.endswith(".md")]
                if mds:
                    jd["html"] = md_to_html(strip_fm(read(mds[0])))
                if jd:
                    job["jd"] = jd
            jobs.append(job)
    return jobs

# ---------- 公司池 ----------
# 源文件 2026-08-25 由「目标公司池」改版为「候选线索池」，结构变为
# 「初始候选 / 已考察记录 / 已排除」三段，此处适配新结构解析。
def _classify_result(res):
    r = res or ""
    if "已收录" in r:
        return "✅ 已收录"
    if "不匹配" in r:
        return "⛔ 不匹配"
    if "未启动" in r or "未明确" in r or "未发布" in r:
        return "⏳ 未启动"
    if "待" in r or "列下轮" in r or "待回核" in r:
        return "📝 待核实"
    return "📋 其他"

def scan_companies():
    p = os.path.join(KB_ROOT, "01_岗位搜集与背调", "🗂️ 候选线索池.md")
    if not os.path.exists(p):
        return []
    text = read(p)
    sections = []          # 每个元素 {"title":..., "mode":..., "groups":[]}
    cur = None
    for line in text.splitlines():
        if line.startswith("## "):
            h = line[3:].strip()
            if "初始候选" in h:
                cur = {"title": "🔍 初始候选（参考线索）", "mode": "init", "groups": []}
            elif "已考察" in h:
                cur = {"title": "📋 已考察记录（已收录 / 未收录）", "mode": "record", "groups": []}
            elif "已排除" in h or "剔除" in h:
                cur = {"title": "🚫 已排除（一票否决）", "mode": "exclude", "groups": []}
            else:
                cur = None
            if cur:
                sections.append(cur)
            continue
        if not cur:
            continue
        mode = cur["mode"]
        if line.startswith("|"):
            cells = [c.strip() for c in line.strip("|").split("|")]
            if len(cells) < 2 or cells[0] in ("类别", "日期", "企业", "") or "---" in cells[0]:
                continue
            if mode == "init":
                cur["groups"].append({"cat": cells[0], "name": cells[1], "why": ""})
            elif mode == "record":
                why = cells[2] if len(cells) >= 3 else ""
                date = cells[0] if len(cells) >= 1 else ""
                cur["groups"].append({"cat": _classify_result(why), "name": cells[1], "why": why, "date": date})
        elif line.startswith("- ") and mode == "exclude":
            body = line[2:].strip()
            m = re.match(r"\*{0,2}(.+?)\*\*\s*(.*)", body)
            if m:
                name = m.group(1).strip()
                rest = m.group(2).strip()
                lm = re.match(r"[（(]([^）)]*)[）)]\s*[：:]?\s*(.*)", rest)
                if lm:
                    loc = lm.group(1).strip()
                    reason = lm.group(2).strip()
                else:
                    rm = re.match(r"[：:]\s*(.*)", rest)
                    loc, reason = "", (rm.group(1).strip() if rm else rest)
                why = (("（" + loc + "）") if loc else "") + reason
                cur["groups"].append({"cat": "已排除", "name": name, "why": why})
            else:
                cur["groups"].append({"cat": "已排除", "name": body, "why": ""})
    # 去掉空分组
    return [s for s in sections if s["groups"]]

# ---------- 日报 / 待办 ----------
def scan_timeline():
    p = os.path.join(KB_ROOT, "01_岗位搜集与背调", "📅 岗位日报归档.md")
    if not os.path.exists(p):
        return [], []
    text = read(p)
    entries, cur = [], None
    cur_section = None
    for line in text.splitlines():
        m = re.match(r"^###\s*(\d{4}-\d{2}-\d{2})\s*[（(]?(.*?)[）)]?\s*$", line)
        if m:
            cur = {"date": m.group(1), "title": m.group(2) or "日报", "items": [], "sections": []}
            entries.append(cur)
            cur_section = None
        elif cur:
            stripped = line.strip()
            # 加粗小标题（**xxx** 或 **xxx：**），作为分组标题
            sec_m = re.match(r"^\*\*(.+?)\*\*\s*[:：]?\s*$", stripped)
            if sec_m:
                cur_section = {"title": sec_m.group(1), "items": []}
                cur["sections"].append(cur_section)
                cur["items"].append("【" + sec_m.group(1) + "】")
            # 编号列表（1. 2. 等）
            elif re.match(r"^\d+\.\s", stripped):
                if cur_section:
                    cur_section["items"].append(stripped)
                cur["items"].append(stripped)
            # 普通 - 列表
            elif stripped.startswith("- "):
                item = stripped[2:].strip()
                if cur_section:
                    cur_section["items"].append(item)
                cur["items"].append(item)
    def _extract_todo(ent):
        out = []
        # 优先从 sections 中找标题含"待办"的分组
        for sec in ent.get("sections", []):
            if "待办" in sec["title"]:
                out += [x.strip() for x in sec["items"] if x.strip()]
        # 兼容旧格式：items 中「待办：」开头的行
        if not out:
            for it in ent["items"]:
                m = re.match(r"^\*{0,2}(?:关键|今日)?待办\*{0,2}\s*[:：]\s*(.*)$", it)
                if m:
                    out += [x.strip() for x in re.split(r"[；;]", m.group(1)) if x.strip()]
        return out

    # 按日期降序排列（最新的在最前面），同一天保持原顺序
    entries.sort(key=lambda x: x["date"], reverse=True)
    todo = []
    candidates = []
    for ent in entries:
        t = _extract_todo(ent)
        if t:
            candidates.append((ent["date"], t))
    if candidates:
        candidates.sort(key=lambda x: x[0], reverse=True)
        todo = candidates[0][1]
    return entries, todo

# ---------- 简历库 ----------
_DOC_KEY = {
    "供应链数据": ["供应链优化", "A版"],
    "管培通用": ["管培", "D版"],
    "项目采购": ["项目采购", "C版"],
    "运营管理": ["运营管理", "B版"],
}
def scan_resumes():
    general = []
    gdir = os.path.join(KB_ROOT, "02_定制简历库", "通用简历")
    if os.path.isdir(gdir):
        all_files = sorted(os.listdir(gdir))
        for fn in all_files:
            if fn.startswith("简历-") and fn.endswith(".md"):
                base = fn[:-3]
                direction = base.split("-", 1)[1] if "-" in base else base
                name = "简历 · " + direction
                # 优先使用文件夹中已有的Word导出PDF（带人像排版）
                pdf = None
                for d in all_files:
                    if d.lower().endswith(".pdf") and direction in d and "文雪" in d:
                        pdf = copy_file(os.path.join(gdir, d))
                        break
                if pdf is None:
                    pdf = gen_pdf_from_md(os.path.join(gdir, fn), name)
                # 查找对应的docx文件
                doc = None
                for d in all_files:
                    if d.lower().endswith(".docx") and direction in d and "文雪" in d:
                        doc = copy_file(os.path.join(gdir, d))
                        break
                general.append({"name": name, "desc": "通用底版 · 适配" + direction, "pdf": pdf, "doc": doc})
    custom = []
    cdir = os.path.join(KB_ROOT, "02_定制简历库")
    if os.path.isdir(cdir):
        for company in sorted(os.listdir(cdir)):
            if company == "通用简历":
                continue
            cp = os.path.join(cdir, company)
            if not os.path.isdir(cp):
                continue
            items = []
            for posdir in sorted(os.listdir(cp)):
                pp = os.path.join(cp, posdir)
                if not os.path.isdir(pp):
                    continue
                pp_files = sorted(os.listdir(pp))
                for fn in pp_files:
                    if fn.endswith(".md") and ("文雪" in fn or "简历" in fn):
                        base_name = os.path.splitext(fn)[0]
                        # 优先使用同目录下已有的Word导出PDF（带人像排版）
                        pdf = None
                        for d in pp_files:
                            if d.lower().endswith(".pdf") and base_name in d:
                                pdf = copy_file(os.path.join(pp, d))
                                break
                        if pdf is None:
                            pdf = gen_pdf_from_md(os.path.join(pp, fn), base_name)
                        # 查找对应的docx文件
                        doc = None
                        for d in pp_files:
                            if d.lower().endswith((".docx", ".doc")) and ("文雪" in d or "简历" in d):
                                doc = copy_file(os.path.join(pp, d))
                                break
                        items.append({"name": base_name, "desc": posdir, "pdf": pdf, "doc": doc})
            if items:
                custom.append({"company": company, "items": items})
    return {"general": general, "custom": custom}

# ---------- 知识库 ----------
import html as htmlmod

_KB_META = [
    ("00_战略与定位", "🐱", "战略总览、求职画像、目标与红线", "c1", "gen"),
    ("01_岗位搜集与背调", "🐾", "岗位汇总（自动表格）、公司池、日报、公司调研", "c2", "kb01"),
    ("02_定制简历库", "🧾", "通用底版 + 各企业定制（仅文件）", "c3", "kb02"),
    ("03_笔面试题库", "✍️", "技术题、行为题、错题本", "c4", "kb03"),
    ("04_实战复盘", "🪞", "面试复盘与原始记录（按企业/岗位分组）", "c5", "kb04"),
    ("05_供应链知识库", "📖", "专业知识卡片、英语术语卡", "c1", "gen"),
    ("06_证书与附件", "🎓", "成绩单、获奖证书等文件", "c2", "gen"),
    ("07_原始材料库", "🗃️", "JD 原文与登记索引", "c3", "kb07"),
    ("08_个人资料库", "👤", "个人档案：学业课程、经历素材、报告论文", "c5", "kb08"),
    ("99_系统与规则", "⚙️", "Skill 规则、问题日志", "c4", "gen"),
]

# ========== 百川智库 ==========
BAICHUAN_ROOT = os.path.join(BRAIN_ROOT, "05-Skills", "百川智库")
_BAICHUAN_META = [
    ("01-技能技巧", "🛠️", "各种实用技能与方法技巧", ),
    ("02-任务流程", "📋", "标准化任务处理流程", ),
    ("03-工具方法", "🔧", "软件工具使用方法与教程", ),
    ("04-灵感提炼", "💡", "提炼后的灵感与洞见记录", ),
    ("IDENTITY", "👤", "身份设定与个人画像", ),
    ("KERNEL", "🧠", "核心规则与底层逻辑", ),
    ("WORKFLOWS", "⚙️", "工作流与自动化流程", ),
    ("_模板", "📄", "各类模板文件", ),
]

def scan_baichuan():
    """扫描百川智库知识库，返回与kb相同结构的数据"""
    bc = []
    for item in _BAICHUAN_META:
        folder, icon, desc = item[0], item[1], item[2]
        notes = _walk_notes(os.path.join(BAICHUAN_ROOT, folder))
        bc.append({"icon": icon, "name": folder, "desc": desc, "cls": "", "groups": [{"title": "", "notes": notes}]})
    # 额外加入 Obsidian 00-灵感库（网页展示用，不与工作台灵感捕捉双向同步）
    insp_root = os.path.join(BRAIN_ROOT, "00-灵感库")
    if os.path.isdir(insp_root):
        insp_notes = _walk_notes(insp_root)
        bc.append({"icon": "💡", "name": "灵感库", "desc": "Obsidian 整理的灵感与收藏", "cls": "", "groups": [{"title": "", "notes": insp_notes}]})
    return bc


def _md_note(path):
    fn = os.path.basename(path)
    raw = read(path)
    fm = parse_fm(raw)
    return {"title": os.path.splitext(fn)[0], "icon": "📄", "html": md_to_html(strip_fm(raw)), "fm": fm}

def _file_note(path):
    fn = os.path.basename(path)
    url = copy_file(path)
    return {"title": fn, "icon": "📎", "html": f'<p><a href="{url}" target="_blank">📥 查看 / 下载：{fn}</a></p>'}

def _walk_notes(root):
    """递归扫描目录：子文件夹保留为 children 层级节点（前端 renderNotes 支持），
    顶层直接文件作为叶子；不再把整棵目录树拍平。"""
    notes = []
    if not os.path.isdir(root):
        return notes
    try:
        entries = sorted(os.listdir(root))
    except OSError:
        return notes
    for name in entries:
        if name.startswith(".") or name == ".trash":
            continue
        p = os.path.join(root, name)
        if os.path.isdir(p):
            children = _walk_notes(p)
            if children:
                notes.append({"title": name, "icon": "📂", "children": children})
            continue
        if name.endswith(".md"):
            if name.startswith("评分-") or name.startswith("背调报告-"):
                continue
            notes.append(_md_note(p))
        elif name.lower().endswith((".pdf", ".doc", ".docx", ".png", ".jpg", ".jpeg")):
            notes.append(_file_note(p))
    return notes

def jobs_table_html(jobs):
    head = "<tr><th>公司</th><th>方向</th><th>城市</th><th>总分</th><th>等级</th><th>状态</th><th>薪资</th></tr>"
    rows = []
    for j in jobs:
        rows.append("<tr><td>{}</td><td>{}</td><td>{}</td><td><b>{}</b></td><td>{}</td><td>{}</td><td>{}</td></tr>".format(
            htmlmod.escape(str(j["company"])), htmlmod.escape(str(j["pos"])), htmlmod.escape(str(j["city"])),
            j["score"], htmlmod.escape(str(j["level"])), htmlmod.escape(str(j["statusTxt"])), htmlmod.escape(str(j["salary"]))))
    return '<p>自动汇总自全部评分笔记，共 {} 个岗位：</p><table><thead>{}</thead><tbody>{}</tbody></table>'.format(
        len(jobs), head, "".join(rows))

def _kb_01(jobs):
    groups = []
    groups.append({"title": "📊 岗位汇总表（自动生成）",
                   "notes": [{"title": "全部岗位汇总", "icon": "📊", "html": jobs_table_html(jobs)}]})
    for fn, title, icon in [("🗂️ 目标公司池.md", "目标公司池完整清单", "🏢"), ("📅 岗位日报归档.md", "岗位日报归档", "📅")]:
        p = os.path.join(KB_ROOT, "01_岗位搜集与背调", fn)
        if os.path.exists(p):
            groups.append({"title": icon + " " + title[:4], "notes": [{"title": title, "icon": icon, "html": md_to_html(strip_fm(read(p)))}]})
    research = os.path.join(KB_ROOT, "01_岗位搜集与背调", "公司调研")
    companies = []
    if os.path.isdir(research):
        for company in sorted(os.listdir(research)):
            cp = os.path.join(research, company)
            if not os.path.isdir(cp):
                continue
            # 每个岗位方向一个子分组：公司 > 岗位方向 > 评分/背调报告文件
            pos_groups = []
            for posdir in sorted(os.listdir(cp)):
                pp = os.path.join(cp, posdir)
                if not os.path.isdir(pp):
                    continue
                leafs = []
                for fn in sorted(os.listdir(pp)):
                    p = os.path.join(pp, fn)
                    if fn.startswith("评分-") or fn.startswith("背调报告-"):
                        if fn.endswith(".md"):
                            leafs.append(_md_note(p))
                        elif fn.lower().endswith((".pdf", ".doc", ".docx")):
                            leafs.append(_file_note(p))
                if leafs:
                    pos_groups.append({"title": posdir, "icon": "📂", "children": leafs})
            if pos_groups:
                companies.append({"title": company, "icon": "🐈", "children": pos_groups})
    groups.append({"title": "🏢 公司调研（评分 / 背调报告）", "notes": companies})
    return groups

def _resume_note(r):
    links = []
    if r.get("pdf"):
        links.append(f'<a href="{r["pdf"]}" target="_blank">📥 下载 PDF</a>')
    if r.get("doc"):
        links.append(f'<a href="{r["doc"]}" target="_blank">📥 下载 Word</a>')
    return {"title": r["name"], "icon": "📄", "html": "<p>" + " &nbsp; ".join(links) + "</p>"}

def _kb_02(resumes):
    groups = []
    general = [_resume_note(r) for r in resumes.get("general", [])]
    groups.append({"title": "📁 通用简历", "notes": general})
    custom = []
    for cg in resumes.get("custom", []):
        children = [_resume_note(r) for r in cg["items"]]
        if children:
            custom.append({"title": cg["company"], "icon": "💙", "children": children})
    groups.append({"title": "📁 各企业定制", "notes": custom})
    return groups


def _scan_kb_dir(dir_path):
    """递归扫描知识库目录，返回notes列表（支持md/pdf/docx/图片等，跳过~$临时文件）"""
    notes = []
    if not os.path.isdir(dir_path):
        return notes
    for name in sorted(os.listdir(dir_path)):
        p = os.path.join(dir_path, name)
        if os.path.isdir(p):
            children = _scan_kb_dir(p)
            if children:
                notes.append({"title": "📂 " + name, "icon": "📂", "children": children})
        else:
            if name.startswith("~$"):
                continue
            if name.endswith(".md") and not (name.startswith("评分-") or name.startswith("背调报告-")):
                notes.append(_md_note(p))
            elif name.lower().endswith((".pdf", ".doc", ".docx", ".png", ".jpg", ".jpeg")):
                notes.append(_file_note(p))
    return notes

def _kb_03():
    root = os.path.join(KB_ROOT, "03_笔面试题库")
    groups = []
    if not os.path.isdir(root):
        return groups
    idx = os.path.join(root, "📋 面试资料索引.md")
    if os.path.exists(idx):
        groups.append({"title": "📋 面试资料索引",
                       "notes": [{"title": "面试资料索引", "icon": "📋", "html": md_to_html(strip_fm(read(idx)))}]})
    for sub in sorted(os.listdir(root)):
        sp = os.path.join(root, sub)
        if not os.path.isdir(sp):
            continue
        notes = _scan_kb_dir(sp)
        if notes:
            groups.append({"title": "📁 " + sub, "notes": notes})
    return groups

def _kb_07():
    """07_原始材料库：公司 > 岗位方向 > 材料文件，顶部保留材料索引"""
    root = os.path.join(KB_ROOT, "07_原始材料库")
    groups = []
    idx = os.path.join(root, "📋 材料索引.md")
    if os.path.exists(idx):
        groups.append({"title": "📋 材料索引",
                       "notes": [{"title": "材料索引", "icon": "📋", "html": md_to_html(strip_fm(read(idx)))}]})
    companies = []
    if os.path.isdir(root):
        for company in sorted(os.listdir(root)):
            cp = os.path.join(root, company)
            if not os.path.isdir(cp):
                continue
            pos_groups = []
            for posdir in sorted(os.listdir(cp)):
                pp = os.path.join(cp, posdir)
                if not os.path.isdir(pp):
                    continue
                leafs = []
                for fn in sorted(os.listdir(pp)):
                    p = os.path.join(pp, fn)
                    if fn.endswith(".md"):
                        leafs.append(_md_note(p))
                    elif fn.lower().endswith((".pdf", ".doc", ".docx")):
                        leafs.append(_file_note(p))
                if leafs:
                    pos_groups.append({"title": posdir, "icon": "📂", "children": leafs})
            if pos_groups:
                companies.append({"title": company, "icon": "🏢", "children": pos_groups})
    groups.append({"title": "🏢 各企业原始材料（JD / 公告）", "notes": companies})
    return groups

def _kb_08():
    """08_个人资料库：核心档案（根目录 md）+ 各子目录（如报告论文与作品）"""
    root = os.path.join(KB_ROOT, "08_个人资料库")
    groups = []
    core = []
    if os.path.isdir(root):
        for fn in sorted(os.listdir(root)):
            p = os.path.join(root, fn)
            if os.path.isfile(p) and fn.endswith(".md"):
                core.append(_md_note(p))
    if core:
        groups.append({"title": "👤 核心档案", "notes": core})
    if os.path.isdir(root):
        for sub in sorted(os.listdir(root)):
            sp = os.path.join(root, sub)
            if not os.path.isdir(sp):
                continue
            leafs = []
            for fn in sorted(os.listdir(sp)):
                p = os.path.join(sp, fn)
                if fn.endswith(".md"):
                    leafs.append(_md_note(p))
                elif fn.lower().endswith((".pdf", ".doc", ".docx")):
                    leafs.append(_file_note(p))
            if leafs:
                groups.append({"title": "📂 " + sub, "notes": leafs})
    return groups

def _kb_04():
    """04_实战复盘：根目录文件（错题本等）+ 按企业/岗位分组的面试复盘"""
    root = os.path.join(KB_ROOT, "04_实战复盘")
    groups = []
    # 根目录下的文件（如错题本.md）
    root_files = []
    if os.path.isdir(root):
        for fn in sorted(os.listdir(root)):
            p = os.path.join(root, fn)
            if os.path.isfile(p):
                if fn.endswith(".md"):
                    root_files.append(_md_note(p))
                elif fn.lower().endswith((".pdf", ".doc", ".docx", ".m4a", ".mp3", ".wav")):
                    root_files.append(_file_note(p))
    if root_files:
        groups.append({"title": "📚 通用资料", "notes": root_files})
    # 按企业/岗位分组
    companies = []
    if os.path.isdir(root):
        for company in sorted(os.listdir(root)):
            cp = os.path.join(root, company)
            if not os.path.isdir(cp):
                continue
            pos_groups = []
            for posdir in sorted(os.listdir(cp)):
                pp = os.path.join(cp, posdir)
                if not os.path.isdir(pp):
                    continue
                leafs = []
                # 递归扫描岗位目录下的所有文件
                for r, dirs, files in os.walk(pp):
                    for fn in sorted(files):
                        p = os.path.join(r, fn)
                        if fn.endswith(".md"):
                            leafs.append(_md_note(p))
                        elif fn.lower().endswith((".pdf", ".doc", ".docx", ".m4a", ".mp3", ".wav", ".png", ".jpg", ".jpeg")):
                            leafs.append(_file_note(p))
                if leafs:
                    pos_groups.append({"title": posdir, "icon": "📂", "children": leafs})
            if pos_groups:
                companies.append({"title": company, "icon": "🏢", "children": pos_groups})
    if companies:
        groups.append({"title": "🎯 企业岗位复盘", "notes": companies})
    return groups

def scan_kb(jobs, resumes):
    kb = []
    for folder, icon, desc, cls, handler in _KB_META:
        if handler == "kb01":
            groups = _kb_01(jobs)
        elif handler == "kb02":
            groups = _kb_02(resumes)
        elif handler == "kb03":
            groups = _kb_03()
        elif handler == "kb04":
            groups = _kb_04()
        elif handler == "kb07":
            groups = _kb_07()
        elif handler == "kb08":
            groups = _kb_08()
        else:
            groups = [{"title": "", "notes": _walk_notes(os.path.join(KB_ROOT, folder))}]
        kb.append({"icon": icon, "name": folder, "desc": desc, "cls": cls, "groups": groups})
    return kb


# ========== CET-6 六级学习 ==========
CET6_ROOT = os.path.join(BRAIN_ROOT, "01-Projects", "CET-6")
_CET6_META = [
    ("00-备考总览", "📋", "备考计划、进度跟踪、总览"),
    ("01-词汇", "📝", "单词书、词汇笔记、高频词"),
    ("02-听力", "🎧", "听力技巧、真题练习、错题"),
    ("03-阅读", "📖", "阅读技巧、真题练习、错题"),
    ("04-写作", "✍️", "作文模板、范文、写作技巧"),
    ("05-翻译", "🌐", "翻译技巧、真题练习、错题"),
    ("06-错题本", "❌", "历次错题汇总与分析"),
    ("07-学习资料", "📚", "网课、PDF、参考资料"),
    ("99-系统与规则", "⚙️", "学习系统规则与笔记"),
]

def scan_cet6():
    cet6 = []
    for folder, icon, desc in _CET6_META:
        notes = _walk_notes(os.path.join(CET6_ROOT, folder))
        cet6.append({"icon": icon, "name": folder, "desc": desc, "cls": "", "groups": [{"title": "", "notes": notes}]})
    return cet6

# ========== 工作SOP ==========
SOP_ROOT = os.path.join(BRAIN_ROOT, "05-Skills", "工作SOP")
_SOP_META = [
    ("01_交接文件", "📦", "岗位交接文档与清单"),
    ("02_网栈工具", "🔧", "日常使用的网络工具与栈"),
    ("03_日常工作流程", "📋", "标准化日常工作流程"),
    ("04_行业术语", "📖", "行业专业术语与解释"),
    ("05_错题本", "❌", "工作中踩过的坑与复盘"),
    ("06_项目成果", "🏆", "项目成果与交付物"),
    ("07_岗位知识", "💡", "岗位专业知识沉淀"),
    ("08_素材库", "🎨", "汇报素材、模板、参考"),
    ("09_系统与规则", "⚙️", "SOP系统规则与约定"),
    ("10_找人地图", "🗺️", "组织架构与联系人地图"),
    ("11_团队目标", "🎯", "团队目标与OKR跟踪"),
]

def scan_sop():
    sop = []
    for folder, icon, desc in _SOP_META:
        notes = _walk_notes(os.path.join(SOP_ROOT, folder))
        sop.append({"icon": icon, "name": folder, "desc": desc, "cls": "", "groups": [{"title": "", "notes": notes}]})
    return sop

# ========== 灵犀智库-领域认知（02-Areas） ==========
WIKI_AREAS_ROOT = os.path.join(BRAIN_ROOT, "02-Areas")
_WIKI_AREAS_META = [
    ("个人认知", "🧠", "认知升级、思维模型、自我觉察"),
    ("求职方法论", "🎯", "求职策略、面试技巧、职业规划"),
    ("职场成长", "📈", "职场生存、晋升路径、人际关系"),
    ("英语学习", "🌐", "英语学习方法、笔记、资料"),
]
def scan_wiki_areas():
    items = []
    for folder, icon, desc in _WIKI_AREAS_META:
        notes = _walk_notes(os.path.join(WIKI_AREAS_ROOT, folder))
        items.append({"icon": icon, "name": folder, "desc": desc, "cls": "", "groups": [{"title": "", "notes": notes}]})
    return items

# ========== 灵犀智库-百科概念（06-Wiki） ==========
WIKI_CONCEPTS_ROOT = os.path.join(BRAIN_ROOT, "06-Wiki")
_WIKI_CONCEPTS_META = [
    ("认知模型", "🧩", "心智模型、思维框架、决策模型"),
    ("编程工具", "💻", "开发工具、技术栈、效率工具"),
]
def scan_wiki_concepts():
    items = []
    for folder, icon, desc in _WIKI_CONCEPTS_META:
        notes = _walk_notes(os.path.join(WIKI_CONCEPTS_ROOT, folder))
        items.append({"icon": icon, "name": folder, "desc": desc, "cls": "", "groups": [{"title": "", "notes": notes}]})
    return items

# ========== 灵犀智库-资源收藏（03-Resources） ==========
WIKI_RESOURCES_ROOT = os.path.join(BRAIN_ROOT, "03-Resources")
_WIKI_RESOURCES_META = [
    ("01-经济商业", "💰", "经济分析、商业洞察、行业研究"),
    ("02-AI科技", "🤖", "AI技术、科技趋势、前沿动态"),
    ("09-内容创作与运营", "🎬", "内容创作方法、平台运营机制、短视频变现"),
]
def scan_wiki_resources():
    items = []
    for folder, icon, desc in _WIKI_RESOURCES_META:
        notes = _walk_notes(os.path.join(WIKI_RESOURCES_ROOT, folder))
        items.append({"icon": icon, "name": folder, "desc": desc, "cls": "", "groups": [{"title": "", "notes": notes}]})
    return items

# ========== 灵犀智库-日常系统（99-系统与规则） ==========
SYS_ROOT = os.path.join(BRAIN_ROOT, "99-系统与规则")
_SYS_TRIM = 60000          # 单篇超过该字符数只显示开头
_SYS_SKIP_BYTES = 300000   # 超过该字节数整篇跳过（如 40 万字的维护日志）

def _md_note_sys(path):
    """日常系统专用：md -> note，超长内容截断并提示去 Obsidian 看全文。"""
    fn = os.path.basename(path)
    try:
        raw = read(path)
    except Exception:
        return None
    fm = parse_fm(raw)
    body = strip_fm(raw)
    cut = len(body) > _SYS_TRIM
    if cut:
        body = body[:_SYS_TRIM]
    html = md_to_html(body)
    if cut:
        rel = os.path.relpath(path, SYS_ROOT).replace("\\", "/")
        html += ('<p style="color:var(--muted);font-size:13px;margin-top:16px">'
                 '✂️ 篇幅较长，此处只显示开头部分。完整内容请在 Obsidian 打开：'
                 '99-系统与规则/' + rel + '</p>')
    return {"title": os.path.splitext(fn)[0], "icon": "📄", "html": html, "fm": fm}


def _sys_order(name):
    """排序键：带日期的文件优先（最新在前），模板/prompt/说明类排最后。"""
    m = re.search(r"(\d{4})-W(\d{1,2})", name)          # 周复盘-2026-W39
    if m:
        return (0, -(int(m.group(1)) * 100 + int(m.group(2))), name)
    m = re.search(r"(\d{4})-(\d{2})-(\d{2})", name)   # 日导读_2026-10-14
    if m:
        return (0, -(int(m.group(1)) * 10000 + int(m.group(2)) * 100 + int(m.group(3))), name)
    return (1, 0, name)


def _walk_sys_dir(path, limit=12):
    """日常系统子目录：只取顶层 md，日期新的在前，非日期文件置后。"""
    notes = []
    if not os.path.isdir(path):
        return notes
    for name in sorted(os.listdir(path), key=_sys_order):
        if name.startswith(".") or not name.endswith(".md"):
            continue
        p = os.path.join(path, name)
        try:
            if os.path.getsize(p) > _SYS_SKIP_BYTES:
                continue
        except OSError:
            continue
        n = _md_note_sys(p)
        if n:
            notes.append(n)
        if len(notes) >= limit:
            break
    return notes


_SYS_META = [
    ("日导读", "📅", "每日读书导读：概念、金句、落地动作"),
    ("周复盘", "📊", "每周复盘：进度、问题、下周计划"),
]
# 主题轮转已迁移到灵犀智库「🃏 回炉抽卡」：抽原始笔记 + 工作台 AI 现场生成，不再展示旧卡

def scan_daily_system():
    items = []
    for folder, icon, desc in _SYS_META:
        notes = _walk_sys_dir(os.path.join(SYS_ROOT, folder), limit=12)
        items.append({"icon": icon, "name": folder, "desc": desc, "cls": "",
                      "groups": [{"title": "", "notes": notes}]})
    rules = []
    if os.path.isdir(SYS_ROOT):
        for name in sorted(os.listdir(SYS_ROOT)):
            if not name.endswith(".md"):
                continue
            fp = os.path.join(SYS_ROOT, name)
            try:
                if os.path.getsize(fp) > _SYS_SKIP_BYTES:
                    continue
            except OSError:
                continue
            n = _md_note_sys(fp)
            if n:
                rules.append(n)
    items.append({"icon": "⚙️", "name": "规则与说明",
                  "desc": "知识库说明、AI 提示词、交互偏好、交接与职责地图、各类记录",
                  "cls": "", "groups": [{"title": "", "notes": rules}]})
    return items

# ========== 回炉抽卡池（原始笔记，六大主题桶） ==========
# 沿用主题轮转复习的主题日历，只取知识层目录；项目产物层不进池。
_DRAW_BUCKETS = [
    ("求职与职场方法论", "🎯", [
        "02-Areas/求职方法论", "02-Areas/职场成长",
        "01-Projects/SCM-Career/05_供应链知识库",
    ]),
    ("AI与工具", "🤖", [
        "03-Resources/02-AI科技", "05-Skills/百川智库",
    ]),
    ("认知与成长", "🧠", [
        "02-Areas/个人认知", "06-Wiki",
    ]),
    ("英语学习", "🌐", [
        "02-Areas/英语学习",
    ]),
    ("方法·SOP·工作台", "🛠️", [
        "05-Skills/工作SOP",
    ]),
    ("拓视野", "🔭", [
        "03-Resources/01-经济商业", "03-Resources/03-认知与政治",
        "03-Resources/09-内容创作与运营", "03-Resources/04-健康",
        "02-Areas/金钱观与财务决策",
    ]),
]
_DRAW_EXCLUDE = ("AGENTS", "索引", "导航", "规范", "入库技能说明", "优化日志",
                 "欢迎", "模板", "跳过记录", "学习池", "项目成果记录")
_DRAW_TRIM = 1800   # 每篇正文节选字符数（token 成本 ↔ 卡片质量）
_DRAW_FULL = {}      # 全文映射，单独输出 pool_full.json，点开阅读模式才加载

def _draw_plain(text):
    """节选用纯文本：去 frontmatter / 双链括号 / 图片，压缩空行。"""
    body = strip_fm(text)
    body = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", body)
    body = re.sub(r"\[\[([^\]|]+)(?:\|[^\]]+)?\]\]", r"\1", body)
    body = re.sub(r"\n{3,}", "\n\n", body)
    return body.strip()

def scan_draw_pool():
    """扫描原始笔记生成抽卡池：六桶分层，按路径去重，正文取节选。"""
    seen, pool = set(), []
    _DRAW_FULL.clear()
    for bucket, icon, dirs in _DRAW_BUCKETS:
        notes = []
        for rel in dirs:
            root = os.path.join(BRAIN_ROOT, *rel.split("/"))
            if not os.path.isdir(root):
                continue
            for dp, dn, fn in os.walk(root):
                dn[:] = [d for d in dn if not d.startswith(".") and d != ".git"]
                for name in sorted(fn, key=_natkey):
                    if not name.endswith(".md"):
                        continue
                    if any(k in name for k in _DRAW_EXCLUDE):
                        continue
                    fp = os.path.join(dp, name)
                    try:
                        if os.path.getsize(fp) > _SYS_SKIP_BYTES:
                            continue
                        raw = read(fp)
                    except (OSError, UnicodeDecodeError):
                        continue
                    body = _draw_plain(raw)
                    if len(body) < 120:      # 太短的残篇不进池
                        continue
                    key = os.path.relpath(fp, BRAIN_ROOT).replace("\\", "/")
                    if key in seen:
                        continue
                    seen.add(key)
                    fm = parse_fm(raw)
                    title = fm.get("title") or os.path.splitext(name)[0]
                    notes.append({
                        "id": key, "title": title, "path": key,
                        "excerpt": body[:_DRAW_TRIM],
                        "len": len(body),
                    })
                    _DRAW_FULL[key] = body
        notes.sort(key=lambda x: x["title"])
        pool.append({"bucket": bucket, "icon": icon, "notes": notes})
        print("   🃏 抽卡桶", bucket, len(notes), "篇")
    return pool

# 取知识库最近一次改动时间（保证只有真的改过才更新时间，避免自动提交刷屏）
_SKIP_DIRS = {".git", ".obsidian", ".trash", "Templates", ".agents", ".codex", "docs"}
def latest_mtime():
    latest = 0.0
    for root, dirs, files in os.walk(BASE):
        rel = os.path.relpath(root, BASE)
        if rel == "." or any(part in _SKIP_DIRS for part in rel.split(os.sep)):
            dirs[:] = [d for d in dirs if d not in _SKIP_DIRS]
            continue
        for fn in files:
            try:
                latest = max(latest, os.path.getmtime(os.path.join(root, fn)))
            except Exception:
                pass
    return datetime.datetime.fromtimestamp(latest) if latest else datetime.datetime.now()

# ---------- 提取背景图主色调（构建时算好，前端直接用，避免CORS问题） ----------
def extract_theme_hue(img_path):
    """返回 (主色相H 0-360, 辅助色相H2)。失败返回None。"""
    try:
        import colorsys
        from PIL import Image
        im = Image.open(img_path).convert("RGB").resize((40, 40))
        px = list(im.getdata())
        buckets = {}
        for (r, g, b) in px:
            h, l, s = colorsys.rgb_to_hls(r/255.0, g/255.0, b/255.0)
            if l > 0.93 or l < 0.07 or s < 0.14:
                continue  # 跳过白/黑/灰
            hdeg = h * 360
            bk = int(hdeg // 30)
            buckets.setdefault(bk, []).append((hdeg, s, l))
        if not buckets:
            return None
        best = max(buckets.values(), key=len)
        H = sum(p[0] for p in best) / len(best)
        H2 = (H + 38) % 360
        return round(H, 1), round(H2, 1)
    except Exception as e:
        print("   ⚠️ 主色调提取失败", os.path.basename(img_path), e)
        return None

def _natkey(s):
    """自然排序：img2 排在 img10 之前（纯字符串排序会让 img10 抢到默认背景）"""
    return [int(x) if x.isdigit() else x for x in re.split(r"(\d+)", s)]

# 个别背景图自动取色会被大面积暗部/黑瓷砖带偏成冷灰蓝，这里手动指定色相（H 主色, H2 辅助）
BG_HUE_OVERRIDE = {
    "img8":  (338.0, 16.0),   # 黑底 + 粉发 + 玫瑰金首饰 → 玫红
    "img10": (352.0, 30.0),   # 黑瓷砖 + 泡沫 + 红漆盒 → 酒红
    "img11": (326.0, 4.0),    # 黑瓷砖 + 泡沫 + 粉发 → 品粉
}

# ---------- 组装 ----------
# ---------- 知识库电子书：解包 EPUB 到静态目录供网页阅读 ----------
def scan_books():
    """扫描 03-Resources/08-书籍 下所有 epub（含子目录），解包到 docs/books/<slug>/，返回书单。
    EPUB 即 zip，解包后 META-INF/container.xml + OEBPS/* 天然是静态网页，
    epub.js 的 directory 模式可直接 fetch，无需 JSZip 解包。"""
    books = []
    out_dir = os.path.join(OUT, "books")
    # 知识库根目录的 epub 被 .gitignore 排除入库，CI 拉不到；子目录里的 epub 已入库。
    # 站点源码 books_src 里的快照先入列：本地与 CI 的 slug 一致，已保存的阅读进度不串书。
    candidates = []
    snapshot_dir = os.path.join(BASE, "site_assets", "books_src")
    brain_root = os.path.join(BRAIN_ROOT, "03-Resources", "08-书籍")
    for src_dir in (snapshot_dir, brain_root):
        if not os.path.isdir(src_dir):
            continue
        for dp, dn, fn in os.walk(src_dir):
            dn.sort()
            for f in sorted(fn, key=_natkey):
                if f.lower().endswith(".epub"):
                    candidates.append((f, os.path.join(dp, f)))
    # 同名书去重（快照优先），book1 始终是快照那本，后续按自然序追加 → slug 稳定
    seen = set()
    epubs = []
    for fn, path in candidates:
        key = os.path.splitext(fn)[0]
        if key in seen:
            continue
        seen.add(key)
        epubs.append((fn, path))
    for i, (fn, path) in enumerate(epubs, 1):
        slug = "book%d" % i
        dst = os.path.join(out_dir, slug)
        os.makedirs(dst, exist_ok=True)
        try:
            with zipfile.ZipFile(path) as z:
                for info in z.infolist():
                    name = info.filename.replace("\\", "/")
                    parts = name.split("/")
                    if name.startswith("/") or ".." in parts or info.is_dir():
                        continue  # 防 zip slip
                    target = os.path.join(dst, *parts)
                    os.makedirs(os.path.dirname(target), exist_ok=True)
                    with z.open(info) as srcf, open(target, "wb") as outf:
                        shutil.copyfileobj(srcf, outf)
        except Exception as e:
            print("   [!] EPUB 解包失败:", fn, e)
            continue
        title = os.path.splitext(fn)[0]
        books.append({"id": slug, "title": title, "dir": "books/%s/" % slug, "file": fn})
        print("   📚 电子书:", title, "->", "books/%s/" % slug)
    return books


def build():
    # 先清空旧的生成目录，避免残留文件
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(FILES_DIR, exist_ok=True)
    books = scan_books()
    # 图片素材
    img_out = os.path.join(OUT, "assets")
    os.makedirs(img_out, exist_ok=True)
    img_src = os.path.join(ASSETS, "img")
    bg, av, theme, bgm = {}, {}, {}, {}
    if os.path.isdir(img_src):
        for fn in sorted(os.listdir(img_src), key=_natkey):
            full = os.path.join(img_src, fn)
            shutil.copy2(full, os.path.join(img_out, fn))
            low = fn.lower()
            stem = os.path.splitext(fn)[0]  # img1_bg / img1_avatar
            url = "assets/" + fn
            is_bg = low.endswith(("_bg.jpg", "_bg.jpeg", "_bg.png", "_bg.webp"))
            is_av = low.endswith(("_avatar.jpg", "_avatar.jpeg", "_avatar.png", "_avatar.webp"))
            is_mobile = low.endswith(("_mobile.jpg", "_mobile.jpeg", "_mobile.png", "_mobile.webp"))
            if is_bg:
                k = stem.replace("_bg", "")
                bg[k] = url
                th = BG_HUE_OVERRIDE.get(k) or extract_theme_hue(full)
                if th:
                    theme[k] = {"h": th[0], "h2": th[1]}
                    print("   🎨", fn, "主色相", th[0], "辅助", th[1])
            elif is_mobile:
                bgm[stem.replace("_mobile", "")] = url
                print("   📱 竖屏图:", fn)
            elif is_av:
                av[stem.replace("_avatar", "")] = url
    # PWA：图标 + manifest + service worker
    icon_src = os.path.join(ASSETS, "icons")
    app_icons = []
    ICON_META = [("star","✨","星耀"),("cat","🐱","奶猫")]
    if os.path.isdir(icon_src):
        for fn in os.listdir(icon_src):
            fp = os.path.join(icon_src, fn)
            if os.path.isfile(fp):
                shutil.copy2(fp, os.path.join(img_out, fn))
        # 应用图标候选子目录
        app_dir = os.path.join(icon_src, "app")
        app_out = os.path.join(img_out, "app-icons")
        if os.path.isdir(app_dir):
            os.makedirs(app_out, exist_ok=True)
            for fn in os.listdir(app_dir):
                shutil.copy2(os.path.join(app_dir, fn), os.path.join(app_out, fn))
            meta_map = {k: (e, n) for k, e, n in ICON_META}
            for fn in sorted(os.listdir(app_out), key=_natkey):
                # 只看192，key取 icon- 与 -192 之间
                if not fn.endswith("-192.png") or not fn.startswith("icon-"):
                    continue
                key = fn[len("icon-"):-len("-192.png")]
                f192 = f"assets/app-icons/icon-{key}-192.png"
                f512 = f"assets/app-icons/icon-{key}-512.png"
                if key in meta_map:
                    emo, nm = meta_map[key]
                elif key.startswith("photo-"):
                    emo, nm = None, "照片" + key.replace("photo-img", "")
                else:
                    emo, nm = None, key
                app_icons.append({"key": key, "emoji": emo, "name": nm,
                                  "i192": f192, "i512": f512})
            print("   📱 应用图标候选:", len(app_icons), "个")
    for fname in ("manifest.json", "sw.js"):
        sp = os.path.join(ASSETS, fname)
        if os.path.exists(sp):
            shutil.copy2(sp, os.path.join(OUT, fname))

    # 扫描Obsidian知识库数据
    jobs = scan_jobs()
    companies = scan_companies()
    timeline = scan_timeline()
    todo = []
    resumes = scan_resumes()
    kb = scan_kb(jobs, resumes)
    baichuanKb = scan_baichuan()
    cet6Kb = scan_cet6()
    sopKb = scan_sop()
    wikiAreasKb = scan_wiki_areas()
    wikiConceptsKb = scan_wiki_concepts()
    wikiResourcesKb = scan_wiki_resources()
    dailySysKb = scan_daily_system()
    drawPool = scan_draw_pool()
    # 抽卡池单独外挂，避免把三十多万字节节选塞进 index.html（已 16MB+）
    with open(os.path.join(OUT, "pool.json"), "w", encoding="utf-8") as f:
        json.dump({"buckets": drawPool}, f, ensure_ascii=False)
    # 全文单独外挂：只有点「看全文」才拉取，避免节选池体积翻倍
    with open(os.path.join(OUT, "pool_full.json"), "w", encoding="utf-8") as f:
        json.dump({"notes": _DRAW_FULL}, f, ensure_ascii=False)
    stats = {
        "jobs": len(jobs),
        "rec": sum(1 for j in jobs if j.get("status") == "rec"),
        "interview": sum(1 for j in jobs if j.get("status") == "interview"),
        "offer": sum(1 for j in jobs if j.get("status") == "offer"),
    }

    data = {
        "updated": (__import__("datetime").datetime.now(__import__("datetime").timezone.utc) + __import__("datetime").timedelta(hours=8)).strftime("%Y-%m-%d %H:%M"),
        "stats": stats,
        "todo": todo,
        "jobs": jobs,
        "companies": companies,
        "timeline": timeline,
        "resumes": resumes,
        "kb": kb,
        "baichuanKb": baichuanKb,
        "cet6Kb": cet6Kb,
        "sopKb": sopKb,
        "wikiAreasKb": wikiAreasKb,
        "wikiConceptsKb": wikiConceptsKb,
        "wikiResourcesKb": wikiResourcesKb,
        "dailySysKb": dailySysKb,
        "books": books,
        "images": {"bg": bg, "av": av, "theme": theme, "bgMobile": bgm},
    "appIcons": app_icons,
    }

    css = read(os.path.join(ASSETS, "style.css"))
    body = read(os.path.join(ASSETS, "body.html"))
    js = read(os.path.join(ASSETS, "app.js"))
    vendor_js = ""
    vendor_dir = os.path.join(ASSETS, "vendor")
    if os.path.isdir(vendor_dir):
        # jszip 必须先于 epub.min.js 加载：epub.js 的 UMD 包装在加载时
        # 读 window.JSZip，顺序反了会让 ePub 工厂拿到 undefined。
        def _vendor_key(fn):
            return (0 if fn.lower().startswith("jszip") else 1, fn)
        for fn in sorted(os.listdir(vendor_dir), key=_vendor_key):
            if fn.endswith(".js"):
                vendor_js += read(os.path.join(vendor_dir, fn))

    data_json = json.dumps(data, ensure_ascii=False, indent=1)
    # 知识库笔记里可能含 </script>（如 Vue SFC 代码片段），原样注入会提前闭合
    # 内联 <script> 标签，浏览器报 SITE_DATA is not defined、整页 JS 崩溃。
    # 转成 <\/script>：HTML 解析器不再当作结束标签，JS 字符串里 \/ 仍等于 /。
    data_json = re.sub(r"</script", lambda m: "<\\/script", data_json, flags=re.I)

    # 读取同步状态并注入页脚
    sync_status = "⏳ 等待首次同步"
    status_file = os.path.join(BASE, "LAST_SYNC_STATUS.txt")
    if os.path.exists(status_file):
        try:
            with open(status_file, encoding="utf-8") as f:
                for line in f:
                    if line.startswith("状态:"):
                        sync_status = line.split(":", 1)[1].strip()
                        break
        except Exception:
            pass
    updated_time = data["updated"]
    body = body.replace("{{SYNC_STATUS}}", sync_status)
    body = body.replace("{{UPDATED_TIME}}", updated_time)

    html_out = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>Weh Atelier</title>
<meta name="theme-color" content="#ffd0e2">
<link rel="manifest" href="manifest.json"><link rel="icon" type="image/png" href="assets/icon-192.png">
<link rel="apple-touch-icon" href="assets/icon-192.png">
<style>
""" + css + """
</style>
</head>
""" + body + """
<script>
window.SITE_DATA = """ + data_json + """;
</script>
<script>
""" + vendor_js + """
</script>
<script>
""" + js + """
</script>
<script>
if('serviceWorker' in navigator && location.protocol.indexOf('http')===0){ window.addEventListener('load', function(){ navigator.serviceWorker.register('sw.js'); }); }
</script>
</body>
</html>"""

    idx = os.path.join(OUT, "index.html")
    with open(idx, "w", encoding="utf-8") as f:
        f.write(html_out)
    kb_count = 0
    for k in kb:
        for g in k.get("groups", []):
            for n in g.get("notes", []):
                kb_count += len(n.get("children", [])) if "children" in n else 1
    print("✅ 网站已生成：", idx)
    print("   Weh Atelier · 个人AI工作室")
    print("   files/ 文件数:", len(os.listdir(FILES_DIR)))
    if UNKNOWN_STATUS:
        print("   [!] 有", len(UNKNOWN_STATUS), "个岗位状态未能识别，已显示为「未识别」：")
        for u in sorted(set(UNKNOWN_STATUS)):
            print("       -", repr(u))
        print("       请检查 build_site.py 的 status_key() 是否要补规则，或知识库该字段写错了。")

if __name__ == "__main__":
    build()