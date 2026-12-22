"use client";
/* eslint-disable @typescript-eslint/no-unused-vars */
import ConfigProvider from "antd/es/config-provider";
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
    <ConfigProvider theme={{ token: { colorPrimary: "#10b981" } }}>
      <StyleProvider cache={cache}>{children}</StyleProvider>
    </ConfigProvider>
  );
}
