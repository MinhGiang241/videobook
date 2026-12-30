"use client";
/* eslint-disable @typescript-eslint/no-unused-vars */
import ConfigProvider from "antd/es/config-provider";
import theme from "antd/es/theme";
import { ReactNode } from "react";
import "@ant-design/v5-patch-for-react-19";
import React from "react";
import type Entity from "@ant-design/cssinjs/es/Cache";
import {
  createCache,
  StyleProvider,
} from "@ant-design/cssinjs/lib/StyleContext";

export default function AntdWrapper({ children }: { children: ReactNode }) {
  const cache = React.useMemo<Entity>(() => createCache(), []);

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: "#10b981",
          colorBgBase: "#0b0f19",
          colorBgContainer: "#1e293b",
          colorBgElevated: "#1e293b",
          colorBorder: "#334155",
          colorBorderSecondary: "#1e293b",
          colorText: "#f8fafc",
          colorTextSecondary: "#cbd5e1",
          borderRadius: 10,
        },
        components: {
          Modal: {
            contentBg: "#0f172a",
            headerBg: "#0f172a",
          },
          Dropdown: {
            colorBgElevated: "#1e293b",
            controlItemBgHover: "#334155",
          },
          Select: {
            selectorBg: "#1e293b",
            optionSelectedBg: "#064e3b",
            optionActiveBg: "#334155",
          },
          Pagination: {
            itemActiveBg: "#10b981",
            itemBg: "#1e293b",
          },
        },
      }}
    >
      <StyleProvider cache={cache}>{children}</StyleProvider>
    </ConfigProvider>
  );
}
