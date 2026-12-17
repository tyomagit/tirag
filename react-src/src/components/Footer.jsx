import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import { BRAND } from '../lib/store.js';

export default function Footer() {
  return (
    <footer className="acc-footer">
      <div className="acc-container">
        <div className="acc-footer__grid">
          <div className="acc-footer__brand">
            <Logo />
            <p>Репродукции классической живописи из общественного достояния. Печатаем на хлопковой бумаге 250 г/м², оформляем в рамы и отправляем по России.</p>
            <div className="acc-socials">
              <a href={BRAND.socials.telegram} target="_blank" rel="noopener noreferrer" aria-label="Telegram"><Icon name="telegram" /></a>
              <a href={BRAND.socials.vk} target="_blank" rel="noopener noreferrer" aria-label="ВКонтакте"><Icon name="vk" /></a>
              <a href={BRAND.socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Icon name="instagram" /></a>
            </div>
          </div>
          <nav aria-label="Каталог">
            <h2 className="acc-footer__title">Каталог</h2>
            <ul>
              <li><a href="catalog.html">Все работы</a></li>
              <li><a href="catalog.html?collection=russian">Русская живопись</a></li>
              <li><a href="catalog.html?collection=great-names">Великие имена</a></li>
              <li><a href="catalog.html?collection=silence">Тишина и свет</a></li>
              <li><a href="favorites.html">Избранное</a></li>
            </ul>
          </nav>
          <nav aria-label="Покупателям">
            <h2 className="acc-footer__title">Покупателям</h2>
            <ul>
              <li><a href="account.html">Личный кабинет</a></li>
              <li><a href="delivery.html">Доставка и оплата</a></li>
              <li><a href="delivery.html#returns">Возврат и обмен</a></li>
              <li><a href="delivery.html#faq">Частые вопросы</a></li>
              <li><a href="cart.html">Корзина</a></li>
            </ul>
          </nav>
          <div>
            <h2 className="acc-footer__title">Связь</h2>
            <ul className="acc-footer__contacts">
              <li><a href={BRAND.phoneHref}><Icon name="phone" size={15} /><span>{BRAND.phone}</span></a></li>
              <li><a href={'mailto:' + BRAND.email}><Icon name="mail" size={15} /><span>{BRAND.email}</span></a></li>
              <li><span><Icon name="pin" size={15} /><span>{BRAND.address}</span></span></li>
              <li><span><Icon name="clock" size={15} /><span>{BRAND.hours}</span></span></li>
            </ul>
          </div>
        </div>
        <div className="acc-footer__bottom">
          <p>© 2026 ОТТИСК. Все права защищены.</p>
          <div className="acc-footer__legal">
            <a href="legal.html">Правовая информация</a>
            <a href="contacts.html#showroom">Шоурум в Москве</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
