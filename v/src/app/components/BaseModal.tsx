/* eslint-disable @typescript-eslint/no-explicit-any */
import { Modal } from "antd";
import React, { useEffect, useState } from "react";

export interface BaseModalProps {
  open: boolean;
  onCancel: () => void;
  onOk?: any;
  title?: string;
  children?: React.ReactNode;
  width?: number;
  key?: any;
  className?: string;
  centered?: boolean;
  offPadding?: boolean;
}

function BaseModal({
  open,
  onCancel,
  onOk,
  children,
  title,
  width,
  className,
  centered = true,
  offPadding,
}: BaseModalProps) {
  const [keyModal, setKeyModal] = useState<number>(Date.now());

  useEffect(() => {
    if (open) {
      setKeyModal(Date.now());
    }
  }, [open]);

  return (
    <Modal
      style={{ padding: 0 }}
      centered={centered}
      key={keyModal}
      destroyOnClose
      className={`rounded-2xl overflow-hidden shadow-2xl ${className ?? ""}`}
      onCancel={onCancel}
      footer={<div />}
      open={open}
      onOk={onOk}
      width={width ?? 800}
      modalRender={(node) => (
        <div className="bg-[#0f172a] text-slate-100 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl shadow-black/80 animate-fade-in">
          {node}
        </div>
      )}
    >
      <div className={`${offPadding ? "" : "px-8 py-6"} w-full relative text-slate-100`}>
        <div className={`w-full ${offPadding ? "" : "rounded-xl"} flex flex-col items-center`}>
          {title && (
            <div className="text-2xl font-black mb-6 w-full text-center bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
              <p>{title}</p>
            </div>
          )}
          {children}
        </div>
      </div>
    </Modal>
  );
}

export default BaseModal;
