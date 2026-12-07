import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";

/**
 * Se ejecuta antes de cada petición al panel y a la API:
 * - /admin sin sesión responde 404 (como si el panel no existiera).
 * - Las páginas automáticas de NextAuth (formulario, error, salir) responden
 *   404: no deben enseñar un login ni redirigir a la ruta secreta.
 * - Las peticiones que modifican datos en la API solo se aceptan desde la
 *   propia web (protección extra contra CSRF).
 */
const PAGINAS_NEXTAUTH_OCULTAS = [
  "/api/auth/signin",
  "/api/auth/signout",
  "/api/auth/error",
  "/api/auth/verify-request",
];

const noEncontrado = (req: NextRequest) => NextResponse.rewrite(new URL("/_no-existe", req.url));

function mismoOrigen(req: NextRequest) {
  const origen = req.headers.get("origin");
  // Sin cabecera Origin no es un navegador (los navegadores la envían en POST);
  // el CSRF solo afecta a navegadores con sesión iniciada.
  if (!origen) return true;
  return origen === req.nextUrl.origin;
}

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl;
  const metodo = req.method;

  if (
    (metodo === "GET" || metodo === "HEAD") &&
    PAGINAS_NEXTAUTH_OCULTAS.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  ) {
    return noEncontrado(req);
  }

  if ((pathname === "/admin" || pathname.startsWith("/admin/")) && !req.auth?.user) {
    return noEncontrado(req);
  }

  if (pathname.startsWith("/api/") && metodo !== "GET" && metodo !== "HEAD" && !mismoOrigen(req)) {
    return NextResponse.json({ error: "Origen no permitido." }, { status: 403 });
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};
