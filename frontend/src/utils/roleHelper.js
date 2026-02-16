
const roleHelper = {
            // Vérifie si l'utilisateur est admin ou superadmin
        isAdmin : (user) => {
            if (!user || !user.role_id) return false;
            return user.role_id === 2 || user.role_id === 3;
        },

        // Vérifie si l'utilisateur est superadmin
        isSuperAdmin : (user) => {
            if (!user || !user.role_id) return false;
            return user.role_id === 3;
        },

        // Vérifie si l'utilisateur est client
        isClient : (user) => {
            if (!user || !user.role_id) return false;
            return user.role_id === 1;
        },

        // Retourne le nom du rôle
        getRoleName : (roleId) => {
            switch (roleId) {
                case 1:
                    return 'Client';
                case 2:
                    return 'Administrateur';
                case 3:
                    return 'Super Administrateur';
                default:
                    return 'Inconnu';
            }
        }
};

export default roleHelper;

// // Vérifie si l'utilisateur est admin ou superadmin
// export const isAdmin = (user) => {
//     if (!user || !user.role_id) return false;
//     return user.role_id === 2 || user.role_id === 3;
// };

// // Vérifie si l'utilisateur est superadmin
// export const isSuperAdmin = (user) => {
//     if (!user || !user.role_id) return false;
//     return user.role_id === 3;
// };

// // Vérifie si l'utilisateur est client
// export const isClient = (user) => {
//     if (!user || !user.role_id) return false;
//     return user.role_id === 1;
// };

// // Retourne le nom du rôle
// export const getRoleName = (roleId) => {
//     switch (roleId) {
//         case 1:
//             return 'Client';
//         case 2:
//             return 'Administrateur';
//         case 3:
//             return 'Super Administrateur';
//         default:
//             return 'Inconnu';
//     }
// };

