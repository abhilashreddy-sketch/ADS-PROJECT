import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, CheckCircle2 } from 'lucide-react';
import { TEAM_MEMBERS } from '../data/teamData';

export function TeamPage() {
  return (
    <div className="bg-[#f8fafc] pb-16">
      {/* Header Banner */}
      <section className="bg-[#0f172a] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38bdf8]/40 bg-[#0ea5e9]/10 px-3 py-1 text-xs font-semibold text-[#38bdf8]">
              <Award className="h-3.5 w-3.5" /> Engineering Team · 5 Specialized Modules
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Team Contributions
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              Meet the five specialized modules powering PropertyIndex Pro&apos;s high-speed indexing,
              balanced search, traversals, validation, and performance benchmarking engine.
            </p>
          </div>
        </div>
      </section>

      {/* Five Member Cards */}
      <section className="mx-auto -mt-8 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TEAM_MEMBERS.map((member) => (
            <Link
              key={member.slug}
              to={`/team/${member.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#0284c7] hover:shadow-lg"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${member.accent} text-sm font-bold text-white`}>
                    {member.initials}
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${member.tagClass}`}>
                    {member.badge}
                  </span>
                </div>

                <div className="mt-4">
                  <h2 className="text-lg font-bold text-[#0f172a]">{member.name}</h2>
                  <p className="font-mono text-xs text-slate-500">
                    Student ID: {member.studentId} · Member {member.number}
                  </p>
                </div>

                <h3 className="mt-3 text-sm font-semibold text-[#0284c7]">{member.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{member.description}</p>

                <ul className="mt-4 space-y-1.5">
                  {member.responsibilities.slice(0, 3).map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-xs font-medium text-slate-500">
                  {member.complexity.search}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284c7] transition group-hover:translate-x-0.5">
                  Open Contribution <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
