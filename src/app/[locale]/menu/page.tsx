import Menu from "@/components/menu";
import { getCurrentLocale } from "@/lib/getCurrentLocale";
import getTrans from "@/lib/translation";
import { getProductsByCategory } from "@/server/db/products";

async function MenuPage() {
  const categorites = await getProductsByCategory();
  const { noProductsFound } = await getTrans(await getCurrentLocale());
  return (
    <main>
      {categorites.length > 0 ? (
        categorites.map((category) => (
          <section key={category.id} className="section-gap">
            <div className="container text-center">
              <h1 className="text-primary font-bold text-4xl italic mb-6">
                {category.name}
              </h1>
              <Menu items={category.products} />
            </div>
          </section>
        ))
      ) : (
        <p className="text-accent text-center py-20">{noProductsFound}</p>
      )}
    </main>
  );
}

export default MenuPage;
