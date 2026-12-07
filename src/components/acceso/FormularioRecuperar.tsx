"use client";

import Link from "next/link";
import { useState } from "react";
import { Antispam } from "@/components/Antispam";

export function FormularioRecuperar({ base }: { base: string }) {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [loading, setLoading] = useState(false);
  const [turnstile, setTurnstile] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, turnstile }),
    }).catch(() => null);
    setLoading(false);
    setEnviado(true);
  };

  return (
    <>
      <h1 className="text-3xl font-semibold">Recuperar contraseña</h1>

      {enviado ? (
        <p role="status" className="mt-6">
          Si el email está registrado, te hemos enviado un enlace para crear una
          contraseña nueva. Caduca en 30 minutos. Revisa también la carpeta de
          spam.
        </p>
      ) : (
        <form onSubmit={handleSubmit}>
          <label htmlFor="email" className="mt-7 block font-semibold">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full rounded-xl border border-input bg-white px-4 py-3 text-tinta focus:border-cobalto"
            required
          />
          <Antispam onToken={setTurnstile} />
          <button
            type="submit"
            disabled={loading}
            className="boton mt-7 w-full bg-cobalto text-white hover:bg-cobalto-oscuro disabled:opacity-60"
          >
            {loading ? "Enviando enlace" : "Enviar enlace"}
          </button>
        </form>
      )}
      <p className="mt-5 text-center">
        <Link href={base} className="font-medium text-cobalto hover:underline">
          Volver al acceso
        </Link>
      </p>
    </>
  );
}
