import WheelActivity from './WheelActivity.jsx';
import GalleryActivity from './GalleryActivity.jsx';
import CardsActivity from './CardsActivity.jsx';
import SlideshowActivity from './SlideshowActivity.jsx';
import Placeholder from './Placeholder.jsx';

// Реєстр інтерактивів: тип із manifest (day.interactive) → компонент.
// ▶ Додати новий інтерактив = написати компонент і додати 1 рядок сюди.
export const INTERACTIVES = {
  wheel: WheelActivity, //      День 1 — «Поліанна»
  gallery: GalleryActivity, //  День 2 «Обери друга» + фото Дня 3 — презентація
  cards: CardsActivity, //      День 4 — картки-завдання
  slideshow: SlideshowActivity, // День 5 — слайдшоу
  placeholder: Placeholder,
};
