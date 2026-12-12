"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";

type SportKey = "trail" | "mtb" | "trekking" | "running" | "snow" | "field";

const SPORTS: Record<
  SportKey,
  { label: string; factor: number; guideHref: string; gearType: string; queryES: string; queryUS: string }
> = {
  trail: {
    label: "Trail Running / Ultra",
    factor: 1.15,
    guideHref: "/chalecos-trail/mejores-chalecos-hidratacion-trail-running-12l/",
    gearType: "Chaleco de hidratación con 2 soft flasks frontales",
    queryES: "chaleco hidratacion trail running soft flasks",
    queryUS: "trail running hydration vest soft flasks",
  },
  mtb: {
    label: "Ciclismo MTB / Enduro / Gravel",
    factor: 1.08,
    guideHref: "/ciclismo-mtb/mochilas-de-hidratacion-mtb/",
    gearType: "Mochila MTB ventilada o riñonera lumbar",
    queryES: "mochila hidratacion MTB ciclismo 2L 3L",
    queryUS: "MTB cycling hydration pack 2L 3L",
  },
  trekking: {
    label: "Senderismo / Trekking",
    factor: 0.95,
    guideHref: "/actividades/mochilas-de-hidratacion-para-trekking/",
    gearType: "Mochila de trekking con depósito TPU 2L–3L",
    queryES: "mochila hidratacion trekking senderismo 2L 3L",
    queryUS: "hiking hydration backpack 2L 3L",
  },
  running: {
    label: "Running / Maratón Asfalto",
    factor: 1.1,
    guideHref: "/rinoneras-y-cinturones/mejores-cinturones-hidratacion-running-maraton/",
    gearType: "Cinturón tubular o chaleco ligero 5L",
    queryES: "cinturon chaleco hidratacion running maraton",
    queryUS: "running hydration belt vest marathon",
  },
  snow: {
    label: "Esquí / Alta Montaña Fría",
    factor: 0.9,
    guideHref: "/actividades/mejores-mochilas-hidratacion-esqui-travesia/",
    gearType: "Mochila con tubo aislado de neopreno anticongelación",
    queryES: "mochila hidratacion termica tubo aislado nieve",
    queryUS: "insulated winter hydration backpack ski",
  },
  field: {
    label: "Trabajo de Campo / Festival",
    factor: 1.0,
    guideHref: "/actividades/mochilas-de-hidratacion-para-trabajadores-de-campo/",
    gearType: "Mochila térmica 2L–3L de alta resistencia",
    queryES: "mochila hidratacion termica 3L trabajo outdoor",
    queryUS: "insulated 3L hydration backpack outdoor",
  },
};

export default function HydrationCalculator() {
  const [sport, setSport] = useState<SportKey>("trail");
  const [hours, setHours] = useState(3);
  const [weightKg, setWeightKg] = useState(72);
  const [tempC, setTempC] = useState(24);
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const result = useMemo(() => {
    const s = SPORTS[sport];
    const basePerHour = 480 + (weightKg - 65) * 4.5;
    const tempMultiplier = tempC <= 10 ? 0.85 : tempC <= 20 ? 1.0 : tempC <= 28 ? 1.22 : 1.45;
    const mlPerHour = Math.round(Math.max(400, Math.min(1250, basePerHour * s.factor * tempMultiplier)) / 10) * 10;
    const totalLiters = Number(((mlPerHour * hours) / 1000).toFixed(2));
    const sodiumPerHour = Math.round((mlPerHour / 1000) * (tempC >= 25 ? 750 : 550));

    let capacityRec = "1.5 L (o 2×500 ml soft flasks)";
    let packRec = "Chaleco 5L / Riñonera 1.5L";
    if (totalLiters > 1.5 && totalLiters <= 2.3) {
      capacityRec = "2.0 L (o 2×500 ml + reserva 1L)";
      packRec = sport === "trail" ? "Chaleco 8L–10L" : "Mochila de hidratación 2L (8L–14L carga)";
    } else if (totalLiters > 2.3) {
      capacityRec = "3.0 L (o 2L + filtro portátil en línea)";
      packRec =
        sport === "trail"
          ? "Chaleco 12L + bolsa trasera 1.5L / filtro"
          : "Mochila de hidratación 3L (14L–22L carga)";
    }

    return { mlPerHour, totalLiters, sodiumPerHour, capacityRec, packRec, sportObj: s };
  }, [sport, hours, weightKg, tempC]);

  const amazonUrl = buildAmazonUrl(
    { queryES: result.sportObj.queryES, queryUS: result.sportObj.queryUS },
    region
  );

  return (
    <div className="rounded-3xl border border-[var(--line)] bg-white p-6 shadow-xl sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="eyebrow">Herramienta interactiva</span>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-[var(--slate-ink)] sm:text-3xl">
            Calculadora de hidratación y capacidad ideal (L)
          </h2>
        </div>
        <span className="rounded-full bg-[#f2fbe8] px-3 py-1 text-xs font-extrabold text-[#365314]">
          Orientación técnica gratuita
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label htmlFor="calc-sport" className="block text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
              Disciplina / Actividad
            </label>
            <select
              id="calc-sport"
              value={sport}
              onChange={(e) => setSport(e.target.value as SportKey)}
              className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-[#f8fbfd] px-3.5 py-2.5 text-sm font-semibold text-[var(--slate-ink)]"
            >
              {Object.entries(SPORTS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs font-extrabold text-[var(--slate-ink)]">
              <label htmlFor="calc-hours">Duración de la ruta sin recargar</label>
              <span className="text-[#0084c7]">{hours} h</span>
            </div>
            <input
              id="calc-hours"
              type="range"
              min={1}
              max={8}
              step={0.5}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="mt-2 w-full accent-[#0084c7]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-extrabold text-[var(--slate-ink)]">
              <label htmlFor="calc-weight">Peso corporal</label>
              <span className="text-[#0084c7]">{weightKg} kg</span>
            </div>
            <input
              id="calc-weight"
              type="range"
              min={45}
              max={115}
              step={1}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="mt-2 w-full accent-[#0084c7]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-extrabold text-[var(--slate-ink)]">
              <label htmlFor="calc-temp">Temperatura exterior estimada</label>
              <span className="text-[#0084c7]">{tempC} °C</span>
            </div>
            <input
              id="calc-temp"
              type="range"
              min={-5}
              max={40}
              step={1}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="mt-2 w-full accent-[#7ac92b]"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#0e1e2a] via-[#102c40] to-[#005f94] p-6 text-white">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#a6e35c]">
              Resultado estimado para tu salida
            </p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-[11px] text-white/70">Ingesta / hora</p>
                <p className="font-display text-xl font-extrabold text-white">{result.mlPerHour} ml</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-[11px] text-white/70">Total ruta</p>
                <p className="font-display text-xl font-extrabold text-[#a6e35c]">{result.totalLiters} L</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-[11px] text-white/70">Sodio / hora</p>
                <p className="font-display text-xl font-extrabold text-white">{result.sodiumPerHour} mg</p>
              </div>
            </div>

            <div className="mt-5 space-y-2 text-sm">
              <p>
                <span className="text-white/65">Depósito ideal:</span>{" "}
                <strong className="text-[#a6e35c]">{result.capacityRec}</strong>
              </p>
              <p>
                <span className="text-white/65">Formato recomendado:</span>{" "}
                <strong>{result.packRec}</strong> ({result.sportObj.gearType})
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <a
              href={amazonUrl}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="btn btn-lime !px-4 !py-2.5 text-xs sm:text-sm"
              data-magnetic
            >
              Ver modelos en {region === "ES" ? "Amazon.es" : "Amazon.com"} →
            </a>
            <Link href={result.sportObj.guideHref} className="btn btn-ghost !px-4 !py-2.5 text-xs sm:text-sm">
              Ver guía comparativa
            </Link>
          </div>
        </div>
      </div>

      <p className="mt-4 text-[11px] text-[var(--muted)]">
        Nota informativa: el cálculo es una estimación general para planificación de equipamiento outdoor y no sustituye la evaluación de un médico o nutricionista deportivo.
      </p>
    </div>
  );
}
