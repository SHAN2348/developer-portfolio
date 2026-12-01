import api from "./api";

// Standard list, create, update, and delete calls for one content type
export function createCollectionApi(basePath, listKey) {
  return {
    async list() {
      const response = await api.get(`${basePath}/admin`);
      return response.data[listKey];
    },
    async create(data) {
      await api.post(`${basePath}/`, data);
    },
    async update(id, data) {
      await api.patch(`${basePath}/${id}`, data);
    },
    async remove(id) {
      await api.delete(`${basePath}/${id}`);
    },
  };
}