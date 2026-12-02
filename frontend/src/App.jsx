import { Address, beginCell, toNano } from "@ton/core";
import { useEffect, useState } from "react";
import { TonConnectButton, useTonAddress, useTonWallet, useIsConnectionRestored, useTonConnectUI } from "@tonconnect/ui-react";
import "./App.css";
const wallets = {
  USDT: "UQCJyWTilVY1vHFWpHqCBD_DnEuBEGJ4H0itRXiqBSRg9Ozd",
};
const packages = [
  { stars: 100, usd: 1.95, old: 2.39 },
  { stars: 150, usd: 2.93, old: 3.69 },
  { stars: 250, usd: 4.88, old: 6.09 },
  { stars: 350, usd: 6.83, old: 8.49 },
  { stars: 500, usd: 9.75, old: 11.99 },
  { stars: 750, usd: 14.63, old: 17.99 },
  { stars: 1000, usd: 19.50, old: 23.99 },
  { stars: 1500, usd: 29.25, old: 36.49 },
  { stars: 2500, usd: 48.75, old: 60.99 },
  { stars: 5000, usd: 97.50, old: 119 },
  { stars: 10000, usd: 195, old: 239 },
  { stars: 25000, usd: 487.50, old: 609 },
  { stars: 35000, usd: 682.50, old: 849 },
];
const premiumPlans = [
  { months: 3, usd: 15 },
  { months: 6, usd: 20 },
  { months: 12, usd: 34 },
];

const words = {
  UA: {
    title: "Каталог Stars",
    subtitle: "Обирай свій пакет Telegram Stars",
    buy: "Обрати пакет",
    continue: "Продовжити",
    payment: "Оплата USDT",
    choose: "Оплата тільки в USDT у мережі TON",
    back: "Назад",
    amount: "До оплати",
    address: "Адреса гаманця",
    copy: "Копіювати адресу",
    copied: "Скопійовано!",
    paid: "Підтвердити оплату",
    demo: "Переказ USDT у мережі TON",
    note: "Скопіюйте адресу гаманця, надішліть USDT у мережі TON, поверніться в додаток і підтвердіть оплату.",
    sending: "Надсилання...",
    success: "Заявку успішно надіслано!",
    error: "Не вдалося надіслати заявку. Спробуй ще раз.",
    tonMainnetRequired: "Для оплати потрібна основна мережа TON Mainnet.",
    tonPreparing: "Готуємо оплату USDT...",
    tonWaitingWallet: "Очікуємо підтвердження у TON-гаманці...",
    tonTransferSent: "Переказ відправлено з гаманця. Натисни «Я оплатив», щоб повідомити адміністратора.",
    tonTransferError: "Не вдалося відправити переказ USDT.",
    tonNotifySending: "Надсилаємо повідомлення адміністратору...",
    tonNotifySuccess: "Повідомлення надіслано адміністратору. Після ручної перевірки надходження USDT Stars буде видано.",
    tonNotifyError: "Не вдалося надіслати повідомлення адміністратору.",
    tonAlreadyNotified: "Повідомлення надіслано",
    tonTitle: "Оплата USDT",
    tonSubtitle: "Оплата Telegram Stars через мережу TON",
    tonConnectTitle: "Підключення гаманця",
    tonOrder: "Ваше замовлення:",
    tonNetworkLabel: "Мережа оплати:",
    tonCheckingWallet: "Перевіряємо стан гаманця...",
    tonConnected: "Гаманець підключено",
    tonWalletLabel: "Гаманець:",
    tonMainnet: "TON Mainnet",
    tonTestnet: "TON Testnet",
    tonUnknownNetwork: "Невідома мережа",
    tonWait: "Зачекай...",
    tonPayButton: "Оплатити",
    tonSending: "Надсилаємо...",
    tonPaid: "Я оплатив",
    tonWalletRequired: "Підключіть TON-гаманець для оплати USDT.",
    savings: "Економія",
    reference: "Ціна Telegram",
    referral: "Реферальна програма",
    premium: "Telegram Premium",
    premiumTitle: "Обери підписку Telegram Premium",
    premiumSubtitle: "Підписка для твого Telegram-акаунта",
    months3: "3 місяці",
    months6: "6 місяців",
    months12: "12 місяців",
    telegramRequired: "Відкрий STARS DROP через Telegram, щоб отримати твій Telegram ID.",
    reward: "Отримуй 5 ⭐ за кожного нового друга",
    loading: "Завантаження...",
    balance: "Твій баланс",
    friends: "Запрошені друзі",
    earned: "Усього зароблено",
    withdrawn: "Усього виведено",
    invite: "Твоє реферальне посилання",
    copyLink: "Скопіювати",
    shareLink: "Надіслати",
    copiedLink: "Посилання скопійовано!",
    withdrawInfo: "Мінімальне виведення — 100 ⭐",
    withdraw: "Вивести 100 ⭐",
    withdrawSuccess: "Заявку на виведення надіслано!",
    howTitle: "💡 Як це працює?",
    how1: "1. Поділіться своїм реферальним посиланням із друзями.",
    how2: "2. Друзі переходять за вашим посиланням і реєструються в STARS DROP.",
    how3: "3. За кожного нового запрошеного друга ви отримуєте 5 ⭐.",
    how4: "4. Коли назбираєте 100 ⭐, зможете подати заявку на виведення.",
    dailyCard: "Забрати 5 зірок",
    dailyTitle: "Щоденна нагорода",
    dailySubtitle: "Отримуй 5 безкоштовних ⭐ кожні 24 години",
    dailyBalance: "Твій баланс нагород",
    dailyClaim: "Забрати",
    dailyClaimed: "5 ⭐ зараховано на твій баланс!",
    dailyWait: "Наступна нагорода через",
    dailyAvailable: "Нагорода вже доступна!",
    dailyWithdrawInfo: "Виведення доступне тільки при балансі рівно 1000 ⭐",
    dailyWithdraw: "Вивести 1000 ⭐",
    dailyWithdrawSuccess: "Заявку на виведення 1000 ⭐ надіслано!",
    dailyWithdrawError: "Не вдалося подати заявку на виведення.",
    dailyLoading: "Завантаження нагороди...",
    dailyHours: "год",
    dailyMinutes: "хв",
    dailySeconds: "сек",
    profileTitle: "Мій профіль",
    profileTelegramId: "Telegram ID",
    profileUsername: "Ім’я користувача",
    profileBalance: "Баланс USDT",
    promoTitle: "Промокоди",
    promoPlaceholder: "Введіть промокод",
    promoActivate: "Активувати",
    promoLoading: "Перевірка промокоду...",
    promoSuccess: "Заявку створено! Адміністратор видасть Stars вручну.",
    promoNotificationPending: "Заявку створено, але сповіщення адміністратору не підтверджено.",
    promoError: "Не вдалося активувати промокод.",
    promoHistory: "Мої заявки",
    promoPending: "Очікує видачі",
    promoCompleted: "Stars видано",
    promoDeclined: "Відхилено",
    promoAdminTitle: "Керування промокодами",
    promoCreate: "Створити промокод",
    promoReward: "Кількість Stars",
    promoMaxActivations: "Максимум активацій",
    promoActive: "Активний",
    promoInactive: "Вимкнений",
    promoDisable: "Вимкнути",
    promoEnable: "Увімкнути",
    promoClaims: "Заявки користувачів",
    promoMarkCompleted: "Stars видано",
    promoReject: "Відхилити",
    promoNoClaims: "Заявок поки немає",
    promoCreateSuccess: "Промокод створено!",
    promoNoHistory: "Ви ще не активували промокоди.",
    balancePaymentTitle: "Баланс STARS DROP",
    balanceAvailable: "Доступно на балансі",
    balanceLoading: "Завантажуємо баланс...",
    balanceLoadError: "Не вдалося завантажити баланс.",
    balanceBuy: "Оплатити з балансу",
    balanceTopUp: "Поповнити баланс",
    balanceInsufficient: "Недостатньо USDT на балансі. Поповніть баланс, щоб продовжити.",
    balancePurchaseSuccess: "Заявку прийнято! Stars будуть надіслані адміністратором вручну.",
    balanceNotificationPending: "Оплату прийнято, але сповіщення адміністратору ще не підтверджено. Повторіть спробу — кошти вдруге не спишуться.",
    balancePurchaseError: "Не вдалося оплатити з балансу. Спробуйте ще раз.",
    depositTopUp: "Поповнити баланс",
    depositTitle: "Поповнення балансу",
    depositAmount: "Сума поповнення (USDT)",
    depositCreate: "Поповнити через Wallet",
    depositWalletRequired: "Спочатку підключіть TON Wallet",
    depositSent: "USDT відправлено. Баланс оновиться після підтвердження транзакції.",
    depositMinimum: "Мінімальна сума — 0,10 USDT",
    depositError: "Не вдалося створити реквізити поповнення",
    depositHint: "Надішліть точну суму USDT у мережі TON та обов’язково вкажіть Memo."

  },
  RU: {
    title: "Каталог Stars",
    subtitle: "Выбирай пакет Telegram Stars",
    buy: "Выбрать пакет",
    continue: "Продолжить",
    payment: "Оплата USDT",
    choose: "Оплата только в USDT в сети TON",
    back: "Назад",
    amount: "К оплате",
    address: "Адрес кошелька",
    copy: "Копировать адрес",
    copied: "Скопировано!",
    paid: "Подтвердить оплату",
    demo: "Перевод USDT в сети TON",
    note: "Скопируйте адрес кошелька, отправьте USDT в сети TON, вернитесь в приложение и подтвердите оплату.",
    sending: "Отправка...",
    success: "Заявка успешно отправлена!",
    error: "Не удалось отправить заявку. Попробуй ещё раз.",
    tonMainnetRequired: "Для оплаты нужна основная сеть TON Mainnet.",
    tonPreparing: "Готовим оплату USDT...",
    tonWaitingWallet: "Ожидаем подтверждения в TON-кошельке...",
    tonTransferSent: "Перевод отправлен из кошелька. Нажми «Я оплатил», чтобы сообщить администратору.",
    tonTransferError: "Не удалось отправить перевод USDT.",
    tonNotifySending: "Отправляем сообщение администратору...",
    tonNotifySuccess: "Сообщение отправлено администратору. После ручной проверки поступления USDT будут выданы Stars.",
    tonNotifyError: "Не удалось отправить сообщение администратору.",
    tonAlreadyNotified: "Сообщение отправлено",
    tonTitle: "Оплата USDT",
    tonSubtitle: "Оплата Telegram Stars через сеть TON",
    tonConnectTitle: "Подключение кошелька",
    tonOrder: "Ваш заказ:",
    tonNetworkLabel: "Сеть оплаты:",
    tonCheckingWallet: "Проверяем состояние кошелька...",
    tonConnected: "Кошелек подключен",
    tonWalletLabel: "Кошелек:",
    tonMainnet: "TON Mainnet",
    tonTestnet: "TON Testnet",
    tonUnknownNetwork: "Неизвестная сеть",
    tonWait: "Подождите...",
    tonPayButton: "Оплатить",
    tonSending: "Отправляем...",
    tonPaid: "Я оплатил",
    tonWalletRequired: "Подключите TON-кошелек для оплаты USDT.",
    savings: "Экономия",
    reference: "Цена Telegram",
    referral: "Реферальная программа",
    premium: "Telegram Premium",
    premiumTitle: "Выбери подписку Telegram Premium",
    premiumSubtitle: "Подписка для твоего Telegram-аккаунта",
    months3: "3 месяца",
    months6: "6 месяцев",
    months12: "12 месяцев",
    telegramRequired: "Открой STARS DROP через Telegram, чтобы получить свой Telegram ID.",
    reward: "Получай 5 ⭐ за каждого нового друга",
    loading: "Загрузка...",
    balance: "Твой баланс",
    friends: "Приглашённые друзья",
    earned: "Всего заработано",
    withdrawn: "Всего выведено",
    invite: "Твоя реферальная ссылка",
    copyLink: "Копировать",
    shareLink: "Отправить",
    copiedLink: "Ссылка скопирована!",
    withdrawInfo: "Минимальный вывод — 100 ⭐",
    withdraw: "Вывести 100 ⭐",
    withdrawSuccess: "Заявка на вывод отправлена!",
    howTitle: "💡 Как это работает?",
    how1: "1. Поделитесь своей реферальной ссылкой с друзьями.",
    how2: "2. Друзья переходят по вашей ссылке и регистрируются в STARS DROP.",
    how3: "3. За каждого нового приглашённого друга вы получаете 5 ⭐.",
    how4: "4. Когда накопите 100 ⭐, сможете подать заявку на вывод.",
    dailyCard: "Забрать 5 звёзд",
    dailyTitle: "Ежедневная награда",
    dailySubtitle: "Получай 5 бесплатных ⭐ каждые 24 часа",
    dailyBalance: "Твой баланс наград",
    dailyClaim: "Забрать",
    dailyClaimed: "5 ⭐ зачислено на твой баланс!",
    dailyWait: "Следующая награда через",
    dailyAvailable: "Награда уже доступна!",
    dailyWithdrawInfo: "Вывод доступен только при балансе ровно 1000 ⭐",
    dailyWithdraw: "Вывести 1000 ⭐",
    dailyWithdrawSuccess: "Заявка на вывод 1000 ⭐ отправлена!",
    dailyWithdrawError: "Не удалось подать заявку на вывод.",
    dailyLoading: "Загрузка награды...",
    dailyHours: "ч",
    dailyMinutes: "мин",
    dailySeconds: "сек",
    profileTitle: "Мой профиль",
    profileTelegramId: "Telegram ID",
    profileUsername: "Имя пользователя",
    profileBalance: "Баланс USDT",
    promoTitle: "Промокоды",
    promoPlaceholder: "Введите промокод",
    promoActivate: "Активировать",
    promoLoading: "Проверка промокода...",
    promoSuccess: "Заявка создана! Администратор выдаст Stars вручную.",
    promoNotificationPending: "Заявка создана, но уведомление администратору не подтверждено.",
    promoError: "Не удалось активировать промокод.",
    promoHistory: "Мои заявки",
    promoPending: "Ожидает выдачи",
    promoCompleted: "Stars выданы",
    promoDeclined: "Отклонено",
    promoAdminTitle: "Управление промокодами",
    promoCreate: "Создать промокод",
    promoReward: "Количество Stars",
    promoMaxActivations: "Максимум активаций",
    promoActive: "Активен",
    promoInactive: "Отключён",
    promoDisable: "Отключить",
    promoEnable: "Включить",
    promoClaims: "Заявки пользователей",
    promoMarkCompleted: "Stars выданы",
    promoReject: "Отклонить",
    promoNoClaims: "Заявок пока нет",
    promoCreateSuccess: "Промокод создан!",
    promoNoHistory: "Вы ещё не активировали промокоды.",
    balancePaymentTitle: "Баланс STARS DROP",
    balanceAvailable: "Доступно на балансе",
    balanceLoading: "Загружаем баланс...",
    balanceLoadError: "Не удалось загрузить баланс.",
    balanceBuy: "Оплатить с баланса",
    balanceTopUp: "Пополнить баланс",
    balanceInsufficient: "Недостаточно USDT на балансе. Пополните баланс, чтобы продолжить.",
    balancePurchaseSuccess: "Заявка принята! Stars будут отправлены администратором вручную.",
    balanceNotificationPending: "Оплата принята, но уведомление администратору ещё не подтверждено. Повторите попытку — средства повторно не спишутся.",
    balancePurchaseError: "Не удалось оплатить с баланса. Попробуйте ещё раз.",
    depositTopUp: "Пополнить баланс",
    depositTitle: "Пополнение баланса",
    depositAmount: "Сумма пополнения (USDT)",
    depositCreate: "Пополнить через Wallet",
    depositWalletRequired: "Сначала подключите TON Wallet",
    depositSent: "USDT отправлены. Баланс обновится после подтверждения транзакции.",
    depositMinimum: "Минимальная сумма — 0,10 USDT",
    depositError: "Не удалось создать реквизиты пополнения",
    depositHint: "Отправьте точную сумму USDT в сети TON и обязательно укажите Memo."
  },
  EN: {
    title: "Stars Catalog",
    subtitle: "Choose your Telegram Stars package",
    buy: "Choose package",
    continue: "Continue",
    payment: "USDT Payment",
    choose: "Payment only in USDT on TON network",
    back: "Back",
    amount: "Amount to pay",
    address: "Wallet address",
    copy: "Copy address",
    copied: "Copied!",
    paid: "Confirm payment",
    demo: "USDT transfer on TON network",
    note: "Copy the wallet address, send USDT on the TON network, return to the app, and confirm the payment.",
    sending: "Sending...",
    success: "Request sent successfully!",
    error: "Could not send request. Please try again.",
    tonMainnetRequired: "TON Mainnet is required for payment.",
    tonPreparing: "Preparing USDT payment...",
    tonWaitingWallet: "Waiting for confirmation in your TON wallet...",
    tonTransferSent: "The transfer was sent from your wallet. Tap “I have paid” to notify the administrator.",
    tonTransferError: "Could not send the USDT transfer.",
    tonNotifySending: "Sending a notification to the administrator...",
    tonNotifySuccess: "The administrator has been notified. Stars will be delivered after the USDT receipt is checked manually.",
    tonNotifyError: "Could not notify the administrator.",
    tonAlreadyNotified: "Notification sent",
    tonTitle: "USDT Payment",
    tonSubtitle: "Pay for Telegram Stars on the TON network",
    tonConnectTitle: "Connect wallet",
    tonOrder: "Your order:",
    tonNetworkLabel: "Payment network:",
    tonCheckingWallet: "Checking wallet status...",
    tonConnected: "Wallet connected",
    tonWalletLabel: "Wallet:",
    tonMainnet: "TON Mainnet",
    tonTestnet: "TON Testnet",
    tonUnknownNetwork: "Unknown network",
    tonWait: "Please wait...",
    tonPayButton: "Pay",
    tonSending: "Sending...",
    tonPaid: "I have paid",
    tonWalletRequired: "Connect a TON wallet to pay with USDT.",
    savings: "Savings",
    reference: "Telegram price",
    referral: "Referral program",
    premium: "Telegram Premium",
    premiumTitle: "Choose your Telegram Premium plan",
    premiumSubtitle: "Subscription for your Telegram account",
    months3: "3 months",
    months6: "6 months",
    months12: "12 months",
    telegramRequired: "Open STARS DROP through Telegram to receive your Telegram ID.",
    reward: "Get 5 ⭐ for every new friend",
    loading: "Loading...",
    balance: "Your balance",
    friends: "Invited friends",
    earned: "Total earned",
    withdrawn: "Total withdrawn",
    invite: "Your referral link",
    copyLink: "Copy",
    shareLink: "Share",
    copiedLink: "Link copied!",
    withdrawInfo: "Minimum withdrawal — 100 ⭐",
    withdraw: "Withdraw 100 ⭐",
    withdrawSuccess: "Withdrawal request sent!",
    howTitle: "💡 How does it work?",
    how1: "1. Share your referral link with friends.",
    how2: "2. Friends follow your link and register in STARS DROP.",
    how3: "3. You receive 5 ⭐ for every new friend you invite.",
    how4: "4. Once you collect 100 ⭐, you can submit a withdrawal request.",
    dailyCard: "Claim 5 Stars",
    dailyTitle: "Daily reward",
    dailySubtitle: "Get 5 free ⭐ every 24 hours",
    dailyBalance: "Your reward balance",
    dailyClaim: "Claim",
    dailyClaimed: "5 ⭐ added to your balance!",
    dailyWait: "Next reward available in",
    dailyAvailable: "Your reward is available!",
    dailyWithdrawInfo: "Withdrawal is available only when your balance is exactly 1000 ⭐",
    dailyWithdraw: "Withdraw 1000 ⭐",
    dailyWithdrawSuccess: "Your 1000 ⭐ withdrawal request has been sent!",
    dailyWithdrawError: "Could not submit the withdrawal request.",
    dailyLoading: "Loading reward...",
    dailyHours: "h",
    dailyMinutes: "m",
    dailySeconds: "s",
    profileTitle: "My profile",
    profileTelegramId: "Telegram ID",
    profileUsername: "Username",
    profileBalance: "USDT balance",
    promoTitle: "Promo codes",
    promoPlaceholder: "Enter promo code",
    promoActivate: "Activate",
    promoLoading: "Checking promo code...",
    promoSuccess: "Request created! The administrator will send Stars manually.",
    promoNotificationPending: "Request created, but the admin notification is not confirmed.",
    promoError: "Could not activate the promo code.",
    promoHistory: "My requests",
    promoPending: "Awaiting delivery",
    promoCompleted: "Stars delivered",
    promoDeclined: "Declined",
    promoAdminTitle: "Promo code management",
    promoCreate: "Create promo code",
    promoReward: "Stars amount",
    promoMaxActivations: "Maximum activations",
    promoActive: "Active",
    promoInactive: "Disabled",
    promoDisable: "Disable",
    promoEnable: "Enable",
    promoClaims: "User requests",
    promoMarkCompleted: "Stars delivered",
    promoReject: "Decline",
    promoNoClaims: "No requests yet",
    promoCreateSuccess: "Promo code created!",
    promoNoHistory: "You haven't activated any promo codes yet.",
    balancePaymentTitle: "STARS DROP balance",
    balanceAvailable: "Available balance",
    balanceLoading: "Loading balance...",
    balanceLoadError: "Could not load the balance.",
    balanceBuy: "Pay with balance",
    balanceTopUp: "Top up balance",
    balanceInsufficient: "Insufficient USDT balance. Top up your balance to continue.",
    balancePurchaseSuccess: "Order accepted! Stars will be delivered manually by the administrator.",
    balanceNotificationPending: "Payment accepted, but the admin notification is not confirmed yet. Retry — your balance will not be charged again.",
    balancePurchaseError: "Could not pay with the balance. Please try again.",
    depositTopUp: "Top up balance",
    depositTitle: "Balance top-up",
    depositAmount: "Top-up amount (USDT)",
    depositCreate: "Top up via Wallet",
    depositWalletRequired: "Connect your TON Wallet first",
    depositSent: "USDT sent. Your balance will update after the transaction is confirmed.",
    depositMinimum: "Minimum amount — 0.10 USDT",
    depositError: "Could not create deposit details",
    depositHint: "Send the exact USDT amount on the TON network and include the Memo."
  },
};
export default function App() {
  const tonAddress = useTonAddress();
  const tonWallet = useTonWallet();
  const tonConnectionRestored = useIsConnectionRestored();
  const [tonConnectUI] = useTonConnectUI();
  const [tonTestPayment, setTonTestPayment] = useState(null);
  const [tonTestLoading, setTonTestLoading] = useState(false);
  const [tonTestStatus, setTonTestStatus] = useState("");
  const [tonTestNotified, setTonTestNotified] = useState(false);
  const [language, setLanguage] = useState("UA");
  const [screen, setScreen] = useState("catalog");
  const [selected, setSelected] = useState(null);
  const [selectedPremium, setSelectedPremium] = useState(null);
  const [method, setMethod] = useState(null);
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [referralData, setReferralData] = useState(null);
  const [referralLoading, setReferralLoading] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [withdrawLoading, setWithdrawLoading] = useState(false);
  const [dailyData, setDailyData] = useState(null);
  const [dailyLoading, setDailyLoading] = useState(false);
  const [dailyClaimLoading, setDailyClaimLoading] = useState(false);
  const [dailyWithdrawLoading, setDailyWithdrawLoading] = useState(false);
  const [dailyNow, setDailyNow] = useState(Date.now());
  const [profileData, setProfileData] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [promoCode, setPromoCode] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoMessage, setPromoMessage] = useState("");
  const [promoData, setPromoData] = useState(null);
  const [promoAdminLoading, setPromoAdminLoading] = useState(false);
  const [promoAdminData, setPromoAdminData] = useState(null);
  const [promoCreateCode, setPromoCreateCode] = useState("");
  const [promoCreateReward, setPromoCreateReward] = useState("50");
  const [promoCreateMax, setPromoCreateMax] = useState("4");

  const [depositAmount, setDepositAmount] = useState("0.10");
  const [depositLoading, setDepositLoading] = useState(false);
  const [depositData, setDepositData] = useState(null);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [balanceLoadError, setBalanceLoadError] = useState("");
  const [balancePurchaseLoading, setBalancePurchaseLoading] = useState(false);
  const [balancePurchaseMessage, setBalancePurchaseMessage] = useState("");
  const [balanceInsufficient, setBalanceInsufficient] = useState(false);
  const [balancePurchaseCompleted, setBalancePurchaseCompleted] = useState(false);
  const [balancePurchaseRequestId, setBalancePurchaseRequestId] = useState(null);
  const [balancePurchaseRequestStars, setBalancePurchaseRequestStars] = useState(null);


  useEffect(() => {
    const timer = setInterval(() => setDailyNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const t = words[language];
  const wallet = wallets.USDT;
  const dailyRemaining = dailyData?.next_claim_at
    ? Math.max(0, new Date(dailyData.next_claim_at).getTime() - dailyNow)
    : 0;
  const dailyCountdown = [
    Math.floor(dailyRemaining / 3600000),
    Math.floor((dailyRemaining % 3600000) / 60000),
    Math.floor((dailyRemaining % 60000) / 1000)
  ].map((value) => String(value).padStart(2, "0")).join(":");
  const dailyCanClaim = Boolean(dailyData?.can_claim) || (
    dailyData?.next_claim_at &&
    dailyRemaining <= 0
  );
  const money = (value) => Number(value).toFixed(2);
  async function copyWallet() {
    try {
      await navigator.clipboard.writeText(wallet);
      setCopied(true);
    } catch {
      alert(wallet);

    }

  }

  function openXrocketPayment(paymentUrl) {
    if (!paymentUrl) {
      throw new Error("Payment link missing");
    }

    const webApp = window.Telegram?.WebApp;

    if (paymentUrl.includes("t.me/") && webApp?.openTelegramLink) {
      webApp.openTelegramLink(paymentUrl);
    } else if (webApp?.openLink) {
      webApp.openLink(paymentUrl);
    } else {
      window.open(paymentUrl, "_blank");
    }
  }

  async function startTonTestPayment() {
    if (tonTestLoading || !selected || !tonAddress || !tonWallet) return;

    if (tonWallet.account?.chain !== "-239") {
      alert(t.tonMainnetRequired);
      return;
    }

    const initData = window.Telegram?.WebApp?.initData;
    if (!initData) {
      alert(t.telegramRequired);
      return;
    }

    setTonTestLoading(true);
    setTonTestNotified(false);
    setTonTestPayment(null);
    setTonTestStatus(t.tonPreparing);

    try {
      const response = await fetch("/api/ton-test/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData,
          stars: selected.stars,
          walletAddress: tonAddress
        })
      });

      const payment = await response.json();
      console.info("[WALLET DEBUG] Create response:", { status: response.status, success: payment.success, hasQueryId: Boolean(payment.queryId), hasSenderJettonWallet: Boolean(payment.senderJettonWallet), hasReceiverAddress: Boolean(payment.receiverAddress) });
      if (!response.ok || !payment.success) {
        throw new Error(payment.error || `HTTP ${response.status}: ${t.tonTransferError}`);
      }

      const payload = beginCell()
        .storeUint(0xf8a7ea5, 32)
        .storeUint(BigInt(payment.queryId), 64)
        .storeCoins(BigInt(Math.round(Number(payment.amountUsdt) * 1000000)))
        .storeAddress(Address.parse(payment.receiverAddress))
        .storeAddress(Address.parse(tonAddress))
        .storeBit(0)
        .storeCoins(1n)
        .storeBit(0)
        .end()
        .toBoc()
        .toString("base64");

      setTonTestStatus(t.tonWaitingWallet);

      console.info("[WALLET DEBUG] Starting sendTransaction");
      await tonConnectUI.sendTransaction({
        validUntil: Math.floor(Date.now() / 1000) + 300,
        messages: [{
          address: payment.senderJettonWallet,
          amount: toNano("0.1").toString(),
          payload
        }]
      });

      console.info("[WALLET DEBUG] sendTransaction completed");
      setTonTestPayment(payment);
      setTonTestStatus(t.tonTransferSent);
    } catch (error) {
      console.error("[WALLET DEBUG] USDT transfer error:", { name: error?.name, message: error?.message, stack: error?.stack });
      setTonTestStatus("");
      alert(error?.message || t.tonTransferError);
    } finally {
      setTonTestLoading(false);
    }
  }

  async function notifyTonPayment() {
    if (tonTestNotified || !tonTestPayment || tonTestLoading || !selected || !tonAddress) return;

    const initData = window.Telegram?.WebApp?.initData;
    if (!initData) {
      alert(t.telegramRequired);
      return;
    }

    setTonTestLoading(true);
    setTonTestStatus(t.tonNotifySending);

    try {
      const response = await fetch("/api/ton-test/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData,
          stars: selected.stars,
          walletAddress: tonAddress
        })
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(t.tonNotifyError);
      }

      setTonTestNotified(true);
      setTonTestStatus(t.tonNotifySuccess);
    } catch (error) {
      console.error("TON payment notification error:", error);
      setTonTestStatus(t.tonNotifyError);
    } finally {
      setTonTestLoading(false);
    }
  }

  async function sendOrder() {
    if (sending || !selected) return;

    const initData = window.Telegram?.WebApp?.initData;

    if (!initData) {
      alert(t.telegramRequired);
      return;
    }

    setSending(true);

    try {
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "stars",
          stars: selected.stars,
          initData
        })
      });

      const result = await response.json();

      if (!response.ok || !result.paymentUrl) {
        throw new Error(result.error || "Could not create payment");
      }

      openXrocketPayment(result.paymentUrl);
    } catch (error) {
      console.error("Stars order error:", error);
      alert(t.error);
    } finally {
      setSending(false);
    }
  }

  async function sendPremiumOrder() {
    if (sending || !selectedPremium) return;

    const initData = window.Telegram?.WebApp?.initData;

    if (!initData) {
      alert(t.telegramRequired);
      return;
    }

    setSending(true);

    try {
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "premium",
          months: selectedPremium.months,
          initData
        })
      });

      const result = await response.json();

      if (!response.ok || !result.paymentUrl) {
        throw new Error(result.error || "Could not create payment");
      }

      openXrocketPayment(result.paymentUrl);
    } catch (error) {
      console.error("Premium order error:", error);
      alert(t.error);
    } finally {
      setSending(false);
    }
  }

  async function loadPromoData() {
    try {
      const response = await fetch("/api/promo/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: window.Telegram?.WebApp?.initData || ""
        })
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Promo status failed");

      setPromoData(result);

      if (result.isAdmin) {
        await loadPromoAdminData();
      } else {
        setPromoAdminData(null);
      }
    } catch (error) {
      console.error("Promo status error:", error);
      setPromoData(null);
    }
  }

  async function loadPromoAdminData() {
    setPromoAdminLoading(true);
    try {
      const response = await fetch("/api/promo/admin/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: window.Telegram?.WebApp?.initData || ""
        })
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Promo admin list failed");

      setPromoAdminData(result);
    } catch (error) {
      console.error("Promo admin list error:", error);
      setPromoAdminData(null);
    } finally {
      setPromoAdminLoading(false);
    }
  }

  async function redeemPromoCode() {
    const code = promoCode.trim().toUpperCase();
    if (!code || promoLoading) return;

    setPromoLoading(true);
    setPromoMessage("");

    try {
      const response = await fetch("/api/promo/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: window.Telegram?.WebApp?.initData || "",
          code
        })
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Promo activation failed");

      setPromoCode("");
      setPromoMessage(
        result.notificationPending
          ? t.promoNotificationPending
          : t.promoSuccess
      );
      await loadPromoData();
    } catch (error) {
      console.error("Promo redeem error:", error);
      setPromoMessage(t.promoError);
    } finally {
      setPromoLoading(false);
    }
  }

  async function createPromoCode() {
    if (promoAdminLoading) return;

    const code = promoCreateCode.trim().toUpperCase();
    const rewardStars = Number(promoCreateReward);
    const maxActivations = Number(promoCreateMax);

    if (!code || !Number.isInteger(rewardStars) || !Number.isInteger(maxActivations)) {
      alert(t.promoError);
      return;
    }

    setPromoAdminLoading(true);
    try {
      const response = await fetch("/api/promo/admin/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: window.Telegram?.WebApp?.initData || "",
          code,
          rewardStars,
          maxActivations
        })
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Promo creation failed");

      setPromoCreateCode("");
      alert(t.promoCreateSuccess);
      await loadPromoAdminData();
    } catch (error) {
      console.error("Promo create error:", error);
      alert(t.promoError);
    } finally {
      setPromoAdminLoading(false);
    }
  }

  async function togglePromoCode(id, isActive) {
    try {
      const response = await fetch("/api/promo/admin/code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: window.Telegram?.WebApp?.initData || "",
          id,
          isActive
        })
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Promo update failed");

      await loadPromoAdminData();
    } catch (error) {
      console.error("Promo update error:", error);
      alert(t.promoError);
    }
  }

  async function updatePromoClaim(id, status) {
    try {
      const response = await fetch("/api/promo/admin/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: window.Telegram?.WebApp?.initData || "",
          id,
          status
        })
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Promo claim update failed");

      await loadPromoAdminData();
    } catch (error) {
      console.error("Promo claim update error:", error);
      alert(t.promoError);
    }
  }

  async function loadProfile() {
    setScreen("profile");
    setProfileLoading(true);

    try {
      const response = await fetch("/api/usdt-balance/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: window.Telegram?.WebApp?.initData || ""
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Profile request failed");
      }

      setProfileData(result);
      await loadPromoData();
    } catch (error) {
      console.error("USDT profile error:", error);
      setProfileData(null);
      alert(t.error);
    } finally {
      setProfileLoading(false);
    }
  }

  async function refreshUsdtBalance() {
    setBalanceLoading(true);
    setBalanceLoadError("");
    try {
      const response = await fetch("/api/usdt-balance/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: window.Telegram?.WebApp?.initData || ""
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Balance request failed");
      setProfileData(result);
      return true;
    } catch (error) {
      console.error("USDT balance refresh error:", error);
      setBalanceLoadError(t.balanceLoadError);
      return false;
    } finally {
      setBalanceLoading(false);
    }
  }

  async function buyWithUsdtBalance() {
    if (balancePurchaseLoading || balancePurchaseCompleted || !selected) return;

    const initData = window.Telegram?.WebApp?.initData;
    if (!initData) {
      alert(t.telegramRequired);
      return;
    }

    let requestId = balancePurchaseRequestId;
    if (!requestId || balancePurchaseRequestStars !== selected.stars) {
      if (!window.crypto?.randomUUID) {
        setBalancePurchaseMessage(t.balancePurchaseError);
        return;
      }
      requestId = window.crypto.randomUUID();
      setBalancePurchaseRequestId(requestId);
      setBalancePurchaseRequestStars(selected.stars);
    }

    setBalancePurchaseLoading(true);
    setBalancePurchaseMessage("");
    setBalanceInsufficient(false);

    try {
      const response = await fetch("/api/usdt-balance/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData, stars: selected.stars, requestId })
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        if (response.status === 409) {
          setBalanceInsufficient(true);
          setBalancePurchaseMessage(t.balanceInsufficient);
          return;
        }
        throw new Error(result.error || "Balance purchase failed");
      }

      setProfileData((current) => ({
        ...(current || {}),
        balance: result.balance
      }));

      if (result.notification_pending) {
        setBalancePurchaseCompleted(false);
        setBalancePurchaseMessage(t.balanceNotificationPending);
      } else {
        setBalancePurchaseCompleted(true);
        setBalancePurchaseMessage(t.balancePurchaseSuccess);
        setBalancePurchaseRequestId(null);
        setBalancePurchaseRequestStars(null);
      }
    } catch (error) {
      console.error("USDT balance purchase error:", error);
      setBalancePurchaseMessage(t.balancePurchaseError);
    } finally {
      setBalancePurchaseLoading(false);
    }
  }

    async function createDeposit() {
    if (depositLoading) return;

    if (!tonAddress || !tonWallet) {
      alert(t.depositWalletRequired);
      return;
    }

    if (tonWallet.account?.chain !== "-239") {
      alert(t.tonMainnetRequired);
      return;
    }

    const initData = window.Telegram?.WebApp?.initData;
    if (!initData) {
      alert(t.telegramRequired);
      return;
    }

    const amountText = String(depositAmount).trim();

    if (!/^\d+(?:\.\d{1,6})?$/.test(amountText) || Number(amountText) < 0.10) {
      alert(t.depositMinimum);
      return;
    }

    setDepositLoading(true);
    setDepositData(null);

    try {
      const response = await fetch("/api/usdt-balance/deposit/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData,
          amount: amountText,
          walletAddress: tonAddress
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Deposit creation failed");
      }

      if (!result.sender_jetton_wallet || !result.receiver_address || !result.memo) {
        throw new Error("Incomplete deposit transaction data");
      }

      const commentCell = beginCell()
        .storeUint(0, 32)
        .storeStringTail(result.memo)
        .endCell();

      const payload = beginCell()
        .storeUint(0xf8a7ea5, 32)
        .storeUint(BigInt(Date.now()), 64)
        .storeCoins(BigInt(Math.round(Number(result.amount) * 1000000)))
        .storeAddress(Address.parse(result.receiver_address))
        .storeAddress(Address.parse(tonAddress))
        .storeBit(0)
        .storeCoins(1n)
        .storeBit(1)
        .storeRef(commentCell)
        .endCell()
        .toBoc()
        .toString("base64");

      await tonConnectUI.sendTransaction({
        validUntil: Math.floor(Date.now() / 1000) + 300,
        messages: [{
          address: result.sender_jetton_wallet,
          amount: toNano("0.1").toString(),
          payload
        }]
      });

      setDepositData(result);
      alert(t.depositSent);
    } catch (error) {
      console.error("USDT deposit transaction error:", error);
      alert(error instanceof Error && error.message ? error.message : t.depositError);
    } finally {
      setDepositLoading(false);
    }
  }



  async function loadReferral() {
    setScreen("referral");
    setReferralLoading(true);
    try {
      const response = await fetch("/api/referral", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: window.Telegram?.WebApp?.initData || ""
        })
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Referral request failed");
      }
      setReferralData(result);
      setLinkCopied(false);
    } catch (error) {
      console.error("Referral error:", error);
      setReferralData(null);
      alert(t.error);
    } finally {
      setReferralLoading(false);
    }
  }

  async function copyReferralLink() {
    if (!referralData?.referralLink) return;
    try {
      await navigator.clipboard.writeText(referralData.referralLink);
      setLinkCopied(true);
    } catch {
      alert(referralData.referralLink);
    }
  }


  function shareReferralLink() {
    if (!referralData?.referralLink) return;

    const message = language === "UA"
      ? "⭐ STARS DROP\nОтримуй Telegram Stars швидко та вигідно!\n🎁 Запрошуй друзів і отримуй 5 ⭐ за кожного."
      : language === "RU"
      ? "⭐ STARS DROP\nПолучай Telegram Stars быстро и выгодно!\n🎁 Приглашай друзей и получай 5 ⭐ за каждого."
      : "⭐ STARS DROP\nGet Telegram Stars quickly and at a great price!\n🎁 Invite friends and get 5 ⭐ for each one.";

    const shareUrl = "https://t.me/share/url?url=" +
      encodeURIComponent(referralData.referralLink) +
      "&text=" + encodeURIComponent(message);

    if (window.Telegram?.WebApp?.openTelegramLink) {
      window.Telegram.WebApp.openTelegramLink(shareUrl);
    } else {
      window.open(shareUrl, "_blank");
    }
  }


  async function withdrawReferral() {
    if (withdrawLoading) return;
    if (Number(referralData?.balance || 0) < 100) return;
    setWithdrawLoading(true);
    try {
      const response = await fetch("/api/referral/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: window.Telegram?.WebApp?.initData || ""
        })
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Withdrawal failed");
      }
      alert(t.withdrawSuccess);
      await loadReferral();
    } catch (error) {
      console.error("Withdrawal error:", error);
      alert(t.error);
    } finally {
      setWithdrawLoading(false);
    }
  }
  async function loadDailyStars() {
    setScreen("daily-stars");
    setDailyLoading(true);
    try {
      const response = await fetch("/api/daily-stars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: window.Telegram?.WebApp?.initData || ""
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Daily reward request failed");
      setDailyData(result);
    } catch (error) {
      console.error("Daily stars status error:", error);
      setDailyData(null);
      alert(t.error);
    } finally {
      setDailyLoading(false);
    }
  }

  async function claimDailyStars() {
    if (dailyClaimLoading || !dailyCanClaim) return;
    setDailyClaimLoading(true);
    try {
      const response = await fetch("/api/daily-stars/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: window.Telegram?.WebApp?.initData || ""
        })
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        await loadDailyStars();
        throw new Error(result.error || "Daily claim failed");
      }
      setDailyData(result);
      alert(t.dailyClaimed);
    } catch (error) {
      console.error("Daily stars claim error:", error);
      if (error.message !== "cooldown") alert(t.error);
    } finally {
      setDailyClaimLoading(false);
    }
  }

  async function withdrawDailyStars() {
    if (dailyWithdrawLoading || Number(dailyData?.balance) !== 1000) return;
    setDailyWithdrawLoading(true);
    try {
      const response = await fetch("/api/daily-stars/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: window.Telegram?.WebApp?.initData || ""
        })
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Daily withdrawal failed");
      }
      setDailyData((previous) => ({
        ...previous,
        balance: 0,
        can_claim: false
      }));
      alert(t.dailyWithdrawSuccess);
      await loadDailyStars();
    } catch (error) {
      console.error("Daily stars withdrawal error:", error);
      alert(t.dailyWithdrawError);
    } finally {
      setDailyWithdrawLoading(false);
    }
  }

  function goBack() {
    setCopied(false);
    if (method) {
      setMethod(null);
    } else if (screen === "payment") {
      setScreen("order");
    } else if (screen === "order") {
      setScreen("stars");
    } else {
      setScreen("catalog");
    }
  }
  return (
    <div className={`app ${
      screen === "usdt-deposit" ? "usdt-deposit-mode" :
      screen === "profile" ? "profile-mode" :
      screen === "referral" ? "referral-mode" :
      screen === "daily-stars" ? "daily-stars-mode" :
      screen === "catalog" || screen === "stars" ? "catalog-mode" :
      screen === "order" || screen === "premium" ? "order-mode" :
      screen === "payment" || screen === "premium-payment" ? "payment-mode" : ""
    }`}>
      <header className="topbar">
        <div className="brand"><span className="brand-star">⭐</span> STARS DROP</div>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          <option value="UA">UA</option>
          <option value="RU">RU</option>
          <option value="EN">EN</option>
        </select>
      </header>
      {screen === "catalog" && (
        <>
          <section className="hero home-hero">
            <h1><span className="home-hero-star">⭐</span> STARS DROP</h1>
            <p>{t.subtitle}</p>
          </section>
          <div className="home-menu-grid">
            <button className="home-menu-card stars-menu-card" onClick={() => setScreen("stars")}>
              <span className="home-menu-icon">⭐</span>
              <strong>Telegram Stars</strong>
              <small>{t.subtitle}</small>
            </button>
            <button className="home-menu-card premium-menu-card" onClick={() => setScreen("premium")}>
              <span className="home-menu-icon">💎</span>
              <strong>{t.premium}</strong>
              <small>{t.premiumSubtitle}</small>
            </button>
            <button className="home-menu-card referral-menu-card" onClick={loadReferral}>
              <span className="home-menu-icon">🎁</span>
              <strong>{t.referral}</strong>
              <small>{t.reward}</small>
            </button>
            <button className="home-menu-card daily-stars-menu-card" onClick={loadDailyStars}>
              <span className="home-menu-icon">⭐</span>
              <strong>{t.dailyCard}</strong>
              <small>{t.dailySubtitle}</small>
            </button>
            <button className="home-menu-card profile-menu-card" onClick={loadProfile}>
              <span className="home-menu-icon">👤</span>
              <strong>{t.profileTitle}</strong>
              <small>{t.profileBalance}</small>
            </button>
          </div>
        </>
      )}

      {screen === "ton-test" && (
        <section className="content-screen ton-test-screen">
          <button className="back-button" onClick={() => setScreen("catalog")}>
            ← {t.back}
          </button>

          <div className="ton-test-header">
            <span className="home-menu-icon">💎</span>
            <h1>{t.tonTitle}</h1>
            <p>{t.tonSubtitle}</p>
          </div>

          <div className="ton-connect-panel">
            <h2>{t.tonConnectTitle}</h2>

            {selected && (
              <div className="ton-wallet-connected">
                <p>{t.tonOrder} {selected.stars.toLocaleString("en-US")} Stars</p>
                <strong>{money(selected.usd)} USDT</strong>
                <p>{t.tonNetworkLabel} TON</p>
              </div>
            )}

            {!tonConnectionRestored ? (
              <p>{t.tonCheckingWallet}</p>
            ) : (
              <>
                {tonAddress ? (
                  <div className="ton-wallet-connected">
                    <p>{t.tonConnected}</p>
                    {selected && !tonTestPayment && (
                      <button
                        className="ton-test-action-button"
                        onClick={startTonTestPayment}
                        disabled={tonTestLoading || tonWallet?.account?.chain !== "-239"}
                      >
                        {tonTestLoading ? t.tonWait : `${t.tonPayButton} ${money(selected.usd)} USDT`}
                      </button>
                    )}
                    {tonTestPayment && (
                      <button
                        className="ton-test-action-button"
                        onClick={notifyTonPayment}
                        disabled={tonTestLoading || tonTestNotified}
                      >
                        {tonTestNotified ? t.tonAlreadyNotified : tonTestLoading ? t.tonNotifySending : t.tonPaid}
                      </button>
                    )}
                    {tonTestStatus && (
                      <p className="ton-test-status">{tonTestStatus}</p>
                    )}
                  </div>
                ) : (
                  <>
                    <TonConnectButton />
                    <p>{t.tonWalletRequired}</p>
                  </>
                )}
              </>
            )}
          </div>
        </section>
      )}

      {screen === "stars" && (
        <section className="stars-catalog-screen">
          <button className="back-button" onClick={() => setScreen("catalog")}>
            ← {t.back}
          </button>
          <section className="hero">
            <h1>{t.title}</h1>
            <p>{t.subtitle}</p>
          </section>
          <div className="package-list">
            {packages.map((item) => (
              <div className="package-card" key={item.stars}>
                <div className="package-top">
                  <div>
                    <h2>
                      <span className="star-animate">⭐</span>{" "}
                      {item.stars.toLocaleString("en-US")}
                    </h2>
                    <p>Telegram Stars</p>
                  </div>
                  <div className="price-block">
                    <strong>${money(item.usd)}</strong>
                  </div>
                </div>
                <div className="package-info">
                  <span>
                    {t.reference}: ${money(item.old)}
                  </span>
                  <span className="saving">
                    -{Math.round(
                      (1 - item.usd / item.old) * 100
                    )}%
                  </span>
                </div>
                <button
                  className="primary-button"
                  onClick={() => {
                    setSelected(item);
                    setScreen("order");
                    setMethod(null);
                    setCopied(false);
                  }}
                >
                  {t.buy}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
      {screen === "order" && selected && (
        <section className="content-screen">
          <button className="back-button" onClick={goBack}>
            ← {t.back}
          </button>
          <h1 className="order-title">
            <span className="order-title-star">⭐</span>
            {selected.stars.toLocaleString("en-US")} Stars
          </h1>
          <p className="muted">STARS DROP</p>
          <div className="details-card">
            <div className="detail-row">
              <span>{t.amount}</span>
              <strong>${money(selected.usd)} USDT</strong>
            </div>
            <div className="detail-row">
              <span>{t.reference}</span>
              <strong>${money(selected.old)}</strong>

            </div>

            <div className="detail-row">

              <span>{t.savings}</span>

              <strong className="saving">

                {Math.round(

                  (1 - selected.usd / selected.old) * 100

                )}%

              </strong>

            </div>

          </div>

          <button

            className="primary-button large continue-button"

            onClick={() => {

              setMethod(null);

              setBalancePurchaseMessage("");
              setBalanceInsufficient(false);
              setBalancePurchaseCompleted(false);
              setScreen("payment");
              refreshUsdtBalance();

            }}

          >

            {t.continue}

          </button>

        </section>
        )}
      {screen === "payment" && (
        <section className="content-screen">
          <button className="back-button" onClick={goBack}>
            ← {t.back}
          </button>
          <h1>{t.payment}</h1>
          <div className="details-card payment-details">
            <h2>🚀 X Rocket</h2>
            <div className="amount-label">{t.amount}</div>
            <div className="amount-value">
              {money(selected.usd)} USDT
            </div>
            <button
              className="primary-button large"
              onClick={sendOrder}
              disabled={sending}
            >
              {sending ? "Зачекайте..." : "Оплатити через X Rocket"}
            </button>
          </div>
          <div className="details-card payment-details">
            <h2>💰 {t.balancePaymentTitle}</h2>
            <div className="amount-label">{t.balanceAvailable}</div>
            {balanceLoading ? (
              <p className="muted">{t.balanceLoading}</p>
            ) : profileData ? (
              <div className="amount-value">
                {money(profileData.balance || 0)} USDT
              </div>
            ) : (
              <p className="muted">{balanceLoadError || t.balanceLoadError}</p>
            )}

            <div className="amount-label">{t.amount}</div>
            <div className="amount-value">{money(selected.usd)} USDT</div>

            {balancePurchaseMessage && (
              <p className="muted">{balancePurchaseMessage}</p>
            )}

            {balanceInsufficient && (
              <button
                className="secondary-button large"
                onClick={() => {
                  setDepositData(null);
                  setDepositAmount("0.10");
                  setScreen("usdt-deposit");
                }}
              >
                {t.balanceTopUp}
              </button>
            )}

            {!profileData && !balanceLoading && (
              <button
                className="secondary-button large"
                onClick={refreshUsdtBalance}
              >
                {language === "EN" ? "Refresh balance" : language === "RU" ? "Обновить баланс" : "Оновити баланс"}
              </button>
            )}

            <button
              className="primary-button large"
              onClick={buyWithUsdtBalance}
              disabled={balancePurchaseLoading || balanceLoading || !profileData || balancePurchaseCompleted}
            >
              {balancePurchaseLoading ? t.loading : t.balanceBuy}
            </button>
          </div>
</section>
      )}
    {screen === "premium" && (
      <section className="content-screen premium-screen">
        <button className="back-button" onClick={() => setScreen("catalog")}>
          ← {t.back}
        </button>
        <h1>💎 {t.premiumTitle}</h1>
        <p className="premium-subtitle">{t.premiumSubtitle}</p>
        <div className="premium-plans">
          {premiumPlans.map((plan) => (
            <button
              className="premium-plan-button"
              key={plan.months}
              onClick={() => {
                setSelectedPremium(plan);
                setCopied(false);
                setScreen("premium-payment");
              }}
            >
              <strong>
                {plan.months === 3 ? t.months3 : plan.months === 6 ? t.months6 : t.months12}
              </strong>
              <span>${money(plan.usd)} USDT</span>
            </button>
          ))}
        </div>
      </section>
    )}

    {screen === "premium-payment" && selectedPremium && (
      <section className="content-screen">
        <button className="back-button" onClick={() => setScreen("premium")}>
          ← {t.back}
        </button>
        <h1>{t.payment}</h1>
        <div className="details-card payment-details">
          <h2>💎 Telegram Premium</h2>
          <div className="amount-label">
            {selectedPremium.months === 3 ? t.months3 : selectedPremium.months === 6 ? t.months6 : t.months12}
          </div>
          <div className="amount-value">
            {money(selectedPremium.usd)} USDT
          </div>
          <div className="network-notice">
            <span>✓</span> USDT — TRON (TRC20)
          </div>
          <button
            className="primary-button large"
            onClick={sendPremiumOrder}
            disabled={sending}
          >
            {sending ? t.sending : "Перейти до оплати"}
          </button>
        </div>
      </section>
    )}
    {screen === "daily-stars" && (
      <section className="content-screen daily-stars-screen">
        <button className="back-button" onClick={() => setScreen("catalog")}>
          ← {t.back}
        </button>
        <section className="hero daily-stars-hero">
          <h1><span className="daily-stars-hero-star">⭐</span> {t.dailyTitle}</h1>
          <p>{t.dailySubtitle}</p>
        </section>

        {dailyLoading ? (
          <div className="details-card">
            <p>{t.dailyLoading}</p>
          </div>
        ) : dailyData ? (
          <>
            <div className="details-card daily-stars-balance-card">
              <div className="address-label">{t.dailyBalance}</div>
              <div className="daily-stars-balance">
                {dailyData.balance || 0} <span>⭐</span>
              </div>
            </div>

            <div className="details-card daily-stars-claim-card">
              <div className="daily-stars-big-icon">⭐</div>
              <h2>+5 Stars</h2>
              <p>{dailyCanClaim ? t.dailyAvailable : t.dailyWait}</p>
              {!dailyCanClaim && (
                <div className="daily-stars-countdown">{dailyCountdown}</div>
              )}
              <button
                className="primary-button large daily-stars-claim-button"
                onClick={claimDailyStars}
                disabled={!dailyCanClaim || dailyClaimLoading}
              >
                {dailyClaimLoading ? t.loading : t.dailyClaim}
              </button>
            </div>

            <div className="details-card daily-stars-withdraw-card">
              <p>{t.dailyWithdrawInfo}</p>
              <button
                className="primary-button large daily-stars-withdraw-button"
                onClick={withdrawDailyStars}
                disabled={dailyWithdrawLoading || Number(dailyData.balance) !== 1000}
              >
                {dailyWithdrawLoading ? t.loading : t.dailyWithdraw}
              </button>
            </div>
          </>
        ) : (
          <div className="details-card">
            <p>{t.error}</p>
            <button className="primary-button" onClick={loadDailyStars}>
              {language === "RU" ? "Попробовать снова" : language === "EN" ? "Try again" : "Спробувати ще раз"}
            </button>
          </div>
        )}
      </section>
    )}

    {screen === "profile" && (
      <section className="content-screen profile-screen">
        <button className="back-button" onClick={() => setScreen("catalog")}>
          ← {t.back}
        </button>

        <section className="hero profile-hero">
          <h1>👤 {t.profileTitle}</h1>
        </section>

        {profileLoading ? (
          <div className="details-card">
            <p>{t.loading}</p>
          </div>
        ) : profileData ? (
          <div className="profile-cards-background">
          <div className="profile-promo-card">
            <h2>🎁 {t.promoTitle}</h2>

            <div className="profile-promo-entry">
              <input
                type="text"
                className="profile-promo-input"
                placeholder={t.promoPlaceholder}
                value={promoCode}
                onChange={(event) => setPromoCode(event.target.value.toUpperCase())}
                maxLength={32}
                autoComplete="off"
              />
              <button
                type="button"
                className="profile-promo-button"
                onClick={redeemPromoCode}
                disabled={promoLoading || !promoCode.trim()}
              >
                {promoLoading ? t.promoLoading : t.promoActivate}
              </button>
            </div>

            {promoMessage && (
              <p className="profile-promo-message">{promoMessage}</p>
            )}

            <div className="profile-promo-history">
              <h3>{t.promoHistory}</h3>
              {promoData?.claims?.length ? (
                promoData.claims.map((claim) => (
                  <div className="profile-promo-claim" key={claim.id}>
                    <div>
                      <strong>{claim.code}</strong>
                      <span>{Number(claim.reward_stars)} ⭐</span>
                    </div>
                    <span className={`profile-promo-status ${claim.status}`}>
                      {claim.status === "completed"
                        ? t.promoCompleted
                        : claim.status === "declined"
                          ? t.promoDeclined
                          : t.promoPending}
                    </span>
                  </div>
                ))
              ) : (
                <p className="profile-promo-empty">{t.promoNoHistory}</p>
              )}
            </div>

            {promoData?.isAdmin && (
              <div className="profile-promo-admin">
                <h3>{t.promoAdminTitle}</h3>

                <div className="profile-promo-create">
                  <input
                    type="text"
                    className="profile-promo-input"
                    placeholder={t.promoPlaceholder}
                    value={promoCreateCode}
                    onChange={(event) => setPromoCreateCode(event.target.value.toUpperCase())}
                    maxLength={32}
                    autoComplete="off"
                  />
                  <input
                    type="number"
                    className="profile-promo-input"
                    placeholder={t.promoReward}
                    value={promoCreateReward}
                    onChange={(event) => setPromoCreateReward(event.target.value)}
                    min="1"
                    max="1000000"
                  />
                  <input
                    type="number"
                    className="profile-promo-input"
                    placeholder={t.promoMaxActivations}
                    value={promoCreateMax}
                    onChange={(event) => setPromoCreateMax(event.target.value)}
                    min="1"
                    max="1000000"
                  />
                  <button
                    type="button"
                    className="profile-promo-button"
                    onClick={createPromoCode}
                    disabled={promoAdminLoading}
                  >
                    {t.promoCreate}
                  </button>
                </div>

                <h3>{t.promoTitle}</h3>
                {promoAdminLoading ? (
                  <p>{t.loading}</p>
                ) : promoAdminData?.codes?.length ? (
                  promoAdminData.codes.map((promo) => (
                    <div className="profile-promo-admin-row" key={promo.id}>
                      <div>
                        <strong>{promo.code}</strong>
                        <span>
                          {Number(promo.reward_stars)} ⭐ · {Number(promo.activations_count)}/{Number(promo.max_activations)}
                        </span>
                        <span>
                          {promo.is_active ? t.promoActive : t.promoInactive}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="profile-promo-admin-action"
                        onClick={() => togglePromoCode(promo.id, !promo.is_active)}
                      >
                        {promo.is_active ? t.promoDisable : t.promoEnable}
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="profile-promo-empty">{t.promoNoClaims}</p>
                )}

                <h3>{t.promoClaims}</h3>
                {promoAdminData?.claims?.length ? (
                  promoAdminData.claims.map((claim) => (
                    <div className="profile-promo-admin-claim" key={claim.id}>
                      <div>
                        <strong>{claim.code} · {Number(claim.reward_stars)} ⭐</strong>
                        <span>
                          @{claim.username || "—"} · ID: {claim.telegram_user_id}
                        </span>
                        <span className={`profile-promo-status ${claim.status}`}>
                          {claim.status === "completed"
                            ? t.promoCompleted
                            : claim.status === "declined"
                              ? t.promoDeclined
                              : t.promoPending}
                        </span>
                      </div>
                      {claim.status === "pending" && (
                        <div className="profile-promo-admin-actions">
                          <button
                            type="button"
                            className="profile-promo-admin-action"
                            onClick={() => updatePromoClaim(claim.id, "completed")}
                          >
                            {t.promoMarkCompleted}
                          </button>
                          <button
                            type="button"
                            className="profile-promo-admin-action"
                            onClick={() => updatePromoClaim(claim.id, "declined")}
                          >
                            {t.promoReject}
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="profile-promo-empty">{t.promoNoClaims}</p>
                )}
              </div>
            )}
          </div>

          <div className="profile-details-card">
            <div className="profile-info-grid">
              <div className="profile-info-item">
                <div className="address-label">{t.profileTelegramId}</div>
                <strong>{profileData.telegram_id}</strong>
              </div>

              <div className="profile-info-item">
                <div className="address-label">{t.profileUsername}</div>
                <strong>
                  {profileData.username ? "@" + profileData.username : "—"}
                </strong>
              </div>
            </div>

            <div className="profile-balance-panel">
              <div className="address-label">{t.profileBalance}</div>
              <div className="daily-stars-balance">
                {Number(profileData.balance || 0).toFixed(2)} <span>USDT</span>
              </div>
            </div>
          </div>

          <div className="profile-wallet-card">
            <h2>{t.tonConnectTitle}</h2>
            <div className="profile-wallet-connect">
              <TonConnectButton />
            </div>
          </div>

          <button
            className="primary-button large profile-deposit-button"
            onClick={() => {
              setDepositData(null);
              setDepositAmount("0.10");
              setScreen("usdt-deposit");
            }}
          >
            {t.depositTopUp}
          </button>
          </div>
        ) : (
          <div className="details-card">
            <p>{t.error}</p>
            <button className="primary-button" onClick={loadProfile}>
              {language === "RU" ? "Попробовать снова" : language === "EN" ? "Try again" : "Спробувати ще раз"}
            </button>
          </div>
        )}
      </section>
    )}

    {screen === "usdt-deposit" && (
      <section className="content-screen deposit-screen">
        <button className="back-button" onClick={() => setScreen("profile")}>
          ← {t.back}
        </button>

        <section className="hero">
          <h1>{t.depositTitle}</h1>
        </section>

        <div className="details-card deposit-details-card">
          <label className="deposit-label" htmlFor="deposit-amount">
            {t.depositAmount}
          </label>
          <input
            id="deposit-amount"
            className="deposit-amount-input"
            type="text"
            inputMode="decimal"
            value={depositAmount}
            onChange={(event) => setDepositAmount(event.target.value.replace(",", "."))}
            disabled={depositLoading}
          />
          <p className="deposit-hint">{t.depositMinimum}</p>

          <button
            className="primary-button large"
            onClick={createDeposit}
            disabled={depositLoading}
          >
            {depositLoading ? t.loading : t.depositCreate}
          </button>
        </div>

        {depositData && (
          <div className="details-card deposit-details-card">
            <div className="deposit-field">
              <div className="address-label">{t.depositAmount}</div>
              <strong>{depositData.amount} USDT</strong>
            </div>
            <p className="deposit-hint">{t.depositSent}</p>
          </div>
        )}
      </section>
    )}

    {screen === "referral" && (
      <section className="content-screen referral-screen">
        <button className="back-button" onClick={() => setScreen("catalog")}>
          ← {t.back}
        </button>
        <section className="hero referral-hero">
          <h1><span className="referral-heading-star">⭐</span> {t.referral}</h1>
          <p className="referral-reward">
            {t.reward.split("⭐")[0]}<span className="referral-moving-star">⭐</span>{t.reward.split("⭐")[1]}
          </p>
        </section>
        {referralLoading ? (
          <div className="details-card">
            <p>{t.loading}</p>
          </div>
        ) : referralData ? (
          <>
            <div className="referral-stats">
              <div className="details-card referral-stat-card">
                <div className="referral-stat-label">{t.balance}</div>
                <div className="referral-stat-number">
                  {referralData.balance || 0} <span className="referral-star">⭐</span>
                </div>
              </div>
              <div className="details-card referral-stat-card">
                <div className="referral-stat-label">{t.friends}</div>
                <div className="referral-stat-number">
                  {referralData.totalReferrals || 0}
                </div>
              </div>
              <div className="details-card referral-stat-card">
                <div className="referral-stat-label">{t.earned}</div>
                <div className="referral-stat-number">
                  {referralData.totalEarned || 0} <span className="referral-star">⭐</span>
                </div>
              </div>
              <div className="details-card referral-stat-card">
                <div className="referral-stat-label">{t.withdrawn}</div>
                <div className="referral-stat-number">
                  {referralData.totalWithdrawn || 0} <span className="referral-star">⭐</span>
                </div>
              </div>
            </div>
            <div className="details-card">
              <div className="address-label">{t.invite}</div>
              <div className="wallet-address referral-link">
                {referralData.referralLink}
              </div>
              <div className="referral-actions">
                <button className="primary-button referral-copy-button" onClick={copyReferralLink}>
                  {linkCopied ? t.copiedLink : t.copyLink}
                </button>
                <button className="primary-button referral-share-button" onClick={shareReferralLink}>
                  {t.shareLink}
                </button>
              </div>
            </div>
            <div className="details-card">
              <p className="referral-info">
                {t.withdrawInfo.split("⭐")[0]}<span className="referral-info-star">⭐</span>{t.withdrawInfo.split("⭐")[1]}
              </p>
              <button
                className="primary-button large referral-withdraw-button"
                onClick={withdrawReferral}
                disabled={
                  withdrawLoading ||
                  Number(referralData.balance || 0) < 100
                }
              >
                {withdrawLoading ? t.loading : (
                  <>
                    {t.withdraw.split("⭐")[0]}<span className="referral-button-star">⭐</span>{t.withdraw.split("⭐")[1]}
                  </>
                )}
              </button>
            </div>
            <div className="referral-how-card">
              <h3>{t.howTitle}</h3>
              <p>{t.how1}</p>
              <p>{t.how2}</p>
              <p>{t.how3}</p>
              <p>{t.how4}</p>
            </div>
          </>
        ) : (
          <div className="details-card">
            <p>{t.error}</p>
            <button className="primary-button" onClick={loadReferral}>
              Спробувати ще раз
            </button>
          </div>
        )}
      </section>
    )}
      <footer className="footer">
        STARS DROP © 2026
      </footer>
    </div>
  );
}
