export function parseRegisteredEmails(contents: string): Map<string, number> {
  const registered = new Map<string, number>();
  for (const line of contents.split(/\r?\n/)) {
    const entry = line.trim();
    if (!entry || entry.startsWith("#")) continue;
    // The separator needs spaces so hyphens in email addresses remain valid.
    const [email, dataset = "1"] = entry.split(/\s+-\s+/);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) continue;
    const id = /^\d+$/.test(dataset.trim()) ? Number(dataset) : 1;
    registered.set(email.toLowerCase(), Number.isSafeInteger(id) && id > 0 ? id : 1);
  }
  return registered;
}
