export const certificationsEditor = {
  title: "Certifications",
  subtitle: "Certificates shown in your Certifications section. Each PDF is stored in Cloudinary.",
  basePath: "/certifications",
  listKey: "certifications",
  primaryLabel: (record) => record.title,
  secondaryLabel: (record) =>
    [record.issuing_organization, record.issue_date].filter(Boolean).join(" · "),
  fields: [
    { name: "title", label: "Title", type: "text", minLength: 2, maxLength: 150 },
    { name: "issuing_organization", label: "Issuing organization", type: "text", minLength: 2, maxLength: 150 },
    { name: "issue_date", label: "Issue date (e.g. 2025-06-18)", type: "text", optional: true },
    { name: "display_order", label: "Display order", type: "number", min: 0, defaultValue: 0 },
  ],
};