import { message, Modal } from "antd";
import axios, { AxiosRequestConfig } from "axios";

const instance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_API,
});

// 请求响应器（处理响应）
instance.interceptors.response.use(
  (response) => {
    const { code, message: msg, data } = response.data;

    if ([200].includes(code)) {
      const successMessage: "modal" | "info" = (
        response.config as AxiosRequestConfig & {
          successsMessage: "modal" | "info";
        }
      ).successsMessage;

      if (successMessage) {
        if (successMessage === "modal") {
          // 弹窗提示
          Modal.success({
            content: msg || "操作成功",
          });
        } else {
          message.success(msg || "操作成功");
        }
      }
      return data;
    }

    // 业务错误统一抛出，由 request 的 catch 决定提示方式，避免调用方拿到 undefined
    return Promise.reject(new Error(msg || "操作失败"));
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const request = async <T = unknown>(
  config: AxiosRequestConfig & {
    successMessage?: "modal" | "info";
    errorMessage?: "modal" | "info";
  }
): Promise<T> => {
  try {
    return (await instance.request(config)) as T;
  } catch (error: unknown) {
    const msg = error ? (error as Error).message : "未知错误";
    if (config.errorMessage === "info") {
      message.error(msg);
    } else if (config.errorMessage === "modal") {
      Modal.error({
        content: msg,
      });
    }

    throw new Error(msg);
  }
};
