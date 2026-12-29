# RuptureLens · 巴青双轨检验与四震回放

[研究图文](https://fueryang0624.github.io/RuptureLens/evaluation.html#baqing) · [原事件资料](https://fueryang0624.github.io/RuptureLens/us6000u43g.html#combined)

RuptureLens-064.pdf 汇总四场历史回放，并详述巴青试验。holdout.pdf 与 holdout.png 是单独的对照图。这里的 RL15 取自主台网重新触发、重新取数的 15 分钟波形解。它和事件页早先固定的归档波形解来自不同次回放。保留两版便于追溯，不能拼接成同一条实时处理时间线。

## 数据表

- clock.csv 每场取第一版通过研究质检的解、15 分钟窗复核和 24 分钟窗复核。时间原点为 USGS 目录发震时刻。秒数分别记录波形触发、完成计算和 USGS 首个 Mww 产品更新时间。计算终点未加上网页构建或托管延迟。各机构产品的时间定义与数据覆盖不同。
- mesh.csv 每个时窗保留两个节面的波形试算和加密对照。mass_moved 反映格网间地震矩重分配。会宁只展示分辨率检验。
- planes.csv 比较所用的双力偶节面。以度表示走向、倾角与滑动角。北大只用公布角度重建双力偶，第二节面由第一节面算出。USGS 与 GEOFON 的非双力偶成分未参与矩形断层计算。
- los.csv 每行一个合格的 1 km 格点。train_track 为用于反演的轨道，held_track 为用于评分的轨道。A 对应升轨 112A，D 对应降轨 091D。x_km 和 y_km 为以 32.4529035117°N、93.8901901907°E 为中心的 WGS84 Lambert 方位等积投影东、北方向千米数。observed_mm、predicted_mm 和 residual_mm 依次为留出轨道的相对视线位移、单轨预测、观测减预测。正值向卫星。投影与事件页形变资料一致，投影中心不随波形重算移动。
- full.csv 比较四种候选机制在全部合格格点、1 km 偏移步距下的单向预测。all.csv 还列出 3 km 偏移步距与九组训练样本。选面和位置只比较单轨训练目标，再预测另一轨全部格点。不同机构只提供节面角度。本文没有重放各机构完整的有限断层产品。
- forms.csv 记录两轨各 81 个几何与位置试算。model-steps.csv 给出本地模型每轮能看到的诊断、所选试验和数值反馈。bends.csv 汇总平面对照和全部候选中训练目标最优的形状。bent-fields.csv 给出这些几何在留出轨道上的预测值。cells.csv 按训练轨道、形状和子断层编号保存四角坐标、走向、倾角、滑动角、地震矩比例与滑动量。ENU 中的 U 轴向上，地下深度用负的 U 表示。
- SHA256SUMS.sha256 列出每个独立文件的摘要。所有 CSV 使用 UTF-8。分数相同的候选按原先列定的顺序选择。重算舍入差异应结合精度判断。

## 复算

先核对两个轨道的样本数。升轨 6883，降轨 7041。按 held_track 分组，记每行观测为 y，预测为 p，残差为 r = y − p。

- RMSE = sqrt(sum(r²) / n)，单位 mm。
- VR = 100 × [1 − sum(r²) / sum(y²)]，单位 %。负值说明该模型在留出轨道的均方误差超过零位移。训练表中 VR 使用加权、消除趋势后的训练能量。两者分母不同。
- 用 all.csv 的 train、test、family、step_km、lattice 确认方案。主比较取 step_km = 1、lattice = all、family = RL15。xiyj 表示 x 和 y 的公里坐标对 3 取余分别为 i 和 j。每次只稀疏训练集，评分集不变。九组试验有空间相关，取值范围不能当作误差条。
- 以 COMET LiCSAR 的解缠相位、相干度和指向卫星单位向量为基础。两幅图独立在 80 至 132 km 的参考环带估计基面。近场只保留已连通、相干度至少 0.5、相位绝对中差不大于 2.5 rad、距投影中心不超过 48 km 的格点。拟合中的常数和斜坡只在训练轨道内估计。留出轨道的近场位移不参与几何或趋势拟合。预测与观测使用相同的外环基准。两轨在不同日期采集，可能包含震后位移、大气与解缠误差。
- 矩形半空间格网 15 × 5，沿走向每格 7 km，每格垂向跨 5 km，顶深 0.15 km，参考地震矩 10^(1.5 × 7.0 + 9.1) N m，泊松比 0.25，刚度 32 GPa。两节面上缘横向平移 −30 至 30 km，正向指向下倾方向。求相同滑动角下的非负地震矩比例 x。目标为归一化误差加 0.16 倍相邻格比例差平方和与 0.09 × (sum(x) − 1)²。objective 为相应惩罚后训练 VR。弯折试验用相对面积校正平滑项。
- 弯折试验固定各方向独立选出的平面，围绕训练最优偏移每公里平移一次，共 9 个位置。9 种几何包括平面、两种倾角变化、两种单折点、两种双折点与两种组合。每一方向先由本地模型根据单轨训练诊断安排两轮复算，再补齐其余几何。两路方案都固定后再评估留出误差。弯折只改善了训练拟合，保留为对照，不据此指定真实断层。

## 来源

- [COMET LiCSAR](https://comet.nerc.ac.uk/comet-lics-portal-product-details/) 处理的 NISAR 雷达数据。升轨 112A_018 为 2026-10-19 至 2026-10-31。降轨 091D_072 为 2026-10-18 至 2026-10-30。这里提供研究派生格点。原始影像和处理产品的使用条件见相应数据源。
- [USGS ComCat](https://earthquake.usgs.gov/earthquakes/eventpage/us6000u43g/moment-tensor)、[GEOFON](https://geofon.gfz.de/data/alerts/2026/gfz2026usgs/mt.txt)、[北京大学地球物理震源学组](https://pku-geophysics-source.group/htmls/20261023Xizangnaqu.html)。
- [EarthScope](https://service.earthscope.org/fdsnws/dataselect/1/)、各地震台网、[Pyrocko Okada](https://pyrocko.org/docs/current/library/reference/pyrocko.modelling.okada.html)、[cutde](https://github.com/cutde-org/cutde)。
