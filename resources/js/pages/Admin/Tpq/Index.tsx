import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    BookOpen,
    Download,
    Edit3,
    GraduationCap,
    Megaphone,
    Plus,
    Printer,
    Trash2,
    Upload,
    Users,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminDataTable } from '@/components/ui/AdminDataTable';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { BulkImportModal } from '@/components/ui/BulkImportModal';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useFeedback } from '@/components/ui/Feedback';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
import { RichTextContent } from '@/components/ui/RichTextContent';
import { Modal } from '@/components/ui/Modal';
import { useI18n } from '@/i18n';
import type { TpqAnnouncement, TpqClassItem, TpqStudent, TpqTeacher } from '@/types';

interface TpqAdminProps {
    students: (TpqStudent & {
        parents?: { id: number; full_name: string; phone: string; relationship: string }[];
        classes?: { id: number; name: string; level: string }[];
    })[];
    classes: (TpqClassItem & { students_count?: number })[];
    teachers: (TpqTeacher & { classes_count?: number; user?: { id: number; email: string } | null })[];
    announcements: TpqAnnouncement[];
    stats: {
        active_students: number;
        pending_students: number;
        active_classes: number;
        active_teachers: number;
    };
}

export default function TpqAdmin({
    students,
    classes,
    teachers,
    announcements,
    stats,
}: TpqAdminProps) {
    const { confirmDialog } = useFeedback();
    const [tab, setTab] = useState<'students' | 'classes' | 'teachers' | 'announcements'>(
        'students',
    );
    const [studentModal, setStudentModal] = useState(false);
    const [editingStudent, setEditingStudent] = useState<TpqAdminProps['students'][number] | null>(
        null,
    );
    const [classModal, setClassModal] = useState(false);
    const [editingClass, setEditingClass] = useState<TpqAdminProps['classes'][number] | null>(
        null,
    );
    const [teacherModal, setTeacherModal] = useState(false);
    const [editingTeacher, setEditingTeacher] = useState<TpqAdminProps['teachers'][number] | null>(
        null,
    );
    const [editingAnnouncement, setEditingAnnouncement] = useState<TpqAnnouncement | null>(null);
    const [importTarget, setImportTarget] = useState<'students' | 'classes' | 'teachers' | null>(null);

    const studentForm = useForm({
        full_name: '',
        nickname: '',
        gender: 'L',
        birth_date: '',
        status: 'active',
        level: 'Iqro 1-3',
        tpq_class_id: '',
        notes: '',
    });

    const classForm = useForm({
        name: '',
        level: 'Iqro 1-3',
        teacher_id: '',
        schedule_text: '',
        room: 'Ruang Belajar TPQ',
        capacity: '20',
        status: 'active',
    });

    const teacherForm = useForm({
        full_name: '',
        phone: '',
        specialization: '',
        user_email: '',
        status: 'active',
    });

    const announcementForm = useForm({
        title: '',
        content: '',
        target_audience: 'all',
    });

    const editAnnouncementForm = useForm({
        title: '',
        content: '',
        target_audience: 'all',
    });

    const openStudentCreate = () => {
        setEditingStudent(null);
        studentForm.reset();
        studentForm.clearErrors();
        setStudentModal(true);
    };

    const openStudentEdit = (student: TpqAdminProps['students'][number]) => {
        setEditingStudent(student);
        studentForm.clearErrors();
        studentForm.setData({
            full_name: student.full_name,
            nickname: student.nickname || '',
            gender: student.gender || 'L',
            birth_date: student.birth_date ? String(student.birth_date).slice(0, 10) : '',
            status: student.status,
            level: student.level,
            tpq_class_id: student.classes?.[0]?.id ? String(student.classes[0].id) : '',
            notes: student.notes || '',
        });
        setStudentModal(true);
    };

    const submitStudent = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingStudent) {
            studentForm.put(`/admin/tpq/students/${editingStudent.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setStudentModal(false);
                    setEditingStudent(null);
                },
            });
            return;
        }

        studentForm.post('/admin/tpq/students', {
            preserveScroll: true,
            onSuccess: () => {
                setStudentModal(false);
                studentForm.reset();
            },
        });
    };

    const openClassCreate = () => {
        setEditingClass(null);
        classForm.reset();
        classForm.clearErrors();
        setClassModal(true);
    };

    const openClassEdit = (cls: TpqAdminProps['classes'][number]) => {
        setEditingClass(cls);
        classForm.clearErrors();
        classForm.setData({
            name: cls.name,
            level: cls.level,
            teacher_id: cls.teacher_id ? String(cls.teacher_id) : '',
            schedule_text: cls.schedule_text,
            room: cls.room || '',
            capacity: String(cls.capacity),
            status: cls.status || 'active',
        });
        setClassModal(true);
    };

    const submitClass = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingClass) {
            classForm.put(`/admin/tpq/classes/${editingClass.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setClassModal(false);
                    setEditingClass(null);
                    classForm.reset();
                },
            });
            return;
        }

        classForm.post('/admin/tpq/classes', {
            preserveScroll: true,
            onSuccess: () => {
                setClassModal(false);
                classForm.reset();
            },
        });
    };

    const openTeacherCreate = () => {
        setEditingTeacher(null);
        teacherForm.reset();
        teacherForm.clearErrors();
        setTeacherModal(true);
    };

    const openTeacherEdit = (teacher: TpqAdminProps['teachers'][number]) => {
        setEditingTeacher(teacher);
        teacherForm.clearErrors();
        teacherForm.setData({
            full_name: teacher.full_name,
            phone: teacher.phone || '',
            specialization: teacher.specialization || '',
            user_email: teacher.user?.email || '',
            status: teacher.status || 'active',
        });
        setTeacherModal(true);
    };

    const submitTeacher = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingTeacher) {
            teacherForm.put(`/admin/tpq/teachers/${editingTeacher.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setTeacherModal(false);
                    setEditingTeacher(null);
                    teacherForm.reset();
                },
            });
            return;
        }

        teacherForm.post('/admin/tpq/teachers', {
            preserveScroll: true,
            onSuccess: () => {
                setTeacherModal(false);
                teacherForm.reset();
            },
        });
    };

    const submitAnnouncement = (e: React.FormEvent) => {
        e.preventDefault();
        announcementForm.post('/admin/tpq/announcements', {
            preserveScroll: true,
            onSuccess: () => announcementForm.reset(),
        });
    };

    const openAnnouncementEdit = (ann: TpqAnnouncement) => {
        setEditingAnnouncement(ann);
        editAnnouncementForm.clearErrors();
        editAnnouncementForm.setData({
            title: ann.title,
            content: ann.content,
            target_audience: ann.target_audience,
        });
    };

    const submitAnnouncementEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingAnnouncement) return;
        editAnnouncementForm.put(`/admin/tpq/announcements/${editingAnnouncement.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditingAnnouncement(null),
        });
    };

    return (
        <AdminLayout title={useI18n().t.admin.pagesMeta.tpqTitle}>
            <Head title={`${useI18n().t.admin.pagesMeta.tpqTitle} | MissiConnect Admin`} />

            <div className="space-y-6">
                <AdminPageHeader
                    title={useI18n().t.admin.pagesMeta.tpqTitle}
                    description={useI18n().t.admin.pagesMeta.tpqDesc}
                />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Santri Aktif</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">
                            {stats.active_students}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Pendaftar Baru</p>
                        <p className="mt-1 text-2xl font-bold text-terracotta">
                            {stats.pending_students}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Kelas Aktif</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">
                            {stats.active_classes}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-medium text-grey">Pengajar Aktif</p>
                        <p className="mt-1 text-2xl font-bold text-dark-green">
                            {stats.active_teachers}
                        </p>
                    </Card>
                </div>

                {/* Tabs */}
                <Card className="p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-2">
                            <Button
                                variant={tab === 'students' ? 'primary' : 'outline'}
                                size="sm"
                                onClick={() => setTab('students')}
                            >
                                <GraduationCap className="h-3.5 w-3.5" />
                                <span>Santri ({students.length})</span>
                            </Button>
                            <Button
                                variant={tab === 'classes' ? 'primary' : 'outline'}
                                size="sm"
                                onClick={() => setTab('classes')}
                            >
                                <BookOpen className="h-3.5 w-3.5" />
                                <span>Kelas ({classes.length})</span>
                            </Button>
                            <Button
                                variant={tab === 'teachers' ? 'primary' : 'outline'}
                                size="sm"
                                onClick={() => setTab('teachers')}
                            >
                                <Users className="h-3.5 w-3.5" />
                                <span>Pengajar ({teachers.length})</span>
                            </Button>
                            <Button
                                variant={tab === 'announcements' ? 'primary' : 'outline'}
                                size="sm"
                                onClick={() => setTab('announcements')}
                            >
                                <Megaphone className="h-3.5 w-3.5" />
                                <span>Pengumuman ({announcements.length})</span>
                            </Button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button href="/tpq/portal" variant="outline" size="sm">
                                Buka Portal TPQ
                            </Button>
                            {tab !== 'announcements' && (
                                <>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setImportTarget(tab)}
                                    >
                                        <Upload className="h-3.5 w-3.5" />
                                        <span>Import CSV</span>
                                    </Button>
                                    <Button
                                        href={`/admin/tpq/${tab}/export`}
                                        external
                                        variant="info"
                                        size="sm"
                                    >
                                        <Download className="h-3.5 w-3.5" />
                                        <span>Export CSV</span>
                                    </Button>
                                    <Button
                                        href={`/admin/tpq/${tab}/letter`}
                                        external
                                        target="_blank"
                                        variant="outline"
                                        size="sm"
                                    >
                                        <Printer className="h-3.5 w-3.5" />
                                        <span>Cetak / PDF</span>
                                    </Button>
                                </>
                            )}
                            {tab === 'students' && (
                                <Button
                                    variant="primary"
                                    size="icon"
                                    onClick={openStudentCreate}
                                    title="Tambah Santri"
                                    aria-label="Tambah Santri"
                                >
                                    <Plus className="h-4 w-4" />
                                </Button>
                            )}
                            {tab === 'classes' && (
                                <Button
                                    variant="primary"
                                    size="icon"
                                    onClick={openClassCreate}
                                    title="Tambah Kelas"
                                    aria-label="Tambah Kelas"
                                >
                                    <Plus className="h-4 w-4" />
                                </Button>
                            )}
                            {tab === 'teachers' && (
                                <Button
                                    variant="primary"
                                    size="icon"
                                    onClick={openTeacherCreate}
                                    title="Tambah Pengajar"
                                    aria-label="Tambah Pengajar"
                                >
                                    <Plus className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    </div>
                </Card>

                {tab === 'students' && (
                    <AdminDataTable
                        data={students}
                        getRowKey={(s) => s.id}
                        searchPlaceholder="Cari nama santri atau kode..."
                        searchValue={(s) => `${s.full_name} ${s.student_code} ${s.level}`}
                        filters={[
                            {
                                key: 'status',
                                label: 'Semua Status',
                                options: [
                                    { value: 'active', label: 'Active' },
                                    { value: 'pending', label: 'Pending' },
                                    { value: 'graduated', label: 'Graduated' },
                                    { value: 'inactive', label: 'Inactive' },
                                ],
                                match: (s, val) => s.status === val,
                            },
                        ]}
                        emptyTitle="Belum ada data santri"
                        emptyDescription="Pendaftaran santri TPQ akan muncul di sini."
                        columns={[
                            {
                                key: 'student',
                                label: 'Santri',
                                sortable: true,
                                sortValue: (s) => s.full_name,
                                render: (s) => (
                                    <div>
                                        <p className="font-semibold text-dark-green">
                                            {s.full_name}
                                        </p>
                                        <p className="text-[11px] text-grey">{s.student_code}</p>
                                    </div>
                                ),
                            },
                            {
                                key: 'class',
                                label: 'Jenjang & Kelas',
                                sortable: true,
                                sortValue: (s) => s.level,
                                render: (s) => (
                                    <div className="text-xs">
                                        <p className="font-medium text-dark-green/85">{s.level}</p>
                                        <p className="text-grey">
                                            {s.classes && s.classes[0]
                                                ? s.classes[0].name
                                                : 'Belum ditempatkan'}
                                        </p>
                                    </div>
                                ),
                            },
                            {
                                key: 'parent',
                                label: 'Wali Santri',
                                render: (s) => (
                                    <span className="text-xs text-grey">
                                        {s.parents && s.parents[0]
                                            ? `${s.parents[0].full_name} (${s.parents[0].phone})`
                                            : '-'}
                                    </span>
                                ),
                            },
                            {
                                key: 'status',
                                label: 'Status',
                                sortable: true,
                                sortValue: (s) => s.status,
                                render: (s) => (
                                    <Badge
                                        variant={s.status === 'active' ? 'soft-green' : 'terracotta'}
                                    >
                                        {s.status}
                                    </Badge>
                                ),
                            },
                            {
                                key: 'actions',
                                label: 'Aksi',
                                align: 'right',
                                render: (s) => (
                                    <div className="inline-flex items-center justify-end gap-1.5">
                                        <Button
                                            variant="warning"
                                            size="icon-sm"
                                            onClick={() => openStudentEdit(s)}
                                            title="Edit & Tempatkan Kelas"
                                            aria-label="Edit & Tempatkan Kelas"
                                        >
                                            <Edit3 className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button
                                            variant="danger"
                                            size="icon-sm"
                                            title="Hapus Santri"
                                            aria-label="Hapus Santri"
                                            onClick={async () => {
                                                const confirmed = await confirmDialog({
                                                    title: 'Hapus Data Santri?',
                                                    message: `Data santri "${s.full_name}" akan dihapus permanen.`,
                                                    confirmLabel: 'Hapus',
                                                    cancelLabel: 'Batal',
                                                    destructive: true,
                                                });
                                                if (!confirmed) return;
                                                router.delete(`/admin/tpq/students/${s.id}`, {
                                                    preserveScroll: true,
                                                });
                                            }}
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                ),
                            },
                        ]}
                    />
                )}

                {tab === 'classes' && (
                    <div className="grid gap-4 md:grid-cols-2">
                        {classes.map((cls) => (
                            <Card key={cls.id} className="p-5 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <Badge variant="soft-green">{cls.level}</Badge>
                                        <Badge
                                            variant={
                                                cls.status === 'active' ? 'outline' : 'terracotta'
                                            }
                                        >
                                            {cls.status}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="mr-1 text-xs font-semibold text-grey">
                                            {cls.students_count ?? 0} / {cls.capacity} santri
                                        </span>
                                        <Button
                                            variant="warning"
                                            size="icon-sm"
                                            onClick={() => openClassEdit(cls)}
                                            title="Edit Kelas"
                                            aria-label="Edit Kelas"
                                        >
                                            <Edit3 className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button
                                            variant="danger"
                                            size="icon-sm"
                                            title="Hapus Kelas"
                                            aria-label="Hapus Kelas"
                                            onClick={async () => {
                                                const confirmed = await confirmDialog({
                                                    title: 'Hapus Kelas TPQ?',
                                                    message: `Kelas "${cls.name}" akan dihapus.`,
                                                    confirmLabel: 'Hapus',
                                                    cancelLabel: 'Batal',
                                                    destructive: true,
                                                });
                                                if (!confirmed) return;
                                                router.delete(`/admin/tpq/classes/${cls.id}`, {
                                                    preserveScroll: true,
                                                });
                                            }}
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </div>
                                <h3 className="text-base font-bold text-dark-green">{cls.name}</h3>
                                <p className="text-xs text-grey">
                                    Pengajar: {cls.teacher?.full_name || 'Belum ditentukan'} •{' '}
                                    {cls.schedule_text}
                                    {cls.room ? ` • ${cls.room}` : ''}
                                </p>
                            </Card>
                        ))}
                    </div>
                )}

                {tab === 'teachers' && (
                    <div className="grid gap-4 md:grid-cols-2">
                        {teachers.map((t) => (
                            <Card key={t.id} className="p-5 space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                    <Badge
                                        variant={t.status === 'active' ? 'soft-green' : 'terracotta'}
                                    >
                                        {t.status}
                                    </Badge>
                                    <div className="flex items-center gap-1.5">
                                        <span className="mr-1 text-xs text-grey">
                                            {t.classes_count ?? 0} kelas
                                        </span>
                                        <Button
                                            variant="warning"
                                            size="icon-sm"
                                            onClick={() => openTeacherEdit(t)}
                                            title="Edit Pengajar"
                                            aria-label="Edit Pengajar"
                                        >
                                            <Edit3 className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button
                                            variant="danger"
                                            size="icon-sm"
                                            title="Hapus Pengajar"
                                            aria-label="Hapus Pengajar"
                                            onClick={async () => {
                                                const confirmed = await confirmDialog({
                                                    title: 'Hapus Data Pengajar?',
                                                    message: `Data pengajar "${t.full_name}" akan dihapus.`,
                                                    confirmLabel: 'Hapus',
                                                    cancelLabel: 'Batal',
                                                    destructive: true,
                                                });
                                                if (!confirmed) return;
                                                router.delete(`/admin/tpq/teachers/${t.id}`, {
                                                    preserveScroll: true,
                                                });
                                            }}
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </div>
                                <h3 className="text-base font-bold text-dark-green">
                                    {t.full_name}
                                </h3>
                                <p className="text-xs text-grey">
                                    {t.specialization || 'Pengajar TPQ'} • {t.phone || '-'}
                                    {t.user?.email ? ` • ${t.user.email}` : ''}
                                </p>
                            </Card>
                        ))}
                    </div>
                )}

                {tab === 'announcements' && (
                    <div className="grid gap-6 lg:grid-cols-2">
                        <div className="space-y-3">
                            {announcements.map((ann) => (
                                <Card
                                    key={ann.id}
                                    className="flex items-start justify-between gap-3 p-4"
                                >
                                    <div>
                                        <Badge variant="outline">{ann.target_audience}</Badge>
                                        <h3 className="mt-1 text-sm font-bold text-dark-green">
                                            {ann.title}
                                        </h3>
                                        <RichTextContent
                                            html={ann.content}
                                            className="mt-1 text-xs text-grey"
                                        />
                                    </div>
                                    <div className="flex shrink-0 items-center gap-1.5">
                                        <Button
                                            variant="warning"
                                            size="icon-sm"
                                            title="Edit Pengumuman"
                                            aria-label="Edit Pengumuman"
                                            onClick={() => openAnnouncementEdit(ann)}
                                        >
                                            <Edit3 className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button
                                            variant="danger"
                                            size="icon-sm"
                                            title="Hapus Pengumuman"
                                            aria-label="Hapus Pengumuman"
                                            onClick={async () => {
                                                const confirmed = await confirmDialog({
                                                    title: 'Hapus Pengumuman?',
                                                    message: `Pengumuman "${ann.title}" akan dihapus.`,
                                                    confirmLabel: 'Hapus',
                                                    cancelLabel: 'Batal',
                                                    destructive: true,
                                                });
                                                if (!confirmed) return;
                                                router.delete(
                                                    `/admin/tpq/announcements/${ann.id}`,
                                                    {
                                                        preserveScroll: true,
                                                    },
                                                );
                                            }}
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>

                        <Card className="p-5">
                            <form onSubmit={submitAnnouncement} className="space-y-4">
                                <h3 className="text-base font-bold text-dark-green">
                                    Buat Pengumuman TPQ
                                </h3>
                                <Input
                                    label="Judul"
                                    required
                                    value={announcementForm.data.title}
                                    error={announcementForm.errors.title}
                                    onChange={(e) =>
                                        announcementForm.setData('title', e.target.value)
                                    }
                                />
                                <Select
                                    label="Target Audiens"
                                    value={announcementForm.data.target_audience}
                                    error={announcementForm.errors.target_audience}
                                    onChange={(e) =>
                                        announcementForm.setData('target_audience', e.target.value)
                                    }
                                >
                                    <option value="all">Semua (Wali & Pengajar)</option>
                                    <option value="parents">Wali Santri</option>
                                    <option value="teachers">Pengajar</option>
                                </Select>
                                <Textarea
                                    label="Isi Pengumuman"
                                    required
                                    rows={3}
                                    value={announcementForm.data.content}
                                    error={announcementForm.errors.content}
                                    onChange={(e) =>
                                        announcementForm.setData('content', e.target.value)
                                    }
                                />
                                <Button
                                    type="submit"
                                    variant="primary"
                                    loading={announcementForm.processing}
                                >
                                    Publikasikan
                                </Button>
                            </form>
                        </Card>
                    </div>
                )}
            </div>

            {/* Student Create / Edit Modal */}
            <Modal
                open={studentModal}
                onClose={() => {
                    setStudentModal(false);
                    setEditingStudent(null);
                }}
                title={
                    editingStudent
                        ? `Edit Santri: ${editingStudent.full_name}`
                        : 'Tambah Santri TPQ Baru'
                }
            >
                <form onSubmit={submitStudent} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Nama Lengkap"
                            required
                            value={studentForm.data.full_name}
                            error={studentForm.errors.full_name}
                            onChange={(e) => studentForm.setData('full_name', e.target.value)}
                        />
                        <Input
                            label="Nama Panggilan"
                            value={studentForm.data.nickname}
                            error={studentForm.errors.nickname}
                            onChange={(e) => studentForm.setData('nickname', e.target.value)}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Select
                            label="Jenis Kelamin"
                            value={studentForm.data.gender}
                            error={studentForm.errors.gender}
                            onChange={(e) => studentForm.setData('gender', e.target.value)}
                        >
                            <option value="L">Laki-laki (L)</option>
                            <option value="P">Perempuan (P)</option>
                        </Select>
                        <Input
                            type="date"
                            label="Tanggal Lahir"
                            value={studentForm.data.birth_date}
                            error={studentForm.errors.birth_date}
                            onChange={(e) => studentForm.setData('birth_date', e.target.value)}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Select
                            label="Status Santri"
                            value={studentForm.data.status}
                            error={studentForm.errors.status}
                            onChange={(e) => studentForm.setData('status', e.target.value)}
                        >
                            <option value="pending">Pending</option>
                            <option value="active">Active</option>
                            <option value="graduated">Graduated</option>
                            <option value="inactive">Inactive</option>
                        </Select>
                        <Select
                            label="Jenjang"
                            value={studentForm.data.level}
                            error={studentForm.errors.level}
                            onChange={(e) => studentForm.setData('level', e.target.value)}
                        >
                            <option value="Iqro 1-3">Iqro 1-3</option>
                            <option value="Iqro 4-6">Iqro 4-6</option>
                            <option value="Al-Qur'an">Al-Qur'an</option>
                            <option value="Tahfidz">Tahfidz</option>
                        </Select>
                    </div>

                    <Select
                        label="Penempatan Kelas"
                        value={studentForm.data.tpq_class_id}
                        error={studentForm.errors.tpq_class_id}
                        onChange={(e) => studentForm.setData('tpq_class_id', e.target.value)}
                    >
                        <option value="">-- Belum ditempatkan --</option>
                        {classes.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name} ({c.level})
                            </option>
                        ))}
                    </Select>

                    <Textarea
                        label="Catatan"
                        rows={2}
                        value={studentForm.data.notes}
                        error={studentForm.errors.notes}
                        onChange={(e) => studentForm.setData('notes', e.target.value)}
                    />

                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                setStudentModal(false);
                                setEditingStudent(null);
                            }}
                        >
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={studentForm.processing}>
                            {editingStudent ? 'Simpan Perubahan' : 'Tambah Santri'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Class Create / Edit Modal */}
            <Modal
                open={classModal}
                onClose={() => {
                    setClassModal(false);
                    setEditingClass(null);
                }}
                title={editingClass ? `Edit Kelas: ${editingClass.name}` : 'Tambah Kelas TPQ Baru'}
            >
                <form onSubmit={submitClass} className="space-y-4">
                    <Input
                        label="Nama Kelas"
                        required
                        value={classForm.data.name}
                        error={classForm.errors.name}
                        onChange={(e) => classForm.setData('name', e.target.value)}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Select
                            label="Jenjang"
                            value={classForm.data.level}
                            error={classForm.errors.level}
                            onChange={(e) => classForm.setData('level', e.target.value)}
                        >
                            <option value="Iqro 1-3">Iqro 1-3</option>
                            <option value="Iqro 4-6">Iqro 4-6</option>
                            <option value="Al-Qur'an">Al-Qur'an</option>
                            <option value="Tahfidz">Tahfidz</option>
                        </Select>
                        <Select
                            label="Pengajar"
                            value={classForm.data.teacher_id}
                            error={classForm.errors.teacher_id}
                            onChange={(e) => classForm.setData('teacher_id', e.target.value)}
                        >
                            <option value="">-- Pilih Pengajar --</option>
                            {teachers.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.full_name}
                                </option>
                            ))}
                        </Select>
                    </div>
                    <Input
                        label="Jadwal"
                        required
                        placeholder="Senin, Rabu, Jumat • 15.30 - 17.00"
                        value={classForm.data.schedule_text}
                        error={classForm.errors.schedule_text}
                        onChange={(e) => classForm.setData('schedule_text', e.target.value)}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Ruangan"
                            value={classForm.data.room}
                            error={classForm.errors.room}
                            onChange={(e) => classForm.setData('room', e.target.value)}
                        />
                        <Input
                            type="number"
                            min={1}
                            label="Kapasitas"
                            value={classForm.data.capacity}
                            error={classForm.errors.capacity}
                            onChange={(e) => classForm.setData('capacity', e.target.value)}
                        />
                    </div>
                    {editingClass && (
                        <Select
                            label="Status Kelas"
                            value={classForm.data.status}
                            error={classForm.errors.status}
                            onChange={(e) => classForm.setData('status', e.target.value)}
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </Select>
                    )}
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                setClassModal(false);
                                setEditingClass(null);
                            }}
                        >
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={classForm.processing}>
                            {editingClass ? 'Simpan Perubahan' : 'Simpan Kelas'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Teacher Create / Edit Modal */}
            <Modal
                open={teacherModal}
                onClose={() => {
                    setTeacherModal(false);
                    setEditingTeacher(null);
                }}
                title={
                    editingTeacher
                        ? `Edit Pengajar: ${editingTeacher.full_name}`
                        : 'Tambah Pengajar TPQ'
                }
            >
                <form onSubmit={submitTeacher} className="space-y-4">
                    <Input
                        label="Nama Lengkap Pengajar"
                        required
                        value={teacherForm.data.full_name}
                        error={teacherForm.errors.full_name}
                        onChange={(e) => teacherForm.setData('full_name', e.target.value)}
                    />
                    <Input
                        label="Nomor Telepon"
                        value={teacherForm.data.phone}
                        error={teacherForm.errors.phone}
                        onChange={(e) => teacherForm.setData('phone', e.target.value)}
                    />
                    <Input
                        label="Bidang / Spesialisasi"
                        value={teacherForm.data.specialization}
                        error={teacherForm.errors.specialization}
                        onChange={(e) => teacherForm.setData('specialization', e.target.value)}
                    />
                    <Input
                        type="email"
                        label="Email Akun Portal (Opsional)"
                        value={teacherForm.data.user_email}
                        error={teacherForm.errors.user_email}
                        onChange={(e) => teacherForm.setData('user_email', e.target.value)}
                    />
                    {editingTeacher && (
                        <Select
                            label="Status Pengajar"
                            value={teacherForm.data.status}
                            error={teacherForm.errors.status}
                            onChange={(e) => teacherForm.setData('status', e.target.value)}
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </Select>
                    )}
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                setTeacherModal(false);
                                setEditingTeacher(null);
                            }}
                        >
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={teacherForm.processing}>
                            {editingTeacher ? 'Simpan Perubahan' : 'Simpan Pengajar'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Announcement Edit Modal */}
            <Modal
                open={Boolean(editingAnnouncement)}
                onClose={() => setEditingAnnouncement(null)}
                title={
                    editingAnnouncement ? `Edit Pengumuman: ${editingAnnouncement.title}` : ''
                }
            >
                {editingAnnouncement && (
                    <form onSubmit={submitAnnouncementEdit} className="space-y-4">
                        <Input
                            label="Judul"
                            required
                            value={editAnnouncementForm.data.title}
                            error={editAnnouncementForm.errors.title}
                            onChange={(e) => editAnnouncementForm.setData('title', e.target.value)}
                        />
                        <Select
                            label="Target Audiens"
                            value={editAnnouncementForm.data.target_audience}
                            error={editAnnouncementForm.errors.target_audience}
                            onChange={(e) =>
                                editAnnouncementForm.setData('target_audience', e.target.value)
                            }
                        >
                            <option value="all">Semua (Wali & Pengajar)</option>
                            <option value="parents">Wali Santri</option>
                            <option value="teachers">Pengajar</option>
                        </Select>
                        <Textarea
                            label="Isi Pengumuman"
                            required
                            rows={4}
                            value={editAnnouncementForm.data.content}
                            error={editAnnouncementForm.errors.content}
                            onChange={(e) =>
                                editAnnouncementForm.setData('content', e.target.value)
                            }
                        />
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditingAnnouncement(null)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                variant="primary"
                                loading={editAnnouncementForm.processing}
                            >
                                Simpan Perubahan
                            </Button>
                        </div>
                    </form>
                )}
            </Modal>

            <BulkImportModal
                open={importTarget === 'students'}
                onClose={() => setImportTarget(null)}
                title="Import Data Santri TPQ"
                description="Unggah file CSV untuk mendaftarkan banyak santri sekaligus (beserta kelas dan akun wali santri)."
                importUrl="/admin/tpq/students/import"
                templateUrl="/admin/tpq/students/template"
                columnsHint={[
                    'full_name',
                    'nickname',
                    'gender',
                    'birth_date',
                    'level',
                    'status',
                    'class_name',
                    'parent_name',
                    'parent_phone',
                    'parent_email',
                    'relationship',
                    'notes',
                ]}
            />

            <BulkImportModal
                open={importTarget === 'classes'}
                onClose={() => setImportTarget(null)}
                title="Import Data Kelas TPQ"
                description="Unggah file CSV untuk membuat banyak kelas TPQ sekaligus."
                importUrl="/admin/tpq/classes/import"
                templateUrl="/admin/tpq/classes/template"
                columnsHint={[
                    'name',
                    'level',
                    'teacher_name',
                    'schedule_text',
                    'room',
                    'capacity',
                    'status',
                ]}
            />

            <BulkImportModal
                open={importTarget === 'teachers'}
                onClose={() => setImportTarget(null)}
                title="Import Data Pengajar TPQ"
                description="Unggah file CSV untuk menambahkan banyak pengajar TPQ sekaligus."
                importUrl="/admin/tpq/teachers/import"
                templateUrl="/admin/tpq/teachers/template"
                columnsHint={['full_name', 'phone', 'specialization', 'user_email', 'status']}
            />
        </AdminLayout>
    );
}
