import { useEffect, useState } from "react";
import { Banner, Descriptions, Modal, Spin, Tag } from "@douyinfe/semi-ui";
import { getModel, modelError, type Model } from "@/api/models";

export default function ModelDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const [model, setModel] = useState<Model | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getModel(id, controller.signal).then(setModel).catch((error) => {
      if (!controller.signal.aborted) setError(modelError(error, "加载模型详情失败，请重试。"));
    });
    return () => controller.abort();
  }, [id]);

  return (
    <Modal title="模型详情" visible onCancel={onClose} footer={null}>
      {error && <Banner type="danger" closeIcon={null} description={error} />}
      {!model && !error && <Spin tip="正在加载详情…" />}
      {model && <Descriptions data={[
        { key: "模型名称", value: model.name },
        { key: "模型标识", value: model.id },
        { key: "服务商", value: model.provider },
        { key: "状态", value: <Tag color={model.enabled ? "green" : "grey"}>{model.enabled ? "启用" : "停用"}</Tag> },
      ]} />}
    </Modal>
  );
}
