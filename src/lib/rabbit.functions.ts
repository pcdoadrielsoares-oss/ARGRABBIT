import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { adminSession, requireAdmin, passwordMatches, publicClient } from "./rabbit.server";
import { isRabbitReleased } from "./rabbit-rules";
const idSchema = z.object({ id: z.uuid() });
const fileSchema = z.object({
  name: z.string().trim().min(1).max(160),
  release_at: z.iso.datetime().nullable(),
});
export const loginAdmin = createServerFn({ method: "POST" })
  .inputValidator(z.object({ password: z.string().max(200) }))
  .handler(async ({ data }) => {
    if (!passwordMatches(data.password)) return { ok: false };
    await (await adminSession()).update({ admin: true });
    return { ok: true };
  });
export const logoutAdmin = createServerFn({ method: "POST" }).handler(async () => {
  await (await adminSession()).clear();
  return { ok: true };
});
export const getAdminState = createServerFn({ method: "GET" }).handler(async () => ({
  admin: !!(await adminSession()).data.admin,
}));
export const listRabbitFiles = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("rabbit_files")
    .select("id,name,original_name,mime_type,bytes,release_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error("Não foi possível carregar os arquivos.");
  return data;
});
export const listAdminFiles = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("rabbit_files")
    .select("id,name,original_name,mime_type,bytes,release_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error("Não foi possível carregar os arquivos.");
  return data;
});
export const prepareRabbitUpload = createServerFn({ method: "POST" })
  .inputValidator(z.object({ filename: z.string().min(1).max(200) }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const path = `${crypto.randomUUID()}/${data.filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { data: upload, error } = await supabaseAdmin.storage
      .from("rabbit-files")
      .createSignedUploadUrl(path);
    if (error || !upload) throw new Error("Não foi possível preparar o envio.");
    return { path, token: upload.token };
  });
export const saveRabbitFile = createServerFn({ method: "POST" })
  .inputValidator(
    fileSchema.extend({
      path: z.string().regex(/^[a-f0-9-]{36}\/[a-zA-Z0-9._-]+$/),
      original_name: z.string().min(1).max(200),
    }),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: info, error: infoError } = await supabaseAdmin.storage
      .from("rabbit-files")
      .info(data.path);
    if (infoError || !info) throw new Error("O envio do arquivo não foi concluído.");
    const { error } = await supabaseAdmin.from("rabbit_files").insert({
      name: data.name,
      release_at: data.release_at,
      storage_path: data.path,
      original_name: data.original_name,
      mime_type: info.contentType ?? "application/octet-stream",
      bytes: info.size ?? 0,
    });
    if (error) {
      await supabaseAdmin.storage.from("rabbit-files").remove([data.path]);
      throw new Error("Não foi possível salvar o arquivo.");
    }
    return { ok: true };
  });
export const editRabbitFile = createServerFn({ method: "POST" })
  .inputValidator(fileSchema.extend({ id: z.uuid() }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("rabbit_files")
      .update({ name: data.name, release_at: data.release_at })
      .eq("id", data.id);
    if (error) throw new Error("Não foi possível editar o arquivo.");
    return { ok: true };
  });
export const deleteRabbitFile = createServerFn({ method: "POST" })
  .inputValidator(idSchema)
  .handler(async ({ data }) => {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: file, error } = await supabaseAdmin
      .from("rabbit_files")
      .select("storage_path")
      .eq("id", data.id)
      .single();
    if (error) throw new Error("Arquivo não encontrado.");
    const { error: storageError } = await supabaseAdmin.storage
      .from("rabbit-files")
      .remove([file.storage_path]);
    if (storageError) throw new Error("Não foi possível excluir o arquivo.");
    const { error: deleteError } = await supabaseAdmin
      .from("rabbit_files")
      .delete()
      .eq("id", data.id);
    if (deleteError) throw new Error("Não foi possível excluir o registro.");
    return { ok: true };
  });
export const openRabbitFile = createServerFn({ method: "POST" })
  .inputValidator(idSchema)
  .handler(async ({ data }) => {
    const session = await adminSession();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: file, error } = await supabaseAdmin
      .from("rabbit_files")
      .select("storage_path,release_at")
      .eq("id", data.id)
      .single();
    if (error || !file || (!session.data.admin && !isRabbitReleased(file.release_at)))
      throw new Error("Este arquivo ainda não está disponível.");
    const { data: link, error: linkError } = await supabaseAdmin.storage
      .from("rabbit-files")
      .createSignedUrl(file.storage_path, 60);
    if (linkError || !link) throw new Error("Não foi possível abrir o arquivo.");
    // Use the browser-reachable Cloud host, including in isolated previews.
    const url = new URL(link.signedUrl);
    const browserHost = process.env["VITE_SUPABASE_URL"];
    return { url: browserHost ? `${browserHost}${url.pathname}${url.search}` : link.signedUrl };
  });
