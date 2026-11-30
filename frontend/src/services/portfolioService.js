import api from "./api";

// Fetch all published portfolio sections from the public API.
export async function getPublishedSections() {
  const response = await api.get("/portfolio-sections/");
  return response.data.sections;
}

// Find one section by its type, such as "about" or "skills".
export function findSectionByType(sections, sectionType) {
  return sections.find((section) => section.section_type === sectionType) || null;
}

// Fetch the first page of projects from the public API.
// The default page size is 10, which is enough until you have more projects.
export async function getProjects() {
  const response = await api.get("/projects/");
  return response.data.projects;
}


// Fetch all skills from the public API.
export async function getSkills() {
  const response = await api.get("/skills/");
  return response.data.skills;
}


// Fetch all education records from the public API.
export async function getEducation() {
  const response = await api.get("/education/");
  return response.data.education;
}

// Fetch all experience records from the public API.
export async function getExperience() {
  const response = await api.get("/experience/");
  return response.data.experiences;
}

// Fetch all achievements from the public API.
export async function getAchievements() {
  const response = await api.get("/achievements/");
  return response.data.achievements;
}

// Fetch all published certifications from the public API.
export async function getCertifications() {
  const response = await api.get("/certifications/");
  return response.data.certifications;
}

// Fetch the published resumes. The Resume section must be published for items to appear.
export async function getResumes() {
  const response = await api.get("/resumes/");
  return response.data.resumes;
}

// Fetch public contact details.
// The API returns 404 while the Contact section is unpublished, so we return null instead.
export async function getContact() {
  try {
    const response = await api.get("/contact/");
    return response.data;
  } catch (error) {
    if (error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}