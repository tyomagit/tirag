import Icon from './Icon.jsx';
import Logo from './Logo.jsx';

export default function Header({ page, theme, onToggleTheme, favCount, cartCount }) {
  const nextThemeLabel = theme === 'dark' ? 'Переключить на светлую тему' : 'Переключить на тёмную тему';
  return (
    <header className="acc-header">
      <div className="acc-container acc-header__inner">
        <Logo />
        <nav className="acc-nav" aria-label="Основная навигация">
          <a href="catalog.html">Каталог</a>
          <a href="index.html#collections">Коллекции</a>
          <a href="about.html">О нас</a>
          <a href="delivery.html">Доставка</a>
          <a href="contacts.html">Контакты</a>
        </nav>
        <div className="acc-actions">
          <button className="acc-icon-btn" type="button" onClick={onToggleTheme} aria-label={nextThemeLabel} title="Переключить тему">
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
          <a
            className={'acc-icon-btn acc-icon-btn--fav' + (page === 'favorites' ? ' is-active' : '')}
            href="favorites.html"
            aria-label={favCount > 0 ? 'Избранное, работ: ' + favCount : 'Избранное'}
            aria-current={page === 'favorites' ? 'page' : undefined}
          >
            <Icon name="heart" filled={favCount > 0} />
            {favCount > 0 ? <span className="acc-count">{favCount}</span> : null}
          </a>
          <a
            className={'acc-icon-btn acc-icon-btn--account' + (page === 'account' ? ' is-active' : '')}
            href="account.html"
            aria-label="Личный кабинет"
            aria-current={page === 'account' ? 'page' : undefined}
          >
            <Icon name="user" />
          </a>
          <a className="acc-icon-btn" href="cart.html" aria-label={cartCount > 0 ? 'Корзина, товаров: ' + cartCount : 'Корзина'}>
            <Icon name="bag" />
            {cartCount > 0 ? <span className="acc-count">{cartCount}</span> : null}
          </a>
        </div>
      </div>
    </header>
  );
}
