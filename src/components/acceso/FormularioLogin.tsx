"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Antispam } from "@/components/Antispam";

const campo =
  "mt-2 w-full rounded-xl border border-input bg-white px-4 py-3 text-tinta focus:border-cobalto";

/** `base` es la ruta secreta del panel (/acceso/<clave>), que nunca va en el código. */
export function FormularioLogin({ base }: { base: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [turnstile, setTurnstile] = useState("");
  const [intento, setIntento] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      turnstile,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setIntento((n) => n + 1); // el token del captcha solo vale una vez
      if (result.code === "captcha") {
        setError(
          "No hemos podido comprobar que no eres un robot, o hay demasiados intentos desde tu conexión. Espera un momento y vuelve a probar.",
        );
        return;
      }
      setError(
        "Email o contraseña incorrectos. Tras 5 intentos fallidos la cuenta se bloquea 15 minutos.",
      );
      return;
    }

    router.push("/admin");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit}>
      <h1 className="text-3xl font-semibold">Acceso al panel</h1>

      <label htmlFor="email" className="mt-7 block font-semibold">
        Email
      </label>
      <input
        id="email"
        type="email"
        autoComplete="username"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={campo}
        required
      />

      <label htmlFor="password" className="mt-5 block font-semibold">
        Contraseña
      </label>
      <input
        id="password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className={campo}
        required
      />

      <Antispam onToken={setTurnstile} reinicio={intento} />

      {error && (
        <p role="alert" className="mt-5 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="boton mt-7 w-full bg-cobalto text-white hover:bg-cobalto-oscuro disabled:opacity-60"
      >
        {loading ? "Entrando" : "Entrar"}
      </button>
      <p className="mt-5 text-center">
        <Link href={`${base}/recuperar`} className="font-medium text-cobalto hover:underline">
          He olvidado mi contraseña
        </Link>
      </p>
    </form>
  );
}
