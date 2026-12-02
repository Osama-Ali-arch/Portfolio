import { Layers, Layout, Server, Zap, LifeBuoy, Sparkles } from "lucide-react";
import { TextReveal } from "../components/TextReveal";
import type { Service } from "../types";
import "./ServicesScene.css";

interface ServicesSceneProps {
  services: Service[];
}

const iconMap: Record<string, typeof Layers> = {
  layers: Layers,
  layout: Layout,
  server: Server,
  zap: Zap,
  "life-buoy": LifeBuoy,
  sparkles: Sparkles,
};

export const ServicesScene = ({ services }: ServicesSceneProps) => {
  const sorted = [...services].sort((a, b) => a.order - b.order);

  return (
    <section id="services" className="section services">
      <div className="container">
        <TextReveal>
          <p className="section-label">What I Offer</p>
          <h2 className="section-title">Services</h2>
        </TextReveal>

        {sorted.length === 0 ? (
          <p className="services__empty">Services will appear here once added from the admin panel.</p>
        ) : (
          <div className="services__grid">
            {sorted.map((service, i) => {
              const Icon = (service.icon && iconMap[service.icon]) || Sparkles;
              return (
                <TextReveal key={service._id ?? service.title} delay={0.08 * (i % 4)}>
                  <article
                    className={`services__item ${service.featured ? "services__item--featured" : ""}`}
                    data-track={`service:${service.title}`}
                  >
                    <div className="services__icon" aria-hidden="true">
                      <Icon size={22} />
                    </div>
                    <h3 className="services__title">{service.title}</h3>
                    <p className="services__desc">{service.description}</p>
                  </article>
                </TextReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
