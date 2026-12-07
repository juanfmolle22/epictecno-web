import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { dentroDelLimite, ipCliente, verificarTurnstile } from "@/lib/antispam";

/** El login devuelve `code: "captcha"` para que la página muestre un aviso propio. */
class CaptchaFallido extends CredentialsSignin {
  code = "captcha";
}

const MAX_INTENTOS = 5;
const MINUTOS_BLOQUEO = 15;
const HORAS_SESION = 8;

// Hash de relleno: si el email no existe se compara contra él, para que la
// respuesta tarde lo mismo y no revele qué cuentas hay registradas.
const HASH_RELLENO =
  "$2b$12$S8MZgWOc.JBWx9NYLT3tFeRA89hQIyakJ.2hhQ3sYyFItPX2rPhWW";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
        turnstile: {},
      },
      authorize: async (credentials) => {
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");

        if (!email || !password || email.length > 200 || password.length > 200) {
          return null;
        }

        // Antes de tocar la base de datos: límite por IP y captcha.
        const ip = await ipCliente();
        if (!dentroDelLimite(`login:${ip}`, 20, 15 * 60)) throw new CaptchaFallido();
        if (!(await verificarTurnstile(String(credentials?.turnstile ?? ""), ip))) {
          throw new CaptchaFallido();
        }

        const usuario = await prisma.usuario.findFirst({
          where: { email: { equals: email, mode: "insensitive" } },
        });

        if (!usuario) {
          await compare(password, HASH_RELLENO);
          return null;
        }

        // Cuenta bloqueada: se rechaza sin comprobar la contraseña.
        if (usuario.bloqueadoHasta && usuario.bloqueadoHasta > new Date()) {
          await compare(password, HASH_RELLENO);
          return null;
        }

        const passwordValida = await compare(password, usuario.password);

        if (!passwordValida) {
          const intentos = usuario.intentosFallidos + 1;
          await prisma.usuario.update({
            where: { id: usuario.id },
            data:
              intentos >= MAX_INTENTOS
                ? {
                    intentosFallidos: 0,
                    bloqueadoHasta: new Date(
                      Date.now() + MINUTOS_BLOQUEO * 60 * 1000,
                    ),
                  }
                : { intentosFallidos: intentos },
          });
          return null;
        }

        if (usuario.intentosFallidos > 0 || usuario.bloqueadoHasta) {
          await prisma.usuario.update({
            where: { id: usuario.id },
            data: { intentosFallidos: 0, bloqueadoHasta: null },
          });
        }

        return {
          id: usuario.id,
          email: usuario.email,
          name: usuario.nombre,
        };
      },
    }),
  ],
  // El login vive en una ruta secreta. Estas páginas apuntan a la portada para
  // que NextAuth nunca redirija a ella ni muestre su formulario por defecto.
  pages: {
    signIn: "/",
    error: "/",
  },
  session: {
    strategy: "jwt",
    maxAge: HORAS_SESION * 60 * 60,
    updateAge: 60 * 60,
  },
  // El control de acceso al panel lo hace src/proxy.ts (404 sin sesión).
});
