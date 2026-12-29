import React from 'react';
import { Head } from '@inertiajs/react';
import { Layers } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useI18n } from '@/i18n';

interface RoadmapModuleProps {
    module: {
        title: string;
        phase: string;
        description: string;
    };
}

export default function RoadmapModule({ module }: RoadmapModuleProps) {
    const { t } = useI18n();

    return (
        <AdminLayout title={module.title}>
            <Head title={`${module.title} | Roadmap`} />

            <Card className="max-w-2xl p-8 space-y-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-soft-green-tint text-dark-green">
                        <Layers className="h-5 w-5" />
                    </div>
                    <Badge variant="terracotta">
                        {t.admin.roadmapBadge} {module.phase}
                    </Badge>
                </div>
                <h2 className="text-xl font-bold text-dark-green">{module.title}</h2>
                <p className="text-sm leading-relaxed text-grey">{module.description}</p>
                <p className="rounded-lg border border-grey-border bg-ivory/60 p-3.5 text-xs text-dark-green">
                    {t.admin.roadmapNote}
                </p>
                <div className="pt-2">
                    <Button href="/admin" variant="outline" size="sm">
                        {t.admin.backToOverview}
                    </Button>
                </div>
            </Card>
        </AdminLayout>
    );
}
