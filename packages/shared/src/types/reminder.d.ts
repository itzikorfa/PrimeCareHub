import type { IconSpec } from './icon-spec';
export type ReminderStatus = 'pending' | 'sent' | 'cancelled';
export interface Reminder {
    id: string;
    scheduleId: string;
    userId: string;
    scheduledAt: string;
    status: ReminderStatus;
    iconSpecSnapshot: IconSpec;
    medicationName: string;
    dosageSummary: string;
    createdAt: string;
    updatedAt: string;
}
//# sourceMappingURL=reminder.d.ts.map