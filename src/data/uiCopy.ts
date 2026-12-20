import { Locale } from '../utils/portfolioLogic';

export interface UiCopy {
  skipToContent: string;
  loader: {
    label: string;
    hint: string;
  };
  palette: {
    openAria: string;
    openHint: string;
    dialogLabel: string;
    placeholder: string;
    empty: string;
    closeAria: string;
    groups: {
      sections: string;
      cases: string;
      actions: string;
    };
    hints: {
      navigate: string;
      select: string;
      close: string;
    };
    themeToDark: string;
    themeToLight: string;
    languageLabel: string;
  };
  notFound: {
    documentTitle: string;
    eyebrow: string;
    body: string;
    homeBtn: string;
    artAria: string;
  };
}

export const UI_COPY: Record<Locale, UiCopy> = {
  en: {
    skipToContent: 'Skip to content',
    loader: {
      label: 'Opening the wildflower atlas',
      hint: 'Loading live scenes',
    },
    palette: {
      openAria: 'Open command palette',
      openHint: 'Command palette',
      dialogLabel: 'Command palette',
      placeholder: 'Jump to a section, open a case or change the mood…',
      empty: 'No matching commands. Try a section name or a project.',
      closeAria: 'Close command palette',
      groups: {
        sections: 'Sections',
        cases: 'Case studies',
        actions: 'Theme & language',
      },
      hints: {
        navigate: 'Navigate',
        select: 'Open',
        close: 'Close',
      },
      themeToDark: 'Switch to dark verdigris',
      themeToLight: 'Switch to light limestone',
      languageLabel: 'Language',
    },
    notFound: {
      documentTitle: '404 — Meadow not found · Arshak Akopian',
      eyebrow: '404 · Lost between rows',
      body: 'This path has grown over. The meadow is still here, one step back down the main trail.',
      homeBtn: 'Return to the meadow',
      artAria: 'ASCII drawing of the number 404 growing like wildflowers',
    },
  },
  uk: {
    skipToContent: 'Перейти до вмісту',
    loader: {
      label: 'Відкриваємо атлас польових квітів',
      hint: 'Завантажуємо живі сцени',
    },
    palette: {
      openAria: 'Відкрити командну палітру',
      openHint: 'Командна палітра',
      dialogLabel: 'Командна палітра',
      placeholder: 'Перейти до секції, відкрити кейс або змінити настрій…',
      empty: 'Немає відповідних команд. Спробуйте назву секції або проєкту.',
      closeAria: 'Закрити командну палітру',
      groups: {
        sections: 'Секції',
        cases: 'Кейси',
        actions: 'Тема та мова',
      },
      hints: {
        navigate: 'Навігація',
        select: 'Відкрити',
        close: 'Закрити',
      },
      themeToDark: 'Увімкнути темний вердигріс',
      themeToLight: 'Увімкнути світлий вапняк',
      languageLabel: 'Мова',
    },
    notFound: {
      documentTitle: '404 — Луг не знайдено · Arshak Akopian',
      eyebrow: '404 · Загубились між рядками',
      body: 'Ця стежка заросла. Луг усе ще тут — за один крок назад до головної дороги.',
      homeBtn: 'Повернутися на луг',
      artAria: 'ASCII-малюнок числа 404, що росте як польові квіти',
    },
  },
  ru: {
    skipToContent: 'Перейти к содержимому',
    loader: {
      label: 'Открываем атлас полевых цветов',
      hint: 'Загружаем живые сцены',
    },
    palette: {
      openAria: 'Открыть командную палитру',
      openHint: 'Командная палитра',
      dialogLabel: 'Командная палитра',
      placeholder: 'Перейти к секции, открыть кейс или сменить настроение…',
      empty: 'Нет подходящих команд. Попробуйте название секции или проекта.',
      closeAria: 'Закрыть командную палитру',
      groups: {
        sections: 'Секции',
        cases: 'Кейсы',
        actions: 'Тема и язык',
      },
      hints: {
        navigate: 'Навигация',
        select: 'Открыть',
        close: 'Закрыть',
      },
      themeToDark: 'Включить тёмный вердигрис',
      themeToLight: 'Включить светлый известняк',
      languageLabel: 'Язык',
    },
    notFound: {
      documentTitle: '404 — Луг не найден · Arshak Akopian',
      eyebrow: '404 · Заблудились между строк',
      body: 'Эта тропинка заросла. Луг всё ещё здесь — на один шаг назад к главной дороге.',
      homeBtn: 'Вернуться на луг',
      artAria: 'ASCII-рисунок числа 404, растущего как полевые цветы',
    },
  },
};
