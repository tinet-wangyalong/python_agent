import { useEffect, useRef, useState } from "react";
import { getModel, modelError, type Model } from "@/api/models";

export default function ModelDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [model, setModel] = useState<Model | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    dialog.current?.showModal();
    const controller = new AbortController();
    getModel(id, controller.signal).then(setModel).catch((error) => {
      if (!controller.signal.aborted) setError(modelError(error, "加载模型详情失败，请重试。"));
    });
    return () => controller.abort();
  }, [id]);

  return (
    <dialog ref={dialog} aria-labelledby="detail-title" onClose={onClose}>
      <h2 id="detail-title">模型详情</h2>
      {error && <p role="alert" className="danger">{error}</p>}
      {!model && !error && <p role="status">正在加载详情…</p>}
      {model && (
        <dl>
          <dt>模型名称</dt><dd>{model.name}</dd>
          <dt>模型标识</dt><dd>{model.id}</dd>
          <dt>服务商</dt><dd>{model.provider}</dd>
          <dt>状态</dt>
          <dd className={model.enabled ? "online" : "muted"}>{model.enabled ? "启用" : "停用"}</dd>
        </dl>
      )}
      <div className="actions">
        <button className="primary" onClick={() => dialog.current?.close()}>关闭</button>
      </div>
    </dialog>
  );
}
