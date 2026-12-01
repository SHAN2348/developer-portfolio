export const educationEditor = {
  title: "Education",
  subtitle: "Degrees and academic records shown in your Education section.",
  basePath: "/education",
  listKey: "education",
  idKey: "id",
  primaryLabel: (record) => record.institution,
  secondaryLabel: (record) =>
    `${record.degree}, ${record.field_of_study} (${record.start_year}${
      record.end_year ? ` – ${record.end_year}` : ""
    })`,
  fields: [
    { name: "institution", label: "Institution", type: "text", minLength: 2, maxLength: 150 },
    { name: "degree", label: "Degree", type: "text", minLength: 2, maxLength: 100 },
    { name: "field_of_study", label: "Field of study", type: "text", minLength: 2, maxLength: 100 },
    { name: "start_year", label: "Start year", type: "number", min: 1950, max: 2100 },
    { name: "end_year", label: "End year", type: "number", min: 1950, max: 2100, optional: true },
    { name: "grade", label: "Grade", type: "text", optional: true },
    { name: "description", label: "Description", type: "textarea", optional: true },
    { name: "display_order", label: "Display order", type: "number", min: 0, defaultValue: 0 },
  ],
};