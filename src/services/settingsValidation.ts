import { UserSettings } from '../types';

export interface SettingsValidationErrors {
  userName?: string;
  dailyFocusGoalMinutes?: string;
  focusDuration?: string;
  shortBreakDuration?: string;
  longBreakDuration?: string;
}

export const SETTINGS_LIMITS = {
  dailyFocusGoalMinutes: { min: 15, max: 720, label: 'Daily focus goal' },
  focusDuration: { min: 1, max: 180, label: 'Focus duration' },
  shortBreakDuration: { min: 1, max: 60, label: 'Short break duration' },
  longBreakDuration: { min: 1, max: 90, label: 'Long break duration' },
} as const;

export function validateSettingsDraft(draft: {
  userName: string;
  dailyFocusGoalMinutes: string;
  focusDuration: string;
  shortBreakDuration: string;
  longBreakDuration: string;
}): {
  isValid: boolean;
  errors: SettingsValidationErrors;
  parsed?: Pick<
    UserSettings,
    | 'userName'
    | 'dailyFocusGoalMinutes'
    | 'focusDuration'
    | 'shortBreakDuration'
    | 'longBreakDuration'
  >;
} {
  const errors: SettingsValidationErrors = {};

  const trimmedName = draft.userName.trim();
  if (trimmedName.length === 0) {
    errors.userName = 'Display name cannot be empty.';
  } else if (trimmedName.length > 40) {
    errors.userName = 'Display name must be 40 characters or fewer.';
  }

  const validateInt = (
    raw: string,
    key: keyof typeof SETTINGS_LIMITS
  ): number | null => {
    const { min, max, label } = SETTINGS_LIMITS[key];
    if (raw.trim() === '') {
      errors[key] = `${label} is required.`;
      return null;
    }
    const num = Number(raw);
    if (!Number.isFinite(num) || !Number.isInteger(num)) {
      errors[key] = `${label} must be a whole number.`;
      return null;
    }
    if (num < min || num > max) {
      errors[key] = `${label} must be between ${min} and ${max} minutes.`;
      return null;
    }
    return num;
  };

  const dailyGoal = validateInt(draft.dailyFocusGoalMinutes, 'dailyFocusGoalMinutes');
  const focus = validateInt(draft.focusDuration, 'focusDuration');
  const shortBreak = validateInt(draft.shortBreakDuration, 'shortBreakDuration');
  const longBreak = validateInt(draft.longBreakDuration, 'longBreakDuration');

  const isValid =
    Object.keys(errors).length === 0 &&
    dailyGoal !== null &&
    focus !== null &&
    shortBreak !== null &&
    longBreak !== null;

  return {
    isValid,
    errors,
    parsed: isValid
      ? {
          userName: trimmedName,
          dailyFocusGoalMinutes: dailyGoal,
          focusDuration: focus,
          shortBreakDuration: shortBreak,
          longBreakDuration: longBreak,
        }
      : undefined,
  };
}
