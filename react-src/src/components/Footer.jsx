import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import { BRAND } from '../lib/store.js';

// Дробим адрес и часы так, чтобы «стр. 9» и «11:00–21:00» не разрывались
// в узкой колонке «Связь» (текст при этом не меняется).
const addressParts = BRAND.address.match(/^(.*?)(стр\..*)$/) || [BRAND.address, BRAND.address, ''];
const hoursParts = BRAND.hours.match(/^(\S+\s+)(.*)$/) || [BRAND.hours, BRAND.hours, ''];

export default function Footer() {
  return (
    <footer className="acc-footer">
      <div className="acc-container">
        <div className="acc-footer__grid">
          <div className="acc-footer__brand">
            <Logo />
            <p>Музейные репродукции и постеры на хлопковой бумаге. Печатаем в Москве, отправляем по всей России.</p>
          </div>
          <nav aria-label="Магазин">
            <h2 className="acc-footer__title">Магазин</h2>
            <ul>
              <li><a href="about.html">ОБ ОТТИСКЕ</a></li>
              <li><a href="about.html#production">Производство</a></li>
              <li><a href="contacts.html">Шоурум</a></li>
              <li><a href="contacts.html#contact-form">Написать нам</a></li>
              <li><a href="legal.html#licenses">Лицензии изображений</a></li>
            </ul>
          </nav>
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
          <div className="acc-footer__contact">
            <h2 className="acc-footer__title">Связь</h2>
            <ul className="acc-footer__contacts">
              <li><span><Icon name="pin" size={15} /><span>{addressParts[1]}{addressParts[2] ? <span className="acc-nowrap">{addressParts[2]}</span> : null}</span></span></li>
              <li><a href={BRAND.phoneHref}><Icon name="phone" size={15} /><span>{BRAND.phone}</span></a></li>
              <li><span><Icon name="clock" size={15} /><span>{hoursParts[1]}{hoursParts[2] ? <span className="acc-nowrap">{hoursParts[2]}</span> : null}</span></span></li>
              <li><a href={'mailto:' + BRAND.email}><Icon name="mail" size={15} /><span>{BRAND.email}</span></a></li>
            </ul>
            <div className="acc-socials">
              <a href={BRAND.socials.telegram} target="_blank" rel="noopener noreferrer" aria-label="Telegram"><Icon name="telegram" /></a>
              <a href={BRAND.socials.vk} target="_blank" rel="noopener noreferrer" aria-label="ВКонтакте"><Icon name="vk" /></a>
              <a href={BRAND.socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Icon name="instagram" /></a>
            </div>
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
