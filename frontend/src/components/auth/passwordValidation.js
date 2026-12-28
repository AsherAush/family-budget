/** Shared new-password validation. Returns Hebrew error or ''. */
export function validateNewPassword(newPassword, confirmPassword) {
  if (!newPassword || newPassword.length < 8) return 'הסיסמה החדשה חייבת להכיל לפחות 8 תווים'
  if (newPassword !== confirmPassword) return 'הסיסמאות אינן תואמות'
  return ''
}
