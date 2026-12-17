import Icon from './Icon.jsx';

export default function MobileBar({ page, favCount, cartCount }) {
  return (
    <nav className="acc-mobilebar" aria-label="Быстрая навигация">
      <a href="catalog.html">
        <Icon name="grid" size={21} />
        <span>Каталог</span>
      </a>
      <a href="favorites.html" className={page === 'favorites' ? 'is-active' : ''} aria-current={page === 'favorites' ? 'page' : undefined}>
        <span className="acc-mobilebar__icon">
          <Icon name="heart" size={21} filled={favCount > 0} />
          {favCount > 0 ? <span className="acc-count">{favCount}</span> : null}
        </span>
        <span>Избранное</span>
      </a>
      <a href="account.html" className={page === 'account' ? 'is-active' : ''} aria-current={page === 'account' ? 'page' : undefined}>
        <Icon name="user" size={21} />
        <span>Кабинет</span>
      </a>
      <a href="cart.html">
        <span className="acc-mobilebar__icon">
          <Icon name="bag" size={21} />
          {cartCount > 0 ? <span className="acc-count">{cartCount}</span> : null}
        </span>
        <span>Корзина</span>
      </a>
    </nav>
  );
}
