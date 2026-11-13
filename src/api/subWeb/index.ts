import { request } from "../request";

export type SubWebDto = {
  id: number;
  name: string;
  url: string;
  /** 以下字段为服务端接管预留：后端提供时优先使用，缺省回落到前端本地文案 */
  description?: string;
  tags?: string[];
  /** "game" | "algorithm" | "other" */
  group?: string;
  /** 线性图标名，取值见 project 页的 ICONS 表（bolt/sparkles/grid/map/beaker/cube/cpu/transparentCube） */
  icon?: string;
};

export const getSubWebApi = async () => {
  return await request<SubWebDto[]>({
    method: "GET",
    url: "/sub-webs",
    errorMessage: "info",
  });
};
