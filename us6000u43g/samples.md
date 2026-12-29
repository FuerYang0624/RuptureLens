# RuptureLens · 西藏那曲巴青县 · us6000u43g

## 15 分钟波形解

waveform-samples.csv 包含 161 个通道与波窗组合的 30484 个有效采样。按 channel 和 window 两列关联 channels.csv 的通道及波窗。seconds_from_P 以理论 P 到时为零，单位秒。taper 为时间窗权重。observed_norm、fit_norm、held_norm 为加窗后的观测、全台拟合、留出预测。三者逐通道、逐窗共用一个最大绝对值归一化，均无量纲。省略零权重样点。请勿把归一化曲线用作物理振幅或再次加窗。方差缩减率 VR = 100 × [1 − Σ(观测 − 留出预测)² / Σ观测²]，可能为负。插图仅选择代表性通道。

原始资料由各地震台网提供。请引用相应台网、实际使用的数据中心及本产品。台网代码为 AF, AK, AU, G, GE, GT, HK, IC, II, IM, IN, IO, IU, JP, KR, MM, NK, PS, QZ, TJ, TW。台站坐标与通道输入摘要见 channels.csv。[FDSN 台网与 DOI](https://www.fdsn.org/networks/) · [EarthScope 引用指南](https://ngf.earthscope.org/ds/support/faq/37/how-do-i-cite-data-provided-by-iris/)。

## 雷达检索

search.geojson 和 search.kml 是外扩至小数点后四位的 ASF 检索矩形，坐标为 WGS84 经度、纬度。pairs.csv 为历史配对快照。覆盖率按原目标区计算，矩形与形变区、烈度边界及影像覆盖率的分母均有区别。下载的检索矩形不包含雷达原始数据。

## NISAR 相对视线位移

* los-112A.csv · 112A_018 · 2026-10-19T22:59:05.500Z 至 2026-10-31T22:59:05.500Z，6883 点，拟合子集 761 点。[COMET LiCSAR](https://gws-access.jasmin.ac.uk/public/nceo_geohazards/LiCSAR_products/nisar.L/112/112A_018/interferograms/20261019_20261031)
* los-091D.csv · 091D_072 · 2026-10-18T12:32:23.500Z 至 2026-10-30T12:32:23.500Z，7041 点，拟合子集 785 点。[COMET LiCSAR](https://gws-access.jasmin.ac.uk/public/nceo_geohazards/LiCSAR_products/nisar.L/91/091D_072/interferograms/20261018_20261030)

原始 NISAR 来自 NASA 和 ISRO，干涉处理由 COMET LiCSAR 提供。使用时请引用 [Lazecký 等（2020）](https://doi.org/10.3390/rs12152430) 和源产品。这里提供 RuptureLens 的 1 km 网格派生值，投影为以震区为中心的 Lambert 方位等积投影，lon、lat 为 WGS84 角度，x、y 分别向东、向北为正。look_E、look_N、look_U 为朝向卫星的单位向量。coherence 为相干性。observed_mm 为经过筛选和相对参考处理的视线位移，朝卫星为正。位移可能包含震后运动、大气与轨道误差，不能直接解释为垂直位移。elastic_mm 为 NP2 平面 525 格试算预测，ramp_mm 为附加的长波项，fitted_mm = elastic_mm + ramp_mm。residual_mm = observed_mm − fitted_mm。fit_subset = 1 的点进入该模型拟合，空间相关使其余点也不能全部视为独立检验。此表对应 insar.png 中的平面试算，其他候选几何的检验另见联合反演章节。
