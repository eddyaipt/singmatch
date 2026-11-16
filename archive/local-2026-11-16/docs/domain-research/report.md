# SingMatch 域名调研（2026-11-16，北京时间 12:31–12:45）

只做查询，没有注册、购买，也没有联系任何人。以下“未注册”指注册局 RDAP 返回 404，同时用已知已注册的域名做了对照（google.io / google.co / google.app / google.ai / wikipedia.org / google.net 都返回 200），证明查询通道本身有效。RDAP 404 不排除溢价（premium）或保留名，**价格和能否注册以注册商结账页为准**。whois 43 端口在本机网络被挡，没能用 whois 交叉核对。

## 1. 可注册情况

| 域名 | 结果 | 说明 | 证据 |
|---|---|---|---|
| singmatch.com | **已注册** | 注册商 Hefei Juming Network Technology（聚名网，国内域名投资/抢注常用平台）；注册于 2025-03-28 00:10（北京时间）；到期 2027-03-28；NS 为 ns1/ns2.judns.com；解析到 47.113.119.69（阿里云 IP 段）。主页本机和抓取服务均返回 403，看不出是否挂牌出售。【有依据：RDAP】是否在售【推测/待核】 | rdap/singmatch.com.json, dns_singmatch.com.json |
| singmatch.net | 未注册 | Verisign RDAP 404 | rdap/singmatch.net.json |
| getsingmatch.com | 未注册 | Verisign RDAP 404 | rdap/getsingmatch.com.json |
| singmatch.app | 未注册 | Google Registry RDAP 404 | rdap/singmatch.app*.json |
| singmatch.io | 未注册 | Identity Digital RDAP 404（rdap.org 无 .io 引导，直连注册局） | rdap/x_rdap.identitydigital.services_rdap_domain_singmatch.io.json |
| singmatch.co | 未注册 | .CO 注册局 RDAP 404 | rdap/x_rdap.registry.co_co_domain_singmatch.co.json |
| singmatch.org | 未注册 | PIR RDAP 404 | rdap/singmatch.org*.json |
| singmatch.ai | 未注册 | Identity Digital RDAP 404 | rdap/singmatch.ai*.json |
| voicetuner.app | 未注册 | Google Registry RDAP 404 | rdap/voicetuner.app*.json |
| voicetuner.io | 未注册 | Identity Digital RDAP 404 | rdap/x_..._voicetuner.io.json |
| voicetuneronline.com | 未注册 | Verisign RDAP 404 | rdap/voicetuneronline.com.json |
| whatnoteamising.com | 未注册 | Verisign RDAP 404 | rdap/whatnoteamising.com.json |
| matchmypitch.com | 已注册 | DropCatch 于 2026-04-11 抢注，NS 为 NameBright（典型二级市场停放） | rdap/matchmypitch.com.json |
| voicetuner.com | 已注册 | 2006 年起注册，Squarespace，2026-12-30 到期，无 A 记录 | rdap/voicetuner.com.json |

## 2. 价格（美元，参考价，结账前再看）

| 后缀 | Cloudflare 首年/续费 | Porkbun 首年/续费 |
|---|---|---|
| .com | 10.46 / 10.46 | 11.81 / 11.81 |
| .net | 11.86 / 11.86 | 12.52 / 12.52 |
| .app | 8.20 / 14.20 | 8.75 / 14.93 |
| .org | 8.50 / 11.20 | 7.98 / 11.84 |
| .co | 30.00 / 30.00 | 15.76 / 31.20 |
| .io | 32.00 / 50.00 | 28.12 / 51.80 |
| .ai | 80.00 / 80.00 | 82.70 / 82.70 |

来源：
- Porkbun 官方公开定价 API `POST https://api.porkbun.com/api/json/v3/pricing/get`（2026-11-16 抓取，porkbun_pricing.json）【有依据】
- Cloudflare：第三方汇总站 https://cfdomainpricing.com/（页面写“更新于 2026-11-15”，cfdomainpricing_snapshot.md / prices.json）。**不是 Cloudflare 官方页面**，官方价格要登录 Cloudflare 控制台后才看得到【待核】
- .ai 通常最少注册 2 年，上面是单年价格【待核】
- .app 在 HSTS 预加载列表里，必须走 HTTPS。部署在 Cloudflare 上会自动配证书，没有问题。

## 3. 商标和品牌冲突初查（不是法律意见）

- USPTO（通过 TrademarkMind 镜像，数据写明刷新于 2026-11-15）：“singmatch”和“sing match”都**没有完全相同的注册**。相近的有 SINMATCH（2001，已放弃）、SONGMATCH（Rhapsody，2012，已放弃）、SINGMATOOLS（第 28 类，已注册），以及大量 MATCH 单词商标（比如 Audiotec Fischer 第 9 类、Match Group 第 45 类）。https://trademarkmind.com/uspto-trademark-search?q=singmatch 【有依据，但只是镜像；官方 tmsearch.uspto.gov 没法用脚本查，需要人工复核】
- 新加坡公司 SINGMATCH HUMAN RESOURCES PTE. LTD.（2014 年成立，职业中介，和我们不是同一行业）https://www.sgpbusiness.com/company/Singmatch-Human-Resources-Pte-Ltd 【有依据】。它很可能和 singmatch.com 无关【推测】
- Blink 平台上有个演示项目叫 “SingMatch”（音乐识别 K 歌，0 浏览，没有上架应用商店）https://blink.new/p/singmatch-app-s7jrt95g 【有依据】。这是同一领域的同名项目，但看不出有商业使用，风险低【推测】
- 日本有一个 K 歌比赛活动叫 “Singるmatch”（sumioP 主办，2015–2017）https://sumiopianoman.wixsite.com/vividimagination/singmatch 【有依据】
- Apple App Store（美区搜索 API）：搜 “singmatch” 和 “sing match” 都没有同名应用（appstore_*.json）【有依据】。Google Play 搜 “singmatch” 也没有同名应用（play_singmatch.html）【有依据】
- 没查的：EUIPO/TMview、日本 J-PlatPat、WIPO Global Brand Database，以及普通法（未注册）商标权利。正式用之前建议请律师做商标检索。

## 4. 推荐

- **首选 singmatch.app**：和品牌完全一致；.app 本身就表示“在线工具”，对用户可信；强制 HTTPS 正好符合我们的隐私定位；首年约 8 美元，续费约 14 美元。
- **备选 1：getsingmatch.com**：.com 用户最熟悉，约 10.5–11.8 美元/年。缺点是多了个 get 前缀。
- **备选 2：singmatch.co / singmatch.io**：品牌一致，但续费 30–50 美元/年，而且 .co 容易被误输成 .com，不如 .app 划算。
- 可以顺手防御性注册 singmatch.net（约 12 美元/年），然后 301 跳转到主域名。不注册也行。
- singmatch.com 已在国内域名投资平台手里，买过来要议价，价格不确定，不建议现在追。
- voicetuner.app、whatnoteamising.com 这类关键词域名都还能注册，但精确匹配域名现在对 Google 排名基本没有加成（Google 2012 年的 EMD 更新起就弱化了这一点），还会冲淡品牌，不建议做主站。最多当跳转用，也可以不买。

## 5. 买之前请再核对
1. 在注册商的结账页确认价格是标准价，不是 premium。
2. 以后要部署到 Cloudflare 的话，可以直接在 Cloudflare Registrar 买，按成本价，DNS 也不用再迁。
3. 拿到域名后告诉我，我好让剑主把 canonical、sitemap、og 里的占位域名换掉（D2）。
