import api from "./api";

export async function getVisitSummary() {
  const response = await api.get("/visits/admin");
  return {
    totalVisits: response.data.total_visits,
    uniqueVisitors: response.data.unique_visitors,
    visits: response.data.visits,
  };
}

export async function getProjectCount() {
  const response = await api.get("/projects/");
  return response.data.total_projects;
}

export async function getSectionStatuses() {
  const response = await api.get("/portfolio-sections/admin");
  return response.data.sections;
}

export async function getCertificationCount() {
  const response = await api.get("/certifications/admin");
  return response.data.total_certifications;
}

export async function getContactMessages() {
  const response = await api.get("/contact-messages/admin");
  return response.data.messages;
}


export async function markMessageAsRead(messageId) {
  await api.patch(`/contact-messages/${messageId}/read`);
}

export async function deleteMessage(messageId) {
  await api.delete(`/contact-messages/${messageId}`);
}