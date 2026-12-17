import FavoriteCard from './FavoriteCard.jsx';
import EmptyState from './EmptyState.jsx';
import Icon from './Icon.jsx';
import { worksWord } from '../lib/format.js';

export default function FavoritesView({ products, profile, onRemove, onAdd }) {
  const count = products.length;
  const firstName = profile && profile.name ? profile.name.trim().split(/\s+/)[0] : '';
  return (
    <main id="main" className="acc-main">
      <div className="acc-container">
        <nav className="acc-breadcrumbs" aria-label="Хлебные крошки">
          <a href="index.html">Главная</a>
          <span className="sep">/</span>
          <span aria-current="page">Избранное</span>
        </nav>

        <header className="acc-head">
          <div className="acc-head__text">
            <p className="acc-eyebrow"><span className="num">{count}</span> {worksWord(count)} в подборке</p>
            <h1 className="acc-display">Избранное</h1>
            <p className="acc-lead">Работы, которые вы отметили сердечком. Выберите размер и добавьте в корзину — или вернитесь к выбору позже: подборка сохранится в браузере.</p>
          </div>
          <div className="acc-head__aside">
            <p className="acc-note">
              {firstName ? firstName + ', подборка доступна в личном кабинете.' : 'Подборка хранится в этом браузере. Войдите в личный кабинет, чтобы видеть её вместе с заказами.'}{' '}
              <a href="account.html">Личный кабинет <Icon name="arrowRight" size={14} /></a>
            </p>
          </div>
        </header>

        {count > 0 ? (
          <>
            <div className="fav-grid">
              {products.map((product) => (
                <FavoriteCard key={product.slug} product={product} onRemove={onRemove} onAdd={onAdd} />
              ))}
            </div>
            <div className="acc-after-grid">
              <a className="btn btn--ghost" href="catalog.html">Продолжить выбор <Icon name="arrowRight" size={15} /></a>
              <a className="btn" href="cart.html">Перейти в корзину <Icon name="bag" size={15} /></a>
            </div>
          </>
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
    </main>
  );
}
