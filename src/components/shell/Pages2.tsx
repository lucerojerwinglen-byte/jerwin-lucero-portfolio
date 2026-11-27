// Pieces for the pages built on the reference's layouts (ADR 0008): placeholder-aware
// cards for services, courses, reviews, webinars, products and gear. Data: content/home/pages.ts.
// While a list is empty, its slots show: the real component, dashed, reading "… slot".
import { ArrowUpRight, ChevronRight, HardDrive, Lock, Star } from "lucide-react";
import {
  SLOT_ART,
  SLOTS,
  type Course,
  type GearItem,
  type Product,
  type Review,
  type Service,
  type Webinar,
} from "@/content/home/pages";
import { ServiceArt } from "./ServiceArt";
import { GearImage } from "./GearImage";

/** n placeholder indexes, used while a list is empty. */
const slots = (n: number) => Array.from({ length: n }, (_, i) => i);

export function Services({ items }: { items: Service[] }) {
  return (
    <div className="card-grid">
      {items.length
        ? items.map((s) => (
            <div className="card service" key={s.title}>
              <ServiceArt kind={s.art} />
              <span className="card-title">{s.title}</span>
              <span className="card-price">{s.price}</span>
              <span className="card-body">{s.body}</span>
            </div>
          ))
        : slots(SLOTS.services).map((i) => (
            <div className="card service slot" key={i}>
              <ServiceArt kind={SLOT_ART[i % SLOT_ART.length]} />
              <span className="card-title">Service slot</span>
              <span className="card-body">Coming soon.</span>
            </div>
          ))}
    </div>
  );
}

export function Courses({ items }: { items: Course[] }) {
  return (
    <div className="stack-v gap-8">
      {items.length
        ? items.map((c, i) => (
            <a className="card course" href={c.href} key={c.title}>
              <span className="course-body">
                <span className="course-num">
                  Course {i + 1}
                  {c.locked && (
                    <span className="course-lock">
                      <Lock size={12} aria-label="locked" />
                    </span>
                  )}
                </span>
                <span className="course-title">{c.title}</span>
                <span className="course-meta">{c.meta}</span>
              </span>
              {c.locked && (
                <span className="chip chip-light course-chip">
                  <Lock size={12} aria-hidden="true" />
                  {c.locked.chip}
                </span>
              )}
              <ChevronRight size={18} aria-hidden="true" />
            </a>
          ))
        : slots(SLOTS.courses).map((i) => (
            <div className="card course slot" key={i}>
              <span className="course-body">
                <span className="course-num">Course {i + 1}</span>
                <span className="course-title">Course slot</span>
                <span className="course-meta">Coming soon.</span>
              </span>
              <ChevronRight size={18} aria-hidden="true" />
            </div>
          ))}
    </div>
  );
}

function Stars({ n }: { n: number }) {
  return (
    <span className="stars" role="img" aria-label={`${n} out of 5 stars`}>
      {slots(5).map((i) => (
        <Star key={i} size={14} aria-hidden="true" className={i < n ? undefined : "stars-off"} fill="currentColor" />
      ))}
    </span>
  );
}

export function Reviews({ items }: { items: Review[] }) {
  const avg = items.length ? items.reduce((a, r) => a + r.stars, 0) / items.length : null;
  return (
    <div className="stack-v gap-16">
      <div className="rating">
        <span className="rating-score">{avg === null ? "–" : avg.toFixed(1)}</span>
        <span className="stack-v gap-4">
          <Stars n={avg === null ? 0 : Math.round(avg)} />
          <span className="count">{items.length ? `${items.length} reviews` : "No reviews yet"}</span>
        </span>
      </div>
      <div className="card-grid">
        {items.length
          ? items.map((r) => (
              <div className="card" key={r.by + r.quote.slice(0, 20)}>
                <Stars n={r.stars} />
                <span className="card-body">{r.quote}</span>
                <span className="review-by">{r.by}</span>
              </div>
            ))
          : slots(SLOTS.reviews).map((i) => (
              <div className="card slot" key={i}>
                <Stars n={0} />
                <span className="card-title">Review slot</span>
                <span className="card-body">Coming soon.</span>
              </div>
            ))}
      </div>
    </div>
  );
}

export function Webinars({ items }: { items: Webinar[] }) {
  return (
    <div className="stack-v">
      {items.length
        ? items.map((w) => (
            <div className="row" key={w.title + w.date}>
              <span className="row-body">
                <span className="row-title">{w.title}</span>
                <span className="row-sub">{w.sub}</span>
              </span>
              <span className="row-tag">{w.date}</span>
            </div>
          ))
        : slots(SLOTS.webinars).map((i) => (
            <div className="row slot-row" key={i}>
              <span className="row-body">
                <span className="row-title">Webinar slot</span>
                <span className="row-sub">Coming soon.</span>
              </span>
              <span className="row-tag">–</span>
            </div>
          ))}
    </div>
  );
}

export function Products({ items }: { items: Product[] }) {
  return (
    <div className="card-grid">
      {items.length
        ? items.map((p) => (
            <a className="card product" href={p.href} key={p.title}>
              {/* eslint-disable-next-line @next/next/no-img-element -- fixed 4:5 cover */}
              <img className="product-cover" src={p.cover} alt="" />
              <span className="card-title">{p.title}</span>
              <span className="card-body">{p.body}</span>
              <span className="product-foot">
                <span className="product-price">{p.price}</span>
                <span className="row-tag">{p.tag}</span>
              </span>
            </a>
          ))
        : slots(SLOTS.products).map((i) => (
            <div className="card product slot" key={i}>
              <span className="product-cover" aria-hidden="true" />
              <span className="card-title">Item slot</span>
              <span className="card-body">Coming soon.</span>
              <span className="product-foot">
                <span className="product-price">–</span>
                <span className="row-tag">
                  <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </span>
            </div>
          ))}
    </div>
  );
}

export function GearGrid({ items }: { items: GearItem[] }) {
  return (
    <div className="gear-grid">
      {items.length
        ? items.map((g) => (
            <div className="gear-card" key={g.name}>
              <div className="gear-image">
                {g.image ? <GearImage src={g.image} alt={g.name} /> : <HardDrive size={36} aria-hidden="true" />}
              </div>
              <div className="gear-text">
                <span className="gear-name">{g.name}</span>
                <span className="gear-detail">{g.detail}</span>
              </div>
            </div>
          ))
        : slots(SLOTS.gear).map((i) => (
            <div className="gear-card slot" key={i}>
              <div className="gear-image">
                <HardDrive size={36} aria-hidden="true" />
              </div>
              <div className="gear-text">
                <span className="gear-name">Gear slot</span>
                <span className="gear-detail">Coming soon.</span>
              </div>
            </div>
          ))}
    </div>
  );
}
