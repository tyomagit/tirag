import { useState } from 'react';
import Icon from './Icon.jsx';
import { getSizes } from '../lib/store.js';
import { money } from '../lib/format.js';

export default function FavoriteCard({ product, onRemove, onAdd, titleTag = 'h2' }) {
  const sizes = getSizes();
  const [sizeId, setSizeId] = useState(sizes.some((s) => s.id === 'm') ? 'm' : (sizes[0]?.id || 's'));
  const activeIndex = Math.max(0, sizes.findIndex((s) => s.id === sizeId));
  const activeSize = sizes[activeIndex] || { id: 's', short: '30 × 40', label: '30 × 40 см' };
  const price = Array.isArray(product.prices) ? product.prices[activeIndex] : product.priceMin;
  const TitleTag = titleTag;
  const srcSet = product.image.replace('.webp', '-480.webp') + ' 480w, ' + product.image.replace('.webp', '-800.webp') + ' 800w, ' + product.image + ' ' + (product.width || 1400) + 'w';

  return (
    <article className="fav-card">
      <div className="fav-card__media">
        <a href={product.url} aria-label={'Открыть страницу работы: ' + product.title + ', ' + product.artist} className="fav-card__frame">
          <img
            src={product.image}
            srcSet={srcSet}
            sizes="(max-width: 640px) 92vw, (max-width: 980px) 46vw, 30vw"
            alt={product.alt}
            width={product.width || 1400}
            height={product.height || 1000}
            loading="lazy"
            decoding="async"
          />
        </a>
        <button
          type="button"
          className="fav-card__remove"
          onClick={() => onRemove(product.slug)}
          aria-label={'Убрать «' + product.title + '» из избранного'}
          title="Убрать из избранного"
        >
          <Icon name="heart" size={18} filled />
        </button>
      </div>
      <div className="fav-card__body">
        <p className="fav-card__meta">{product.artist} · {product.year}</p>
        <TitleTag className="fav-card__title"><a href={product.url}>{product.title}</a></TitleTag>
        <div className="fav-card__sizes" role="group" aria-label="Размер репродукции">
          {sizes.map((s) => (
            <button
              key={s.id}
              type="button"
              className={'fav-size' + (s.id === sizeId ? ' is-active' : '')}
              aria-pressed={s.id === sizeId}
              onClick={() => setSizeId(s.id)}
              title={s.label}
            >
              {s.short}
            </button>
          ))}
        </div>
        <div className="fav-card__bottom">
          <div>
            <p className="fav-card__price">{money(price)}</p>
            <p className="fav-card__note">без рамы · {activeSize.label}</p>
          </div>
          <button type="button" className="btn btn--small" onClick={() => onAdd(product.slug, sizeId)}>
            В корзину <Icon name="bag" size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}
