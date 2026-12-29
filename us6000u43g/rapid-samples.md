# RuptureLens 0.6.5 · us6000u43g

独立波形回放。处理窗截至本站发震时刻后 900 s。含 160 个波窗，29958 个加窗有效样点。以 channel 和 window 两列关联 rapid-channels、rapid-waveform-windows 和 rapid-waveform-samples 三张表。
时间轴为相对于理论 P 波到时的秒数。applied_shift_s 记录对齐修正。observed_norm、fit_norm、held_norm 分别为加窗观测、全台拟合和留出预测，三条曲线按本窗共同最大绝对值归一化。乘 solver_scale 可恢复至处理尺度。taper 已施加。曲线不是绝对地面位移。
W 为长周期窗，P 为远震 P 波，regional 为区域长周期。相同方位组同步留出，试验择优曾参考这些检验值。独立传感器验证另列。负 VR 表示误差能量超过观测能量。

rapid-review.json 保存本版 900 和 1440 s 波形回放。时间以 UTC 计，深度 km，走向、倾角、滑动角为度，矩张量为 NED 坐标的 N m。格网中的速度、时窗及节面是试验假设。mtw-fit.csv 是另一频带的 P 波试验，不能把两者留出拟合率直接相减。
台网 AK, AU, G, GE, GT, HK, IC, II, IN, IO, IU, JP, KR, MM, NK, PS, QZ, TJ, TW。引用原始台网与 RuptureLens。网络 DOI 见 https://www.fdsn.org/networks/ 。数据转载请遵循各提供方条款。
