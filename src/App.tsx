import { useState, useEffect, useCallback } from 'react';
import { BookOpen, Sun, Moon, HelpCircle, X, Menu as MenuIcon, Zap, ChevronDown, ChevronUp, Lock, Check, ChevronRight } from 'lucide-react';
import './App.css';

// ─────────────────────────── DATA ───────────────────────────

interface Course { id: string; title: string; desc: string; pin: string; days: number }

const COURSES: Course[] = [
  { id: 'web',    title: 'Создание Сайта (Web)', desc: 'HTML, CSS, JavaScript — основы веб-разработки',        pin: '12345', days: 5 },
  { id: 'python', title: 'Python',                desc: 'Язык Python с нуля до уверенного уровня',              pin: '54321', days: 5 },
  { id: 'roblox', title: 'Roblox Studio',         desc: 'Создание игр в Roblox Studio на Lua',                  pin: '13579', days: 5 },
  { id: 'unity',  title: 'Unity',                 desc: 'Разработка игр на движке Unity (C#)',                  pin: '24680', days: 5 },
];

const LESSONS: Record<string, Record<number, { title: string; text: string }>> = {
  web: {
    1: { title: 'Введение в веб',           text: 'Сегодня мы познакомимся с тем, как устроены сайты. Вы узнаете, что такое HTML, CSS и JavaScript, зачем они нужны и как работают вместе. Настроим редактор кода и создадим первый файл index.html.' },
    2: { title: 'HTML: структура страницы',  text: 'Изучаем HTML-теги: заголовки, абзацы, списки, ссылки, изображения. Создадим полноценную структуру веб-страницы с навигацией и секциями. Познакомимся с семантической разметкой.' },
    3: { title: 'CSS: стилизация',           text: 'Научимся делать страницы красивыми! Селекторы, цвета, шрифты, отступы, Flexbox для выравнивания. Создадим стильную карточку профиля.' },
    4: { title: 'JavaScript: логика',        text: 'Добавим интерактивность! Переменные, функции, события, работа с DOM. Напишем калькулятор и научимся менять содержимое страницы без перезагрузки.' },
    5: { title: 'Итоговый проект',           text: 'Соберём всё вместе: создадим полноценный лендинг с анимациями, формой обратной связи и адаптивной вёрсткой. Публикация проекта в интернет.' },
  },
  python: {
    1: { title: 'Первая программа',          text: 'Установим Python, познакомимся с IDE. Напишем первую программу, изучим переменные и типы данных: числа, строки, булевы значения. Функция print() и ввод данных.' },
    2: { title: 'Условия и циклы',           text: 'Операторы if / elif / else. Циклы for и while. Научимся создавать программы, которые принимают решения и повторяют действия.' },
    3: { title: 'Функции',                   text: 'Создание собственных функций, параметры и возвращаемые значения. Область видимости переменных. Модули и импорт.' },
    4: { title: 'Структуры данных',          text: 'Списки, словари, кортежи, множества. Методы работы с данными. Генераторы списков. Полезные встроенные функции.' },
    5: { title: 'Мини-проект',               text: 'Создадим текстовую игру-квест с ветвящимся сюжетом, используя все изученные конструкции. Работа с файлами.' },
  },
  roblox: {
    1: { title: 'Знакомство со Studio',      text: 'Интерфейс Roblox Studio: Viewport, Explorer, Properties. Создание первого Part, работа с камерой. Публикация места.' },
    2: { title: 'Основы Lua',                text: 'Переменные, типы данных, условия и циклы в Lua. Пишем первые скрипты в Script и LocalScript. Вывод в Output.' },
    3: { title: 'Игровые механики',          text: 'События (Touched, ClickDetector). Создание ловушек, телепортов, кнопок. Связь скриптов через RemoteEvent.' },
    4: { title: 'Интерфейс и эффекты',       text: 'SurfaceGui, BillboardGui. ParticleEmitter для эффектов. Sound для звуков. Анимация объектов через TweenService.' },
    5: { title: 'Публикация игры',           text: 'Собираем мини-игру obby (полоса препятствий). Чекпоинты, лидерборд, магазин. Публикация и тестирование с друзьями.' },
  },
  unity: {
    1: { title: 'Интерфейс Unity',           text: 'Окна Hierarchy, Inspector, Scene, Game. Создание объектов, компоненты (Transform, Rigidbody). Настройка проекта.' },
    2: { title: 'C# скрипты',                text: 'Структура скрипта, методы Start и Update. Переменные, типы данных, условия. Доступ к компонентам через GetComponent<T>().' },
    3: { title: 'Физика и коллизии',         text: 'Rigidbody, Collider, триггеры. OnCollisionEnter, OnTriggerEnter. Создание физического движения персонажа.' },
    4: { title: 'Графика и UI',              text: 'Материалы, текстуры, источники света. Canvas, Text, Button. Создание главного меню с кнопкой Start.' },
    5: { title: 'Мини-игра',                 text: 'Создаём 2D-платформер: персонаж, платформы, сбор монет, отображение счёта, экран победы. Билд и запуск.' },
  },
};

interface Q { q: string; o: string[]; a: number }

const QUIZZES: Record<string, Record<number, Q[]>> = {
  web: {
    1: [{ q:'Что означает HTML?', o:['Hyper Text Markup Language','High Tech Modern Language','Home Tool Markup Language','Hyperlinks and Text Markup Language'], a:0 },
        { q:'Какой тег создаёт заголовок первого уровня?', o:['<heading>','<h1>','<header>','<title>'], a:1 }],
    2: [{ q:'Что делает CSS?', o:['Добавляет логику','Стилизует элементы','Работает с сервером','Создаёт базы данных'], a:1 },
        { q:'Какой синтаксис CSS-правила?', o:['h1 { color: red; }','h1 -> color = red','<h1 color="red">','h1: color(red)'], a:0 }],
    3: [{ q:'Что такое Flexbox?', o:['Библиотека JavaScript','Модуль CSS для раскладки','Фреймворк','Шаблонизатор'], a:1 },
        { q:'Какое свойство задаёт цвет текста?', o:['font-color','text-color','color','foreground'], a:2 }],
    4: [{ q:'Что такое DOM?', o:['Язык программирования','Объектная модель документа','Стилевая таблица','База данных'], a:1 },
        { q:'Как объявить переменную в JS?', o:['variable x = 1','let x = 1','x := 1','def x = 1'], a:1 }],
    5: [{ q:'Что такое адаптивная вёрстка?', o:['Дизайн для одного размера','Дизайн, подстраивающийся под экран','Анимация','Серверный рендеринг'], a:1 },
        { q:'Для чего нужен @media в CSS?', o:['Для видео','Для медиа-запросов (адаптивность)','Для картинок','Для шрифтов'], a:1 }],
  },
  python: {
    1: [{ q:'Кто создал Python?', o:['Гвидо ван Россум','Деннис Ритчи','Брендан Айх','Дональд Кнут'], a:0 },
        { q:'Какой символ для комментариев?', o:['//','#','/*','--'], a:1 }],
    2: [{ q:'Что вернёт: 10 % 3?', o:['3','3.33','1','0'], a:2 },
        { q:'Как создать список?', o:['list = ()','list = {}','list = []','list = <>'], a:2 }],
    3: [{ q:'Как объявить функцию?', o:['function f():','def f():','fn f():','func f():'], a:1 },
        { q:'Что вернёт return без значения?', o:['0','None','""','Ошибка'], a:1 }],
    4: [{ q:'Что такое словарь (dict)?', o:['Список ключей','Пары ключ-значение','Массив чисел','Строка'], a:1 },
        { q:'Как добавить элемент в список?', o:['list.add(x)','list.push(x)','list.append(x)','list.insert(x)'], a:2 }],
    5: [{ q:'Как открыть файл для чтения?', o:['open(f, "r")','read(f)','file.open(f)','f.read()'], a:0 },
        { q:'Что делает range(5)?', o:['[1,2,3,4,5]','[0,1,2,3,4]','[5]','[0,5]'], a:1 }],
  },
  roblox: {
    1: [{ q:'На каком языке Roblox Studio?', o:['Python','Lua','C#','JavaScript'], a:1 },
        { q:'Что такое Part?', o:['Скрипт','3D-объект','Плагин','Текстура'], a:1 }],
    2: [{ q:'Как вывести текст в Output?', o:['print("text")','echo("text")','console.log()','say("text")'], a:0 },
        { q:'Как объявить переменную в Lua?', o:['let x = 1','x = 1','var x = 1','local x = 1'], a:3 }],
    3: [{ q:'Какое событие при касании?', o:['onTouch','Touched','onTouched','Collision'], a:1 },
        { q:'Для чего RemoteEvent?', o:['Звуки','Связь клиент-сервер','Физика','Анимация'], a:1 }],
    4: [{ q:'Что делает TweenService?', o:['Звуки','Плавные анимации','Сеть','Физика'], a:1 },
        { q:'Что такое BillboardGui?', o:['3D-объект','Интерфейс над объектом','Скрипт','Эффект частиц'], a:1 }],
    5: [{ q:'Что такое obby?', o:['Гонки','Полоса препятствий','Стратегия','Головоломка'], a:1 },
        { q:'Для чего leaderstats?', o:['Дизайн','Хранение данных игрока','Звуки','Текстуры'], a:1 }],
  },
  unity: {
    1: [{ q:'На каком языке Unity?', o:['C++','C#','Java','Python'], a:1 },
        { q:'Что такое GameObject?', o:['Скрипт','Объект в сцене','Класс','Материал'], a:1 }],
    2: [{ q:'Какой метод вызывается при старте?', o:['Start()','Begin()','Init()','Load()'], a:0 },
        { q:'Какой метод вызывается каждый кадр?', o:['Start()','Update()','Loop()','Frame()'], a:1 }],
    3: [{ q:'Для чего нужен Rigidbody?', o:['Рендеринг','Физическое тело','Звук','UI'], a:1 },
        { q:'Что такое Collider?', o:['Анимация','Область столкновения','Свет','Камера'], a:1 }],
    4: [{ q:'Что такое Canvas?', o:['Текстура','Контейнер UI-элементов','Скрипт','Физика'], a:1 },
        { q:'Что такое Material?', o:['Скрипт','Визуальное покрытие объекта','Свет','Камера'], a:1 }],
    5: [{ q:'Что такое Build?', o:['Ошибка','Компиляция в исполняемый файл','Скрипт','Рендеринг'], a:1 },
        { q:'Какой компонент рендерит 2D-спрайт?', o:['MeshRenderer','SpriteRenderer','ImageRenderer','CanvasRenderer'], a:1 }],
  },
};

const PWD = 'nexus2024';

// shorthand: pull CSS variable at runtime
const v = (name: string) => `var(--${name})`;

// ─────────────────────────── SMALL COMPONENTS ────────────────

function StarField({ n = 50 }: { n?: number }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="anim-star absolute rounded-full"
          style={{
            width: Math.random() * 2.5 + 1, height: Math.random() * 2.5 + 1,
            left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
            background: v('accent-purple'), animationDelay: `${Math.random() * 4}s`,
          }} />
      ))}
    </div>
  );
}

function DustField({ n = 18 }: { n?: number }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="anim-dust absolute rounded-full"
          style={{
            width: Math.random() * 2 + 1, height: Math.random() * 2 + 1,
            left: `${Math.random() * 100}%`, top: 0,
            background: v('accent-pink'), animationDelay: `${Math.random() * 7}s`,
          }} />
      ))}
    </div>
  );
}

// ─────────────── LOGIN ──────────────

function Login({ onOk }: { onOk: () => void }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const go = (e: React.FormEvent) => { e.preventDefault(); if (pw === PWD) { setErr(''); onOk(); } else setErr('Неверный пароль. Бета-версия — доступ ограничен.'); };
  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden" style={{ background: 'linear-gradient(135deg,#0f0a1a,#1a1028,#2d1b4e)' }}>
      <StarField n={70} />
      <div className="anim-fade relative z-10 w-full max-w-sm mx-4">
        <div className="rounded-2xl p-8 shadow-2xl" style={{ background: v('bg-secondary'), border: `1px solid ${v('border')}` }}>
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl mb-4" style={{ background: v('grad') }}>
              <Lock size={28} color="#fff" />
            </div>
            <h1 className="text-3xl font-bold mb-1" style={{ color: v('accent-purple') }}>NexusLearn</h1>
            <p className="text-sm" style={{ color: v('text-secondary') }}>Бета-версия · Защищённый доступ</p>
          </div>
          <form onSubmit={go} className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: v('text-primary') }}>Пароль</label>
              <input type="password" value={pw} onChange={e => { setPw(e.target.value); setErr(''); }} placeholder="••••••••"
                autoFocus className="w-full px-4 py-3 rounded-lg outline-none" style={{ background: v('bg-tertiary'), color: v('text-primary'), border: `2px solid ${v('border')}` }} />
            </div>
            {err && <div className="p-3 rounded-lg text-sm" style={{ background: 'rgba(239,68,68,0.12)', color: v('error') }}>{err}</div>}
            <button type="submit" className="w-full py-3 rounded-lg font-semibold text-white" style={{ background: v('grad') }}>Войти</button>
          </form>
          <p className="text-center text-xs mt-6 pt-5" style={{ color: v('text-secondary'), borderTop: `1px solid ${v('border')}` }}>Защищённая бета-версия</p>
        </div>
      </div>
    </div>
  );
}

// ─────────────── PIN CODE ──────────────

function PinModal({ expected, onOk }: { expected: string; onOk: () => void }) {
  const [pin, setPin] = useState('');
  const [err, setErr] = useState(false);
  const [ok, setOk] = useState(false);
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === expected) { setOk(true); setTimeout(onOk, 350); }
    else { setErr(true); setPin(''); }
  };
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)' }}>
      <div className="anim-fade w-full max-w-sm mx-4 rounded-2xl p-8 shadow-2xl" style={{ background: v('bg-secondary'), border: `1px solid ${v('border')}` }}>
        <div className="text-center mb-6">
          <Lock size={40} style={{ color: v('accent-pink') }} className="mx-auto mb-3" />
          <h2 className="text-xl font-bold" style={{ color: v('text-primary') }}>Пин-код курса</h2>
          <p className="text-sm mt-1" style={{ color: v('text-secondary') }}>Введите 5-значный код</p>
        </div>
        <form onSubmit={go} className="flex flex-col gap-5">
          <div className="flex gap-2 justify-center">
            {[0,1,2,3,4].map(i => (
              <div key={i} className="flex items-center justify-center rounded-lg text-xl font-bold" style={{ width: 44, height: 52, background: v('bg-tertiary'), border: `2px solid ${v('border')}`, color: v('text-primary') }}>
                {pin[i] ? '•' : ''}
              </div>
            ))}
          </div>
          <input type="text" inputMode="numeric" value={pin} autoFocus maxLength={5}
            onChange={e => { setPin(e.target.value.replace(/\D/g, '').slice(0, 5)); setErr(false); }}
            className="opacity-0 absolute" />
          {err && <p className="text-center text-sm" style={{ color: v('error') }}>Неверный пин-код</p>}
          {ok && <p className="text-center text-sm" style={{ color: v('success') }}>Доступ открыт!</p>}
          <button type="submit" disabled={pin.length !== 5 || ok}
            className="w-full py-3 rounded-lg font-semibold text-white disabled:opacity-40"
            style={{ background: v('grad') }}>Проверить</button>
        </form>
      </div>
    </div>
  );
}

// ─────────────── INSTRUCTIONS ──────────────

function Instructions({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)' }} onClick={onClose}>
      <div className="anim-fade w-full max-w-lg mx-4 rounded-2xl shadow-2xl overflow-hidden" style={{ background: v('bg-secondary'), border: `1px solid ${v('border')}`, maxHeight: '85vh' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5" style={{ borderBottom: `1px solid ${v('border')}` }}>
          <h2 className="text-xl font-bold" style={{ color: v('accent-purple') }}>Инструкция</h2>
          <button onClick={onClose} className="p-1"><X size={22} style={{ color: v('accent-pink') }} /></button>
        </div>
        <div className="p-5 overflow-y-auto text-sm" style={{ color: v('text-secondary'), maxHeight: 'calc(85vh - 130px)' }}>
          <div className="flex flex-col gap-5">
            <div><h3 className="font-bold mb-1" style={{ color: v('accent-purple') }}>Вход</h3><p>Главный пароль для доступа. Бета-версия — доступ ограничен.</p></div>
            <div><h3 className="font-bold mb-1" style={{ color: v('accent-purple') }}>Курсы</h3><p>4 направления: Web, Python, Roblox, Unity. Каждый — 5 дней.</p></div>
            <div><h3 className="font-bold mb-1" style={{ color: v('accent-purple') }}>Пин-код</h3><p>5-значный код при входе в курс.</p>
              <div className="mt-2 p-3 rounded-lg text-xs" style={{ background: v('bg-tertiary'), color: v('text-primary') }}>
                Web: <b>12345</b> · Python: <b>54321</b> · Roblox: <b>13579</b> · Unity: <b>24680</b>
              </div>
            </div>
            <div><h3 className="font-bold mb-1" style={{ color: v('accent-purple') }}>Тесты</h3><p>После каждого дня — 2 вопроса, 4 варианта. На 3-й ошибке покажем ответ.</p></div>
            <div><h3 className="font-bold mb-1" style={{ color: v('accent-purple') }}>Навигация</h3>
              <ul className="list-disc ml-5 flex flex-col gap-1">
                <li><b>☰</b> — меню дней (справа вверху)</li><li><b>Лого</b> — к курсам</li><li><b>☽/☀</b> — тема</li>
              </ul>
            </div>
          </div>
        </div>
        <div className="p-5" style={{ borderTop: `1px solid ${v('border')}` }}>
          <button onClick={onClose} className="w-full py-2.5 rounded-lg font-semibold text-white" style={{ background: v('grad') }}>Закрыть</button>
        </div>
      </div>
    </div>
  );
}

// ─────────────── COURSE MENU ──────────────

function CourseList({ onSelect }: { onSelect: (c: Course) => void }) {
  return (
    <div className="min-h-screen pt-20 pb-16 relative overflow-hidden" style={{ background: v('bg-primary') }}>
      <StarField n={40} />
      <DustField n={18} />
      <div className="anim-fade relative z-10 max-w-2xl mx-auto px-5">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3" style={{ background: v('grad'), WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Выберите курс</h1>
          <p className="text-lg" style={{ color: v('text-secondary') }}>Начните свой путь в мир технологий</p>
        </div>
        <div className="flex flex-col gap-4">
          {COURSES.map(c => (
            <button key={c.id} onClick={() => onSelect(c)}
              className="group w-full rounded-xl p-5 text-left flex items-center justify-between gap-4 transition-all"
              style={{ background: v('bg-secondary'), border: `1px solid ${v('border')}` }}>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold" style={{ color: v('text-primary') }}>{c.title}</h2>
                <p className="text-sm mt-1" style={{ color: v('text-secondary') }}>{c.desc}</p>
                <div className="flex items-center gap-3 mt-3 pt-3" style={{ borderTop: `1px solid ${v('border')}` }}>
                  <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: v('bg-tertiary'), color: v('accent-pink') }}>{c.days} дней</span>
                  <span className="text-xs" style={{ color: v('text-secondary') }}>Начинающий</span>
                </div>
              </div>
              <ChevronRight size={20} style={{ color: v('accent-pink'), flexShrink: 0 }} />
            </button>
          ))}
        </div>
        <div className="mt-12 p-5 rounded-xl" style={{ background: v('bg-secondary'), border: `1px solid ${v('border')}` }}>
          <h3 className="font-bold text-sm mb-2" style={{ color: v('accent-purple') }}>Информация</h3>
          <ul className="text-sm flex flex-col gap-1.5" style={{ color: v('text-secondary') }}>
            <li>✓ Каждый курс — 5 дней обучения</li><li>✓ После каждого дня — тест</li>
            <li>✓ Прогресс отображается справа</li><li>✓ Доступ по пин-коду</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// ─────────────── DAY VIEW ──────────────

function Day({ course, day, progress, onPrev, onNext, onStartQuiz, onDaySelect, sideOpen, setSideOpen }: {
  course: Course; day: number; progress: number;
  onPrev: () => void; onNext: () => void; onStartQuiz: () => void;
  onDaySelect: (d: number) => void; sideOpen: boolean; setSideOpen: (v: boolean) => void;
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [openBody, setOpenBody] = useState(true);
  const lesson = LESSONS[course.id]?.[day];

  if (!unlocked) return <PinModal expected={course.pin} onOk={() => setUnlocked(true)} />;

  const BtnNext = () => (
    <button onClick={onNext} disabled={day === course.days}
      className="px-5 py-2.5 rounded-lg font-semibold text-white disabled:opacity-30"
      style={{ background: day === course.days ? v('bg-tertiary') : v('grad') }}>Дальше →</button>
  );
  const BtnPrev = () => (
    <button onClick={onPrev} disabled={day === 1}
      className="px-5 py-2.5 rounded-lg font-semibold disabled:opacity-30"
      style={{ color: v('accent-purple'), background: v('bg-secondary'), border: `1px solid ${v('border')}` }}>← Назад</button>
  );

  return (
    <div className="pb-12 relative" style={{ background: v('bg-primary'), minHeight: '100vh' }}>
      {sideOpen && <div className="fixed inset-0 z-30 lg:hidden" style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }} onClick={() => setSideOpen(false)} />}

      <div className="max-w-6xl mx-auto px-5 pt-20">
        <div className="flex gap-6">
          {/* MAIN */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-3 mb-5 anim-fade">
              <BtnPrev />
              <span className="text-sm font-medium" style={{ color: v('text-secondary') }}>День {day} из {course.days}</span>
              <BtnNext />
            </div>

            <div className="rounded-2xl p-6 md:p-8 anim-fade" style={{ background: v('bg-secondary'), border: `1px solid ${v('border')}` }}>
              <h1 className="text-2xl md:text-3xl font-bold mb-1" style={{ color: v('accent-purple') }}>{course.title}</h1>
              <h2 className="text-xl font-semibold mb-5" style={{ color: v('text-primary') }}>{lesson?.title ?? `День ${day}`}</h2>

              <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${v('border')}`, background: v('bg-tertiary') }}>
                <button onClick={() => setOpenBody(!openBody)}
                  className="w-full flex items-center justify-between px-5 py-3 text-sm font-semibold"
                  style={{ color: v('text-primary') }}>
                  <span>Содержание урока</span>
                  {openBody ? <ChevronUp size={18} style={{ color: v('accent-pink') }} /> : <ChevronDown size={18} style={{ color: v('accent-pink') }} />}
                </button>
                {openBody && (
                  <div className="px-5 pb-5 text-sm leading-relaxed" style={{ color: v('text-secondary'), borderTop: `1px solid ${v('border')}`, paddingTop: 16 }}>
                    {lesson?.text ?? 'Контент загружается...'}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 mt-5 anim-fade">
              <BtnPrev />
              <button onClick={onStartQuiz} className="flex-1 py-3 rounded-lg font-semibold text-white flex items-center justify-center gap-2" style={{ background: v('grad') }}>
                <Zap size={18} /> Проверочный тест
              </button>
              <BtnNext />
            </div>
          </div>

          {/* SIDEBAR — right */}
          <div className={`${sideOpen ? 'fixed right-0 top-14 bottom-0 z-40 overflow-y-auto lg:relative lg:z-auto lg:overflow-visible' : 'hidden lg:block'} lg:w-60 flex-shrink-0`}>
            <div className="lg:sticky lg:top-20 p-5 lg:p-0" style={{ background: sideOpen ? v('bg-primary') : undefined }}>
              {/* progress */}
              <div className="rounded-xl p-4 mb-4" style={{ background: v('bg-secondary'), border: `1px solid ${v('border')}` }}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold" style={{ color: v('text-primary') }}>Прогресс</span>
                  <span className="text-xl font-bold" style={{ color: v('accent-pink') }}>{progress}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: v('bg-tertiary') }}>
                  <div className="h-full rounded-full" style={{ width: `${progress}%`, background: v('grad'), transition: 'width 0.5s' }} />
                </div>
              </div>
              {/* days */}
              <div className="flex flex-col gap-1.5">
                {Array.from({ length: course.days }, (_, i) => {
                  const d = i + 1; const cur = d === day; const done = d < day;
                  return (
                    <button key={d} onClick={() => d <= day && onDaySelect(d)} disabled={d > day}
                      className="w-full px-4 py-2.5 rounded-lg text-left text-sm font-medium flex items-center justify-between"
                      style={cur
                        ? { background: v('grad'), color: '#fff' }
                        : { background: done ? v('bg-secondary') : v('bg-tertiary'), color: done ? v('accent-purple') : v('text-secondary'), border: `1px solid ${v('border')}`, opacity: d > day ? 0.5 : 1 }}>
                      <span>День {d}</span>
                      {cur && <Zap size={14} />}
                      {done && !cur && <Check size={14} />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────── QUIZ ──────────────

function Quiz({ courseId, day, onComplete, onBack }: { courseId: string; day: number; onComplete: () => void; onBack: () => void }) {
  const qs = QUIZZES[courseId]?.[day] ?? QUIZZES[courseId]?.[1] ?? [];
  const [qi, setQi] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [att, setAtt] = useState<number[]>([]);
  const [phase, setPhase] = useState<'pick' | 'wrong' | 'ok' | 'reveal'>('pick');

  const q = qs[qi];
  const attempts = att[qi] ?? 0;
  const done = !q;

  const check = useCallback(() => {
    if (sel === null || !q) return;
    const na = [...att]; na[qi] = (na[qi] ?? 0) + 1; setAtt(na);
    const now = na[qi];
    if (sel === q.a) { setPhase('ok'); return; }
    if (now >= 3) { setPhase('reveal'); return; }
    setPhase('wrong');
    setSel(null);
  }, [sel, att, qi, q]);

  const next = () => {
    if (qi < qs.length - 1) { setQi(i => i + 1); setSel(null); setPhase('pick'); }
    else onComplete();
  };

  const show = phase === 'ok' || phase === 'reveal';
  const pct = qs.length ? Math.round(((qi + 1) / qs.length) * 100) : 0;

  return (
    <div className="min-h-screen pt-20 pb-12" style={{ background: v('bg-primary') }}>
      <div className="max-w-2xl mx-auto px-5">
        {done ? (
          <div className="text-center py-20 anim-fade">
            <h2 className="text-3xl font-bold mb-3" style={{ color: v('accent-purple') }}>Викторина завершена</h2>
            <p className="mb-6" style={{ color: v('text-secondary') }}>Спасибо за прохождение</p>
            <button onClick={onComplete} className="px-8 py-3 rounded-lg font-semibold text-white" style={{ background: v('grad') }}>Продолжить</button>
          </div>
        ) : (
          <div className="anim-fade">
            <div className="mb-6">
              <h1 className="text-2xl font-bold mb-3" style={{ color: v('accent-purple') }}>Тест — День {day}</h1>
              <div className="flex justify-between text-sm mb-2" style={{ color: v('text-secondary') }}>
                <span>Вопрос {qi + 1} из {qs.length}</span><span>{pct}%</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: v('bg-secondary') }}>
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: v('grad'), transition: 'width 0.3s' }} />
              </div>
            </div>

            <div className="rounded-2xl p-6 md:p-8 mb-6" style={{ background: v('bg-secondary'), border: `1px solid ${v('border')}` }}>
              <h2 className="text-lg md:text-xl font-bold mb-6" style={{ color: v('text-primary') }}>{q.q}</h2>
              <div className="flex flex-col gap-3">
                {q.o.map((opt, i) => {
                  const isSel = sel === i;
                  const isOk = i === q.a;
                  let bg = v('bg-tertiary'); let bdr = v('border');
                  if (show) {
                    if (isOk) { bg = 'rgba(6,182,212,0.12)'; bdr = v('success'); }
                    else if (isSel) { bg = 'rgba(239,68,68,0.12)'; bdr = v('error'); }
                  } else if (isSel) { bdr = v('accent-purple'); }
                  return (
                    <button key={i} onClick={() => !show && setSel(i)} disabled={show}
                      className="w-full p-4 rounded-xl text-left flex items-center gap-4"
                      style={{ border: `2px solid ${bdr}`, background: bg, color: v('text-primary'), opacity: show && !isOk && !isSel ? 0.5 : 1 }}>
                      <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                        style={{ border: `2px solid ${isSel && !show ? v('accent-purple') : v('border')}` }}>
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="flex-1">{opt}</span>
                      {show && isOk && <Check size={18} style={{ color: v('success'), flexShrink: 0 }} />}
                    </button>
                  );
                })}
              </div>

              {phase === 'wrong' && (
                <div className="mt-5 p-3 rounded-lg text-sm font-medium" style={{ background: 'rgba(251,191,36,0.1)', color: v('warning') }}>
                  Неверно. Попробуйте ещё (попытка {attempts}/3).
                </div>
              )}
              {phase === 'ok' && (
                <div className="mt-5 p-3 rounded-lg text-sm font-medium" style={{ background: 'rgba(6,182,212,0.1)', color: v('success') }}>Правильно!</div>
              )}
              {phase === 'reveal' && (
                <div className="mt-5 p-3 rounded-lg text-sm" style={{ background: 'rgba(239,68,68,0.1)', color: v('error') }}>
                  <p className="font-medium mb-1">Попытки закончились.</p>
                  <p>Правильный ответ: <b style={{ color: v('text-primary') }}>{q.o[q.a]}</b></p>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button onClick={onBack} className="px-5 py-3 rounded-lg font-semibold"
                style={{ color: v('accent-purple'), background: v('bg-secondary'), border: `1px solid ${v('border')}` }}>← Вернуться</button>
              {show ? (
                <button onClick={next} className="flex-1 py-3 rounded-lg font-semibold text-white" style={{ background: v('grad') }}>
                  {qi === qs.length - 1 ? 'Завершить' : 'Дальше'}
                </button>
              ) : (
                <button onClick={check} disabled={sel === null} className="flex-1 py-3 rounded-lg font-semibold text-white disabled:opacity-40" style={{ background: v('grad') }}>
                  Проверить
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════ APP ═══════════════════════════════

type Screen = 'login' | 'menu' | 'course' | 'quiz';

export default function App() {
  const [screen, setScreen] = useState<Screen>('login');
  const [dark, setDark] = useState(() => { try { return JSON.parse(localStorage.getItem('nl-d') ?? 'true'); } catch { return true; } });
  const [course, setCourse] = useState<Course | null>(null);
  const [day, setDay] = useState(1);
  const [done, setDone] = useState<number[]>([]);
  const [side, setSide] = useState(false);
  const [instr, setInstr] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('dark-mode', dark);
    localStorage.setItem('nl-d', JSON.stringify(dark));
  }, [dark]);

  const goMenu = () => { setScreen('menu'); setCourse(null); setSide(false); };
  const goCourse = (c: Course) => { setCourse(c); setDay(1); setDone([]); setScreen('course'); };
  const goDay = (d: number) => { setDay(d); setScreen('course'); setSide(false); };
  const quizDone = () => {
    setDone(p => [...new Set([...p, day])]);
    if (day < (course?.days ?? 5)) { setDay(day + 1); setScreen('course'); } else goMenu();
  };
  const pct = course ? Math.round((done.length / course.days) * 100) : 0;

  return (
    <div className="min-h-screen" style={{ background: v('bg-primary'), color: v('text-primary') }}>
      {/* ── NAV ── */}
      {screen !== 'login' && (
        <nav className="fixed top-0 left-0 right-0 z-40" style={{ background: v('bg-secondary'), borderBottom: `1px solid ${v('border')}`, backdropFilter: 'blur(12px)', opacity: 0.95 }}>
          <div className="max-w-7xl mx-auto px-5 flex items-center justify-between" style={{ height: 56 }}>
            <button onClick={goMenu} className="flex items-center gap-2 opacity-50 hover:opacity-100 transition-opacity" style={{ color: v('accent-purple'), border: 'none', background: 'none' }}>
              <BookOpen size={22} /><span className="font-bold hidden sm:inline">NexusLearn</span>
            </button>
            <div className="flex items-center gap-2">
              {(screen === 'course' || screen === 'quiz') && (
                <button onClick={goMenu} className="px-3 py-1.5 text-sm font-semibold" style={{ color: v('accent-purple'), border: 'none', background: 'none' }}>К курсам</button>
              )}
              <button onClick={() => setDark(!dark)} className="p-2 rounded-lg" style={{ color: v('accent-purple'), border: 'none', background: 'none' }} title="Сменить тему">
                {dark ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <button onClick={() => setInstr(true)} className="p-2 rounded-lg" style={{ color: v('accent-purple'), border: 'none', background: 'none' }} title="Инструкция">
                <HelpCircle size={20} />
              </button>
              {screen === 'course' && (
                <button onClick={() => setSide(!side)} className="p-2 rounded-lg" style={{ color: v('accent-purple'), border: 'none', background: 'none' }}>
                  {side ? <X size={20} /> : <MenuIcon size={20} />}
                </button>
              )}
            </div>
          </div>
        </nav>
      )}

      {/* ── PAGES ── */}
      {screen === 'login' && <Login onOk={() => setScreen('menu')} />}
      {screen === 'menu' && <CourseList onSelect={goCourse} />}
      {screen === 'course' && course && (
        <Day course={course} day={day} progress={pct}
          onPrev={() => day > 1 && setDay(day - 1)} onNext={() => day < course.days && setDay(day + 1)}
          onStartQuiz={() => setScreen('quiz')} onDaySelect={goDay} sideOpen={side} setSideOpen={setSide} />
      )}
      {screen === 'quiz' && course && (
        <Quiz courseId={course.id} day={day} onComplete={quizDone} onBack={() => setScreen('course')} />
      )}
      {instr && <Instructions onClose={() => setInstr(false)} />}
    </div>
  );
}
