export function validateLoginInput(username, password) {
    const errors = {};
    
    if (!username || username.trim() === "") {
        errors.username = "Username is required.";
    }
    
    if (!password || password.trim() === "") {
        errors.password = "Password is required.";
    }
    
    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
}

export function validateRole(roleId) {
    const validRoles = [1, 2]; // 1 for admin, 2 for employee
    return validRoles.includes(roleId);
}