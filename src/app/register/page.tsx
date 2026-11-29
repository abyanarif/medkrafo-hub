import { getSystemSetting } from "@/actions/system-settings";
import { RegisterClient } from "./register-client";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const adminWhatsapp = await getSystemSetting("admin_whatsapp");
  return <RegisterClient adminWhatsapp={adminWhatsapp} />;
}
