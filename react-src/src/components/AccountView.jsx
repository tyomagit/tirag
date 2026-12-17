import { useEffect, useState } from 'react';
import FavoriteCard from './FavoriteCard.jsx';
import EmptyState from './EmptyState.jsx';
import Icon from './Icon.jsx';
import { productBySlug } from '../lib/store.js';
import {
  deliveryLabel,
  formatDate,
  frameLabel,
  initials,
  itemsWord,
  money,
  orderItemPrice,
  orderPromoCode,
  paymentLabel,
  plural,
  sizeLabel,
  validEmail,
  validPhone,
  worksWord
} from '../lib/format.js';

const TAB_IDS = ['profile', 'orders', 'favorites', 'reviews'];

function initialTab() {
  const hash = String(window.location.hash || '').replace('#', '');
  return TAB_IDS.includes(hash) ? hash : 'profile';
}

function ProfileField({ id, label, type = 'text', value, onChange, error, autoComplete, inputMode, placeholder }) {
  return (
    <div className={'acc-field' + (error ? ' has-error' : '')}>
      <label className="acc-field__label" htmlFor={id}>{label}</label>
      <input
        className="acc-field__input"
        id={id}
        name={id.replace('acc-', '')}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? id + '-error' : undefined}
        required
      />
      {error ? <p className="acc-field__error" id={id + '-error'} role="alert">{error}</p> : null}
    </div>
  );
}

function ProfileForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => ({
    name: initial && initial.name ? initial.name : '',
    email: initial && initial.email ? initial.email : '',
    phone: initial && initial.phone ? initial.phone : ''
  }));
  const [errors, setErrors] = useState({});

  function update(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function submit(event) {
    event.preventDefault();
    const next = {};
    if (values.name.trim().length < 2) next.name = 'Укажите имя — минимум 2 символа';
    if (!validEmail(values.email)) next.email = 'Проверьте адрес почты: например, name@mail.ru';
    if (!validPhone(values.phone)) next.phone = 'Укажите телефон — минимум 10 цифр';
    setErrors(next);
    const keys = Object.keys(next);
    if (keys.length) {
      const el = document.getElementById('acc-' + keys[0]);
      if (el) el.focus();
      return;
    }
    onSubmit({ name: values.name.trim(), email: values.email.trim(), phone: values.phone.trim() });
  }

  return (
    <form className="acc-form" noValidate onSubmit={submit}>
      <div className="acc-form__grid">
        <ProfileField id="acc-name" label="Имя и фамилия" value={values.name} onChange={(v) => update('name', v)} error={errors.name} autoComplete="name" placeholder="Анна Иванова" />
        <ProfileField id="acc-phone" label="Телефон" type="tel" value={values.phone} onChange={(v) => update('phone', v)} error={errors.phone} autoComplete="tel" inputMode="tel" placeholder="+7 999 123-45-67" />
        <ProfileField id="acc-email" label="Email" type="email" value={values.email} onChange={(v) => update('email', v)} error={errors.email} autoComplete="email" inputMode="email" placeholder="name@mail.ru" />
      </div>
      <div className="acc-form__actions">
        <button className="btn" type="submit">{submitLabel}</button>
        {onCancel ? <button className="btn btn--ghost" type="button" onClick={onCancel}>Отмена</button> : null}
      </div>
    </form>
  );
}

function ProfilePanel({ profile, orders, favorites, reviews, setTab, onSaveProfile, onLogout }) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="acc-panel">
      <div className="acc-panel__head">
        <h2 className="acc-section-title">Профиль</h2>
        {!editing ? (
          <button className="btn btn--ghost btn--small" type="button" onClick={() => setEditing(true)}>
            <Icon name="edit" size={15} />Редактировать
          </button>
        ) : null}
      </div>

      {editing ? (
        <div className="acc-form-card acc-form-card--edit">
          <h3 className="acc-form-card__title">Редактировать профиль</h3>
          <ProfileForm
            initial={profile}
            submitLabel="Сохранить изменения"
            onSubmit={(data) => {
              onSaveProfile(data);
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        </div>
      ) : (
        <div className="acc-profile">
          <div className="acc-profile__top">
            <div className="acc-avatar" aria-hidden="true">{initials(profile.name)}</div>
            <div className="acc-profile__id">
              <h3 className="acc-profile__name">{profile.name}</h3>
              <p><a href={'mailto:' + profile.email}>{profile.email}</a></p>
              <p><a href={'tel:' + profile.phone.replace(/[^+0-9]/g, '')}>{profile.phone}</a></p>
            </div>
          </div>

          <div className="acc-stats">
            <button type="button" className="acc-stat" onClick={() => setTab('orders')}>
              <span className="acc-stat__top"><Icon name="bag" size={18} /><span className="acc-stat__label">Заказы</span></span>
              <span className="acc-stat__num">{orders.length}</span>
              <Icon name="arrowRight" size={16} className="acc-stat__arrow" />
            </button>
            <button type="button" className="acc-stat" onClick={() => setTab('favorites')}>
              <span className="acc-stat__top"><Icon name="heart" size={18} /><span className="acc-stat__label">В избранном</span></span>
              <span className="acc-stat__num">{favorites.length}</span>
              <Icon name="arrowRight" size={16} className="acc-stat__arrow" />
            </button>
            <button type="button" className="acc-stat" onClick={() => setTab('reviews')}>
              <span className="acc-stat__top"><Icon name="star" size={18} /><span className="acc-stat__label">Отзывы</span></span>
              <span className="acc-stat__num">{reviews.length}</span>
              <Icon name="arrowRight" size={16} className="acc-stat__arrow" />
            </button>
          </div>

          <div className="acc-profile__foot">
            <p className="acc-hint">
              <Icon name="lock" size={15} />
              Профиль, заказы и избранное хранятся в этом браузере и не отправляются на сервер.{profile.createdAt ? ' С нами с ' + formatDate(profile.createdAt) + '.' : ''}
            </p>
            <button type="button" className="acc-logout" onClick={onLogout}>
              <Icon name="logout" size={16} />Выйти из профиля
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function OrderCard({ order }) {
  const items = Array.isArray(order.items) ? order.items : [];
  const totals = order.totals || {};
  const customer = order.customer || {};
  const promo = orderPromoCode(order);
  const city = customer.city || '';
  const address = customer.address || '';
  const place = [city, address].filter(Boolean).join(', ');
  const discount = Number(totals.discount) || 0;
  const shipping = Number(totals.shipping) || 0;
  return (
    <article className="order-card">
      <header className="order-card__head">
        <div>
          <p className="order-card__num">Заказ № {order.number}</p>
          <p className="order-card__date">{order.date ? 'от ' + formatDate(order.date) : ''}</p>
        </div>
        <span className="acc-badge">Оформлен</span>
      </header>

      <ul className="order-items">
        {items.map((item, index) => {
          const product = productBySlug(item.slug);
          return (
            <li className="order-item" key={item.slug + '-' + item.size + '-' + item.frame + '-' + index}>
              <a className="order-item__media" href={product ? product.url : 'catalog.html'} aria-label={'Открыть работу «' + (product ? product.title : item.title || '') + '»'}>
                {product && product.image ? (
                  <img src={product.image} alt={product.alt || item.title} width="72" height="72" loading="lazy" decoding="async" />
                ) : null}
              </a>
              <div className="order-item__info">
                <p className="order-item__artist">{product ? product.artist + ' · ' + product.year : 'Репродукция'}</p>
                <h3 className="order-item__title"><a href={product ? product.url : 'catalog.html'}>{item.title || (product ? product.title : 'Работа')}</a></h3>
                <p className="order-item__meta">{sizeLabel(item.size)} · {frameLabel(item.frame)} · {item.qty} шт.</p>
              </div>
              <div className="order-item__price">{money(orderItemPrice(item))}</div>
            </li>
          );
        })}
      </ul>

      <div className="order-card__bottom">
        <dl className="order-card__totals">
          <div><dt>Товары</dt><dd>{money(totals.subtotal)}</dd></div>
          {discount > 0 ? <div><dt>Скидка{promo ? ' ' + promo : ''}</dt><dd>−{money(discount)}</dd></div> : null}
          <div><dt>Доставка</dt><dd>{shipping === 0 ? 'Бесплатно' : money(shipping)}</dd></div>
          <div className="order-card__total"><dt>Итого</dt><dd>{money(totals.total)}</dd></div>
        </dl>
        <div className="order-card__details">
          <p><span>Доставка</span>{deliveryLabel(customer.delivery)}</p>
          <p><span>Оплата</span>{paymentLabel(customer.payment)}</p>
          <p><span>Получатель</span>{customer.name || '—'}{customer.phone ? ', ' + customer.phone : ''}</p>
          {place ? <p><span>Адрес</span>{place}</p> : null}
          {promo ? <p><span>Промокод</span>{promo}</p> : null}
        </div>
      </div>
    </article>
  );
}

function OrdersPanel({ orders }) {
  if (!orders.length) {
    return (
      <EmptyState
        icon={<Icon name="bag" size={26} />}
        title="Заказов пока нет"
        text="Оформите первый заказ — он появится здесь вместе с составом, доставкой, оплатой и суммой."
      >
        <a className="btn" href="catalog.html">Выбрать работу <Icon name="arrowRight" size={15} /></a>
      </EmptyState>
    );
  }
  const total = orders.reduce((sum, order) => sum + (Number(order.totals && order.totals.total) || 0), 0);
  return (
    <div className="acc-panel">
      <div className="acc-panel__head">
        <h2 className="acc-section-title">Заказы</h2>
        <p className="acc-panel__meta">{orders.length} {plural(orders.length, 'заказ', 'заказа', 'заказов')} · {money(total)}</p>
      </div>
      <div className="order-list">
        {orders.map((order) => <OrderCard key={order.number} order={order} />)}
      </div>
    </div>
  );
}

function FavoritesPanel({ products, onRemove, onAdd }) {
  return (
    <div className="acc-panel">
      <div className="acc-panel__head">
        <h2 className="acc-section-title">Избранное</h2>
        {products.length > 0 ? (
          <a className="link-arrow" href="favorites.html">Открыть страницу <Icon name="arrowRight" size={15} /></a>
        ) : null}
      </div>
      {products.length > 0 ? (
        <div className="fav-grid">
          {products.map((product) => (
            <FavoriteCard key={product.slug} product={product} onRemove={onRemove} onAdd={onAdd} titleTag="h3" />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Icon name="heart" size={26} />}
          title="В избранном пока пусто"
          text="Нажмите сердечко на карточке работы в каталоге — она появится здесь, чтобы можно было вернуться к выбору позже."
        >
          <a className="btn" href="catalog.html">Открыть каталог <Icon name="arrowRight" size={15} /></a>
        </EmptyState>
      )}
    </div>
  );
}

function ReviewsPanel({ reviews }) {
  if (!reviews.length) {
    return (
      <EmptyState
        icon={<Icon name="star" size={24} />}
        title="Отзывов пока нет"
        text="Оставьте отзыв на странице работы — он появится здесь и поможет другим выбрать печать и раму."
      >
        <a className="btn" href="catalog.html">Выбрать работу <Icon name="arrowRight" size={15} /></a>
      </EmptyState>
    );
  }
  return (
    <div className="acc-panel">
      <div className="acc-panel__head">
        <h2 className="acc-section-title">Мои отзывы</h2>
        <p className="acc-panel__meta">{reviews.length} {plural(reviews.length, 'отзыв', 'отзыва', 'отзывов')}</p>
      </div>
      <div className="acc-reviews">
        {reviews.map((review, index) => {
          const product = productBySlug(review.slug);
          return (
            <article className="my-review" key={review.slug + '-' + (review.date || '') + '-' + index}>
              <div className="my-review__head">
                <h3 className="my-review__work">
                  {product ? <a href={product.url}>«{product.title}»</a> : 'Работа'}
                </h3>
                {review.date ? <span className="my-review__date">{formatDate(review.date)}</span> : null}
              </div>
              <div className="my-review__stars" role="img" aria-label={'Оценка ' + (review.rating || 0) + ' из 5'}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Icon key={n} name="star" size={15} className={n <= (review.rating || 0) ? 'is-on' : 'is-off'} />
                ))}
              </div>
              <p className="my-review__text">{review.text}</p>
              {product ? <a className="link-arrow" href={product.url}>К работе <Icon name="arrowRight" size={14} /></a> : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default function AccountView({ profile, orders, favorites, reviews, onSaveProfile, onLogout, onRemoveFavorite, onAddToCart }) {
  const [tab, setTabState] = useState(initialTab);

  useEffect(() => {
    const onHash = () => setTabState(initialTab());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!profile) {
      setTabState('profile');
      try {
        if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (e) {}
    }
  }, [profile]);

  function setTab(id) {
    setTabState(id);
    try {
      window.history.replaceState(null, '', '#' + id);
    } catch (e) {}
  }

  const firstName = profile && profile.name ? profile.name.trim().split(/\s+/)[0] : '';
  const returning = orders.length > 0;
  const prefill = returning && orders[0].customer ? orders[0].customer : null;

  if (!profile) {
    return (
      <main id="main" className="acc-main">
        <div className="acc-container">
          <nav className="acc-breadcrumbs" aria-label="Хлебные крошки">
            <a href="index.html">Главная</a>
            <span className="sep">/</span>
            <span aria-current="page">Личный кабинет</span>
          </nav>

          <header className="acc-head">
            <div className="acc-head__text">
              <p className="acc-eyebrow">Профиль и заказы</p>
              <h1 className="acc-display">Личный кабинет</h1>
              <p className="acc-lead">Заказы, избранное и отзывы — в одном месте. Пароль не нужен: сайт статический, данные хранятся в вашем браузере.</p>
            </div>
            <div className="acc-head__aside">
              <p className="acc-note">
                Уже выбрали работы? <a href="favorites.html">Открыть избранное <Icon name="arrowRight" size={14} /></a>
              </p>
            </div>
          </header>

          <section className="acc-onboard" aria-label="Создание профиля">
            <div className="acc-onboard__intro">
              <h2 className="acc-onboard__title">{returning ? 'Рады видеть снова' : 'Профиль, заказы и избранное — в одном месте'}</h2>
              <p className="acc-onboard__lead">
                {returning
                  ? 'Похоже, вы уже оформляли заказ на этом устройстве. Проверьте контакты — и история заказов появится в кабинете.'
                  : 'Создайте профиль, чтобы вернуться к заказам, сохранённым работам и своим отзывам. Это займёт меньше минуты.'}
              </p>
              <ul className="acc-benefits">
                <li>
                  <span className="acc-benefit__ico"><Icon name="bag" size={19} /></span>
                  <div><b>История заказов</b><span>Состав, доставка, оплата и сумма каждого заказа.</span></div>
                </li>
                <li>
                  <span className="acc-benefit__ico"><Icon name="heart" size={19} /></span>
                  <div><b>Избранное</b><span>Сохранённые работы с выбором размера и быстрым добавлением в корзину.</span></div>
                </li>
                <li>
                  <span className="acc-benefit__ico"><Icon name="star" size={18} /></span>
                  <div><b>Отзывы</b><span>Все ваши оценки и тексты отзывов о печати и рамах.</span></div>
                </li>
              </ul>
              {favorites.length > 0 ? (
                <p className="acc-onboard__note">
                  В избранном уже {favorites.length} {worksWord(favorites.length)} — после создания профиля они появятся в кабинете.
                </p>
              ) : null}
              <p className="acc-hint">
                <Icon name="lock" size={15} />
                Данные не отправляются на сервер и доступны только на этом устройстве.
              </p>
            </div>

            <div className="acc-form-card">
              <h2 className="acc-form-card__title">{returning ? 'Подтвердите данные' : 'Создать профиль'}</h2>
              <p className="acc-form-card__lead">
                {returning
                  ? 'Мы подставили контакты из последнего заказа — проверьте и сохраните.'
                  : 'Имя, почта и телефон — чтобы узнавать вас в заказах и отзывах.'}
              </p>
              <ProfileForm
                initial={prefill}
                submitLabel={returning ? 'Сохранить и войти' : 'Создать профиль'}
                onSubmit={(data) => {
                  onSaveProfile(data);
                  setTab('profile');
                }}
              />
            </div>
          </section>
        </div>
      </main>
    );
  }

  const tabs = [
    { id: 'profile', label: 'Профиль' },
    { id: 'orders', label: 'Заказы', count: orders.length },
    { id: 'favorites', label: 'Избранное', count: favorites.length },
    { id: 'reviews', label: 'Отзывы', count: reviews.length }
  ];

  function onTabKeyDown(event, index) {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    const id = tabs[next].id;
    setTab(id);
    const btn = document.getElementById('acc-tab-' + id);
    if (btn) btn.focus();
  }

  return (
    <main id="main" className="acc-main">
      <div className="acc-container">
        <nav className="acc-breadcrumbs" aria-label="Хлебные крошки">
          <a href="index.html">Главная</a>
          <span className="sep">/</span>
          <span aria-current="page">Личный кабинет</span>
        </nav>

        <header className="acc-head">
          <div className="acc-head__text">
            <p className="acc-eyebrow">Профиль и заказы</p>
            <h1 className="acc-display">Личный кабинет</h1>
            <p className="acc-lead">
              {firstName ? firstName + ', здесь ваши заказы, избранное и отзывы. ' : ''}
              Всё хранится в этом браузере — можно вернуться в любой момент.
            </p>
          </div>
          <div className="acc-head__aside">
            <p className="acc-note">
              {favorites.length > 0
                ? 'В избранном ' + favorites.length + ' ' + worksWord(favorites.length) + '.'
                : 'В избранном пока пусто.'}{' '}
              <a href="favorites.html">Открыть избранное <Icon name="arrowRight" size={14} /></a>
            </p>
          </div>
        </header>

        <div className="acc-tabs" role="tablist" aria-label="Разделы личного кабинета">
          {tabs.map((item, index) => (
            <button
              key={item.id}
              id={'acc-tab-' + item.id}
              type="button"
              role="tab"
              className={'acc-tab' + (tab === item.id ? ' is-active' : '')}
              aria-selected={tab === item.id}
              aria-controls={'acc-panel-' + item.id}
              tabIndex={tab === item.id ? 0 : -1}
              onClick={() => setTab(item.id)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
            >
              {item.label}
              {typeof item.count === 'number' ? <span className="acc-tab__count">{item.count}</span> : null}
            </button>
          ))}
        </div>

        <div className="acc-tabpanel" role="tabpanel" id={'acc-panel-' + tab} aria-labelledby={'acc-tab-' + tab} tabIndex={0}>
          {tab === 'profile' ? (
            <ProfilePanel profile={profile} orders={orders} favorites={favorites} reviews={reviews} setTab={setTab} onSaveProfile={onSaveProfile} onLogout={onLogout} />
          ) : null}
          {tab === 'orders' ? <OrdersPanel orders={orders} /> : null}
          {tab === 'favorites' ? <FavoritesPanel products={favorites} onRemove={onRemoveFavorite} onAdd={onAddToCart} /> : null}
          {tab === 'reviews' ? <ReviewsPanel reviews={reviews} /> : null}
        </div>
      </div>
    </main>
  );
}
