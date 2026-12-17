import styles from "./models.module.css";
import { useState } from "react";
import { Banner, Button, Form, Modal, Space } from "@douyinfe/semi-ui";
import { IconPlus } from "@douyinfe/semi-icons";
import { createModel, modelError, type Model } from "@/api/models";

type Props = { providers: string[]; disabled: boolean; onAdded: () => void };

export default function AddModel({ providers, disabled, onAdded }: Props) {
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit({ id, name, provider, enabled }: Model) {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await createModel({ id: id.trim(), name: name.trim(), provider: provider.trim(), enabled });
      setVisible(false);
      onAdded();
    } catch (error) {
      setError(modelError(error, "添加模型失败，请重试。"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Button theme="solid" icon={<IconPlus />} disabled={disabled}
        onClick={() => { setError(""); setVisible(true); }}>新增模型</Button>
      <Modal title="新增模型" visible={visible} footer={null} onCancel={() => { if (!saving) setVisible(false); }}>
        <Form<Model> initValues={{ name: "", id: "", provider: "", enabled: true }} onSubmit={submit} disabled={saving}>
          <Form.Input field="name" label="模型名称" placeholder="例如 GPT-4o" maxLength={100}
            rules={[{ required: true, whitespace: true, message: "请输入模型名称" }]} />
          <Form.Input field="id" label="模型标识" placeholder="例如 gpt-4o" maxLength={100}
            rules={[
              { required: true, whitespace: true, message: "请输入模型标识" },
              { pattern: /^(?!\.{1,2}$)[^\s/]+$/, message: "标识不能包含空白字符或 /，也不能为 . 或 .." },
            ]} />
          <Form.AutoComplete field="provider" label="服务商" data={providers} placeholder="例如 openai"
            style={{ width: "100%" }} rules={[
              { required: true, whitespace: true, message: "请输入服务商" },
              { max: 60, message: "服务商名称不能超过 60 个字符" },
            ]} />
          <Form.Switch field="enabled" label="启用模型" labelPosition="left" />
          {error && <Banner type="danger" description={error} closeIcon={null} />}
          <Space className={styles.actions}>
            <Button disabled={saving} onClick={() => setVisible(false)}>取消</Button>
            <Button htmlType="submit" theme="solid" loading={saving}>添加</Button>
          </Space>
        </Form>
      </Modal>
    </>
  );
}
