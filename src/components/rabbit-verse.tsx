import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  loginAdmin,
  logoutAdmin,
  getAdminState,
  listAdminFiles,
  listRabbitFiles,
  prepareRabbitUpload,
  saveRabbitFile,
  editRabbitFile,
  deleteRabbitFile,
  openRabbitFile,
} from "@/lib/rabbit.functions";
import { isRabbitReleased } from "@/lib/rabbit-rules";

type RabbitFile = Awaited<ReturnType<typeof listRabbitFiles>>[number];
export function RabbitVerse({ adminPanel = false }: { adminPanel?: boolean }) {
  const cache = useQueryClient();
  const stateFn = useServerFn(getAdminState);
  const publicFn = useServerFn(listRabbitFiles);
  const adminFn = useServerFn(listAdminFiles);
  const loginFn = useServerFn(loginAdmin);
  const logoutFn = useServerFn(logoutAdmin);
  const prepareFn = useServerFn(prepareRabbitUpload);
  const saveFn = useServerFn(saveRabbitFile);
  const editFn = useServerFn(editRabbitFile);
  const deleteFn = useServerFn(deleteRabbitFile);
  const openFn = useServerFn(openRabbitFile);
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [editing, setEditing] = useState<RabbitFile | null>(null);
  const [notice, setNotice] = useState("");
  const [inputKey, setInputKey] = useState(0);
  const state = useQuery({
    queryKey: ["rabbit-admin-session"],
    queryFn: () => stateFn(),
    enabled: adminPanel,
    retry: false,
  });
  const admin = adminPanel && state.data?.admin === true;
  const files = useQuery({
    queryKey: ["rabbit-files", admin ? "admin" : "public"],
    queryFn: () => (admin ? adminFn() : publicFn()),
    enabled: !adminPanel || admin,
    retry: false,
  });
  const refresh = async () => {
    await cache.invalidateQueries({ queryKey: ["rabbit-files"] });
  };
  const login = useMutation({
    mutationFn: () => loginFn({ data: { password } }),
    onSuccess: async (result) => {
      setPassword("");
      setNotice(result.ok ? "" : "Senha incorreta.");
      await cache.invalidateQueries({ queryKey: ["rabbit-admin-session"] });
    },
  });
  const logout = useMutation({
    mutationFn: () => logoutFn(),
    onSuccess: async () => {
      cache.removeQueries({ queryKey: ["rabbit-files", "admin"] });
      await cache.invalidateQueries({ queryKey: ["rabbit-admin-session"] });
      setNotice("");
    },
  });
  const save = useMutation({
    mutationFn: async () => {
      const release_at = date ? new Date(`${date}T00:00:00-03:00`).toISOString() : null;
      if (editing) return editFn({ data: { id: editing.id, name, release_at } });
      if (!file) throw new Error("Escolha um arquivo.");
      if (file.size > 20 * 1024 * 1024) throw new Error("O arquivo deve ter até 20 MB.");
      const upload = await prepareFn({ data: { filename: file.name } });
      const { error } = await supabase.storage
        .from("rabbit-files")
        .uploadToSignedUrl(upload.path, upload.token, file);
      if (error)
        throw new Error("Não foi possível enviar. Use um dos formatos aceitos e até 20 MB.");
      return saveFn({ data: { name, release_at, path: upload.path, original_name: file.name } });
    },
    onSuccess: async () => {
      setName("");
      setDate("");
      setFile(null);
      setEditing(null);
      setInputKey((v) => v + 1);
      setNotice("Arquivo salvo.");
      await refresh();
    },
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: refresh,
  });
  const open = useMutation({
    mutationFn: (args: { id: string; tab: Window | null }) => openFn({ data: { id: args.id } }),
    onSuccess: (result, args) => {
      if (args.tab) args.tab.location.href = result.url;
      else setNotice("Permita abrir novas abas para visualizar o arquivo.");
    },
    onError: (_error, args) => {
      args.tab?.close();
    },
  });
  const error =
    login.error ??
    logout.error ??
    save.error ??
    remove.error ??
    open.error ??
    state.error ??
    files.error;
  if (adminPanel && !admin)
    return (
      <div className="rabbit-login">
        <form
          className="admin-form"
          onSubmit={(e) => {
            e.preventDefault();
            setNotice("");
            login.mutate();
          }}
        >
          <h2>Painel de administração</h2>
          <p>Digite sua senha para gerenciar os arquivos do Rabbit Verse.</p>
          <label>
            Senha
            <input
              autoFocus
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <Button variant="retro" disabled={login.isPending || state.isPending}>
            Entrar
          </Button>
          {(notice || error) && (
            <p role="alert">
              {notice || (error instanceof Error ? error.message : "Não foi possível entrar.")}
            </p>
          )}
        </form>
      </div>
    );
  return (
    <div className="rabbit-body">
      <div className="rabbit-toolbar">
        <span>C:\Rabbit Verse\</span>
        <Button variant="retro" onClick={() => void refresh()}>
          Atualizar
        </Button>
        {admin && (
          <Button variant="retro" disabled={logout.isPending} onClick={() => logout.mutate()}>
            Sair do painel
          </Button>
        )}
      </div>
      {admin && (
        <form
          className="admin-form"
          onSubmit={(e) => {
            e.preventDefault();
            setNotice("");
            save.mutate();
          }}
        >
          <h2>{editing ? "Editar arquivo" : "Adicionar arquivo"}</h2>
          <label>
            Nome do arquivo
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={160}
              required
            />
          </label>
          {!editing && (
            <label>
              Arquivo
              <input
                key={inputKey}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.txt,.mp4,.zip"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                required
              />
            </label>
          )}
          <label>
            Dia do lançamento (opcional)
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <p>
            Sem data: disponível imediatamente. Com data: liberação à meia-noite de Brasília. PDF,
            imagens, TXT, MP4 ou ZIP · até 20 MB.
          </p>
          <div className="admin-actions">
            <Button variant="retro" disabled={save.isPending}>
              {save.isPending ? "Salvando…" : "Salvar arquivo"}
            </Button>
            {editing && (
              <Button
                type="button"
                variant="retro"
                onClick={() => {
                  setEditing(null);
                  setName("");
                  setDate("");
                }}
              >
                Cancelar edição
              </Button>
            )}
          </div>
        </form>
      )}
      {(notice || error) && (
        <p role="status" className="rabbit-notice">
          {error instanceof Error ? error.message : notice}
        </p>
      )}
      <div className="rabbit-file-area" aria-label="Arquivos do Rabbit Verse">
        {files.isPending && <p>Carregando arquivos…</p>}
        {files.data?.map((item) => (
          <div key={item.id} className="rabbit-file">
            <Button
              variant="retro"
              disabled={open.isPending}
              onClick={() => {
                const tab = window.open("about:blank", "_blank");
                if (tab) tab.opener = null;
                open.mutate({ id: item.id, tab });
              }}
            >
              ▤ {item.name}
            </Button>
            {admin && (
              <>
                <span>
                  {isRabbitReleased(item.release_at)
                    ? "Liberado"
                    : `Agendado: ${new Date(item.release_at!).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}`}
                </span>
                <Button
                  variant="retro"
                  onClick={() => {
                    setEditing(item);
                    setName(item.name);
                    setDate(
                      item.release_at
                        ? new Date(item.release_at).toLocaleDateString("en-CA", {
                            timeZone: "America/Sao_Paulo",
                          })
                        : "",
                    );
                  }}
                >
                  Editar
                </Button>
                <Button
                  variant="retro"
                  disabled={remove.isPending}
                  onClick={() => {
                    if (window.confirm(`Excluir ${item.name}?`)) remove.mutate(item.id);
                  }}
                >
                  Excluir
                </Button>
              </>
            )}
          </div>
        ))}
      </div>
      <div className="rabbit-status">
        {files.data?.length ?? 0} arquivo(s){admin && " · Administração"}
      </div>
    </div>
  );
}
