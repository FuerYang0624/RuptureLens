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

### 远震 P 波与陆上 GNSS 联合试验

从同一档案的 8 场逆冲假设筛选样本起步。日本东北、伊基克、伊亚佩尔用于开发，随后按已保存的方案加入另外五场。全部属于事后研究。使用 [Ruhl 等（2019）](https://doi.org/10.1785/0220180177) 提供的发震时间、位置和深度，震级未写入目标函数。高频位移使用 [Diego Melgar 和 Christine Ruhl（2018）](https://doi.org/10.5281/zenodo.1434374) 的 v2 归档。波形来自 [EarthScope FDSN](https://service.earthscope.org/fdsnws/dataselect/1/) 与相应台网，台站和通道见 `joined-p.csv`。重复利用台网波形前请查阅各台网条款并引用其 DOI。此处不分发原始波形。

- `joined-events.csv` 列出 8 场地震。茨城另保留一条补查记录，不重复计数。`joined-p.csv` 保存通过或未通过检查的通道标识、震中距、震相窗、信噪比、站点留出结果和输入摘要。P 取带极性的远震垂直分量，最长用震后 900 秒记录，保留 PP 前安全间隔。各道无自由调时或调幅。GNSS 取震后 210–240 秒三分量中位位移。资料到达时刻未知。
- `joined-validation.csv` 每个可算事件有 7 行。对初始范围 D0 的曲面和切平面各做仅位移、仅 P 波与等权联合 3 次对照。另以 nested 标识按内部交叉检验选参的联合解。所有留出值按站拼接后统一求 VR，方程为 100 × (1 − 残差平方和 / 观测平方和)。GNSS 列同时给出整体与分量。P 波另给各站 VR 中位数和余弦相似度。弱分量 VR 对微小误差很敏感。
- `joined-folds.csv` 给出五组外层留出和全数据解。GNSS 按走向分区，P 波按连续方位分区。每次保留其余四组做内部选择，再预测被留出组。完整解用五组作内部选参。分组前已按全资料筛站，PGD 提供共用范围，不能解释成完全独立的前瞻试验。`joined-gnss.csv` 列出各站的测量、全数据拟合、留出预测、相邻时窗差及噪声量。
- `joined-method.json` 保存区域、候选集、数据来源和摘要。`joined-coverage.csv` 以直达 P 走时检查每个时间脉冲的起始、峰值、终止能否落入各台窗终点以前，所列百分比按地震矩加权。这是必要条件，不能单独证明时间分辨率。
- `joined-triangles.csv` 包含两场基准曲面全部三角形，`joined-dense.csv` 为网距减半并放开子格独立滑移的对照。`joined-spacing.csv` 区别仅细分几何和同时增加滑移自由度。KML 与 GeoJSON 是基准曲面的贴地投影，不能用其水平面积代替断层面积。
- 三角形顶点经纬度按 WGS84，局部东、北坐标由震中方位等距换算，深度向下为正。两个三角形合成一格并共用滑移，倾角与面积分别计算。刚度 32 GPa，泊松比 0.25。以每个三角形的面积乘刚度和各脉冲滑移得地震矩。`joined-time.csv` 每 0.25 s 记录瞬时矩率与解析积分的累计矩。以 onset 为起始，半宽 h 为 8 s，中心在 onset + h。每个脉冲的矩率为 M₀ × max(0, 1 − |t − onset − h| / h) / h。分位时刻以解析积分求根。
- `joined-balance.csv` 与 `joined-balance-folds.csv` 是看到基准结果后执行的敏感性试验。按训练分量平衡能量，另试 75°、90°、105° 滑动角。保留各震例的退化结果。上述 GNSS 派生数据、模型与图件按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供。请保留原始作者、链接、改动和本页署名。

### 日本东北的海底 GNSS-A

原始海底资料由 Yusuke Yokota、Tadashi Ishikawa 和 Shun-ichi Watanabe（2018）整理，见 [PANGAEA 885139](https://doi.org/10.1594/PANGAEA.885139) 和[配套论文](https://doi.org/10.1038/sdata.2018.182)。本次选用的 PANGAEA 数据文件许可为 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。资料来源、文件摘要和坐标转换见 `seabed-source.json`。日期转成 ISO 格式，地心坐标转为经纬度与椭球高，取资料提供的专用同震向量，按其参考位置定义东、北、上。海底阵列配置可能更换，未将不同阵列的两次解直接相减。延迟 16–38 天的测量可能包含震后形变。

`seabed-sites.csv` 与 `seabed-tests.csv` 检验没有使用海底位移的六种震源，分别评价弹性平面与接收点高程假设。`seabed-update.csv` 与 `seabed-update-sites.csv` 是后续重算，采用前者的自由表面近似。固定原几何与时间参数，海底权重 0、0.1、0.25、0.5。水平误差为东、北残差平方和除以站数再开方。leave_site_out 每次留出一处海底站，in_sample 用全部站，short_interval_model 仅保留 21 天内的测量。陆上 GNSS 与 P 波的留出试验纳入全部海底站。两类留出分开评价。

### 时变破裂和深海 DART

`dynamic-runs.csv` 给出 40 组正演。`dynamic-tests.csv` 有 92 行，含 24 行坐标冲突对照、26 行伊亚佩尔反例。`dynamic-series.csv` 按原始采样时刻对齐，残差为计算减观测。`dynamic-method.json` 记录 [NOAA NDBC DART](https://www.ndbc.noaa.gov/dart.shtml) 原始文件与处理方式。站位争议和时间窗沿用上节约定。历史站点结果在设计后续试验时已知，深海水柱没有进入滑移反演、调时或调幅。网格间的差异为数值敏感性，不能当作完整的不确定度。

带有 `-source.nc` 的文件是联合选参基准模型的源区网格，NetCDF 经典格式，纬度由南至北，经纬度为格点中心。east、north、up 是弹性自由表面位移，正方向为东、北、上。eta_equivalent 为时变强迫逐项累加的等效水源，单位均为米。wet 为 1 代表地形平均后水深至少 30 m，其余格点的等效源为 0。边缘 110 km 以余弦渐消，传播计算范围大于输出源区。等效源包括垂向项与水平位移沿水深梯度的投影，再经过等效水深传递滤波。部分变量读取示例为 `gmt grdinfo 'Tohoku2011-source.nc?eta_equivalent' -L1`。

时变加载保留各脉冲的局部时间，按相邻两箱分摊，保持总滑移与一阶时间矩。统一加载为全区 150 秒半余弦。积分基于线性浅水方程与球面格距，不计算淹没、频散、自引力或弹性反馈。海底位移、等效源、模拟自由表面和实测水柱残差含义各异。仅供历史震例研究，不用于预警、疏散或沿岸灾情判断。

## 0.4.1 版的高频 GNSS 记录检查

在 29 场地震的 2,736 组三分量记录中，逐窗检查供估值使用的原始单站位移。当东、北、上三个分量同时保持完全相同的数值，且持续至少 5 秒并覆盖至少 6 个历元时，把相应站窗标记为信息不足。这是数据质量筛选规则，无法仅凭恒值判断成因。每次检查只使用震前 45 秒至当前截止时刻的数据。

- `constant-enu.csv` 列出三组记录、重复区间和不再参与估算的窗口。CONZ 在 20 到 25 秒重复，MRBL 从 28 秒开始重复，VIMA 从 310 秒开始重复。后两组一直延续至 480 秒检查上限。
- `pgd-validation.csv` 与 `scaling.json` 已在筛选后重做序列留出。240 秒有 22 场达到最低估算台数，震级绝对误差中位数为 0.237。台数达标并不保证估值稳定。早期窗口没有利用后续恒值预先剔除台站。
- `all-windows.csv` 更新了马乌莱与凯库拉各五个时间窗。它们仍不满足曲面震源反演条件。伊亚佩尔的 240 秒窗口未受 VIMA 在 310 秒以后的恒值影响。
- `baseline-checks.csv` 中的 `complete` 只描述本站解算。字段 `reference_window_ok` 检查参考记录，`in_screened_summary` 要求双方通过。每种处理的 9 条基线中有 7 条可比较、5 条双方均通过。涉及 MRBL 的各项原始差值为追溯保留，不作为定位质量统计。其原始接收机载波观测和公开位移处理序列分开核查。

本次修订不改变四场中国及环太平洋地震回放产品，也不改变此前给出的 240 秒联合反演和海啸源对照。数据归属及 CC BY-SA 4.0 许可见上文。



## 1 Hz 载波相位历元差

凯库拉地震的九条 GPS 基线与前一组 RTKLIB 计算共用测站和原始观测。图中的线段连接测站，用于标示相对位移的两个端点。GeoJSON 与 KML 采用 WGS84 经纬度。它们不描述断层或破裂边界。单站原始 RINEX 与星历链接见 `tdcp-sources.json`。坐标来自文件头，便于辨识测站，不用于坐标基准的高精度传递。

- `tdcp-baselines.csv` 共有 324 行，列出九条基线、三个截止时刻、三组卫星产品及四种处理。`dual` 为主解，`dual15` 将高度角下限提高到 15°，`L1` 只使用 L1 求解，`dual_raw` 保留趋势。`selected_challenge` 标出本地 Qwen 选择的复算项。选项固定后再打开公开位移对照。`over_noise` 表示超过震前噪声筛选线。`consistent_after_challenge` 还要求主解与追加复算相符。两者均不得直接当作震源反演的使用许可。
- `tdcp-controls.csv` 记录 1,296 个震前对照。`tdcp-waveforms.csv` 是主解有连续计算结果的七条基线逐秒相对位移，共 6,006 行，时间取 −45 至 240 秒。两个 MRBL 对照的三分量具有恒值片段，参考列留空。两个涉及 KAIK 的计算缺连续双频观测，保留失败原因。未用插值跨越掉锁。
- 对每个站分别求单星双频 GPS 载波观测的历元差，联合估计地心三维增量与接收机钟差。将两站序列转换到同一地心坐标系后相减，投影到第一站的东、北、上坐标轴。以震前 45 秒的分量中位数归零。两站都可能运动。共同的真实运动也会被消去，结果不得用作绝对峰值位移。
- 以 Melgar 与 Ruhl 档案中同两站的向量差作参考。`rms3d_mm` 采用从 0 秒至截止点的三分量残差平方和除以历元数，再开平方。`offset_difference_norm_mm` 比较最后 30 个样本的分量中位数向量。240 秒表格的 `difference_inclusive_mm` 另列第 210 至 240 秒共 31 个样本的结果，以便对照旧表。前向与双向 RTKLIB 结果重取同一 30 秒末段。这里报告两种处理的差值，同一测站参与多条基线，不能按独立样本统计。
- 240 秒时有五条基线可以比较。广播星历下 LKTA–WEST 的三分量峰值小于最大对照的两倍，保留该行并标记。整组中位数仍采用五条共同基线，避免按结果挑选。后处理 IGS 与 CODE 轨道和钟差须在归档后才能使用。

GeoNet New Zealand、NOAA CORS、International GNSS Service、CODE 与 Scripps 提供观测和卫星产品。高频位移对照引用 [Melgar 与 Ruhl 的数据](https://doi.org/10.5281/zenodo.1434374)与[文章](https://doi.org/10.1785/0220180177)。RuptureLens 对坐标系、时刻、基线、单位及取样做了转换，并重新处理原始卫星数据。相关派生数据和图件按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 分享。原始数据使用条件见各来源及 [GeoNet 政策](https://www.geonet.org.nz/policy)。


## 站网基准与震源反演

[图与结果](https://fueryang0624.github.io/RuptureLens/validation.html#datum)取自六场历史地震。每场都对比 Slab2 曲面和当地切平面。这里固定破裂速度为 2.5 km/s，滑动角为 90°，采用同一初始范围和一个时间窗。上节的嵌套检验允许更多参数变化。两组检验应分开读。

### 计算方法

GNSS 使用高频记录中震后 210 至 240 秒各分量的中位数，P 波使用各站最晚不超过震后 900 秒的有效记录。每个单元的非负滑移量为待求参数，地震矩由单元面积、滑移量和 32 GPa 剪切模量计算。除 P 波单独试验外，主对照对两类资料按训练部分的加权能量分别归一，各占一半。水平分量的系数为 1，垂向为 0.5，35 km 范围内的台站密度和 20° 方位段内的波形密度用于调整观测权重。

- `fixed` 直接使用档案的东、北、上位移。`relative` 在相同资料和断层上另估一组地心地固坐标系的三维平移量。对每站使用自己的旋转矩阵，将共同平移转换到当地东、北、上方向。每个留出组合只用训练站消除平移参数，对观测、格林函数和归一化能量应用同一加权投影。每站仅计一次。
- 每次同时留出一组沿走向相邻的 GNSS 站和一组方位相邻的 P 波站，共五组。图中 GNSS 分数用断层模型本身预测未参与拟合的原始位移。另列加回训练站平移量后的分数。台站筛选和最初断层范围沿用既有试验，仍受全网资料影响，不能视为对新地震的独立检验。
- `plus` 和 `minus` 给同一组 GNSS 记录人为叠加正或负的地心平移向量（0.05，−0.03，0.08）米，单独检验算法。`P` 保持相同断层而仅拟合 P 波。其余命名为本地模型选择的附加复算。`vertical` 为垂向权重，`balance` 为 P 波权重，`uniform` 为站密度权重的幂，0 表示移除密度修正。模型没有改动主方案或根据检验分数指定首选解。
- 使用地心坐标的加权法方程另行复核训练残差、平移量、非负最小二乘的最优性条件、地震矩及留出预测。该核算和原求解共用物理算子。相干的实际地壳运动、共同定位误差和震源模型偏差都可能投影到平移量上。由这组平移量无法单独识别台站误差。

### 数值文件

- `frame-trials.csv` 按事件、几何、试验列出 132 组结果。`gnss_vr_pct` 和 `P_vr_pct` 为留出残差按原始观测能量合并后的方差削减率，即 100 × (1 − 残差平方和 / 观测平方和)。`with_translation_vr_pct` 以预测加上训练站估得的平移量对照输入，含注入试验对应的输入平移。`mw` 使用全部参加本轮的台站求解。
- `frame-fits.csv` 为 792 次拟合。`omitted` 为 1 至 5 中的留出组，`none` 为全资料解。`fraction_retained` 是投影后仍保留的加权 GNSS 能量比例。单位包括米、牛米和秒。
- `frame-gnss.csv` 为 1,242 条站次的三分量位移。`observed` 是档案位移，`source` 是留出预测，`including_translation` 为叠加训练站平移后的预测。`frame-p.csv` 为 1,518 条波形通道的留出得分。两张逐站表只包含不加人为平移的 `P`、`fixed` 和 `relative`。不同试验中重复出现的台站不能当作新增观测。
- `frame-sources.json` 记录时刻、资料、方案、附加试验、文件指纹与核验结果。另有 `frame-change.pdf` 和 `frame-change.png`。

高频位移来自 [Melgar 与 Ruhl 的公开资料](https://doi.org/10.5281/zenodo.1434374)。另用 [EarthScope FDSN](https://service.iris.edu/) 的波形和 [USGS Slab2](https://doi.org/10.1126/science.aat4723) 的板片几何。RuptureLens 对数据进行了筛选、坐标和时间处理并重新反演。这组派生资料和图件按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 分享，不作预警用途。



## 凯库拉与汤加的 GPS 处理对照

[凯库拉扩展基线](https://fueryang0624.github.io/RuptureLens/validation.html#extension) · [汤加测站和时窗](https://fueryang0624.github.io/RuptureLens/validation.html#pacific)

这两项试验检查从原始接收机记录到位移时序的处理。地震发生后先看观测时刻和卫星几何，再看相位解算是否连续、不同处理之间能否复现。它们不进入四场地震的速报，不提供面向公众的预警。

### 2016 年凯库拉地震

另外检索 18 站，其中 15 站在试验前确定为比较对象。每站分别与 WEST、YALD 做差。HIKB 的观测时段没有覆盖震时，保留两条缺失基线。CHTI、BLUF、AUKT 三站只列覆盖情况，其中 CHTI 同样缺震时资料。图中三角为 15 个比较站，方形为两个参照站。震中和 UTC 零点沿用对照档案。图为以该震中为中心的方位等距投影，两幅地图使用同一坐标系。地形为 SRTM15+。

| 文件 | 如何使用 |
|---|---|
| `extension.pdf` 与 `extension.png` | 左图看站点分布，右图横向比较同一站换参照站后的均方根差 |
| `extension-sites.csv` | 接收机坐标、首末 GPS 时刻、全天文件实际历元数及目标窗缺口。覆盖起止之间也可能有缺测 |
| `extension-tests.csv` | 30 条计划基线 × 3 组星历 × 4 种设置 × 3 个时窗，共 1,080 行，含未通过和缺失项 |
| `extension-waves.csv` | 主方案 28 条可比基线、3 组星历、每组从 −45 秒到 240 秒共 286 个时刻，24,024 行。单位为米 |
| `extension-summary.csv` | 60、120、240 秒的同组比较，分别列出两参照站和合计的中位数 |
| `extension-source.json` | 原始 RINEX 链接与校验值、算法、时间定义和试验清单校验值。参照站、卫星产品见同目录 `tdcp-sources.json` |

坐标轴取第一站的东、北、上。先将两个站的向量放到同一坐标系再相减，各分量减去震前 45 秒的中位数。参照站也会运动。时序差为震后 0 秒至该窗结束的三分量差向量长度的均方根。末段差先在各自最后 30 个时刻逐分量取中位数，再求三维向量差的模。对照档案与本次计算使用相同观测。基线共享测站，不能按独立误差处理。

`primary_intersection` 为 1 的主方案基线在该时长下三组卫星产品均有完整对照。未通过筛选的可比项同样计入中位数。`control_a_mm` 到 `control_d_mm` 的中心分别移到震前 964、723、482、241 秒。至少三个有效对照才可比较。`screened` 表示主检验，`consistent` 同时检查模型另选的一组设置。表中空白为不适用或资料不足。阈值及参数容差见 `extension-source.json`。三种产品的 240 秒时序差中位数为广播星历 16.72 mm、事后 IGS 12.46 mm、事后 CODE 12.41 mm。

资料由新西兰 GeoNet 及其资助方 NHC、Earth Sciences NZ、LINZ、NEMA 和 MBIE 提供。卫星产品来自 IGS、CODE、NOAA CORS 和 Scripps。[Melgar 与 Ruhl 的公开档案](https://doi.org/10.5281/zenodo.1434374)提供对照时序，本文进行了坐标旋转、站间差分和统计。涉及该档案的派生数据按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 共享。

### 2025 与 2026 年汤加地震

星号和时间零点来自 USGS ComCat 的 [2025 年 3 月 30 日事件](https://earthquake.usgs.gov/earthquakes/eventpage/us7000pntq)和 [2026 年 3 月 24 日事件](https://earthquake.usgs.gov/earthquakes/eventpage/us7000s789)。这两次用于测试资料和计算流程。图件采用等距圆柱投影，标准纬线为南纬 19.6°，北向朝上。图中两年共用的 TONG 用一次标记，原坐标在文件中分别列出。

| 文件 | 如何使用 |
|---|---|
| `pacific.pdf` 与 `pacific.png` | 站位、NIUM 上分量及各时窗三维峰值占对应噪声筛选线的百分比 |
| `pacific-files.csv` | 8 个 15 分钟分片的公开地址、文件校验值、历元和时刻。较早的震前文件可以有负的时间差 |
| `pacific-tests.csv` | 24 组单站和站间试算。主解和本地模型选出的第二种设置都参与检查。`peak_s` 为峰值相对发震时刻的秒数。`at_last_epoch` 标记是否在窗末 |
| `pacific-methods.csv` | 四种设置的 96 个结果，含 8 个不完整解。`min_gps` 为目标窗内逐秒合格卫星数的最小值 |
| `pacific-components.csv` | 每站每种设置最长合格窗的连续三分量序列，共 5,880 个时刻，单位为毫米。截断后未插值 |
| `pacific-longer.csv` | NGL 五分钟坐标和日坐标的 30 组前后对照，震后中位数减震前中位数。单位为毫米 |
| `pacific-sites.kml` 与 `pacific-sites.geojson` | 仅含两个目录震中和三个事件对应的站点。无位移箭头或危险范围 |
| `pacific-inputs.json` | 目录、轨道和钟差版本，采样、漂移与 Qwen 复算选择，测站和资料来源 |

主方案为双频无电离层组合，高度角下限 10°。比较用 15°、不去线性漂移、只用 L1 求解。L1 仍使用双频检查。主方案的筛选线取 30 mm 和最大震前对照峰值两倍中的较大者。参照站可能运动，站间峰值不约束绝对位移。Qwen 仅选择复算方法。数值由解算器计算，是否符合检验由程序复核。对照窗和目标窗长度一致，不同窗可能共用拟合时段。

2025 年 NIUM 一个原始分片缺 29 个历元，仍有三个完整对照。240 秒事后精密解在末端达到最大值。保留漂移和单频复算均未过各自筛选线。2026 年 TONG 在两个 240 秒主解中均有 16 个不合格历元，最少仅余 5 颗 GPS 卫星，低于所需 6 颗。五分钟坐标也缺足够的震前记录。文件结束不代表运动停止。峰值、末段变化和永久位移必须区分。

NGL 日解先剔除地震所在 GPS 日，分别比较前后 3、5、7、10 天。去趋势版用前 65 天到前 8 天的 Theil–Sen 斜率。五分钟解排除发震前后各 15 分钟，比较前后各 60、120、180 分钟。不同时间尺度和同一接收机的处理存在关联。原始文件的存储时刻、下载时刻及事后精密产品的可得时刻不同。

[Geoscience Australia](https://www.ga.gov.au/scientific-topics/positioning-navigation/positioning-australia/geodesy/gnss-networks/data-and-site-logs) 和参与台网提供 1 Hz 原始 RINEX 观测，按 [CC BY 3.0 AU](https://creativecommons.org/licenses/by/3.0/au/) 标示来源。本站解压、筛选、差分、旋转并统计，未重新托管 RINEX 文件。五分钟解及日解来源为 [Nevada Geodetic Laboratory](https://geodesy.unr.edu/)，引用 [Blewitt、Hammond 与 Kreemer（2018）](https://doi.org/10.1029/2018EO104623)。广播导航电文来自 NOAA CORS。事后 CODE 精密轨道和 5 秒钟差来自 Scripps 镜像。计算使用 RTKLIB 2.4.3 和 RuptureLens。



## 多震时窗与观测边界

[花莲与太平洋跨日记录](sequence.md)包含五分钟坐标、日解、同窗地震目录及逐秒观测的处理与引用说明。


## 2024 年能登半岛地震

[逐秒 GNSS、时标检查与波形回放](noto.md)。数据由 RuptureLens 基于日本国土地理院 2025 年公开成果加工。详见 [原数据](https://doi.org/10.57499/RESEARCH_2025_017)。此项与此前 29 例检验分开。


## 观测和计算耗时

[五次 1 Hz 取数试验](latency.md)记录数据归档、接收和复核的时间差。五次均为通信测试，没有对应的地震或海啸事件。
