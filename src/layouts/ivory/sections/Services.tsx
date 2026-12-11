import { services } from "../content";
import Icon from "../Icon";

function Services() {
  return (
    <section className="services" id="services">
      <div className="wrap">
        <div className="shead rv">
          <span className="label center">How I can help</span>
          <h2>
            What I <em>do</em>
          </h2>
        </div>
        <div className="cards4">
          {services.map((s, i) => (
            <article key={s.title} className={`card rv${i > 0 ? ` d${i}` : ""}`}>
              <Icon name={s.icon} />
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <a className="more" href={s.to}>
                Learn more{" "}
                <span className="arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Services;
