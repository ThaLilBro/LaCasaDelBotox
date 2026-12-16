export const base44 = {
  entities: {
    TreatmentImage: {
      filter: async () => [],
      create: async (data) => data,
      delete: async () => {},
    },
  },
  integrations: {
    Core: {
      UploadFile: async ({ file }) => ({ file_url: URL.createObjectURL(file) }),
    },
  },
};
