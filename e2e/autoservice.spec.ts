import { config } from "dotenv";
import { expect, test, type Page } from "@playwright/test";

config({ path: ".env.local" });

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "usta-admin-2026";

async function loginAdmin(page: Page) {
  await page.goto("/admin");
  const passwordInput = page.locator("#admin-password");
  const dashboardTitle = page.getByText("USTA AUTO · Админка");

  await expect(passwordInput.or(dashboardTitle)).toBeVisible();
  if (await passwordInput.isVisible()) {
    await passwordInput.fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Войти" }).click();
  }
  await expect(dashboardTitle).toBeVisible();
}

test.describe.serial("USTA AUTO E2E", () => {
  test("1. Главная страница (Desktop): Hero, цены в UZS, телефон +998, фильтрация и отсутствие overflow", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator("header")).not.toContainText("Mini App");
    await expect(page.locator("header")).not.toContainText("Админка");
    await expect(page.locator("header")).toContainText("+998");

    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("#services")).toContainText(/\d[\d\s]*\sсум/);
    await expect(page.locator("#services")).toContainText(
      "Компьютерная диагностика OBD-II"
    );

    // Фильтрация каталога по категориям
    await page
      .locator("#services")
      .getByRole("tab", { name: "Ходовая", exact: true })
      .click();
    await expect(page.locator("#services")).toContainText(
      "Развал-схождение на 3D-стенде"
    );
    await page
      .locator("#services")
      .getByRole("tab", { name: "Все", exact: true })
      .click();
    await expect(page.locator("#services")).toContainText(
      "Компьютерная диагностика OBD-II"
    );

    const hasHorizontalOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth + 2
    );
    expect(hasHorizontalOverflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test("2. Мобильная адаптация (390x844): выезжающая шторка навигации и закрытие по Escape", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const menuButton = page.getByRole("button", { name: "Открыть меню" });
    await expect(menuButton).toBeVisible();
    await menuButton.click();

    const drawer = page.getByRole("dialog", { name: "Мобильное меню" });
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText("Стенд");
    await expect(drawer).toContainText("Прайс");

    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();

    const hasHorizontalOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth + 2
    );
    expect(hasHorizontalOverflow).toBe(false);
  });

  test("3. Фиксированный AI-ассистент: диалог с базой знаний ('привет' и цена масла)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await page.getByRole("button", { name: "Открыть AI-ассистента" }).click();
    const chatSection = page.getByRole("region", {
      name: "Чат с AI-ассистентом автосервиса",
    });
    await expect(chatSection).toBeVisible();

    const input = page.getByLabel("Сообщение ассистенту");
    await input.fill("привет");
    await page.getByRole("button", { name: "Отправить вопрос" }).click();
    await expect(chatSection).toContainText("Рады видеть вас в USTA AUTO");

    await input.fill("Сколько стоит замена масла?");
    await page.getByRole("button", { name: "Отправить вопрос" }).click();
    await expect(chatSection).toContainText("280 000 сум");
  });

  test("4. Админ-панель: редактирование и удаление сообщений пользователя, CRUD FAQ с тегами", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await loginAdmin(page);

    // Редактирование и удаление сообщений чата из Теста 3
    await page.getByRole("button", { name: /Сообщения чата/ }).click();
    await expect(page.getByText("Вопрос: привет").first()).toBeVisible();

    await page.getByRole("button", { name: "Редактировать" }).first().click();
    const editQuestionArea = page.locator("textarea").first();
    await editQuestionArea.fill("E2E отредактированный вопрос");
    await page.getByRole("button", { name: "Сохранить" }).click();
    await expect(
      page.getByText("Вопрос: E2E отредактированный вопрос")
    ).toBeVisible();

    // Удаляем 2 тестовых сообщения, созданных в Тесте 3
    await page.getByRole("button", { name: "Удалить" }).first().click();
    await expect(
      page.getByText("Сообщение удалено из базы.")
    ).toBeVisible();
    await page.getByRole("button", { name: "Удалить" }).first().click();
    await expect(
      page.getByText("Сообщение удалено из базы.")
    ).toBeVisible();

    // Добавление и удаление записи в Базе знаний AI с тегами
    await page.getByRole("button", { name: /База знаний AI/ }).click();
    await page
      .getByPlaceholder(/Вопрос или фраза клиента/)
      .fill("E2E тестовый вопрос?");
    await page
      .getByPlaceholder(/Ключевые слова \/ теги/)
      .fill("e2e-тег, проверка");
    await page
      .getByPlaceholder(/Готовый ответ ассистента/)
      .fill("E2E тестовый ответ 150 000 сум");
    await page
      .getByRole("button", { name: "Добавить в базу знаний" })
      .click();

    await expect(page.getByText("E2E тестовый вопрос?")).toBeVisible();
    await expect(page.getByText("e2e-тег")).toBeVisible();

    await page
      .getByRole("button", { name: "Удалить вопрос E2E тестовый вопрос?" })
      .click();
    await expect(
      page.getByText("Запись удалена из базы знаний.")
    ).toBeVisible();
  });

  test("5. Форма обратной связи (+998) -> проверка и очистка в админке", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    await page.locator("#booking-name").fill("Playwright Тест");
    await page.locator("#booking-phone").fill("905554433");
    await page.locator("#booking-car").fill("Chevrolet Onix 2024");
    await page
      .locator("#booking-message")
      .fill("E2E проверка формы обратной связи");
    await page
      .locator("#booking")
      .getByRole("button", { name: "Записаться" })
      .click();

    await expect(page.locator("#booking")).toContainText("Заявка принята!");
    await expect(page.locator("#booking")).toContainText("+998 90 555 44 33");

    await loginAdmin(page);
    await page.getByRole("button", { name: /Заявки/ }).click();
    await expect(page.getByText("Playwright Тест").first()).toBeVisible();
    await expect(page.getByText("+998 90 555 44 33").first()).toBeVisible();

    const firstStatusSelect = page
      .locator('select[aria-label^="Статус заявки #"]')
      .first();
    await firstStatusSelect.selectOption("in_progress");
    await expect(page.getByText("Статус заявки обновлён.")).toBeVisible();

    await page
      .locator('button[aria-label^="Удалить заявку #"]')
      .first()
      .click();
    await expect(page.getByText("Заявка удалена.")).toBeVisible();
  });

  test("6. Telegram Mini App (/tg): прайс в сумах и переключение вкладок", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/tg");

    await expect(page.getByText(/\d[\d\s]*\sсум/).first()).toBeVisible();

    await page.getByRole("button", { name: "Запись" }).last().click();
    await expect(page.locator("#tg-phone")).toBeVisible();

    await page.getByRole("button", { name: "AI-мастер" }).click();
    await expect(
      page.getByPlaceholder("Вопрос по цене или ремонту...")
    ).toBeVisible();
  });
});
