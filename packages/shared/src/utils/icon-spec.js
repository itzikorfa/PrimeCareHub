"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deriveIconSpec = deriveIconSpec;
exports.humanReadableSchedule = humanReadableSchedule;
function deriveIconSpec(medication) {
    return {
        shape: medication.shape ?? 'round',
        color: medication.color,
        sizeLabel: medication.sizeLabel,
        units: medication.unitsPerDose,
        isInjection: medication.type === 'injection',
    };
}
function formatTime(t) {
    const [hourStr, minuteStr] = t.split(':');
    const hour = parseInt(hourStr, 10);
    const minute = parseInt(minuteStr, 10);
    const period = hour < 12 ? 'AM' : 'PM';
    const h = hour % 12 === 0 ? 12 : hour % 12;
    return minute === 0 ? `${h} ${period}` : `${h}:${minuteStr} ${period}`;
}
function formatDosage(dosage) {
    const rounded = Math.round(dosage * 100) / 100;
    return `${rounded} pill${rounded === 1 ? '' : 's'}`;
}
function humanReadableSchedule(schedule) {
    const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    switch (schedule.patternType) {
        case 'specific_times': {
            const slots = schedule.timeSlots ?? [];
            if (slots.length === 0)
                return 'No times set';
            const parts = slots.map((s) => `${formatTime(s.time)} (${formatDosage(s.dosage)})`);
            return `Daily at ${parts.join(' and ')}`;
        }
        case 'interval': {
            const h = schedule.intervalHours ?? 0;
            const dosage = schedule.intervalDosage ?? 1;
            return `Every ${h} hour${h === 1 ? '' : 's'} (${formatDosage(dosage)})`;
        }
        case 'days_of_week': {
            const days = (schedule.daysOfWeek ?? []).map((d) => DAY_NAMES[d]).join(', ');
            const slots = schedule.timeSlots ?? [];
            const parts = slots.map((s) => `${formatTime(s.time)} (${formatDosage(s.dosage)})`);
            return `${days} at ${parts.join(' and ')}`;
        }
        default:
            return 'Unknown schedule';
    }
}
//# sourceMappingURL=icon-spec.js.map