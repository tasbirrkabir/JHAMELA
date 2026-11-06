// Slug generator supporting English, numbers, and Bengali characters without stripping vowels
export function slugifyCompany(name: string): string {
  const trimmed = name.trim().toLowerCase();
  
  // Replace spaces, punctuation, special symbols with single dash
  const slug = trimmed
    .replace(/['"`]/g, "")
    .replace(/[^\u0980-\u09FFA-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || `org-${Date.now()}`;
}
