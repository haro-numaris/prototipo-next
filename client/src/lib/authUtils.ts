import { CurrentUser } from './authContext';

/**
 * Checks if the current user has permission to assign the Administrator profile.
 */
export const canAssignAdmin = (currentUser: CurrentUser): boolean => {
  return currentUser.isAdmin || !!currentUser.permissions.users?.assign_admin;
};

/**
 * Checks if the current user can assign a specific profile.
 * If the target profile is 'sys-admin', requires specific permissions.
 */
export const canAssignProfile = (targetProfileId: string, currentUser: CurrentUser): boolean => {
  if (targetProfileId === 'sys-admin') {
    return canAssignAdmin(currentUser);
  }
  return true; // Can assign any other profile if they have access to the user module (assumed)
};
