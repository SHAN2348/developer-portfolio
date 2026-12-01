export const skillsEditor = {
  title: "Skills",
  subtitle: "Skills shown in your Skills section, grouped by category.",
  basePath: "/skills",
  listKey: "skills",
  idKey: "id",
  primaryLabel: (record) => record.name,
  secondaryLabel: (record) => `${record.category} · ${record.proficiency}`,
  fields: [
    { name: "name", label: "Skill name", type: "text", minLength: 1, maxLength: 50 },
    { name: "category", label: "Category", type: "text", minLength: 2, maxLength: 50 },
    { name: "proficiency", label: "Proficiency (e.g. Beginner, Intermediate, Advanced)", type: "text", defaultValue: "Beginner" },
    { name: "display_order", label: "Display order", type: "number", min: 0, defaultValue: 0 },
  ],
};