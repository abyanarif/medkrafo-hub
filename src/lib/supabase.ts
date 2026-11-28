import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

export const BUCKET_NAME = "medkrafo-assets";
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export async function uploadFile(file: File, folder: string = "") {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran file melebihi batas maksimum 5MB");
  }

  const ext = file.name.split(".").pop() ?? "bin";
  const uniqueName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
  const path = folder ? `${folder}/${uniqueName}` : uniqueName;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(path, file, { upsert: true });

  if (error) throw error;

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET_NAME).getPublicUrl(data.path);

  return publicUrl;
}
