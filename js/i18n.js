// Texts in Russian, English, German and Spanish. The language follows the browser, or the
// switcher in the corner (remembered on the device); ?lang=de etc. forces one.
(function () {
  const Snow = (window.Snow = window.Snow || {});

  const ru = {
    title: 'Снеговик-открытка',
    newSnowman: 'Новый снеговик',
    newConfirm: 'Начать нового снеговика? Этот пропадёт.',
    introKicker: 'Снега нет — не беда ❄️',
    introTitle: 'Слепи снеговика',
    introBody: 'Наряди его и отправь тому, кому не хватает зимы',
    start: 'Начать лепить',

    stage0: 'Нижний ком',
    stage1: 'Туловище',
    stage2: 'Голова',
    hint0: 'Води пальцем по снегу — катай нижний ком',
    hint1: 'Теперь ком поменьше — для туловища',
    hint2: 'И совсем маленький — для головы',
    hintGrow: 'Докатай до пунктирного круга',
    hintReady: 'Отличный ком! Жми «Поставить»',
    hintMax: 'Больше уже некуда — ставь!',
    place: 'Поставить',
    restart: 'Заново',
    skip: 'Слепить сразу, без катания',

    part_eyes: 'Глаза',
    part_nose: 'Нос',
    part_mouth: 'Рот',
    part_hat: 'Шапка',
    part_scarf: 'Шарф',
    part_arms: 'Руки',
    part_buttons: 'Пуговицы',
    part_scene: 'Фон',

    opt_eyes_coal: 'Угольки',
    opt_eyes_cartoon: 'Большие',
    opt_eyes_happy: 'Довольные',
    opt_eyes_wink: 'Подмигивает',
    opt_eyes_glasses: 'Очки',
    opt_nose_carrot: 'Морковка',
    opt_nose_long: 'Длинная морковка',
    opt_nose_red: 'Красный нос',
    opt_nose_none: 'Без носа',
    opt_mouth_smile: 'Улыбка',
    opt_mouth_grin: 'Хохочет',
    opt_mouth_oh: 'Удивлён',
    opt_mouth_none: 'Без рта',
    opt_hat_bucket: 'Ведро',
    opt_hat_pompom: 'С помпоном',
    opt_hat_santa: 'Дед Мороз',
    opt_hat_top: 'Цилиндр',
    opt_hat_none: 'Без шапки',
    opt_scarf_red: 'Красный',
    opt_scarf_blue: 'Синий',
    opt_scarf_green: 'Зелёный',
    opt_scarf_striped: 'Полосатый',
    opt_scarf_none: 'Без шарфа',
    opt_arms_sticks: 'Веточки',
    opt_arms_wave: 'Машет',
    opt_arms_mittens: 'В варежках',
    opt_arms_none: 'Без рук',
    opt_buttons_coal: 'Угольки',
    opt_buttons_red: 'Красные',
    opt_buttons_none: 'Без пуговиц',
    opt_scene_night: 'Ночь',
    opt_scene_day: 'День',
    opt_scene_aurora: 'Сияние',

    random: 'Случайно',
    next: 'Дальше',

    toLabel: 'Кому',
    toPlaceholder: 'Имя друга (можно пропустить)',
    msgLabel: 'Поздравление',
    fromLabel: 'От кого',
    fromPlaceholder: 'Твоё имя',
    sug0: 'С Новым {year} годом! ✨',
    sug1: 'Счастья, тепла и чудес в {year}!',
    sug2: 'Пусть всё задуманное сбудется!',
    sug3: 'Обнимаю крепко-крепко ☃️',
    send: 'Отправить другу',
    back: 'Назад',
    saveImage: 'Сохранить картинку',
    preview: 'Посмотреть, как увидит друг',

    shareTitle: 'Тебе слепили снеговика ☃️',
    shareText: 'Тебе слепили снеговика ☃️ Открой открытку:',
    copied: 'Ссылка скопирована — отправь её другу!',
    copyFailed: 'Не получилось скопировать. Вот ссылка:',
    imageSaved: 'Картинка сохранена',

    cardToName: '{name}, это тебе!',
    cardToNobody: 'Это тебе!',
    cardFrom: '— {name}',
    makeOwn: 'Слепить своего снеговика',
    backToEdit: '← Назад к открытке',
    brokenLink: 'Открытка не открылась — похоже, ссылка обрезалась. Зато можно слепить своего!',
    imageFooter: 'Слепи своего снеговика ☃️',
    counterIntro: '{n} уже слепили снеговика',
    counterCard: 'Уже {n} слепили своего — присоединяйся!',
  };

  const en = {
    title: 'Snowman card',
    newSnowman: 'New snowman',
    newConfirm: 'Start a new snowman? This one will be lost.',
    introKicker: 'No snow outside? No problem ❄️',
    introTitle: 'Build a snowman',
    introBody: 'Dress it up and send it to someone who misses winter',
    start: 'Start building',

    stage0: 'Bottom ball',
    stage1: 'Body',
    stage2: 'Head',
    hint0: 'Drag across the snow to roll the bottom ball',
    hint1: 'Now a smaller one for the body',
    hint2: 'And a little one for the head',
    hintGrow: 'Roll it up to the dashed circle',
    hintReady: 'Great snowball! Tap “Place”',
    hintMax: 'That’s as big as it gets — place it!',
    place: 'Place',
    restart: 'Start over',
    skip: 'Skip rolling, just build it',

    part_eyes: 'Eyes',
    part_nose: 'Nose',
    part_mouth: 'Mouth',
    part_hat: 'Hat',
    part_scarf: 'Scarf',
    part_arms: 'Arms',
    part_buttons: 'Buttons',
    part_scene: 'Scene',

    opt_eyes_coal: 'Coal',
    opt_eyes_cartoon: 'Big',
    opt_eyes_happy: 'Happy',
    opt_eyes_wink: 'Wink',
    opt_eyes_glasses: 'Shades',
    opt_nose_carrot: 'Carrot',
    opt_nose_long: 'Long carrot',
    opt_nose_red: 'Red nose',
    opt_nose_none: 'No nose',
    opt_mouth_smile: 'Smile',
    opt_mouth_grin: 'Laughing',
    opt_mouth_oh: 'Surprised',
    opt_mouth_none: 'No mouth',
    opt_hat_bucket: 'Bucket',
    opt_hat_pompom: 'Bobble hat',
    opt_hat_santa: 'Santa',
    opt_hat_top: 'Top hat',
    opt_hat_none: 'No hat',
    opt_scarf_red: 'Red',
    opt_scarf_blue: 'Blue',
    opt_scarf_green: 'Green',
    opt_scarf_striped: 'Striped',
    opt_scarf_none: 'No scarf',
    opt_arms_sticks: 'Twigs',
    opt_arms_wave: 'Waving',
    opt_arms_mittens: 'Mittens',
    opt_arms_none: 'No arms',
    opt_buttons_coal: 'Coal',
    opt_buttons_red: 'Red',
    opt_buttons_none: 'No buttons',
    opt_scene_night: 'Night',
    opt_scene_day: 'Day',
    opt_scene_aurora: 'Northern lights',

    random: 'Surprise me',
    next: 'Next',

    toLabel: 'To',
    toPlaceholder: 'Friend’s name (optional)',
    msgLabel: 'Message',
    fromLabel: 'From',
    fromPlaceholder: 'Your name',
    sug0: 'Happy New Year {year}! ✨',
    sug1: 'Wishing you warmth and wonder in {year}!',
    sug2: 'May all your wishes come true!',
    sug3: 'Sending you a big snowy hug ☃️',
    send: 'Send to a friend',
    back: 'Back',
    saveImage: 'Save picture',
    preview: 'See what your friend will see',

    shareTitle: 'Someone built you a snowman ☃️',
    shareText: 'Someone built you a snowman ☃️ Open your card:',
    copied: 'Link copied — send it to a friend!',
    copyFailed: 'Couldn’t copy it. Here’s the link:',
    imageSaved: 'Picture saved',

    cardToName: '{name}, this is for you!',
    cardToNobody: 'This is for you!',
    cardFrom: '— {name}',
    makeOwn: 'Build your own snowman',
    backToEdit: '← Back to your card',
    brokenLink: 'This card didn’t open — the link looks cut off. But you can build your own!',
    imageFooter: 'Build your own snowman ☃️',
    counterIntroOne: '{n} person built a snowman',
    counterIntro: '{n} people built a snowman',
    counterCardOne: '{n} person built one — join in!',
    counterCard: '{n} people built one — join in!',
  };

  const de = {
    title: 'Schneemann-Karte',
    newSnowman: 'Neuer Schneemann',
    newConfirm: 'Einen neuen Schneemann anfangen? Dieser geht verloren.',
    introKicker: 'Kein Schnee? Kein Problem ❄️',
    introTitle: 'Bau einen Schneemann',
    introBody: 'Zieh ihn an und schick ihn jemandem, der den Winter vermisst',
    start: 'Los geht’s',

    stage0: 'Unterteil',
    stage1: 'Bauch',
    stage2: 'Kopf',
    hint0: 'Zieh den Finger über den Schnee und roll die untere Kugel',
    hint1: 'Jetzt eine kleinere Kugel für den Bauch',
    hint2: 'Und eine ganz kleine für den Kopf',
    hintGrow: 'Roll sie bis zum gestrichelten Kreis',
    hintReady: 'Super Kugel! Tipp auf „Aufsetzen“',
    hintMax: 'Größer geht’s nicht – setz sie auf!',
    place: 'Aufsetzen',
    restart: 'Neu anfangen',
    skip: 'Ohne Rollen, gleich bauen',

    part_eyes: 'Augen',
    part_nose: 'Nase',
    part_mouth: 'Mund',
    part_hat: 'Mütze',
    part_scarf: 'Schal',
    part_arms: 'Arme',
    part_buttons: 'Knöpfe',
    part_scene: 'Szene',

    opt_eyes_coal: 'Kohle',
    opt_eyes_cartoon: 'Groß',
    opt_eyes_happy: 'Fröhlich',
    opt_eyes_wink: 'Zwinkert',
    opt_eyes_glasses: 'Sonnenbrille',
    opt_nose_carrot: 'Karotte',
    opt_nose_long: 'Lange Karotte',
    opt_nose_red: 'Rote Nase',
    opt_nose_none: 'Ohne Nase',
    opt_mouth_smile: 'Lächeln',
    opt_mouth_grin: 'Lacht',
    opt_mouth_oh: 'Staunt',
    opt_mouth_none: 'Ohne Mund',
    opt_hat_bucket: 'Eimer',
    opt_hat_pompom: 'Bommelmütze',
    opt_hat_santa: 'Weihnachtsmann',
    opt_hat_top: 'Zylinder',
    opt_hat_none: 'Ohne Mütze',
    opt_scarf_red: 'Rot',
    opt_scarf_blue: 'Blau',
    opt_scarf_green: 'Grün',
    opt_scarf_striped: 'Gestreift',
    opt_scarf_none: 'Ohne Schal',
    opt_arms_sticks: 'Zweige',
    opt_arms_wave: 'Winkt',
    opt_arms_mittens: 'Fäustlinge',
    opt_arms_none: 'Ohne Arme',
    opt_buttons_coal: 'Kohle',
    opt_buttons_red: 'Rot',
    opt_buttons_none: 'Ohne Knöpfe',
    opt_scene_night: 'Nacht',
    opt_scene_day: 'Tag',
    opt_scene_aurora: 'Polarlicht',

    random: 'Zufall',
    next: 'Weiter',

    toLabel: 'An',
    toPlaceholder: 'Name (optional)',
    msgLabel: 'Gruß',
    fromLabel: 'Von',
    fromPlaceholder: 'Dein Name',
    sug0: 'Frohes neues Jahr {year}! ✨',
    sug1: 'Wärme, Glück und kleine Wunder für {year}!',
    sug2: 'Mögen all deine Wünsche wahr werden!',
    sug3: 'Eine dicke Schnee-Umarmung für dich ☃️',
    send: 'Verschicken',
    back: 'Zurück',
    saveImage: 'Bild speichern',
    preview: 'Vorschau ansehen',

    shareTitle: 'Jemand hat dir einen Schneemann gebaut ☃️',
    shareText: 'Jemand hat dir einen Schneemann gebaut ☃️ Öffne deine Karte:',
    copied: 'Link kopiert – schick ihn weiter!',
    copyFailed: 'Kopieren hat nicht geklappt. Hier ist der Link:',
    imageSaved: 'Bild gespeichert',

    cardToName: '{name}, der ist für dich!',
    cardToNobody: 'Der ist für dich!',
    cardFrom: '— {name}',
    makeOwn: 'Eigenen Schneemann bauen',
    backToEdit: '← Zurück zur Karte',
    brokenLink: 'Die Karte ließ sich nicht öffnen – der Link ist wohl abgeschnitten. Aber du kannst deinen eigenen bauen!',
    imageFooter: 'Bau deinen eigenen Schneemann ☃️',
    counterIntroOne: '{n} Person hat einen Schneemann gebaut',
    counterIntro: '{n} Leute haben einen Schneemann gebaut',
    counterCardOne: '{n} Person hat schon einen gebaut – mach mit!',
    counterCard: '{n} haben schon einen gebaut – mach mit!',
  };

  const es = {
    title: 'Tarjeta de muñeco de nieve',
    newSnowman: 'Nuevo muñeco',
    newConfirm: '¿Empezar un muñeco nuevo? Este se perderá.',
    introKicker: '¿Sin nieve? No pasa nada ❄️',
    introTitle: 'Haz un muñeco de nieve',
    introBody: 'Vístelo y envíaselo a alguien que echa de menos el invierno',
    start: 'Empezar',

    stage0: 'Base',
    stage1: 'Cuerpo',
    stage2: 'Cabeza',
    hint0: 'Arrastra el dedo por la nieve para rodar la bola de abajo',
    hint1: 'Ahora una bola más pequeña para el cuerpo',
    hint2: 'Y una pequeñita para la cabeza',
    hintGrow: 'Hazla rodar hasta el círculo punteado',
    hintReady: '¡Bola perfecta! Toca «Colocar»',
    hintMax: 'Más grande no se puede: ¡colócala!',
    place: 'Colocar',
    restart: 'Empezar de nuevo',
    skip: 'Saltar y montarlo ya',

    part_eyes: 'Ojos',
    part_nose: 'Nariz',
    part_mouth: 'Boca',
    part_hat: 'Gorro',
    part_scarf: 'Bufanda',
    part_arms: 'Brazos',
    part_buttons: 'Botones',
    part_scene: 'Fondo',

    opt_eyes_coal: 'Carbón',
    opt_eyes_cartoon: 'Grandes',
    opt_eyes_happy: 'Felices',
    opt_eyes_wink: 'Guiño',
    opt_eyes_glasses: 'Gafas de sol',
    opt_nose_carrot: 'Zanahoria',
    opt_nose_long: 'Zanahoria larga',
    opt_nose_red: 'Nariz roja',
    opt_nose_none: 'Sin nariz',
    opt_mouth_smile: 'Sonrisa',
    opt_mouth_grin: 'Carcajada',
    opt_mouth_oh: 'Sorpresa',
    opt_mouth_none: 'Sin boca',
    opt_hat_bucket: 'Cubo',
    opt_hat_pompom: 'Gorro de lana',
    opt_hat_santa: 'Papá Noel',
    opt_hat_top: 'Chistera',
    opt_hat_none: 'Sin gorro',
    opt_scarf_red: 'Roja',
    opt_scarf_blue: 'Azul',
    opt_scarf_green: 'Verde',
    opt_scarf_striped: 'De rayas',
    opt_scarf_none: 'Sin bufanda',
    opt_arms_sticks: 'Ramitas',
    opt_arms_wave: 'Saluda',
    opt_arms_mittens: 'Con manoplas',
    opt_arms_none: 'Sin brazos',
    opt_buttons_coal: 'Carbón',
    opt_buttons_red: 'Rojos',
    opt_buttons_none: 'Sin botones',
    opt_scene_night: 'Noche',
    opt_scene_day: 'Día',
    opt_scene_aurora: 'Aurora boreal',

    random: 'Al azar',
    next: 'Siguiente',

    toLabel: 'Para',
    toPlaceholder: 'Nombre (opcional)',
    msgLabel: 'Mensaje',
    fromLabel: 'De',
    fromPlaceholder: 'Tu nombre',
    sug0: '¡Feliz Año Nuevo {year}! ✨',
    sug1: '¡Calor, alegría y magia en {year}!',
    sug2: '¡Que se cumplan todos tus deseos!',
    sug3: 'Te mando un abrazo de nieve ☃️',
    send: 'Enviar',
    back: 'Atrás',
    saveImage: 'Guardar imagen',
    preview: 'Ver vista previa',

    shareTitle: 'Alguien te ha hecho un muñeco de nieve ☃️',
    shareText: 'Alguien te ha hecho un muñeco de nieve ☃️ Abre tu tarjeta:',
    copied: 'Enlace copiado: ¡envíaselo a quien quieras!',
    copyFailed: 'No se pudo copiar. Aquí tienes el enlace:',
    imageSaved: 'Imagen guardada',

    cardToName: '{name}, ¡esto es para ti!',
    cardToNobody: '¡Esto es para ti!',
    cardFrom: '— {name}',
    makeOwn: 'Haz tu propio muñeco',
    backToEdit: '← Volver a tu tarjeta',
    brokenLink: 'La tarjeta no se abrió: parece que el enlace está cortado. ¡Pero puedes hacer tu propio muñeco!',
    imageFooter: 'Haz tu propio muñeco de nieve ☃️',
    counterIntroOne: '{n} persona ha hecho un muñeco',
    counterIntro: '{n} personas han hecho un muñeco',
    counterCardOne: '{n} persona ya hizo uno: ¡únete!',
    counterCard: '{n} personas ya hicieron uno: ¡únete!',
  };

  const DICTS = { ru, en, de, es };
  const LOCALES = { ru: 'ru-RU', en: 'en-US', de: 'de-DE', es: 'es-ES' };
  const STORE = 'snowman-lang';

  /** Languages for the switcher, in their own names. */
  Snow.LANGS = [['ru', 'Русский'], ['en', 'English'], ['de', 'Deutsch'], ['es', 'Español']];

  function detect() {
    const forced = new URLSearchParams(location.search).get('lang');
    if (DICTS[forced]) return forced;
    try {
      const saved = localStorage.getItem(STORE);
      if (DICTS[saved]) return saved;
    } catch (e) { /* storage blocked */ }
    const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
    for (const tag of list) {
      const code = String(tag).toLowerCase().split('-')[0];
      if (code === 'uk' || code === 'be' || code === 'kk') return 'ru';
      if (DICTS[code]) return code;
    }
    return 'en';
  }

  let dict = en;

  /** Switch language; remembered on this device. */
  Snow.setLang = function (code, remember) {
    if (!DICTS[code]) code = 'en';
    Snow.lang = code;
    dict = DICTS[code];
    document.documentElement.lang = code;
    if (remember) {
      try { localStorage.setItem(STORE, code); } catch (e) { /* storage blocked */ }
    }
  };
  Snow.setLang(detect(), false);

  /** t('cardToName', { name: 'Маша' }) → 'Маша, это тебе!' */
  Snow.t = function (key, vars) {
    let text = dict[key] !== undefined ? dict[key] : en[key] !== undefined ? en[key] : key;
    if (vars) {
      for (const name of Object.keys(vars)) text = text.split('{' + name + '}').join(String(vars[name]));
    }
    return text;
  };

  /** t() with a count: uses the "…One" text for 1 where a language has it, formats the number. */
  Snow.tCount = function (key, n) {
    const one = n === 1 && dict[key + 'One'] !== undefined;
    return Snow.t(one ? key + 'One' : key, { n: n.toLocaleString(LOCALES[Snow.lang]) });
  };

  /** The New Year being celebrated: in December that's next year. */
  Snow.newYear = function (now = new Date()) {
    return now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
  };
})();
