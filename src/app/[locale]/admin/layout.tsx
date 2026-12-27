import { Locale } from "@/i18n.config";
import getTrans from "@/lib/translation";
import AdminTabs from "./_components/AdminTabs";

async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { admin } = await getTrans((await params).locale as Locale);
  return (
    <>
      <AdminTabs tabs={admin.tabs} />
      {children}
    </>
  );
}

export default AdminLayout;
