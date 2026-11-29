import { getSystemSetting } from "@/actions/system-settings";
import { ForgotPasswordClient } from "./forgot-password-client";

export const dynamic = "force-dynamic";

export default async function ForgotPasswordPage() {
  const adminWhatsapp = await getSystemSetting("admin_whatsapp");
  return <ForgotPasswordClient adminWhatsapp={adminWhatsapp} />;
}
