
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Bus,
  Coffee,
  Printer,
  Pencil,
} from "lucide-react";

export default function GuidePage() {
  const tips = [
    {
      title: "Plan your commute",
      icon: Bus,
      description:
        "Calculate your daily transportation costs before leaving home. Compare university transport and public buses.",
      example: "PKR 120 per day × 5 days = PKR 600 per week.",
    },
    {
      title: "Manage canteen expenses",
      icon: Coffee,
      description:
        "Set a reasonable meal allowance. Carrying water and bringing food from home can reduce unnecessary spending.",
      example: "PKR 250 per day × 5 days = PKR 1,250 per week.",
    },
    {
      title: "Control printing costs",
      icon: Printer,
      description:
        "Print only required pages and use double-sided printing whenever possible.",
      example: "Allocate PKR 100–150 weekly for printing.",
    },
    {
      title: "Track stationery purchases",
      icon: Pencil,
      description:
        "Maintain an inventory of notebooks, pens, and other supplies to avoid unnecessary purchases.",
      example: "Allocate PKR 200–300 monthly for stationery.",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f7f8fa]">
      <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <header className="mt-12 border-b border-slate-200 pb-9">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <BookOpen size={21} />
          </div>

          <p className="mt-6 text-sm font-semibold text-blue-600">
            STUDENT FINANCIAL GUIDE
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            A practical guide to campus budgeting
          </h1>

          <p className="mt-4 text-base leading-7 text-slate-500">
            Managing university expenses does not require a complicated
            financial plan. A simple budget and consistent expense
            tracking can help students make better financial decisions.
          </p>
        </header>

        <section className="mt-10">
          <h2 className="text-xl font-bold">Four areas to manage</h2>

          <div className="mt-6 space-y-5">
            {tips.map((tip, index) => {
              const Icon = tip.icon;

              return (
                <article
                  key={tip.title}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-blue-600">
                      <Icon size={20} />
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-blue-600">
                        0{index + 1}
                      </p>

                      <h3 className="mt-1 font-semibold text-slate-900">
                        {tip.title}
                      </h3>

                      <p className="mt-2 text-sm leading-7 text-slate-500">
                        {tip.description}
                      </p>

                      <div className="mt-4 rounded-lg bg-slate-50 p-4">
                        <p className="text-xs font-semibold text-slate-700">
                          Budget example
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {tip.example}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-10 rounded-xl border border-blue-100 bg-blue-50/60 p-6">
          <h2 className="font-semibold text-slate-900">
            Make expense tracking a habit
          </h2>

          <p className="mt-2 text-sm leading-7 text-slate-600">
            Record expenses when they happen. Review your spending
            regularly and adjust your budget when necessary.
          </p>

          <Link
            href="/"
            className="mt-5 inline-flex h-10 items-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Open expense dashboard
          </Link>
        </section>

        <footer className="mt-12 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
          CampusTrack · AICT Lab Project · CSIT-3101
        </footer>
      </div>
    </main>
  );
}
