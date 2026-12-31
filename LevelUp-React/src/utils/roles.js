export const normalizeRole = (role) => {
    const normalized = String(role ?? '')
        .trim()
        .toLowerCase()
        .replace(/^role_/, '');

    return normalized === 'user' ? 'cliente' : normalized;
};

export const isAdminRole = (role) => {
    return normalizeRole(role) === 'admin';
};