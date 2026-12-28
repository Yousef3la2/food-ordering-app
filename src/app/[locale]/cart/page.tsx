import { Locale } from "@/i18n.config";
import getTrans from "@/lib/translation";
import { authOptions } from "@/server/auth";
import { getServerSession } from "next-auth";
import CartItems from "./_components/CartItems";
import CheckoutForm from "./_components/CheckoutForm";

async function CartPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const translations = await getTrans(locale);
  const session = await getServerSession(authOptions);
  return (
    <main>
      <section className="section-gap">
        <div className="container">
          <h1 className="text-primary text-center font-bold text-4xl italic mb-10">
            {translations.cart.title}
          </h1>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <CartItems translations={translations} />
            <CheckoutForm
              translations={translations}
              locale={locale}
              user={session?.user}
            />
          </div>
        </div>
      </section>
    </main>
  );
}

export default CartPage;
