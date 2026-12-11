import { CatalogueItem, niceName } from "../api";

export default function Grid({ items }: { items: CatalogueItem[] }) {
  if (items.length === 0) return <p className="hint">No items.</p>;
  return (
    <div className="catalogue-grid">
      {items.map((it) => (
        <figure className="catalogue-card" key={it.uid}>
          <img src={it.image_url} alt={niceName(it.cls)} loading="lazy" />
          <figcaption>
            <strong>{niceName(it.cls)}</strong>
            <span>
              {it.color && it.color !== "none" ? it.color : ""}
              {it.color && it.color !== "none" && it.occasion && it.occasion !== "unspecified" ? " · " : ""}
              {it.occasion && it.occasion !== "unspecified" ? it.occasion : ""}
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
