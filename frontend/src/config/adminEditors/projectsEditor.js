import ProjectImageControl from "../../components/admin/ProjectImageControl";

export const projectsEditor = {
  title: "Projects",
  subtitle: "Projects shown in your Projects section. Saved changes appear right away.",
  basePath: "/projects",
  listPath: "/projects/?limit=100",
  listKey: "projects",
  ExtraControl: ProjectImageControl,
  idKey: "id",
  primaryLabel: (record) => record.title,
  secondaryLabel: (record) =>
    `${(record.tech_stack || []).join(", ")}${record.featured ? " · Featured" : ""}`,
  fields: [
    { name: "title", label: "Title", type: "text", minLength: 2, maxLength: 100 },
    { name: "description", label: "Description", type: "textarea" },
    { name: "tech_stack", label: "Tech stack (comma separated)", type: "list" },
    { name: "live_url", label: "Live URL", type: "url", optional: true },
    { name: "github_url", label: "GitHub URL", type: "url", optional: true },
    { name: "featured", label: "Featured project", type: "checkbox" },
  ],
};