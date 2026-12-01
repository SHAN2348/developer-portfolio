export const achievementsEditor = {
  title: "Achievements",
  subtitle: "Verified awards and milestones. Only add items you can prove.",
  basePath: "/achievements",
  listKey: "achievements",
  idKey: "id",
  primaryLabel: (record) => record.title,
  secondaryLabel: (record) =>
    [record.organization, record.date].filter(Boolean).join(" · "),
  fields: [
    { name: "title", label: "Title", type: "text", minLength: 2, maxLength: 150 },
    { name: "description", label: "Description", type: "textarea", minLength: 2, maxLength: 1000 },
    { name: "organization", label: "Organization", type: "text", optional: true },
    { name: "date", label: "Date (e.g. 2025 or 2025-06)", type: "text", optional: true },
    { name: "display_order", label: "Display order", type: "number", min: 0, defaultValue: 0 },
  ],
};