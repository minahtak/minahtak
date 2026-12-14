/**
 * Adversarial payload verification specification for Minahtak.com Firestore rules.
 * Covers all 12 Dirty Dozen cases documented in security_spec.md.
 */
export const DIRTY_DOZEN_CASES = [
  { id: '01_unauth_travel_create', path: 'travelLogs/hack_1', expected: 'PERMISSION_DENIED' },
  { id: '02_non_admin_create', path: 'travelLogs/hack_2', expected: 'PERMISSION_DENIED' },
  { id: '03_unverified_email_spoof', path: 'travelLogs/hack_3', expected: 'PERMISSION_DENIED' },
  { id: '04_shadow_field_injection', path: 'travelLogs/hack_4', expected: 'PERMISSION_DENIED' },
  { id: '05_author_uid_spoof', path: 'travelLogs/hack_5', expected: 'PERMISSION_DENIED' },
  { id: '06_client_timestamp_forgery', path: 'travelLogs/hack_6', expected: 'PERMISSION_DENIED' },
  { id: '07_immutable_created_at_edit', path: 'travelLogs/hack_7', expected: 'PERMISSION_DENIED' },
  { id: '08_invalid_culture_type_enum', path: 'cultureItems/hack_8', expected: 'PERMISSION_DENIED' },
  { id: '09_rating_out_of_bounds', path: 'cultureItems/hack_9', expected: 'PERMISSION_DENIED' },
  { id: '10_oversized_title_dow', path: 'careerEntries/hack_10', expected: 'PERMISSION_DENIED' },
  { id: '11_unbounded_gallery_array', path: 'travelLogs/hack_11', expected: 'PERMISSION_DENIED' },
  { id: '12_draft_list_leakage', path: 'travelLogs', expected: 'PERMISSION_DENIED' },
] as const;
