import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Database,
  FileText,
  Gauge,
  Layers3,
  Link2,
  MonitorCog,
  Search,
  Settings,
  ShieldAlert,
  Truck,
  Wrench,
} from 'lucide-react';

const modules = [
  { id: 'overview', name: '运营总览', icon: Gauge, desc: 'Fleet Health Dashboard' },
  { id: 'health', name: '设备健康监控', icon: Truck, desc: 'Equipment Monitoring' },
  { id: 'alarm', name: '告警与事件识别', icon: ShieldAlert, desc: 'Alarm & Event' },
  { id: 'diagnosis', name: '事件诊断分析', icon: Activity, desc: 'Diagnosis' },
  { id: 'sap', name: 'SAP Nota / OM联动', icon: Link2, desc: 'SAP Integration' },
  { id: 'tracking', name: '维修活动跟踪', icon: Wrench, desc: 'Maintenance Tracking' },
  { id: 'closure', name: '事件关闭与复盘', icon: CheckCircle2, desc: 'Closure Review' },
  { id: 'analytics', name: 'PowerBI分析中心', icon: BarChart3, desc: 'KPI Analytics' },
  { id: 'integration', name: '集成架构与规则库', icon: Layers3, desc: 'Architecture & Rules' },
];

const equipment = [
  { id: 'XE-9400E-VA-032', fleet: 'Excavator', site: 'Carajás Norte', model: 'XE9400E', status: '严重', health: 62, hours: '12,480h', system: 'Hydraulic', latest: 'Hydraulic oil temperature high' },
  { id: 'XE-9400E-VA-018', fleet: 'Excavator', site: 'S11D', model: 'XE9400E', status: '关注', health: 78, hours: '9,836h', system: 'Electrical', latest: 'Battery voltage fluctuation' },
  { id: 'XDE-260-VA-076', fleet: 'Truck', site: 'Serra Norte', model: 'XDE260', status: '正常', health: 91, hours: '7,122h', system: 'Powertrain', latest: 'No active event' },
  { id: 'XDE-260-VA-041', fleet: 'Truck', site: 'Carajás Norte', model: 'XDE260', status: '异常', health: 69, hours: '10,245h', system: 'Brake', latest: 'Brake pressure low' },
];

const events = [
  {
    id: 'EVT-2026-0526-001',
    equipment: 'XE-9400E-VA-032',
    title: '液压油温连续升高',
    severity: 'Critical',
    source: 'CMA / MineCare',
    status: '诊断中',
    owner: 'CMA Analyst',
    duration: '2h 16m',
    sapNota: '10084529',
    sapOm: '40039512',
    system: 'Hydraulic System',
    rule: '油温>95℃持续30分钟，且近5日趋势持续上升',
  },
  {
    id: 'EVT-2026-0526-002',
    equipment: 'XDE-260-VA-041',
    title: '制动压力低值重复告警',
    severity: 'High',
    source: 'Telemetry Alarm',
    status: '已开Nota',
    owner: 'MCM Coordinator',
    duration: '5h 42m',
    sapNota: '10084531',
    sapOm: '待生成',
    system: 'Brake System',
    rule: '同设备同系统24小时内重复触发≥3次',
  },
  {
    id: 'EVT-2026-0526-003',
    equipment: 'XE-9400E-VA-018',
    title: '电压波动异常',
    severity: 'Medium',
    source: 'CMA Trend Analysis',
    status: '观察中',
    owner: 'Engineering',
    duration: '1d 3h',
    sapNota: '未创建',
    sapOm: '未创建',
    system: 'Electrical System',
    rule: '参数偏离基准值，暂未达到停机风险阈值',
  },
];

const kpis = [
  { label: 'DF', value: '92.8%', trend: '+1.4%', desc: '设备可用率' },
  { label: 'MTTR', value: '5.6h', trend: '-0.8h', desc: '平均修复时间' },
  { label: 'MTBF', value: '143h', trend: '+12h', desc: '平均故障间隔' },
  { label: '事件闭环率', value: '86%', trend: '+9%', desc: 'Closed Events' },
];

const timeline = [
  { time: '08:14', role: 'CMA', action: '识别液压油温异常，生成红色事件' },
  { time: '08:27', role: '系统', action: '自动关联历史案例、液压系统手册、EPC备件目录' },
  { time: '08:43', role: 'MCM', action: '确认需要现场检查，创建SAP Nota' },
  { time: '09:30', role: 'SAP', action: '生成OM并进入计划排程' },
  { time: '10:21', role: '维修班组', action: '执行检查并反馈滤芯堵塞风险' },
];

const rules = [
  { name: '红色事件识别', content: '满足安全风险、停机风险、核心参数严重超限、OEM Critical告警之一，自动标记为红色事件。' },
  { name: '告警合并', content: '同一设备、同一系统、同一故障模式在设定窗口内重复发生时，合并为同一业务事件。' },
  { name: '开单条件', content: '事件达到High及以上，或需要现场检查、备件准备、计划停机时，必须创建或关联SAP Nota/OM。' },
  { name: '关闭条件', content: 'SAP OM完成、现场释放、关键参数恢复正常、重复告警消失，并经CMA/MCM确认后方可关闭。' },
];

function Badge({ children, tone = 'gray' }) {
  const cls = {
    gray: 'bg-slate-100 text-slate-700 border-slate-200',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    yellow: 'bg-amber-50 text-amber-700 border-amber-200',
    red: 'bg-rose-50 text-rose-700 border-rose-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    purple: 'bg-violet-50 text-violet-700 border-violet-200',
  }[tone];
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${cls}`}>{children}</span>;
}

function Card({ title, subtitle, icon: Icon, children, action }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {Icon && <div className="rounded-xl bg-slate-100 p-2"><Icon className="h-5 w-5 text-slate-700" /></div>}
          <div>
            <h3 className="text-base font-semibold text-slate-900">{title}</h3>
            {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function StatusBadge({ status }) {
  const tone = status === '正常' ? 'green' : status === '关注' || status === '异常' ? 'yellow' : status === '严重' ? 'red' : 'blue';
  return <Badge tone={tone}>{status}</Badge>;
}

function SeverityBadge({ severity }) {
  const tone = severity === 'Critical' ? 'red' : severity === 'High' ? 'yellow' : severity === 'Medium' ? 'blue' : 'gray';
  return <Badge tone={tone}>{severity}</Badge>;
}

function HealthBar({ value }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-slate-800" style={{ width: `${value}%` }} />
      </div>
      <span className="text-xs font-medium text-slate-600">{value}</span>
    </div>
  );
}


function InstallPwaButton() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  if (installed) {
    return <Badge tone="green">已安装PWA</Badge>;
  }

  if (!installPrompt) {
    return <Badge tone="purple">PWA Ready</Badge>;
  }

  return (
    <button
      onClick={async () => {
        installPrompt.prompt();
        await installPrompt.userChoice;
        setInstallPrompt(null);
      }}
      className="rounded-full bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-700"
    >
      安装PWA
    </button>
  );
}

function AppShell({ active, setActive, children }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
              <MonitorCog className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-wide text-slate-900">XGSS发布端 · 设备健康与事件管理</div>
              <div className="text-xs text-slate-500">Vale Equipment Health & Event Management Prototype</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 md:flex">
              <Search className="h-4 w-4" />
              搜索设备 / 事件 / SAP单号
            </div>
            <InstallPwaButton />
            <Badge tone="blue">Demo v0.2 PWA</Badge>
          </div>
        </div>
      </header>
      <div className="grid grid-cols-12 gap-0">
        <aside className="col-span-12 border-b border-slate-200 bg-white p-4 lg:col-span-3 lg:min-h-[calc(100vh-64px)] lg:border-b-0 lg:border-r xl:col-span-2">
          <nav className="grid gap-2">
            {modules.map((m) => {
              const Icon = m.icon;
              const selected = active === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setActive(m.id)}
                  className={`group flex items-center justify-between rounded-2xl px-3 py-3 text-left transition ${selected ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-100'}`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`h-5 w-5 ${selected ? 'text-white' : 'text-slate-500'}`} />
                    <span>
                      <span className="block text-sm font-semibold">{m.name}</span>
                      <span className={`block text-xs ${selected ? 'text-slate-300' : 'text-slate-400'}`}>{m.desc}</span>
                    </span>
                  </span>
                  <ChevronRight className={`h-4 w-4 ${selected ? 'text-white' : 'text-slate-300'}`} />
                </button>
              );
            })}
          </nav>
        </aside>
        <main className="col-span-12 p-5 lg:col-span-9 xl:col-span-10">{children}</main>
      </div>
    </div>
  );
}

function PageHeader({ title, desc, tags = [] }) {
  return (
    <div className="mb-5 rounded-3xl bg-slate-900 p-6 text-white shadow-sm">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-300">{desc}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => <span key={t} className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-100">{t}</span>)}
        </div>
      </div>
    </div>
  );
}

function Overview({ setActive }) {
  return (
    <>
      <PageHeader
        title="运营总览"
        desc="面向CMA、MCM、工程部和徐工服务团队的统一业务入口，集中展示设备健康、事件处理、SAP联动和KPI表现。"
        tags={['统一入口', 'DF保障', '事件闭环', 'SAP联动']}
      />
      <div className="grid gap-4 md:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label} title={k.label} subtitle={k.desc}>
            <div className="flex items-end justify-between">
              <div className="text-3xl font-bold">{k.value}</div>
              <Badge tone="green">{k.trend}</Badge>
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card title="业务闭环主线" subtitle="异常发现 → 诊断分析 → SAP联动 → 维修跟踪 → 关闭复盘" icon={Activity}>
          <div className="grid gap-3">
            {[
              ['1', '设备监控', '实时掌握运行状态与健康分级'],
              ['2', '事件识别', '从海量告警中识别业务事件'],
              ['3', '诊断分析', '关联趋势、故障码、知识库和手册'],
              ['4', 'SAP联动', '创建/关联Nota与OM，不替代SAP执行'],
              ['5', '闭环复盘', '验证参数恢复并沉淀故障模式'],
            ].map(([n, a, b]) => (
              <div key={n} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">{n}</div>
                <div>
                  <div className="text-sm font-semibold">{a}</div>
                  <div className="text-xs text-slate-500">{b}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card title="当前重点事件" subtitle="按严重度、持续时长和DF影响排序" icon={AlertTriangle}>
          <div className="space-y-3">
            {events.map((e) => (
              <button key={e.id} onClick={() => setActive('diagnosis')} className="w-full rounded-2xl border border-slate-200 bg-white p-3 text-left hover:bg-slate-50">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold">{e.title}</div>
                  <SeverityBadge severity={e.severity} />
                </div>
                <div className="mt-2 text-xs text-slate-500">{e.equipment} · {e.status} · {e.duration}</div>
              </button>
            ))}
          </div>
        </Card>
        <Card title="系统定位" subtitle="与XGSS发布端、SAP、PowerBI的关系" icon={Layers3}>
          <div className="space-y-3 text-sm leading-6 text-slate-600">
            <p><b className="text-slate-900">XGSS发布端：</b>作为统一入口和业务体验承载，设备健康与事件管理是运营类模块。</p>
            <p><b className="text-slate-900">SAP：</b>承接正式维修通知、工单计划、执行和状态回写。</p>
            <p><b className="text-slate-900">PowerBI：</b>承接管理驾驶舱、KPI复盘和多维分析展示。</p>
          </div>
        </Card>
      </div>
    </>
  );
}

function Health() {
  const [selected, setSelected] = useState(equipment[0]);
  return (
    <>
      <PageHeader title="设备健康监控" desc="按照矿区、车队、机型、设备编号查看设备健康状态，进入单车画像后查看实时参数、历史趋势和关键部件状态。" tags={['设备总览', '单车画像', '实时参数', '健康分级']} />
      <div className="grid gap-4 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <Card title="设备列表界面" subtitle="用于快速筛选异常设备，支持矿区、车队、机型、状态筛选" icon={Truck}>
            <div className="mb-4 flex flex-wrap gap-2">
              {['全部矿区', 'Carajás Norte', 'S11D', 'Serra Norte', '仅看异常'].map((f) => <button key={f} className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50">{f}</button>)}
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr><th className="px-3 py-3 text-left">设备编号</th><th className="px-3 py-3 text-left">矿区</th><th className="px-3 py-3 text-left">系统</th><th className="px-3 py-3 text-left">健康度</th><th className="px-3 py-3 text-left">状态</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {equipment.map((e) => (
                    <tr key={e.id} onClick={() => setSelected(e)} className={`cursor-pointer hover:bg-slate-50 ${selected.id === e.id ? 'bg-slate-50' : ''}`}>
                      <td className="px-3 py-3 font-medium">{e.id}</td><td className="px-3 py-3 text-slate-600">{e.site}</td><td className="px-3 py-3 text-slate-600">{e.system}</td><td className="px-3 py-3"><HealthBar value={e.health} /></td><td className="px-3 py-3"><StatusBadge status={e.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
        <div className="xl:col-span-2">
          <Card title="单车画像界面" subtitle="设备对象是健康监控、事件、资料和SAP单据的统一主数据入口" icon={Database}>
            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="flex items-start justify-between">
                <div><div className="text-lg font-bold">{selected.id}</div><div className="mt-1 text-sm text-slate-500">{selected.model} · {selected.fleet}</div></div>
                <StatusBadge status={selected.status} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-white p-3"><div className="text-xs text-slate-400">运行小时</div><div className="font-semibold">{selected.hours}</div></div>
                <div className="rounded-xl bg-white p-3"><div className="text-xs text-slate-400">健康度</div><div className="font-semibold">{selected.health}/100</div></div>
                <div className="rounded-xl bg-white p-3"><div className="text-xs text-slate-400">关键系统</div><div className="font-semibold">{selected.system}</div></div>
                <div className="rounded-xl bg-white p-3"><div className="text-xs text-slate-400">最近异常</div><div className="font-semibold">{selected.latest}</div></div>
              </div>
            </div>
          </Card>
          <Card title="实时参数监控界面" subtitle="曲线区域用于标识阈值、异常区间和事件发生点" icon={Activity}>
            <div className="space-y-3">
              {[82, 88, 91, 94, 98, 101, 99, 96].map((v, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-10 text-xs text-slate-400">T{i + 1}</span>
                  <div className="h-3 flex-1 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-slate-800" style={{ width: `${Math.min(v, 100)}%` }} /></div>
                  <span className="w-10 text-xs font-medium">{v}℃</span>
                </div>
              ))}
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs leading-5 text-rose-700">业务规则：液压油温超过95℃并持续30分钟时，触发High/Critical级事件。</div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

function Alarm() {
  return (
    <>
      <PageHeader title="告警与事件识别" desc="系统先进行过滤、合并、分级和业务事件生成，减少告警噪声并突出高风险事项。" tags={['告警中心', '事件生成', '红色事件', '合并规则']} />
      <div className="grid gap-4 xl:grid-cols-3">
        <Card title="告警中心界面" subtitle="显示原始告警、来源、重复次数和严重度" icon={ShieldAlert}>
          <div className="space-y-3">
            {[
              ['A-30491', 'Hydraulic oil temperature high', 'XE-9400E-VA-032', 'Critical', '12次'],
              ['A-22108', 'Brake pressure low', 'XDE-260-VA-041', 'High', '5次'],
              ['A-10233', 'Battery voltage fluctuation', 'XE-9400E-VA-018', 'Medium', '3次'],
            ].map((a) => (
              <div key={a[0]} className="rounded-2xl border border-slate-200 p-3">
                <div className="flex items-center justify-between"><span className="font-semibold">{a[0]}</span><SeverityBadge severity={a[3]} /></div>
                <div className="mt-1 text-sm text-slate-600">{a[1]}</div><div className="mt-2 text-xs text-slate-400">{a[2]} · 重复 {a[4]}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card title="告警合并与事件生成界面" subtitle="同设备、同系统、同故障模式合并为一个业务事件" icon={ClipboardList}>
          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="text-sm font-semibold">合并建议</div>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <p>设备：XE-9400E-VA-032</p><p>系统：Hydraulic System</p><p>故障模式：Temperature High / Cooling Efficiency Low</p><p>建议事件等级：<SeverityBadge severity="Critical" /></p>
            </div>
            <button className="mt-4 w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">生成事件 EVT-2026-0526-001</button>
          </div>
        </Card>
        <Card title="业务规则" subtitle="事件识别阶段的核心控制逻辑" icon={Settings}>
          <div className="space-y-3">{rules.slice(0, 3).map((r) => <div key={r.name} className="rounded-2xl border border-slate-200 bg-white p-3"><div className="font-semibold text-slate-900">{r.name}</div><div className="mt-1 text-sm leading-6 text-slate-600">{r.content}</div></div>)}</div>
        </Card>
      </div>
    </>
  );
}

function Diagnosis() {
  const [event, setEvent] = useState(events[0]);
  return (
    <>
      <PageHeader title="事件诊断分析" desc="围绕单个事件建立诊断工作台，集中查看事件详情、参数趋势、可能原因、推荐动作、维修资料、备件目录和历史案例。" tags={['事件详情', '趋势分析', '诊断建议', '资料关联']} />
      <div className="grid gap-4 xl:grid-cols-4">
        <Card title="事件列表" subtitle="选择一个事件进入诊断工作台" icon={AlertTriangle}>
          <div className="space-y-2">
            {events.map((e) => <button key={e.id} onClick={() => setEvent(e)} className={`w-full rounded-2xl border p-3 text-left ${event.id === e.id ? 'border-slate-900 bg-slate-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}><div className="flex items-center justify-between"><span className="text-sm font-semibold">{e.title}</span><SeverityBadge severity={e.severity} /></div><div className="mt-1 text-xs text-slate-500">{e.equipment}</div></button>)}
          </div>
        </Card>
        <div className="grid gap-4 xl:col-span-3">
          <Card title="事件详情界面" subtitle="事件对象承载告警、参数、诊断、SAP单据和关闭验证" icon={FileText}>
            <div className="grid gap-3 md:grid-cols-4">
              <div className="rounded-2xl bg-slate-50 p-3"><div className="text-xs text-slate-400">事件编号</div><div className="font-semibold">{event.id}</div></div>
              <div className="rounded-2xl bg-slate-50 p-3"><div className="text-xs text-slate-400">设备编号</div><div className="font-semibold">{event.equipment}</div></div>
              <div className="rounded-2xl bg-slate-50 p-3"><div className="text-xs text-slate-400">当前状态</div><div className="font-semibold">{event.status}</div></div>
              <div className="rounded-2xl bg-slate-50 p-3"><div className="text-xs text-slate-400">责任角色</div><div className="font-semibold">{event.owner}</div></div>
            </div>
            <div className="mt-4 rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between gap-3"><div><div className="text-lg font-bold">{event.title}</div><div className="mt-1 text-sm text-slate-500">{event.system} · {event.source}</div></div><SeverityBadge severity={event.severity} /></div>
              <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-800">触发规则：{event.rule}</div>
            </div>
          </Card>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card title="参数趋势分析界面" subtitle="显示事件前后曲线、异常窗口和阈值线" icon={Activity}><div className="space-y-3">{[42, 48, 57, 70, 82, 96, 100, 94].map((v, i) => <div key={i} className="h-7 rounded-xl bg-slate-100"><div className="h-7 rounded-xl bg-slate-800" style={{ width: `${v}%` }} /></div>)}</div></Card>
            <Card title="诊断建议界面" subtitle="由规则库、历史案例和知识库共同支撑" icon={MonitorCog}><div className="space-y-2 text-sm leading-6 text-slate-600"><p>1. 检查散热器堵塞与风扇工作状态。</p><p>2. 检查液压油滤芯压差与油液污染度。</p><p>3. 对比过去5日同工况温度曲线。</p><p>4. 若温度未恢复，建议创建SAP OM安排停机检查。</p></div></Card>
            <Card title="资料关联界面" subtitle="统一跳转XGSS发布端资料能力" icon={FileText}><div className="space-y-2">{['故障码手册', '液压系统维修手册', '标准维修任务', 'EPC备件目录', '历史案例知识库'].map((x) => <button key={x} className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"><span>{x}</span><ChevronRight className="h-4 w-4 text-slate-400" /></button>)}</div></Card>
          </div>
        </div>
      </div>
    </>
  );
}

function Sap() {
  return (
    <>
      <PageHeader title="SAP Nota / OM联动" desc="本系统负责异常分析、诊断建议和业务事件闭环；SAP负责正式维修通知、工单计划、执行与技术关闭。" tags={['Nota', 'OM', '状态回写', '不替代SAP']} />
      <div className="grid gap-4 xl:grid-cols-3">
        <Card title="创建SAP Nota界面" subtitle="由事件分析结果生成维修通知草稿" icon={Link2}>
          <div className="space-y-3 text-sm">
            <label className="block"><span className="text-xs text-slate-500">事件编号</span><div className="mt-1 rounded-xl border border-slate-200 p-3">EVT-2026-0526-001</div></label>
            <label className="block"><span className="text-xs text-slate-500">问题描述</span><div className="mt-1 rounded-xl border border-slate-200 p-3">液压油温持续高于阈值，建议现场检查散热系统与滤芯。</div></label>
            <label className="block"><span className="text-xs text-slate-500">优先级</span><div className="mt-1 rounded-xl border border-slate-200 p-3">High / Critical</div></label>
            <button className="w-full rounded-2xl bg-slate-900 px-4 py-3 font-semibold text-white">推送至SAP创建Nota</button>
          </div>
        </Card>
        <Card title="关联SAP OM界面" subtitle="显示维修工单编号、计划时间、责任班组和执行状态" icon={ClipboardList}>
          <div className="space-y-3">{events.slice(0, 2).map((e) => <div key={e.id} className="rounded-2xl border border-slate-200 p-4"><div className="flex items-center justify-between"><span className="font-semibold">{e.sapOm}</span><Badge tone="blue">{e.status}</Badge></div><div className="mt-2 text-sm text-slate-600">{e.title}</div><div className="mt-1 text-xs text-slate-400">Nota {e.sapNota} · {e.equipment}</div></div>)}</div>
        </Card>
        <Card title="状态回写规则" subtitle="SAP状态变化驱动事件看板更新" icon={Settings}>
          <div className="space-y-3">{['Nota已创建 → 事件状态变为已开单', 'OM已计划 → 显示计划窗口和责任班组', 'OM执行中 → 进入维修活动跟踪', '技术关闭 → 进入关闭验证，不自动关闭事件'].map((x) => <div key={x} className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{x}</div>)}</div>
        </Card>
      </div>
    </>
  );
}

function Tracking() {
  return (
    <>
      <PageHeader title="维修活动跟踪" desc="该模块用于围绕事件跟踪维修进展，但不重建SAP计划与执行能力。" tags={['活动列表', '执行反馈', '设备释放', '现场协同']} />
      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="维修活动列表界面" subtitle="按事件、设备、OM和责任班组跟踪维修活动" icon={Wrench}>
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="px-3 py-3 text-left">OM</th><th className="px-3 py-3 text-left">设备</th><th className="px-3 py-3 text-left">状态</th><th className="px-3 py-3 text-left">预计完成</th></tr></thead>
              <tbody className="divide-y divide-slate-100"><tr><td className="px-3 py-3 font-semibold">40039512</td><td className="px-3 py-3">XE-9400E-VA-032</td><td className="px-3 py-3"><Badge tone="yellow">执行中</Badge></td><td className="px-3 py-3">今日 16:00</td></tr><tr><td className="px-3 py-3 font-semibold">待生成</td><td className="px-3 py-3">XDE-260-VA-041</td><td className="px-3 py-3"><Badge tone="blue">待计划</Badge></td><td className="px-3 py-3">待确认</td></tr></tbody>
            </table>
          </div>
        </Card>
        <Card title="维修活动详情界面" subtitle="记录故障类别、原因、处理动作和现场反馈" icon={FileText}>
          <div className="space-y-3">{['检查散热器外观与堵塞情况', '测量滤芯压差', '采集油样并上传附件', '反馈是否需要更换滤芯或清洗散热器'].map((x, i) => <div key={x} className="flex items-start gap-3 rounded-2xl border border-slate-200 p-3"><CheckCircle2 className={`mt-0.5 h-4 w-4 ${i < 2 ? 'text-emerald-600' : 'text-slate-400'}`} /><div><div className="text-sm font-semibold">{x}</div><div className="text-xs text-slate-500">责任：维修班组 / MCM确认</div></div></div>)}</div>
        </Card>
      </div>
    </>
  );
}

function Closure() {
  return (
    <>
      <PageHeader title="事件关闭与复盘" desc="事件关闭必须经过验证，不是SAP工单技术关闭后自动关闭。" tags={['关闭验证', '复盘', '根因分类', '知识沉淀']} />
      <div className="grid gap-4 xl:grid-cols-3">
        <Card title="关闭验证界面" subtitle="用于判断事件是否真正消除" icon={CheckCircle2}>
          <div className="space-y-3">{['SAP OM已完成', '现场确认设备释放', '关键参数恢复正常', '24小时内无重复告警', 'CMA/MCM确认关闭'].map((x, i) => <div key={x} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm"><CheckCircle2 className={`h-4 w-4 ${i < 3 ? 'text-emerald-600' : 'text-slate-400'}`} />{x}</div>)}</div>
        </Card>
        <Card title="事件复盘界面" subtitle="复盘结果进入故障模式库和知识库" icon={ClipboardList}>
          <div className="space-y-3 text-sm"><div className="rounded-xl border border-slate-200 p-3"><div className="text-xs text-slate-400">根因分类</div><div className="font-semibold">散热效率下降 / 滤芯堵塞风险</div></div><div className="rounded-xl border border-slate-200 p-3"><div className="text-xs text-slate-400">影响</div><div className="font-semibold">潜在停机风险，未形成实际长停</div></div><div className="rounded-xl border border-slate-200 p-3"><div className="text-xs text-slate-400">知识沉淀</div><div className="font-semibold">新增液压高温排查案例</div></div></div>
        </Card>
        <Card title="关闭业务规则" subtitle="用于防止事件未解决即关闭" icon={Settings}>
          <div className="space-y-3">{[rules[3], { name: '重复事件判定', content: '同设备同系统同故障模式在7日内再次发生，自动标记为重复事件并推送工程部复盘。' }].map((r) => <div key={r.name} className="rounded-2xl border border-slate-200 p-3"><div className="font-semibold">{r.name}</div><div className="mt-1 text-sm leading-6 text-slate-600">{r.content}</div></div>)}</div>
        </Card>
      </div>
    </>
  );
}

function Analytics() {
  const data = [68, 81, 72, 93, 64, 88, 76];
  return (
    <>
      <PageHeader title="PowerBI分析中心" desc="系统沉淀事件、设备、诊断、SAP单据和维修活动数据，并输出给PowerBI形成管理驾驶舱。" tags={['DF', 'MTTR', 'MTBF', '事件闭环', 'PowerBI']} />
      <div className="grid gap-4 md:grid-cols-4">{kpis.map((k) => <Card key={k.label} title={k.label} subtitle={k.desc}><div className="text-3xl font-bold">{k.value}</div><div className="mt-2"><Badge tone="green">{k.trend}</Badge></div></Card>)}</div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card title="事件趋势看板" subtitle="按日/周/月统计事件数量和严重度分布" icon={BarChart3}><div className="flex h-48 items-end gap-3 rounded-2xl bg-slate-50 p-4">{data.map((v, i) => <div key={i} className="flex flex-1 flex-col items-center gap-2"><div className="w-full rounded-t-xl bg-slate-800" style={{ height: `${v}%` }} /><span className="text-xs text-slate-400">D{i + 1}</span></div>)}</div></Card>
        <Card title="故障模式分析" subtitle="识别高频故障、重复事件和系统集中度" icon={Database}><div className="space-y-3">{[['Hydraulic', 38], ['Brake', 24], ['Electrical', 18], ['Powertrain', 12]].map(([n, v]) => <div key={n}><div className="mb-1 flex justify-between text-sm"><span>{n}</span><span>{v}%</span></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-slate-800" style={{ width: `${v}%` }} /></div></div>)}</div></Card>
        <Card title="指标口径说明" subtitle="与Vale考核模型保持一致" icon={FileText}><div className="space-y-3 text-sm leading-6 text-slate-600"><p><b>DF：</b>按设备可用时间/计划可用时间计算。</p><p><b>MTTR：</b>从维修活动开始到设备释放的平均耗时。</p><p><b>MTBF：</b>两次故障事件之间的平均运行时间。</p><p><b>闭环率：</b>已完成关闭验证的事件占全部应关闭事件比例。</p></div></Card>
      </div>
    </>
  );
}

function Integration() {
  return (
    <>
      <PageHeader title="集成架构与规则库" desc="说明设备健康与事件管理模块作为XGSS发布端统一业务系统的一部分，与SAP、PowerBI、设备数据源和资料知识库之间的数据流与业务边界。" tags={['系统集成', '业务边界', '规则中心', '数据对象']} />
      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="系统集成架构图" subtitle="原型版逻辑架构，可直接转化为PPT架构页" icon={Layers3}>
          <div className="rounded-3xl bg-slate-50 p-5"><div className="grid gap-3 text-center text-sm font-semibold"><div className="rounded-2xl border border-slate-300 bg-white p-4">XGSS发布端统一门户<br /><span className="text-xs font-normal text-slate-500">统一用户、统一设备对象、统一资料入口</span></div><div className="grid gap-3 md:grid-cols-3"><div className="rounded-2xl bg-slate-900 p-4 text-white">设备健康监控</div><div className="rounded-2xl bg-slate-900 p-4 text-white">事件管理闭环</div><div className="rounded-2xl bg-slate-900 p-4 text-white">诊断知识服务</div></div><div className="grid gap-3 md:grid-cols-4"><div className="rounded-2xl border border-slate-200 bg-white p-4">SAP<br /><span className="text-xs font-normal text-slate-500">Nota / OM</span></div><div className="rounded-2xl border border-slate-200 bg-white p-4">PowerBI<br /><span className="text-xs font-normal text-slate-500">KPI分析</span></div><div className="rounded-2xl border border-slate-200 bg-white p-4">设备数据源<br /><span className="text-xs font-normal text-slate-500">Telemetry</span></div><div className="rounded-2xl border border-slate-200 bg-white p-4">TIS / 知识库<br /><span className="text-xs font-normal text-slate-500">资料查询</span></div></div></div></div>
        </Card>
        <Card title="数据对象与接口清单" subtitle="后续可扩展成详细接口设计表" icon={Database}>
          <div className="overflow-hidden rounded-2xl border border-slate-200"><table className="w-full text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="px-3 py-3 text-left">对象</th><th className="px-3 py-3 text-left">来源</th><th className="px-3 py-3 text-left">用途</th></tr></thead><tbody className="divide-y divide-slate-100">{[['设备主数据', 'XGSS / SAP', '统一设备对象和事件归属'], ['告警与参数', '设备数据源 / MineCare', '异常识别与趋势分析'], ['事件对象', '本系统', '闭环管理主线'], ['Nota / OM', 'SAP', '维修通知、工单与状态回写'], ['KPI数据集', '本系统 / SAP', 'PowerBI分析展示'], ['维修资料', 'TIS / 知识库', '诊断建议与操作指导']].map((r) => <tr key={r[0]}><td className="px-3 py-3 font-semibold">{r[0]}</td><td className="px-3 py-3 text-slate-600">{r[1]}</td><td className="px-3 py-3 text-slate-600">{r[2]}</td></tr>)}</tbody></table></div>
        </Card>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-4">{rules.map((r) => <Card key={r.name} title={r.name} icon={Settings}><p className="text-sm leading-6 text-slate-600">{r.content}</p></Card>)}</div>
    </>
  );
}

export default function App() {
  const [active, setActive] = useState('overview');
  const page = useMemo(() => {
    switch (active) {
      case 'overview': return <Overview setActive={setActive} />;
      case 'health': return <Health />;
      case 'alarm': return <Alarm />;
      case 'diagnosis': return <Diagnosis />;
      case 'sap': return <Sap />;
      case 'tracking': return <Tracking />;
      case 'closure': return <Closure />;
      case 'analytics': return <Analytics />;
      case 'integration': return <Integration />;
      default: return <Overview setActive={setActive} />;
    }
  }, [active]);

  return <AppShell active={active} setActive={setActive}>{page}</AppShell>;
}
