/** @typedef {'Viewer' | 'Analyst' | 'Admin'} UserRole */

export const ROLES = Object.freeze({
  VIEWER: 'Viewer',
  ANALYST: 'Analyst',
  ADMIN: 'Admin',
});

export const ROLE_VALUES = Object.values(ROLES);
