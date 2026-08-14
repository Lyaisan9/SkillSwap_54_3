// // TODO: реализовать страницу CatalogPage
// export default function CatalogPage() {
//   return (
//     <main>
//       <h1>CatalogPage</h1>
//       <p>Страница в разработке</p>
//     </main>
//   )
// }
import { Checkbox } from '@/shared/ui/Checkbox/Checkbox'
import { Radio } from '@/shared/ui/Radio/Radio'
import { Toggle } from '@/shared/ui/Toggle/Toggle'
import { useState } from 'react'
import { Select, Option } from '@/shared/ui/Select/Select'

import { BirthdayCalendar } from '@/shared/ui/BirthdayCalendar/BirthdayCalendar.'
import 'react-datepicker/dist/react-datepicker.css' // Важно! Стили библиотеки
import '@/app/styles/global.css' // Твои глобальные стили

export default function CatalogPage() {
  const [birthDate, setBirthDate] = useState<Date | null>(null)

  const [isNotifications, setIsNotifications] = useState(false)
  // ===== Данные =====
  const genderOptions: Option[] = [
    { value: 'male', label: 'Мужской' },
    { value: 'female', label: 'Женский' },
    { value: 'none', label: 'Не указан' },
  ]
  const cityOptions: Option[] = [
    { value: 'spb', label: 'Санкт-Петербург' },
    { value: 'msk', label: 'Москва' },
    { value: 'kazan', label: 'Казань' },
    { value: 'samara', label: 'Самара' },
    { value: 'saratov', label: 'Саратов' },
  ]
  const categoryOptions: Option[] = [
    { value: 'business', label: 'Бизнес и карьера' },
    { value: 'art', label: 'Творчество и искусство' },
    { value: 'languages', label: 'Иностранные языки' },
    { value: 'health', label: 'Здоровье и лайфстайл' },
    { value: 'home', label: 'Дом и уют' },
  ]

  // ===== Состояния =====
  const [gender, setGender] = useState<string>('none')
  const [city, setCity] = useState<string>('')
  const [categories, setCategories] = useState<string[]>([])
  const [agree, setAgree] = useState(false)

  // ===== Хелпер =====
  const getLabel = (val: string, opts: Option[]) => {
    return opts.find((o) => o.value === val)?.label || val
  }
  const [isActive, setIsActive] = useState(false)
  // Обычный чекбокс
  const [agreed, setAgreed] = useState(false)

  // Демонстрация трех состояний (пустой, часть выбрана, все выбраны)
  const [items, setItems] = useState([
    { id: 1, label: 'Английский', checked: false },
    { id: 2, label: 'Французский', checked: false },
    { id: 3, label: 'Немецкий', checked: false },
  ])

  // Логика для родительского чекбокса (Indeterminate)
  const allChecked = items.every((item) => item.checked)
  const someChecked = items.some((item) => item.checked)

  const handleParentToggle = () => {
    // Если все выбраны — снимаем все. Иначе — выбираем все.
    setItems(items.map((item) => ({ ...item, checked: !allChecked })))
  }

  const handleChildToggle = (id: number) => {
    setItems(items.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)))
  }
  const [selectedTheme, setSelectedTheme] = useState<string>('light')
  return (
    <div>
      <h1>UI Kit Demo</h1>

      {/* 1. Calendar */}
      <div>
        <h3>Дата рождения</h3>
        <BirthdayCalendar value={birthDate} onChange={setBirthDate} />
      </div>

      {/* 2. Select (Single / Radio) */}
      <div>
        <h3>Пол</h3>
        <Select
          options={genderOptions}
          value={gender}
          onChange={(val) => setGender(val as string)}
          placeholder="Не указан"
        />
      </div>

      {/* 3. Select (Multiple / Checkbox) */}
      <div>
        <h3>Категории</h3>
        <Select
          multiple
          value={categories}
          onChange={(val) => setCategories(val as string[])}
          placeholder="Выберите категорию"
        >
          {categoryOptions.map((opt) => (
            <Checkbox
              key={opt.value}
              checked={categories.includes(opt.value)}
              onChange={() => {
                setCategories((prev) =>
                  prev.includes(opt.value)
                    ? prev.filter((v) => v !== opt.value)
                    : [...prev, opt.value],
                )
              }}
              label={opt.label}
            />
          ))}
        </Select>
      </div>

      {/* 4. Toggle */}
      <div>
        <h3>Уведомления</h3>
        <Toggle checked={isNotifications} onChange={setIsNotifications} />
      </div>

      {/* 5. Checkbox */}
      <div>
        <Checkbox checked={agree} onChange={setAgree} label="" />
      </div>
      <div
        style={{
          padding: '40px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          maxWidth: '400px',
        }}
      >
        <h2>Примеры Checkbox</h2>

        {/* 1. Обычный чекбокс */}
        <div>
          <h4>1. Обычный чекбокс</h4>
          <Checkbox checked={agreed} onChange={setAgreed} label="Я согласен с условиями" />
        </div>

        {/* 2. Чекбокс с черточкой (Indeterminate) - родитель */
        /* Здесь мы передаем checked={allChecked}, а indeterminate={someChecked && !allChecked} */}
        <div>
          <h4>2. Родительский чекбокс (Черточка)</h4>
          <Checkbox
            checked={allChecked}
            indeterminate={someChecked && !allChecked}
            onChange={handleParentToggle}
            label="Все языки"
          />

          {/* Дочерние чекбоксы */}
          <div
            style={{
              paddingLeft: '24px',
              marginTop: '8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            {items.map((item) => (
              <Checkbox
                key={item.id}
                checked={item.checked}
                onChange={() => handleChildToggle(item.id)}
                label={item.label}
              />
            ))}
          </div>
        </div>
        <div>
          <h4>4. Radio (Выбор темы)</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Radio
              label="Светлая тема"
              name="theme"
              checked={selectedTheme === 'light'}
              onChange={() => setSelectedTheme('light')}
            />
            <Radio
              label="Тёмная тема"
              name="theme"
              checked={selectedTheme === 'dark'}
              onChange={() => setSelectedTheme('dark')}
            />
            <Radio
              label="Системная тема"
              name="theme"
              checked={selectedTheme === 'system'}
              onChange={() => setSelectedTheme('system')}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
