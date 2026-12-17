import {
    format,
    parseISO,
    isValid,
    addDays,
    nextFriday,
    getDay,
    parse,
    startOfWeek,
    formatDistanceToNow,
    formatDistanceToNowStrict,
    isPast,
} from 'date-fns';
import { enUS } from 'date-fns/locale';

/**
 * Shared date-fns utilities to consolidate imports and enable tree-shaking.
 * All date-fns imports should go through this module.
 */

export {
    format,
    parseISO,
    isValid,
    addDays,
    nextFriday,
    getDay,
    parse,
    startOfWeek,
    formatDistanceToNow,
    formatDistanceToNowStrict,
    isPast,
    enUS,
};