import axios from "axios";
import type { AxiosRequestConfig, AxiosResponse } from "axios";

export type MakeRequestOptions = AxiosRequestConfig & {
  // permitimos pasar el body como string en caso de venir directo del archivo .http
  data?: any;
};

export async function makeRequest<T = any>(
  method: string,
  url: string,
  options: MakeRequestOptions = {},
): Promise<AxiosResponse<T>> {
  const m = method.toUpperCase();

  if (typeof options.data === "string") {
    try {
      options.data = JSON.parse(options.data);
    } catch {}
  }

  return axios({
    method: m as any,
    url,
    ...options,
    validateStatus: () => true,
  });
}
