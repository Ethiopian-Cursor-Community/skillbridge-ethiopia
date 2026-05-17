export const ADMIN_EMAILS = ["motidessu17@gmail.com", "amaremesele2@gmail.com"];
export const isAdminEmail = (email?: string | null) =>
  !!email && ADMIN_EMAILS.includes(email.trim().toLowerCase());
