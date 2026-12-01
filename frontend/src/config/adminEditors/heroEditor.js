export const heroEditor = {
  title: "Hero",
  subtitle: "The first thing visitors see on your portfolio.",
  sectionType: "hero",
  defaultTitle: "Hero",
  fields: [
    { name: "name", label: "Your name", type: "text", defaultValue: "Shaik Shan Shareef" },
    { name: "role", label: "Role / headline", type: "text", defaultValue: "Full-Stack Developer" },
    {
      name: "summary",
      label: "Summary",
      type: "textarea",
      defaultValue:
        "I build responsive web applications, Python backend services, and AI-powered solutions.",
    },
    { name: "cta_label", label: "Button text", type: "text", defaultValue: "View my projects" },
  ],
};