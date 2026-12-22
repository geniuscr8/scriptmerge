// First-run welcome tour state and step metadata.
//
// The tour is shown once per browser profile. Completing, skipping or closing
// it stores a marker under ONBOARDING_KEY; replays clear the marker again.

export const ONBOARDING_KEY = 'sm-onboarding-v1';
export const ONBOARDING_VALUE = 'done';

export const ONBOARDING_STEPS = [
  { id: 'intro', label: 'Introduction' },
  { id: 'features', label: 'Features' },
  { id: 'how-to', label: 'How to use' },
];

function defaultStorage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

// Treat unavailable storage as complete so the tour can never trap users in
// a loop when localStorage is blocked.
export function hasCompletedOnboarding(storage = defaultStorage()) {
  if (!storage) return true;
  try {
    return storage.getItem(ONBOARDING_KEY) === ONBOARDING_VALUE;
  } catch {
    return true;
  }
}

export function completeOnboarding(storage = defaultStorage()) {
  if (!storage) return false;
  try {
    storage.setItem(ONBOARDING_KEY, ONBOARDING_VALUE);
    return true;
  } catch {
    return false;
  }
}

export function resetOnboarding(storage = defaultStorage()) {
  if (!storage) return false;
  try {
    storage.removeItem(ONBOARDING_KEY);
    return true;
  } catch {
    return false;
  }
}
