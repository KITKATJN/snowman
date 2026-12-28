// Texts in Russian and English. The language follows the browser; ?lang=en or ?lang=ru overrides it.
(function () {
  const Snow = (window.Snow = window.Snow || {});

  const ru = {
    title: 'Снеговик-открытка',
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

  const forced = new URLSearchParams(location.search).get('lang');
  const browser = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
  const lang = forced === 'ru' || forced === 'en'
    ? forced
    : /^(ru|uk|be|kk)\b/i.test(browser) ? 'ru' : 'en';
  const dict = lang === 'ru' ? ru : en;

  Snow.lang = lang;

  /** t('cardToName', { name: 'Маша' }) → 'Маша, это тебе!' */
  Snow.t = function (key, vars) {
    let text = dict[key] !== undefined ? dict[key] : en[key] !== undefined ? en[key] : key;
    if (vars) {
      for (const name of Object.keys(vars)) text = text.split('{' + name + '}').join(String(vars[name]));
    }
    return text;
  };

  /** t() with a count: picks the "One" form in English and formats the number for the language. */
  Snow.tCount = function (key, n) {
    const one = Snow.lang === 'en' && n === 1 && dict[key + 'One'] !== undefined;
    return Snow.t(one ? key + 'One' : key, { n: n.toLocaleString(Snow.lang === 'ru' ? 'ru-RU' : 'en-US') });
  };

  /** The New Year being celebrated: in December that's next year. */
  Snow.newYear = function (now = new Date()) {
    return now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
  };
})();
