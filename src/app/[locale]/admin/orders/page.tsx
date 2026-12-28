import { Button } from "@/components/ui/button";
import { Pages, Routes } from "@/constants/enums";
import { Locale } from "@/i18n.config";
import { formatCurrency } from "@/lib/formatters";
import { db } from "@/lib/prisma";
import getTrans from "@/lib/translation";
import { authOptions } from "@/server/auth";
import { UserRole } from "@prisma/client";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { setOrderPaid } from "./_actions/order";

async function OrdersPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect(`/${locale}/${Routes.AUTH}/${Pages.LOGIN}`);
  }
  if (session.user.role !== UserRole.ADMIN) {
    redirect(`/${locale}/${Routes.PROFILE}`);
  }

  const { admin, cart, menuItem, profile } = await getTrans(locale);
  const text = admin.orders;
  // shortcut: shows the latest 100 orders, add pages when there are more
  const orders = await db.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { products: { include: { product: { select: { name: true } } } } },
  });
  const formatDate = new Intl.DateTimeFormat(`${locale}-EG`, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Cairo",
  });

  return (
    <main>
      <section className="section-gap">
        <div className="container">
          <h1 className="text-primary text-center font-bold text-4xl italic mb-10">
            {admin.tabs.orders}
          </h1>
          {orders.length === 0 && (
            <p className="text-accent text-center">{text.noOrders}</p>
          )}
          <ul className="grid gap-6 max-w-3xl mx-auto">
            {orders.map((order) => (
              <li
                key={order.id}
                className="grid gap-4 rounded-md border p-4 text-black"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-semibold">
                    {cart.orderNumber}: {order.id.slice(0, 8)}
                  </h2>
                  <time
                    dateTime={order.createdAt.toISOString()}
                    className="text-sm text-accent"
                  >
                    {formatDate.format(order.createdAt)}
                  </time>
                </div>
                <ul className="grid gap-2">
                  {order.products.map((item) => (
                    <li key={item.id} className="flex justify-between gap-4">
                      <div>
                        <strong>
                          {item.quantity} x <bdi>{item.product.name}</bdi>
                        </strong>
                        <p className="text-sm text-accent">
                          {[item.size, item.dough, ...item.extras]
                            .filter((name) => name !== null)
                            .map((name) => menuItem.options[name])
                            .join(", ")}
                        </p>
                      </div>
                      {item.unitPrice !== null && (
                        <span>
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-accent">{profile.form.email.label}</dt>
                  <dd className="break-all">{order.userEmail}</dd>
                  <dt className="text-accent">{profile.form.phone.label}</dt>
                  <dd>
                    <a href={`tel:${order.phone}`} dir="ltr">
                      {order.phone}
                    </a>
                  </dd>
                  <dt className="text-accent">{profile.form.address.label}</dt>
                  <dd className="whitespace-pre-wrap break-words">
                    <bdi>{order.streetAddress}</bdi>
                  </dd>
                  {order.specialRequest && (
                    <>
                      <dt className="text-accent">{text.specialRequest}</dt>
                      <dd className="whitespace-pre-wrap break-words">
                        <bdi>{order.specialRequest}</bdi>
                      </dd>
                    </>
                  )}
                  <dt className="text-accent">{text.delivery}</dt>
                  <dd>{formatCurrency(order.deliveryFee)}</dd>
                  <dt className="text-accent">{text.total}</dt>
                  <dd className="font-semibold">
                    {formatCurrency(order.totalPrice)}
                  </dd>
                </dl>
                <form
                  action={setOrderPaid.bind(null, order.id, !order.paid)}
                  className="flex items-center justify-between gap-4"
                >
                  <span
                    className={
                      order.paid ? "text-green-700" : "text-destructive"
                    }
                  >
                    {order.paid ? text.paid : text.unpaid}
                  </span>
                  <Button variant={order.paid ? "outline" : "default"}>
                    {order.paid ? text.markUnpaid : text.markPaid}
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

export default OrdersPage;
