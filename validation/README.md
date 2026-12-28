# RuptureLens · GNSS and offshore validation

High-rate GNSS derivatives and figures in this directory are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Original GNSS data by Diego Melgar and Christine Ruhl (2018), version 2, [Zenodo 1434374](https://doi.org/10.5281/zenodo.1434374). We converted sensor gains, removed a pre-event median, screened components, truncated time, estimated PGD and modelled displacement and offshore waveforms. Credit the original providers and RuptureLens and identify changes. No endorsement is implied.

The magnitudes and origin catalogue are the article references from [Ruhl et al. (2019)](https://doi.org/10.1785/0220180177). The Tohoku calibration reference is 9.0. The USGS catalogue uses 9.1. Article coefficients used log10 displacement (m) and hypocentral distance (km). Published coefficients are not an independent test on the same archive. The second relation excludes the test event sequence when fitting. See scaling.json.

The denominator is 29 archive events. Each 120, 150, 180, 210 and 240 second run is retained even if unsuitable. The 240 s nested exercise with 8 eligible datasets used five outer along-strike spatial blocks and three inner blocks. The candidates span lengths 140, 290 and 560 km, rakes 60, 90 and 120 degrees, and smoothing 0.0175, 0.05 and 0.15. Coverage and observed-offset QC precede holdout. The best overall trial is not chosen by its outer score.

The 2011 source is conditional on Slab2 from USGS and an imposed thrust rake. vertices.csv and triangles.csv describe a 304-cell curved model. Each pair of triangles shares one scalar slip. Flat and curved comparisons in structure-tests.csv use a common seafloor-screened subset. The separate 290-cell and 1,278-cell comparisons should not be mixed with full curved products. Source grids describe different hypotheses. Geodetic source estimates are not a measured rupture velocity.

NOAA NDBC DART 21418 and 21413 were withheld. Times are relative to 2011-03-11T05:46:24Z. Water-column residuals use a pre-event harmonic tide estimate and a fixed pre-event median offset. The model is a finite-rise, linear, spherical shallow-water calculation using SRTM15+ V2.7 bathymetry. It omits dispersion, coastal inundation, nonlinear shallow-water dynamics, self-gravity, and elastic feedback of the water. No product is for warning, risk decisions, or coastal wave estimates.

## 复算与适用范围

### 1 Hz GNSS 定位

凯库拉地震的试验使用 [GeoNet 高频观测](https://www.geonet.org.nz/data/supplementary/gnss_high_rate_data_access) 和 NOAA CORS 归档的 GPS 广播星历及 IGS 精密轨道。感谢新西兰 GeoNet 及 NHC、Earth Sciences NZ、LINZ、NEMA 和 MBIE。GeoNet 原始资料适用其[数据政策](https://www.geonet.org.nz/policy)及[署名许可](https://creativecommons.org/licenses/by/3.0/nz/)。表内附原始地址、下载时间与 SHA-256。RINEX 解码使用日本国土地理院 RNXCMP。坐标解算使用 RTKLIB 2.4.3。这里的三分量成果及图表是处理后的派生资料。

基线首站减参照站。用各站的局部旋转矩阵将档案位移先转回地心地固坐标，再在首站 ENU 框架中相减。每分量分别减去震前 45 秒中位数，以震后 210 至 240 秒中位数比较三维阶跃。复算使用双频 GPS 无电离层线性组合、浮点模糊度、10 度高度角和天顶对流层延迟估计。发震时刻按文献的 2016-11-13 11:02:56 UTC 换到 11:03:13 GPS 时。卫星导航文件中的 GPS 时不能直接按 UTC 使用。

- `baseline-sources.json` 列出 6 站原始文件和 2 份轨道与星历的出处及处理版本。
- `baseline-series.csv` 提供测站对、定位方向、轨道与逐秒相对位移。省略无有效浮点解或少于 6 颗卫星的时刻。保留形式标准差合成值超过 0.10 m 的标志。图 A、B 在这些时刻也留空。
- `baseline-checks.csv` 保留全部 27 组对照，包括带标志的解。`complete` 为真表示从震前 45 秒至震后 240 秒的 286 个历元均通过上述筛选。`after_step_error_mm` 是复算与档案三维阶跃差的模，不代表真实位移误差上界。

两套处理共享测站。双向解使用后续观测，精密轨道与原始资料也可能延迟到达。这里没有测量业务速报延迟。

### GNSS 海啸源与独立深海站

`transfer-geometry.json` 中的每场事件包含 Slab2 曲面和切平面两种条件假设。相同水平区域内两者均需满足海底埋深条件。每个四边形拆成两个三角形，共用标量滑移，滑动角固定为 90°。位移用震后 210 至 240 秒中位数估计。单元坐标为以所列震中为原点的 WGS84 方位等距投影，向上为正，单位千米。面积和刚度用于从滑移计算标量地震矩。日本东北地震的这组模型只有 290 格。它与 `triangles.csv` 的 304 格模型采用不同支撑范围。

- `transfer-runs.csv` 是三场各五组海底形变与线性长波正演。基准用 3 km 传播格距、150 秒余弦加载、海底垂向形变及水平位移沿水深梯度的贡献。水深向下为正。采用定水深 Kajiura 近似、30 m 湿格门槛和边界吸收带。平面对照、4 km 网格、210 秒加载和忽略坡度项分别检验敏感性。静态 GNSS 无法单独恢复动态加载时间。
- `transfer-series.csv` 按原始记录时刻列出潮汐拟合与震前基线扣除后的水柱残差和模型预测，单位米。模型插值到测站观测时刻，不优化幅度或相位。相对时间零点为同一事件资料表中的发震时刻。
- `transfer-checks.csv` 列出残差文件来源、比较窗、站址和统计量。时间按样本间距加权。峰时差为预测正峰时间减观测正峰时间。各窗口的相关系数不能替代对幅度和时延的检验。

仅 `held_out` 计入主对照。伊基克的 32401a、32401b 使用同一条记录，分别测试[同期论文](https://doi.org/10.1007/s00024-014-0983-8)和 [NOAA 事件地图](https://nctr.pmel.noaa.gov/chile20140401/chile20140401-modeldata.html)标示的坐标。二者均只用于位置敏感性。伊亚佩尔震源未通过 GNSS 留区分量检验，`negative_control` 记录保留它的正演偏差。日本和智利其他位置见 NOAA NCEI 的 [2011 年日本东北站表](https://www.ncei.noaa.gov/products/natural-hazards/tsunamis-earthquakes-volcanoes/tsunamis/recent-significant-events/japan-march-2011-earthquake-dart-summary)和 [2015 年伊亚佩尔站表](https://www.ncei.noaa.gov/products/natural-hazards/tsunamis-earthquakes-volcanoes/tsunamis/recent-significant-events/chile-sept-2015-tsunami-dart-summary)。

本站只提供历史研究检验，不提供沿岸风险评估或海啸警报。紧急信息请遵循当地主管部门发布的指引。

