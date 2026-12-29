#!/usr/bin/env python3
"""RuptureLens · independently check one downloaded event bundle with Python 3.10+.

This program reads local files and does not download anything. A local model is
optional. It can only order independent checks of the supplied numeric tables.
"""
import argparse, collections, csv, hashlib, http.client, io, json, math, os
from pathlib import Path, PurePosixPath
import re, socket, stat, statistics as stats, zipfile

def require(condition, message):
    if not condition:
        raise ValueError(message)

def number(value):
    x = float(value)
    require(math.isfinite(x), "nonfinite table value")
    return x

def read_bundle(path):
    result = {}
    with zipfile.ZipFile(path) as z:
        members = z.infolist()
        require(len(members) < 400 and sum(f.file_size for f in members) <= 170*1024**2, "archive size")
        names = [PurePosixPath(f.filename) for f in members]
        require(len(set(names)) == len(names) and names, "duplicate or empty archive")
        root = names[0].parts[0]
        require(re.fullmatch(r"RuptureLens-[A-Za-z0-9_-]{3,80}", root), "package type")
        for f, name in zip(members, names, strict=True):
            require(len(name.parts)==2 and name.parts[0]==root and name.name not in (".","..")
                    and f.filename == str(name) and not f.is_dir()
                    and re.fullmatch(r"[A-Za-z0-9._-]+",name.name), "member name")
            result[name.name] = z.read(f)
    check = result.pop("SHA256SUMS.sha256").decode().splitlines()
    sums = dict(row.split("  ",1)[::-1] for row in check)
    require(len(check)==len(sums) and sums == {key: hashlib.sha256(data).hexdigest() for key,data in result.items()},
            "checksum or file list mismatch")
    src = json.loads(result["source.json"])
    require(root == "RuptureLens-"+src["event"], "event identity")
    return result

def rows(files,key):
    return csv.DictReader(io.StringIO(files[key].decode("utf-8-sig")))

def vr(points, index):
    signal=sum(x[1]**2 for x in points)
    require(signal>0,"zero-energy waveform")
    return 100*(1-sum((x[1]-x[index])**2 for x in points)/signal)

def waveforms(files):
    traces=collections.defaultdict(list)
    for p in rows(files,"waveform-samples.csv"):
        t,obs,model,held,window=map(number,(p["seconds_from_P"],p["observed_norm"],p["fit_norm"],p["held_norm"],p["taper"]))
        require(0<window<=1.000001,"window")
        seq=traces[p["channel"],p["window"]]
        require(not seq or t>seq[-1][0],"sample time order")
        seq.append((t,obs,model,held))
    records=[]
    for c in rows(files,"channels.csv"):
        key=(c.get("channel",c.get("id")),c["window"])
        seq=traces.pop(key)
        require(len(seq)>1,"short waveform")
        value=vr(seq,3)
        delta=abs(value-number(c.get("held_sector_vr_pct",c.get("held_vr_percent"))))
        require(delta<.002,"held-out VR mismatch")
        records.append((int((number(c["az_deg"])%360)/90),c["site"],c["window"],seq,value,delta))
    require(records and not traces,"unmatched waveform")
    return records

def common(records):
    scores=[r[4] for r in records]
    return dict(windows=len(records),stations=len({r[1]for r in records}),
                samples=sum(len(r[3])for r in records),
                channel_median_held_vr_pct=round(stats.median(scores),5),
                negative_vr_count=sum(v<0 for v in scores),
                max_abs_check_difference_pct=round(max(r[5] for r in records),8))

def sectors(records):
    result={}
    for az in range(4):
        scores=[r[4] for r in records if r[0]==az]
        result[str(90*az)] = dict(windows=len(scores),median_held_pct=round(stats.median(scores),4) if scores else None)
    return result

def generalization(records):
    groups=collections.defaultdict(list)
    for _q,_s,window,seq,held,_diff in records:
        groups[window].append(vr(seq,2)-held)
    return {g:dict(median_fit_minus_held_vr_pct=round(stats.median(xs),4),n=len(xs))for g,xs in groups.items()}

def by_station(records):
    grouped=collections.defaultdict(list)
    for _,site,_,_,held,_ in records:
        grouped[site].append(held)
    vals=[stats.median(x)for x in grouped.values()]
    return dict(median_of_site_medians_pct=round(stats.median(vals),5),negative_site_medians=sum(x<0 for x in vals))

def grid(files):
    result={}
    for tag in ("seismic","joint","geodetic"):
        if tag+"-cells.csv" not in files:continue
        cells=collections.defaultdict(dict)
        for c in rows(files,tag+"-cells.csv"):
            x=cells[c["model"]];i=int(c["cell"])
            require(i not in x and number(c["area_km2"])>0 and number(c["moment_Nm"])>=0,"invalid subfault")
            x[i]=[number(c[a]) for a in ("moment_Nm","onset_s","half_s")]
        series=collections.defaultdict(list)
        for r in rows(files,tag+"-time.csv"):
            series[r["model"]].append(tuple(number(r[a])for a in ("relative_s","moment_rate_Nm_s","cumulative_Nm")))
        require(cells.keys()==series.keys()and cells,"unpaired time functions")
        result[tag]={}
        for model,vals in cells.items():
            total=sum(r[0] for r in vals.values()); history=series[model]
            require(total>0 and history[0][0]==0 and len(history)>1,"incomplete moment")
            integral=0.;last=history[0]
            for i,(t,rate,m) in enumerate(history):
                require(rate>=0 and (not i or t>last[0]),"moment rate or clock")
                integral+=.5*(t-last[0])*(rate+last[1])
                require(abs(integral-m)<=2e-7*total,"moment integral")
                last=t,rate,m
            require(abs(integral-total)<=2e-7*total,"scalar moment mismatch")
            result[tag][model]=dict(cells=len(vals),moment_Nm=total,integral_relative_error=abs(integral-total)/total)
    return result

def displacement(files):
    result=[]
    for filename in sorted(k for k in files if k.startswith("los-") and re.fullmatch(r"los-\d{3}[AD]\.csv",k)):
        residual=[];n=0
        for p in rows(files,filename):
            obs,calc,off,fit,r=map(number,[p[a] for a in ("observed_mm","elastic_mm","ramp_mm","fitted_mm","residual_mm")])
            e,north,u=map(number,[p[a]for a in ("look_E","look_N","look_U")])
            require(abs(e*e+north*north+u*u-1)<.0001 and u>0,"LOS unit vector")
            require(abs(obs-fit-r)<.00001 and abs(calc+off-fit)<.00001,"LOS residual identity")
            residual.append(r*r);n+=int(p["fit_subset"])
        require(len(residual)>n>0,"LOS selection")
        result.append(dict(points=len(residual),fit_points=n,all_cell_RMS_mm=round(math.sqrt(stats.mean(residual)),4)))
    return result

class LocalConnection(http.client.HTTPConnection):
    def connect(self):
        self.sock=socket.socket(socket.AF_UNIX,socket.SOCK_STREAM)
        self.sock.settimeout(self.timeout)
        self.sock.connect(str(self.address))

def choose(address,description,letters):
    path=Path(address)
    require(path.is_absolute()and not path.is_symlink()and stat.S_ISSOCK(path.stat().st_mode)
            and path.stat().st_uid==os.getuid(),"supply your own local inference socket")
    conn=LocalConnection("local",timeout=60)
    conn.address=path
    data=dict(messages=[dict(role="user",content=description)],temperature=0,seed=9317,max_tokens=6,grammar="root ::= ["+letters+"]")
    try:
        conn.request("POST","/v1/chat/completions",json.dumps(data,ensure_ascii=False).encode(),{"Content-Type":"application/json"})
        rep=conn.getresponse()
        require(rep.status==200,"local inference failed")
        answer=json.loads(rep.read(65536))["choices"][0]["message"]["content"].strip()
    finally:
        conn.close()
    require(len(answer)==1 and answer in letters,"model must choose one available experiment")
    return answer

def analyze(files, address=None, limit=2):
    out={"file_integrity":"pass","event":json.loads(files["source.json"])["event"]}
    if "waveform-samples.csv" not in files:
        require("channels.csv" not in files,"incomplete waveform package")
        return dict(out,waveforms="not available")
    r=waveforms(files)
    data=common(r);out["waveforms"]=data
    tests={"azimuth":("比较四个方位的通道留出 VR 中位数",lambda:sectors(r)),
           "phase":("按波窗比较全台拟合与留出预测的 VR 差",lambda:generalization(r)),
           "stations":("逐台站汇总，检查多分量台站是否影响中位数",lambda:by_station(r))}
    if "seismic-cells.csv" in files or "joint-cells.csv" in files:
        tests["moment"]=("逐候选模型检查各格地震矩之和与矩率积分",lambda:grid(files))
    if any(re.fullmatch(r"los-\d{3}[AD]\.csv",x)for x in files):
        tests["displacement"]=("复核视线单位向量与观测、模型、残差之和",lambda:displacement(files))
    done=[];log=[]
    for step in range(min(limit,len(tests)) if address else 0):
        letters="ABCDEFGHIJKLMNOPQRSTUVWXYZ"[:len(tests)]
        desc="你是地震学反演质检助手。根据以下独立计算的波形诊断选择一个下一步检验，严禁凭想象补结果。无外部机制可用。不许放宽门槛。请安排公开产品的复核次序。"
        desc+="\n原始诊断 "+json.dumps(data,ensure_ascii=False,allow_nan=False)+"\n复算历史 "+json.dumps(log,ensure_ascii=False,allow_nan=False)
        desc+="\n"+"\n".join(i+" "+v[0]for i,v in zip(letters,tests.values()))+"\n仅输出一个选项字母。"
        reply=choose(address,desc,letters)
        code=list(tests)[letters.index(reply)]
        task=tests.pop(code)
        value=task[1]();done.append((code,value))
        # Never relay a station, path, free-form source text or full observation.
        log.append(dict(step=step+1,exercise=code,choice=reply,question_sha256=hashlib.sha256(desc.encode()).hexdigest(),
                        measured_summary="已核对" if code in ("moment","phase") else value))
    done.extend((code,task[1]())for code,task in tests.items())
    out["local_choices"]=log
    out["checks"]=dict(done)
    out["meaning"]="Numerical consistency of this archive. Fault geometry and forecast skill require independent observations."
    return out

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("bundle",type=Path)
    p.add_argument("--socket",help="optional local llama.cpp Unix socket supporting constrained choices")
    p.add_argument("--rounds",choices=(1,2,3),type=int,default=2)
    args=p.parse_args()
    try:
        result=analyze(read_bundle(args.bundle),args.socket,args.rounds)
    except (ValueError,KeyError,ArithmeticError,OSError,zipfile.BadZipFile,http.client.HTTPException)as exc:
        p.exit(2,"Check failed: "+str(exc)+"\n")
    print(json.dumps(result,ensure_ascii=False,allow_nan=False,indent=2))

if __name__=="__main__":
    main()
