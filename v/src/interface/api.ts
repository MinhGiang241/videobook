import { Video } from "./data";

export interface GetListPost {
  limit?: number;
  skip?: number;
}

export interface ResultResponseOption {
  status?: number;
  data?: {
    list?: { value?: string; label?: string }[];
    success: boolean;
    error?: string;
  };
}

export interface ResultResponseList {
  status?: number;
  data?: {
    list?: Video[];
    total?: number;
    randomSeed?: string;
    success: boolean;
    error?: string;
  };
}

export interface ResultResponseDetails {
  status?: number;
  data?: {
    video?: Video;
    success: boolean;
    error?: string;
  };
}

export interface ResultResponseImage {
  status?: number;
  data?: {
    data?: string;
    success: boolean;
    error?: string;
  };
}
