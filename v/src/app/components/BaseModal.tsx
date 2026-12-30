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
      className={`rounded-xl overflow-hidden ${className ?? ""}`}
      onCancel={onCancel}
      footer={<div />}
      open={open}
      onOk={onOk}
      width={width ?? 800}
      modalRender={(node) => (
        <div className="bg-[#121215] text-zinc-100 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
          {node}
        </div>
      )}
    >
      <div className={`${offPadding ? "" : "px-6 py-5"} w-full relative text-zinc-100`}>
        <div className="w-full flex flex-col">
          {title && (
            <div className="text-base font-semibold mb-5 w-full text-zinc-100 border-b border-zinc-800 pb-3">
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
