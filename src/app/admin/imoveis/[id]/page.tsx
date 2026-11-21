import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { properties } from "@/db/schema";
import { isAdmin } from "@/lib/admin-auth";
import { PropertyForm } from "../../PropertyForm";

export const dynamic = "force-dynamic";

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { id } = await params;

  let property;
  if (id !== "novo") {
    const numeric = Number(id);
    if (!Number.isInteger(numeric)) notFound();
    [property] = await db.select().from(properties).where(eq(properties.id, numeric)).limit(1);
    if (!property) notFound();
  }

  return (
    <>
      <h1 className="mb-8 text-3xl sm:text-4xl">{property ? "Editar imóvel" : "Novo imóvel"}</h1>
      <PropertyForm property={property} />
    </>
  );
}
