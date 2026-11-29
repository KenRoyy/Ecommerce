import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Tienda Online</h1>
      <p className="max-w-md text-zinc-600">
        Consulta el catálogo, revisa la disponibilidad y gestiona tu carrito de
        compras.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
        <Link href="/register" className="font-medium text-zinc-900 underline">
          Crear cuenta
        </Link>
        <Link href="/login" className="font-medium text-zinc-900 underline">
          Iniciar sesión
        </Link>
        <Link href="/account" className="font-medium text-zinc-900 underline">
          Mi cuenta
        </Link>
        <Link href="/products" className="font-medium text-zinc-900 underline">
          Catálogo
        </Link>
        <Link href="/categories" className="font-medium text-zinc-900 underline">
          Categorías
        </Link>
        <Link href="/cart" className="font-medium text-zinc-900 underline">
          Carrito
        </Link>
        <Link href="/orders" className="font-medium text-zinc-900 underline">
          Mis pedidos
        </Link>
        <Link href="/admin" className="font-medium text-zinc-900 underline">
          Administración
        </Link>
      </div>
    </main>
  );
}
