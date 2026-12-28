import Link from "@/components/link";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentLocale } from "@/lib/getCurrentLocale";
import getTrans from "@/lib/translation";

export default async function NotFound() {
  const locale = await getCurrentLocale();
  const { notFound } = await getTrans(locale);
  return (
    <main>
      <section className="section-gap">
        <div className="container text-center grid gap-6 justify-items-center">
          <h1 className="text-primary font-bold text-4xl italic">
            {notFound.title}
          </h1>
          <p className="text-accent">{notFound.message}</p>
          <Link href={`/${locale}`} className={buttonVariants()}>
            {notFound.home}
          </Link>
        </div>
      </section>
    </main>
  );
}
