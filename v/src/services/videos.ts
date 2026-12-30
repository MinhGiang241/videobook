import axios from "axios";

export const getListItem = async () => {};
export const openVideo = async (url: string | undefined) => {
  return await axios.post(`${process.env.NEXT_PUBLIC_LOCAL}/api/videos/play`, {
    url,
  });
};
export const deleteVideo = async (id: string, deleteFile: boolean) => {
  return await axios.post(
    `${process.env.NEXT_PUBLIC_LOCAL}/api/videos/delete`,
    {
      id,
      deleteFile,
    },
  );
};
export const getDiskStatus = async () => {
  return await axios.get<{ success: boolean; disks: Record<string, boolean> }>(
    `${process.env.NEXT_PUBLIC_LOCAL}/api/videos/disks`,
  );
};
export const exportVideos = async () => {
  return await axios.post<{
    success: boolean;
    count?: number;
    filePath?: string;
    error?: string;
  }>(`${process.env.NEXT_PUBLIC_LOCAL}/api/videos/export`);
};
