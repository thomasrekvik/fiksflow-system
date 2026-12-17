import { Link } from "react-router-dom";
import {
  ArrowRight, Wrench, ShoppingCart, Package, Calendar, Users, BarChart3,
  Smartphone, Sparkles, Zap, TrendingUp, CheckCircle2, Camera, GitBranch,
  ShieldCheck, Eye, LayoutGrid, Tag, UserX, Barcode, MapPin, Truck,
  ClipboardList, Bell, Image as ImageIcon, Upload, Globe, XCircle,
  Quote, Plus, Minus,
} from "lucide-react";
import { useFiksFlowT } from "@/i18n/fixflow";
import { useState } from "react";

export default function FiksFlowHome() {
  const { t } = useFiksFlowT();
  return (
    <>
      {/* HERO */}
      <section className="relative px-6 pt-20 pb-40 overflow-hidden">
        <div className="ff-mesh">
          <div className="ff-mesh-blob" />
        </div>
        <div className="ff-grid" />

        <div className="relative max-w-6xl mx-auto">
          <div className="text-center">
            <div className="ff-rise inline-flex items-center gap-2 rounded-full ff-chip px-4 py-1.5 text-xs">
              <span className="relative inline-flex h-1.5 w-1.5">
                <span className="absolute inset-0 rounded-full bg-[hsl(var(--ff-lime))] ff-pulse-dot" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[hsl(var(--ff-lime))]" />
              </span>
              <span className="ff-text-muted">{t("hero.badge")}</span>
            </div>

            <h1 className="ff-rise ff-rise-d1 mt-8 text-6xl md:text-8xl font-semibold tracking-tight leading-[0.95]">
              {t("hero.title.1")}<br />
              <span className="ff-gradient-text">{t("hero.title.2")}</span>
            </h1>

            <p className="ff-rise ff-rise-d2 mt-10 text-lg md:text-xl ff-text-muted max-w-2xl mx-auto leading-relaxed">
              {t("hero.sub")}
            </p>

            <div className="ff-rise ff-rise-d3 mt-12 flex flex-wrap items-center justify-center gap-4">
              <Link to="/checkout" className="ff-glow-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm">
                {t("cta.test")} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/features" className="ff-ghost-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium">
                {t("cta.see_features")}
              </Link>
            </div>

            <div className="ff-rise ff-rise-d4 mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs ff-text-muted">
              {[t("hero.bullet.nocc"), t("hero.bullet.setup"), t("hero.bullet.cancel"), t("hero.bullet.offline")].map((b) => (
                <div key={b} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[hsl(var(--ff-lime))]" />
                  {b}
                </div>
              ))}
            </div>
          </div>

          {/* Floating 3D card stack */}
          <div className="ff-rise ff-rise-d4 relative mt-24 mx-auto max-w-5xl h-[520px] [perspective:1800px]">
            {/* Main app card */}
            <div className="ff-float-card absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[88%] rounded-2xl overflow-hidden bg-[hsl(var(--ff-surface))]">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-[hsl(var(--ff-border))] bg-[hsl(var(--ff-bg-2))]">
                <span className="h-3 w-3 rounded-full bg-[hsl(0_60%_55%)]" />
                <span className="h-3 w-3 rounded-full bg-[hsl(40_90%_55%)]" />
                <span className="h-3 w-3 rounded-full bg-[hsl(var(--ff-lime))]" />
                <span className="ml-4 text-xs ff-text-muted">app.fixflow.io / repairs</span>
              </div>
              <div className="grid grid-cols-12 min-h-[420px]">
                <div className="col-span-3 border-r border-[hsl(var(--ff-border))] p-4 space-y-1 bg-[hsl(var(--ff-bg-2))]">
                  {[
                    { l: "Dashboard", I: BarChart3 },
                    { l: "Repairs", I: Wrench, active: true },
                    { l: t("feature.bookings.title"), I: Calendar },
                    { l: t("feature.pos.title"), I: ShoppingCart },
                    { l: t("feature.inventory.title"), I: Package },
                    { l: "Customers", I: Users },
                  ].map((it) => (
                    <div key={it.l}
                      className={`flex items-center gap-2.5 text-sm px-3 py-2 rounded-md ${
                        it.active
                          ? "bg-gradient-to-r from-[hsl(var(--ff-lime)/0.15)] to-transparent text-[hsl(var(--ff-lime))] border border-[hsl(var(--ff-lime)/0.3)]"
                          : "ff-text-muted hover:text-[hsl(var(--ff-fg))]"
                      }`}>
                      <it.I className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {it.l}
                    </div>
                  ))}
                </div>
                <div className="col-span-9 p-6">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="text-xs ff-text-muted uppercase tracking-wider">{t("mock.active")}</div>
                      <div className="mt-1 text-4xl font-semibold tracking-tight">128</div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[hsl(var(--ff-lime))]">
                      <TrendingUp className="h-3.5 w-3.5" /> {t("mock.trend")}
                    </div>
                  </div>
                  <div className="mt-6 grid grid-cols-3 gap-3">
                    {[
                      { ref: "FF-10342", item: "iPhone 15 — Screen", status: "In progress", c: "lime" },
                      { ref: "FF-10341", item: "MacBook Pro — Battery", status: "Awaiting parts", c: "blue" },
                      { ref: "FF-10340", item: "Galaxy S24 — Charge port", status: "Ready", c: "lime" },
                      { ref: "FF-10339", item: "iPad Air — Display", status: "Diagnosing", c: "blue" },
                      { ref: "FF-10338", item: "Pixel 8 — Back glass", status: "In progress", c: "lime" },
                      { ref: "FF-10337", item: "Apple Watch — Battery", status: "Ready", c: "lime" },
                    ].map((r) => (
                      <div key={r.ref} className="rounded-lg border border-[hsl(var(--ff-border))] bg-[hsl(var(--ff-bg-2))] p-3">
                        <div className="text-xs ff-text-muted font-mono">{r.ref}</div>
                        <div className="text-sm font-medium mt-1">{r.item}</div>
                        <div className={`mt-2 inline-flex items-center gap-1 text-xs ${r.c === "lime" ? "text-[hsl(var(--ff-lime))]" : "text-[hsl(217_90%_70%)]"}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${r.c === "lime" ? "bg-[hsl(var(--ff-lime))]" : "bg-[hsl(217_90%_60%)]"}`} />
                          {r.status}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Floating side cards */}
            <div className="ff-float-card ff-float-card-2 absolute -left-4 top-12 w-64 hidden md:block rounded-2xl bg-[hsl(var(--ff-surface))] border border-[hsl(var(--ff-border))] p-5">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[hsl(var(--ff-lime))] to-[hsl(75_90%_45%)] flex items-center justify-center text-[hsl(222_80%_8%)]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs ff-text-muted">{t("mock.today")}</div>
                  <div className="text-sm font-semibold">$4,820</div>
                </div>
              </div>
              <div className="mt-4 flex items-end gap-1 h-12">
                {[40, 65, 30, 80, 55, 90, 70].map((h, i) => (
                  <div key={i} className="flex-1 rounded-sm bg-gradient-to-t from-[hsl(var(--ff-blue))] to-[hsl(var(--ff-lime))]" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>

            <div className="ff-float-card ff-float-card-3 absolute -right-4 bottom-8 w-72 hidden md:block rounded-2xl bg-[hsl(var(--ff-surface))] border border-[hsl(var(--ff-border))] p-5">
              <div className="flex items-center gap-3">
                <div className="relative h-10 w-10 rounded-full bg-gradient-to-br from-[hsl(var(--ff-blue))] to-[hsl(var(--ff-blue-deep))] flex items-center justify-center">
                  <Smartphone className="h-5 w-5 text-white" />
                  <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-[hsl(var(--ff-lime))] border-2 border-[hsl(var(--ff-surface))]" />
                </div>
                <div>
                  <div className="text-sm font-medium">{t("mock.pickup")}</div>
                  <div className="text-xs ff-text-muted">{t("mock.pickup.sub")}</div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div><div className="text-lg font-semibold text-[hsl(var(--ff-lime))]">24</div><div className="text-[10px] ff-text-muted uppercase">{t("mock.today")}</div></div>
                <div><div className="text-lg font-semibold">86</div><div className="text-[10px] ff-text-muted uppercase">{t("mock.week")}</div></div>
                <div><div className="text-lg font-semibold">312</div><div className="text-[10px] ff-text-muted uppercase">{t("mock.month")}</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LOGO MARQUEE */}
      <section className="relative py-12 border-y border-[hsl(var(--ff-border)/0.5)] overflow-hidden">
        <div className="text-center text-xs uppercase tracking-widest ff-text-muted mb-6">{t("trusted")}</div>
        <div className="flex overflow-hidden">
          <div className="ff-marquee flex shrink-0 gap-16 pr-16 items-center">
            {[...Array(2)].flatMap((_, k) =>
              ["RepairHub", "FixCity", "TechMend", "GadgetCare", "SwiftFix", "MendCo", "DeviceLab", "RepairWorks"].map((n) => (
                <div key={`${k}-${n}`} className="text-2xl font-semibold ff-text-muted whitespace-nowrap opacity-60 hover:opacity-100 transition">{n}</div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* FEATURES BENTO */}
      <section className="relative px-6 py-32">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 ff-chip rounded-full px-3 py-1 text-xs">
              <Zap className="h-3 w-3 text-[hsl(var(--ff-lime))]" />
              <span className="ff-text-muted">{t("section.everything")}</span>
            </div>
            <h2 className="mt-6 text-4xl md:text-6xl font-semibold tracking-tight">
              {t("section.title.1")}<br/><span className="ff-gradient-text">{t("section.title.2")}</span>
            </h2>
          </div>

          <div className="mt-16 grid gap-5 md:grid-cols-3 md:grid-rows-2">
            {/* Big feature */}
            <div className="ff-card md:col-span-2 md:row-span-2 p-8 relative overflow-hidden">
              <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-[hsl(var(--ff-blue)/0.25)] blur-3xl" />
              <div className="relative">
                <Wrench className="h-7 w-7 text-[hsl(var(--ff-lime))]" strokeWidth={1.75} />
                <div className="mt-6 text-2xl font-semibold">{t("feature.repairs.title")}</div>
                <p className="mt-3 ff-text-muted leading-relaxed max-w-md">{t("feature.repairs.body")}</p>
                <div className="mt-8 grid grid-cols-2 gap-3 max-w-md">
                  {[
                    { k: t("status.diagnose"), c: "blue" },
                    { k: t("status.parts"), c: "blue" },
                    { k: t("status.repair"), c: "lime" },
                    { k: t("status.ready"), c: "lime" },
                  ].map((s) => (
                    <div key={s.k} className={`rounded-lg border px-3 py-2 text-xs flex items-center gap-2 ${
                      s.c === "lime"
                        ? "border-[hsl(var(--ff-lime)/0.4)] bg-[hsl(var(--ff-lime)/0.08)] text-[hsl(var(--ff-lime))]"
                        : "border-[hsl(var(--ff-border))] ff-text-muted"
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${s.c === "lime" ? "bg-[hsl(var(--ff-lime))]" : "bg-[hsl(var(--ff-muted))]"}`} />
                      {s.k}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {[
              { Icon: Calendar, title: t("feature.bookings.title"), body: t("feature.bookings.body") },
              { Icon: ShoppingCart, title: t("feature.pos.title"), body: t("feature.pos.body") },
              { Icon: Package, title: t("feature.inventory.title"), body: t("feature.inventory.body") },
              { Icon: BarChart3, title: t("feature.insights.title"), body: t("feature.insights.body") },
            ].map(({ Icon, title, body }) => (
              <div key={title} className="ff-card p-6">
                <Icon className="h-5 w-5 text-[hsl(var(--ff-lime))]" strokeWidth={1.75} />
                <div className="mt-4 text-lg font-medium">{title}</div>
                <p className="mt-1.5 text-sm ff-text-muted leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DEEP DIVE — REPAIRS */}
      <section className="relative px-6 py-32 border-t border-[hsl(var(--ff-border)/0.5)]">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <SectionHeading
              kicker={t("dive.repairs.kicker")}
              title1={t("dive.repairs.title.1")}
              title2={t("dive.repairs.title.2")}
              sub={t("dive.repairs.sub")}
            />
            <div className="mt-10 grid sm:grid-cols-2 gap-4">
              {[
                { I: Camera, t: t("dive.repairs.f1.t"), b: t("dive.repairs.f1.b") },
                { I: GitBranch, t: t("dive.repairs.f2.t"), b: t("dive.repairs.f2.b") },
                { I: ShieldCheck, t: t("dive.repairs.f3.t"), b: t("dive.repairs.f3.b") },
                { I: Eye, t: t("dive.repairs.f4.t"), b: t("dive.repairs.f4.b") },
              ].map((f) => (
                <div key={f.t} className="ff-card p-5">
                  <f.I className="h-5 w-5 text-[hsl(var(--ff-lime))]" strokeWidth={1.75} />
                  <div className="mt-3 font-medium">{f.t}</div>
                  <p className="mt-1 text-sm ff-text-muted leading-relaxed">{f.b}</p>
                </div>
              ))}
            </div>
          </div>
          {/* Mock: repair timeline */}
          <div className="relative">
            <div className="absolute -inset-10 bg-[hsl(var(--ff-blue)/0.18)] blur-3xl rounded-full" />
            <div className="relative ff-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs ff-text-muted font-mono">FF-10342</div>
                  <div className="mt-1 text-lg font-semibold">iPhone 15 Pro — Screen</div>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[hsl(var(--ff-lime)/0.15)] text-[hsl(var(--ff-lime))] border border-[hsl(var(--ff-lime)/0.3)]">In repair</span>
              </div>
              <div className="mt-6 space-y-4">
                {[
                  { s: t("status.diagnose"), time: "09:14", done: true },
                  { s: t("status.parts"), time: "09:42", done: true },
                  { s: t("status.repair"), time: "11:08", done: false, active: true },
                  { s: t("status.ready"), time: "—", done: false },
                ].map((step, i, arr) => (
                  <div key={step.s} className="flex items-start gap-3">
                    <div className="relative flex flex-col items-center">
                      <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center ${
                        step.done ? "bg-[hsl(var(--ff-lime))] border-[hsl(var(--ff-lime))]" :
                        step.active ? "border-[hsl(var(--ff-lime))]" : "border-[hsl(var(--ff-border-strong))]"
                      }`}>
                        {step.done && <CheckCircle2 className="h-3.5 w-3.5 text-[hsl(222_80%_8%)]" strokeWidth={3} />}
                        {step.active && <span className="h-2 w-2 rounded-full bg-[hsl(var(--ff-lime))] ff-pulse-dot" />}
                      </div>
                      {i < arr.length - 1 && <div className={`w-0.5 h-8 mt-1 ${step.done ? "bg-[hsl(var(--ff-lime)/0.5)]" : "bg-[hsl(var(--ff-border))]"}`} />}
                    </div>
                    <div className="flex-1 pb-1">
                      <div className={`text-sm font-medium ${step.done || step.active ? "" : "ff-text-muted"}`}>{step.s}</div>
                      <div className="text-xs ff-text-muted">{step.time}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-5 border-t border-[hsl(var(--ff-border))] flex items-center gap-3">
                <ShieldCheck className="h-4 w-4 text-[hsl(var(--ff-lime))]" />
                <span className="text-xs ff-text-muted">Warranty 90 days · auto-tracked</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DEEP DIVE — POS */}
      <section className="relative px-6 py-32 border-t border-[hsl(var(--ff-border)/0.5)]">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          {/* Mock: POS grid */}
          <div className="relative order-2 lg:order-1">
            <div className="absolute -inset-10 bg-[hsl(var(--ff-lime)/0.15)] blur-3xl rounded-full" />
            <div className="relative ff-card p-5">
              <div className="flex gap-2 text-xs">
                {["Phones", "Accessories", "Repairs"].map((tab, i) => (
                  <div key={tab} className={`px-3 py-1.5 rounded-md ${i === 0 ? "bg-[hsl(var(--ff-lime)/0.15)] text-[hsl(var(--ff-lime))] border border-[hsl(var(--ff-lime)/0.3)]" : "ff-text-muted border border-transparent"}`}>{tab}</div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  { l: "Screen", p: "1,490", c: "blue" },
                  { l: "Battery", p: "690", c: "lime" },
                  { l: "Charge port", p: "890", c: "blue" },
                  { l: "Back glass", p: "990", c: "lime" },
                  { l: "Camera", p: "1,290", c: "blue" },
                  { l: "Speaker", p: "590", c: "lime" },
                  { l: "Diagnose", p: "200", c: "blue" },
                  { l: "Cleaning", p: "150", c: "lime" },
                  { l: "Software", p: "350", c: "blue" },
                ].map((b) => (
                  <div key={b.l} className={`rounded-lg p-3 text-left border ${
                    b.c === "lime"
                      ? "border-[hsl(var(--ff-lime)/0.3)] bg-[hsl(var(--ff-lime)/0.05)]"
                      : "border-[hsl(var(--ff-border))] bg-[hsl(var(--ff-bg-2))]"
                  }`}>
                    <div className="text-xs font-medium">{b.l}</div>
                    <div className="text-xs ff-text-muted mt-1">kr {b.p}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-[hsl(var(--ff-border))] flex items-center justify-between">
                <div className="text-xs ff-text-muted">3 items · cart</div>
                <div className="text-lg font-semibold">kr 3,070</div>
              </div>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <SectionHeading
              kicker={t("dive.pos.kicker")}
              title1={t("dive.pos.title.1")}
              title2={t("dive.pos.title.2")}
              sub={t("dive.pos.sub")}
            />
            <div className="mt-10 grid sm:grid-cols-2 gap-3">
              {[
                { I: LayoutGrid, t: t("dive.pos.f1.t") },
                { I: Tag, t: t("dive.pos.f2.t") },
                { I: UserX, t: t("dive.pos.f3.t") },
                { I: Barcode, t: t("dive.pos.f4.t") },
              ].map((f) => (
                <div key={f.t} className="flex items-center gap-3 p-4 rounded-xl border border-[hsl(var(--ff-border))] bg-[hsl(var(--ff-surface)/0.5)]">
                  <f.I className="h-4 w-4 text-[hsl(var(--ff-lime))]" />
                  <span className="text-sm">{f.t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* DEEP DIVE — INVENTORY */}
      <section className="relative px-6 py-32 border-t border-[hsl(var(--ff-border)/0.5)]">
        <div className="max-w-6xl mx-auto">
          <SectionHeading
            kicker={t("dive.inv.kicker")}
            title1={t("dive.inv.title.1")}
            title2={t("dive.inv.title.2")}
            sub={t("dive.inv.sub")}
          />
          <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { I: MapPin, t: t("dive.inv.f1.t"), b: t("dive.inv.f1.b") },
              { I: Truck, t: t("dive.inv.f2.t"), b: t("dive.inv.f2.b") },
              { I: ClipboardList, t: t("dive.inv.f3.t"), b: t("dive.inv.f3.b") },
              { I: Bell, t: t("dive.inv.f4.t"), b: t("dive.inv.f4.b") },
            ].map((f) => (
              <div key={f.t} className="ff-card p-6">
                <div className="h-10 w-10 rounded-lg bg-[hsl(var(--ff-lime)/0.12)] border border-[hsl(var(--ff-lime)/0.3)] flex items-center justify-center">
                  <f.I className="h-5 w-5 text-[hsl(var(--ff-lime))]" strokeWidth={1.75} />
                </div>
                <div className="mt-5 font-medium">{f.t}</div>
                <p className="mt-1 text-sm ff-text-muted leading-relaxed">{f.b}</p>
              </div>
            ))}
          </div>

          {/* Stock table mock */}
          <div className="mt-12 ff-card overflow-hidden">
            <div className="grid grid-cols-12 px-6 py-3 text-xs uppercase tracking-wider ff-text-muted border-b border-[hsl(var(--ff-border))] bg-[hsl(var(--ff-bg-2))]">
              <div className="col-span-5">Product</div>
              <div className="col-span-2">SKU</div>
              <div className="col-span-2 text-center">Oslo</div>
              <div className="col-span-2 text-center">Bergen</div>
              <div className="col-span-1 text-right">Status</div>
            </div>
            {[
              { n: "iPhone 15 Pro screen", sku: "SCR-15P", o: 12, b: 4, ok: true },
              { n: "Galaxy S24 battery", sku: "BAT-S24", o: 2, b: 0, ok: false },
              { n: "MacBook Air keyboard", sku: "KBD-MBA", o: 6, b: 3, ok: true },
              { n: "USB-C cable 1m", sku: "CBL-USC1", o: 48, b: 22, ok: true },
              { n: "Pixel 8 charge port", sku: "CHP-P8", o: 1, b: 0, ok: false },
            ].map((r) => (
              <div key={r.sku} className="grid grid-cols-12 px-6 py-3.5 text-sm border-b border-[hsl(var(--ff-border)/0.5)] last:border-0 items-center">
                <div className="col-span-5">{r.n}</div>
                <div className="col-span-2 ff-text-muted font-mono text-xs">{r.sku}</div>
                <div className="col-span-2 text-center">{r.o}</div>
                <div className="col-span-2 text-center">{r.b}</div>
                <div className="col-span-1 text-right">
                  <span className={`inline-block h-2 w-2 rounded-full ${r.ok ? "bg-[hsl(var(--ff-lime))]" : "bg-[hsl(0_70%_60%)]"}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DEEP DIVE — BOOKINGS */}
      <section className="relative px-6 py-32 border-t border-[hsl(var(--ff-border)/0.5)]">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <SectionHeading
              kicker={t("dive.book.kicker")}
              title1={t("dive.book.title.1")}
              title2={t("dive.book.title.2")}
              sub={t("dive.book.sub")}
            />
            <ul className="mt-10 space-y-3">
              {[
                { I: Globe, t: t("dive.book.f1.t") },
                { I: Upload, t: t("dive.book.f2.t") },
                { I: ArrowRight, t: t("dive.book.f3.t") },
                { I: XCircle, t: t("dive.book.f4.t") },
              ].map((f) => (
                <li key={f.t} className="flex items-center gap-3">
                  <span className="h-8 w-8 rounded-lg bg-[hsl(var(--ff-blue)/0.15)] border border-[hsl(var(--ff-blue)/0.3)] flex items-center justify-center">
                    <f.I className="h-4 w-4 text-[hsl(var(--ff-blue))]" />
                  </span>
                  <span className="text-sm">{f.t}</span>
                </li>
              ))}
            </ul>
          </div>
          {/* Booking card mock */}
          <div className="relative">
            <div className="absolute -inset-10 bg-[hsl(var(--ff-blue)/0.18)] blur-3xl rounded-full" />
            <div className="relative ff-card p-6 space-y-5">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[hsl(var(--ff-blue))] to-[hsl(var(--ff-blue-deep))] flex items-center justify-center text-sm font-semibold">EH</div>
                <div>
                  <div className="text-sm font-medium">Emma Hansen</div>
                  <div className="text-xs ff-text-muted">+47 412 88 220 · just now</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><div className="text-xs ff-text-muted">Device</div><div className="mt-0.5">iPhone 14</div></div>
                <div><div className="text-xs ff-text-muted">Issue</div><div className="mt-0.5">Cracked screen</div></div>
                <div><div className="text-xs ff-text-muted">Location</div><div className="mt-0.5">Oslo</div></div>
                <div><div className="text-xs ff-text-muted">Preferred</div><div className="mt-0.5">Tomorrow, 14:00</div></div>
              </div>
              <div className="flex gap-2">
                <div className="flex-1 h-16 rounded-lg bg-[hsl(var(--ff-bg-2))] border border-[hsl(var(--ff-border))] flex items-center justify-center">
                  <ImageIcon className="h-5 w-5 ff-text-muted" />
                </div>
                <div className="flex-1 h-16 rounded-lg bg-[hsl(var(--ff-bg-2))] border border-[hsl(var(--ff-border))] flex items-center justify-center">
                  <ImageIcon className="h-5 w-5 ff-text-muted" />
                </div>
              </div>
              <div className="flex gap-2 pt-2 border-t border-[hsl(var(--ff-border))]">
                <button className="flex-1 ff-glow-btn rounded-lg py-2 text-sm">Convert to repair</button>
                <button className="ff-ghost-btn rounded-lg px-3 text-sm">Decline</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="relative px-6 py-32 border-t border-[hsl(var(--ff-border)/0.5)]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 ff-chip rounded-full px-3 py-1 text-xs ff-text-muted">{t("home.how.kicker")}</div>
            <h2 className="mt-6 text-4xl md:text-6xl font-semibold tracking-tight leading-[1.05]">
              {t("home.how.title.1")}<br/><span className="ff-gradient-text">{t("home.how.title.2")}</span>
            </h2>
            <p className="mt-6 text-lg ff-text-muted">{t("home.how.sub")}</p>
          </div>
          <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { n: "01", t: t("home.how.s1.t"), b: t("home.how.s1.b") },
              { n: "02", t: t("home.how.s2.t"), b: t("home.how.s2.b") },
              { n: "03", t: t("home.how.s3.t"), b: t("home.how.s3.b") },
              { n: "04", t: t("home.how.s4.t"), b: t("home.how.s4.b") },
            ].map((s) => (
              <div key={s.n} className="ff-card p-6 relative">
                <div className="text-5xl font-semibold ff-gradient-text">{s.n}</div>
                <div className="mt-4 font-medium">{s.t}</div>
                <p className="mt-1.5 text-sm ff-text-muted leading-relaxed">{s.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="relative px-6 py-32 border-t border-[hsl(var(--ff-border)/0.5)]">
        <div className="max-w-6xl mx-auto">
          <SectionHeading
            kicker={t("home.why.kicker")}
            title1={t("home.why.title.1")}
            title2={t("home.why.title.2")}
          />
          <div className="mt-16 grid md:grid-cols-2 gap-5">
            {[
              { t: t("home.why.b1.t"), b: t("home.why.b1.b") },
              { t: t("home.why.b2.t"), b: t("home.why.b2.b") },
              { t: t("home.why.b3.t"), b: t("home.why.b3.b") },
              { t: t("home.why.b4.t"), b: t("home.why.b4.b") },
            ].map((f) => (
              <div key={f.t} className="ff-card p-7 flex gap-5">
                <CheckCircle2 className="h-6 w-6 text-[hsl(var(--ff-lime))] shrink-0 mt-0.5" strokeWidth={2} />
                <div>
                  <div className="font-medium text-lg">{f.t}</div>
                  <p className="mt-1.5 text-sm ff-text-muted leading-relaxed">{f.b}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIAL */}
      <section className="relative px-6 py-32 border-t border-[hsl(var(--ff-border)/0.5)]">
        <div className="max-w-3xl mx-auto text-center">
          <Quote className="h-10 w-10 text-[hsl(var(--ff-lime))] mx-auto opacity-70" />
          <p className="mt-8 text-2xl md:text-3xl font-medium leading-snug tracking-tight">
            "{t("home.quote")}"
          </p>
          <div className="mt-8 text-sm ff-text-muted">— {t("home.quote.author")}</div>
        </div>
      </section>

      {/* PRICING TEASER */}
      <section className="relative px-6 py-32 border-t border-[hsl(var(--ff-border)/0.5)]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 ff-chip rounded-full px-3 py-1 text-xs ff-text-muted">{t("home.price.kicker")}</div>
            <h2 className="mt-6 text-4xl md:text-6xl font-semibold tracking-tight leading-[1.05]">
              {t("home.price.title.1")}<br/><span className="ff-gradient-text">{t("home.price.title.2")}</span>
            </h2>
            <p className="mt-6 text-lg ff-text-muted">{t("home.price.sub")}</p>
          </div>
          <div className="mt-16 grid md:grid-cols-2 gap-5 max-w-4xl mx-auto">
            <div className="ff-card p-8 relative overflow-hidden border-[hsl(var(--ff-lime)/0.4)]">
              <div className="absolute top-4 right-4 text-xs px-2.5 py-1 rounded-full bg-[hsl(var(--ff-lime)/0.15)] text-[hsl(var(--ff-lime))] border border-[hsl(var(--ff-lime)/0.3)]">{t("pricing.popular")}</div>
              <div className="text-sm ff-text-muted">{t("home.price.beta")}</div>
              <div className="mt-3 flex items-baseline gap-2">
                <div className="text-5xl font-semibold ff-gradient-text">kr 0</div>
                <div className="text-sm ff-text-muted">/ mnd</div>
              </div>
              <p className="mt-4 text-sm ff-text-muted">{t("home.price.beta.desc")}</p>
            </div>
            <div className="ff-card p-8">
              <div className="text-sm ff-text-muted">{t("home.price.std")}</div>
              <div className="mt-3 flex items-baseline gap-2">
                <div className="text-5xl font-semibold">kr 499</div>
                <div className="text-sm ff-text-muted">/ mnd</div>
              </div>
              <p className="mt-4 text-sm ff-text-muted">{t("home.price.std.desc")}</p>
            </div>
          </div>
          <div className="mt-10 text-center">
            <Link to="/pricing" className="ff-ghost-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium">
              {t("home.price.cta")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="relative px-6 py-32 border-t border-[hsl(var(--ff-border)/0.5)]">
        <div className="max-w-3xl mx-auto">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 ff-chip rounded-full px-3 py-1 text-xs ff-text-muted">{t("home.faq.kicker")}</div>
            <h2 className="mt-6 text-4xl md:text-5xl font-semibold tracking-tight">{t("home.faq.title")}</h2>
          </div>
          <div className="mt-12 space-y-3">
            {[
              { q: t("home.faq.q1"), a: t("home.faq.a1") },
              { q: t("home.faq.q2"), a: t("home.faq.a2") },
              { q: t("home.faq.q3"), a: t("home.faq.a3") },
              { q: t("home.faq.q4"), a: t("home.faq.a4") },
              { q: t("home.faq.q5"), a: t("home.faq.a5") },
            ].map((item, i) => (
              <FAQItem key={i} q={item.q} a={item.a} defaultOpen={i === 0} />
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="relative px-6 py-24 border-t border-[hsl(var(--ff-border)/0.5)]">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { n: "12k+", l: t("stat.devices") },
            { n: "98%", l: t("stat.ontime") },
            { n: "5 min", l: t("stat.setup") },
            { n: "24/7", l: t("stat.tracking") },
          ].map((s) => (
            <div key={s.l}>
              <div className="text-5xl md:text-6xl font-semibold tracking-tight ff-gradient-text">{s.n}</div>
              <div className="mt-2 text-sm ff-text-muted">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative px-6 py-32">
        <div className="max-w-4xl mx-auto relative rounded-3xl border border-[hsl(var(--ff-border))] bg-gradient-to-br from-[hsl(var(--ff-surface))] to-[hsl(var(--ff-bg-2))] p-12 md:p-20 text-center overflow-hidden">
          <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-[hsl(var(--ff-blue)/0.3)] blur-3xl" />
          <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[hsl(var(--ff-lime)/0.25)] blur-3xl" />
          <div className="relative">
            <h2 className="text-4xl md:text-6xl font-semibold tracking-tight">
              {t("cta.run.1")}<br/><span className="ff-gradient-text">{t("cta.run.2")}</span>
            </h2>
            <p className="mt-6 text-lg ff-text-muted">{t("cta.run.sub")}</p>
            <Link to="/checkout" className="ff-glow-btn mt-10 inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm">
              {t("cta.test")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHeading({ kicker, title1, title2, sub }: { kicker: string; title1: string; title2: string; sub?: string }) {
  return (
    <div className="max-w-2xl">
      <div className="inline-flex items-center gap-2 ff-chip rounded-full px-3 py-1 text-xs ff-text-muted">{kicker}</div>
      <h2 className="mt-6 text-4xl md:text-6xl font-semibold tracking-tight leading-[1.05]">
        {title1}<br/><span className="ff-gradient-text">{title2}</span>
      </h2>
      {sub && <p className="mt-6 text-lg ff-text-muted leading-relaxed">{sub}</p>}
    </div>
  );
}

function FAQItem({ q, a, defaultOpen = false }: { q: string; a: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`ff-card overflow-hidden transition-all ${open ? "border-[hsl(var(--ff-lime)/0.4)]" : ""}`}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-4 p-6 text-left"
      >
        <span className="font-medium">{q}</span>
        {open
          ? <Minus className="h-4 w-4 text-[hsl(var(--ff-lime))] shrink-0" />
          : <Plus className="h-4 w-4 ff-text-muted shrink-0" />}
      </button>
      {open && <div className="px-6 pb-6 -mt-2 text-sm ff-text-muted leading-relaxed">{a}</div>}
    </div>
  );
}