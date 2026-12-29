# RuptureLens · 千岛群岛南部 · us7000u727

## 15 分钟波形解

waveform-samples.csv 包含 130 个通道与波窗组合的 14682 个有效采样。按 channel 和 window 两列关联 channels.csv 的通道及波窗。seconds_from_P 以理论 P 到时为零，单位秒。taper 为时间窗权重。observed_norm、fit_norm、held_norm 为加窗后的观测、全台拟合、留出预测。三者逐通道、逐窗共用一个最大绝对值归一化，均无量纲。省略零权重样点。请勿把归一化曲线用作物理振幅或再次加窗。方差缩减率 VR = 100 × [1 − Σ(观测 − 留出预测)² / Σ观测²]，可能为负。插图仅选择代表性通道。

原始资料由各地震台网提供。请引用相应台网、实际使用的数据中心及本产品。台网代码为 AK, AU, AV, CI, G, GE, HK, II, IU, JP, KG, KR, MI, MY, PS, TW, US。台站坐标与通道输入摘要见 channels.csv。[FDSN 台网与 DOI](https://www.fdsn.org/networks/) · [EarthScope 引用指南](https://ngf.earthscope.org/ds/support/faq/37/how-do-i-cite-data-provided-by-iris/)。

## 雷达检索

search.geojson 和 search.kml 是外扩至小数点后四位的 ASF 检索矩形，坐标为 WGS84 经度、纬度。pairs.csv 为历史配对快照。覆盖率按原目标区计算，矩形与形变区、烈度边界及影像覆盖率的分母均有区别。下载的检索矩形不包含雷达原始数据。
