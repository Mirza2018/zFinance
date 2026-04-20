
export const getBaseUrl = () => {
  return import.meta.env.VITE_PUBLIC_SERVER_URL;
};

export const getImageUrl = (key: string | undefined): string | null => {
  if (!key) return null; 
  return import.meta.env.VITE_PUBLIC_IMAGE_URL + key;
};

export const getSocketUrl = () => {
  return import.meta.env.VITE_PUBLIC_SOCKET_URL;
};
