// Prepared draft only; importing never publishes the page.
export const partnerPresets = [
  {
    "name": "Валентин Олегович Коновалов",
    "position": "Глава Республики Хакасия — Председатель Правительства Республики Хакасия",
    "file": "konovalov.jpg",
    "credit": "Источник фото: «Сделано в Хакасии»"
  },
  {
    "name": "Алексей Викторович Лемин",
    "position": "Глава города Абакана",
    "file": "lemin.jpg",
    "credit": "Источник фото: Ассоциация сибирских и дальневосточных городов"
  },
  {
    "name": "Александр Аркадьевич Жуков",
    "position": "Сенатор Российской Федерации — представитель Верховного Совета Республики Хакасия",
    "file": "zhukov.jpg",
    "credit": "Источник фото: Верховный Совет Республики Хакасия"
  },
  {
    "name": "Евгений Вильевич Пфау",
    "position": "Врио генерального директора АО «Курорт „Озеро Шира“»",
    "file": "pfau.jpg",
    "credit": "Источник фото: благотворительный фонд «Надежда, Вера, Возрождение»"
  }
];
export const partnerKey = name => String(name??'').trim().toLocaleLowerCase('ru').replace(/ё/g,'е').split(/\s+/).sort().join(' ');
