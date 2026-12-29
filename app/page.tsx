import styles from "./redpath.module.css";
import Image from "next/image";
import Link from "next/link";
import { StudentAccessForm } from "./eleve/student-access-form";
import { LoginThemeDefault } from "./login-theme-default";

const footerButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#d7c8b4] bg-[#fffaf2] px-3 py-2 text-center text-xs font-medium leading-tight text-[#193653] shadow-sm transition-colors hover:border-[#a07a41] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-5 sm:text-sm";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#efefed] p-3 text-[#0d2945] sm:p-5">
      <LoginThemeDefault />
      <div
        className={`${styles.redpath} relative mx-auto flex min-h-[calc(100vh-24px)] max-w-[1500px] flex-col overflow-hidden rounded-[28px] border border-white/80 bg-[#fbf8f2] shadow-[0_14px_45px_rgba(15,23,42,0.12)] sm:min-h-[calc(100vh-40px)]`}
      >
        {/* Voile pâle sur les petits écrans */}
        <div className="pointer-events-none absolute inset-0 bg-[#fbf8f2]/70 lg:bg-transparent" />

        {/* En-tête */}
        <header className="relative z-10 px-4 pt-5 sm:px-10 sm:pt-6 lg:px-[6%]">
          <Link
            href="/"
            className="inline-flex items-center"
            aria-label="Accueil Socrato"
          >
            <Image
              src="/logos/socrato-logo-v2.png"
              alt="Logo Socrato"
              width={74}
              height={74}
              priority
              unoptimized
              className="h-[64px] w-[64px] translate-x-2 object-contain sm:h-[74px] sm:w-[74px] sm:translate-x-3"
            />

            {/* Nom et sous-titre */}
            <div className="ml-1 flex h-[64px] flex-col justify-center sm:h-[74px]">
              <div className="socrato-wordmark text-[1.6rem] sm:text-[1.9rem]">
                SOCRATO
              </div>

              <div className="mt-1.5 hidden text-[0.58rem] tracking-[0.11em] text-slate-600 sm:block sm:text-[0.62rem]">
                TON TUTEUR PÉDAGOGIQUE
              </div>
            </div>
          </Link>
        </header>

        <section className="relative z-10 flex flex-1 items-center px-4 py-6 font-sans [@media(max-height:740px)]:py-2 sm:px-10 lg:px-[7%]">
          <div className="w-full text-[#071f42]">
            <h1 className="text-[clamp(1.75rem,3.2vw,2.75rem)] font-bold leading-tight tracking-tight">
              Ton espace élève
            </h1>
            <p className="mt-3 font-[family:var(--font-libre)] text-[clamp(1.3rem,2.35vw,2rem)] font-bold leading-tight">
              Histoire <em className="text-[#956015]">et</em>{" "}
              <span className="text-[#750d29]">français</span>
            </p>
            <p className="mt-5 text-base sm:text-[clamp(1rem,1.55vw,1.4rem)]">
              Entre ton code pour accéder à tes activités.
            </p>

            <div className="[&_form]:bg-[#092038] [&_button]:bg-[#f9d38b] [&_button:hover]:bg-[#ffe1a8]">
              <StudentAccessForm />
            </div>
          </div>
        </section>

        <footer className="relative z-10 flex items-stretch justify-center gap-2 px-2 pb-5 font-sans sm:gap-4 [@media(max-height:740px)]:pb-2">
          <Link href="/teacher" className={footerButton}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4 shrink-0 text-[#936b32]" stroke="currentColor" strokeWidth="1.7">
              <rect x="5" y="10" width="14" height="11" rx="2" />
              <path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10M12 14v3" />
            </svg>
            Accès enseignant
          </Link>
          <Link href="/politique-de-confidentialite" className={footerButton}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4 shrink-0 text-[#936b32]" stroke="currentColor" strokeWidth="1.7">
              <path d="M12 3 5 6v5c0 4.7 2.8 8.1 7 10 4.2-1.9 7-5.3 7-10V6l-7-3Z" />
              <path d="m9 12 2 2 4-5" />
            </svg>
            Politique de confidentialité
          </Link>
        </footer>
      </div>
    </main>
  );
}
