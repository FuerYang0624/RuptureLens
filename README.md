# RuptureLens

[震源速报](https://fueryang0624.github.io/RuptureLens/) · [InSAR 数据共享](https://fueryang0624.github.io/RuptureLens/data.html) · [海啸预警](https://fueryang0624.github.io/RuptureLens/tsunami.html) · [程序下载](https://fueryang0624.github.io/RuptureLens/software.html) · [平台介绍](https://fueryang0624.github.io/RuptureLens/methods.html) · [方法检验](https://fueryang0624.github.io/RuptureLens/evaluation.html)

RuptureLens 汇集震后速报、波形反演和多源观测。本仓库存放网站和获准公开的研究成果。观测、机构估计和独立反演分开标注。请核对版本与数据时间。自动结果可能修订或撤回。请查阅相应区域主管部门的最新公报。

0.8.0 增加[破裂过程](https://fueryang0624.github.io/RuptureLens/methods.html#rupture80)。千岛群岛南部、拉特群岛和巴青三场给出两个节面的滑移分布、震源时程与不确定度，并标明等级。[InSAR 共享数据](https://fueryang0624.github.io/RuptureLens/data.html)采用统一格式。事件页可以打开本地断层模型或形变数据，与本站结果放在同一张图上，文件不会上传。

0.7.9 [震源速报](https://fueryang0624.github.io/RuptureLens/)以时间排列，提供地球定位和[2025–2026 完整目录](https://fueryang0624.github.io/RuptureLens/history.html)，提供[目录 CSV](https://fueryang0624.github.io/RuptureLens/replay/catalogue.csv)、[目录震中 KML](https://fueryang0624.github.io/RuptureLens/replay/epicentres.kml)和[数值诊断](https://fueryang0624.github.io/RuptureLens/replay/summary.json)。

0.7.7 增加[双模型复核说明](https://fueryang0624.github.io/RuptureLens/methods.html#ai77)，分开展示波形解、有限断层分辨能力与地震动估计。可分别查看 MMI、PGA、PGV、居民点估计与地震动分区 KML。

0.6.9 增加[陆地地震动估计](https://fueryang0624.github.io/RuptureLens/methods.html#motion69)。事件页提供 MMI、PGA 与 PGV 三联图、七波段 GeoTIFF、格点 CSV、KML、GeoJSON 和参数说明。台站参与情况和机构对照分别标注。

0.6.8 修订 [有限断层分析](https://fueryang0624.github.io/RuptureLens/methods.html#source68)。四震均未解析出可靠滑移分布，撤下旧候选面地图。查看[会宁波形与合成试验](https://fueryang0624.github.io/RuptureLens/evaluation.html#comparison-us7000u61t)。

0.6.7 增加 [16 例检出回放](https://fueryang0624.github.io/RuptureLens/evaluation.html#arrivals) 和 [共用台站试验](https://fueryang0624.github.io/RuptureLens/evaluation.html#independence)。[下载检出与台站复核包](https://fueryang0624.github.io/RuptureLens/intake/RuptureLens-intake.zip)。会宁早期 600 秒窗为 4 站、9 条记录，已更正表格并分别列出不同通道数和波形窗数。该窗未解出机制。

每个震例提供独立的 ZIP、图件、参数与校验清单。请在使用时列出事件号、版本、访问日期、RuptureLens 与相应数据来源。第三方数据适用原始提供方条款。验证目录的高频 GNSS 派生资料使用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，原始记录见 [Melgar 与 Ruhl（2018）](https://doi.org/10.5281/zenodo.1434374)。

[GNSS 快速解与最终解](https://fueryang0624.github.io/RuptureLens/us6000uee5.html#rapid) · [凯库拉基线](https://fueryang0624.github.io/RuptureLens/validation.html#extension) · [汤加观测](https://fueryang0624.github.io/RuptureLens/validation.html#pacific) · [花莲时序](https://fueryang0624.github.io/RuptureLens/validation.html#sequence) · [P 波与 GNSS](https://fueryang0624.github.io/RuptureLens/validation.html#joined) · [海底测站](https://fueryang0624.github.io/RuptureLens/validation.html#seabed) · [海啸源与深海检验](https://fueryang0624.github.io/RuptureLens/validation.html#dynamic)

[能登地震逐秒定位](https://fueryang0624.github.io/RuptureLens/validation.html#noto) · [波形留出检验](https://fueryang0624.github.io/RuptureLens/validation.html#noto-wave) · [原始观测取数用时](https://fueryang0624.github.io/RuptureLens/methods.html#latency)

日本海底测量由 [Yokota 等（2018）](https://doi.org/10.1594/PANGAEA.885139) 发布。验证目录说明了各组观测、坐标转换及许可。深海站历史回放与官方海啸公报分列。

Earthquake source research products. Historical replays are identified separately. These are preliminary research estimates, subject to change. For official information, consult the responsible agencies.

[勘误与问题](https://github.com/FuerYang0624/RuptureLens/issues) · [版本记录](https://github.com/FuerYang0624/RuptureLens/commits/main/)
