"use client";

import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ConfigProvider, theme } from "antd";

export function AntdProviders({ children }: { children: React.ReactNode }) {
  return (
    <AntdRegistry>
      <ConfigProvider
        theme={{
          algorithm: theme.darkAlgorithm,
          token: {
            colorPrimary: "#6fa8a0",
            colorBgBase: "#070b16",
            colorTextBase: "#e8ecf4",
            borderRadius: 10,
            fontFamily:
              'var(--font-next), "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
          },
        }}
      >
        {children}
      </ConfigProvider>
    </AntdRegistry>
  );
}
