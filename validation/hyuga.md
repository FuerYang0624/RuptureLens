# 日向滩地震的独立台站检验

筛选范围是日本气象厅所称日向滩一带的 2024 年 8 月 8 日地震。这里使用 USGS 事件 us6000nith 的时间和位置作为已知输入，检验后续反演。最终目录位置、回放窗口和重新计算消耗的秒数，不能给出实际速报送达时间。

## 观测和数据分组

- hyuga-sites.csv、GeoJSON、KML 是同一批 65 个 GEONET 站。training 表示拟合用站，holdout 表示预留站，excluded 表示资料不完整。编号按字符串读取，保留前导零。筛选、分组和缺数记录列在 hyuga-inputs.json 中。
- 日本国土地理院的电子基准点日解采用 F5.1。d3 和 d7 各取震前、震后 3 天或 7 天，排除 8 月 8 日。先在地心地固坐标中对每个分量分别求中位数，再用震后减震前，转成测站的东、北、上分量。单位均为 mm。两种窗口共用观测，7 天差分可含震后形变。
- hyuga-raw.csv 是 30 s 原始观测的覆盖情况。hyuga-series.csv 为处理后的站间差分序列，hyuga-baselines.csv 和 hyuga-controls.csv 为位移和同一天的对照。基线相对位移的坐标原点在流动站，两站均可能运动。这里的 d3 和 d7 也先作站间差再旋转。基准试验为 10° 高度角（primary），另以 15° 复核（mask15）。同一测站参与多条基线，不能按 20 个独立样本计算不确定度。
- 地震时段的 30 s 基线采用 GPS L1/L2 消电离层组合、浮点模糊度、广播星历和双向解算。前窗 −660 至 −60 s，后窗 +360 至 +960 s。另用四个错开时间的窗估计背景。30 s 基线用于独立检查，未加入有限断层拟合。

## 几何和模型

- hyuga-mechanisms.csv 是 10、15、24 分钟波形窗的双力偶和矩张量信息。与 USGS 的角度比较按双力偶对称性取最小旋转。两个节面均保留。
- hyuga-position.csv 给出 W 相窗口水平搜索与空间交叉检验。origin 固定于目录震中，window 是较小搜索框东缘的试验格点。扩大范围后的稳定性不足以更新位置。USGS 矩心只供事后比较，未用于选点。
- hyuga-tests.csv 每行是一项预先固定的比较。横向位置、两种节面、Slab2 界面及其切平面均为候选假设。Slab2 和切平面使用相同的水平范围 120 × 80 km。NP1、NP2 另用节面矩形建模，不能将两类差别单独归因于界面曲率。正演采用 32 GPa 剪切模量。基准破裂速度 2.5 km/s，子源半持续时间 3 s，格距 4 km。细网格为 2 × 2 km，粗网格按相同范围等分为 7.5 × 8 km。
- 取 15 分钟波形解的局部滑动角，远震 P 波采用 ak135 和相对到时。wave 是 P 波约束，joint 在归一化 P 波目标上增加权重 0.30 的水平日解约束，joint0.1 和 joint1 改变权重。static 只拟合水平日解，不能独立反演破裂时间。垂向分量始终留作检验。
- wave_four_sector_vr_pct 是四个方位象限依次留出后，各台站波形方差缩减率的中位数。结果可为负。g_internal_cv_h_mm 来自拟合站内的四带复核，与首轮从未打开的外部检验站不同。
- hyuga-cells.geojson 和 hyuga-cells.kml 给出向东试移假设下 4 km 的曲面和切平面。每格由两个共用滑移量的三角形构成。经纬度按 WGS 84、度存放，深度按前三个顶点顺序列出，单位 km，向下为正。按 geometry 和 cell 分组，将面积相加，滑移量取一次。每格地震矩为 32 × 10⁹ Pa 乘以面积（m²）和滑移量（m）。仅用于几何灵敏度比较。

## 复算留站误差

用 site_id 连接 hyuga-predictions.csv 与 hyuga-sites.csv。每个 case 和 fit 应恰有 27 个不同的 holdout 站。预测值在获取这些站的日解之前封存。外部台站独立于本轮拟合，但筛选半径、波形解、窗口和训练数据均已知，因此结论只适用于这些条件。所有假设均公开，不能用留站结果反向选择发布解。

对于每一站，水平误差平方为东向残差平方加北向残差平方。对各站取平均再开平方得到 d3_h_rms_mm。用垂向单分量同法得到 d3_u_rms_mm。零位移模型和 P 波模型分别作比较。按 block 分组逐一删除整组可检验结论对空间分布的敏感性。d7 同理。

```python
import csv, math
from pathlib import Path
def read(name):
    with Path(name).open(encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))
sites = {s["site_id"]: s for s in read("hyuga-sites.csv") if s["role"]=="holdout"}
pred = read("hyuga-predictions.csv")
for fit in ("wave", "joint", "static"):
    rows = [p for p in pred if p["case"]=="window-nominal-slab" and p["fit"]==fit]
    assert len(rows)==len(sites)==len({p["site_id"] for p in rows})==27
    error = sum((float(p["pred_"+k+"_mm"])-float(sites[p["site_id"]]["d3_"+k+"_mm"]))**2
                for p in rows for k in "EN")
    print(fit, round(math.sqrt(error/len(rows)), 2))
```

## 数据署名

国土地理院「電子基準点データ」を加工して作成。派生产品由 RuptureLens 计算。日解 DOI 为 [10.57499/GSI_GNSS_2026_001](https://doi.org/10.57499/GSI_GNSS_2026_001)。见 [GSI 日解](https://terras.gsi.go.jp/pos_main.php)、[电子基准点维护记录](https://terras.gsi.go.jp/denshi_hosyu.php)、[GSI 条款](https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html)、[USGS 事件](https://earthquake.usgs.gov/earthquakes/eventpage/us6000nith)、[Slab2](https://doi.org/10.5066/F7PV6JNV) 和 [EarthScope](https://service.earthscope.org/)。
