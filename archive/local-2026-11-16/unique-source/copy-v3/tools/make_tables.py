# Writes changed-keys.csv and key-status.csv (v3) from v2 + v3 JSON.
import csv, json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
L = ['en', 'ja', 'de', 'es']
v2dir = '../2026-11-14_210830_CST_singmatch-copy-v2'
v2 = {l: json.load(open(f'{v2dir}/{l}.json', encoding='utf-8')) for l in L}
v3 = {l: json.load(open(f'{l}.json', encoding='utf-8')) for l in L}
ks = {r['key']: r for r in csv.DictReader(open(f'{v2dir}/key-status.csv', encoding='utf-8'))}
LI_OL = ('新增+列表化', 'ol>li', '')
LI_UL = ('新增+列表化', 'ul>li', '')
R = {
 'page.sub': ('主词', 'p.hero-sub', 'en 加主词 voice tuner；ja/de/es 未改'),
 'body.h2.howTo': ('主词', 'h2', '标题含主词'),
 'body.h2.views': ('主词', 'h2', 'en/ja 含主词；de/es 未改（密度控制）'),
 'body.h2.notation': ('主词', 'h2', '仅 en 改；ja/de/es 未改（密度控制）'),
 'body.h2.tips': ('主词', 'h2', '标题含主词'),
 'body.howTo.p1': ('答案前置+列表化', 'v4 已有：引导句 p + ol.steps（splitNumberedSteps 按 1./2./3. 拆）', '以 SingMatch is a voice tuner 开头；三步保留 1. 2. 3. 标记'),
 'body.howTo.p2': ('主词', 'p', 'en/de 含主词；ja/es 措辞微调'),
 'body.views.p1': ('答案前置', 'v4 已有：table.views-table 第 1 行 td（th = view.keyboard）', '先答：键盘用来对准单个音'),
 'body.views.p2': ('答案前置', 'v4 已有：table.views-table 第 2 行 td（th = view.line）', '先答：音程线看最近 10 秒走势'),
 'body.scoring.p1': ('答案前置+列表化', '建议：引导句 p + ol.steps（把本键加入 NUMBERED_KEYS）；未接时为普通 p', '以 The match test is 开头；每题流程带 1. 2. 3. 标记'),
 'body.scoring.p2': ('引用', 'p + {cite1} 链接', '结果含义；30 cents 写成 SingMatch 自定阈值；cent 定义引 Britannica；末尾并入无音高提示与结束汇总'),
 'body.notation.p1': ('答案前置+列表化', '建议：引导句 p + ol.steps（加入 NUMBERED_KEYS）；未接时为普通 p', '先答：两种记法；两项带 1. 2. 标记'),
 'body.notation.p2': ('引用', 'p + {cite2}{cite3}{cite4} 链接', '八度号/中央 C、A4=440（ISO 16）、十二平均律、升号写法、德语 H/B'),
 'body.tips.p1': ('答案前置+列表化', 'v4 已有：ul.tips（splitSentences 按句拆，每句一条）', '4 句 = 4 条；第 1 条是最关键的建议（耳机）并含主词'),
 'body.notInVersion.p1': ('答案前置+主词', 'p', '先答：只有 voice tuner 加 match test'),
 'allowMicSteps': ('答案前置+列表化', '建议：引导句 p + ol.steps（allowMicBlock 用 splitNumberedSteps）；未接时为普通 p', '引导句含手机提示；三步带 1. 2. 3. 标记'),
 'faq.f2.q': ('主词', 'v4：details>summary>h3.faq-q + JSON-LD name', '仅 en 改'),
 'faq.f2.a': ('答案前置', 'details>p + JSON-LD text', '先答：故意不发声'),
 'faq.f3.a': ('答案前置', 'details>p + JSON-LD text', '先答分工'),
 'faq.f5.a': ('答案前置', 'details>p + JSON-LD text', 'en/de/es 改为 No, you do not need 式；ja 原已前置未改'),
 'faq.f7.a': ('答案前置', 'details>p + JSON-LD text', '先答：耳机让外放不进麦'),
 'faq.f8.a': ('答案前置', 'details>p + JSON-LD text', 'Fixed do is 式定义'),
 'faq.f9.a': ('答案前置', 'details>p + JSON-LD text', '先答：不需要'),
 'body.h2.sources': ('新增+引用', 'h2#sources（建议放在说明区之后、allow-mic 之前）', '来源区标题'),
 'footerLastUpdated': ('新增', 'footer p.footer-updated；{date} 替换为 <time datetime>', '替换 render.ts 的 LAST_UPDATED_LABEL_EN；非 en 页去掉 lang="en"'),
}
for i in range(1, 5):
    R[f'cite.{i}.label'] = ('新增+引用', 'ol>li>a 文本；也替换正文 {citeN}', '四语同值')
    R[f'cite.{i}.url'] = ('新增+引用', 'a[href]（数据，不单独显示）', '四语同值')
allk = list(v3['en'])
w = csv.writer(open('changed-keys.csv', 'w', encoding='utf-8', newline=''))
w.writerow(['key', '改动类型', '渲染方式', '改动语言', '说明', 'en_v3'])
n = 0
for k in allk:
    changed = [l for l in L if k not in v2[l] or v3[l][k] != v2[l][k]]
    if not changed: continue
    t, r, note = R[k]; w.writerow([k, t, r, '/'.join(changed), note, v3['en'][k]]); n += 1
assert not [k for k in R if k not in allk]
w = csv.writer(open('key-status.csv', 'w', encoding='utf-8', newline=''))
w.writerow(['key', 'en', 'group', 'status', 'flags'])
for k in allk:
    if k in ks:
        st = 'CHANGED-V3' if any(v3[l][k] != v2[l][k] for l in L) else 'UNCHANGED'
        w.writerow([k, v3['en'][k], ks[k]['group'], st, ks[k]['flags']])
    else:
        fl = 'SOURCE-SHARED: 四语同值' if k.startswith('cite.') else 'NEW-V3'
        if '{cite' in v3['en'][k]: fl += '; CITES'
        w.writerow([k, v3['en'][k], 'v3', 'NEW', fl])
GATES = {"chip.noUpload","body.h2.privacy","glance.inputValue","faqGated.f1.q","faqGated.f1.a","bodyGated.privacy.p1","faqGated.f4.q","faqGated.f4.a","bodyGated.scoring.rule"}
w = csv.writer(open('new-keys.csv', 'w', encoding='utf-8', newline=''))
w.writerow(['key', '所属位置', '渲染方式', '是否 gated', '四语是否同值', 'en'])
POS = {'body.h2.sources': '首页说明区之后新 H2「Sources」', 'footerLastUpdated': '每页页脚'}
for k in allk:
    if k in v2['en']: continue
    pos = POS[k] if k in POS else '首页 Sources 区第 %s 条；也用于正文 {cite%s}' % (k.split('.')[1], k.split('.')[1])
    same = '是' if len({v3[l][k] for l in L}) == 1 else '否'
    w.writerow([k, pos, R[k][1], '否' if k not in GATES else '是', same, v3['en'][k]])
print(n, 'changed rows;', len(allk), 'key-status rows')
