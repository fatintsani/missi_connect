import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    BookOpen,
    Edit3,
    GraduationCap,
    Megaphone,
    Plus,
    Trash2,
    Users,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminDataTable } from '@/components/ui/AdminDataTable';
import { AdminPageHeader } from '@/components/ui/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/FormControls';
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
    const [tab, setTab] = useState<'students' | 'classes' | 'teachers' | 'announcements'>(
        'students',
    );
    const [editingStudent, setEditingStudent] = useState<TpqAdminProps['students'][number] | null>(
        null,
    );
    const [classModal, setClassModal] = useState(false);
    const [teacherModal, setTeacherModal] = useState(false);

    const studentForm = useForm({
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
    });

    const teacherForm = useForm({
        full_name: '',
        phone: '',
        specialization: '',
        user_email: '',
    });

    const announcementForm = useForm({
        title: '',
        content: '',
        target_audience: 'all',
    });

    const openStudentEdit = (student: TpqAdminProps['students'][number]) => {
        setEditingStudent(student);
        studentForm.setData({
            status: student.status,
            level: student.level,
            tpq_class_id: student.classes?.[0]?.id ? String(student.classes[0].id) : '',
            notes: student.notes || '',
        });
    };

    const submitStudent = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingStudent) return;
        studentForm.put(`/admin/tpq/students/${editingStudent.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditingStudent(null),
        });
    };

    const submitClass = (e: React.FormEvent) => {
        e.preventDefault();
        classForm.post('/admin/tpq/classes', {
            preserveScroll: true,
            onSuccess: () => {
                setClassModal(false);
                classForm.reset();
            },
        });
    };

    const submitTeacher = (e: React.FormEvent) => {
        e.preventDefault();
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

                        <div className="flex gap-2">
                            <Button href="/tpq/portal" variant="outline" size="sm">
                                Buka Portal TPQ
                            </Button>
                            {tab === 'classes' && (
                                <Button
                                    variant="primary"
                                    size="icon"
                                    onClick={() => setClassModal(true)}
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
                                    onClick={() => setTeacherModal(true)}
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
                                    <span className="font-semibold text-dark-green">
                                        {s.full_name}
                                    </span>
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
                                    <Button
                                        variant="warning"
                                        size="icon-sm"
                                        onClick={() => openStudentEdit(s)}
                                        title="Kelola & Tempatkan Kelas"
                                        aria-label="Kelola & Tempatkan Kelas"
                                    >
                                        <Edit3 className="h-3.5 w-3.5" />
                                    </Button>
                                ),
                            },
                        ]}
                    />
                )}

                {tab === 'classes' && (
                    <div className="grid gap-4 md:grid-cols-2">
                        {classes.map((cls) => (
                            <Card key={cls.id} className="p-5 space-y-2">
                                <div className="flex items-center justify-between">
                                    <Badge variant="soft-green">{cls.level}</Badge>
                                    <span className="text-xs font-semibold text-grey">
                                        {cls.students_count ?? 0} / {cls.capacity} santri
                                    </span>
                                </div>
                                <h3 className="text-base font-bold text-dark-green">{cls.name}</h3>
                                <p className="text-xs text-grey">
                                    Pengajar: {cls.teacher?.full_name || 'Belum ditentukan'} •{' '}
                                    {cls.schedule_text}
                                </p>
                            </Card>
                        ))}
                    </div>
                )}

                {tab === 'teachers' && (
                    <div className="grid gap-4 md:grid-cols-2">
                        {teachers.map((t) => (
                            <Card key={t.id} className="p-5 space-y-1">
                                <div className="flex items-center justify-between">
                                    <Badge variant="soft-green">{t.status}</Badge>
                                    <span className="text-xs text-grey">
                                        {t.classes_count ?? 0} kelas
                                    </span>
                                </div>
                                <h3 className="text-base font-bold text-dark-green">
                                    {t.full_name}
                                </h3>
                                <p className="text-xs text-grey">
                                    {t.specialization || 'Pengajar TPQ'} • {t.phone || '-'}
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
                                        <p className="mt-1 text-xs text-grey">{ann.content}</p>
                                    </div>
                                    <Button
                                        variant="danger"
                                        size="icon"
                                        title="Hapus Pengumuman"
                                        aria-label="Hapus Pengumuman"
                                        onClick={() =>
                                            router.delete(`/admin/tpq/announcements/${ann.id}`, {
                                                preserveScroll: true,
                                            })
                                        }
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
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
                                    onChange={(e) =>
                                        announcementForm.setData('title', e.target.value)
                                    }
                                />
                                <Select
                                    label="Target Audiens"
                                    value={announcementForm.data.target_audience}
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

            <Modal
                open={Boolean(editingStudent)}
                onClose={() => setEditingStudent(null)}
                title={editingStudent ? `Kelola Santri: ${editingStudent.full_name}` : ''}
            >
                {editingStudent && (
                    <form onSubmit={submitStudent} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Select
                                label="Status Santri"
                                value={studentForm.data.status}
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
                            onChange={(e) =>
                                studentForm.setData('tpq_class_id', e.target.value)
                            }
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
                            onChange={(e) => studentForm.setData('notes', e.target.value)}
                        />

                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditingStudent(null)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                variant="primary"
                                loading={studentForm.processing}
                            >
                                Simpan
                            </Button>
                        </div>
                    </form>
                )}
            </Modal>

            <Modal
                open={classModal}
                onClose={() => setClassModal(false)}
                title="Tambah Kelas TPQ Baru"
            >
                <form onSubmit={submitClass} className="space-y-4">
                    <Input
                        label="Nama Kelas"
                        required
                        value={classForm.data.name}
                        onChange={(e) => classForm.setData('name', e.target.value)}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Select
                            label="Jenjang"
                            value={classForm.data.level}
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
                        onChange={(e) => classForm.setData('schedule_text', e.target.value)}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Ruangan"
                            value={classForm.data.room}
                            onChange={(e) => classForm.setData('room', e.target.value)}
                        />
                        <Input
                            type="number"
                            min={1}
                            label="Kapasitas"
                            value={classForm.data.capacity}
                            onChange={(e) => classForm.setData('capacity', e.target.value)}
                        />
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setClassModal(false)}
                        >
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={classForm.processing}>
                            Simpan Kelas
                        </Button>
                    </div>
                </form>
            </Modal>

            <Modal
                open={teacherModal}
                onClose={() => setTeacherModal(false)}
                title="Tambah Pengajar TPQ"
            >
                <form onSubmit={submitTeacher} className="space-y-4">
                    <Input
                        label="Nama Lengkap Pengajar"
                        required
                        value={teacherForm.data.full_name}
                        onChange={(e) => teacherForm.setData('full_name', e.target.value)}
                    />
                    <Input
                        label="Nomor Telepon"
                        value={teacherForm.data.phone}
                        onChange={(e) => teacherForm.setData('phone', e.target.value)}
                    />
                    <Input
                        label="Bidang / Spesialisasi"
                        value={teacherForm.data.specialization}
                        onChange={(e) => teacherForm.setData('specialization', e.target.value)}
                    />
                    <Input
                        type="email"
                        label="Email Akun Portal (Opsional)"
                        value={teacherForm.data.user_email}
                        onChange={(e) => teacherForm.setData('user_email', e.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setTeacherModal(false)}
                        >
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={teacherForm.processing}>
                            Simpan Pengajar
                        </Button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}
