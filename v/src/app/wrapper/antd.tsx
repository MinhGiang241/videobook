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
          colorBgBase: "#0a0a0c",
          colorBgContainer: "#141417",
          colorBgElevated: "#18181c",
          colorBorder: "#27272a",
          colorBorderSecondary: "#1f1f23",
          colorText: "#f4f4f5",
          colorTextSecondary: "#a1a1aa",
          borderRadius: 8,
        },
        components: {
          Modal: {
            contentBg: "#121215",
            headerBg: "#121215",
          },
          Dropdown: {
            colorBgElevated: "#18181c",
            controlItemBgHover: "#27272a",
          },
          Select: {
            selectorBg: "#141417",
            optionSelectedBg: "#1f2937",
            optionActiveBg: "#27272a",
          },
          Pagination: {
            itemActiveBg: "#10b981",
            itemBg: "#141417",
          },
        },
      }}
    >
      <StyleProvider cache={cache}>{children}</StyleProvider>
    </ConfigProvider>
  );
}
