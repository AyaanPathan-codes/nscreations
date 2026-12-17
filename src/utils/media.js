const MEDIA_URL = import.meta.env.VITE_MEDIA_URL
  || "https://media.nscreations.in";

export const mediaUrl = (path) => {
  return `${MEDIA_URL}/portfolio/${path}`;
};