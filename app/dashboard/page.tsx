import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/Card";
import { PageHeader } from "@/components/PageHeader";
import { seedStore, store, notDeletedRecords } from "@/lib/store";

export default function DashboardPage() {
  seedStore();
  const records = notDeletedRecords();
  const averageScore = records.length ? Math.round(records.reduce((sum, item) => sum + (item.score ?? 0), 0) / records.length) : 0;
  const stats = [["Prompt", store.prompts.length],["案例", store.cases.length],["課程", store.courses.length],["紀錄", records.length],["語音Session", store.sessions.length],["平均分數", averageScore]];
  return (
    <AppShell>
      <PageHeader title="Dashboard" description="總覽TeachFlow AI目前資料與最近紀錄。" />
      <div className="grid gap-4 md:grid-cols-6 mb-6">
        {stats.map(([label, value]) => <Card key={label as string}><div className="text-sm text-slate-500">{label}</div><div className="text-3xl font-bold text-teach-700 mt-2">{value}</div></Card>)}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="最近案例">
          <div className="space-y-3">{store.cases.slice(0,5).map(item => <div key={item.id} className="rounded-xl border p-3"><div className="font-bold">{item.title}</div><div className="text-sm text-slate-500">{item.topic}｜{item.level}｜{item.mode}｜{item.status}</div></div>)}</div>
        </Card>
        <Card title="最近紀錄">
          <div className="space-y-3">{records.slice(0,5).map(item => <div key={item.id} className="rounded-xl border p-3"><div className="font-bold">{item.studentName}：{item.score} 分</div><div className="text-sm text-slate-500">{item.topic}｜{item.mode}</div></div>)}</div>
        </Card>
      </div>
    </AppShell>
  );
}
