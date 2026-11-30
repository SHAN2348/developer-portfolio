import api from "./api";

// Send a visitor's message to your admin inbox.
export async function sendContactMessage(messageData) {
  const response = await api.post("/contact-messages/", messageData);
  return response.data;
}