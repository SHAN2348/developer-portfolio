export const resumesEditor = {
  title: "Resume",
  subtitle: "The resume shown in your Resume section. The first item in display order is shown.",
  basePath: "/resumes",
  listKey: "resumes",
  primaryLabel: (record) => record.title,
  secondaryLabel: (record) => `Display order ${record.display_order}`,
  fields: [
    { name: "title", label: "Title", type: "text", minLength: 2, maxLength: 100, defaultValue: "My Resume" },
    { name: "display_order", label: "Display order", type: "number", min: 0, defaultValue: 10 },
  ],
};