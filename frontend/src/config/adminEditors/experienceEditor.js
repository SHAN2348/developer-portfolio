export const experienceEditor = {
  title: "Experience",
  subtitle: "Roles and internships shown in your Experience section.",
  basePath: "/experience",
  listKey: "experiences",
  idKey: "id",
  primaryLabel: (record) => `${record.job_title} · ${record.company}`,
  secondaryLabel: (record) =>
    `${record.start_date} – ${record.currently_working ? "Present" : record.end_date || ""}`,
  fields: [
    { name: "company", label: "Company", type: "text", minLength: 2, maxLength: 150 },
    { name: "job_title", label: "Job title", type: "text", minLength: 2, maxLength: 100 },
    { name: "employment_type", label: "Employment type", type: "text", defaultValue: "Full-time" },
    { name: "location", label: "Location", type: "text", optional: true },
    { name: "start_date", label: "Start date", type: "date" },
    { name: "end_date", label: "End date", type: "date", optional: true },
    { name: "currently_working", label: "I currently work here", type: "checkbox" },
    { name: "description", label: "Description (one bullet per line)", type: "textarea" },
    { name: "display_order", label: "Display order", type: "number", min: 0, defaultValue: 0 },
  ],
};