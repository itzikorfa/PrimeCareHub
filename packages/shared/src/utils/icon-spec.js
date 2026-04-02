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
function humanReadableSchedule(schedule) {
    const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    switch (schedule.patternType) {
        case 'specific_times': {
            const times = schedule.timesOfDay ?? [];
            if (times.length === 0)
                return 'No times set';
            return `Daily at ${times.join(', ')}`;
        }
        case 'interval': {
            const h = schedule.intervalHours ?? 0;
            return `Every ${h} hour${h === 1 ? '' : 's'}`;
        }
        case 'days_of_week': {
            const days = (schedule.daysOfWeek ?? []).map((d) => DAY_NAMES[d]).join(', ');
            const times = (schedule.timesOfDay ?? []).join(', ');
            return `${days} at ${times}`;
        }
        default:
            return 'Unknown schedule';
    }
}
//# sourceMappingURL=icon-spec.js.map