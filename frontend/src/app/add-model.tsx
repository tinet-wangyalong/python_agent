import { useRef, useState, type FormEvent } from "react";
import { createModel, modelError } from "@/api/models";

export default function AddModel({ onAdded, disabled }: {
  onAdded: () => void;
  disabled: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    const id = String(form.get("id")).trim();
    const provider = String(form.get("provider")).trim();

    if (!name || !id || !provider) return setError("请填写完整的模型信息。");
    if (id.includes("/") || id === "." || id === "..") {
      return setError("模型标识不能包含 /，也不能为 . 或 ..。");
    }

    setSaving(true);
    setError("");
    try {
      await createModel({ id, name, provider, enabled: form.has("enabled") });
      dialog.current?.close();
      onAdded();
    } catch (error) {
      setError(modelError(error, "添加模型失败，请重试。"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button className="primary" disabled={disabled} onClick={() => dialog.current?.showModal()}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10" /></svg>
        新增模型
      </button>
      <dialog ref={dialog} aria-labelledby="add-title"
        onCancel={(event) => { if (saving) event.preventDefault(); }}
        onClose={() => {
          dialog.current?.querySelector("form")?.reset();
          setError("");
        }}>
        <form onSubmit={submit}>
          <h2 id="add-title">新增模型</h2>
          <label>模型名称<input name="name" required maxLength={100} placeholder="例如 GPT-4o" /></label>
          <label>模型标识<input name="id" required maxLength={100} placeholder="例如 gpt-4o" /></label>
          <label>服务商<input name="provider" list="providers" required maxLength={60} placeholder="例如 openai" /></label>
          <label><input type="checkbox" name="enabled" defaultChecked /> 启用模型</label>
          {error && <p className="danger" role="alert">{error}</p>}
          <div className="actions">
            <button type="button" disabled={saving} onClick={() => dialog.current?.close()}>取消</button>
            <button className="primary" type="submit" disabled={saving}>{saving ? "添加中…" : "添加"}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
