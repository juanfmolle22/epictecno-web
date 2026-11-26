import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Acceso",
  robots: { index: false, follow: false },
};

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-5 py-12">
      <Link href="/" className="mb-8">
        <Image
          src="/epictecno-logo.png"
          alt="Epictecno, volver a la web"
          width={566}
          height={186}
          priority
          className="h-12 w-auto"
        />
      </Link>
      <div className="w-full max-w-md rounded-3xl bg-white p-7 ring-1 ring-bruma md:p-9">
        {children}
      </div>
    </main>
  );
}
