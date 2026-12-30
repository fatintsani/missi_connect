import React, { useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    BookOpen,
    CalendarCheck,
    CheckCircle2,
    GraduationCap,
    LogOut,
    Megaphone,
    Users,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/utils';
import type {
    LearningRecordItem,
    SharedProps,
    TpqAnnouncement,
    TpqAttendanceItem,
    TpqClassItem,
    TpqStudent,
} from '@/types';

interface TpqPortalProps {
    roleContext: {
        isAdmin: boolean;
        isTeacher: boolean;
        isParent: boolean;
    };
    teacherClasses: (TpqClassItem & {
        students?: TpqStudent[];
        attendances?: TpqAttendanceItem[];
        learning_records?: LearningRecordItem[];
    })[];
    linkedStudents: (TpqStudent & {
        classes?: TpqClassItem[];
        attendances?: TpqAttendanceItem[];
        learning_records?: LearningRecordItem[];
    })[];
    announcements: TpqAnnouncement[];
}

export default function TpqPortal({
    roleContext,
    teacherClasses,
    linkedStudents,
    announcements,
}: TpqPortalProps) {
    const { locale } = useI18n();
    const { auth, flash } = usePage<SharedProps>().props;
    const isId = locale === 'id';

    const canTeach = roleContext.isTeacher || roleContext.isAdmin;
    const [selectedClassId, setSelectedClassId] = useState<number>(teacherClasses[0]?.id ?? 0);
    const activeClass = teacherClasses.find((c) => c.id === selectedClassId) ?? teacherClasses[0];

    const [attendanceDate, setAttendanceDate] = useState(
        new Date().toISOString().slice(0, 10),
    );
    const [attendanceMap, setAttendanceMap] = useState<
        Record<number, { status: 'present' | 'absent' | 'excused' | 'late'; notes: string }>
    >({});

    const learningForm = useForm({
        student_id: activeClass?.students?.[0]?.id ? String(activeClass.students[0].id) : '',
        recorded_date: new Date().toISOString().slice(0, 10),
        material: '',
        progress_status: 'good' as 'excellent' | 'good' | 'needs_practice',
        notes: '',
    });

    const getStudentAttendance = (studentId: number) =>
        attendanceMap[studentId] ?? { status: 'present' as const, notes: '' };

    const submitAttendance = (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeClass?.students?.length) return;

        const records = activeClass.students.map((s) => {
            const entry = getStudentAttendance(s.id);
            return {
                student_id: s.id,
                status: entry.status,
                notes: entry.notes,
            };
        });

        router.post(
            `/tpq/portal/classes/${activeClass.id}/attendance`,
            {
                attendance_date: attendanceDate,
                records,
            },
            { preserveScroll: true },
        );
    };

    const submitLearningRecord = (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeClass) return;
        learningForm.post(`/tpq/portal/classes/${activeClass.id}/learning-records`, {
            preserveScroll: true,
            onSuccess: () => learningForm.setData('material', ''),
        });
    };

    return (
        <PublicLayout>
            <Head title="Portal TPQ Missi Islam" />

            <section className="pt-2 pb-10 lg:pt-3 lg:pb-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
                    {/* Header */}
                    <div className="flex flex-col gap-4 rounded-2xl border border-grey-border bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="dark-green">Portal TPQ Missi Islam</Badge>
                                {roleContext.isTeacher && (
                                    <Badge variant="soft-green">Pengajar</Badge>
                                )}
                                {roleContext.isParent && (
                                    <Badge variant="terracotta">Wali Santri</Badge>
                                )}
                            </div>
                            <h1 className="text-2xl font-bold text-dark-green">
                                {isId ? 'Assalamualaikum, ' : 'Welcome, '}
                                {auth.user?.name}
                            </h1>
                            <p className="text-xs text-grey">
                                {isId
                                    ? 'Pantau kehadiran, perkembangan bacaan Al-Qur\'an, dan pengumuman TPQ.'
                                    : 'Track attendance, Qur\'an learning progress, and TPQ announcements.'}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {roleContext.isAdmin && (
                                <Button href="/admin/tpq" variant="outline" size="sm">
                                    Kelola TPQ (Admin)
                                </Button>
                            )}
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => router.post('/logout')}
                            >
                                <LogOut className="h-3.5 w-3.5" />
                                <span>{isId ? 'Keluar' : 'Sign Out'}</span>
                            </Button>
                        </div>
                    </div>

                    {flash.success && (
                        <div className="flex items-center gap-2.5 rounded-xl border border-soft-green bg-soft-green/20 p-4 text-sm font-medium text-dark-green">
                            <CheckCircle2 className="h-5 w-5 shrink-0" />
                            <span>{flash.success}</span>
                        </div>
                    )}

                    {/* Announcements */}
                    {announcements.length > 0 && (
                        <Card className="p-6 space-y-3">
                            <div className="flex items-center gap-2 text-sm font-bold text-dark-green">
                                <Megaphone className="h-4 w-4 text-terracotta" />
                                <span>{isId ? 'Pengumuman TPQ' : 'TPQ Announcements'}</span>
                            </div>
                            <div className="grid gap-3 md:grid-cols-2">
                                {announcements.map((ann) => (
                                    <div
                                        key={ann.id}
                                        className="rounded-xl border border-grey-border bg-ivory/50 p-4 space-y-1"
                                    >
                                        <p className="text-sm font-bold text-dark-green">
                                            {ann.title}
                                        </p>
                                        <p className="text-xs leading-relaxed text-grey">
                                            {ann.content}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    )}

                    {/* Parent View: Linked Students Only */}
                    {roleContext.isParent && (
                        <div className="space-y-6">
                            <h2 className="text-lg font-bold text-dark-green flex items-center gap-2">
                                <GraduationCap className="h-5 w-5 text-terracotta" />
                                <span>
                                    {isId ? 'Perkembangan Santri Anda' : 'Your Children Progress'}
                                </span>
                            </h2>

                            {linkedStudents.length === 0 ? (
                                <Card className="p-6 text-sm text-grey">
                                    Belum ada data santri yang terhubung dengan akun wali Anda.
                                </Card>
                            ) : (
                                linkedStudents.map((student) => (
                                    <Card key={student.id} className="p-6 space-y-5">
                                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-grey-border pb-4">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-xs font-bold text-grey">
                                                        {student.student_code}
                                                    </span>
                                                    <Badge variant="soft-green">
                                                        {student.level}
                                                    </Badge>
                                                </div>
                                                <h3 className="mt-1 text-lg font-bold text-dark-green">
                                                    {student.full_name}
                                                </h3>
                                            </div>
                                            {student.classes && student.classes[0] && (
                                                <div className="text-right text-xs text-grey">
                                                    <p className="font-semibold text-dark-green">
                                                        {student.classes[0].name}
                                                    </p>
                                                    <p>{student.classes[0].schedule_text}</p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="grid gap-6 md:grid-cols-2">
                                            <div className="space-y-2.5">
                                                <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                                                    {isId
                                                        ? 'Riwayat Kehadiran'
                                                        : 'Attendance History'}
                                                </p>
                                                {(student.attendances || []).length === 0 ? (
                                                    <p className="text-xs text-grey">
                                                        Belum ada catatan kehadiran.
                                                    </p>
                                                ) : (
                                                    <div className="space-y-2">
                                                        {(student.attendances || []).map((att) => (
                                                            <div
                                                                key={att.id}
                                                                className="flex items-center justify-between rounded-lg border border-grey-border px-3 py-2 text-xs"
                                                            >
                                                                <span>
                                                                    {formatDate(
                                                                        att.attendance_date,
                                                                        locale,
                                                                    )}
                                                                </span>
                                                                <Badge
                                                                    variant={
                                                                        att.status === 'present'
                                                                            ? 'soft-green'
                                                                            : 'terracotta'
                                                                    }
                                                                >
                                                                    {att.status}
                                                                </Badge>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="space-y-2.5">
                                                <p className="text-xs font-semibold uppercase tracking-wider text-grey">
                                                    {isId
                                                        ? 'Catatan Pembelajaran'
                                                        : 'Learning Records'}
                                                </p>
                                                {(student.learning_records || []).length === 0 ? (
                                                    <p className="text-xs text-grey">
                                                        Belum ada catatan pembelajaran.
                                                    </p>
                                                ) : (
                                                    <div className="space-y-2">
                                                        {(student.learning_records || []).map(
                                                            (rec) => (
                                                                <div
                                                                    key={rec.id}
                                                                    className="rounded-lg border border-grey-border bg-ivory/40 p-3 text-xs space-y-1"
                                                                >
                                                                    <div className="flex items-center justify-between gap-2">
                                                                        <span className="font-bold text-dark-green">
                                                                            {rec.material}
                                                                        </span>
                                                                        <Badge variant="outline">
                                                                            {rec.progress_status}
                                                                        </Badge>
                                                                    </div>
                                                                    {rec.notes && (
                                                                        <p className="text-grey">
                                                                            {rec.notes}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            ),
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </Card>
                                ))
                            )}
                        </div>
                    )}

                    {/* Teacher View: Assigned Classes Only */}
                    {canTeach && (
                        <div className="space-y-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h2 className="text-lg font-bold text-dark-green flex items-center gap-2">
                                    <Users className="h-5 w-5 text-terracotta" />
                                    <span>
                                        {isId ? 'Kelas yang Diampu' : 'Assigned Classes'}
                                    </span>
                                </h2>
                                {teacherClasses.length > 1 && (
                                    <select
                                        value={activeClass?.id || ''}
                                        onChange={(e) => setSelectedClassId(Number(e.target.value))}
                                        className="h-10 rounded-xl border border-grey-border bg-white px-3 text-sm text-dark-green"
                                    >
                                        {teacherClasses.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name} ({c.level})
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>

                            {!activeClass ? (
                                <Card className="p-6 text-sm text-grey">
                                    Belum ada kelas yang ditugaskan kepada Anda.
                                </Card>
                            ) : (
                                <div className="grid gap-6 lg:grid-cols-2">
                                    {/* Attendance Form */}
                                    <Card className="p-6 space-y-4">
                                        <div className="flex items-center gap-2 text-base font-bold text-dark-green">
                                            <CalendarCheck className="h-4 w-4 text-terracotta" />
                                            <span>Input Absensi: {activeClass.name}</span>
                                        </div>

                                        <form onSubmit={submitAttendance} className="space-y-4">
                                            <Input
                                                type="date"
                                                label="Tanggal Pertemuan"
                                                value={attendanceDate}
                                                onChange={(e) => setAttendanceDate(e.target.value)}
                                                required
                                            />

                                            <div className="space-y-2">
                                                {(activeClass.students || []).map((student) => {
                                                    const current = getStudentAttendance(
                                                        student.id,
                                                    );
                                                    return (
                                                        <div
                                                            key={student.id}
                                                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-grey-border bg-ivory/40 px-3 py-2.5"
                                                        >
                                                            <span className="text-sm font-semibold text-dark-green">
                                                                {student.full_name}
                                                            </span>
                                                            <select
                                                                value={current.status}
                                                                onChange={(e) =>
                                                                    setAttendanceMap((prev) => ({
                                                                        ...prev,
                                                                        [student.id]: {
                                                                            ...current,
                                                                            status: e.target
                                                                                .value as
                                                                                | 'present'
                                                                                | 'absent'
                                                                                | 'excused'
                                                                                | 'late',
                                                                        },
                                                                    }))
                                                                }
                                                                className="h-8 rounded-lg border border-grey-border bg-white px-2 text-xs text-dark-green"
                                                            >
                                                                <option value="present">
                                                                    Hadir
                                                                </option>
                                                                <option value="late">
                                                                    Terlambat
                                                                </option>
                                                                <option value="excused">
                                                                    Izin
                                                                </option>
                                                                <option value="absent">
                                                                    Tidak Hadir
                                                                </option>
                                                            </select>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            <Button
                                                type="submit"
                                                variant="primary"
                                                className="w-full"
                                                disabled={!activeClass.students?.length}
                                            >
                                                Simpan Absensi
                                            </Button>
                                        </form>
                                    </Card>

                                    {/* Learning Record Form */}
                                    <Card className="p-6 space-y-4">
                                        <div className="flex items-center gap-2 text-base font-bold text-dark-green">
                                            <BookOpen className="h-4 w-4 text-terracotta" />
                                            <span>Catat Perkembangan Belajar</span>
                                        </div>

                                        <form onSubmit={submitLearningRecord} className="space-y-4">
                                            <Select
                                                label="Santri"
                                                required
                                                value={learningForm.data.student_id}
                                                onChange={(e) =>
                                                    learningForm.setData(
                                                        'student_id',
                                                        e.target.value,
                                                    )
                                                }
                                            >
                                                <option value="">-- Pilih Santri --</option>
                                                {(activeClass.students || []).map((s) => (
                                                    <option key={s.id} value={s.id}>
                                                        {s.full_name}
                                                    </option>
                                                ))}
                                            </Select>

                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <Input
                                                    type="date"
                                                    label="Tanggal"
                                                    required
                                                    value={learningForm.data.recorded_date}
                                                    onChange={(e) =>
                                                        learningForm.setData(
                                                            'recorded_date',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                                <Select
                                                    label="Capaian"
                                                    value={learningForm.data.progress_status}
                                                    onChange={(e) =>
                                                        learningForm.setData(
                                                            'progress_status',
                                                            e.target.value as
                                                                | 'excellent'
                                                                | 'good'
                                                                | 'needs_practice',
                                                        )
                                                    }
                                                >
                                                    <option value="excellent">Sangat Baik</option>
                                                    <option value="good">Baik / Lancar</option>
                                                    <option value="needs_practice">
                                                        Perlu Latihan
                                                    </option>
                                                </Select>
                                            </div>

                                            <Input
                                                label="Materi / Halaman / Surat"
                                                required
                                                placeholder="Contoh: Iqro 5 Hal. 15 / QS. Al-Mulk 1-5"
                                                value={learningForm.data.material}
                                                onChange={(e) =>
                                                    learningForm.setData('material', e.target.value)
                                                }
                                            />

                                            <Textarea
                                                label="Catatan Pengajar (Opsional)"
                                                rows={2}
                                                value={learningForm.data.notes}
                                                onChange={(e) =>
                                                    learningForm.setData('notes', e.target.value)
                                                }
                                            />

                                            <Button
                                                type="submit"
                                                variant="terracotta"
                                                className="w-full"
                                                loading={learningForm.processing}
                                            >
                                                Simpan Catatan Belajar
                                            </Button>
                                        </form>
                                    </Card>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="text-center text-xs text-grey">
                        <Link href="/tpq" className="hover:text-dark-green underline">
                            {isId ? '← Kembali ke Halaman Informasi TPQ' : '← Back to TPQ Info'}
                        </Link>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
