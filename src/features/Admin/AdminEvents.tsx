// ─── Admin Events: View ──────────────────────────────────────────────────────
import { useEffect, useMemo, useRef, useState } from 'react';
import {
    Calendar,
    ChevronLeft,
    ChevronRight,
    Clock,
    Image as ImageIcon,
    MapPin,
    MoreVertical,
    Pencil,
    Repeat,
    Search,
    Trash2,
} from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
import AdminHeader from '../../components/AdminHeader';
import type { Announcement, ChurchEvent, ContentMedia, EventDate } from '../Experience/events/events.types';
import { useAdminEventsViewModel } from './events/useAdminEventsViewModel';
import type { StatusFilter } from './events/useAdminEventsViewModel';
import { EventModal } from './events/EventModal';
import { ConfirmDeleteModal } from './events/ConfirmDeleteModal';

const ANNOUNCEMENT_FALLBACK_IMAGE =
    'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?q=80&w=400&auto=format&fit=crop';

// ─── Date formatting helpers ──────────────────────────────────────────────────

/**
 * Normalise a raw date value that may be:
 *   - A formatted object: { date: "MAY 23 2026", time: "8:00 AM", day: "Sat" }
 *   - A raw ISO string
 *   - null / undefined
 * Returns { dateStr, timeStr } or null.
 */
type RawDateInput = EventDate | string | null | undefined;

function normaliseDateValue(value: RawDateInput): { dateStr: string; timeStr: string } | null {
    if (!value) return null;
    if (typeof value === 'object' && value.date) {
        return { dateStr: value.date, timeStr: value.time ?? '' };
    }
    if (typeof value === 'string') {
        const d = new Date(value);
        if (isNaN(d.getTime())) return null;
        const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
        const timeStr = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
        return { dateStr, timeStr };
    }
    return null;
}

/**
 * Format the date meta string for an event card using conditional logic:
 *
 * Scenario A – Same day:  "MAY 23, 2026 · 8:00 AM - 12:00 PM"
 * Scenario B – Multi-day: "MAY 28 (4:00 PM) → MAY 29 (1:00 AM)"
 * Fallback (start only):  "MAY 23, 2026 · 8:00 AM"
 */
function formatEventDateMeta(start_date: RawDateInput, end_date: RawDateInput): string | null {
    const start = normaliseDateValue(start_date);
    if (!start) return null;

    const end = normaliseDateValue(end_date);

    if (!end) {
        // No end date — just show start
        return `${start.dateStr}${start.timeStr ? ' · ' + start.timeStr : ''}`;
    }

    // Determine if same calendar day by comparing the date string
    const sameDay = start.dateStr === end.dateStr;

    if (sameDay) {
        // Scenario A: single-day — suppress redundant end date
        const timePart = start.timeStr && end.timeStr
            ? `${start.timeStr} - ${end.timeStr}`
            : start.timeStr;
        return `${start.dateStr}${timePart ? ' · ' + timePart : ''}`;
    }

    // Scenario B: multi-day — arrow format, omit year for brevity
    // Strip the year from dateStr if present (e.g. "MAY 23 2026" → "MAY 23")
    const stripYear = (s: string) => s.replace(/\s+\d{4}$/, '').trim();
    const startLabel = stripYear(start.dateStr);
    const endLabel = stripYear(end.dateStr);

    const startPart = start.timeStr ? `${startLabel} (${start.timeStr})` : startLabel;
    const endPart = end.timeStr ? `${endLabel} (${end.timeStr})` : endLabel;
    return `${startPart}  →  ${endPart}`;
}


// ─── Main Page Component ──────────────────────────────────────────────────────
function toInputDate(value: RawDateInput): string {
    if (!value) return '';
    const rawDate = typeof value === 'object' && value.date ? String(value.date) : String(value);
    if (/^\d{4}-\d{2}-\d{2}/.test(rawDate)) {
        return rawDate.slice(0, 10);
    }
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) return '';
    const yyyy = parsed.getFullYear();
    const mm = String(parsed.getMonth() + 1).padStart(2, '0');
    const dd = String(parsed.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function toInputTime(value: RawDateInput): string {
    if (!value) return '';
    if (typeof value === 'object' && value.time) {
        const match = String(value.time).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
        if (match) {
            let hours = parseInt(match[1], 10);
            const minutes = match[2];
            const period = (match[3] || '').toUpperCase();
            if (period === 'PM' && hours < 12) hours += 12;
            if (period === 'AM' && hours === 12) hours = 0;
            return `${String(hours).padStart(2, '0')}:${minutes}`;
        }
        return String(value.time);
    }
    if (typeof value === 'string') {
        const date = new Date(value);
        if (!Number.isNaN(date.getTime())) {
            return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
        }
    }
    return '';
}

function formatRecurrenceBadge(event: ChurchEvent): string | null {
    const rec = event?.recurrence;
    if (!rec || !rec.frequency) return null;
    const startObj = event?.start_date;
    const interval = rec.interval ?? 1;
    if (rec.frequency === 'weekly') {
        const dayLabel = startObj?.day || '';
        if (interval > 1) {
            return dayLabel ? `Every ${interval} wks · ${dayLabel}` : `Every ${interval} wks`;
        }
        return dayLabel ? `Every ${dayLabel}` : 'Weekly';
    }
    if (rec.frequency === 'monthly') {
        const dateStr = toInputDate(startObj);
        if (dateStr) {
            const dayNum = parseInt(dateStr.slice(8, 10), 10);
            const suffixes = ['th', 'st', 'nd', 'rd'];
            const v = dayNum % 100;
            const ord = `${dayNum}${suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]}`;
            return interval > 1 ? `Every ${interval} mos · ${ord}` : `Every ${ord}`;
        }
        return interval > 1 ? `Every ${interval} mos` : 'Monthly';
    }
    return null;
}

function toReadableDateLabel(rawDateStr: string, includeYear: boolean = true): string {
    const trimmed = rawDateStr.trim();
    const match = trimmed.match(/^([A-Za-z]+)\s+(\d{1,2})(?:,?\s+(\d{4}))?$/);
    if (match) {
        const month = match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase();
        const day = match[2];
        const year = match[3];
        return includeYear && year ? `${month} ${day}, ${year}` : `${month} ${day}`;
    }
    return trimmed;
}

function getEventCardSchedule(event: ChurchEvent): {
    timeText: string | null;
    timeTooltip: string;
    dateText: string | null;
    dateTooltip: string;
} {
    const displayStart = event.next_occurrence?.start_date ?? event.start_date;
    const displayEnd = event.next_occurrence?.end_date ?? event.end_date;

    const start = normaliseDateValue(displayStart);
    const end = normaliseDateValue(displayEnd);

    if (!start) {
        return {
            timeText: null,
            timeTooltip: '',
            dateText: null,
            dateTooltip: '',
        };
    }

    const sameDay = !end || start.dateStr === end.dateStr;
    const timeText = start.timeStr || null;
    const timeTooltip = start.timeStr && end?.timeStr && sameDay && start.timeStr !== end.timeStr
        ? `${start.timeStr} – ${end.timeStr}`
        : (start.timeStr || '');

    const dateText = sameDay
        ? toReadableDateLabel(start.dateStr, true)
        : `${toReadableDateLabel(start.dateStr, false)} – ${toReadableDateLabel(end.dateStr, false)}`;

    const fullDateMeta = formatEventDateMeta(displayStart, displayEnd) ?? dateText;

    return {
        timeText,
        timeTooltip,
        dateText: dateText || null,
        dateTooltip: fullDateMeta,
    };
}

function formatPublishDate(iso?: string): string | null {
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return `Published ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';

function resolveMediaUrl(rawUrl?: string | null): string {
    const trimmed = (rawUrl ?? '').trim();
    if (!trimmed) return '';
    if (/^(https?:|data:|blob:|\/\/)/i.test(trimmed)) {
        return trimmed;
    }
    const cleanBase = API_BASE.replace(/\/+$/, '');
    const cleanPath = trimmed.replace(/^\/+/, '');
    return cleanBase ? `${cleanBase}/${cleanPath}` : `/${cleanPath}`;
}

function resolveContentImageUrl(item?: (ChurchEvent | Announcement) | null): string {
    if (!item) return '';

    if (Array.isArray(item.media) && item.media.length > 0) {
        const sortedMedia = [...item.media]
            .filter((m: ContentMedia) => Boolean(m?.file_url?.trim()) && (!m.media_type || m.media_type === 'image'))
            .sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
        const chosen = sortedMedia[0] ?? item.media.find(m => Boolean(m?.file_url?.trim()));
        if (chosen?.file_url) {
            return resolveMediaUrl(chosen.file_url);
        }
    }

    const record = item as unknown as Record<string, unknown>;
    for (const key of ['image_url', 'imageUrl', 'thumbnail_url', 'thumbnailUrl', 'file_url']) {
        const candidate = record[key];
        if (typeof candidate === 'string' && candidate.trim()) {
            return resolveMediaUrl(candidate);
        }
    }

    return '';
}

function getEventStatusMeta(status?: string): {
    label: string;
    upperBadgeClass: string;
} | null {
    const normalised = (status ?? '').trim().toLowerCase();
    if (!normalised) return null;

    if (normalised === 'active') {
        return {
            label: 'Active',
            upperBadgeClass: 'bg-emerald-50/95 text-emerald-700 border border-emerald-200/80',
        };
    }
    if (normalised === 'completed') {
        return {
            label: 'Completed',
            upperBadgeClass: 'bg-slate-100/95 text-slate-600 border border-slate-200/90',
        };
    }
    return {
        label: normalised.charAt(0).toUpperCase() + normalised.slice(1),
        upperBadgeClass: 'bg-slate-100/95 text-slate-600 border border-slate-200/90',
    };
}

export default function AdminEvents() {
    const vm = useAdminEventsViewModel();

    const isEvent = vm.activeTab === 'event';
    const label = isEvent ? 'Event' : 'Announcement';

    const modalTitle = vm.activeTab === 'announcement'
        ? (vm.editTarget ? 'Edit Announcement' : 'New Announcement')
        : (vm.editTarget ? 'Edit Event' : 'New Event');

    const modalInitial = useMemo(() => (vm.editTarget ? {
        title: vm.editTarget.title,
        description: vm.editTarget.description ?? '',
        location: 'location' in vm.editTarget ? vm.editTarget.location ?? '' : '',
        category_content: vm.editTarget.category_content ?? '',
        start_date_date: toInputDate(vm.editTarget.start_date),
        start_date_time: toInputTime(vm.editTarget.start_date),
        end_date_date: 'end_date' in vm.editTarget && vm.editTarget.end_date ? toInputDate(vm.editTarget.end_date) : '',
        end_date_time: 'end_date' in vm.editTarget && vm.editTarget.end_date ? toInputTime(vm.editTarget.end_date) : '',
        google_form_url: 'google_form_url' in vm.editTarget ? (vm.editTarget.google_form_url ?? '') : '',
        recurrence_frequency: ('recurrence' in vm.editTarget && vm.editTarget.recurrence?.frequency)
            ? vm.editTarget.recurrence.frequency
            : ('' as const),
        recurrence_interval: ('recurrence' in vm.editTarget && vm.editTarget.recurrence?.interval)
            ? vm.editTarget.recurrence.interval
            : 1,
        recurrence_until: ('recurrence' in vm.editTarget && vm.editTarget.recurrence?.until)
            ? toInputDate(vm.editTarget.recurrence.until)
            : '',
    } : undefined), [vm.editTarget]);

    const modalExistingImageUrl = useMemo(
        () => resolveContentImageUrl(vm.editTarget) || null,
        [vm.editTarget]
    );

    return (
        <div className="flex min-h-screen bg-soft-linen">
            <AdminSidebar />

            <div className="flex-1 flex flex-col min-w-0">
                <AdminHeader userName="Admin" />

                <main className="p-4 sm:p-6 flex-1 space-y-5 sm:space-y-6">

                    {/* ── Page Title ─────────────────────────────────── */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h1 className="text-2xl font-serif text-midnight-teal">
                                {isEvent ? 'Events' : 'Announcements'}
                            </h1>
                            <p className="text-sm text-gray-400 mt-0.5">
                                {isEvent
                                    ? 'Manage all church events and programs.'
                                    : 'Manage church-wide announcements and news.'}
                            </p>
                        </div>
                        <button
                            onClick={vm.openCreateModal}
                            className="flex items-center justify-center gap-2 bg-midnight-teal text-soft-linen px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-midnight-teal/90 transition-colors shadow w-full sm:w-auto"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            New {label}
                        </button>
                    </div>

                    {/* ── Tab Toggle ─────────────────────────────────── */}
                    <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 w-full sm:w-fit shadow-sm">
                        <button
                            onClick={() => vm.setActiveTab('event')}
                            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 sm:px-5 py-2 rounded-lg text-sm font-bold transition-all duration-200
                                ${isEvent
                                    ? 'bg-midnight-teal text-soft-linen shadow'
                                    : 'text-gray-400 hover:text-midnight-teal'}`}
                        >
                            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            Events
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isEvent ? 'bg-white/20' : 'bg-gray-100 text-gray-500'}`}>
                                {vm.events.length}
                            </span>
                        </button>
                        <button
                            onClick={() => vm.setActiveTab('announcement')}
                            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 sm:px-5 py-2 rounded-lg text-sm font-bold transition-all duration-200
                                ${!isEvent
                                    ? 'bg-midnight-teal text-soft-linen shadow'
                                    : 'text-gray-400 hover:text-midnight-teal'}`}
                        >
                            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                            </svg>
                            Announcements
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${!isEvent ? 'bg-white/20' : 'bg-gray-100 text-gray-500'}`}>
                                {vm.announcements.length}
                            </span>
                        </button>
                    </div>

                    {/* ── Dynamic KPI Stats ───────────────────────────── */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {/* KPI 1 */}
                        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">
                                {vm.stats.kpi1.label}
                            </p>
                            <p className="text-3xl font-serif text-midnight-teal">
                                {vm.stats.kpi1.value}
                            </p>
                        </div>
                        {/* KPI 2 */}
                        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">
                                {vm.stats.kpi2.label}
                            </p>
                            <p className="text-3xl font-serif text-harvest-orange">
                                {vm.stats.kpi2.value}
                            </p>
                        </div>
                        {/* KPI 3 */}
                        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 col-span-2 md:col-span-1">
                            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">
                                {vm.stats.kpi3.label}
                            </p>
                            <p className="text-3xl font-serif text-midnight-teal">
                                {vm.stats.kpi3.value}
                            </p>
                        </div>
                    </div>

                    {/* ── Search + Status Filter Row ─────────────────── */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <div className="relative flex-1 min-w-0">
                            <Search
                                className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
                                strokeWidth={2}
                            />
                            <input
                                value={vm.search}
                                onChange={e => vm.setSearch(e.target.value)}
                                placeholder={isEvent
                                    ? 'Search events by title, location, or description…'
                                    : 'Search by title, category, or description…'}
                                className="w-full bg-white border border-slate-200/90 rounded-full pl-11 pr-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-midnight-teal/20 focus:border-midnight-teal/40 shadow-sm transition-all"
                            />
                        </div>

                        {/* Status filter pills */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {[
                                { value: 'all', label: 'All' },
                                { value: 'active', label: 'Active' },
                                { value: 'completed', label: isEvent ? 'Completed' : 'Archived' },
                            ].map(chip => {
                                const isSelected = vm.statusFilter === chip.value;
                                return (
                                    <button
                                        key={chip.value}
                                        type="button"
                                        onClick={() => vm.setStatusFilter(chip.value as StatusFilter)}
                                        className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all duration-200
                                            ${isSelected
                                                ? 'bg-midnight-teal text-white border-midnight-teal shadow-sm'
                                                : 'bg-white text-slate-600 border-slate-200/90 shadow-sm hover:border-midnight-teal/40 hover:text-midnight-teal'
                                            }`}
                                    >
                                        {chip.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* ── Content List ───────────────────────────────── */}
                    {vm.isLoading ? (
                        isEvent ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[...Array(9)].map((_, i) => (
                                    <EventCardSkeleton key={i} />
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col gap-3">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="bg-white rounded-2xl h-24 animate-pulse border border-gray-100" />
                                ))}
                            </div>
                        )

                    ) : vm.error ? (
                        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
                            <p className="text-red-500 text-sm font-semibold">{vm.error}</p>
                            <button onClick={vm.retry} className="mt-3 text-xs font-bold text-midnight-teal underline">
                                Retry
                            </button>
                        </div>

                    ) : isEvent ? (
                        /* ── Events (3×3 Card Grid) ── */
                        vm.filteredEvents.length === 0 ? (
                            <EmptyState label="event" />
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {vm.filteredEvents.map(event => (
                                    <EventGridCard
                                        key={event.id}
                                        event={event}
                                        onEdit={() => vm.openEditModal(event)}
                                        onDelete={() => vm.openDeleteModal(event)}
                                    />
                                ))}
                            </div>
                        )

                    ) : (
                        /* ── Announcements ── */
                        vm.filteredAnnouncements.length === 0 ? (
                            <EmptyState label="announcement" />
                        ) : (
                            <div className="flex flex-col gap-3">
                                {vm.filteredAnnouncements.map(note => {
                                    const thumb = resolveContentImageUrl(note) || ANNOUNCEMENT_FALLBACK_IMAGE;
                                    const dateMeta = normaliseDateValue(note.start_date)
                                        ? `${normaliseDateValue(note.start_date)!.dateStr}${normaliseDateValue(note.start_date)!.timeStr ? ' · ' + normaliseDateValue(note.start_date)!.timeStr : ''}`
                                        : null;
                                    const isArchived = note.status === 'archived';
                                    return (
                                        <ContentCard
                                            key={note.id}
                                            thumb={thumb}
                                            title={note.title}
                                            category={note.category_content}
                                            dateMeta={dateMeta}
                                            meta={[note.status ? `Status: ${note.status}` : null].filter(Boolean) as string[]}
                                            imageCount={note.media?.length ?? 0}
                                            description={note.description}
                                            onEdit={isArchived ? undefined : () => vm.openEditModal(note)}
                                            onDelete={isArchived ? undefined : () => vm.openDeleteModal(note)}
                                        />
                                    );
                                })}
                            </div>
                        )
                    )}

                    {/* ── Pagination ─────────────────────────────────── */}
                    {!vm.isLoading && !vm.error && (
                        (isEvent && (vm.filteredEvents.length > 0 || vm.page > 1)) ||
                        (!isEvent && (vm.filteredAnnouncements.length > 0 || vm.page > 1))
                    ) && (
                            <nav aria-label="Pagination" className="flex items-center justify-center gap-2.5 pt-4 pb-2">
                                <button
                                    type="button"
                                    onClick={vm.prevPage}
                                    disabled={vm.page === 1}
                                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${vm.page === 1
                                            ? 'bg-white/60 text-slate-400 border-slate-200/70 opacity-60 cursor-not-allowed'
                                            : 'bg-white text-midnight-teal border-slate-200/90 shadow-sm hover:border-midnight-teal hover:bg-midnight-teal hover:text-white'
                                        }`}
                                >
                                    <ChevronLeft className="w-3.5 h-3.5" strokeWidth={2} />
                                    Previous
                                </button>
                                <span className="px-3 py-1.5 text-xs font-semibold text-slate-600 select-none">
                                    Page {vm.page}
                                </span>
                                <button
                                    type="button"
                                    onClick={vm.nextPage}
                                    disabled={!vm.hasMore}
                                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${!vm.hasMore
                                            ? 'bg-white/60 text-slate-400 border-slate-200/70 opacity-60 cursor-not-allowed'
                                            : 'bg-white text-midnight-teal border-slate-200/90 shadow-sm hover:border-midnight-teal hover:bg-midnight-teal hover:text-white'
                                        }`}
                                >
                                    Next
                                    <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
                                </button>
                            </nav>
                        )}
                </main>
            </div>

            {/* ── Toast ──────────────────────────────────────── */}
            {vm.toast && (
                <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl shadow-xl text-sm font-semibold transition-all
                    ${vm.toast.type === 'success' ? 'bg-midnight-teal text-soft-linen' : 'bg-red-500 text-white'}`}>
                    {vm.toast.msg}
                </div>
            )}

            <EventModal
                open={vm.showModal}
                title={modalTitle}
                isAnnouncement={vm.activeTab === 'announcement'}
                initial={modalInitial}
                existingImageUrl={modalExistingImageUrl}
                onClose={vm.closeModal}
                onSave={vm.handleSave}
            />

            <ConfirmDeleteModal
                open={!!vm.deleteTarget}
                eventTitle={vm.deleteTarget?.title ?? ''}
                onCancel={vm.closeDeleteModal}
                onConfirm={vm.handleDelete}
            />
        </div>
    );
}

// ─── Shared sub-components ────────────────────────────────────────────────────

function EmptyState({ label }: { label: string }) {
    return (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 shadow-sm">
            <div className="w-14 h-14 rounded-full bg-soft-linen flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-midnight-teal/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            </div>
            <p className="font-serif text-2xl text-midnight-teal">No {label}s found</p>
            <p className="text-sm text-slate-500 mt-1">Try a different search or filter, or add a new {label}.</p>
        </div>
    );
}

// ─── Event Grid Card & Skeleton ───────────────────────────────────────────────

function EventCardSkeleton() {
    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col h-full animate-pulse">
            <div className="relative aspect-[4/3] w-full bg-[#FAFAFA] border-b border-slate-100">
                <div className="absolute top-3.5 left-3.5 h-5 w-16 rounded-full bg-slate-200/70" />
                <div className="absolute top-3.5 right-3.5 h-8 w-8 rounded-full bg-white shadow-sm border border-slate-100" />
            </div>
            <div className="p-5 flex-1 flex flex-col">
                <div className="h-6 w-3/4 rounded-md bg-slate-200/80" />
                <div className="mt-3.5 flex flex-wrap items-center gap-4">
                    <div className="h-3.5 w-16 rounded bg-slate-200/70" />
                    <div className="h-3.5 w-24 rounded bg-slate-200/70" />
                    <div className="h-3.5 w-20 rounded bg-slate-200/70" />
                </div>
                <div className="mt-3.5 space-y-2 pb-4">
                    <div className="h-3 w-full rounded bg-slate-200/60" />
                    <div className="h-3 w-4/5 rounded bg-slate-200/60" />
                </div>
                <div className="mt-auto pt-3.5 border-t border-slate-100 flex items-center">
                    <div className="h-3.5 w-28 rounded bg-slate-200/60" />
                </div>
            </div>
        </div>
    );
}

interface EventGridCardProps {
    event: ChurchEvent;
    onEdit: () => void;
    onDelete: () => void;
}

function EventGridCard({ event, onEdit, onDelete }: EventGridCardProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    const imageUrl = resolveContentImageUrl(event);
    const hasImage = Boolean(imageUrl) && failedImageUrl !== imageUrl;

    useEffect(() => {
        if (!menuOpen) return;
        const handleOutsideClick = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setMenuOpen(false);
            }
        };
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMenuOpen(false);
        };
        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [menuOpen]);

    const recurrenceBadge = formatRecurrenceBadge(event);
    const schedule = getEventCardSchedule(event);
    const publishDateLabel = formatPublishDate(event.created_at);
    const statusMeta = getEventStatusMeta(event.status);
    const locationLabel = event.location?.trim() || null;
    const descriptionText = event.description?.trim() || null;
    const hasInfoItems = Boolean(schedule.timeText || schedule.dateText || locationLabel);

    return (
        <article
            className={`bg-white rounded-2xl border border-slate-200/85 shadow-sm hover:shadow-md hover:border-slate-300/80 hover:-translate-y-0.5 transition-all duration-200 ease-out flex flex-col h-full group relative ${menuOpen ? 'z-20' : 'z-0'}`}
        >
            {/* ── 1. Image Area (4:3, object-contain on #FAFAFA, thin bottom divider) ── */}
            <div className="relative aspect-[4/3] w-full shrink-0 border-b border-slate-100">
                <div className="w-full h-full rounded-t-2xl overflow-hidden bg-[#FAFAFA] flex items-center justify-center">
                    {hasImage ? (
                        <img
                            src={imageUrl}
                            alt={event.title}
                            onError={() => setFailedImageUrl(imageUrl)}
                            className="w-full h-full object-contain"
                        />
                    ) : (
                        <div className="w-full h-full bg-[#FAFAFA] flex flex-col items-center justify-center gap-2 text-slate-400 select-none">
                            <div className="w-11 h-11 rounded-full bg-white border border-slate-200/70 flex items-center justify-center shadow-sm">
                                <ImageIcon className="w-5 h-5 text-slate-300" strokeWidth={1.75} />
                            </div>
                            <span className="text-xs font-medium text-slate-400">
                                No event image
                            </span>
                        </div>
                    )}
                </div>

                {/* Top-left: Uppercase Status pill on soft light background */}
                {statusMeta && (
                    <span
                        className={`absolute top-3.5 left-3.5 z-10 inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm ${statusMeta.upperBadgeClass}`}
                    >
                        {statusMeta.label}
                    </span>
                )}

                {/* Top-right: Three-dot Action button as small white circle with light shadow */}
                <div ref={menuRef} className="absolute top-3.5 right-3.5 z-20">
                    <button
                        type="button"
                        onClick={() => setMenuOpen(prev => !prev)}
                        aria-label={`Actions for ${event.title}`}
                        aria-haspopup="menu"
                        aria-expanded={menuOpen}
                        className="w-8 h-8 rounded-full bg-white text-slate-600 border border-slate-200/80 shadow-sm hover:bg-slate-50 hover:text-midnight-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-harvest-orange flex items-center justify-center transition-colors"
                    >
                        <MoreVertical className="w-4 h-4" strokeWidth={2} />
                    </button>

                    {menuOpen && (
                        <div
                            role="menu"
                            aria-label={`${event.title} actions`}
                            className="absolute right-0 top-full mt-1.5 w-36 bg-white rounded-xl shadow-xl border border-slate-200/80 py-1.5 z-30"
                        >
                            <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                    setMenuOpen(false);
                                    onEdit();
                                }}
                                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-midnight-teal flex items-center gap-2.5 transition-colors"
                            >
                                <Pencil className="w-3.5 h-3.5 text-teal-600" strokeWidth={2} />
                                Edit
                            </button>
                            <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                    setMenuOpen(false);
                                    onDelete();
                                }}
                                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors"
                            >
                                <Trash2 className="w-3.5 h-3.5 text-red-500" strokeWidth={2} />
                                Delete
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* ── 2. Text Section ───────────────────────────────────────── */}
            <div className="p-5 flex-1 flex flex-col">
                <div className="pb-4">
                    {/* a. Title (left, truncated) + Recurrence chip (right, single line) */}
                    <div className="flex items-center justify-between gap-2.5 min-w-0">
                        <h3
                            title={event.title}
                            className="font-sans text-[19px] font-bold text-slate-900 tracking-tight leading-snug truncate min-w-0 flex-1"
                        >
                            {event.title}
                        </h3>
                        {recurrenceBadge && (
                            <span
                                title={`Recurring: ${recurrenceBadge}`}
                                className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-50/80 text-deep-teal border border-deep-teal/15 text-[11px] font-semibold"
                            >
                                <Repeat className="w-3 h-3 shrink-0 text-teal-600" strokeWidth={2} />
                                {recurrenceBadge}
                            </span>
                        )}
                    </div>

                    {/* c. Info row: Time, Date, Location (only available fields, small teal/green icons, generous spacing) */}
                    {hasInfoItems && (
                        <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 font-medium">
                            {schedule.timeText && (
                                <span title={schedule.timeTooltip} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                                    <Clock className="w-3.5 h-3.5 shrink-0 text-teal-600" strokeWidth={2} />
                                    {schedule.timeText}
                                </span>
                            )}
                            {schedule.dateText && (
                                <span title={schedule.dateTooltip} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                                    <Calendar className="w-3.5 h-3.5 shrink-0 text-teal-600" strokeWidth={2} />
                                    {schedule.dateText}
                                </span>
                            )}
                            {locationLabel && (
                                <span title={locationLabel} className="inline-flex items-center gap-1.5 min-w-0 max-w-full">
                                    <MapPin className="w-3.5 h-3.5 shrink-0 text-teal-600" strokeWidth={2} />
                                    <span className="truncate max-w-[180px]">{locationLabel}</span>
                                </span>
                            )}
                        </div>
                    )}

                    {/* d. Description: muted, max 2 lines with ellipsis */}
                    {descriptionText && (
                        <p className="mt-3 text-[13px] leading-relaxed text-slate-500 line-clamp-2">
                            {descriptionText}
                        </p>
                    )}
                </div>

                {/* ── 3. Footer (pinned to bottom, thin divider above, Published date only) ── */}
                <div className="mt-auto pt-3.5 border-t border-slate-100 flex items-center">
                    <span className="text-xs font-medium text-slate-400 truncate">
                        {publishDateLabel ?? ''}
                    </span>
                </div>
            </div>
        </article>
    );
}

interface ContentCardProps {
    thumb: string;
    title: string;
    category?: string;
    recurrenceBadge?: string | null;
    googleFormUrl?: string | null;
    /** Formatted date string (conditional single-day vs multi-day) */
    dateMeta: string | null;
    /** Additional meta strings (location, status, etc.) */
    meta: string[];
    imageCount: number;
    description?: string;
    onEdit?: () => void;
    onDelete?: () => void;
}

function ContentCard({ thumb, title, category, recurrenceBadge, googleFormUrl, dateMeta, meta, imageCount, description, onEdit, onDelete }: ContentCardProps) {
    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4 p-4 hover:shadow-md transition-shadow group">
            <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 flex-1 min-w-0">
                {/* Thumbnail */}
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                    <img
                        src={thumb}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={e => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?q=80&w=400&auto=format&fit=crop'; }}
                    />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <h3 className="font-serif text-midnight-teal text-base font-semibold break-words sm:truncate">{title}</h3>
                        {category && (
                            <span className="text-[10px] font-bold uppercase tracking-widest text-harvest-orange border border-harvest-orange/30 px-2 py-0.5 rounded-full whitespace-nowrap">
                                {category}
                            </span>
                        )}
                        {recurrenceBadge && (
                            <span className="text-[10px] font-bold uppercase tracking-widest text-midnight-teal bg-soft-linen px-2 py-0.5 rounded-full whitespace-nowrap">
                                {recurrenceBadge}
                            </span>
                        )}
                        {googleFormUrl && (
                            <a
                                href={googleFormUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={e => e.stopPropagation()}
                                className="text-[10px] font-bold uppercase tracking-widest text-deep-teal border border-deep-teal/30 hover:bg-deep-teal hover:text-soft-linen px-2 py-0.5 rounded-full whitespace-nowrap transition-colors"
                            >
                                Google Form ↗
                            </a>
                        )}
                    </div>

                    <div className="flex items-center gap-3 flex-wrap text-xs text-gray-400 font-sans">
                        {/* Date — rendered with slightly stronger colour for scannability */}
                        {dateMeta && (
                            <span className="text-gray-500 font-medium">{dateMeta}</span>
                        )}
                        {/* Other meta items (location, status…) */}
                        {meta.map((m, i) => (
                            <span key={i} className="flex items-center gap-1">
                                {i === 0 && (
                                    <svg className="w-3 h-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                )}
                                {m}
                            </span>
                        ))}
                        {imageCount > 0 && (
                            <span className="flex items-center gap-1 text-green-500">
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                {imageCount} image{imageCount > 1 ? 's' : ''}
                            </span>
                        )}
                    </div>

                    {description && (
                        <p className="text-xs text-gray-400 mt-1 line-clamp-1">{description}</p>
                    )}
                </div>
            </div>

            {/* Actions */}
            {(onEdit || onDelete) && (
                <div className="flex items-center justify-end gap-2 flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                    {onEdit && (
                        <button
                            onClick={onEdit}
                            title="Edit"
                            className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center text-midnight-teal/60 hover:bg-midnight-teal/10 hover:text-midnight-teal transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                    )}
                    {onDelete && (
                        <button
                            onClick={onDelete}
                            title="Delete"
                            className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center text-red-400/70 hover:bg-red-50 hover:text-red-500 transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
