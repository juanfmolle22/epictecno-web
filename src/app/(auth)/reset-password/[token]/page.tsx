"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";

export default function ResetPasswordPage() {
  const router = useRouter();
  const params = useParams();
  const token = params.token as string;

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });

    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "No se pudo guardar la contraseña. Inténtalo de nuevo.");
      return;
    }

    setSuccess(true);
    setTimeout(() => router.push("/login"), 2000);
  };

  return (
    <>
      <h1 className="text-3xl font-semibold">Nueva contraseña</h1>

      {success ? (
        <p role="status" className="mt-6">
          Contraseña guardada. Te llevamos al acceso.
        </p>
      ) : (
        <form onSubmit={handleSubmit}>
          <label htmlFor="password" className="mt-7 block font-semibold">
            Nueva contraseña
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby="ayuda-password"
            className="mt-2 w-full rounded-xl border border-input bg-white px-4 py-3 text-tinta focus:border-cobalto"
            required
            minLength={12}
          />
          <p id="ayuda-password" className="mt-2 text-sm text-tinta-suave">
            Mínimo 12 caracteres, con letras y números.
          </p>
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
            {loading ? "Guardando contraseña" : "Guardar contraseña"}
          </button>
        </form>
      )}
    </>
  );
}
