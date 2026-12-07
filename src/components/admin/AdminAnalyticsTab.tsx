import { useMemo, useState } from 'react';
import { BarChart3, Info, MessageCircle, MousePointerClick, RefreshCw } from 'lucide-react';
import type { Course } from '../../data/courses';
import type { ClickEventRecord } from '../../services/firestoreService';

interface AdminAnalyticsTabProps {
  courses: Course[];
  clickEvents: ClickEventRecord[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

type TimeRange = '7d' | '30d' | 'all';

export function AdminAnalyticsTab({
  courses,
  clickEvents,
  loading,
  onRefresh,
}: AdminAnalyticsTabProps) {
  const [range, setRange] = useState<TimeRange>('30d');

  const filteredEvents = useMemo(() => {
    if (range === 'all') return clickEvents;
    const days = range === '7d' ? 7 : 30;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return clickEvents.filter((ev) => ev.createdAtMs >= cutoff);
  }, [clickEvents, range]);

  const totalRegistration = useMemo(
    () => filteredEvents.filter((e) => e.eventType === 'registration_click').length,
    [filteredEvents]
  );

  const totalWhatsApp = useMemo(
    () => filteredEvents.filter((e) => e.eventType === 'whatsapp_click').length,
    [filteredEvents]
  );

  const courseBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { courseId: string; title: string; reg: number; wa: number; total: number }
    >();

    for (const c of courses) {
      map.set(c.id, {
        courseId: c.id,
        title: c.title,
        reg: 0,
        wa: 0,
        total: 0,
      });
    }

    for (const ev of filteredEvents) {
      const existing = map.get(ev.courseId) ?? {
        courseId: ev.courseId,
        title: ev.courseTitle || ev.courseId,
        reg: 0,
        wa: 0,
        total: 0,
      };
      if (ev.eventType === 'registration_click') existing.reg += 1;
      else existing.wa += 1;
      existing.total += 1;
      map.set(ev.courseId, existing);
    }

    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [courses, filteredEvents]);

  const maxCourseTotal = Math.max(1, ...courseBreakdown.map((item) => item.total));

  const formatTimestamp = (ms: number) => {
    try {
      return new Intl.DateTimeFormat('ar-SA', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(ms));
    } catch {
      return new Date(ms).toLocaleString();
    }
  };

  return (
    <div className="space-y-6">
      {/* Honest Distinction Disclaimer */}
      <div className="rounded-xl border border-[#F6D58A]/30 bg-[#F6D58A]/[0.06] p-5">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#F6D58A]" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="font-heading text-sm font-bold text-[#F6D58A]">
              ملاحظة شفافة حول دقة البيانات: النقرات مقابل المبيعات الفعلية
            </h2>
            <p className="text-xs leading-[1.85] text-[#F8FAFC]/85">
              تقيس هذه الصفحة <strong className="text-[#F8FAFC]">نقرات الاهتمام والتحويل</strong>{' '}
              (النقر على «التسجيل» أو «واتساب») المسجّلة في مجموعة{' '}
              <code dir="ltr" className="font-mono text-[#F6D58A]">/clickEvents</code> داخل Firestore.
              هذه الأرقام <strong className="text-[#F8FAFC]">لا تمثّل مبيعات مؤكدة أو مدفوعات مكتملة</strong>،
              لأن إتمام الدفع أو التسجيل النهائي يتم عبر الروابط الخارجية أو محادثات واتساب خارج المنصة.
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111520] p-4">
        <div className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0B0E16] p-1">
          {(
            [
              { id: '7d', label: 'آخر 7 أيام' },
              { id: '30d', label: 'آخر 30 يوماً' },
              { id: 'all', label: 'كل السجلات' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRange(item.id)}
              className={`min-h-[36px] cursor-pointer rounded-md px-3.5 text-xs font-semibold transition-colors ${
                range === item.id
                  ? 'bg-[#F6D58A] text-[#090B10]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={onRefresh}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-white/12 bg-[#0B0E16] px-4 text-xs font-semibold text-[#F8FAFC] hover:border-[#F6D58A]/50 hover:text-[#F6D58A] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          تحديث البيانات
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>إجمالي النقرات المسجّلة</span>
            <BarChart3 className="h-4 w-4 text-[#F6D58A]" aria-hidden="true" />
          </div>
          <p className="font-heading tabular-nums mt-2 text-3xl font-bold text-[#F8FAFC]">
            {filteredEvents.length}
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>نقرات أزرار التسجيل</span>
            <MousePointerClick className="h-4 w-4 text-[#F6D58A]" aria-hidden="true" />
          </div>
          <p className="font-heading tabular-nums mt-2 text-3xl font-bold text-[#F6D58A]">
            {totalRegistration}
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>نقرات استفسار واتساب</span>
            <MessageCircle className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          </div>
          <p className="font-heading tabular-nums mt-2 text-3xl font-bold text-[#F8FAFC]">
            {totalWhatsApp}
          </p>
        </div>
      </div>

      {/* Per-Course Performance Table */}
      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#111520]">
        <div className="border-b border-white/[0.08] px-6 py-4">
          <h3 className="font-heading text-sm font-bold text-[#F8FAFC]">
            أداء الكورسات حسب النقرات
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="border-b border-white/[0.08] bg-[#0B0E16] text-[#94A3B8]">
              <tr>
                <th className="px-6 py-3.5 font-semibold">البرنامج التدريبي</th>
                <th className="px-4 py-3.5 font-semibold">نقرات التسجيل</th>
                <th className="px-4 py-3.5 font-semibold">نقرات واتساب</th>
                <th className="px-4 py-3.5 font-semibold">الإجمالي</th>
                <th className="px-6 py-3.5 font-semibold">التوزيع النسبي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {courseBreakdown.map((row) => (
                <tr key={row.courseId} className="hover:bg-white/[0.02]">
                  <td dir="ltr" className="px-6 py-3.5 text-right font-semibold text-[#F8FAFC]">
                    {row.title}
                  </td>
                  <td className="tabular-nums px-4 py-3.5 text-[#F6D58A] font-semibold">
                    {row.reg}
                  </td>
                  <td className="tabular-nums px-4 py-3.5 text-[#F8FAFC]">{row.wa}</td>
                  <td className="tabular-nums px-4 py-3.5 font-bold text-[#F8FAFC]">{row.total}</td>
                  <td className="px-6 py-3.5">
                    <div className="h-2 w-32 overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full bg-[#F6D58A]"
                        style={{ width: `${Math.round((row.total / maxCourseTotal) * 100)}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Events Log */}
      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#111520]">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <h3 className="font-heading text-sm font-bold text-[#F8FAFC]">
            أحدث النقرات المسجّلة
          </h3>
          <span className="tabular-nums text-[11px] text-[#94A3B8]">
            عرض أحدث {Math.min(25, filteredEvents.length)} حدث
          </span>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#94A3B8]">
            لا توجد نقرات مسجّلة ضمن الفترة المختارة بعد. يتم تسجيل النقرات تلقائياً عندما ينقر زوار الموقع العام على أزرار «التسجيل» أو «واتساب».
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {filteredEvents.slice(0, 25).map((ev) => (
              <div
                key={ev.id}
                className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`font-semibold ${
                      ev.eventType === 'registration_click'
                        ? 'text-[#F6D58A]'
                        : 'text-emerald-300'
                    }`}
                  >
                    {ev.eventType === 'registration_click' ? 'نقرة تسجيل' : 'نقرة واتساب'}
                  </span>
                  <span className="text-white/25">·</span>
                  <span dir="ltr" className="font-medium text-[#F8FAFC]">
                    {ev.courseTitle || ev.courseId}
                  </span>
                </div>
                <span className="tabular-nums text-[#94A3B8]">
                  {formatTimestamp(ev.createdAtMs)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
