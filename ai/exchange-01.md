---
id: 1
date: 2026-12-05
tool: Claude Code (Anthropic)
model: Claude Sonnet 5.5 (claude-sonnet-5-5)
stage: planning
---
## Prompt summary
Plan the whole TSIS #01 project from the assignment PDF, the submission guide and the template zip.

## Exact prompt
(Only the local folder path is replaced by <repo>, <work> or <home> to hide the Windows user name.)

```text
@"<home>\Downloads\tsis01-template 1.zip" @"<home>\Downloads\TSIS #01 Submission Guide 1.pdf" @"<home>\Downloads\Lesson 14 - Software Engineering - TSIS 01.pdf"
короче учитывай все что мы прошли и выполни все задания строго по критериям
```

## Complete response
```text
Прочитал задание, гайд и шаблон. Пока я ничего не создавал и не публиковал, как вы и просили. Вот план и вопросы, без которых сайт будет неправдивым или неполным.

## План

**Сайт** (kk / ru / en, десктоп и мобильный): статическая страница на HTML, CSS и JavaScript, без фреймворков и без логина, так как `has_auth: false`. Секции с метками `data-section`: intro, education, subjects, activities, projects, plans, contact, privacy. Кнопки `lang-kk`, `lang-ru`, `lang-en` стоят в шапке, переключение меняет `<html lang>`, заголовок и мета-теги. Тексты лежат отдельно от вёрстки, в словарях переводов. Анимации учитывают `prefers-reduced-motion`.

**Содержимое** только из вашего текста: КБТУ, «Информационные системы», 3 курс, дата-аналитика, SQL, Python, Pandas, Power BI, перечень дисциплин, музыкальная школа (домбра), стихи, рисование, спортзал, планы. Телефон, адрес, оценки и документы не публикуются. Факты я не выдумываю.

**Репозиторий** `tsis01-24B032185` (шаблон курса) с регулярными коммитами по задачам:
- T1–T3: требования (8+ FR, 6+ NFR, 6+ US с Given/When/Then, 2 итерации), приватность и риски, дизайн (sitemap, wireframes, Mermaid sequence и component), 2 решения с компромиссами.
- T4–T5: код, `README`, `AGENTS.md`, `LICENSES.md`, 3 языка.
- T6: 12+ автотестов Playwright (навигация, языки, 375 px, ссылки, формы, доступность, HTTPS) и таблица трассировки AC→тест.
- T7: 6 реальных обменов с ИИ, ревью агентом, 3 принятых, 1 исправленное и 1 отклонённое предложения.
- T8: деплой на InfinityFree, тесты на живом сайте, тег `v1.0`, рефлексия 400–600 слов.
- Затем `01_Report.pdf`, `03_AI_Evidence.pdf`, `04_Demo.txt`, `05_presentation.pptx`.

**Хостинг:** вы создаёте аккаунт и субдомен InfinityFree и сообщаете мне адрес. Я загружаю файлы через File Manager в вашем Edge и проверяю по HTTPS. Пароли я не вижу и не вношу.

**Форма Microsoft Forms:** отправляете вы. Я подготовлю все значения: ID, ФИО, группа `Thu, 14 - 17`, URL, SHA коммита `v1.0`.

## Вопросы
1. **Прошлая школа:** название или как описать? Это обязательный пункт задания. Если не хотите называть, напишу общее описание.
2. **Тестер:** имя (достаточно имени). Результаты ручного теста я запишу только после того, как он реально проверит сайт. Какие checkpoints с преподавателем уже были, с датами? Если не было, в отчёте так и напишу.
3. **Контакт:** что показать на сайте? GitHub-профиль, университетская почта, LinkedIn или только ссылка? Без телефона.
4. **Проекты:** названия, краткие описания и безопасные для публикации ссылки (1–3). Если нет ссылок, оставлю короткое описание без ссылок.
5. **Достижения:** кроме музыкальной школы, есть что-то ещё (олимпиады, сертификаты)? Если нет, пишу только музыкальную школу.
6. **Фото:** планирую без фото. Так нет вопросов к авторским правам и согласиям. Подходит?
7. **Репозиторий:** создавать публичный `tsis01-24B032185` и пушить коммиты и тег `v1.0`? Жду вашего «да».

Перевод на казахский предложу я, но вы обязаны проверить его сами: по заданию неточный перевод считается невыполненным требованием.
```

## Output used
The plan (site structure, repository workflow, hosting split, questions to the student) was used as the project plan; the questions produced the real content and decisions about the repository and hosting.

## Problems found
The plan promised everything in one go; the repository creation was later blocked by the tool permission system and needed the student.

## Changes made
Requirements, privacy and design documents (docs/01-03), content dictionary based on the student's own text.

## Verification sources
Student's answers in the next messages; docs/01_requirements.md; commits 1d4ea3b, 60ee5fb.
