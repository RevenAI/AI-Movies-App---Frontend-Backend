

/**
 * Validates password strength
 * @param {string} password - The password to validate
 * @returns {{
*   isValid: boolean,
*   message?: string
* }} - Validation result with optional message
* @example
* // Valid password
* validatePassword('Secure123!') 
* // Returns: { isValid: true }
*
* @example
* // Invalid password (missing special char)
* validatePassword('Weak1234')
* // Returns: { 
* //   isValid: false, 
* //   message: 'Missing special character' 
* // }
*
* @example
* // Common usage in controller:
* const result = validatePassword(req.body.password);
* if (!result.isValid) {
*   throw new Error(result.message);
* }
*/
export const validatePassword = (password) => {
const requirements = {
    minLength: password.length >= 8,
    maxLength: password.length <= 128,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
    noWeakPattern: !/(password|123456|qwerty)/i.test(password)
};

if (!requirements.minLength) return { isValid: false, message: 'Password must be at least 8 characters' };
if (!requirements.maxLength) return { isValid: false, message: 'Password cannot exceed 128 characters' };
if (!requirements.hasUpper) return { isValid: false, message: 'Missing uppercase letter' };
if (!requirements.hasLower) return { isValid: false, message: 'Missing lowercase letter' };
if (!requirements.hasNumber) return { isValid: false, message: 'Missing number' };
if (!requirements.hasSpecial) return { isValid: false, message: 'Missing special character' };
if (!requirements.noWeakPattern) return { isValid: false, message: 'Password contains a weak pattern' };

return { isValid: true };
};

/**
 * Validates an email address with user-friendly messaging
 * @param {string} email - The email to validate
 * @returns {{
*   isValid: boolean,
*   message?: string
* }} - Validation result with helpful guidance
* @example
* // Valid email
* validateEmail('user@example.com')
* // Returns: { isValid: true }
*
* @example
* // Invalid email (missing @)
* validateEmail('userexample.com')
* // Returns: {
* //   isValid: false,
* //   message: 'Email must contain an @ symbol (e.g., user@example.com)'
* // }
*
* @example
* // Common middleware usage:
* const { isValid, message } = validateEmail(req.body.email);
* if (!isValid) {
*   return res.status(400).json({ error: message });
* }
* next(); 
*/
export const validateEmail = (email) => {
 const trimmedEmail = email ? email.trim() : '';

 if (!trimmedEmail) {
   return { 
     isValid: false, 
     message: 'Email address is required' 
   };
 }

 if (trimmedEmail.length > 254) {
   return {
     isValid: false,
     message: 'Email is too long (max 254 characters)'
   };
 }

 // Basic format check with explanation
 if (!/@/.test(trimmedEmail)) {
   return {
     isValid: false,
     message: 'Email must contain an @ symbol (e.g., user@example.com)'
   };
 }

 // Split to check local and domain parts
 const parts = trimmedEmail.split('@');
 if (parts.length !== 2) {
   return {
     isValid: false,
     message: 'Email must contain exactly one @ symbol'
   };
 }

 const [localPart, domain] = parts;

 if (!localPart) {
   return {
     isValid: false,
     message: 'Missing text before @ (e.g., username@example.com)'
   };
 }

 if (!domain) {
   return {
     isValid: false,
     message: 'Missing domain after @ (e.g., user@example.com)'
   };
 }

 if (!/\./.test(domain)) {
   return {
     isValid: false,
     message: 'Domain needs a dot (.) (e.g., user@example.com)'
   };
 }

 // Final comprehensive regex check
 const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
 if (!emailRegex.test(trimmedEmail)) {
   return {
     isValid: false,
     message: 'Please enter a valid email (e.g., name@example.com)'
   };
 }

 return { isValid: true };
};

