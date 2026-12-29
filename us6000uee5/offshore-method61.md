# us6000uee5 · 深海传播对照

0.6.5 更正。JAGURS 海陆边界改用负值标记干格点。旧版把干区写为 0，部分海陆相邻格点的通量未闭合。请停用旧档案中同名传播结果。

震源取自早期回放的单时窗 900 s 模型，与 offshore-traces.csv 使用的新版多时窗模型不同。每个节面独立传递到 JAGURS-D 0704（JAMSTEC，MIT）。固定版本 https://github.com/jagurs-admin/jagurs/tree/479772b17e4acb51754d9886d128ccd7b7fa34ec 。计算域以独立波形定位为中心，南北格距 4 km，时间步 3 s。地形为 SRTM15+ v2.7，使用 3 × 3 子网格均值，水深小于 30 m 的格点封闭。按 3 s 时箱和反演半宽分配每个单元的运动，计及水平位移的坡度项、代表水深的 Kajiura 滤波和分步加载。long 为线性浅水方程，bq 为频散对照，均不计算沿岸淹没。

offshore-curves61.csv 的 model_elapsed_s 为波形发震时刻之后的秒数。每行一组海面高度，单位 m，不是底压实测。offshore-checks61.csv 列出站位与窗口，峰值为计算全长内绝对值最大值，评分只用规定窗口。深海水柱实测只在两组模拟完成后读取。按震中距选择 80–670 km 内最多六个模型水深至少 600 m 的站点。窗口由距离决定，与其他试验的时间范围不同。未按观测选择假设，未为提高相关性平移或缩放。

station 坐标来自 NDBC 站表。按 UTC 将 pressure.csv 归档中的去潮残差与计算配准。只接受连续、震前有基准的高频记录，并扣除震前参考中位数 before_reference_m。r 为线性相关，rmse_mm 为均方根误差。等效水柱与正演海面高度有物理差别。compared 表示满足采样条件，不能单凭相关性把扰动归为海啸。not_received 与 no_continuous_minute_series 均不评分。无观测不能推出无海啸。
