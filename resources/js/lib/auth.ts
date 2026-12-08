import { usePage } from '@inertiajs/react';

import type { AuthProps, Role } from '../types';

export const roleLabel: Record<Role, string> = {
    user: 'User',
    admin: 'Admin',
    super_admin: 'Super Admin',
};

export function useAuth(): AuthProps {
    const page = usePage();
    const auth = page.props.auth as AuthProps | undefined;

    return auth ?? { user: null, can: { operate: false, manage_users: false } };
}
